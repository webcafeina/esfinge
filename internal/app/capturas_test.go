package app

import (
	"os"
	"path/filepath"
	"regexp"
	"sort"
	"strings"
	"testing"
)

// Qué pantallas se pueden mirar se contesta hoy en **tres sitios**: el catálogo
// (`frontend/e2e/catalogo-de-pantallas.ts`), el recorrido que las retrata
// (`frontend/e2e/capturas.spec.ts`) y, para las pestañas de Ajustes, el propio
// `App.tsx`. Es el patrón que en este proyecto ya ha costado ocho veces, y la
// única defensa que ha funcionado es **comparar las listas entre sí**.
//
// Lo que esto habría cazado, y que se descubrió a mano el 2026-12-10: que el
// recorrido llevaba su propia lista de pestañas con **cinco de las seis** que
// pinta la aplicación —faltaba «Apariencia», donde viven el selector de tema y
// la frase del vidrio— y que se las saltaba con un `continue` si no las
// encontraba, o sea en silencio.
//
// Vive en Go y no en TypeScript por lo de siempre: aquí hay puerta
// (`make comprobar`) y las capturas sólo existen después de pedirlas con
// `CAPTURAS=1`, así que una comprobación que mirara los PNG del disco no podría
// correr nunca en la puerta. Esto es estático: compara fuentes.

var (
	// `id: "8h-lista",`
	reIDDeCatalogo = regexp.MustCompile(`(?m)^\s*id: "([^"]+)",`)
	// `retratada: true,`
	reRetratada = regexp.MustCompile(`(?m)^\s*retratada: (true|false),`)
	// `await foto("1-cifrar")`
	reFoto = regexp.MustCompile(`foto\("([^"]+)"\)`)
	// Las capturas de elemento, escritas con su ruta:
	// `.screenshot({ path: ` + "`${donde}/8a-clases-${tema}.png`" + `, … })`
	reRutaSuelta = regexp.MustCompile(`\$\{donde\}/([^$]+)-\$\{tema\}\.png`)
	// `{ valor: "cuenta", etiqueta: "Cuenta", icono: "personal" },`
	reEtiqueta = regexp.MustCompile(`\{ valor: "[^"]+", etiqueta: "([^"]+)"`)
)

// sinTildes imita lo que hace `idDePestana` en TypeScript con
// `normalize("NFD")` más el borrado de los diacríticos: «Bóveda» → «boveda».
func sinTildes(s string) string {
	r := strings.NewReplacer(
		"á", "a", "é", "e", "í", "i", "ó", "o", "ú", "u", "ü", "u", "ñ", "n",
		"Á", "A", "É", "E", "Í", "I", "Ó", "O", "Ú", "U", "Ü", "U", "Ñ", "N",
	)
	return r.Replace(s)
}

// idDePestanaEnGo es la copia de `idDePestana`. Que haya dos no es un descuido:
// una de ellas tiene que estar donde corre la puerta, y lo que impide que se
// separen es que esta prueba compara el resultado de las dos listas.
func idDePestanaEnGo(etiqueta string) string {
	return "6-ajustes-" + sinTildes(strings.ToLower(etiqueta))
}

// entradasDelCatalogo saca los identificadores declarados a mano y si cada uno
// dice estar retratado. Recorre por posición —el `retratada` que sigue a un
// `id`— porque el orden de los campos lo fija el tipo y lo vigila `tsc`.
func entradasDelCatalogo(t *testing.T, fuente string) (retratadas, pendientes []string) {
	t.Helper()
	ids := reIDDeCatalogo.FindAllStringSubmatchIndex(fuente, -1)
	for i, m := range ids {
		id := fuente[m[2]:m[3]]
		hasta := len(fuente)
		if i+1 < len(ids) {
			hasta = ids[i+1][0]
		}
		flag := reRetratada.FindStringSubmatch(fuente[m[1]:hasta])
		if flag == nil {
			t.Errorf("la entrada %q del catálogo no dice si está retratada", id)
			continue
		}
		if flag[1] == "true" {
			retratadas = append(retratadas, id)
		} else {
			pendientes = append(pendientes, id)
		}
	}
	return retratadas, pendientes
}

// pestanasDelCatalogo lee `PESTANAS_DE_AJUSTES`.
func pestanasDelCatalogo(t *testing.T, fuente string) []string {
	t.Helper()
	const abre = "export const PESTANAS_DE_AJUSTES = ["
	i := strings.Index(fuente, abre)
	if i < 0 {
		t.Fatal("el catálogo ya no declara PESTANAS_DE_AJUSTES; esta prueba hay que reescribirla")
	}
	resto := fuente[i+len(abre):]
	j := strings.Index(resto, "]")
	if j < 0 {
		t.Fatal("PESTANAS_DE_AJUSTES no cierra")
	}
	var fuera []string
	for _, trozo := range regexp.MustCompile(`"([^"]+)"`).FindAllStringSubmatch(resto[:j], -1) {
		fuera = append(fuera, trozo[1])
	}
	return fuera
}

// pestanasDeLaAplicacion lee las de `App.tsx`. El ancla es `valor={seccion}`,
// que es lo que distingue ese control segmentado de los otros cuatro que hay en
// el fichero —los modos de cifrar, los clientes de MCP y los temas—.
func pestanasDeLaAplicacion(t *testing.T, fuente string) []string {
	t.Helper()
	const ancla = "]}\n        valor={seccion}"
	i := strings.Index(fuente, ancla)
	if i < 0 {
		t.Fatal("no se encuentra el control segmentado de Ajustes en App.tsx; esta prueba hay que reescribirla")
	}
	// Desde el principio de su array: el primer `opciones={[` hacia atrás.
	j := strings.LastIndex(fuente[:i], "opciones={[")
	if j < 0 {
		t.Fatal("el segmentado de Ajustes no abre con opciones={[")
	}
	var fuera []string
	for _, m := range reEtiqueta.FindAllStringSubmatch(fuente[j:i], -1) {
		fuera = append(fuera, m[1])
	}
	return fuera
}

func TestElCatalogoDePantallasYElRecorridoCoinciden(t *testing.T) {
	raiz := raizDelRepo(t)
	leer := func(partes ...string) string {
		datos, err := os.ReadFile(filepath.Join(append([]string{raiz}, partes...)...))
		if err != nil {
			t.Fatalf("no se puede leer %v: %v", partes, err)
		}
		return string(datos)
	}
	catalogo := leer("frontend", "e2e", "catalogo-de-pantallas.ts")
	recorrido := leer("frontend", "e2e", "capturas.spec.ts")
	app := leer("frontend", "src", "App.tsx")

	// --- Las pestañas de Ajustes: catálogo contra aplicación ---------------
	//
	// Es la mitad que faltaba. El recorrido ya no lleva su propia lista, así que
	// lo único que puede volver a desalinearse es el catálogo contra `App.tsx`.
	delCatalogo := pestanasDelCatalogo(t, catalogo)
	deLaApp := pestanasDeLaAplicacion(t, app)
	if len(deLaApp) == 0 {
		t.Fatal("no se ha leído ninguna pestaña de App.tsx: el ancla ya no sirve")
	}
	if strings.Join(delCatalogo, "|") != strings.Join(deLaApp, "|") {
		t.Errorf("las pestañas de Ajustes no coinciden.\n  el catálogo dice: %v\n  la aplicación pinta: %v\n"+
			"Si la aplicación tiene una pestaña más, el recorrido no la retrata y la galería no la puede enseñar.",
			delCatalogo, deLaApp)
	}

	// --- Lo declarado contra lo que el recorrido saca ----------------------
	retratadas, pendientes := entradasDelCatalogo(t, catalogo)
	if len(retratadas) == 0 {
		t.Fatal("el catálogo no declara ninguna pantalla retratada: el parseo ya no sirve")
	}

	declaradas := map[string]bool{}
	for _, id := range retratadas {
		if declaradas[id] {
			t.Errorf("la pantalla %q está declarada dos veces en el catálogo", id)
		}
		declaradas[id] = true
	}
	for _, id := range pendientes {
		if declaradas[id] {
			t.Errorf("la pantalla %q está declarada a la vez como retratada y como pendiente", id)
		}
	}
	// Las de Ajustes no llevan su `id` escrito: las genera el `map` sobre
	// `PESTANAS_DE_AJUSTES`, así que se añaden a mano a lo declarado.
	porLasPestanas := map[string]bool{}
	for _, p := range delCatalogo {
		id := idDePestanaEnGo(p)
		declaradas[id] = true
		porLasPestanas[id] = true
	}

	// Lo que el recorrido retrata, en sus dos formas: `foto("x")` y las capturas
	// de elemento, que llevan la ruta escrita.
	enElRecorrido := map[string]bool{}
	for _, m := range reFoto.FindAllStringSubmatch(recorrido, -1) {
		enElRecorrido[m[1]] = true
	}
	for _, m := range reRutaSuelta.FindAllStringSubmatch(recorrido, -1) {
		// `${donde}/${n}-${tema}.png`, que es la fábrica, no una captura.
		if strings.Contains(m[1], "$") {
			continue
		}
		enElRecorrido[m[1]] = true
	}
	if len(enElRecorrido) == 0 {
		t.Fatal("no se ha leído ninguna captura del recorrido: el parseo ya no sirve")
	}

	// Ida: nada se retrata sin estar declarado.
	var sinDeclarar []string
	for id := range enElRecorrido {
		if !declaradas[id] {
			sinDeclarar = append(sinDeclarar, id)
		}
	}
	sort.Strings(sinDeclarar)
	if len(sinDeclarar) > 0 {
		t.Errorf("el recorrido saca capturas que el catálogo no declara: %v\n"+
			"Decláralas en catalogo-de-pantallas.ts: el catálogo es la lista de lo que la galería puede enseñar.",
			sinDeclarar)
	}

	// Vuelta: nada se declara retratado sin que el recorrido lo saque. Es el
	// sentido que de verdad costaba ver, porque una entrada que miente sobre sí
	// misma deja un hueco en la galería sin que nada falle.
	var sinRetratar []string
	for id := range declaradas {
		if porLasPestanas[id] {
			continue // las saca el bucle, con el `id` calculado
		}
		if !enElRecorrido[id] {
			sinRetratar = append(sinRetratar, id)
		}
	}
	sort.Strings(sinRetratar)
	if len(sinRetratar) > 0 {
		t.Errorf("el catálogo dice que estas pantallas se retratan y el recorrido no las saca: %v\n"+
			"O se escriben los clics en capturas.spec.ts, o se marcan `retratada: false` con su nota.",
			sinRetratar)
	}

	t.Logf("catálogo: %d retratadas y %d declaradas sin retratar todavía (%d pestañas de Ajustes)",
		len(retratadas)+len(porLasPestanas), len(pendientes), len(delCatalogo))
}
