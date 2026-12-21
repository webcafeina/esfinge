package actualizacion

import (
	"os"
	"os/exec"
	"path/filepath"
	"strings"
	"testing"
	"time"
)

// **El guion de Windows, ejecutado.**
//
// Las pruebas de `reemplazar_test.go` leen lo que el guion dice, porque donde se
// escriben no hay ningún Windows. Y eso deja sin probar lo único que importa: que
// `cmd` lo entienda y haga las cuatro cosas en orden. Este guion ha fallado ya dos
// veces en el equipo del cliente —la 2.75.0 y la 2.95.0— y las dos se supo por él.
//
// Aquí corre de verdad, en la máquina de Windows de GitHub, **lanzado como lo lanza
// producción** (`lanzarSuelto`, sin consola y suelto) y contra un instalador y una
// aplicación de mentira que sólo dejan una marca. Lo que tiene que esperar es un
// proceso vivo, no un número inventado: con un PID que no existe el `find` falla en
// la primera vuelta y la espera no se ejercita.
//
// Las rutas llevan **un espacio**, como `C:\Program Files`, que es donde vive la
// aplicación de verdad.
func TestElGuionDeWindowsCorreDeVerdad(t *testing.T) {
	for _, caso := range []struct {
		nombre  string
		prepara func(string) string
		// La forma que no es la de producción se ejecuta para **saber** qué hace, no
		// para exigirle nada: lo que diga queda en el registro de la prueba.
		exigida bool
	}{
		{"con los finales de línea de Windows, que es como sale", ConFinesDeLineaDeWindows, true},
		{"con saltos de línea a secas, que es como salía", func(g string) string { return g }, false},
	} {
		t.Run(caso.nombre, func(t *testing.T) {
			carpeta := t.TempDir()
			instalado := filepath.Join(carpeta, "instalado.txt")
			abierta := filepath.Join(carpeta, "abierta.txt")
			instalador := filepath.Join(carpeta, "instalador de mentira.cmd")
			aplicacion := filepath.Join(carpeta, "aplicacion de mentira.cmd")
			escribe := func(camino, cuerpo string) {
				t.Helper()
				if err := os.WriteFile(camino, []byte(strings.ReplaceAll(cuerpo, "\n", "\r\n")), 0o700); err != nil {
					t.Fatal(err)
				}
			}
			// El instalador apunta con qué argumento lo llamaron, que tiene que ser `/S`.
			escribe(instalador, "@echo off\n>\""+instalado+"\" echo %1\n")
			escribe(aplicacion, "@echo off\n>\""+abierta+"\" echo abierta\nexit\n")

			// Lo que el guion espera: un proceso que vive unos segundos.
			vivo := exec.Command("ping", "-n", "5", "127.0.0.1")
			if err := vivo.Start(); err != nil {
				t.Fatal(err)
			}
			murio := make(chan time.Time, 1)
			go func() { _ = vivo.Wait(); murio <- time.Now() }()

			guion := filepath.Join(carpeta, "actualizar-prueba.cmd")
			contenido := caso.prepara(GuionDeWindows(instalador, aplicacion, vivo.Process.Pid))
			if err := os.WriteFile(guion, []byte(contenido), 0o700); err != nil {
				t.Fatal(err)
			}
			if err := lanzarSuelto("cmd", "/c", guion); err != nil {
				t.Fatal(err)
			}

			// Termina cuando se borra a sí mismo, que es su última línea.
			rastro := filepath.Join(carpeta, "esfinge-actualizar.log")
			leeRastro := func() string {
				b, _ := os.ReadFile(rastro)
				return string(b)
			}
			acabo := false
			for limite := time.Now().Add(90 * time.Second); time.Now().Before(limite); time.Sleep(250 * time.Millisecond) {
				if _, err := os.Stat(guion); os.IsNotExist(err) {
					acabo = true
					break
				}
			}
			falla := t.Errorf
			if !caso.exigida {
				falla = func(formato string, args ...any) { t.Logf("(sólo se apunta) "+formato, args...) }
			}
			t.Logf("el rastro:\n%s", leeRastro())
			if !acabo {
				falla("a los 90 segundos el guion sigue en el disco: no ha llegado a su última línea")
				return
			}

			// 1. Esperó: el instalador corre **después** de que el proceso muera.
			var cuando time.Time
			select {
			case cuando = <-murio:
			case <-time.After(10 * time.Second):
				falla("el guion acabó y el proceso que tenía que esperar sigue vivo")
				return
			}
			info, err := os.Stat(instalado)
			if err != nil {
				falla("el instalador no ha corrido: %v", err)
				return
			}
			if info.ModTime().Before(cuando.Add(-500 * time.Millisecond)) {
				falla("el instalador corrió %v antes de que muriera el proceso: no esperó",
					cuando.Sub(info.ModTime()))
			}
			// 2. Y lo llamó en silencio.
			if b, _ := os.ReadFile(instalado); !strings.Contains(string(b), "/S") {
				falla("el instalador recibió %q en vez de /S", strings.TrimSpace(string(b)))
			}
			// 3. Volvió a abrir la aplicación. `start` no espera, así que se le da un respiro.
			abrio := false
			for limite := time.Now().Add(15 * time.Second); time.Now().Before(limite); time.Sleep(250 * time.Millisecond) {
				if _, err := os.Stat(abierta); err == nil {
					abrio = true
					break
				}
			}
			if !abrio {
				falla("la aplicación no se ha vuelto a abrir")
			}
			// 4. Y lo dejó escrito, paso a paso y en orden.
			r := leeRastro()
			por := 0
			for _, apunte := range []string{"Empieza", "Lanzo el instalador", "ha vuelto con el codigo 0", "Abierta de nuevo"} {
				i := strings.Index(r[por:], apunte)
				if i < 0 {
					falla("al rastro le falta %q, o no va en su sitio", apunte)
					break
				}
				por += i + len(apunte)
			}
			if strings.Contains(r, "sigue vivo") {
				falla("el rastro dice que se cansó de esperar a un proceso que duraba cinco segundos")
			}
		})
	}
}
