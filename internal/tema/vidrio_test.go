package tema

import (
	"os"
	"path/filepath"
	"regexp"
	"strings"
	"testing"
)

// reglaCSS es un selector suelto —de una lista con comas, cada uno por su lado— y
// el cuerpo de su regla.
type reglaCSS struct{ selector, cuerpo string }

// reglasDe lee una hoja y devuelve sus reglas, con el ámbito del sistema quitado
// para que las dos hojas se puedan comparar pieza a pieza.
func reglasDe(t *testing.T, hoja string) (reglas []reglaCSS, texto string) {
	t.Helper()
	b, err := os.ReadFile(filepath.Join("..", "..", "frontend", "src", hoja))
	if err != nil {
		t.Fatalf("no se pudo leer %s: %v", hoja, err)
	}
	texto = regexp.MustCompile(`(?s)/\*.*?\*/`).ReplaceAllString(string(b), "")
	espacios := regexp.MustCompile(`\s+`)
	ambito := regexp.MustCompile(`^(:where\()?:root\[data-sistema="darwin"\](:not\(\[data-material="ajeno"\]\))?\)?\s*`)
	for _, m := range regexp.MustCompile(`([^{}]+)\{([^{}]*)\}`).FindAllStringSubmatch(texto, -1) {
		for _, sel := range strings.Split(m[1], ",") {
			sel = strings.TrimSpace(espacios.ReplaceAllString(sel, " "))
			reglas = append(reglas, reglaCSS{ambito.ReplaceAllString(sel, ""), m[2]})
		}
	}
	return reglas, texto
}

// TestElVidrioSustituyeALaImitacionPiezaAPieza compara las dos hojas entre sí.
//
// El vidrio del sistema ocupa el sitio de la imitación, así que las dos tienen que
// nombrar las mismas piezas. Si a una le falta en `vidrio-macos.css`, en la misma
// barra conviven el vidrio y su imitación; si le sobra, se le quita el fondo a algo
// que no es una cápsula. Son dos listas, y dos listas se separan solas.
func TestElVidrioSustituyeALaImitacionPiezaAPieza(t *testing.T) {
	imitacion, _ := reglasDe(t, "sistema-macos.css")
	vidrio, _ := reglasDe(t, "vidrio-macos.css")

	conVidrio := map[string]bool{}
	for _, r := range vidrio {
		conVidrio[r.selector] = true
	}

	// Las piezas imitadas: las que se pintan con uno de los dos rellenos de vidrio.
	imitadas := map[string]bool{}
	for _, r := range imitacion {
		if strings.Contains(r.cuerpo, "background: var(--capsula)") || strings.Contains(r.cuerpo, "background: var(--burbuja)") {
			imitadas[r.selector] = true
		}
	}
	if len(imitadas) < 5 {
		t.Fatalf("solo encuentro %d piezas imitadas en sistema-macos.css: o la hoja ha cambiado de forma o esto no comprueba nada", len(imitadas))
	}
	for pieza := range imitadas {
		if !conVidrio[pieza] {
			t.Errorf("«%s» imita el vidrio y en vidrio-macos.css no está: se quedaría imitado al lado del de verdad", pieza)
		}
	}

	// Y lo que la imitación les hace al pulsarlas, que si no taparía el material con
	// un relleno opaco justo mientras se tocan.
	for _, r := range imitacion {
		base, _, pulsada := strings.Cut(r.selector, ":active")
		if pulsada && imitadas[base] && strings.Contains(r.cuerpo, "background") {
			imitadas[r.selector] = true
			if !conVidrio[r.selector] {
				t.Errorf("«%s» le pone fondo al pulsarla y vidrio-macos.css no se lo quita", r.selector)
			}
		}
	}
	for pieza := range conVidrio {
		if !imitadas[pieza] {
			t.Errorf("vidrio-macos.css le pone vidrio a «%s», que en sistema-macos.css no es una pieza de vidrio", pieza)
		}
	}
}

// TestLaHojaDelVidrioNoDejaNadaSinFondo vigila las tres condiciones de las que
// cuelga que el peor caso sea la imitación.
func TestLaHojaDelVidrioNoDejaNadaSinFondo(t *testing.T) {
	reglas, texto := reglasDe(t, "vidrio-macos.css")
	const propiedad = "-apple-visual-effect: -apple-system-glass-material"

	// Una: entera dentro del `@supports`. Fuera de él, un WebKit sin la propiedad
	// quitaría el relleno y no pondría nada.
	limpio := strings.TrimSpace(texto)
	if !strings.HasPrefix(limpio, "@supports ("+propiedad+") {") {
		t.Fatal("vidrio-macos.css tiene que empezar por su @supports: sin él, donde falte la propiedad las cápsulas se quedan sin fondo")
	}
	hondura := 0
	for i, c := range limpio {
		switch c {
		case '{':
			hondura++
		case '}':
			hondura--
			if hondura == 0 && i != len(limpio)-1 {
				t.Fatalf("hay reglas fuera del @supports: %q", strings.TrimSpace(limpio[i+1:]))
			}
		}
	}

	// Dos: cada regla que quita el relleno pone el material.
	for _, r := range reglas {
		if !strings.Contains(r.cuerpo, propiedad) {
			t.Errorf("«%s» está en la hoja del vidrio y no lo pide", r.selector)
		}
	}

	// Tres: solo en macOS y solo si el material cuadra con el tema.
	const ambito = `:root[data-sistema="darwin"]:not([data-material="ajeno"])`
	for _, m := range regexp.MustCompile(`([^{}]+)\{[^{}]*\}`).FindAllStringSubmatch(texto, -1) {
		for _, sel := range strings.Split(m[1], ",") {
			if sel = strings.TrimSpace(sel); !strings.HasPrefix(sel, ambito) {
				t.Errorf("«%s» no empieza por %s", sel, ambito)
			}
		}
	}
}

// TestLaHojaDelVidrioNoEntraConLasDemas: importada con las otras, WebKit la lee
// antes de que Go encienda la preferencia y descarta la propiedad. No da error: se
// ve la imitación y nadie sabe por qué.
func TestLaHojaDelVidrioNoEntraConLasDemas(t *testing.T) {
	carpeta := filepath.Join("..", "..", "frontend", "src")
	hojas, _ := filepath.Glob(filepath.Join(carpeta, "*.css"))
	fuentes, _ := filepath.Glob(filepath.Join(carpeta, "*.ts*"))
	importa := regexp.MustCompile(`import[^;\n]*vidrio-macos\.css([^"';]*)`)
	veces := 0
	for _, f := range append(hojas, fuentes...) {
		b, err := os.ReadFile(f)
		if err != nil {
			t.Fatal(err)
		}
		for _, m := range importa.FindAllStringSubmatch(string(b), -1) {
			veces++
			if m[1] != "?inline" {
				t.Errorf("%s importa vidrio-macos.css sin «?inline»: entraría con las demás hojas", filepath.Base(f))
			}
		}
	}
	if veces != 1 {
		t.Errorf("vidrio-macos.css se importa %d veces, y tiene que ser una, desde plataforma.ts", veces)
	}
}
