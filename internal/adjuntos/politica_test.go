package adjuntos

import (
	"os"
	"regexp"
	"strings"
	"testing"
)

// La política de privacidad está en dos páginas: `web/privacidad.html`, que es la que manda, y
// `web/privacy.html`, su traducción. Existe la segunda porque las tiendas con moderación humana
// —winget el 2026-12-21, y antes Chocolatey con su ficha— la leen en inglés.
//
// # Por qué se comparan
//
// Es lo mismo escrito en dos sitios, que aquí ya ha costado ocho veces: el día que alguien añada
// un apartado a la española y no a la otra, la inglesa seguirá existiendo, seguirá cargando y
// dirá menos de lo que se hace. Y una política que dice menos es una política falsa.
//
// **Lo que se compara es la forma, no las palabras**: los mismos apartados en el mismo orden,
// con sus anclas, el mismo número de puntos en cada uno y la misma fecha. No dice que la
// traducción sea buena; dice que **no falta un trozo**.
func TestLaPoliticaEnInglesSigueALaEspanola(t *testing.T) {
	es := leerPolitica(t, "../../web/privacidad.html")
	en := leerPolitica(t, "../../web/privacy.html")

	if len(es.apartados) < 10 {
		t.Fatalf("la política española sale con %d apartados: la prueba no está leyendo el fichero", len(es.apartados))
	}
	if len(es.apartados) != len(en.apartados) {
		t.Fatalf("la española tiene %d apartados y la inglesa %d:\n  es: %v\n  en: %v",
			len(es.apartados), len(en.apartados), es.titulos(), en.titulos())
	}
	for i, a := range es.apartados {
		b := en.apartados[i]
		if a.nivel != b.nivel || a.ancla != b.ancla {
			t.Errorf("el apartado %d es <%s id=%q> «%s» en la española y <%s id=%q> «%s» en la inglesa",
				i+1, a.nivel, a.ancla, a.titulo, b.nivel, b.ancla, b.titulo)
		}
		if a.puntos != b.puntos {
			t.Errorf("«%s» lleva %d puntos de lista en la española y «%s» lleva %d en la inglesa",
				a.titulo, a.puntos, b.titulo, b.puntos)
		}
	}

	if es.fecha == "" || en.fecha == "" {
		t.Fatalf("no encuentro la fecha de una de las dos: española %q, inglesa %q", es.fecha, en.fecha)
	}
	if es.fecha != en.fecha {
		t.Errorf("la española es del %s y la inglesa del %s: se cambian en el mismo commit", es.fecha, en.fecha)
	}

	// Cada una enlaza a la otra: quien llega a la que no entiende tiene que poder salir.
	if !strings.Contains(es.crudo, `href="privacy.html"`) {
		t.Error("la española no enlaza a la inglesa")
	}
	if !strings.Contains(en.crudo, `href="privacidad.html"`) {
		t.Error("la inglesa no enlaza a la española")
	}
	// Y la inglesa dice cuál manda, porque dos textos legales sin jerarquía son dos políticas.
	if !strings.Contains(en.crudo, "the Spanish one is the one that applies") {
		t.Error("la inglesa ya no dice que la que vale es la española")
	}
}

type apartado struct {
	nivel, ancla, titulo string
	puntos               int
}

type politica struct {
	crudo     string
	apartados []apartado
	fecha     string // año-mes-día, para poder comparar dos idiomas
}

func (p politica) titulos() []string {
	var ts []string
	for _, a := range p.apartados {
		ts = append(ts, a.titulo)
	}
	return ts
}

var (
	cabeceraDePolitica = regexp.MustCompile(`(?s)<(h2|h3)(?: id="([^"]*)")?>(.*?)</h[23]>`)
	fechaEnEspanol     = regexp.MustCompile(`Última actualización: (\d{1,2}) de ([a-z]+) de (\d{4})`)
	fechaEnIngles      = regexp.MustCompile(`Last updated: (\d{1,2}) ([A-Za-z]+) (\d{4})`)
)

var mesesDeLaPolitica = map[string]string{
	"enero": "01", "febrero": "02", "marzo": "03", "abril": "04", "mayo": "05", "junio": "06",
	"julio": "07", "agosto": "08", "septiembre": "09", "octubre": "10", "noviembre": "11", "diciembre": "12",
	"january": "01", "february": "02", "march": "03", "april": "04", "may": "05", "june": "06",
	"july": "07", "august": "08", "september": "09", "october": "10", "november": "11", "december": "12",
}

func leerPolitica(t *testing.T, ruta string) politica {
	t.Helper()
	crudo, err := os.ReadFile(ruta)
	if err != nil {
		t.Fatalf("no puedo leer %s: %v", ruta, err)
	}
	p := politica{crudo: string(crudo)}

	sitios := cabeceraDePolitica.FindAllStringSubmatchIndex(p.crudo, -1)
	for i, s := range sitios {
		hasta := len(p.crudo)
		if i+1 < len(sitios) {
			hasta = sitios[i+1][0]
		}
		a := apartado{
			nivel:  p.crudo[s[2]:s[3]],
			titulo: strings.Join(strings.Fields(p.crudo[s[6]:s[7]]), " "),
			puntos: strings.Count(p.crudo[s[1]:hasta], "<li>"),
		}
		if s[4] >= 0 {
			a.ancla = p.crudo[s[4]:s[5]]
		}
		p.apartados = append(p.apartados, a)
	}

	for _, re := range []*regexp.Regexp{fechaEnEspanol, fechaEnIngles} {
		if m := re.FindStringSubmatch(p.crudo); m != nil {
			mes, ok := mesesDeLaPolitica[strings.ToLower(m[2])]
			if !ok {
				t.Fatalf("%s: no conozco el mes %q", ruta, m[2])
			}
			dia := m[1]
			if len(dia) == 1 {
				dia = "0" + dia
			}
			p.fecha = m[3] + "-" + mes + "-" + dia
		}
	}
	return p
}
