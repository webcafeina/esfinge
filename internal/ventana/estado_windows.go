//go:build windows

package ventana

import (
	"fmt"
	"unsafe"

	"golang.org/x/sys/windows"
)

// **`GWL_STYLE` y `GWL_EXSTYLE` son negativos, y van como variables.** Una
// constante negativa no cabe en un `uintptr`, que es lo que recibe `Call`, así
// que como constantes no compilan ni para Windows — y aquí no se compila Windows
// en cada vuelta. Como variables se convierten al pasarlas y se siguen leyendo
// como los −16 y −20 que son.
var (
	gwlStyle   = int32(-16)
	gwlExStyle = int32(-20)
)

// claseDeWails es el nombre que registra Wails cuando no se le da otro.
const claseDeWails = "wailsWindow"

// Estado cuenta en una línea cómo está la ventana de Wails, buscándola por el
// nombre de clase que se le dio en `wails.Run`.
//
// # Para qué existe
//
// Desde la 2.72.0 Esfinge **no abre en Windows** y lo único que se ve desde fuera
// es medio segundo de cursor y nada: ni ventana, ni Alt+Tab, ni barra de tareas, y
// ninguna entrada en el Visor de eventos. Con el registro de diagnóstico se llegó
// a saber que el proceso vive, que el WebView2 sirve la página y que la interfaz
// contesta a Go — y ahí se acababa. Lo que faltaba es **la pregunta que parte el
// problema en dos**: ¿no existe la ventana, o existe y nadie la ha enseñado?
//
// Las dos cosas se ven igual desde la silla y llevan a sitios opuestos: si no está
// visible, lo que falla es quien debía llamar a `ShowWindow` —Wails lo hace dentro
// de `navigationCompleted`—; si está visible y no se ve, lo que falla es cómo la
// compone el sistema, y entonces el sospechoso es la translucidez.
//
// # Y no puede estorbar
//
// Esto corre en el arranque de un programa que ya no arranca, así que va escrito
// entero en negativo: son cuatro llamadas a Win32 **por su nombre** —que es lo que
// entra en pánico cuando no están— con su red puesta, y si algo no se puede mirar
// lo dice en vez de suponerlo. Devuelve una frase para el rastro, nunca un error:
// quien la lee está buscando por dónde se queda, no comprobando esto.
func Estado(clase string) (linea string) {
	defer func() {
		if r := recover(); r != nil {
			linea = fmt.Sprintf("estado de la ventana: no se ha podido mirar (%v)", r)
		}
	}()

	// **Y sin nombre propio se busca por el de Wails**, que es `wailsWindow`
	// —leído en `internal/frontend/desktop/windows/window.go`, no supuesto—. Si
	// no, la pasada que descarta el nombre propio sería justo la única en la que
	// la sonda no puede decir nada, que es lo contrario de para lo que existe. El
	// nombre con el que se ha buscado va en la frase: si algún día Wails cambia el
	// suyo, lo que se lee es «no hay ninguna de clase "wailsWindow"» y se sabe
	// mirar aquí.
	if clase == "" {
		clase = claseDeWails
	}
	nombre, err := windows.UTF16PtrFromString(clase)
	if err != nil {
		return "estado de la ventana: el nombre de clase no vale"
	}
	h, _, _ := findWindowW.Call(uintptr(unsafe.Pointer(nombre)), 0)
	if h == 0 {
		return fmt.Sprintf("estado de la ventana: no hay ninguna de clase %q — o no se ha creado, o Wails no usó este nombre", clase)
	}

	visible, _, _ := isWindowVisible.Call(h)
	iconica, _, _ := isIconic.Call(h)
	estilo, _, _ := getWindowLongW.Call(h, uintptr(uint32(gwlStyle)))
	exEstilo, _, _ := getWindowLongW.Call(h, uintptr(uint32(gwlExStyle)))

	var r rect
	if ok, _, _ := getWindowRect.Call(h, uintptr(unsafe.Pointer(&r))); ok == 0 {
		return fmt.Sprintf("estado de la ventana %q: existe · visible=%s · minimizada=%s · estilo=%#08x · estiloEx=%#08x · sin rectángulo",
			clase, siONo(visible), siONo(iconica), uint32(estilo), uint32(exEstilo))
	}
	return fmt.Sprintf("estado de la ventana %q: existe · visible=%s · minimizada=%s · estilo=%#08x · estiloEx=%#08x · rect=%d,%d %dx%d",
		clase, siONo(visible), siONo(iconica), uint32(estilo), uint32(exEstilo),
		r.izq, r.arriba, r.der-r.izq, r.abajo-r.arriba)
}

func siONo(v uintptr) string {
	if v != 0 {
		return "sí"
	}
	return "no"
}
