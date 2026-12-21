package actualizacion

import (
	"fmt"
	"io"
	"os"
	"os/exec"
	"path/filepath"
	"strings"
	"testing"
	"time"
)

// **La actualización de Windows, ejecutada.**
//
// Las pruebas de `reemplazar_test.go` leen lo que el guion dice, porque donde se
// escriben no hay ningún Windows. Y eso deja sin probar lo único que importa: que
// `cmd` lo entienda y haga las cuatro cosas en orden. Ha fallado dos veces en el
// equipo del cliente —la 2.75.0 y la 2.95.0— y las dos se supo por él.
//
// Aquí corre de verdad, en las máquinas de Windows de GitHub, y **con la forma de
// producción entera**: un proceso que hace de Esfinge llama a
// `prepararElCambioEnWindows` —lo mismo que llama la aplicación— con su propio
// PID, y se muere. Lo que queda es el guion, solo, esperando a que ese proceso
// desaparezca para lanzar un instalador y una aplicación de mentira, que sólo dejan
// una marca.
//
// Los tres papeles los hace **el binario de esta misma prueba**, copiado con otro
// nombre: el instalador y la aplicación tienen que ser un `.exe`, porque llamar a
// un `.cmd` desde otro sin `call` no vuelve —la primera versión de esta prueba los
// hizo así y el guion se acababa en el instalador—.

const (
	// Quien lleva esto en el entorno hace de Esfinge: prepara el cambio y se muere.
	papelDeEsfinge = "ESFINGE_PRUEBA_HAGO_DE_ESFINGE"
	// Y quien se llama así sólo deja una marca al lado, con lo que le pasaron.
	deMentira = "de mentira"
)

func TestMain(m *testing.M) {
	yo, _ := os.Executable()
	switch {
	case strings.Contains(filepath.Base(yo), deMentira):
		// El nombre manda sobre el entorno: el instalador y la aplicación heredan el
		// entorno de quien hace de Esfinge.
		_ = os.WriteFile(yo+".txt", []byte(strings.Join(os.Args[1:], " ")+"\n"), 0o600)
		os.Exit(0)
	case os.Getenv(papelDeEsfinge) != "":
		// Trae las dos rutas. La ventana de verdad se cierra a los 400 ms; aquí son
		// tres segundos para que la espera del guion dé más de una vuelta.
		rutas := strings.SplitN(os.Getenv(papelDeEsfinge), "|", 2)
		if err := prepararElCambioEnWindows(rutas[0], rutas[1], os.Getpid()); err != nil {
			fmt.Fprintln(os.Stderr, err)
			os.Exit(1)
		}
		time.Sleep(3 * time.Second)
		os.Exit(0)
	}
	os.Exit(m.Run())
}

// quienSigueVivo retrata los procesos de consola que hay en la máquina, con su
// padre y su línea de órdenes. Es lo que convierte «se ha colgado» en «se ha
// colgado en éste», y lo que dijo el 2026-12-21 que era el `find`.
func quienSigueVivo() string {
	guion := `Get-CimInstance Win32_Process | Where-Object { $_.Name -match '^(cmd|find|tasklist|timeout|ping|chcp|conhost|OpenConsole|WindowsTerminal)\.exe$' } | Sort-Object CreationDate | ForEach-Object { '{0,6} <- {1,6}  {2,-14} {3}' -f $_.ProcessId, $_.ParentProcessId, $_.Name, $_.CommandLine }`
	out, err := exec.Command("powershell", "-NoProfile", "-NonInteractive", "-Command", guion).CombinedOutput()
	if err != nil {
		return fmt.Sprintf("(no he podido preguntar: %v)\n%s", err, out)
	}
	return string(out)
}

// matarLosGuiones para los guiones de actualizar que se hayan quedado esperando,
// con lo que cuelgue de ellos, para no dejar procesos en la máquina.
func matarLosGuiones() {
	guion := `Get-CimInstance Win32_Process | Where-Object { $_.Name -eq 'cmd.exe' -and $_.CommandLine -like '*\actualizar-*.cmd*' } | ForEach-Object { taskkill /F /T /PID $_.ProcessId }`
	_ = exec.Command("powershell", "-NoProfile", "-NonInteractive", "-Command", guion).Run()
}

func copiar(t *testing.T, de, a string) {
	t.Helper()
	origen, err := os.Open(de)
	if err != nil {
		t.Fatal(err)
	}
	defer origen.Close()
	destino, err := os.OpenFile(a, os.O_CREATE|os.O_WRONLY|os.O_TRUNC, 0o700)
	if err != nil {
		t.Fatal(err)
	}
	if _, err := io.Copy(destino, origen); err != nil {
		t.Fatal(err)
	}
	if err := destino.Close(); err != nil {
		t.Fatal(err)
	}
}

func TestActualizarEnUnWindowsDeVerdad(t *testing.T) {
	yo, err := os.Executable()
	if err != nil {
		t.Fatal(err)
	}
	for _, caso := range []struct {
		nombre string
		// La carpeta hace de carpeta temporal **y** de carpeta de la aplicación. En
		// un equipo de verdad la temporal lleva dentro el nombre de usuario de
		// Windows, que no elige Esfinge.
		carpeta string
	}{
		{"en una carpeta corriente", "esfinge"},
		// El espacio es `C:\Program Files`; la coma parte una línea de `cmd` que no
		// vaya entre comillas; y la tilde y la eñe no sobreviven si el guion se lee en
		// la página de códigos de la consola.
		{"con espacio, coma, tilde y eñe en la ruta", "Peña, José María"},
		// **Y la coma sin ningún espacio**, que es el caso que de verdad parte la línea:
		// con un espacio en la ruta `exec` ya la entrecomilla él, y la coma queda
		// dentro. Lo dijo mutar las comillas con sólo el caso de arriba: seguía en verde.
		{"con coma y sin espacio en la ruta", "Peña,José"},
	} {
		t.Run(caso.nombre, func(t *testing.T) {
			// No `t.TempDir()`: lleva dentro el nombre de la subprueba, y entonces las dos
			// carpetas tendrían coma y tilde.
			raiz, err := os.MkdirTemp("", "esf")
			if err != nil {
				t.Fatal(err)
			}
			t.Cleanup(func() { _ = os.RemoveAll(raiz) })
			carpeta := filepath.Join(raiz, caso.carpeta)
			if err := os.MkdirAll(carpeta, 0o700); err != nil {
				t.Fatal(err)
			}
			instalador := filepath.Join(carpeta, "Instalador "+deMentira+".exe")
			aplicacion := filepath.Join(carpeta, "Esfinge "+deMentira+".exe")
			copiar(t, yo, instalador)
			copiar(t, yo, aplicacion)

			// Quien hace de Esfinge: prepara el cambio como la aplicación y se muere.
			esfinge := exec.Command(yo)
			esfinge.Env = append(os.Environ(),
				papelDeEsfinge+"="+instalador+"|"+aplicacion,
				"TMP="+carpeta, "TEMP="+carpeta)
			esfinge.Stderr = os.Stderr
			if err := esfinge.Run(); err != nil {
				t.Fatalf("quien hace de Esfinge no ha podido preparar el cambio: %v", err)
			}
			murio := time.Now()

			guiones := func() []string {
				g, _ := filepath.Glob(filepath.Join(carpeta, "actualizar-*.cmd"))
				return g
			}
			rastro := func() string {
				b, _ := os.ReadFile(filepath.Join(carpeta, "esfinge-actualizar.log"))
				return string(b)
			}
			// **Que el guion haya existido**: si no se llegó a escribir ahí, «ya no
			// está» no querría decir que ha terminado.
			if rastro() == "" && len(guiones()) == 0 {
				t.Fatalf("no hay ni guion ni rastro en %s: el cambio no se ha preparado ahí", carpeta)
			}

			// Termina cuando se borra a sí mismo, que es su última línea. El proceso ya
			// ha muerto: un guion que funciona acaba en un par de segundos.
			acabo := false
			for limite := time.Now().Add(45 * time.Second); time.Now().Before(limite); time.Sleep(250 * time.Millisecond) {
				if len(guiones()) == 0 {
					acabo = true
					break
				}
			}
			t.Logf("el rastro:\n%s", rastro())
			if !acabo {
				t.Logf("quién sigue vivo (proceso <- padre):\n%s", quienSigueVivo())
				matarLosGuiones()
				t.Fatal("a los 45 segundos el guion sigue en el disco: no ha llegado a su última línea")
			}

			// 1. Esperó: el instalador corre **después** de que muera quien hacía de Esfinge.
			marca := instalador + ".txt"
			info, err := os.Stat(marca)
			if err != nil {
				t.Fatalf("el instalador no ha corrido: %v", err)
			}
			if info.ModTime().Before(murio.Add(-500 * time.Millisecond)) {
				t.Errorf("el instalador corrió %v antes de que se cerrara Esfinge: no esperó", murio.Sub(info.ModTime()))
			}
			// 2. Y lo llamó en silencio.
			if b, _ := os.ReadFile(marca); strings.TrimSpace(string(b)) != "/S" {
				t.Errorf("el instalador recibió %q en vez de /S", strings.TrimSpace(string(b)))
			}
			// 3. Volvió a abrir la aplicación. `start` no espera, así que se le da un respiro.
			abrio := false
			for limite := time.Now().Add(15 * time.Second); time.Now().Before(limite); time.Sleep(250 * time.Millisecond) {
				if _, err := os.Stat(aplicacion + ".txt"); err == nil {
					abrio = true
					break
				}
			}
			if !abrio {
				t.Error("la aplicación no se ha vuelto a abrir")
			}
			// 4. Y lo dejó escrito, paso a paso y en orden.
			r := rastro()
			por := 0
			for _, apunte := range []string{"Empieza", "Lanzo el instalador", "ha vuelto con el codigo 0", "Abierta de nuevo"} {
				i := strings.Index(r[por:], apunte)
				if i < 0 {
					t.Errorf("al rastro le falta %q, o no va en su sitio", apunte)
					break
				}
				por += i + len(apunte)
			}
			if strings.Contains(r, "sigue vivo") {
				t.Error("el rastro dice que se cansó de esperar a un proceso que duraba tres segundos")
			}
		})
	}
}
