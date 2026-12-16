package app

import (
	"errors"
	"io"
	"log"
	"os"
	"path/filepath"
	"strings"
	"time"

	"github.com/webcafeina/esfinge/internal/boveda"
	"github.com/webcafeina/esfinge/internal/escritura"
	"github.com/webcafeina/esfinge/internal/qr"
	"github.com/webcafeina/esfinge/internal/rutas"
	"github.com/webcafeina/esfinge/internal/sincro"
	"github.com/webcafeina/esfinge/internal/wifi"
)

// Lo que la ventana puede pedirle a la bóveda.
//
// **Todo lo de aquí cruza el puente**, así que la superficie se ha mantenido
// deliberadamente corta y hay una lista blanca que lo vigila
// (`TestLoQueCruzaElPuenteEstaEnLaLista`). La regla que gobierna este fichero:
//
//	los secretos salen de uno en uno, y solo cuando alguien los pide.
//
// La lista de entradas viaja sin contraseñas. Eso hace más por que un secreto no
// acabe en un volcado de memoria que todo el borrado de búferes junto, porque en
// cuanto algo cruza el puente se serializa a JSON y vive en el montón del
// webview, fuera de nuestro alcance y hasta que su recolector decida.

// EstadoBoveda es lo que la ventana necesita para saber qué enseñar.
type EstadoBoveda struct {
	Existe      bool   `json:"existe"`
	Abierta     bool   `json:"abierta"`
	Ruta        string `json:"ruta"`
	Cuantas     int    `json:"cuantas"`
	SoloLectura bool   `json:"soloLectura"`
	// EnLaPapelera va aquí y no en un método propio porque la ventana lo necesita
	// **cada vez que dibuja la lista**, para saber si enseñar el botón de la
	// papelera, y pedirlo aparte sería un viaje más por el puente en cada tecla.
	EnLaPapelera int `json:"enLaPapelera"`
	// Llaves son las llaves de acceso vivas (ADR 0048). Va aquí por la misma razón
	// que la papelera: la ventana tiene que poder **decir de entrada** que no hay
	// ninguna que exportar, en vez de pedir una clave y descubrirlo al final.
	Llaves int `json:"llaves"`
	// MinutosParaBloquear es lo que dice Ajustes, para poder enseñarlo.
	MinutosParaBloquear int `json:"minutosParaBloquear"`
	// Proyecto es la referencia de la bóveda de proyecto abierta, o vacío si lo que
	// está abierto es la bóveda personal (ADR 0050).
	Proyecto string `json:"proyecto"`
	// Y cómo se llama, que es lo que la barra de herramientas enseña para decir **en
	// qué bóveda se está trabajando**. Viaja aquí y no se pide aparte: con la
	// referencia sola, la ventana tendría que pedir la lista para traducirla, y
	// pedirla con la bóveda cerrada es un error seguro.
	NombreDelProyecto string `json:"nombreDelProyecto"`
}

// ResumenImportacion es lo que se cuenta después de traer un CSV de otro gestor.
type ResumenImportacion struct {
	Metidas int `json:"metidas"`
	// Repetidas ya estaban exactamente igual y **no se han metido**: es lo que
	// hace que pasar dos veces el mismo fichero no cambie nada.
	Repetidas int `json:"repetidas"`
	// Conflictos son cuentas que ya estaban con otra contraseña. Ésas sí entran,
	// marcadas, porque una de las dos está mal y no lo decide un importador.
	Conflictos int `json:"conflictos"`
	// Filas son las que traía el fichero, sin la cabecera, y **es lo que permite
	// contestar «¿están todas?»**: sin este número, ver 65 entradas dentro no dice
	// si el fichero traía 65 u 80. Contar las líneas por fuera tampoco vale, que
	// una nota con saltos de línea ocupa varias.
	Filas int `json:"filas"`
	// Vacias son las filas que no llevaban nada que guardar.
	Vacias  int    `json:"vacias"`
	DeDonde string `json:"deDonde"`
	// Fichero es el CSV del que se importó. Se devuelve para poder ofrecer
	// borrarlo: **es una lista de contraseñas en claro en el disco**.
	Fichero string `json:"fichero"`
}

// rutaBovedaPrincipal es el fichero de **la bóveda personal**, la de siempre.
//
// Desde la ADR 0050 hay más de una bóveda, y casi todo sigue hablando de ésta: la
// cuenta, la sesión, la identidad para compartir, la ranura del llavero del sistema
// y la ceremonia de recuperación son de la personal y no de la que esté abierta. Lo
// que necesita la activa usa `a.rutaActiva()`, y son dos sitios contados.
func rutaBovedaPrincipal() string { return rutas.BovedaPrincipal() }

// EstadoBoveda dice si hay bóveda, si está abierta y cuánto lleva dentro.
//
// **Habla de la bóveda activa** (ADR 0050), que es la que la ventana está
// enseñando. `Existe` sigue siendo de la personal, porque lo que contesta es «hay
// Esfinge configurado en este equipo»: con un proyecto abierto, que exista es
// evidente.
func (a *App) EstadoBoveda() EstadoBoveda {
	e := EstadoBoveda{
		Ruta:              a.rutaActiva(),
		Proyecto:          a.bovedaActiva(),
		NombreDelProyecto: a.nombreDeLaActiva(),
		// De los ajustes y no del vigilante: el vigilante lo lleva un cerrojo que
		// no es de aquí, y el número que hay que enseñar es el que está guardado.
		MinutosParaBloquear: a.ajustes.Ver().MinutosParaBloquear,
	}
	if _, err := os.Stat(rutaBovedaPrincipal()); err == nil {
		e.Existe = true
	}
	if b := a.boveda(); b != nil {
		e.Abierta = true
		e.Cuantas = b.Cuantas()
		e.SoloLectura = b.SoloLectura()
		e.EnLaPapelera = b.EnLaPapelera()
		e.Llaves = b.CuantasLlaves()
	}
	return e
}

// CrearBoveda hace una bóveda nueva y devuelve la clave de recuperación.
//
// **Se devuelve una sola vez y no se guarda en ninguna parte.** Quien llame a
// esto tiene que enseñarla, insistir en que se apunte y no volver a pedirla:
// aquí no hay «vuélvemela a enseñar».
func (a *App) CrearBoveda(maestra string) (string, error) {
	if a.boveda() != nil {
		return "", errors.New("Ya hay una bóveda abierta")
	}
	ruta := rutaBovedaPrincipal()
	if ruta == "" {
		return "", errors.New("No encuentro dónde guardar la bóveda en este sistema")
	}
	if _, err := os.Stat(ruta); err == nil {
		return "", errors.New("Ya hay una bóveda aquí; ábrela en vez de crear otra")
	}

	b, recuperacion, err := boveda.Crear(ruta, maestra)
	if err != nil {
		return "", err
	}
	a.ponerBoveda(b)
	a.Actividad()
	// Crearla aquí es elegir trabajar en local, si no se había elegido nada.
	if d := leerDatosCuenta(); d.Modo == "" {
		_ = a.ElegirModoLocal()
	}
	return recuperacion, nil
}

// AbrirBoveda desbloquea con la contraseña maestra o con la de recuperación. No
// hace falta decir cuál es: se prueban las dos ranuras.
func (a *App) AbrirBoveda(llave string) error {
	ruta := rutaBovedaPrincipal()
	// De paso se limpian los temporales que dejó una interrupción anterior. Solo
	// los del prefijo propio y con más de un día: uno reciente puede ser de otro
	// Esfinge escribiendo ahora mismo.
	escritura.LimpiarHuerfanos(filepath.Dir(ruta), 24*time.Hour)

	b, err := boveda.Abrir(ruta, llave)
	if errors.Is(err, boveda.ErrSinRanura) {
		// Con cuenta, puede ser la contraseña nueva, cambiada en otro equipo.
		if err := a.abrirConLaCuenta(llave, err); err != nil {
			return err
		}
		a.buscarIconosSiProcede(a.ctx)
		return nil
	}
	if err != nil {
		return err
	}
	a.cambiarBoveda(b)
	a.Actividad()
	a.buscarIconosSiProcede(a.ctx)
	a.alAbrirLaBoveda(b)
	// Y si antes se intentó con el sistema y la llave ya no estaba, **éste es el
	// único momento en que se puede limpiar** la ranura que se quedó sin ella.
	a.limpiarRanuraHuerfana(b)
	return nil
}

// CerrarBoveda la bloquea a mano, sin esperar al reloj.
// **Cierra la que haya, esté abierta o no.** Aquí no vale `boveda()`, que
// devuelve nil para una bóveda ya cerrada: lo que se quiere es soltar lo que
// hubiera, y cerrar dos veces no cuesta nada.
func (a *App) CerrarBoveda() {
	a.mu.Lock()
	b := a.bov
	a.mu.Unlock()
	a.alCerrarLaBoveda()
	if b != nil {
		b.Cerrar()
	}
	// Y la clave de la personal, por lo mismo que al bloquear: cerrar a mano cierra
	// todo, no solo lo que se está mirando.
	a.olvidarLaPrincipal()
	a.avisarDeLaBoveda()
}

// BuscarEnBoveda devuelve lo que encaje, **sin secretos**.
func (a *App) BuscarEnBoveda(q string) ([]boveda.Entrada, error) {
	b := a.boveda()
	if b == nil {
		return nil, boveda.ErrCerrada
	}
	a.Actividad()
	return b.Buscar(q), nil
}

// VerDeBoveda devuelve **una** entrada entera, con su contraseña.
//
// De una en una a propósito: es la diferencia entre que un volcado de memoria
// del webview tenga una contraseña o las tenga todas.
func (a *App) VerDeBoveda(id string) (boveda.Entrada, error) {
	b := a.boveda()
	if b == nil {
		return boveda.Entrada{}, boveda.ErrCerrada
	}
	a.Actividad()
	e, hay := b.Ver(id)
	if !hay {
		return boveda.Entrada{}, errors.New("Esa entrada ya no está en la bóveda")
	}
	return e, nil
}

// GuardarEnBoveda añade o cambia una entrada.
// SitiosExcluidos son los sitios en los que la extensión no ofrece guardar, para
// verlos en Ajustes y quitarlos. **Lista vacía y no nula**: un nulo de Go llega a
// la ventana como `null`, y un `.length` sobre eso ya tumbó Ajustes una vez.
func (a *App) SitiosExcluidos() []string {
	b := a.boveda()
	if b == nil {
		return []string{}
	}
	if l := b.Excluidos(); l != nil {
		return l
	}
	return []string{}
}

// QuitarSitioExcluido vuelve a dejar que se ofrezca guardar en ese sitio.
func (a *App) QuitarSitioExcluido(dominio string) error {
	b := a.boveda()
	if b == nil {
		return boveda.ErrCerrada
	}
	a.Actividad()
	return b.QuitarExclusion(dominio)
}

func (a *App) GuardarEnBoveda(e boveda.Entrada) error {
	b := a.boveda()
	if b == nil {
		return boveda.ErrCerrada
	}
	a.Actividad()
	return b.Poner(e)
}

// BorrarDeBoveda manda una entrada a la papelera, **entera**: de ahí se puede
// sacar durante treinta días (ADR 0026).
func (a *App) BorrarDeBoveda(id string) error {
	b := a.boveda()
	if b == nil {
		return boveda.ErrCerrada
	}
	a.Actividad()
	return b.Borrar(id)
}

// RepetidasEnBoveda dice cuántas entradas sobran por ser iguales en todo a otra
// (ver boveda/repetidas.go).
func (a *App) RepetidasEnBoveda() (int, error) {
	b := a.boveda()
	if b == nil {
		return 0, boveda.ErrCerrada
	}
	return b.Repetidas()
}

// QuitarRepetidasDeBoveda manda a la papelera las que sobran. Es un clic de
// alguien, así que cuenta como actividad.
func (a *App) QuitarRepetidasDeBoveda() (int, error) {
	b := a.boveda()
	if b == nil {
		return 0, boveda.ErrCerrada
	}
	a.Actividad()
	return b.QuitarRepetidas()
}

// PapeleraDeBoveda devuelve lo borrado que todavía se puede recuperar, sin
// secretos, con lo último borrado arriba.
func (a *App) PapeleraDeBoveda() ([]boveda.Entrada, error) {
	b := a.boveda()
	if b == nil {
		return nil, boveda.ErrCerrada
	}
	a.Actividad()
	return b.Papelera(), nil
}

// RestaurarDeBoveda saca una entrada de la papelera y la devuelve entera.
func (a *App) RestaurarDeBoveda(id string) error {
	b := a.boveda()
	if b == nil {
		return boveda.ErrCerrada
	}
	a.Actividad()
	return b.Restaurar(id)
}

// BorrarDelTodoDeBoveda quita una entrada de la papelera y de la bóveda. **No
// hay vuelta atrás**, y esta vez de verdad.
func (a *App) BorrarDelTodoDeBoveda(id string) error {
	b := a.boveda()
	if b == nil {
		return boveda.ErrCerrada
	}
	a.Actividad()
	return b.BorrarDelTodo(id)
}

// VaciarPapeleraDeBoveda se lleva todo lo borrado y dice cuánto era.
//
// **No pide la contraseña maestra**, al revés que borrar la bóveda entera, y la
// diferencia es la que hay entre las dos cosas: aquí se tira lo que ya se tiró
// una vez, en dos pasos y con la cuenta delante. Pedir la maestra para esto la
// convertiría en un trámite, que es la forma de que deje de proteger nada donde
// sí hace falta.
func (a *App) VaciarPapeleraDeBoveda() (int, error) {
	b := a.boveda()
	if b == nil {
		return 0, boveda.ErrCerrada
	}
	a.Actividad()
	return b.VaciarPapelera()
}

// laPersonalPara da la bóveda personal, o dice que hay que volver a ella.
//
// **`boveda()` no vale para lo que es de la personal**: devuelve la que esté abierta, y con
// un proyecto delante la contraseña maestra se le ponía a él. Se le pregunta **al fichero**
// y no a `bovedaActiva()`: al conmutar se apunta primero cuál es la activa y se cambia
// después, y en medio las dos no dicen lo mismo.
func (a *App) laPersonalPara(que string) (*boveda.Boveda, error) {
	b := a.boveda()
	if b == nil {
		return nil, boveda.ErrCerrada
	}
	if b.Ruta() != rutaBovedaPrincipal() {
		return nil, errors.New("Vuelve a tu bóveda para " + que)
	}
	return b, nil
}

// CambiarMaestraDeBoveda pide la vieja aunque la bóveda ya esté abierta.
//
// **No es un trámite**: una bóveda abierta encima de una mesa es una bóveda a la
// que cualquiera que pase puede cambiarle la contraseña y dejar fuera a su
// dueño. Pedir la de antes convierte eso en un problema distinto.
//
// **Con cuenta, cambia también en el servidor**, y primero allí: ver
// cambiarMaestraEnLaCuenta.
func (a *App) CambiarMaestraDeBoveda(vieja, nueva string) error {
	b, err := a.laPersonalPara("cambiar la contraseña maestra")
	if err != nil {
		return err
	}

	if _, err := boveda.Abrir(rutaBovedaPrincipal(), vieja); err != nil {
		return noAbre(err, "cambiar la contraseña maestra", "La contraseña de ahora no es ésa")
	}
	a.Actividad()
	// Con cuenta, la contraseña es también la de la cuenta: cambia en el servidor y
	// aquí a la vez, o en ninguno de los dos (ADR 0037).
	if leerDatosCuenta().Modo == "cuenta" {
		return a.cambiarMaestraEnLaCuenta(b, nueva)
	}
	return b.CambiarMaestra(nueva)
}

// BorrarBoveda quita la bóveda del disco. **No hay vuelta atrás.**
//
// Es la acción más destructiva de todo el programa: se lleva por delante todas
// las contraseñas de golpe, sin papelera y sin que la clave de recuperación
// sirva de nada, porque lo que se borra es el fichero que ella abriría.
//
// Pide la contraseña maestra, y conviene ser honesto sobre **contra qué protege
// eso**: no contra alguien que quiera hacer daño —quien puede abrir la aplicación
// también puede borrar el fichero desde el Finder— sino contra un clic mal dado y
// contra que lo haga quien no es el dueño de la bóveda estando ésta abierta
// encima de una mesa. Es la misma razón por la que cambiar la maestra pide la de
// antes.
//
// Se borran los dos ficheros: el de la bóveda y el `.anterior` con la generación
// previa, que existe justo para sobrevivir a un desastre y aquí sería un desastre
// a medias. Y los temporales que hubiera, que llevan una copia entera dentro.
// noAbre traduce a la ventana un fallo al abrir la bóveda para comprobar una
// contraseña, **y deja escrito el porqué cuando no es la contraseña**.
//
// La respuesta es siempre la misma y tiene que serlo: quien pregunta no puede
// hacer nada con el motivo, y decirle a quien prueba contraseñas en qué se ha
// equivocado es ayudarle a acertar. Pero `Abrir` falla por más cosas que por la
// llave —un fichero cortado a la mitad, una bóveda escrita por una versión más
// nueva, un JSON que esta versión no sabe leer— y **todas contestaban «esa no es
// la contraseña»**.
//
// Eso no es un mensaje impreciso, es un mensaje que señala a otro sitio: con la
// 2.30.0 costó una tarde buscar una contraseña equivocada que era correcta. Lo que
// no es la llave se registra, que es donde puede mirarlo quien arregla y no quien
// prueba.
func noAbre(err error, donde, mensaje string) error {
	if !errors.Is(err, boveda.ErrSinRanura) {
		log.Printf("esfinge: al %s, la bóveda no se ha podido abrir y no es por la contraseña: %v", donde, err)
	}
	return errors.New(mensaje)
}

// comprobarLaMaestra abre la bóveda solo para saber si esa es su contraseña.
func comprobarLaMaestra(ruta, maestra, donde string) error {
	if _, err := boveda.Abrir(ruta, maestra); err != nil {
		return noAbre(err, donde, "Esa no es la contraseña de esta bóveda")
	}
	return nil
}

func (a *App) BorrarBoveda(maestra string) error {
	// Cerrada sí se puede —la maestra se pide igual—; con un proyecto abierto, no: lo que
	// se borra es la personal y lo que hay delante es la de otro.
	if a.bovedaActiva() != "" {
		return errors.New("Vuelve a tu bóveda para borrarla")
	}
	ruta := rutaBovedaPrincipal()
	if _, err := os.Stat(ruta); err != nil {
		return errors.New("Aquí no hay ninguna bóveda que borrar")
	}
	if err := comprobarLaMaestra(ruta, maestra, "borrar la bóveda"); err != nil {
		return err
	}

	// Primero se cierra la que hubiera abierta: dejarla en memoria después de
	// borrar el fichero es tener una bóveda sin fichero, y el siguiente guardado
	// la escribiría otra vez.
	a.alCerrarLaBoveda()
	a.mu.Lock()
	abierta := a.bov
	a.bov = nil
	a.mu.Unlock()
	if abierta != nil {
		abierta.Cerrar()
	}

	// Se avisa **con el fichero ya borrado**: la ventana contesta al aviso preguntando si
	// hay bóveda, y antes de borrarlo la respuesta es que sí.
	err := os.Remove(ruta)
	a.avisarDeLaBoveda()
	if err != nil {
		return err
	}
	// El resto es limpieza: que falte alguno no invalida el borrado, que ya está
	// hecho, y devolver un error aquí haría creer que no se ha borrado nada.
	_ = os.Remove(ruta + ".anterior")
	// Y la caché de iconos, que es la lista de sitios: dejarla detrás sería dejar
	// escrito en el disco qué había dentro de la bóveda que se acaba de borrar.
	_ = os.Remove(boveda.RutaDeIconos(ruta))
	// Y lo de la sincronización: la base es **una copia entera de la bóveda**, y
	// la de antes de fundir también. La lección de los iconos, otra vez.
	_ = (sincro.JuntoALaBoveda{Ruta: ruta}).Olvidar()
	_ = os.Remove(ruta + ".antes-de-fundir")
	// Y la cuenta de este equipo: su sesión iba sellada con la bóveda que se acaba
	// de borrar, así que ya no sirve. La cuenta sigue en el servidor.
	_ = os.Remove(rutaCuenta())
	escritura.LimpiarHuerfanos(filepath.Dir(ruta), 0)
	return nil
}

// RotarRecuperacionDeBoveda genera una clave de recuperación nueva y deja la
// anterior inservible. También se devuelve **una sola vez**.
func (a *App) RotarRecuperacionDeBoveda() (string, error) {
	b, err := a.laPersonalPara("hacer otra clave de recuperación")
	if err != nil {
		return "", err
	}
	a.Actividad()
	return b.RotarRecuperacion()
}

// ImportarEnBoveda trae un CSV de otro gestor, por el diálogo del sistema.
func (a *App) ImportarEnBoveda(deDonde string) (ResumenImportacion, error) {
	b := a.boveda()
	if b == nil {
		return ResumenImportacion{}, boveda.ErrCerrada
	}
	rutas, err := a.sistema.ElegirFicheros("Elige la exportación de "+deDonde,
		a.ajustes.CarpetaDeAbrir(), false, FiltroTablas)
	if err != nil || len(rutas) == 0 {
		return ResumenImportacion{}, err
	}
	a.ajustes.RecordarCarpetaDeAbrir(filepath.Dir(rutas[0]))

	datos, err := os.ReadFile(rutas[0])
	if err != nil {
		return ResumenImportacion{}, err
	}
	entradas, lectura, err := boveda.Leer(datos, nil)
	if err != nil {
		return ResumenImportacion{}, err
	}

	r, err := b.Importar(entradas, deDonde)
	if err != nil {
		return ResumenImportacion{}, err
	}
	a.Actividad()
	a.buscarIconosSiProcede(a.ctx)
	// **Y se avisa, porque desde la ADR 0079 esto se pide desde Ajustes** y la lista
	// de la bóveda está en otro panel, montada y escondida. Antes no hacía falta:
	// «Traer de otro gestor» vivía dentro de la propia lista y la refrescaba con una
	// retrollamada suya. Sin esta línea, importar sesenta entradas dejaba la lista
	// enseñando las de antes hasta que alguien buscara algo.
	a.sistema.Avisar(EventoBovedaCambiada, nil)
	// **Nada de esto pasa por el historial**, y es una regla absoluta: ahí van
	// nombres de fichero (ADR 0010), y «credenciales-dashlane.csv» sería una
	// señal de tráfico apuntando a lo que alguien acaba de exportar en claro.
	return ResumenImportacion{
		Metidas: r.Metidas, Repetidas: r.Repetidas, Conflictos: r.Conflictos,
		Filas: lectura.Filas, Vacias: lectura.Vacias,
		DeDonde: deDonde, Fichero: rutas[0],
	}, nil
}

// ExportarBoveda escribe las entradas **en claro**, por el diálogo del sistema.
//
// Existe porque una bóveda de la que no se puede salir es una trampa. Quien
// llame a esto desde la ventana tiene que haber avisado antes y en grande.
func (a *App) ExportarBoveda() (string, error) {
	b := a.boveda()
	if b == nil {
		return "", boveda.ErrCerrada
	}
	destino, err := a.sistema.ElegirDondeGuardar("Exportar la bóveda sin cifrar",
		"esfinge-sin-cifrar.csv", a.ajustes.CarpetaDeGuardar())
	if err != nil || destino == "" {
		return "", err
	}
	a.ajustes.RecordarCarpetaDeGuardar(filepath.Dir(destino))

	err = escritura.Atomica(destino, escritura.Opciones{}, b.Exportar)
	if err != nil {
		return "", err
	}
	a.Actividad()
	return destino, nil
}

// ExportarLlaves saca las llaves de acceso a un fichero **cifrado** (ADR 0048).
//
// Es la única exportación de Esfinge que no sale en claro, y la excepción está
// razonada en la ADR: una llave de acceso **sustituye** a la contraseña, así que
// escribirla en un CSV sería poner en el disco lo que abre la cuenta; y además no
// le serviría a ningún gestor, porque ninguno sabe leerla.
//
// La clave del fichero **no es la maestra** y se pide aparte: quien guarda esta
// copia la guarda en otro sitio, y reutilizar la maestra haría que perder ese
// fichero fuera perder la bóveda.
func (a *App) ExportarLlaves(clave string) (string, error) {
	b := a.boveda()
	if b == nil {
		return "", boveda.ErrCerrada
	}
	if strings.TrimSpace(clave) == "" {
		return "", errors.New("Hace falta una clave para cifrar el fichero")
	}
	// **Antes de preguntar dónde**, que es el orden que faltaba: preguntar dónde
	// guardar algo que no existe es pedirle a alguien que decida sobre nada.
	if b.CuantasLlaves() == 0 {
		return "", errors.New("No hay ninguna llave de acceso que exportar")
	}
	destino, err := a.sistema.ElegirDondeGuardar("Exportar las llaves de acceso",
		"esfinge-llaves.esf", a.ajustes.CarpetaDeGuardar())
	if err != nil || destino == "" {
		return "", err
	}
	a.ajustes.RecordarCarpetaDeGuardar(filepath.Dir(destino))

	// **Sin llaves no se escribe nada**: `ExportarLlaves` devuelve error, la
	// escritura atómica no llega a mover el fichero y el mensaje sube tal cual. Un
	// contenedor vacío cifrado es un fichero que parece una copia y no lo es.
	err = escritura.Atomica(destino, escritura.Opciones{}, func(w io.Writer) error {
		_, err := b.ExportarLlaves(w, clave)
		return err
	})
	if err != nil {
		return "", err
	}
	a.Actividad()
	return destino, nil
}

// BorrarElCSVImportado borra el fichero del que se acaba de importar.
//
// Se ofrece con insistencia porque **ese fichero es una lista de contraseñas en
// claro en el disco**, y quien lo exportó de Dashlane rara vez se acuerda de
// quitarlo. Con la honestidad de decir que en un disco de estado sólido un
// borrado normal no lo elimina de verdad.
func (a *App) BorrarElCSVImportado(ruta string) error {
	if ruta == "" {
		return nil
	}
	return os.Remove(ruta)
}

// CodigoDeWifi devuelve el código QR de una red: el lado y las filas en `0` y `1`.
//
// **Lo compone este lado entero** (ADR 0049). La interfaz podría armar la cadena
// `WIFI:…` y pedir solo el dibujo, y sería peor por dos razones: el formato tiene
// escapes y un caso de nombres hexadecimales que no se pueden olvidar en un sitio y
// recordar en otro, y así la contraseña de la red **no cruza el puente para esto** —
// cruza cuando alguien pulsa el ojo, que es otra decisión y se ve.
//
// La matriz va **sin el margen blanco**: la zona tranquila no es parte del código y la
// pone quien dibuja, que en la ventana es un SVG y en la terminal son caracteres.
func (a *App) CodigoDeWifi(id string) (CodigoQR, error) {
	b := a.boveda()
	if b == nil {
		return CodigoQR{}, boveda.ErrCerrada
	}
	e, hay := b.Ver(id)
	if !hay || e.Papelera || e.Tipo != boveda.TipoWifi {
		return CodigoQR{}, errors.New("Esa entrada no es una red wifi")
	}
	enlace, err := wifi.Enlace(e.SSID, e.Secreto, e.Seguridad, e.Oculta)
	if err != nil {
		return CodigoQR{}, err
	}
	c, err := qr.Nuevo(enlace)
	if err != nil {
		return CodigoQR{}, err
	}
	a.Actividad()
	return CodigoQR{Lado: c.Lado(), Filas: c.Filas()}, nil
}

// CodigoQR es lo que cruza el puente para dibujar un código.
type CodigoQR struct {
	Lado  int      `json:"lado"`
	Filas []string `json:"filas"`
}
