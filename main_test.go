//go:build !dev

// Las pruebas de `main.go`, que lleva la misma etiqueta: con `dev` ese fichero no
// entra —la ventana la sustituye el servidor de desarrollo— y sin esta línea lo
// que se rompe es `go vet -tags dev`, o sea una puerta y no una prueba.

package main

import (
	"os"
	"path/filepath"
	"strings"
	"testing"

	"github.com/webcafeina/esfinge/internal/rutas"
)

// **El instrumento también se comprueba, que es la lección más caricaturesca de
// este arranque.**
//
// Para mirar por qué Esfinge no abre en Windows se le pidió a Wails que contara
// lo que hacía… poniendo la perilla que una compilación de producción no mira, así
// que el registro quedó mudo y el fichero ni se creó — y «no hay fichero» es
// exactamente lo que se ve cuando el programa no arranca. Una respuesta que no
// distinguía dos cosas costó una vuelta entera.
//
// Así que del rastro se afirman las dos mitades: que **escribe** con el
// diagnóstico puesto, y que **no escribe** sin él. Lo segundo no es celo: este
// fichero va al lado de las preferencias de todo el mundo.
func TestElRastroSoloEscribeConElDiagnosticoPuesto(t *testing.T) {
	carpeta := t.TempDir()
	rutas.ApartarLaCarpeta(carpeta, t.Setenv)

	dir, err := os.UserConfigDir()
	if err != nil {
		t.Fatalf("no se ha podido apartar la carpeta: %v", err)
	}
	fichero := filepath.Join(dir, "Esfinge", "rastro.log")

	t.Setenv("ESFINGE_DIAGNOSTICO", "")
	rastrear("esto no debería quedar escrito en ninguna parte")
	if _, err := os.Stat(fichero); err == nil {
		t.Error("el rastro escribe sin el diagnóstico puesto: eso deja un fichero en la carpeta de todo el mundo")
	}

	t.Setenv("ESFINGE_DIAGNOSTICO", "1")
	rastrear("primer paso")
	rastrear("segundo paso")

	leido, err := os.ReadFile(fichero)
	if err != nil {
		t.Fatalf("con el diagnóstico puesto no hay rastro que leer: %v", err)
	}
	for _, quiero := range []string{"primer paso", "segundo paso"} {
		if !strings.Contains(string(leido), quiero) {
			t.Errorf("el rastro no dice «%s»; dice:\n%s", quiero, leido)
		}
	}
	// **Añade, no pisa**: dos arranques seguidos dicen más que uno, y el caso que
	// importa —el primero abre y el segundo no— se pierde al pisar.
	if n := strings.Count(string(leido), "\n"); n != 2 {
		t.Errorf("el rastro tiene %d líneas y deberían ser 2: ¿pisa en vez de añadir?", n)
	}
}

// **Y la sonda tiene que preguntar por el nombre con el que Wails registró su
// ventana, no por el nuestro de siempre.**
//
// El nombre de clase vive ahora en tres sitios —la opción de Wails, el menú de
// Snap y esta sonda— y con `ESFINGE_SIN_CLASE` puesto **no son el mismo**: Wails
// usa el suyo. Preguntando por el nuestro, la sonda contestaría «no hay ninguna
// ventana de clase EsfingeVentana» **de una ventana que existe**, y eso es peor
// que no tener sonda: manda a buscar al sitio equivocado justo en la pasada en la
// que se está descartando el nombre propio. Es la familia de «una regla en dos
// listas», en el único sitio donde el precio es un diagnóstico falso.
func TestLaSondaPreguntaPorLaClaseQueUsaWails(t *testing.T) {
	fuente, err := os.ReadFile("main.go")
	if err != nil {
		t.Fatalf("no se ha podido leer el fuente: %v", err)
	}
	// El argumento es a su vez una llamada, así que **se cuentan los paréntesis**:
	// un `[^)]*` se queda con el primer cierre y da por malo lo que está bien, que
	// es una guarda que señala a lo correcto y acaba sin leerse.
	argumentos := argumentosDe(string(fuente), "ventana.Estado(")
	if len(argumentos) == 0 {
		t.Fatal("nadie llama a ventana.Estado: la sonda que dice si la ventana existe no se usa")
	}
	for _, arg := range argumentos {
		if arg != "claseDeLaVentanaSegunElEntorno()" {
			t.Errorf("ventana.Estado se llama con %s; tiene que ser claseDeLaVentanaSegunElEntorno(), "+
				"que es el nombre que recibió Wails", arg)
		}
	}
}

// argumentosDe saca lo que va entre los paréntesis de cada llamada, contándolos.
func argumentosDe(fuente, llamada string) []string {
	var fuera []string
	for i := 0; ; {
		j := strings.Index(fuente[i:], llamada)
		if j < 0 {
			return fuera
		}
		desde := i + j + len(llamada)
		hondo := 1
		k := desde
		for ; k < len(fuente) && hondo > 0; k++ {
			switch fuente[k] {
			case '(':
				hondo++
			case ')':
				hondo--
			}
		}
		fuera = append(fuera, strings.TrimSpace(fuente[desde:k-1]))
		i = k
	}
}
