package adjuntos

import (
	"os"
	"path/filepath"
	"strings"
	"testing"
)

// **Lo que lee una herramienta de Windows va con marca de orden de bytes.**
//
// `makensis` con `Unicode true` y PowerShell 5.1 —el que trae Windows— sólo saben
// que un fichero es UTF-8 **si lleva BOM**; sin ella lo leen en la codificación
// del sistema y se comen las tildes, la eñe, las comillas angulares y el «¿». Y no
// es cosmético: del guion del instalador sale `InstallDir`, o sea **la carpeta
// donde se instala**, y el cliente se encontró «Error abriendo archivo para la
// escritura» con una ruta mal escrita (2026-11-23).
//
// # Y esta prueba estaba pedida por su nombre y no se había escrito
//
// El comentario de `project.nsi` dice, desde el día que se arregló aquello, que lo
// vigila `TestElGuionDelInstaladorLlevaBOM` — y **no existía en ninguna parte del
// repositorio**. Es la trampa de siempre: un comentario que nombra una guarda es
// parte del fallo mientras la guarda no esté, porque quien lo lee da por puesto lo
// que no lo está. Se vio el 2026-12-04 al añadir el segundo fichero de la lista.
//
// Se mira **la lista entera y no un fichero**, que es lo que hace que el tercero
// quede cubierto sin que nadie se acuerde de nada.
func TestElGuionDelInstaladorLlevaBOM(t *testing.T) {
	const marca = "\xef\xbb\xbf"

	// Qué lee cada uno, dicho al lado: un día habrá que decidir si un fichero
	// nuevo entra aquí, y eso se decide por quién lo lee.
	ficheros := map[string]string{
		"build/windows/installer/project.nsi":  "makensis con Unicode true",
		"herramientas/windows-diagnostico.ps1": "PowerShell 5.1, el que trae Windows",
	}

	for ruta, quienLoLee := range ficheros {
		entera := filepath.Join("..", "..", ruta)
		leido, err := os.ReadFile(entera)
		if err != nil {
			t.Errorf("%s: no se ha podido leer (%v) — si se ha movido, esta lista va con él", ruta, err)
			continue
		}
		if !strings.HasPrefix(string(leido), marca) {
			t.Errorf("%s no lleva BOM, y lo lee %s: sin ella se come las tildes y el «¿». "+
				"Hay editores que la quitan al guardar", ruta, quienLoLee)
		}
	}
}
