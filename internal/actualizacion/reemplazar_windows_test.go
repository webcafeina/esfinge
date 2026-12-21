package actualizacion

import (
	"fmt"
	"os"
	"os/exec"
	"path/filepath"
	"regexp"
	"strings"
	"syscall"
	"testing"
	"time"
)

// lanzarCon arranca el guion con las banderas de creación que se le digan, para
// poder comparar la forma de producción con las candidatas. Lo demás es lo mismo
// que hace `lanzarSuelto`.
func lanzarCon(banderas uint32, nombre string, args ...string) error {
	orden := exec.Command(nombre, args...)
	orden.Dir = os.TempDir()
	orden.SysProcAttr = &syscall.SysProcAttr{CreationFlags: banderas, HideWindow: true}
	if err := orden.Start(); err != nil {
		return err
	}
	return orden.Process.Release()
}

const (
	sinConsola    = syscall.CREATE_NEW_PROCESS_GROUP | 0x00000008 // DETACHED_PROCESS: la de producción
	consolaOculta = syscall.CREATE_NEW_PROCESS_GROUP | 0x08000000 // CREATE_NO_WINDOW
)

// quienSigueVivo retrata los procesos de consola que hay en la máquina, con su
// padre y su línea de órdenes. Es lo que convierte «se ha colgado» en «se ha
// colgado en éste».
func quienSigueVivo() string {
	guion := `Get-CimInstance Win32_Process | Where-Object { $_.Name -match '^(cmd|find|findstr|tasklist|timeout|ping|conhost|OpenConsole|WindowsTerminal)\.exe$' } | Sort-Object CreationDate | ForEach-Object { '{0,6} <- {1,6}  {2,-14} {3}' -f $_.ProcessId, $_.ParentProcessId, $_.Name, $_.CommandLine }`
	out, err := exec.Command("powershell", "-NoProfile", "-NonInteractive", "-Command", guion).CombinedOutput()
	if err != nil {
		return fmt.Sprintf("(no he podido preguntar: %v)\n%s", err, out)
	}
	return string(out)
}

// matarLoQueCuelgueDe para el árbol de un guion que se ha quedado esperando, para
// no dejar procesos colgados en la máquina ni ficheros sujetos.
func matarLoQueCuelgueDe(nombreDelGuion string) {
	guion := `Get-CimInstance Win32_Process | Where-Object { $_.Name -eq 'cmd.exe' -and $_.CommandLine -like '*` + nombreDelGuion + `*' } | ForEach-Object { taskkill /F /T /PID $_.ProcessId }`
	_ = exec.Command("powershell", "-NoProfile", "-NonInteractive", "-Command", guion).Run()
}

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
	// Las tres piezas de la espera que pueden colgarse, cada una con su recambio.
	conPing := func(g string) string {
		// `timeout` exige una consola de la que leer; `ping` no exige nada.
		return strings.ReplaceAll(g, "timeout /t 1 /nobreak >nul", "ping -n 2 127.0.0.1 >nul")
	}
	sinTuberia := func(g string) string {
		// La misma pregunta sin tubería: a un fichero, y se busca en el fichero.
		return regexp.MustCompile(`2>nul \| find ("\d+") >nul`).ReplaceAllString(conPing(g),
			`>"%~dp0vivo.txt" 2>nul & findstr /c:$1 "%~dp0vivo.txt" >nul`)
	}
	crlf := ConFinesDeLineaDeWindows
	for i, caso := range []struct {
		nombre   string
		prepara  func(string) string
		banderas uint32
		// La forma que no es la de producción se ejecuta para **saber** qué hace, no
		// para exigirle nada: lo que diga queda en el registro de la prueba.
		exigida bool
	}{
		{"como sale: sin consola", crlf, 0, true},
		{"con saltos de línea a secas, como salía", func(g string) string { return g }, 0, false},
		{"con consola oculta", crlf, consolaOculta, false},
		{"sin consola y con ping", func(g string) string { return crlf(conPing(g)) }, sinConsola, false},
		{"con consola oculta y con ping", func(g string) string { return crlf(conPing(g)) }, consolaOculta, false},
		{"sin consola, con ping y sin tubería", func(g string) string { return crlf(sinTuberia(g)) }, sinConsola, false},
		{"con consola oculta, con ping y sin tubería", func(g string) string { return crlf(sinTuberia(g)) }, consolaOculta, false},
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

			nombreDelGuion := fmt.Sprintf("actualizar-prueba-%d-%d.cmd", os.Getpid(), i)
			guion := filepath.Join(carpeta, nombreDelGuion)
			contenido := caso.prepara(GuionDeWindows(instalador, aplicacion, vivo.Process.Pid))
			if err := os.WriteFile(guion, []byte(contenido), 0o700); err != nil {
				t.Fatal(err)
			}
			// La de producción pasa por `lanzarSuelto`, para que sea **la de verdad** y
			// no una copia de sus banderas.
			var err error
			if caso.banderas == 0 {
				err = lanzarSuelto("cmd", "/c", guion)
			} else {
				err = lanzarCon(caso.banderas, "cmd", "/c", guion)
			}
			if err != nil {
				t.Fatal(err)
			}

			// Termina cuando se borra a sí mismo, que es su última línea.
			rastro := filepath.Join(carpeta, "esfinge-actualizar.log")
			leeRastro := func() string {
				b, _ := os.ReadFile(rastro)
				return string(b)
			}
			acabo := false
			// El proceso vive cinco segundos: un guion que funciona acaba en diez.
			for limite := time.Now().Add(45 * time.Second); time.Now().Before(limite); time.Sleep(250 * time.Millisecond) {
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
				t.Logf("quién sigue vivo (proceso <- padre):\n%s", quienSigueVivo())
				matarLoQueCuelgueDe(nombreDelGuion)
				falla("a los 45 segundos el guion sigue en el disco: no ha llegado a su última línea")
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
			info, errInstalado := os.Stat(instalado)
			if err := errInstalado; err != nil {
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
