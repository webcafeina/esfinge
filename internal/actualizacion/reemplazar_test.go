package actualizacion

import (
	"os"
	"regexp"
	"strings"
	"testing"
)

// **El guion de Windows no puede llamar a nada por su nombre a secas.**
//
// Esta prueba existe por un fallo que llegó a los equipos de los clientes: el
// guion filtraba la salida de `tasklist` con `find`, y en un Windows con Git
// instalado el `find` que gana en el PATH es el de GNU. Ése no filtra: busca un
// directorio con ese nombre, falla, y el `||` salta a instalar **en la primera
// vuelta** — con Esfinge viva y sus ficheros bloqueados. La ventana se cerraba,
// el instalador no podía reemplazar nada y la aplicación no volvía a abrirse.
//
// Aquí no hay ningún Windows donde ejecutarlo, así que **lo único que se puede
// comprobar es lo que el guion dice**. Lo que lo cierra es fijar el PATH, y lo
// que esta prueba vigila es que siga fijado y antes de la primera llamada.
func TestElGuionDeWindowsNoSeFiaDelPATH(t *testing.T) {
	g := GuionDeWindows(`C:\Temp\Esfinge-instalador.exe`, `C:\Program Files\Esfinge\Esfinge.exe`, 2228)

	fija := regexp.MustCompile(`(?mi)^\s*set\s+"PATH=%SystemRoot%\\System32;`)
	sitio := fija.FindStringIndex(g)
	if sitio == nil {
		t.Fatal("el guion no fija el PATH al del sistema, así que un «find» de GNU en el PATH lo rompe")
	}

	// Y **antes de la primera llamada**: fijarlo después no protege a nadie.
	//
	// Se mira sobre el guion **sin sus comentarios**, y eso no es un detalle: la
	// primera versión de esta guarda buscaba las órdenes en el texto entero y se
	// encontraba con el comentario que explica justo esto —que nombra las tres—,
	// así que daba por roto un guion correcto. Es la misma trampa que la guarda de
	// `rellenar`, que preguntaba si el marcador aparecía en el fichero y aparecía en
	// el comentario de al lado: **una guarda pregunta por lo que se ejecuta.**
	sinComentarios := g
	for _, linea := range strings.Split(g, "\n") {
		if strings.HasPrefix(strings.TrimSpace(strings.ToLower(linea)), "rem") {
			sinComentarios = strings.Replace(sinComentarios, linea, "", 1)
		}
	}
	donde := regexp.MustCompile(`(?mi)^\s*set\s+"PATH=`).FindStringIndex(sinComentarios)
	if donde == nil {
		t.Fatal("el PATH se fija sólo dentro de un comentario")
	}
	for _, orden := range []string{"tasklist", "find ", "ping ", "chcp "} {
		if i := strings.Index(sinComentarios, orden); i >= 0 && i < donde[0] {
			t.Errorf("%q se llama antes de fijar el PATH", strings.TrimSpace(orden))
		}
	}
}

// **Y vuelve a abrir la aplicación pase lo que pase.**
//
// Es la promesa que encabeza este fichero —«lo que no puede pasar nunca es
// quedarse sin aplicación»— y la que el fallo de arriba rompió. Si el instalador
// no ha podido hacer su trabajo, en disco sigue estando la versión de antes, que
// funciona: lo que no vale es condicionar el arranque al éxito de la instalación.
func TestElGuionDeWindowsVuelveAAbrirAunqueFalleElInstalador(t *testing.T) {
	g := GuionDeWindows(`C:\Temp\inst.exe`, `C:\Archivos\Esfinge.exe`, 7)

	instala := strings.Index(g, `"C:\Temp\inst.exe" /S`)
	abre := strings.Index(g, `start "" "C:\Archivos\Esfinge.exe"`)
	if instala < 0 {
		t.Fatal("el guion no lanza el instalador en silencio")
	}
	if abre < 0 {
		t.Fatal("el guion no vuelve a abrir Esfinge")
	}
	if abre < instala {
		t.Error("abre antes de instalar")
	}

	// Sin condición de por medio: ni un «if errorlevel», ni un «||», ni un salto.
	//
	// **Los apuntes del rastro no cuentan**: nombran el código de salida para
	// dejarlo escrito, no para decidir nada con él. Se quitan esas líneas —las que
	// empiezan por la redirección al rastro— y se mira lo que queda.
	var queda []string
	for _, linea := range strings.Split(g[instala:abre], "\n") {
		if !strings.HasPrefix(strings.TrimSpace(linea), `>>"%RASTRO%"`) {
			queda = append(queda, linea)
		}
	}
	entre := strings.Join(queda, "\n")
	for _, condicion := range []string{"errorlevel", "||", "goto"} {
		if strings.Contains(strings.ToLower(entre), condicion) {
			t.Errorf("entre instalar y abrir hay un %q: si el instalador falla, nadie recupera la aplicación", condicion)
		}
	}
}

// El guion se escribe entero con lo que se le pasa, sin dejar ningún verbo de
// formato sin sustituir. Una errata ahí da un guion que no hace nada y que nadie
// vería hasta estar publicado.
func TestElGuionDeWindowsNoDejaNadaSinRellenar(t *testing.T) {
	g := GuionDeWindows(`C:\i.exe`, `C:\a.exe`, 99)
	for _, resto := range []string{"%!", "%[1]", "%[2]", "%[3]", "MISSING", "EXTRA"} {
		if strings.Contains(g, resto) {
			t.Errorf("el guion sale con %q dentro:\n%s", resto, g)
		}
	}
	for _, loSuyo := range []string{`C:\i.exe`, `C:\a.exe`, "PID eq 99"} {
		if !strings.Contains(g, loSuyo) {
			t.Errorf("el guion no lleva %q", loSuyo)
		}
	}
}

// **El guion deja escrito por dónde va, y eso es lo único que se puede leer después.**
//
// Corre sin consola y sin nadie delante, en el Windows de otro. El 2026-12-21 el
// cliente se encontró una pestaña de terminal abierta, la versión de antes, y
// ninguna forma de saber si el guion se había quedado esperando, si el instalador
// había pedido permiso o si ni siquiera había llegado a lanzarlo. Es la regla de
// «un fallo mudo no se depura»: antes de la causa, la voz.
//
// Lo que se vigila es que **cada tramo tenga su apunte y en su sitio**: uno antes
// de esperar, uno antes del instalador, uno después con su código, y uno después
// de abrir. Un rastro que sólo dijera «empieza» no distinguiría ninguno de los
// tres casos de arriba.
func TestElGuionDeWindowsApuntaCadaPaso(t *testing.T) {
	g := GuionDeWindows(`C:\Temp\inst.exe`, `C:\Archivos\Esfinge.exe`, 4321)

	if !strings.Contains(g, `set "RASTRO=%~dp0esfinge-actualizar.log"`) {
		t.Fatal("el guion no dice dónde deja su rastro")
	}
	pasos := []struct{ que, ancla string }{
		{"el primer apunte, que estrena el fichero", `>"%RASTRO%" echo`},
		{"la espera", `tasklist /fi "PID eq 4321"`},
		{"el apunte de antes de instalar", "Lanzo el instalador"},
		{"el instalador", `"C:\Temp\inst.exe" /S`},
		{"el apunte con el código del instalador", "%errorlevel%"},
		{"abrir la aplicación", `start "" "C:\Archivos\Esfinge.exe"`},
		{"el apunte de después de abrir", "Abierta de nuevo"},
		{"borrarse", `del "%~f0"`},
	}
	por := 0
	for _, p := range pasos {
		i := strings.Index(g[por:], p.ancla)
		if i < 0 {
			t.Fatalf("falta %s (%q), o no va después del paso anterior", p.que, p.ancla)
		}
		por += i + len(p.ancla)
	}

	// **El primero crea el fichero y los demás añaden.** Con `>` en todos, cada
	// apunte borraría el anterior y quedaría sólo el último: justo el paso que
	// menos falta hace saber.
	if n := strings.Count(g, `>"%RASTRO%" echo`) - strings.Count(g, `>>"%RASTRO%" echo`); n != 1 {
		t.Errorf("hay %d apuntes que estrenan el fichero; tiene que ser uno", n)
	}

	// **Y lo que se apunta va sin tildes ni eñes**: `cmd` lee el guion en la página
	// de códigos de la consola, así que un apunte con acentos sale estropeado en el
	// fichero que hay que leer para entender el fallo.
	for _, linea := range strings.Split(g, "\n") {
		l := strings.TrimSpace(linea)
		if !strings.HasPrefix(l, `>"%RASTRO%"`) && !strings.HasPrefix(l, `>>"%RASTRO%"`) {
			continue
		}
		for _, r := range l {
			if r > 127 {
				t.Errorf("un apunte del rastro lleva %q, que no es ASCII: %s", r, l)
				break
			}
		}
	}
}

// sinLosComentarios deja del guion sólo lo que `cmd` ejecuta.
func sinLosComentarios(guion string) string {
	var out []string
	for _, linea := range strings.Split(guion, "\n") {
		if !strings.HasPrefix(strings.ToLower(strings.TrimSpace(linea)), "rem") {
			out = append(out, linea)
		}
	}
	return strings.Join(out, "\n")
}

// **La espera no usa `timeout`.**
//
// `timeout` exige una consola de la que leer y este guion corre con la entrada en
// `nul`: contesta «Input redirection is not supported» y vuelve en el acto. Medido
// en un Windows de GitHub el 2026-12-21: las cincuenta vueltas de la espera en dos
// segundos y medio, y el instalador lanzado con el proceso todavía vivo. El segundo
// lo da un `ping`, que no pide nada.
func TestElGuionDeWindowsNoEsperaConTimeout(t *testing.T) {
	guion := sinLosComentarios(GuionDeWindows(`C:\t\i.exe`, `C:\t\a.exe`, 4321))
	if strings.Contains(strings.ToLower(guion), "timeout") {
		t.Error("el guion vuelve a esperar con «timeout», que sin consola no espera nada")
	}
	if !strings.Contains(guion, "ping -n 2 127.0.0.1 >nul") {
		t.Error("la espera ya no lleva su segundo: sin él da las cincuenta vueltas en lo que tarda «tasklist»")
	}
}

// **Las rutas se leen como UTF-8 antes de usarse.**
//
// El guion se escribe en UTF-8 y `cmd` lo lee en la página de códigos de la
// consola: con una tilde o una eñe en el nombre de usuario de Windows —que va
// dentro de la ruta del instalador—, el instalador no se encuentra. `chcp 65001`
// tiene que ir **antes** de la primera línea que nombra una ruta.
func TestElGuionDeWindowsLeeSusRutasEnUTF8(t *testing.T) {
	guion := sinLosComentarios(GuionDeWindows(`C:\Users\José\i.exe`, `C:\Users\José\a.exe`, 4321))
	pagina := strings.Index(guion, "chcp 65001")
	ruta := strings.Index(guion, `C:\Users\José`)
	if pagina < 0 {
		t.Fatal("el guion no pasa a UTF-8: una ruta con tilde no se encontraría")
	}
	if ruta < 0 {
		t.Fatal("el guion no nombra la ruta del instalador: esta prueba no está mirando nada")
	}
	if pagina > ruta {
		t.Error("«chcp 65001» va después de la primera ruta, que es cuando ya no sirve")
	}
}

// **El guion se lanza con una consola oculta, y no sin consola.**
//
// Sin consola (DETACHED_PROCESS) cada programa que el guion llama estrena la suya,
// y el `find` de la espera no termina nunca: así se quedó la actualización a la
// 2.95.0 en el Windows del cliente, y así se reprodujo en los dos de GitHub. Lo que
// de verdad lo prueba es `TestActualizarEnUnWindowsDeVerdad`, que sólo corre allí;
// ésta lee el fuente para que cambiar la bandera se vea también desde aquí.
//
// Y la línea de órdenes va entrecomillada a mano: `exec` sólo pone comillas si hay
// espacios, y a `cmd` también le parte la ruta una coma.
func TestElGuionDeWindowsSeLanzaConConsolaOculta(t *testing.T) {
	b, err := os.ReadFile("grupo_windows.go")
	if err != nil {
		t.Fatal(err)
	}
	var codigo []string
	for _, linea := range strings.Split(string(b), "\n") {
		if !strings.HasPrefix(strings.TrimSpace(linea), "//") {
			codigo = append(codigo, linea)
		}
	}
	fuente := strings.Join(codigo, "\n")
	if !strings.Contains(fuente, "const consolaOculta = 0x08000000") ||
		!strings.Contains(fuente, "syscall.CREATE_NEW_PROCESS_GROUP | consolaOculta") {
		t.Error("el guion ya no se lanza con CREATE_NO_WINDOW")
	}
	if strings.Contains(fuente, "0x00000008") || strings.Contains(fuente, "DETACHED_PROCESS") {
		t.Error("el guion vuelve a lanzarse sin consola (DETACHED_PROCESS): su «find» se queda colgado")
	}
	if !strings.Contains(fuente, "`cmd /d /s /c \"\"` + orden.Args[2] + `\"\"`") {
		t.Error("la línea de órdenes ya no entrecomilla la ruta del guion: con una coma en la carpeta temporal, «cmd» no lo encuentra")
	}
}
