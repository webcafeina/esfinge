// Package app es lo que la ventana puede pedirle a Esfinge.
//
// Todo lo que aquí se exporta acaba siendo una función llamable desde la
// interfaz. Por eso los tipos son sencillos y serializables: lo que cruza el
// puente son cadenas, números y structs planos, nunca punteros ni interfaces.
//
// La lógica de verdad no vive aquí, vive en internal/cripto. Esto es la capa que
// traduce entre una ventana y ese núcleo, y la que decide qué se le enseña a
// quien está mirando.
package app

import (
	"context"
	"fmt"
	"os"
	"path/filepath"
	"runtime"
	"strings"
	"sync"
	"sync/atomic"
	"time"

	"github.com/webcafeina/esfinge/internal/actualizacion"
	"github.com/webcafeina/esfinge/internal/agente"
	"github.com/webcafeina/esfinge/internal/boveda"
	"github.com/webcafeina/esfinge/internal/cripto"
	"github.com/webcafeina/esfinge/internal/cuenta"
	"github.com/webcafeina/esfinge/internal/iconos"
	"github.com/webcafeina/esfinge/internal/llavero"
	"github.com/webcafeina/esfinge/internal/navegador"
)

// App reúne el estado que dura lo que dura la aplicación abierta.
type App struct {
	ctx     context.Context
	version string

	hist    *Historial
	ajustes *Ajustes
	sistema Sistema
	act     *actualizador

	// mu guarda lo de abajo: los ficheros con los que se abre la aplicación
	// llegan desde una gorrutina de Wails, no desde la ventana.
	mu sync.Mutex
	// pendientes son los ficheros que ha mandado el sistema y que la ventana
	// todavía no ha recogido.
	pendientes []string
	// ventanaLista se pone en cuanto la interfaz pregunta por primera vez. Antes
	// de eso no sirve de nada mandarle eventos: no hay nadie escuchando.
	ventanaLista bool

	// vidrio dice si el sistema ha puesto una ventana translúcida detrás.
	vidrio bool

	// vidrioDeControles contesta si el webview pinta el vidrio del sistema en los
	// controles. Es una función porque se sabe después de abrir la ventana.
	vidrioDeControles func() bool

	// escritorio es, **solo en Linux**, cuál de ellos: «gnome», «kde» u «otro».
	// Lo pone el arranque, que es quien lo ha leído del entorno antes de crear la
	// ventana (ver `internal/entorno`). Vacío en macOS y en Windows.
	escritorio string

	// wayland es, **sólo en Linux**, si la sesión la pinta un compositor Wayland.
	// Lo necesita el marco: ver `marcoDeVerdad`. Se recibe, no se lee, por lo
	// mismo que el escritorio.
	wayland bool

	// llavero es lo que guarda el secreto del desbloqueo del sistema —Touch ID,
	// Windows Hello— fuera de Esfinge (fase C). Se rellena sola la primera vez
	// que se pregunta; las pruebas y el servidor de desarrollo ponen la suya.
	llavero llavero.Llavero

	// huerfana dice que la última vez que se intentó abrir con el sistema, **la
	// ranura estaba y la llave no**. Va detrás de `mu`.
	//
	// Existe porque ahí no se puede arreglar nada: la bóveda está cerrada, y quitar
	// la ranura exige tenerla abierta. Así que se apunta, y se limpia en cuanto
	// alguien la abre con la maestra. En memoria y no en las preferencias a
	// propósito: si se cierra la aplicación sin abrirla, al volver se intentará otra
	// vez y se volverá a apuntar, que es lo mismo pero sin un fichero que mantener.
	huerfana bool

	// bov es la bóveda, si está abierta. Nil mientras nadie la haya desbloqueado.
	//
	// **Va detrás de `mu`, y hay que pedirla con `boveda()`.** No lo estaba, y era
	// una carrera de verdad aunque nunca se hubiera visto: quien abre y cierra la
	// bóveda es la gorrutina de la ventana, y **quien la lee para bloquearla es el
	// tic del vigilante**, que corre en la suya. Con `-race` no salía porque las
	// pruebas llaman a `repasar()` a mano en vez de esperar al reloj.
	//
	// La bóveda tiene su propio cerrojo por dentro desde la 2.14.0; lo que faltaba
	// era el de **este puntero**, que es otra cosa: uno protege el contenido y el
	// otro protege saber cuál es.
	bov *boveda.Boveda
	// activa es la referencia de la bóveda de proyecto abierta, o vacío si lo que
	// está abierto es la bóveda personal (ADR 0050). **Una a la vez**, así que esto
	// es una cadena y no un conjunto, y `bov` sigue siendo un puntero.
	activa string
	// duenoActivo es **de quién** es la bóveda abierta (ADR 0052): vacío si es mía
	// —la personal o un proyecto— y la cuenta de la otra persona si me dieron acceso.
	// Con `activa` forman la dirección en el servidor.
	duenoActivo string
	// nombreActivo es cómo se llama la bóveda de proyecto abierta, para poder
	// enseñarlo sin ir a buscarlo. Se apunta al conmutar, que es cuando se sabe:
	// pedirlo cada vez obligaría a abrir el fichero de la personal en cada
	// `EstadoBoveda`, y eso lo pide la ventana constantemente.
	nombreActivo string
	// permisoActivo es qué puedo hacer en la bóveda ajena abierta (ADR 0052): «ver» o
	// «editar», y vacío cuando lo abierto es mío.
	//
	// Se apunta al conmutar por lo mismo que `nombreActivo`, y aquí pesa más: quien lo
	// pregunta es el canal del navegador en **cada envío de formulario**, para decidir
	// si ofrece guardar. Yendo a buscarlo, eso sería abrir y descifrar el fichero de la
	// personal cada vez que alguien pulsa «Entrar» en una web.
	permisoActivo string
	// llavePrincipal son los 43 bytes de la clave de la bóveda personal, mientras
	// hay un proyecto abierto. Sin esto, conmutar de proyecto a proyecto pediría la
	// contraseña maestra cada vez. **Se borra al bloquear**, o el reloj del bloqueo
	// dejaría de significar lo que dice. Ver `proyectos.go`.
	llavePrincipal []byte
	// muPersonal pone en fila de uno lo que abre la bóveda personal para tocar su
	// lista de proyectos. **No es el mismo cerrojo que `mu`**: éste se tiene mientras
	// se lee y se escribe un fichero, y `mu` solo protege punteros. Ver `conLaPersonal`.
	muPersonal sync.Mutex
	// vig lleva los dos relojes: el del bloqueo por inactividad y el del borrado
	// del portapapeles.
	vig *vigilante
	// cu es la cuenta: el cliente del servidor, la sesión y la sincronización.
	cu laCuenta

	// canal es el socket por el que habla la extensión del navegador, si está
	// encendido. Nil mientras no lo esté, que es lo que vale por defecto.
	canal         *navegador.Servidor
	canalFallo    string
	canalAvisados []string
	// navegadores son los que tienen permiso para hablar con la bóveda. Van en su
	// propio fichero y **no en las preferencias**, que cruzan el puente hacia la
	// ventana: un testigo de emparejamiento no pinta nada dentro del webview.
	navegadores *navegadoresPermitidos

	// canalDeAgentes es el socket por el que hablan los agentes de IA (ADR 0054).
	// **Es otro canal**, con su interruptor, su testigo y sus frenos: apagar uno no
	// puede apagar el otro, y el testigo del navegador no puede valer aquí.
	canalDeAgentes *agente.Servidor
	agentesFallo   string
	// agentes son los que tienen permiso. En su propio fichero, por lo mismo que los
	// navegadores.
	agentes *agentesPermitidos
	// permisos es lo que un agente tiene aprobado ahora mismo. **Solo en memoria**:
	// un permiso que sobrevive a cerrar Esfinge es un permiso que nadie recuerda haber
	// dado.
	permisos permisosDelAgente
	// ag es la ida y vuelta a otra bóveda (ADR 0055): a dónde devolver la ventana
	// cuando el agente termine. Ver `agente_bovedas.go`.
	ag loDelAgenteEnOtraBoveda
	// conmutaciones cuenta los cambios de bóveda. Ver `ponerActivaDe`.
	conmutaciones uint64

	// descargador de iconos y el ritmo al que gotea. Se pueden sustituir con
	// ApuntarIconosA, que es la costura que permite probar el camino entero sin
	// esperar minutos ni salir a internet.
	descargador *iconos.Descargador
	ritmo       ritmo
}

// Sistema es lo que la aplicación necesita del escritorio: los diálogos de
// fichero y el aviso de progreso.
//
// Está detrás de una interfaz porque en producción lo sirve Wails y durante el
// desarrollo lo sirve una implementación de mentira. Sin esta costura, probar la
// interfaz exigiría un entorno gráfico completo, y en la máquina donde se
// desarrolla no lo hay.
type Sistema interface {
	// El «desde» es la carpeta en la que abrir el diálogo. Puede ir vacío, y
	// entonces manda el sistema. El filtro dice qué se espera encontrar; nunca
	// impide elegir otra cosa.
	ElegirFicheros(titulo, desde string, varios bool, filtro Filtro) ([]string, error)
	ElegirDondeGuardar(titulo, nombreSugerido, desde string) (string, error)
	Avisar(evento string, datos any)
	// Cerrar cierra la ventana. Hace falta para actualizarse: el cambiazo lo da
	// un guion que espera a que este proceso muera.
	Cerrar()

	// El portapapeles, y **entra por aquí porque tiene que hacerlo desde Go**.
	//
	// Copiar sabe hacerlo el navegador; borrar pasado un rato, no: el temporizador
	// de un webview muere al recargar y el sistema lo puede pausar, y entonces un
	// secreto se queda en el portapapeles para siempre creyendo que se limpió. Lo
	// mismo por lo que el menú Pegar ya lee el portapapeles desde Go.
	PonerEnPortapapeles(texto string) error
	LeerPortapapeles() (string, error)
}

// Nueva construye la aplicación.
func Nueva(version string, sistema Sistema) *App {
	a := &App{
		version: version,
		hist:    AbrirHistorial(),
		ajustes: AbrirAjustes(),
		sistema: sistema,
		act:     &actualizador{comprobador: actualizacion.Nuevo(version)},
		vig:     nuevoVigilante(),
		ritmo:   ritmoNormal(),
	}
	a.cu.cliente = cuenta.Nuevo(cuenta.RaizPorDefecto)
	a.cu.cliente.Version = version
	a.navegadores = abrirNavegadores(rutaNavegadores())
	a.agentes = abrirAgentes(rutaAgentes())
	a.aplicarPreferencias(a.ajustes.Ver())
	return a
}

// ApuntarAAPI cambia a dónde se pregunta por versiones nuevas. Lo usan el
// servidor de desarrollo y las pruebas, que levantan una API de mentira.
//
// Va como función y no como método a propósito: todo método exportado de *App
// queda expuesto a la interfaz —Wails los enlaza, y el servidor de desarrollo
// los publica por reflexión—, y dejar que la ventana pueda apuntar la
// actualización a donde quiera sería abrir una puerta por comodidad.
func ApuntarAAPI(a *App, raiz string) { a.act.comprobador.API = raiz }

// MarcarVidrio deja constancia de que la ventana se ha creado translúcida.
//
// La llama main.go, que es quien decide según el sistema. Función y no método
// por lo de siempre: lo que se exporta como método cruza el puente, y esto es
// una decisión de arranque, no algo que la ventana deba poder cambiar.
func MarcarVidrio(a *App, si bool) { a.vidrio = si }

// PlazoDelVidrio es cuánto se espera a que AppKit conteste si ha encendido el
// vidrio de los controles. Va delante del primer pintado, así que es corto: pasado
// el plazo se pinta la imitación.
const PlazoDelVidrio = 500 * time.Millisecond

// MarcarVidrioDeControles dice cómo averiguar si el vidrio del sistema ha quedado
// encendido en los controles (ADR 0085).
//
// `estado` contesta 1 si lo está, un negativo si no se ha podido y 0 mientras no se
// sabe: quien lo enciende es el hilo de la ventana, y la interfaz puede preguntar
// antes. Ese 0 se espera como mucho `plazo`, y **lo que no contesta es un no**.
func MarcarVidrioDeControles(a *App, estado func() int, plazo time.Duration) {
	a.vidrioDeControles = func() bool {
		for limite := time.Now().Add(plazo); estado() == 0 && time.Now().Before(limite); {
			time.Sleep(5 * time.Millisecond)
		}
		return estado() == 1
	}
}

// MarcarEscritorio deja constancia de en qué escritorio de Linux se abrió.
//
// La llama main.go **antes de crear la ventana**, porque de eso dependen cosas
// que se deciden al arrancar y no se pueden cambiar después. Función y no
// método, como las de arriba: la ventana tiene que poder preguntar en qué
// escritorio está, no decidirlo.
func MarcarEscritorio(a *App, cual string) { a.escritorio = cual }

// MarcarWayland deja constancia de si esta sesión la pinta un compositor
// Wayland. Lo lee `entorno.WaylandDeAqui()` en el arranque, que es quien tiene
// el entorno: aquí sólo se guarda.
func MarcarWayland(a *App, si bool) { a.wayland = si }

// ApuntarLlaveroA cambia dónde se guarda el secreto del desbloqueo del sistema.
//
// **Lo usa el servidor de desarrollo**, que corre en una máquina sin Touch ID ni
// Windows Hello y necesita uno de mentira para poder mover esa pantalla. Función
// y no método por lo de siempre: un método dejaría a la ventana elegir dónde se
// guarda la llave de la bóveda, que es exactamente lo que no puede poder hacer.
func ApuntarLlaveroA(a *App, l llavero.Llavero) { a.llavero = l }

// Plataforma es lo que la ventana necesita saber de sí misma **antes de pintar
// nada**: dónde corre y con qué marco, para organizarse como se organizan las
// aplicaciones de ese escritorio.
//
// # Por qué va en una sola respuesta
//
// Porque con esto la interfaz pone los atributos de la raíz antes del primer
// pintado, y de ellos cuelga todo el CSS de cada sistema. Cada pregunta de más
// es una espera de más y una oportunidad de que lo primero que se pinte no sea
// lo que toca: eso ya pasó —`data-sistema` se ponía en un efecto, después de
// pintar— y obligó a escribir que una prueba que fuerce ese atributo tiene que
// esperar a que la aplicación fije el suyo.
type Plataforma struct {
	// Sistema es lo que devuelve Go: «darwin», «windows» o «linux». La estructura
	// de fondo es la misma en los tres —barra lateral y contenido— y lo que cambia
	// son las formas, las densidades y el marco.
	Sistema string `json:"sistema"`

	// Escritorio es, **solo en Linux**, cuál: «gnome», «kde» u «otro», que se ve
	// como GNOME. Vacío en los demás, donde el sistema ya dice cómo se organiza
	// una ventana suya y no hay nada que preguntar.
	Escritorio string `json:"escritorio"`

	// Vidrio: si el sistema ha puesto una ventana translúcida detrás.
	//
	// Sin vidrio, el fondo lo pinta el CSS de siempre. Con vidrio, el fondo de la
	// ventana es transparente y la interfaz deja pasar el material por la barra
	// lateral, pero **no** por la zona de trabajo, que es donde se lee.
	//
	// En Linux no se pide, y no porque Wails no lo ofrezca —sí lo hace, con
	// linux.Options.WindowIsTranslucent— sino porque sin desenfoque del
	// compositor la transparencia de GTK enseña el escritorio a pelo. Eso no es
	// vibrancia: es un agujero.
	Vidrio bool `json:"vidrio"`

	// VidrioControles: si el webview pinta el material de vidrio del sistema en los
	// elementos que se lo pidan. Solo en macOS 26 y posteriores, y solo si se ha
	// podido encender. Con un no, la interfaz lo imita. Ver MarcarVidrioDeControles.
	VidrioControles bool `json:"vidrioControles"`

	// Marco: quién dibuja la barra de título de esta ventana. Ver MarcoDe.
	Marco Marco `json:"marco"`

	// MenuDelSistema: si esta ventana lleva barra de menús. Donde no la lleva, la
	// interfaz pone el botón de menú en su cabecera y se queda con los atajos de
	// Ctrl+1 a Ctrl+6, que colgaban de él. Ver MenuDelSistema.
	MenuDelSistema bool `json:"menuDelSistema"`
}

// Marco dice quién dibuja la barra de título y, si la dibuja Esfinge, con qué
// medidas.
//
// **Las medidas viven aquí y no en el CSS**, que es lo que las hace una sola: la
// ventana las necesita para colocar la barra y el sistema para reservarle el
// sitio, y escritas en dos lados se desalinean solas. Viajan a la interfaz
// dentro de `Plataforma` y entran como propiedades personalizadas de CSS.
type Marco struct {
	// Propia: la barra de título la dibuja Esfinge, no el sistema.
	Propia bool `json:"propia"`

	// Alto de esa barra, en píxeles. **48 es la barra alta de WinUI**, que es la
	// que lleva una ventana con panel de navegación: ahí dentro va la hamburguesa
	// que lo pliega, alineada con la columna de iconos del panel. La baja, de 32,
	// es la de una ventana sin panel.
	Alto int `json:"alto"`

	// AnchoBoton es lo que mide cada botón de ventana. 46 × 48 es la caja de
	// Windows 11, y no se redondea: son zonas de clic del sistema y la del cierre
	// tiene que llegar al borde de la pantalla para que valga el gesto de tirar el
	// ratón a la esquina.
	AnchoBoton int `json:"anchoBoton"`
}

// MarcoDe es **el único sitio** donde se decide quién dibuja la barra de título.
//
// Lo lee `main.go` para poner `Frameless` —que es una opción de arranque, así
// que esto se sabe antes de crear la ventana— y lo lee la interfaz por
// `Plataforma`. Con la regla escrita dos veces, el día que cambie una ventana se
// quedaría sin barra o con dos.
//
// **Windows y GNOME** (ADR 0066 y 0073). En macOS no: allí la barra ya está
// escondida con `TitleBarHidden` y los semáforos los sigue dibujando el sistema.
//
// # Por qué Linux cambió de bando
//
// Hasta la 2.79.1 aquí ponía que en Linux «GTK3 sin decoraciones no dibuja marco
// —ni sombra, ni esquinas, ni borde de redimensionado— y Wails no expone con qué
// volver a decorarla». **Dos tercios de esa frase eran falsos**, y se vio al
// medirlo en el fuente de Wails 2.15.0 en vez de razonarlo:
//
//   - El redimensionado **lo trae Wails hecho**: en `linux/frontend.go` enciende
//     `window.wails.flags.enableResize` cuando la ventana es `Frameless`, y su
//     runtime hace los cuatro cantos y las cuatro esquinas con un borde de 6 px.
//   - Las esquinas y la sombra **las puede dibujar el CSS**, porque Wails expone
//     `linux.Options.WindowIsTranslucent`, que pone la ventana transparente.
//
// Lo que quedaba en pie era que con la barra de GTK encima **Esfinge enseñaba dos
// barras** —la del sistema con «Esfinge» y la nuestra con el título de la
// sección—, y eso no lo hace ninguna aplicación de GNOME. Lo vio el cliente
// comparando con Apolo, que dibuja una sola.
//
// # Y en Linux no basta el sistema: depende del escritorio
//
// GNOME lleva marco propio y **KDE no**, y eso no es una incoherencia. En GNOME
// la AdwHeaderBar **sustituye** a la barra de título, así que con la de GTK
// encima salían dos; en Plasma lo normal es justo lo contrario —la barra de KWin
// arriba y la de herramientas de Kirigami debajo—, que es lo que hace cualquier
// aplicación de KDE y lo que hace Apolo. Dibujar la nuestra allí sería quitarle
// a la ventana su barra de título **y** dejarla sin el menú del botón derecho,
// sin ganar nada.
//
// Por eso la tabla lleva **claves compuestas**: se busca `sistema:escritorio` y,
// si no está, el sistema a secas. Un escritorio que no diga nada se queda con lo
// de su sistema, que es la reserva correcta para Xfce o Cinnamon.
var marcos = map[string]Marco{
	"windows": {Propia: true, Alto: 48, AnchoBoton: 46},
	// 46 es la AdwHeaderBar, la misma medida que `--alto-barra` en su hoja; y
	// 34 el botón de ventana de Yaru, que es un círculo y no una zona de clic
	// del sistema como la de Windows.
	"linux": {Propia: true, Alto: 46, AnchoBoton: 34},
	// **Y en KDE también**, desde el 2026-11-30. La ADR 0074 decidió lo
	// contrario —que la dibujara KWin, porque en Plasma lo normal es ver esa
	// barra y la de herramientas debajo— y **la captura del cliente en Kubuntu lo
	// desmintió**: con KWin dibujando la suya, Esfinge enseña **dos barras
	// apiladas**, que es el mismo problema que la 0073 vino a arreglar en GNOME.
	// Apolo, al lado y en la misma máquina, dibuja una sola.
	//
	// 46 es la barra de herramientas de Kirigami, la misma medida que
	// `--alto-barra` en su hoja; y 20 el botón de ventana de Breeze, que es un
	// glifo sin fondo con un círculo al pasar por encima.
	"linux:kde": {Propia: true, Alto: 46, AnchoBoton: 20},
}

// HojaDeGTK es la hoja de estilos que se le da a GTK para que dibuje el marco
// de la ventana en Linux (ADR 0074). Vacía donde no haya que dibujar ninguno.
//
// # Qué hace, en dos reglas
//
// **Aplasta la barra de GTK** —que para entonces es un `EventBox` vacío, ver
// `marco_linux.go`— y **pinta el marco** en el nodo `decoration`, que es donde
// GTK dibuja la sombra y las esquinas de una ventana con decoraciones de
// cliente. Lo demás que trae es apagarlo maximizada y en mosaico, que es lo que
// hace cualquier escritorio.
//
// El selector lleva `:not(headerbar)` **a propósito**: la barra que GTK crea
// sola es una `GtkHeaderBar` con su botón de cerrar, y si por lo que sea
// siguiera ahí, aplastarla la dejaría con el texto encima del contenido en vez
// de quitarla. Así, o es la vacía que le hemos puesto o no se toca nada.
//
// # Y los números salen del sistema, no de un ojo
//
// Salen de Apolo, revisados por el cliente en su propia máquina y escritos en el
// mismo idioma. **Tienen que coincidir con el
// radio que la interfaz le da a `.ventana`**: el marco de GTK no recorta el
// webview, así que las esquinas las redondea el CSS de dentro y el marco las
// dibuja por fuera. Si los dos números se separan, se ve un borde que no encaja.
func HojaDeGTK(sistema, escritorio string) string {
	if !MarcoDe(sistema, escritorio).Propia || sistema != "linux" {
		return ""
	}

	// **Copiados de Apolo**, no derivados otra vez: son los mismos valores que el
	// cliente ya ha visto y dado por buenos en su máquina, y están en el mismo
	// idioma —CSS de GTK—, así que se transfieren exactos. Derivarlos por mi
	// cuenta fue lo que costó la vuelta de la sombra de GNOME, que salió «muy
	// definida».
	//
	// De libadwaita 1.10 (`widgets/_window.scss`): radio 15, la sombra de la
	// ventana activa y, en segundo plano, la suya **del mismo tamaño** para que
	// la ventana no salte al perder el foco.
	marco := `window.csd decoration {
  border-radius: 15px;
  box-shadow: 0 0 14px 5px rgba(0, 0, 0, 0.15), 0 0 5px 2px rgba(0, 0, 0, 0.10), 0 0 0 1px rgba(0, 0, 0, 0.05);
}
window.csd:backdrop decoration {
  box-shadow: 0 0 14px 5px transparent, 0 0 10px 5px rgba(0, 0, 0, 0.08), 0 0 0 1px rgba(0, 0, 0, 0.05);
  transition: box-shadow 200ms ease-out;
}
window.tiled decoration, window.tiled-top decoration, window.tiled-right decoration,
window.tiled-bottom decoration, window.tiled-left decoration {
  border-radius: 0;
  box-shadow: 0 0 0 1px rgba(0, 0, 0, 0.05);
}`
	if escritorio == "kde" {
		// El de Breeze, también de Apolo. **Radio 5 y no 10**: el fuente de la
		// decoración dice `Frame_FrameRadius * smallSpacing()`, que en Wayland
		// serían 10, y Apolo usa 5 — y lo que decide esto es verlo, que es lo que
		// aquí no se puede hacer. Va el 5 porque es el que está revisado y porque
		// el cliente tiene Apolo al lado para comparar.
		marco = `window.csd decoration {
  border-radius: 5px;
  box-shadow: 0 6px 24px rgba(0, 0, 0, 0.22), 0 2px 6px rgba(0, 0, 0, 0.12), 0 0 0 1px rgba(0, 0, 0, 0.15);
}
window.csd:backdrop decoration {
  box-shadow: 0 6px 24px rgba(0, 0, 0, 0.11), 0 2px 6px rgba(0, 0, 0, 0.06), 0 0 0 1px rgba(0, 0, 0, 0.12);
  transition: box-shadow 200ms ease-out;
}
window.tiled decoration, window.tiled-top decoration, window.tiled-right decoration,
window.tiled-bottom decoration, window.tiled-left decoration {
  border-radius: 0;
  box-shadow: 0 0 0 1px rgba(0, 0, 0, 0.15);
}`
	}

	return `window.csd { background-color: transparent; }
` + marco + `
window.maximized decoration, window.fullscreen decoration {
  border-radius: 0;
  box-shadow: none;
  margin: 0;
}
window.csd > .titlebar:not(headerbar) {
  min-height: 0;
  padding: 0;
  margin: 0;
  border: 0;
  background: none;
  box-shadow: none;
}
`
}

func MarcoDe(sistema, escritorio string) Marco {
	if m, hay := marcos[sistema+":"+escritorio]; hay {
		return m
	}
	return marcos[sistema]
}

// Ventana es con qué tamaño abre Esfinge en este sistema.
type Ventana struct {
	Ancho int
	Alto  int
}

// VentanaDe es **el único sitio** donde se decide ese tamaño, y es por sistema
// porque lo que pide ancho es la anatomía de cada aspecto y no el producto.
//
// Lo lee `main.go`, que es quien crea la ventana.
//
// **macOS abre más ancho desde el 2026-12-11** (ADR 0078). Al quedarse la lista
// al lado de la entrada, la ficha trabaja con lo que sobra: a 980 le quedaban
// **444 px** —medido—, y ahí dentro va el formulario de catorce campos de un dato
// personal. A 1180 son 644, que es casi lo que tenía cuando ocupaba la ventana
// entera (692). Lo autorizó el cliente con estas palabras: «si hay que hacer el
// ancho de la ventana más ancho para que todo quepa se hace, el ancho no está
// escrito en piedra».
//
// **Y no se sube en los otros tres**, que siguen enseñando una pantalla cada vez:
// allí el panel topa en 720 y lo que sobra sería hueco. Cuando les toque su fase,
// cada uno sube el suyo.
//
// El mínimo no se mueve: a 760 macOS vuelve a una sola columna, así que sigue
// siendo un tamaño en el que se puede trabajar.
func VentanaDe(sistema string) Ventana {
	if v, hay := ventanas[sistema]; hay {
		return v
	}
	return Ventana{Ancho: 980, Alto: 720}
}

var ventanas = map[string]Ventana{
	"darwin": {Ancho: 1180, Alto: 720},
}

// MenuDelSistema es **el único sitio** donde se decide si este sistema lleva una
// barra de menús de aplicación.
//
// Lo lee `main.go` para pasarle —o no— el menú a Wails, que es una opción de
// arranque, y lo lee la interfaz por `Plataforma` para saber si tiene que
// dibujar el botón de menú y quedarse con los atajos de Ctrl+1 a Ctrl+6. Con la
// regla escrita dos veces, una ventana acabaría con dos menús o sin ninguno.
//
// **En GNOME no, desde la ADR 0071.** Allí ninguna aplicación lleva barra de
// menús: lo que hay es un botón en la cabecera, y la barra se reconocía como la
// de una aplicación de GTK2. La ADR 0015 la montaba en los tres sistemas, y de
// eso sólo se sostiene la mitad: el porqué —que los roles de Wails traen los
// rótulos en inglés escritos a fuego— vale para macOS, que es donde el sistema
// exige un menú, y no para decidir que los otros tengan uno.
//
// **Windows sigue teniéndola de momento**, y no por convicción: desde la ADR
// 0066 su ventana es `Frameless` y el menú que pone Wails es nativo de Win32, así
// que **no se sabe si llega a dibujarse**. Eso sólo se ve en un Windows, y se
// decide cuando se pueda mirar.
func MenuDelSistema(sistema string) bool {
	return sistema != "linux"
}

// marcoDeVerdad es `MarcoDe` menos lo que esta sesión no puede cumplir.
//
// **En Linux, dibujar nuestra barra depende de que GTK dibuje el marco**
// (ADR 0074), y eso sólo pasa con decoraciones de cliente — o sea, en la
// práctica, en Wayland. En X11 el marco lo pone el gestor de ventanas: si allí
// la interfaz dibujara además la suya, se verían **dos barras**, que es
// exactamente el fallo que esto viene a arreglar.
//
// Va aparte de `MarcoDe` a propósito. Aquélla es **la decisión** —qué aspecto
// lleva cada sistema y cada escritorio— y la compara con la interfaz un
// guardián; esto es **lo que esta sesión permite**, que no es una decisión y no
// se puede escribir en una tabla.
func marcoDeVerdad(sistema, escritorio string, wayland bool) Marco {
	if sistema == "linux" && !wayland {
		return Marco{}
	}
	return MarcoDe(sistema, escritorio)
}

// Plataforma la consulta la interfaz **antes de montarse**. Ver el tipo.
func (a *App) Plataforma() Plataforma {
	return Plataforma{
		Sistema:         runtime.GOOS,
		Escritorio:      a.escritorio,
		Vidrio:          a.vidrio,
		VidrioControles: a.vidrioDeControles != nil && a.vidrioDeControles(),
		Marco:           marcoDeVerdad(runtime.GOOS, a.escritorio, a.wayland),
		MenuDelSistema:  MenuDelSistema(runtime.GOOS),
	}
}

// boveda devuelve la bóveda **si está abierta**, y nil si no hay o está cerrada.
//
// Las dos preguntas van juntas a propósito. Preguntando por separado —«¿hay
// bóveda?» y luego «¿está abierta?»— cabe entre medias el tic del vigilante
// cerrándola, y lo que sigue trabaja con una bóveda que acaba de dejar de estar
// abierta. Con una sola llamada, el peor caso es un `ErrCerrada` de más, que es
// exactamente lo que hay que contestar.
func (a *App) boveda() *boveda.Boveda {
	a.mu.Lock()
	b := a.bov
	a.mu.Unlock()
	if b == nil || !b.Abierta() {
		return nil
	}
	return b
}

// ponerBoveda cambia cuál es la bóveda abierta. Con nil, la quita.
func (a *App) ponerBoveda(b *boveda.Boveda) {
	a.mu.Lock()
	a.bov = b
	a.mu.Unlock()
	a.avisarDeLaBoveda()
}

// EventoEstadoBoveda dice a la ventana si la bóveda está abierta o cerrada, cada
// vez que cambia. Lo escucha la barra lateral para su candado: la bóveda se abre
// y se cierra por muchos caminos —a mano, sola por inactividad, al entrar en la
// cuenta, al borrarla— y preguntar desde la ventana en cada uno se olvidaría.
const EventoEstadoBoveda = "boveda-estado"

func (a *App) avisarDeLaBoveda() {
	if a.sistema != nil {
		a.sistema.Avisar(EventoEstadoBoveda, a.boveda() != nil)
	}
}

// Arrancar la llama Wails cuando la ventana está lista.
func (a *App) Arrancar(ctx context.Context) {
	a.ctx = ctx
	a.mirarSiToca()
	// Y se queda un reloj mirando, porque comprobar solo al arrancar dejaba sin
	// enterarse a quien no cierra la ventana. Ver vigilar.
	a.vigilar(ctx, cadaCuantoSeAsoma)
	// Y el reloj de la bóveda: bloquear por inactividad y borrar el portapapeles.
	a.vigilarBoveda(ctx, cadaCuantoSeMira)
}

// Version es la que se enseña en «Acerca de».
func (a *App) Version() string { return a.version }

// AlAbrirCon recoge un fichero que manda el sistema: doble clic en un .esf, o
// «Abrir con Esfinge».
//
// Puede llegar en dos momentos muy distintos, y de no distinguirlos venía que el
// doble clic abriera la ventana vacía:
//
//   - **Antes de que la ventana esté escuchando**, que es el caso de abrir la
//     aplicación haciendo doble clic. Aquí no hay a quién avisar, así que se
//     guarda y se entrega cuando la interfaz pregunte.
//   - **Con la ventana ya abierta**, que es el caso de un doble clic mientras
//     Esfinge corre. Aquí hay que avisar, porque nadie va a volver a preguntar.
func (a *App) AlAbrirCon(ruta string) {
	if ruta == "" {
		return
	}

	a.mu.Lock()
	lista := a.ventanaLista
	if !lista {
		a.pendientes = append(a.pendientes, ruta)
	}
	a.mu.Unlock()

	if lista {
		a.sistema.Avisar(EventoFicheroAbierto, AperturaDe([]string{ruta}))
	}
}

// Apertura dice qué hay que enseñar cuando el sistema manda ficheros.
//
// Un .esf puede llevar dos cosas muy distintas: un fichero cifrado, o el
// contenedor de una línea que sale de cifrar un texto y que alguien guardó. Que
// las dos acaben en la pantalla de ficheros es un lío, porque en la segunda lo
// que se quiere ver es el secreto, no otro fichero al lado.
type Apertura struct {
	// Modo es «texto» o «ficheros».
	Modo string `json:"modo"`
	// Texto es el contenedor de una línea, cuando lo que se abre es eso.
	Texto string `json:"texto"`
	// Rutas son los ficheros, cuando lo que se abre son ficheros.
	Rutas []string `json:"rutas"`
}

// loQueCabeDeUnTexto es hasta dónde se lee un fichero para tratarlo como texto.
// Un contenedor de una línea de más de esto no es un secreto corto, es otra cosa.
const loQueCabeDeUnTexto = 1 << 20

// AperturaDe mira lo que hay dentro para decidir en qué pantalla se abre.
//
// Solo se trata como texto **un** fichero: si llegan varios, aunque todos lleven
// texto, en la pantalla de texto no cabe más que uno y elegir cuál sería
// adivinar.
func AperturaDe(rutas []string) Apertura {
	if len(rutas) == 1 {
		if texto, vale := textoDe(rutas[0]); vale {
			return Apertura{Modo: "texto", Texto: texto}
		}
	}
	return Apertura{Modo: "ficheros", Rutas: rutas}
}

// textoDe devuelve el contenedor de una línea que haya en el fichero, si lo hay.
func textoDe(ruta string) (string, bool) {
	info, err := os.Stat(ruta)
	if err != nil || info.IsDir() || info.Size() > loQueCabeDeUnTexto {
		return "", false
	}

	datos, err := os.ReadFile(ruta)
	if err != nil || cripto.FormaDe(datos) != cripto.FormaTexto {
		return "", false
	}
	return strings.TrimSpace(string(datos)), true
}

// AperturaDeArranque la consulta la interfaz al montarse, para abrirse
// directamente en descifrar con lo que haya llegado.
//
// Se entrega una sola vez —si se devolviera siempre, cambiar de pestaña repondría
// el fichero una y otra vez— y la llamada deja constancia de que ya hay alguien
// escuchando: a partir de aquí, lo que llegue se manda por evento.
func (a *App) AperturaDeArranque() Apertura {
	a.mu.Lock()
	pendientes := a.pendientes
	a.pendientes = nil
	a.ventanaLista = true
	a.mu.Unlock()

	if len(pendientes) == 0 {
		return Apertura{}
	}
	return AperturaDe(pendientes)
}

// Resultado es lo que sale de cifrar o descifrar un texto.
type Resultado struct {
	Texto string `json:"texto"`
	// Aviso es lo que conviene que la persona lea antes de cerrar la ventana.
	Aviso string `json:"aviso"`
}

// CifrarTexto sella un secreto corto y lo devuelve como contenedor de una línea.
func (a *App) CifrarTexto(texto, clave string) (Resultado, error) {
	if strings.TrimSpace(texto) == "" {
		return Resultado{}, fmt.Errorf("Falta el contenido")
	}
	if clave == "" {
		return Resultado{}, fmt.Errorf("Falta la clave")
	}

	k := []byte(clave)
	defer cripto.Borrar(k)

	cifrado, err := cripto.SellarTexto([]byte(texto), k, cripto.PerfilInteractivo)
	if err != nil {
		return Resultado{}, err
	}

	a.hist.Anotar(AccionCifrar, "Un texto", "")
	return Resultado{
		Texto: cifrado,
		Aviso: "Sin la clave, esto no lo abre nadie: si la pierdes, se pierde el contenido",
	}, nil
}

// DescifrarTexto abre un contenedor de una línea.
func (a *App) DescifrarTexto(texto, clave string) (Resultado, error) {
	if strings.TrimSpace(texto) == "" {
		return Resultado{}, fmt.Errorf("Falta el texto cifrado")
	}
	if clave == "" {
		return Resultado{}, fmt.Errorf("Falta la clave")
	}

	k := []byte(clave)
	defer cripto.Borrar(k)

	datos, err := cripto.AbrirTexto(texto, k)
	if err != nil {
		return Resultado{}, err
	}

	a.hist.Anotar(AccionDescifrar, "Un texto", "")
	return Resultado{
		Texto: string(datos),
		Aviso: "No lo dejes en pantalla más de lo necesario",
	}, nil
}

// ResultadoFichero cuenta cómo le ha ido a cada fichero de una tanda.
type ResultadoFichero struct {
	Origen  string `json:"origen"`
	Destino string `json:"destino"`
	Error   string `json:"error"`
}

// Progreso es lo que se emite mientras se trabaja en una tanda de ficheros, para
// que la ventana pueda enseñar por dónde va. Sin esto, cifrar diez ficheros son
// cinco segundos de nada en pantalla: la derivación de la clave se repite en
// cada uno, a propósito, porque cada contenedor lleva su propia sal.
type Progreso struct {
	Hechos int    `json:"hechos"`
	Total  int    `json:"total"`
	Actual string `json:"actual"`
}

// Nombres de los eventos que viajan hasta la ventana.
const (
	// EventoBotonMaximizar dice en qué estado está el botón de maximizar de la
	// barra de título propia: «encima», «pulsado» o «fuera».
	//
	// Lo manda la ventana invisible del menú de Snap (ver `internal/ventana`),
	// que es la que tiene el ratón en ese recuadro: desde que está ahí, la
	// página ya no se entera de que alguien pasa por encima de su botón.
	EventoBotonMaximizar = "ventana-maximizar"

	EventoProgreso = "progreso"
	// EventoFicheroAbierto llega cuando el sistema manda un fichero con la
	// ventana ya abierta: en macOS, doble clic en un .esf mientras Esfinge corre.
	EventoFicheroAbierto = "fichero-abierto"
)

// CifrarFicheros sella una tanda con la misma clave.
func (a *App) CifrarFicheros(rutas []string, clave string) ([]ResultadoFichero, error) {
	return a.porTanda(rutas, clave, AccionCifrar, CifrarFichero)
}

// DescifrarFicheros abre una tanda con la misma clave.
func (a *App) DescifrarFicheros(rutas []string, clave string) ([]ResultadoFichero, error) {
	return a.porTanda(rutas, clave, AccionDescifrar, DescifrarFichero)
}

func (a *App) porTanda(
	rutas []string, clave string, accion Accion,
	trabajo func(string, []byte) (string, error),
) ([]ResultadoFichero, error) {
	if len(rutas) == 0 {
		return nil, fmt.Errorf("No hay ningún fichero")
	}
	if clave == "" {
		return nil, fmt.Errorf("Falta la clave")
	}

	k := []byte(clave)
	defer cripto.Borrar(k)

	// Varios a la vez, con tope. Lo caro de cada fichero es derivar la clave
	// —64 MiB y 4 hilos, a propósito— así que repartirlos gana tiempo de verdad;
	// pero pasarse es peor que no repartir: se pisan entre ellos y la memoria se
	// multiplica. Ver cuantosALaVez.
	out := make([]ResultadoFichero, len(rutas))
	var hechos atomic.Int64
	var enFila sync.WaitGroup

	turnos := make(chan struct{}, cuantosALaVez())
	for i, ruta := range rutas {
		enFila.Add(1)
		go func(i int, ruta string) {
			defer enFila.Done()

			turnos <- struct{}{}
			defer func() { <-turnos }()

			r := ResultadoFichero{Origen: ruta}
			destino, err := trabajo(ruta, k)
			switch {
			case err != nil:
				// Un fichero que falla no detiene la tanda: se anota y se sigue. Parar
				// en el primer error dejaría el resto sin hacer y sin explicación.
				r.Error = err.Error()
			default:
				r.Destino = destino
				a.hist.Anotar(accion, filepath.Base(ruta), destino)
			}
			// Cada uno en su hueco: terminan desordenados, pero la lista que se ve
			// tiene que corresponderse con la que se soltó.
			out[i] = r

			// El progreso se cuenta al **terminar**, no al empezar: con varios a la
			// vez, «empezando el 3 de 50» no significa nada.
			a.sistema.Avisar(EventoProgreso, Progreso{
				Hechos: int(hechos.Add(1)), Total: len(rutas), Actual: filepath.Base(ruta),
			})
		}(i, ruta)
	}
	enFila.Wait()

	a.sistema.Avisar(EventoProgreso, Progreso{
		Hechos: len(rutas), Total: len(rutas),
	})
	return out, nil
}

// cuantosALaVez es cuántos ficheros se cifran a la vez.
//
// La mitad de los núcleos, con un máximo de cuatro y un mínimo de uno. El tope
// no es prudencia vaga: cada derivación ya usa cuatro hilos por dentro, así que
// más de cuatro tandas simultáneas es repartirse los mismos núcleos, y cada una
// se lleva 64 MiB mientras dura.
func cuantosALaVez() int {
	n := runtime.NumCPU() / 2
	if n > 4 {
		n = 4
	}
	if n < 1 {
		n = 1
	}
	return n
}

// Fuerza es la valoración de una clave, para el medidor.
type Fuerza struct {
	Nivel      int     `json:"nivel"`
	Bits       float64 `json:"bits"`
	Etiqueta   string  `json:"etiqueta"`
	Sugerencia string  `json:"sugerencia"`
}

// EvaluarClave valora una clave mientras se teclea.
func (a *App) EvaluarClave(clave string) Fuerza {
	f := cripto.Evaluar(clave)
	return Fuerza{Nivel: f.Nivel, Bits: f.Bits, Etiqueta: f.Etiqueta, Sugerencia: f.Sugerencia}
}

// Alfabeto describe una forma de generar contraseñas, para poder pintar el
// selector sin que la interfaz tenga que saberse los nombres de memoria.
type Alfabeto struct {
	Nombre    string `json:"nombre"`
	Etiqueta  string `json:"etiqueta"`
	SeguroURL bool   `json:"seguroURL"`
	Aviso     string `json:"aviso"`
}

// Alfabetos son los disponibles, en el orden en que conviene enseñarlos.
func (a *App) Alfabetos() []Alfabeto {
	etiquetas := map[string]string{
		"hex":      "Hexadecimal",
		"alnum":    "Letras y números",
		"simbolos": "Con símbolos",
	}
	orden := []cripto.Alfabeto{cripto.AlfHex, cripto.AlfAlnum, cripto.AlfSimbolos}

	out := make([]Alfabeto, 0, len(orden))
	for _, al := range orden {
		out = append(out, Alfabeto{
			Nombre:    al.Nombre,
			Etiqueta:  etiquetas[al.Nombre],
			SeguroURL: al.SeguroURL,
			Aviso:     al.Aviso,
		})
	}
	return out
}

// MedidaContrasena traduce entre las dos formas de pedir una contraseña.
type MedidaContrasena struct {
	Bytes      int `json:"bytes"`
	Caracteres int `json:"caracteres"`
	Bits       int `json:"bits"`
}

// Límites de longitud, en caracteres. El mínimo no es una opinión: por debajo de
// ahí una contraseña se adivina, y Generar ya los rechaza.
const (
	CaracteresMinimo = 16
	CaracteresMaximo = 96
)

// MedirPorCaracteres dice qué sale de pedir esa cantidad de caracteres.
func (a *App) MedirPorCaracteres(caracteres int, alfabeto string) (MedidaContrasena, error) {
	al, ok := cripto.Alfabetos[alfabeto]
	if !ok {
		return MedidaContrasena{}, fmt.Errorf("El alfabeto «%s» no existe", alfabeto)
	}
	if caracteres < CaracteresMinimo {
		caracteres = CaracteresMinimo
	}
	if caracteres > CaracteresMaximo {
		caracteres = CaracteresMaximo
	}

	bytes := cripto.BytesParaCaracteres(al, caracteres)
	return MedidaContrasena{
		Bytes:      bytes,
		Caracteres: cripto.Caracteres(al, bytes),
		Bits:       bytes * 8,
	}, nil
}

// GenerarContrasena devuelve una contraseña al azar.
func (a *App) GenerarContrasena(bytes int, alfabeto string) (string, error) {
	al, ok := cripto.Alfabetos[alfabeto]
	if !ok {
		return "", fmt.Errorf("El alfabeto «%s» no existe", alfabeto)
	}
	return cripto.Generar(al, bytes)
}

// Filtro dice qué clase de fichero se está buscando.
//
// **Es una sugerencia y nunca una reja.** Lo que hay detrás de esta decisión:
// un `.esf` puede ser un fichero cifrado o un `.txt` en el que alguien guardó la
// línea `ESF1.…`, y una exportación de contraseñas puede llegar con cualquier
// extensión. Un diálogo que solo deje elegir lo que esperábamos es un diálogo
// que un día no deja trabajar.
type Filtro int

const (
	// FiltroCualquiera no estrecha nada: vale cualquier fichero.
	FiltroCualquiera Filtro = iota
	// FiltroCifrados propone los .esf, sin excluir lo demás.
	FiltroCifrados
	// FiltroTablas propone los CSV de otros gestores, sin excluir lo demás.
	FiltroTablas
)

// ElegirFicheros abre el diálogo del sistema.
func (a *App) ElegirFicheros(varios bool) ([]string, error) {
	return a.elegir("Elige qué cifrar", varios, FiltroCualquiera)
}

// ElegirCifrados abre el diálogo del sistema proponiendo contenedores.
func (a *App) ElegirCifrados() ([]string, error) {
	return a.elegir("Elige qué descifrar", true, FiltroCifrados)
}

// elegir abre el diálogo donde se quedó la última vez y recuerda dónde acaba.
//
// Abrir y guardar se recuerdan por separado porque son gestos distintos: se abre
// de donde están los ficheros y se guarda donde va el resultado, que casi nunca
// es el mismo sitio.
func (a *App) elegir(titulo string, varios bool, filtro Filtro) ([]string, error) {
	rutas, err := a.sistema.ElegirFicheros(titulo, a.ajustes.CarpetaDeAbrir(), varios, filtro)
	if err != nil || len(rutas) == 0 {
		return rutas, err
	}
	a.ajustes.RecordarCarpetaDeAbrir(filepath.Dir(rutas[0]))
	return rutas, nil
}

// GuardarTexto deja un texto donde diga el diálogo del sistema, y devuelve dónde
// ha quedado.
func (a *App) GuardarTexto(nombreSugerido, contenido string) (string, error) {
	destino, err := a.sistema.ElegirDondeGuardar("Guardar", nombreSugerido,
		a.ajustes.CarpetaDeGuardar())
	if err != nil {
		return "", err
	}
	if destino == "" {
		return "", nil // lo ha cancelado, que no es un error
	}
	a.ajustes.RecordarCarpetaDeGuardar(filepath.Dir(destino))
	// 0600 desde el principio: entre crear el fichero y ajustar los permisos hay
	// una ventana en la que un secreto sería legible por cualquiera de la máquina.
	if err := os.WriteFile(destino, []byte(contenido+"\n"), 0o600); err != nil {
		return "", fmt.Errorf("No he podido guardar el fichero: %w", err)
	}
	return destino, nil
}

// VerHistorial devuelve lo hecho últimamente.
func (a *App) VerHistorial() []Entrada { return a.hist.Entradas() }

// VaciarHistorial lo borra del disco.
func (a *App) VaciarHistorial() error { return a.hist.Vaciar() }

// DondeVive el historial, para poder decirlo en la propia interfaz en vez de
// obligar a creerse que no se guarda nada raro.
func (a *App) DondeVive() string { return a.hist.Ruta() }
