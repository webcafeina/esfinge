package adjuntos

import (
	"regexp"
	"strings"
	"testing"
)

// El trabajo de winget escribe el título del PR en un sitio y lo **busca** en otro: lo abre
// `wingetcreate submit --prtitle "…"` y, más abajo, el paso que firma el CLA encuentra ese PR con
// `gh pr list --search "… in:title"`.
//
// # Por qué se comparan
//
// Si alguien cambia el título —y habrá que cambiarlo el día que Esfinge entre en winget, de «New
// package: … version X» a «Update: … to X»— y no la búsqueda, **el PR se abre y el CLA no se
// firma**: el paso avisa, sale en verde, y el PR se queda con `Needs-CLA` sin que nadie lo mire.
// Ya pasó con tres PRs amontonados en noviembre, por otra causa y con la misma cara.
//
// Lo que se afirma es que **cada palabra de la búsqueda está en el título**, que es como busca
// GitHub en `in:title`.
func TestElTituloDelPRDeWingetLoEncuentraElCLA(t *testing.T) {
	yaml := leer(t, "../../.github/workflows/canales.yml")

	titulo := regexp.MustCompile(`wingetcreate\.exe submit --prtitle "([^"]+)"`).FindStringSubmatch(yaml)
	if titulo == nil {
		t.Fatal("el envío a winget ya no pone el título del PR con --prtitle: lo pidió su revisor " +
			"(«New package: Publisher.Name version X.Y.Z») y sin él sale «Webcafeina.Esfinge version X»")
	}
	busqueda := regexp.MustCompile(`--search "([^"]+) in:title"`).FindStringSubmatch(yaml)
	if busqueda == nil {
		t.Fatal("no encuentro la búsqueda con la que el paso del CLA localiza el PR, o cambió de forma")
	}

	if !strings.HasPrefix(titulo[1], "New package: ") && !strings.HasPrefix(titulo[1], "Update: ") {
		t.Errorf("el título %q no empieza como pide la plantilla de winget-pkgs: «New package: » o «Update: »", titulo[1])
	}
	if !strings.Contains(titulo[1], "Webcafeina.Esfinge") {
		t.Errorf("el título %q no lleva el identificador del paquete", titulo[1])
	}
	const version = "$env:VERSION_QUE_SUBE"
	if !strings.Contains(titulo[1], version) || !strings.Contains(busqueda[1], version) {
		t.Errorf("la versión tiene que ir en los dos: título %q, búsqueda %q", titulo[1], busqueda[1])
	}

	// La versión se cambia por un número y no por una palabra: la primera versión de esto ponía
	// «VERSION», que en minúsculas **es** la palabra «version» de la búsqueda, y con eso un título
	// sin ella pasaba en verde. Lo dijo mutarla.
	palabras := func(s string) []string {
		return strings.FieldsFunc(strings.ReplaceAll(s, version, "0"), func(r rune) bool {
			return r == ' ' || r == ':' || r == '.'
		})
	}
	enElTitulo := map[string]bool{}
	for _, p := range palabras(titulo[1]) {
		enElTitulo[strings.ToLower(p)] = true
	}
	for _, p := range palabras(busqueda[1]) {
		if !enElTitulo[strings.ToLower(p)] {
			t.Errorf("la búsqueda del CLA pide %q y el título es %q: el PR se abriría y nadie firmaría el CLA", p, titulo[1])
		}
	}
}
