package app

import (
	"os"
	"path/filepath"
	"reflect"
	"regexp"
	"sort"
	"strconv"
	"strings"
	"testing"
)

// **Todo método exportado de *App queda expuesto a la interfaz.** Wails los
// enlaza con Bind y el servidor de desarrollo los publica por reflexión, sin
// listas que mantener — que es cómodo hasta que se exporta algo que no debería
// poder pedirse desde la ventana.
//
// `CLAUDE.md` le dedica un párrafo entero a ese miedo desde hace versiones, y
// hasta ahora la única defensa era acordarse. Con la bóveda dentro eso pasa de
// incómodo a grave: un método exportado de más puede ser la clave maestra
// saliendo por el puente.
//
// Esta lista es la puerta. Añadir algo aquí tiene que ser una decisión, no un
// efecto colateral de haber puesto una mayúscula.
var loQuePuedeCruzarElPuente = []string{
	// Lo que la ventana necesita saber de sí misma.
	"Plataforma", "Version", "Arrancar",

	// Cifrar y descifrar.
	"CifrarTexto", "DescifrarTexto", "CifrarFicheros", "DescifrarFicheros",
	"ElegirFicheros", "ElegirCifrados", "GuardarTexto",

	// Generar contraseñas.
	"GenerarContrasena", "EvaluarClave", "Alfabetos",
	"MedirPorCaracteres",

	// Historial y ajustes.
	"VerHistorial", "VaciarHistorial", "DondeVive",
	"VerPreferencias", "GuardarPreferencias",

	// Actualizaciones.
	"NovedadPendiente", "ComprobarActualizacion",
	"DescargarActualizacion", "InstalarActualizacion",

	// Ficheros que manda el sistema, y órdenes del menú.
	"AlAbrirCon", "AperturaDeArranque", "Ordenar", "OrdenarPegar",

	// La bóveda: el portapapeles con borrado y el aviso de que hay alguien ahí.
	"Copiar", "Actividad",

	// La bóveda propiamente dicha. **Aquí es donde esta lista gana su sueldo**:
	// por estos métodos viajan contraseñas, y la regla es que los secretos salen
	// de uno en uno y solo cuando se piden. VerDeBoveda devuelve una entrada;
	// BuscarEnBoveda devuelve la lista sin secretos.
	"EstadoBoveda", "CrearBoveda", "AbrirBoveda", "CerrarBoveda",
	"BuscarEnBoveda", "VerDeBoveda", "GuardarEnBoveda", "BorrarDeBoveda",
	"CambiarMaestraDeBoveda", "RotarRecuperacionDeBoveda", "BorrarBoveda",
	"ImportarEnBoveda", "ExportarBoveda", "BorrarElCSVImportado",
	// **Cruza una clave, y por eso está dicho aquí**: la del fichero cifrado de las
	// llaves de acceso (ADR 0048), que no es la maestra y se pide aparte. Lo que
	// **no** cruza en ningún sentido es la clave privada de una llave: sale
	// cifrada dentro del fichero y nunca por el puente.
	"ExportarLlaves",
	// **Devuelve la contraseña de una red, aunque no lo parezca** (ADR 0049): un código
	// QR es su clave escrita de otra forma, y quien reciba esa matriz puede sacarla sin
	// pedir nada más. Está aquí porque es exactamente lo que tiene que hacer —la ficha
	// lo enseña a propósito, para que un invitado se conecte sin que nadie dicte nada—,
	// y conviene que quien lea esta lista lo sepa: no es un dato de dibujo.
	"CodigoDeWifi",
	// La papelera. `PapeleraDeBoveda` devuelve la lista **sin secretos**, como
	// cualquier otra lista: estar borrada no hace a una entrada menos secreta.
	"PapeleraDeBoveda", "RestaurarDeBoveda", "BorrarDelTodoDeBoveda",
	"VaciarPapeleraDeBoveda",
	// Los sitios en los que la extensión no ofrece guardar (ADR 0032): una lista de
	// dominios, sin secretos, y quitar uno.
	"SitiosExcluidos", "QuitarSitioExcluido",
	// Los iconos van por su propio método y no dentro de la lista de entradas: la
	// lista se vuelve a pedir en cada tecla del buscador, y meterlos ahí sería
	// mandarlos todos por el puente en cada pulsación.
	"IconosDeBoveda",
	// El código de un solo uso se calcula en Go y cruza **ya calculado**: lo que
	// sale por aquí son seis cifras que caducan en treinta segundos, no la
	// semilla, que es el segundo factor entero.
	"CodigoDeBoveda",

	// El canal con el navegador (fase 2). Lo que cruza por aquí es **el ajuste y
	// los permisos**, no los datos: lo que el navegador pregunta va por su propio
	// socket y tiene su propia lista, `navegador.LoQueSePuedePedir`. Y los
	// testigos de emparejamiento no salen: `EstadoDelNavegador` los quita antes de
	// devolver la lista, porque no pintan nada dentro del webview.
	"EstadoDelNavegador", "PermitirNavegador", "OlvidarNavegador",

	// El canal con los agentes de IA (ADR 0054). **Lo mismo y por lo mismo**: por
	// aquí cruzan el ajuste, los permisos y el bloque de configuración que hay que
	// pegarle al cliente; lo que el agente pregunta va por su propio socket y tiene
	// su propia lista, `agente.LoQueSePuedePedir`. Los testigos tampoco salen:
	// `EstadoDelAgente` los vacía, y por eso retirar uno se hace **por su fecha**.
	"EstadoDelAgente", "PermitirAgente", "OlvidarAgente",
	// Y lo que un agente pide y hay que contestar (ADR 0054). **El sí y el no son de
	// la ventana y de ningún otro sitio**: es lo único que hay entre un agente al que
	// alguien le ha dicho qué pedir y la bóveda.
	//
	// **Lo que se le ha dado no tiene método propio**: viaja dentro de
	// `EstadoDelAgente`. El registro vive en la bóveda, así que pedirlo aparte falla
	// con la bóveda cerrada y deja un 400 en una pantalla que por lo demás funciona —
	// que es la trampa que ya costó una vuelta con `POST /api/Proyectos`.
	"AprobarLoQuePideElAgente", "DenegarLoQuePideElAgente",
	// Y el tercer botón, que no caduca (2026-10-08). Cruza el puente **con su
	// pareja**: un permiso permanente sin forma de quitarlo no se da, y por eso las
	// dos van juntas aquí y juntas en la pantalla.
	"AprobarSiempreAlAgente", "QuitarElSiempreAlAgente",
	// Y cortar lo concedido, que es lo que hace soportable el «durante cinco minutos»:
	// lo que se da se puede retirar sin esperar a que caduque.
	"CortarAlAgente",
	// Y guardar el paquete de Claude Desktop, que **no toca la bóveda**: coge el
	// servidor MCP que ya está al lado de Esfinge y lo mete en un zip donde diga el
	// diálogo del sistema. Cruza el puente porque es un botón, y lo que elige el
	// destino es una persona.
	"GuardarPaqueteMCP",

	// La cuenta (ADR 0035). Por aquí viaja **la contraseña maestra hacia Go**, igual
	// que al abrir la bóveda, y nunca de vuelta: lo que sale es el estado, sin
	// sesión ni testigos, y la clave de recuperación una sola vez al crear la
	// cuenta con una bóveda nueva. A qué servidor se habla lo decide
	// `ApuntarCuentasA`, que es función y no método.
	"EstadoDeCuenta", "ElegirModoLocal", "SincronizarAhora", "SincronizarAunqueBorre",
	"EmpezarRegistro", "TerminarRegistro",
	"EntrarEnCuenta", "ConfirmarEntrada", "ResolverOtraBoveda", "SalirDeCuenta",
	// La A3. Recuperar recibe la clave de recuperación y la contraseña nueva, y no
	// devuelve ninguna de las dos; los equipos salen sin sesiones ni testigos, y la
	// exportación va a un fichero, no por el puente.
	"EmpezarRecuperacion", "TerminarRecuperacion",
	"DispositivosDeCuenta", "OlvidarDispositivo",
	"PedirCodigoParaBorrarCuenta", "BorrarCuenta", "ExportarDatosDeCuenta",
	"RepetidasEnBoveda", "QuitarRepetidasDeBoveda",

	// La B: compartir copias (ADR 0043). **Lo que cruza de la identidad es su
	// huella, nunca la semilla ni las llaves**, y del buzón, de quién viene y qué
	// es; el secreto solo entra en la bóveda al aceptarlo. Mandar recibe el
	// identificador de una entrada y un correo, y devuelve lo que devuelve el
	// servidor: nada.
	"MiIdentidad", "HuellaDe", "MandarCopia", "EnviosPendientes", "Buzon", "AceptarDelBuzon", "TirarDelBuzon",

	// La C: desbloquear con el sistema, Touch ID o Windows Hello
	// (`docs/desbloqueo-del-sistema.md`). El que hay que mirar dos veces es
	// **`AbrirBovedaConElSistema`: abre la bóveda sin la contraseña maestra**, y
	// por eso está aquí a conciencia y no de paso. Lo que lo sostiene es que el
	// secreto no está en Esfinge sino en el llavero del sistema, y que para
	// sacarlo de ahí el sistema pide la huella. Ninguno de los cuatro recibe ni
	// devuelve el secreto: entra y sale de `internal/llavero` sin cruzar nada.
	"EstadoDelDesbloqueo", "ActivarDesbloqueo", "QuitarDesbloqueo", "AbrirBovedaConElSistema",
	"NoOfrecerElDesbloqueo",

	// Las bóvedas de proyecto (ADR 0050). El que hay que mirar dos veces es
	// **`AbrirProyecto`: abre una bóveda sin la contraseña maestra**, con la clave
	// de la personal. Está aquí a conciencia, y lo que lo sostiene es que esa clave
	// solo existe en memoria **porque la personal ya se abrió con su maestra en esta
	// sesión**, y que el reloj del bloqueo la borra. No hay camino desde la ventana
	// para conseguirla: ninguno de los cinco recibe ni devuelve ninguna clave, y
	// `LlaveParaProyectos` no es método de `App`.
	//
	// Lo que **no** está aquí, y no por olvido: no hay forma de pedir desde la
	// ventana la clave de un proyecto, ni de crear uno con una contraseña elegida, ni
	// de poner la ranura del sistema en uno.
	"Proyectos", "CrearProyecto", "AbrirProyecto", "VolverALaBovedaPersonal", "RenombrarProyecto",
	"LlevarAOtraBoveda", "BajarProyecto",
	"EntregarProyecto", "ArchivarProyecto", "BorrarProyecto",

	// Las bóvedas a las que me han dado acceso (ADR 0052). Abrirla sí se pide desde
	// la ventana, como cualquier otra. Lo que **no** está, y tampoco por olvido: nada
	// que selle una ranura hacia una identidad ni que lea la clave de una bóveda
	// ajena. Dar y quitar el acceso llegarán con su propia entrega, y entonces habrá
	// que volver a pensar esta línea, no ampliarla de paso.
	"AbrirCompartida", "BajarCompartida",
	"DarAcceso", "QuitarAcceso", "RotarLaClave", "QuienTiene", "AceptarAcceso",
	"Compartidas", "DejarDeVerCompartida",

	// El servidor de esta casa (ADR 0057 y 0058). Los dos se han pensado y no se han
	// añadido de paso, que es lo que pide la línea de arriba:
	//
	//   - `DarAccesoAlServidor` **sella una ranura**, que es justo lo que esa nota dice
	//     que hay que mirar dos veces. Entra porque es **estrictamente más estrecho**
	//     que el `DarAcceso` que ya estaba: no recibe a quién —sale de las preferencias
	//     de este equipo— ni con qué permiso —siempre «ver»—, y además **se niega si la
	//     huella no es la confirmada**. La ventana no puede apuntarlo a donde quiera.
	//   - `ConfirmarHuellaDelServidor` no toca ninguna bóveda: apunta en las
	//     preferencias una huella que Go comprueba antes de creerse.
	"DarAccesoAlServidor", "ConfirmarHuellaDelServidor",

	// Y cambiarle el permiso a quien ya tiene acceso (ADR 0058). Entra con el mismo
	// razonamiento que `DarAcceso`, del que es **estrictamente más estrecho**: no sella
	// ninguna ranura ni acuña titular, solo mueve entre «ver» y «editar» a alguien que
	// ya estaba, y el correo lo saca de lo guardado y no de quien llama.
	"CambiarPermiso",
}

func TestLoQueCruzaElPuenteEstaEnLaLista(t *testing.T) {
	permitidos := map[string]bool{}
	for _, n := range loQuePuedeCruzarElPuente {
		permitidos[n] = true
	}

	tipo := reflect.TypeOf(&App{})
	var sobran, faltan []string

	presentes := map[string]bool{}
	for i := 0; i < tipo.NumMethod(); i++ {
		nombre := tipo.Method(i).Name
		presentes[nombre] = true
		if !permitidos[nombre] {
			sobran = append(sobran, nombre)
		}
	}
	for n := range permitidos {
		if !presentes[n] {
			faltan = append(faltan, n)
		}
	}
	sort.Strings(sobran)
	sort.Strings(faltan)

	if len(sobran) > 0 {
		t.Errorf("estos métodos cruzan el puente y no están en la lista: %v\n"+
			"Si tienen que poder pedirse desde la ventana, añádelos a la lista a conciencia. "+
			"Si no, ponlos en minúscula o sácalos a una función suelta, como ApuntarAAPI.", sobran)
	}
	if len(faltan) > 0 {
		t.Errorf("la lista nombra métodos que ya no existen: %v", faltan)
	}
}

// **Y lo que de verdad cierra la otra mitad: un método del puente que no llama nadie.**
//
// La lista de arriba vigila que no cruce el puente lo que no debe. Esto vigila lo
// contrario, que ha costado dos veces lo mismo:
//
//   - `VolverALaBovedaPersonal` (2026-10-02) existía en Go y en el puente, y la única
//     forma de salir de un proyecto era bloquear la bóveda y volver a desbloquear.
//   - `AceptarAcceso` (2026-10-05) existía en Go y en el puente, y un acceso que llegaba
//     al buzón se enseñaba como un sobre roto que solo se podía descartar.
//
// Las dos veces el código estaba escrito, probado y **muerto**, y las dos veces lo
// encontró alguien recorriendo el camino a mano. No es un olvido que se arregle
// acordándose: es que **escribir el puente parece terminar el trabajo**.
//
// Lo que esto **no** puede decir, y por eso no basta solo: que lo que se llama se llame
// en el sitio bueno, ni que la pantalla haga algo útil con ello. Para eso están las
// pruebas de la interfaz y la de la tubería entre dos cuentas.
func TestLoQueEstaEnElPuenteLoLlamaLaVentana(t *testing.T) {
	raiz := raizDelRepo(t)
	puente := filepath.Join(raiz, "frontend", "src", "puente.ts")
	fuente, err := os.ReadFile(puente)
	if err != nil {
		t.Fatal(err)
	}

	// Los métodos del objeto `esfinge`: dos espacios de sangría y abriendo paréntesis,
	// que es como está escrito el fichero entero.
	dentro := string(fuente)
	if i := strings.Index(dentro, "export const esfinge = {"); i >= 0 {
		dentro = dentro[i:]
	} else {
		t.Fatal("no se encuentra el objeto `esfinge` en puente.ts")
	}
	metodos := regexp.MustCompile(`(?m)^  (\w+): *\(`).FindAllStringSubmatch(dentro, -1)
	if len(metodos) < 50 {
		t.Fatalf("solo se han encontrado %d métodos en el puente: ¿ha cambiado cómo está escrito?", len(metodos))
	}

	// Y todo lo demás de la interfaz, que es donde tienen que usarse.
	otros, err := filepath.Glob(filepath.Join(raiz, "frontend", "src", "*"))
	if err != nil {
		t.Fatal(err)
	}
	var todo strings.Builder
	for _, f := range otros {
		if filepath.Base(f) == "puente.ts" {
			continue
		}
		datos, err := os.ReadFile(f)
		if err != nil {
			continue // carpetas y demás
		}
		todo.Write(datos)
	}
	usado := todo.String()

	// **Se busca el nombre, no la llamada.** Pidiendo `.nombre(` se escapan los que se
	// pasan como referencia —`hacer(esfinge.vaciarPapeleraDeBoveda)`—, que es uso
	// legítimo y daba un falso positivo. Un vigilante que señala lo que está bien se
	// deja de leer, que es lo que a este proyecto le costó seis versiones.
	suelto := regexp.MustCompile(`\.(\w+)`)
	usados := map[string]bool{}
	for _, m := range suelto.FindAllStringSubmatch(usado, -1) {
		usados[m[1]] = true
	}
	var muertos []string
	for _, m := range metodos {
		if !usados[m[1]] {
			muertos = append(muertos, m[1])
		}
	}
	if len(muertos) > 0 {
		t.Errorf("estos métodos del puente no los llama nadie en la ventana: %v\n"+
			"O les falta la pantalla que los use —que es lo que ha pasado dos veces— o sobran y hay que "+
			"quitarlos de aquí y de la lista de arriba.", muertos)
	}
}

// raizDelRepo es la carpeta con el `go.mod`.
func raizDelRepo(t *testing.T) string {
	t.Helper()
	d, err := os.Getwd()
	if err != nil {
		t.Fatal(err)
	}
	for {
		if _, err := os.Stat(filepath.Join(d, "go.mod")); err == nil {
			return d
		}
		arriba := filepath.Dir(d)
		if arriba == d {
			t.Fatal("no se encuentra la raíz del repositorio")
		}
		d = arriba
	}
}

// **Un estado que la ventana no conoce no da error: da el cajón de sastre.**
//
// `EstadoSincro.Estado` es una cadena, así que Go puede emitir uno nuevo y la ventana
// lo deja caer en el `default` de `frase()` sin que nada se queje. Pasó con
// `sin-acceso` (ADR 0052): a quien le acababan de quitar el acceso a una bóveda
// compartida, la ventana le decía **«Sin sincronizar»** —con el mensaje bueno llegando
// de Go y sin enseñarlo— y el botón de sincronizar giraba los veinte segundos del
// plazo de seguridad, porque tampoco contaba como pasada terminada. **Lo vio el cliente
// en su segundo Mac, recorriendo el último tramo de la ADR 0052**, y no lo dijo ninguna
// de las 118 pruebas de interfaz: todas sincronizan bien.
//
// Es la trampa del puente —escribir el lado de Go parece terminar el trabajo— con otra
// cara: aquí lo que falta no es un método, es **un valor**.
//
// Se compara contra las dos listas que tiene la ventana, porque fallan por separado: el
// tipo de `puente.ts` —que es lo que haría que TypeScript avisara en el `switch`— y los
// `case` de `frase()`. Con el estado en el tipo y sin su `case`, el fallo es
// exactamente el que se vio.
func TestLosEstadosDeLaSincroLosEnsenaLaVentana(t *testing.T) {
	raiz := raizDelRepo(t)
	leer := func(partes ...string) string {
		datos, err := os.ReadFile(filepath.Join(append([]string{raiz}, partes...)...))
		if err != nil {
			t.Fatal(err)
		}
		return string(datos)
	}

	// Los que Go emite, sacados de donde se construyen.
	deGo := map[string]bool{}
	for _, m := range regexp.MustCompile(`EstadoSincro\{Estado: "([a-z-]+)"`).
		FindAllStringSubmatch(leer("internal", "app", "cuenta.go"), -1) {
		deGo[m[1]] = true
	}
	if len(deGo) < 8 {
		t.Fatalf("solo se han encontrado %d estados en cuenta.go (%v): ¿ha cambiado cómo se escriben?", len(deGo), deGo)
	}

	// El tipo del puente, y los `case` de la frase que los traduce.
	tipo := leer("frontend", "src", "puente.ts")
	i := strings.Index(tipo, "export type EstadoSincro = {")
	if i < 0 {
		t.Fatal("no se encuentra el tipo EstadoSincro en puente.ts")
	}
	tipo = tipo[i:]
	if j := strings.Index(tipo, "};"); j > 0 {
		tipo = tipo[:j]
	}
	frases := leer("frontend", "src", "cuenta.tsx")
	if k := strings.Index(frases, "export function frase("); k >= 0 {
		frases = frases[k:]
		if j := strings.Index(frases, "\n}\n"); j > 0 {
			frases = frases[:j]
		}
	} else {
		t.Fatal("no se encuentra frase() en cuenta.tsx")
	}

	var sinTipo, sinFrase []string
	for estado := range deGo {
		if !strings.Contains(tipo, `"`+estado+`"`) {
			sinTipo = append(sinTipo, estado)
		}
		if !strings.Contains(frases, `case "`+estado+`":`) {
			sinFrase = append(sinFrase, estado)
		}
	}
	sort.Strings(sinTipo)
	sort.Strings(sinFrase)
	if len(sinTipo) > 0 {
		t.Errorf("estos estados los emite Go y no están en el tipo EstadoSincro de puente.ts: %v\n"+
			"Sin estar en el tipo, TypeScript no puede avisar de que falta su rama.", sinTipo)
	}
	if len(sinFrase) > 0 {
		t.Errorf("estos estados los emite Go y frase() no los traduce: %v\n"+
			"Caen en el `default` y la ventana dice «Sin sincronizar», que es lo que le pasó a `sin-acceso`: "+
			"el mensaje de Go llega y no se enseña. Cada estado va con su `case`, aunque la frase se repita.", sinFrase)
	}
}

// **El aspecto de cada sistema se decide en el CSS, nunca en el marcado.**
//
// Es lo que hace que mantener cuatro aspectos siga siendo cambiar hojas de
// estilo. El día que aparezca un `{esWindows() && <div/>}`, dejan de ser cuatro
// hojas y pasan a ser cuatro interfaces: cada pantalla nueva habría que
// escribirla cuatro veces, y cada arreglo, repetirlo cuatro veces.
//
// # Por qué se lee el fuente y no se mira la pantalla
//
// Porque ya se intentó mirar la pantalla: una prueba de interfaz comparaba el
// árbol del DOM con el aspecto de Windows y con el de la base. Pasaba sola y
// caía en la tanda completa, y la causa es que **comparar dos cargas es comparar
// dos momentos** — entre una y otra habían aparecido la banda de versión nueva y
// el candado de la bóveda, que son estado y no sistema. Aquí no hay momentos.
//
// La excepción está nombrada: `Icono` **sí** mira el sistema, porque cada
// escritorio tiene su juego de iconos y eso no se puede hacer con CSS. Es una y
// se ve.
func TestElAspectoNoSeDecideEnElMarcado(t *testing.T) {
	raiz := raizDelRepo(t)
	src := filepath.Join(raiz, "frontend", "src")

	// Quien puede preguntar por el sistema, y con qué derecho.
	permitido := map[string]string{
		"plataforma.ts":   "es quien lo resuelve y lo publica",
		"componentes.tsx": "ahí vive `Icono`, y los juegos de iconos no son CSS",
	}

	preguntan := regexp.MustCompile(`\bes(Windows|Mac|Linux|Kde)\(\)`)
	entradas, err := os.ReadDir(src)
	if err != nil {
		t.Fatal(err)
	}

	mirados := 0
	for _, e := range entradas {
		if e.IsDir() || (!strings.HasSuffix(e.Name(), ".ts") && !strings.HasSuffix(e.Name(), ".tsx")) {
			continue
		}
		mirados++
		if _, vale := permitido[e.Name()]; vale {
			continue
		}
		crudo, err := os.ReadFile(filepath.Join(src, e.Name()))
		if err != nil {
			t.Fatal(err)
		}
		if m := preguntan.FindString(string(crudo)); m != "" {
			t.Errorf("%s pregunta por el sistema con «%s»: el aspecto de cada escritorio "+
				"va en su hoja de CSS, no en el marcado. Si de verdad hace falta aquí, "+
				"esto se amplía **con su razón escrita**, como las dos que ya hay", e.Name(), m)
		}
	}

	if mirados == 0 {
		t.Fatal("no he mirado ningún fichero de la interfaz: esta prueba no comprueba nada")
	}
	// Y que las excepciones no se queden nombrando ficheros que ya no existen: un
	// nombre muerto ahí es por donde mañana entra lo que esto viene a impedir.
	for nombre := range permitido {
		if _, err := os.Stat(filepath.Join(src, nombre)); err != nil {
			t.Errorf("la lista de excepciones nombra «%s», que ya no está", nombre)
		}
	}
}

// TestElMarcoEsElMismoEnLosDosLados compara la tabla de `plataforma.ts` con
// `MarcoDe`.
//
// La regla de quién dibuja la barra de título vive en Go, que es quien tiene que
// saberla **antes** de crear la ventana. Pero la simulación por URL necesita una
// copia: pedir el aspecto de Windows desde esta máquina tiene que traer también
// su marco, o la barra no saldría en ninguna captura y es justo lo que hay que
// mirar.
//
// Dos listas se desalinean solas —aquí ya ha costado seis veces—, y cuando no se
// pueden juntar porque están en dos idiomas, lo que cierra la familia es una
// prueba que las compare entre sí.
func TestElMarcoEsElMismoEnLosDosLados(t *testing.T) {
	fuente, err := os.ReadFile(filepath.Join("..", "..", "frontend", "src", "plataforma.ts"))
	if err != nil {
		t.Fatalf("no se pudo leer plataforma.ts: %v", err)
	}

	// La tabla se lee entera y **se exige que estén los tres**: con una búsqueda
	// por sistema, borrar una entrada dejaría la prueba en verde encontrando las
	// otras dos.
	encontrados := map[string]Marco{}
	for _, m := range regexp.MustCompile(
		`(?m)^\s*"?(darwin|windows|linux|linux:kde)"?:\s*(DEL_SISTEMA|\{[^}]*\}),`,
	).FindAllStringSubmatch(string(fuente), -1) {
		sistema, cuerpo := m[1], m[2]
		if cuerpo == "DEL_SISTEMA" {
			encontrados[sistema] = Marco{}
			continue
		}
		var marco Marco
		marco.Propia = strings.Contains(cuerpo, "propia: true")
		for campo, destino := range map[string]*int{"alto": &marco.Alto, "anchoBoton": &marco.AnchoBoton} {
			c := regexp.MustCompile(campo + `:\s*(\d+)`).FindStringSubmatch(cuerpo)
			if c == nil {
				t.Fatalf("en plataforma.ts, %q no dice %q", sistema, campo)
			}
			n, err := strconv.Atoi(c[1])
			if err != nil {
				t.Fatalf("en plataforma.ts, %q tiene un %q que no es un número: %v", sistema, campo, err)
			}
			*destino = n
		}
		encontrados[sistema] = marco
	}

	// **Los cuatro aspectos, no los tres sistemas.** En Linux el marco lo decide el
	// escritorio —GNOME lo dibuja y KDE se lo deja a KWin—, así que la clave es
	// compuesta y una tabla que sólo tuviera «linux» le daría a Plasma la barra de
	// GNOME sin que nada se pusiera rojo.
	for _, caso := range []struct{ clave, sistema, escritorio string }{
		{"darwin", "darwin", ""},
		{"windows", "windows", ""},
		{"linux", "linux", "gnome"},
		{"linux:kde", "linux", "kde"},
	} {
		sistema := caso.clave
		leido, hay := encontrados[caso.clave]
		if !hay {
			t.Fatalf("plataforma.ts no dice qué marco lleva %q.\n"+
				"La tabla MARCOS tiene que tener los cuatro aspectos: si falta uno, pedir ese\n"+
				"aspecto por la URL traería el marco de esta máquina y la captura mentiría.", caso.clave)
		}
		if quiere := MarcoDe(caso.sistema, caso.escritorio); leido != quiere {
			t.Errorf("el marco de %q no es el mismo en los dos lados:\n"+
				"  Go (app.MarcoDe):   %+v\n"+
				"  plataforma.ts:      %+v\n"+
				"Manda Go, que es quien lo decide antes de crear la ventana.", sistema, quiere, leido)
		}
	}
}

// TestElMenuEsElMismoEnLosDosLados compara la tabla MENUS de `plataforma.ts` con
// `MenuDelSistema`.
//
// Es la hermana de la de arriba y está por lo mismo: la regla vive en Go, que la
// necesita antes de crear la ventana, y la simulación por URL necesita una copia
// para que pedir el aspecto de GNOME traiga también **su botón de menú**. Con las
// dos separadas, lo que pasa no es que falle nada: pasa que una ventana sale con
// dos menús —el del sistema y el de la cabecera— o sin ninguno, y las capturas
// sobre las que se decide el aspecto enseñan lo que no es.
func TestElMenuEsElMismoEnLosDosLados(t *testing.T) {
	fuente, err := os.ReadFile(filepath.Join("..", "..", "frontend", "src", "plataforma.ts"))
	if err != nil {
		t.Fatalf("no se pudo leer plataforma.ts: %v", err)
	}

	// La tabla, entera: se acota al bloque de MENUS para no confundirla con
	// ninguna otra, y **se exigen los tres**, que es lo que impide que borrar una
	// entrada deje la prueba en verde con las otras dos.
	bloque := regexp.MustCompile(`(?s)const MENUS: Record<string, boolean> = \{(.*?)\};`).
		FindStringSubmatch(string(fuente))
	if bloque == nil {
		t.Fatal("plataforma.ts ya no declara la tabla MENUS como se espera.\n" +
			"Si se ha renombrado, esta prueba tiene que seguirla: sin ella, las dos\n" +
			"reglas se separan sin que nadie se entere.")
	}

	encontrados := map[string]bool{}
	for _, m := range regexp.MustCompile(`(?m)^\s*(darwin|windows|linux):\s*(true|false),`).
		FindAllStringSubmatch(bloque[1], -1) {
		encontrados[m[1]] = m[2] == "true"
	}

	for _, sistema := range []string{"darwin", "windows", "linux"} {
		leido, hay := encontrados[sistema]
		if !hay {
			t.Fatalf("plataforma.ts no dice si %q lleva barra de menús.\n"+
				"La tabla MENUS tiene que tener los tres: si falta uno, pedir ese aspecto\n"+
				"por la URL traería el de esta máquina y la captura mentiría.", sistema)
		}
		if quiere := MenuDelSistema(sistema); leido != quiere {
			t.Errorf("si %q lleva barra de menús no es lo mismo en los dos lados:\n"+
				"  Go (app.MenuDelSistema): %v\n"+
				"  plataforma.ts (MENUS):   %v\n"+
				"Manda Go, que es quien se lo pasa a Wails al arrancar.", sistema, quiere, leido)
		}
	}
}
