//go:build windows

package actualizacion

import (
	"os/exec"
	"syscall"
)

// consolaOculta es CREATE_NO_WINDOW: el proceso tiene consola, y no se ve.
const consolaOculta = 0x08000000

// ponerEnSuPropioGrupo desata el guion de Esfinge.
//
// En Windows no hay sesiones como en Unix: lo que hace falta es que el proceso
// no herede la consola y sobreviva por su cuenta.
//
// **Con una consola oculta, no sin consola.** Hasta la 2.95.0 esto era
// DETACHED_PROCESS, que deja a `cmd` sin ninguna — y entonces **cada programa de
// consola que el guion lanza estrena la suya**: `tasklist`, `find`, `timeout`. En
// Windows 11 eso es una pestaña de Windows Terminal por programa, y el `find` de
// la espera **no terminaba nunca**: el guion se quedaba en su primera vuelta, sin
// instalar ni volver a abrir. Es lo que vio el cliente al actualizar a la 2.95.0
// —la ventana cerrada y una pestaña vacía titulada `find "3152"`— y se reprodujo
// igual en los dos Windows de GitHub el 2026-12-21, con el retrato de procesos
// delante: `cmd` vivo, `find` vivo debajo, `tasklist` ya muerto. Con
// CREATE_NO_WINDOW los hijos heredan la consola oculta y el mismo guion espera,
// instala y sigue. **Por qué no acaba ese `find` no se ha averiguado**; lo medido
// es que con consola propia se cuelga y con la heredada no.
//
// **Y la línea de órdenes se escribe a mano.** `exec` sólo entrecomilla un
// argumento si lleva espacios, y para `cmd` también parten la coma, el punto y
// coma y el igual: con uno de ésos en la carpeta temporal —que lleva el nombre de
// usuario—, `cmd /c C:\Users\Pérez, Ana\...\actualizar.cmd` no encuentra el guion
// y no pasa nada, sin error en ninguna parte. Lo enseñó la propia prueba, cuyas
// carpetas llevaban una coma. `/s` hace que `cmd` quite sólo las comillas de
// fuera y `/d` que no corra lo que haya en el AutoRun del registro.
func ponerEnSuPropioGrupo(orden *exec.Cmd) {
	orden.SysProcAttr = &syscall.SysProcAttr{
		CreationFlags: syscall.CREATE_NEW_PROCESS_GROUP | consolaOculta,
		HideWindow:    true,
	}
	if len(orden.Args) == 3 && orden.Args[0] == "cmd" && orden.Args[1] == "/c" {
		orden.SysProcAttr.CmdLine = `cmd /d /s /c ""` + orden.Args[2] + `""`
	}
}
