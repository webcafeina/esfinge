package actualizacion

import (
	"fmt"
	"os"
	"os/exec"
	"strings"
)

// El cambiazo no lo puede hacer la propia aplicación: mientras corre, su paquete
// está en uso y en Windows sus ficheros están bloqueados. Así que se deja
// preparado un guion, se lanza suelto —sin quedar colgando de este proceso— y
// acto seguido la ventana se cierra. El guion espera a que el proceso muera,
// cambia lo viejo por lo nuevo y vuelve a abrir Esfinge.
//
// **Lo que no puede pasar nunca es quedarse sin aplicación.** Por eso lo viejo no
// se borra hasta que lo nuevo está en su sitio, y si algo falla se devuelve lo
// viejo a donde estaba.

// reemplazarseEnMac saca el .app de la imagen de disco y lo pone en el lugar del
// que se está ejecutando.
func reemplazarseEnMac(dmg string) error {
	paquete, err := paqueteDeLaApp()
	if err != nil {
		return err
	}

	guion, err := escribirGuion("actualizar-*.sh", fmt.Sprintf(`#!/bin/sh
# Cambia Esfinge por la versión recién descargada. Lo escribe Esfinge al
# actualizarse y se borra solo al terminar.
set -e

dmg=%[1]q
paquete=%[2]q
pid=%[3]d
monte=$(mktemp -d)
nueva=$(mktemp -d)
viejo="$paquete.reemplazado"

limpiar() {
  hdiutil detach "$monte" -quiet 2>/dev/null || true
  rm -rf "$monte" "$nueva"
}
trap limpiar EXIT

# Esperar a que la ventana se cierre de verdad. Sin esto el cambiazo pillaría al
# proceso vivo y macOS dejaría el paquete a medias.
i=0
while kill -0 "$pid" 2>/dev/null && [ $i -lt 100 ]; do
  sleep 0.1
  i=$((i + 1))
done

hdiutil attach "$dmg" -nobrowse -readonly -quiet -mountpoint "$monte"

# ditto y no cp: conserva los atributos extendidos y la firma del paquete, que
# con cp se pierden y macOS lo rechaza.
ditto "$monte/Esfinge.app" "$nueva/Esfinge.app"
hdiutil detach "$monte" -quiet

# Comprobar que lo que se ha sacado es una aplicación de verdad antes de tocar la
# que funciona.
[ -x "$nueva/Esfinge.app/Contents/MacOS/Esfinge" ] || exit 1

# La cuarentena: si la imagen la trajera marcada, el paquete instalado heredaría
# el aviso de Gatekeeper. Se quita aquí, que es donde se sabe que el fichero lo
# ha descargado Esfinge y no un navegador.
xattr -dr com.apple.quarantine "$nueva/Esfinge.app" 2>/dev/null || true

# El cambiazo, en el orden que no deja a nadie sin aplicación.
rm -rf "$viejo"
mv "$paquete" "$viejo"
if ! ditto "$nueva/Esfinge.app" "$paquete"; then
  mv "$viejo" "$paquete"
  exit 1
fi
rm -rf "$viejo"

open "$paquete"
rm -f "$0"
`, dmg, paquete, os.Getpid()))
	if err != nil {
		return err
	}
	return lanzarSuelto("/bin/sh", guion)
}

// reemplazarseEnWindows deja que el instalador NSIS haga lo suyo en silencio y
// vuelve a abrir la aplicación.
//
// El instalador ya sabe reemplazar la versión anterior y registrar los .esf; lo
// único que no puede es hacerlo con Esfinge abierta. Pedirá permiso de
// administrador, que es del sistema y no hay forma de saltárselo: se instala para
// toda la máquina.
func reemplazarseEnWindows(instalador string) error {
	yo, err := os.Executable()
	if err != nil {
		return err
	}
	return prepararElCambioEnWindows(instalador, yo, os.Getpid())
}

// prepararElCambioEnWindows escribe el guion y lo lanza suelto. Está aparte de
// `reemplazarseEnWindows` para que la prueba que corre en un Windows de verdad
// pueda llamar **a esto mismo** con un instalador y una aplicación de mentira, en
// vez de a una copia de sus tres líneas.
func prepararElCambioEnWindows(instalador, aplicacion string, pid int) error {
	guion, err := escribirGuion("actualizar-*.cmd", ConFinesDeLineaDeWindows(GuionDeWindows(instalador, aplicacion, pid)))
	if err != nil {
		return err
	}
	return lanzarSuelto("cmd", "/c", guion)
}

// ConFinesDeLineaDeWindows deja el guion con retorno de carro y salto de línea.
//
// Un `.cmd` con saltos de línea a secas **casi** funciona, que es lo malo: `cmd`
// busca las etiquetas de un `goto` leyendo el fichero a trozos, y con finales de
// Unix puede no encontrar una que caiga en mal sitio. Aquí hay un `goto :instalar`
// del que cuelga todo, y dónde cae la etiqueta depende de lo que midan las rutas
// de quien actualiza. Hasta el 2026-12-21 el guion se escribía con `\n`.
//
// **No está probado que eso haya fallado alguna vez**: se cambia porque es lo que
// un `.cmd` tiene que llevar, y la prueba que lo ejecuta en un Windows de verdad
// corre las dos formas y dice qué hace cada una.
func ConFinesDeLineaDeWindows(guion string) string {
	return strings.ReplaceAll(strings.ReplaceAll(guion, "\r\n", "\n"), "\n", "\r\n")
}

// GuionDeWindows escribe el guion que espera, instala y vuelve a abrir.
//
// Está separado de quien lo lanza **para poder leerlo desde aquí**: en esta
// máquina no hay ningún Windows donde ejecutarlo, así que lo único que se puede
// comprobar es lo que dice. Y hacía falta — ver lo del PATH justo debajo.
func GuionDeWindows(instalador, aplicacion string, pid int) string {
	return fmt.Sprintf(`@echo off
rem Cambia Esfinge por la versión recién descargada. Lo escribe Esfinge al
rem actualizarse y se borra solo al terminar.

rem **El PATH se fija al del sistema, y no es una precaución de más.**
rem
rem Este guion llama a «tasklist», a «find» y a «ping» por su nombre, y en un
rem Windows con Git instalado —o con MSYS, o con coreutils— los tres pueden
rem resolverse a sus homónimos de Unix, que están antes en el PATH. Con el «find»
rem de GNU, «find "1234"» no filtra nada: busca un directorio llamado 1234, falla,
rem y el «||» de abajo salta a instalar **en la primera vuelta**, o sea con Esfinge
rem todavía viva y sus ficheros bloqueados. El resultado es el peor posible:
rem la ventana se cierra, el instalador no puede reemplazar nada y la aplicación
rem no vuelve. Lo vio el cliente actualizando a la 2.75.0 en su Windows, con una
rem consola abierta cuyo título era «find: '1234'» — el error de GNU find, que es
rem lo que lo delató.
rem
rem Se fija el PATH entero en vez de poner la ruta absoluta en cada llamada:
rem así queda cubierto también lo que se añada después, que es justo lo que
rem nadie se acuerda de revisar.
set "PATH=%%SystemRoot%%\System32;%%SystemRoot%%;%%SystemRoot%%\System32\Wbem"

rem **De aquí para abajo este fichero se lee como UTF-8**, que es como está
rem escrito. Sin esto «cmd» lo lee en la página de códigos de la consola, y las
rem rutas de más abajo llevan el nombre de usuario de Windows: con una tilde o una
rem eñe dentro —«C:\Users\José»— el instalador no se encontraría.
chcp 65001 >nul

rem **Cada paso queda apuntado**, al lado de este guion: en la carpeta temporal,
rem «esfinge-actualizar.log». Este guion corre sin nadie delante y sin consola, y
rem hasta el 2026-12-21 no dejaba nada escrito: cuando el cliente se encontro una
rem pestaña de terminal abierta y la version de antes, no habia forma de saber en
rem que paso se habia quedado. Los apuntes van sin tildes a proposito: «cmd» lee
rem este fichero en la pagina de codigos de la consola y las estropearia.
set "RASTRO=%%~dp0esfinge-actualizar.log"
>"%%RASTRO%%" echo [%%date%% %%time%%] Empieza. Espero a que se cierre el proceso %[3]d

rem Esperar a que la ventana se cierre: mientras corre, sus ficheros están
rem bloqueados y el instalador no podría reemplazarlos.
rem
rem **El segundo de espera es un «ping», no un «timeout».** «timeout» exige una
rem consola de la que leer, y este guion corre con la entrada en «nul»: contesta
rem «Input redirection is not supported» y vuelve en el acto. Medido el 2026-12-21
rem en un Windows de GitHub: las 50 vueltas en dos segundos y medio, o sea que
rem instalaba con Esfinge todavía viva.
for /l %%%%i in (1,1,50) do (
  tasklist /fi "PID eq %[3]d" 2>nul | find "%[3]d" >nul || goto :instalar
  ping -n 2 127.0.0.1 >nul
)
>>"%%RASTRO%%" echo [%%date%% %%time%%] Tras 50 vueltas el proceso %[3]d sigue vivo. Instalo igualmente

:instalar
>>"%%RASTRO%%" echo [%%date%% %%time%%] Lanzo el instalador: %[1]s
"%[1]s" /S
>>"%%RASTRO%%" echo [%%date%% %%time%%] El instalador ha vuelto con el codigo %%errorlevel%%

rem Y se vuelve a abrir pase lo que pase: si el instalador no ha podido —porque
rem hiciera falta permiso de administrador y nadie lo diera—, lo que hay en disco
rem sigue siendo la versión de antes, que funciona. Quedarse sin aplicación es lo
rem único que este guion no puede hacer.
start "" "%[2]s"
>>"%%RASTRO%%" echo [%%date%% %%time%%] Abierta de nuevo: %[2]s
del "%%~f0"
`, instalador, aplicacion, pid)
}

// escribirGuion deja el guion en un fichero temporal, ejecutable y solo para su
// dueño: lleva rutas de esta máquina y va a correr con los permisos de quien usa
// Esfinge.
func escribirGuion(patron, contenido string) (string, error) {
	f, err := os.CreateTemp("", patron)
	if err != nil {
		return "", err
	}
	if _, err := f.WriteString(contenido); err != nil {
		f.Close()
		return "", err
	}
	if err := f.Close(); err != nil {
		return "", err
	}
	if err := os.Chmod(f.Name(), 0o700); err != nil {
		return "", err
	}
	return f.Name(), nil
}

// lanzarSuelto arranca el guion de forma que sobreviva a la muerte de Esfinge,
// que es justo lo que va a pasar un segundo después.
func lanzarSuelto(nombre string, args ...string) error {
	orden := exec.Command(nombre, args...)
	// Desde la carpeta temporal: si se quedara dentro del paquete que va a
	// reemplazar, lo estaría sujetando mientras lo cambian.
	orden.Dir = os.TempDir()
	ponerEnSuPropioGrupo(orden)
	if err := orden.Start(); err != nil {
		return fmt.Errorf("No se ha podido preparar la actualización: %w", err)
	}
	// No se espera: el guion tiene que seguir vivo cuando este proceso ya no lo
	// esté. Liberar el proceso hijo evita dejar un zombi mientras tanto.
	return orden.Process.Release()
}
