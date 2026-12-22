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

// **Cada manifiesto de winget empieza por la cabecera de su esquema, y dice el suyo.**
//
// Desde el esquema 1.10 el validador de winget exige `# yaml-language-server: $schema=…` arriba
// del manifiesto, y `wingetcreate submit` valida antes de abrir el PR. Las plantillas pasaron del
// 1.6.0 al 1.28.0 el 2026-12-21 —lo pidió un revisor— **sin la cabecera**, y la publicación
// siguiente (la 2.96.0) no pudo mandarse: «Schema header not found», tres veces.
//
// # Por qué no lo vio nadie
//
// Aquel cambio se comprobó validando los rellenos **contra los esquemas JSON de Microsoft**, que
// es el camino de al lado: el esquema dice qué campos valen, no que el fichero tenga que nombrarlo.
// Y `wingetcreate` no corre en esta máquina. Lo que se afirma aquí es lo que ese validador mira y
// se puede mirar sin él: que la cabecera **es la primera línea de lo que llega**, y que su tipo y su
// versión **son los del propio manifiesto** —si no casan, el error es otro, «mismatch»—.
//
// Y la tercera pata: **que el flujo les quite la nota de plantilla**. Sin eso la cabecera queda
// debajo de una nota nuestra, y la nota —que decía que no llegaba— salía publicada en el PR.
func TestLosManifiestosDeWingetEmpiezanPorSuEsquema(t *testing.T) {
	cabecera := regexp.MustCompile(`^# yaml-language-server: \$schema=https://aka\.ms/winget-manifest\.(\w+)\.([0-9.]+)\.schema\.json$`)
	campo := func(texto, nombre string) string {
		m := regexp.MustCompile(`(?m)^` + nombre + `: (\S+)$`).FindStringSubmatch(texto)
		if m == nil {
			return ""
		}
		return m[1]
	}
	plantillas := []string{
		"Webcafeina.Esfinge.yaml",
		"Webcafeina.Esfinge.locale.es-ES.yaml",
		"Webcafeina.Esfinge.installer.yaml",
	}
	for _, nombre := range plantillas {
		plantilla := leer(t, "../../empaquetado/winget/"+nombre)
		// Lo mismo que hace el `awk` del flujo: fuera lo de antes de la primera línea en blanco.
		_, llega, hay := strings.Cut(plantilla, "\n\n")
		if !hay {
			t.Fatalf("%s: no tiene la nota de plantilla seguida de una línea en blanco", nombre)
		}
		primera, _, _ := strings.Cut(llega, "\n")
		m := cabecera.FindStringSubmatch(primera)
		if m == nil {
			t.Errorf("%s: lo primero que llega a winget es %q y tiene que ser la cabecera del esquema; "+
				"sin ella `wingetcreate submit` contesta «Schema header not found» y no abre el PR", nombre, primera)
			continue
		}
		if tipo := campo(llega, "ManifestType"); m[1] != tipo {
			t.Errorf("%s: la cabecera nombra el esquema %q y el manifiesto es de tipo %q", nombre, m[1], tipo)
		}
		if version := campo(llega, "ManifestVersion"); m[2] != version {
			t.Errorf("%s: la cabecera nombra el esquema %s y el manifiesto dice ManifestVersion %s", nombre, m[2], version)
		}
	}

	// Y el bucle que quita las notas tiene que alcanzar a estos tres.
	yaml := leer(t, "../../.github/workflows/canales.yml")
	bucle := regexp.MustCompile(`(?m)^\s*for f in (.*); do\n\s*awk 'quitando`).FindStringSubmatch(yaml)
	if bucle == nil {
		t.Fatal("no encuentro el bucle del flujo que quita la nota de cada plantilla, o cambió de forma")
	}
	if !strings.Contains(bucle[1], "recetas/winget/") {
		t.Errorf("el bucle que quita las notas no pasa por los manifiestos de winget (%s): la cabecera "+
			"del esquema quedaría debajo de una nota nuestra, y la nota saldría en el PR", bucle[1])
	}
}
