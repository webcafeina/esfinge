package navegador

// Lo que se puede pedir por el canal, y nada más.
//
// **Esta lista es a la fase 2 lo que `loQuePuedeCruzarElPuente` es a la ventana**,
// y por la misma razón: es una superficie exportada que crece sola si nadie la
// vigila. La diferencia es que aquí al otro lado no hay una ventana nuestra sino
// un navegador, así que la lista importa más.
//
// La regla que la gobierna, heredada de `internal/app/boveda.go`:
//
//	los secretos salen de uno en uno, solo cuando se piden, y siempre con un
//	origen que diga para qué sitio se piden.
const (
	// QueEstado dice si hay bóveda y si está abierta. Nada más: ni cuántas
	// entradas hay, que ya sería contar algo de dentro.
	QueEstado = "estado"
	// QueCuentas devuelve las cuentas que encajan con un origen, **sin secretos**.
	QueCuentas = "cuentas"
	// QueCopiarSecreto pone la contraseña de una entrada en el portapapeles.
	//
	// **Copia Esfinge, y el secreto no cruza el canal.** Es la decisión que hace
	// que en esta entrega **no salga ni un secreto hacia el navegador**, y encima
	// no cuesta nada: el borrado del portapapeles ya existe desde la 2.12.0, así
	// que lo copiado se va solo pasado el plazo de Ajustes. Copiándolo la
	// extensión se quedaría ahí para siempre, que es justo el agujero que aquella
	// versión vino a tapar.
	//
	// Cuando llegue el relleno hará falta un verbo que **sí** devuelva la
	// contraseña, porque para escribirla en un formulario hay que tenerla. Ese día
	// tendrá que justificarse solo; hoy no hace falta y no está.
	//
	// Ese día llegó con la entrega 2, y el verbo es [QueRellenar]. Esto se queda:
	// es lo que sirve cuando el sitio no tiene un formulario que se pueda rellenar
	// —una aplicación que dibuja su propio campo, un cuadro de diálogo del
	// sistema— y es lo único que hay en el panel, que no toca ninguna página.
	QueCopiarSecreto = "copiar-secreto"
	// QueRellenar devuelve el usuario y la contraseña de **una** entrada.
	//
	// **Es el primer verbo por el que sale un secreto hacia el navegador**, y eso
	// merece decirse con todas las letras en vez de aparecer como un campo más:
	// hasta aquí la propiedad del canal era «por aquí no pasa ningún secreto», y
	// desde aquí ya no lo es. No hay forma de escribir una contraseña en un
	// formulario sin tenerla, así que lo que se puede hacer no es evitarlo sino
	// acotarlo:
	//
	//   - **Las mismas reglas que todo lo demás**: testigo, origen que da el
	//     navegador, dominio registrable y bóveda abierta. Una entrada de otro
	//     sitio no sale por aquí.
	//   - **De una en una y a petición.** No hay «dame las de este dominio con sus
	//     contraseñas»: se piden las cuentas sin secretos, se elige una, y esa es
	//     la que se pide.
	//   - **Con su propio freno**, más estrecho que el de preguntar (ver
	//     [rellenosPorMinuto]). Preguntar de más enseña una lista; rellenar de más
	//     entrega contraseñas.
	//   - **Y lo que sale por aquí no hereda el borrado del portapapeles**, porque
	//     no pasa por el portapapeles. Quien lo recibe tiene que escribirlo en el
	//     campo y olvidarlo, y eso es una promesa de la extensión que Esfinge no
	//     puede comprobar. Está dicho así en `docs/seguridad.md`.
	QueRellenar = "rellenar"
	// QueRellenarCodigo devuelve el código de un solo uso de **una** entrada, para
	// escribirlo en el formulario de segundo factor.
	//
	// **Es el segundo verbo que entrega un secreto**, y lleva exactamente las mismas
	// llaves que [QueRellenar] y **el mismo freno**: un código vale treinta segundos,
	// pero junto a la contraseña es la cuenta entera. Lo que no se hace es darle una
	// puerta más ancha por durar poco.
	//
	// Devuelve también lo que le queda de vida, para que la extensión no escriba uno
	// que va a caducar antes de que alguien pulse «Verificar».
	QueRellenarCodigo = "rellenar-codigo"

	// QueBuscar busca en **toda la bóveda**, no en el sitio de la pestaña, y es el
	// único verbo de este canal que no filtra por origen (ADR 0075).
	//
	// **Rompe la regla de la cabecera de este fichero**, y eso merece decirse aquí y
	// no sólo en la ficha: hasta hoy «una entrada de otro sitio no sale por aquí»
	// era cierto sin excepciones. Lo pidió el cliente porque el panel, sin esto, es
	// un callejón sin salida en cuanto el sitio no tiene cuentas guardadas — y la
	// pantalla de ese estado lleva dibujada una lupa que no busca nada.
	//
	// Lo que cuesta, dicho en voz alta: **el freno de [preguntasPorMinuto] existe
	// para que nadie reconstruya la lista de sitios de la bóveda con un diccionario
	// de dominios**, que es lo que la ADR 0024 decidió cifrar en el disco. Con esto
	// no hace falta diccionario: se pide «a», «b», «c». Lo que queda:
	//
	//   - **Sólo el panel lo puede pedir**, y eso lo impone el trabajador de la
	//     extensión mirando `sender.url` —no el nombre del puerto, que lo elige
	//     quien lo abre—. **Aquí no se puede comprobar**: es el primer verbo de este
	//     canal cuya valla vive al otro lado, y por eso lo demás de esta lista es
	//     cinturón y no adorno.
	//   - **Freno propio** ([busquedasPorMinuto]), más estrecho que el de preguntar.
	//   - **Largo mínimo** ([MinimoDeLaBusqueda]): una consulta de una letra es un
	//     volcado con otro nombre.
	//   - **Tope de resultados** ([TopeDeResultados]).
	//   - **Sin secretos**, como [QueCuentas]: título, usuario, sitio e
	//     identificador, y nada más.
	//
	// Y **devuelve el sitio de cada entrada**, que no es un dato de adorno: es lo
	// que permite que copiar la contraseña de un resultado de otro sitio **no toque
	// ninguna comprobación de origen**. El panel vuelve a llamar con ese sitio como
	// origen y [QueCopiarSecreto] se queda exactamente como estaba. Una página no
	// puede hacer lo mismo porque el trabajador le pisa el `Origen` con la
	// dirección de su pestaña.
	QueBuscar = "buscar"

	// Los cuatro verbos de la entrega 3, **los primeros que escriben en la bóveda**
	// desde el navegador (ADR 0032). Hasta aquí el navegador solo leía.
	//
	// QueOfrecer pregunta qué ofrecer después de un envío: guardar, actualizar o
	// nada. **Recibe la contraseña que se acaba de escribir** —hace falta para saber
	// si es la misma que la guardada— y **no devuelve ningún secreto**.
	QueOfrecer = "ofrecer"
	// QueGuardarCuenta crea una cuenta **para el sitio del origen y ningún otro**.
	QueGuardarCuenta = "guardar-cuenta"
	// QueActualizarCuenta cambia la contraseña de una entrada que encaje con el
	// origen, y la anterior pasa al historial.
	QueActualizarCuenta = "actualizar-cuenta"
	// QueNuncaAqui apunta el sitio en la lista de los que no se ofrece guardar,
	// que vive dentro de la bóveda, cifrada.
	QueNuncaAqui = "nunca-aqui"
	// QueCopiarCodigo hace lo mismo con el código de un solo uso.
	//
	// **Lleva origen, como todo lo demás.** En el primer borrador no lo llevaba, y
	// era un agujero de los que se cuelan por parecer un detalle: los
	// identificadores se pueden enumerar preguntando por cuentas, así que un
	// `codigo(id)` sin origen es el segundo factor entero saliendo por ahí sin que
	// nadie diga para qué sitio.
	QueCopiarCodigo = "copiar-codigo"
	// QueEmparejar pide permiso para hablar con esta bóveda. Lo contesta una
	// persona en la ventana de Esfinge, y devuelve un testigo que la extensión
	// guarda y presenta después.
	//
	// **Se pide una vez en la vida, no una vez por conexión.** El trabajador de
	// una extensión MV3 se muere cada pocos minutos con un puerto nativo abierto,
	// así que el proceso se relanza decenas de veces por sesión: un saludo caro
	// —una derivación, un diálogo— se pagaría todo el rato.
	QueEmparejar = "emparejar"
	// QueLlaves dice qué llaves de acceso hay para un sitio (ADR 0048).
	//
	// **Sin `RPID` contesta lo que ese origen podría usar**, que es otra pregunta y
	// hace falta: para saber si Esfinge se ofrece hay que mirar antes de que el
	// sitio diga nada, y una llave guardada como `ejemplo.com` sirve en
	// `login.ejemplo.com`.
	QueLlaves = "llaves"
	// QueFirmarLlave firma una aserción. **Lo que sale es la firma, nunca la clave**,
	// igual que `copiar-codigo` saca el código y jamás la semilla.
	QueFirmarLlave = "firmar-llave"
	// QueCrearLlave crea una llave de acceso y **la guarda en la bóveda** (ADR 0048,
	// P3).
	//
	// Es el segundo verbo que escribe en la bóveda desde el navegador —el primero
	// fue guardar una contraseña (ADR 0032)— y el más consecuente de los dos: lo que
	// se guarda aquí es **lo único con lo que se puede volver a entrar en esa
	// cuenta**. Una contraseña perdida se recupera por correo; una llave de acceso
	// perdida, no.
	//
	// Devuelve la atestación, que es lo que el sitio se queda para siempre. La clave
	// privada **no sale**: se genera aquí, se guarda cifrada y nunca cruza.
	QueCrearLlave = "crear-llave"
)

// LoQueSePuedePedir es la lista, en un sitio, para que añadir algo sea una
// decisión y no un efecto de haber escrito un `case` más.
var LoQueSePuedePedir = []string{
	QueEstado, QueEmparejar, QueCuentas, QueBuscar, QueCopiarSecreto, QueCopiarCodigo,
	QueRellenar, QueRellenarCodigo,
	QueOfrecer, QueGuardarCuenta, QueActualizarCuenta, QueNuncaAqui,
	QueLlaves, QueFirmarLlave, QueCrearLlave,
}

// Lo que acota [QueBuscar], y va junto porque por separado no vale.
//
// **El mínimo no es una comodidad de la interfaz**: con una letra, buscar es
// volcar la bóveda en veintisiete peticiones. Y el tope tampoco: sin él, una sola
// consulta corta devuelve la lista de sitios entera.
const (
	MinimoDeLaBusqueda = 2
	TopeDeResultados   = 20
)

// VersionDelProtocolo la manda la extensión en cada petición.
//
// Existe desde el primer día porque la extensión y la aplicación **se actualizan
// por caminos distintos y a velocidades distintas**: una por la tienda, con días
// de revisión, y la otra empujando una etiqueta. Van a estar descompasadas casi
// siempre, así que hay que poder decir «esa versión no la entiendo» en vez de
// fallar de formas raras.
const VersionDelProtocolo = 1

// Peticion es lo que llega de la extensión.
type Peticion struct {
	Version int    `json:"version"`
	Que     string `json:"que"`
	// Origen es la dirección de la pestaña **tal como la da el navegador**, no la
	// página. Obligatoria en todo lo que toque una entrada.
	Origen string `json:"origen,omitempty"`
	ID     string `json:"id,omitempty"`
	// Testigo es lo que se le dio a esta extensión al emparejarla.
	Testigo string `json:"testigo,omitempty"`
	// Texto es lo que se busca, y sólo lo usa [QueBuscar].
	Texto string `json:"texto,omitempty"`
	// Quien es el nombre que la extensión da de sí misma, para poder enseñarlo al
	// emparejar. **No se cree**: sirve para escribir «Chrome» en un diálogo, no
	// para decidir nada.
	Quien string `json:"quien,omitempty"`

	// Lo que llega de un envío, para ofrecer, guardar o actualizar (entrega 3).
	// **Secreto es la contraseña que se acaba de escribir en la página**: Esfinge
	// no la guarda si no se pide con guardar-cuenta o actualizar-cuenta.
	Usuario string `json:"usuario,omitempty"`
	Secreto string `json:"secreto,omitempty"`
	Titulo  string `json:"titulo,omitempty"`
	Forma   string `json:"forma,omitempty"`

	// Las llaves de acceso (ADR 0048). **Nada de esto es secreto**: el `rpId` lo
	// dice el sitio, y el reto y los identificadores de credencial los acaba de
	// mandar él. El `rpId` **no decide nada**: se comprueba contra el origen.
	RPID string `json:"rpId,omitempty"`
	// Permitidas son los identificadores de `allowCredentials`, en base64url.
	Permitidas []string `json:"permitidas,omitempty"`
	// Reto es el desafío del sitio, en base64url.
	Reto string `json:"reto,omitempty"`
	// Lo que hace falta para crear una llave, y lo dice el sitio (ADR 0048, P3).
	//
	// `Usuario` y `Titulo` ya existen arriba y se reutilizan: el nombre de la cuenta
	// y cómo se llama el sitio. Lo que falta es lo suyo.
	//
	// IDUsuario es el `user.id` del sitio, en base64url: **bytes opacos que hay que
	// devolver tal cual** al firmar, y que el sitio usa para saber de quién es la
	// llave. No es el correo.
	IDUsuario string `json:"idUsuario,omitempty"`
	// Excluidas son los identificadores de `excludeCredentials`: llaves que el sitio
	// **ya tiene** para esa cuenta. Si una es nuestra hay que negarse, que es lo que
	// pide la especificación para no crear dos veces la misma.
	Excluidas []string `json:"excluidas,omitempty"`
	// Algoritmos son los `pubKeyCredParams` que el sitio acepta, en su orden de
	// preferencia. Esfinge solo sabe de `-7`: si no está, **se cede** en vez de
	// crear una llave con un algoritmo que luego no se puede firmar.
	Algoritmos []int `json:"algoritmos,omitempty"`
}

// LlaveParaElBanner es una llave de acceso **tal como se enseña**: sin nada de
// dentro. Ni el identificador de credencial ni el de usuario, que no hacen falta
// para elegir.
type LlaveParaElBanner struct {
	// ID es el de la entrada en la bóveda, no el de la credencial.
	ID string `json:"id"`
	// Nombre es la cuenta a la que corresponde, que es lo que se lee.
	Nombre string `json:"nombre"`
}

// Afirmacion es lo que sale de firmar, y **lo único que sale**. Todo en base64url,
// y son los bytes exactos que se han hasheado: el sitio los compara byte a byte.
type Afirmacion struct {
	IDCredencial         string `json:"idCredencial"`
	IDUsuario            string `json:"idUsuario,omitempty"`
	DatosDelCliente      string `json:"datosDelCliente"`
	DatosDelAutenticador string `json:"datosDelAutenticador"`
	Firma                string `json:"firma"`
}

// LlaveNueva es lo que el sitio pide al crear una llave de acceso (ADR 0048, P3).
//
// Va en su propio tipo y no en seis argumentos porque **todo esto lo dice el sitio**
// y ninguno decide nada por sí solo: el `rpId` se comprueba aparte contra el origen
// que puso el navegador, y lo de aquí se guarda o se rechaza en bloque.
type LlaveNueva struct {
	// Usuario es el `user.name` del sitio: el correo o el nombre de la cuenta.
	Usuario string
	// IDUsuario es el `user.id`, en base64url. **Bytes opacos**: hay que devolverlos
	// tal cual al firmar y no significan nada aquí.
	IDUsuario string
	// Titulo es cómo se llama el sitio (`rp.name`), para que la entrada tenga nombre.
	Titulo string
	// Reto es el desafío, en base64url.
	Reto string
	// Excluidas son las llaves que el sitio dice tener ya para esa cuenta.
	Excluidas []string
	// Algoritmos son los que el sitio acepta. Sin `-7` no se crea nada.
	Algoritmos []int
}

// Atestacion es lo que sale de crear una llave, y **lo que el sitio se queda para
// siempre** (ADR 0048, P3).
//
// No lleva firma: con `fmt: "none"` no hay nada que firmar, y la clave pública viaja
// **dentro** del objeto de atestación, en su `authData`. Por eso aquí no hay un
// campo para ella: sacarla aparte sería tener el mismo dato en dos sitios, que es lo
// que este proyecto ya ha pagado varias veces.
type Atestacion struct {
	IDCredencial string `json:"idCredencial"`
	// DatosDelCliente son los bytes exactos que se hashearon, en base64url.
	DatosDelCliente string `json:"datosDelCliente"`
	// Objeto es el `attestationObject` en CBOR, en base64url.
	Objeto string `json:"objeto"`
	// DatosDelAutenticador y Publica son **el mismo dato que ya va dentro de
	// `Objeto`**, y se mandan aparte a propósito.
	//
	// Los sitios modernos llaman a `getAuthenticatorData()`, `getPublicKey()` y
	// `getPublicKeyAlgorithm()` sobre la respuesta, y sacarlos del objeto exigiría
	// **descodificar CBOR en el mundo principal** — dentro de la página de otro, sobre
	// bytes que hemos escrito nosotros pero con un descodificador que no existe en este
	// proyecto y que no se va a escribir. Duplicar una clave pública es más barato y
	// más seguro que eso, y ninguno de los dos es secreto.
	DatosDelAutenticador string `json:"datosDelAutenticador"`
	// Publica es la clave pública en SPKI, que es lo que `getPublicKey()` devuelve.
	Publica string `json:"publica"`
}

// Envio es lo que se sabe de un formulario que se acaba de enviar.
type Envio struct {
	Usuario string
	Secreto string
	Titulo  string
	Forma   string
}

// Las formas de un formulario, que decide la extensión. **Si no está claro, la
// extensión no manda nada**: aquí solo llegan estas tres.
const (
	FormaEntrar   = "entrar"
	FormaRegistro = "registro"
	FormaCambio   = "cambio"
)

// Oferta es lo que la tarjeta de la página tiene que ofrecer. **Sin secretos.**
type Oferta struct {
	// Accion es guardar, actualizar o nada.
	Accion string `json:"accion"`
	// Sitio es el anfitrión para el que se guardaría, para enseñarlo en la tarjeta.
	Sitio string `json:"sitio"`
	// Titulo es el que se sugiere para una cuenta nueva.
	Titulo string `json:"titulo,omitempty"`
	// Cuentas son las candidatas a actualizar. Con más de una, se elige en la tarjeta.
	Cuentas []Cuenta `json:"cuentas,omitempty"`
}

// Las acciones de una oferta.
const (
	OfertaGuardar    = "guardar"
	OfertaActualizar = "actualizar"
	OfertaNada       = "nada"
)

// Cuenta es lo que sale hacia el navegador cuando se pregunta qué hay para un
// sitio. **Sin secretos**: ni contraseña, ni semilla, ni notas.
type Cuenta struct {
	ID      string `json:"id"`
	Titulo  string `json:"titulo"`
	Usuario string `json:"usuario"`
	// TieneCodigo dice si la entrada guarda semilla de un solo uso. **La semilla
	// no viaja**, solo el hecho de que existe.
	//
	// Hasta la 2.18.1 no estaba, y el panel enseñaba el botón «Código» en todas
	// las cuentas: en las que no tenían segundo factor, pulsarlo contestaba un
	// error. Lo que se revela a cambio es poco y ya lo sabe quien ve la ventana
	// —que esa cuenta tiene segundo factor—, y hace falta de todas formas para
	// rellenar el código solo, que es lo siguiente.
	TieneCodigo bool `json:"tieneCodigo,omitempty"`
	// Sitio es el primero de los de la entrada, y **sólo lo rellena [QueBuscar]**.
	//
	// No es informativo: es lo que el panel manda como `Origen` al copiar, para que
	// la comprobación de siempre pase por construcción y no haya que relajarla.
	// En [QueCuentas] va vacío a propósito — allí el sitio ya lo sabe quien pregunta,
	// porque es el suyo, y decirlo sería repetir el dato que se usó para filtrar.
	Sitio string `json:"sitio,omitempty"`
}

// Estado es lo poco que se puede saber sin haber abierto nada.
type Estado struct {
	Existe  bool `json:"existe"`
	Abierta bool `json:"abierta"`
}

// Copiado es lo que se sabe después de copiar algo. **No lleva lo copiado.**
type Copiado struct {
	// Portapapeles son los segundos que tardará Esfinge en borrarlo, o cero si el
	// borrado está apagado en Ajustes.
	Portapapeles int `json:"portapapeles"`
	// Quedan son los segundos de vida que le quedan al código de un solo uso.
	// Solo lo lleva `copiar-codigo`, y sirve para no copiar uno que va a caducar
	// antes de que dé tiempo a pegarlo.
	Quedan int `json:"quedan,omitempty"`
}

// Relleno es lo único de este protocolo que lleva un secreto dentro.
//
// **Va en su propio tipo y no como dos campos sueltos de [Respuesta]**, para que
// buscar quién toca una contraseña en este paquete sea buscar un nombre. Y por
// eso mismo no tiene `String()`: un tipo con secretos dentro que sabe imprimirse
// acaba en un registro cualquier tarde.
type Relleno struct {
	Usuario string `json:"usuario"`
	Secreto string `json:"secreto"`
}

// CodigoParaRellenar es el código de un solo uso que sale para escribirlo en un
// formulario. Como [Relleno], lleva un secreto y va en su propio tipo.
type CodigoParaRellenar struct {
	Codigo string `json:"codigo"`
	// Quedan son los segundos de vida que le quedan al código.
	Quedan int `json:"quedan"`
}

// Respuesta es lo que vuelve. Siempre lleva `ok`, y cuando es falso lleva un
// motivo que se puede enseñar tal cual: los errores de este proyecto están
// escritos para leerse.
type Respuesta struct {
	OK    bool   `json:"ok"`
	Error string `json:"error,omitempty"`
	// Motivo es una etiqueta estable para que la extensión pueda decidir sin
	// mirar el texto. Los textos cambian; esto no.
	Motivo string `json:"motivo,omitempty"`

	Estado   *Estado             `json:"estado,omitempty"`
	Cuentas  []Cuenta            `json:"cuentas,omitempty"`
	Copiado  *Copiado            `json:"copiado,omitempty"`
	Relleno  *Relleno            `json:"relleno,omitempty"`
	Oferta   *Oferta             `json:"oferta,omitempty"`
	Guardada *Cuenta             `json:"guardada,omitempty"`
	Codigo   *CodigoParaRellenar `json:"codigo,omitempty"`
	// Las llaves de acceso (ADR 0048).
	Llaves     []LlaveParaElBanner `json:"llaves,omitempty"`
	Afirmacion *Afirmacion         `json:"afirmacion,omitempty"`
	Atestacion *Atestacion         `json:"atestacion,omitempty"`
	// PuedeCrear dice si Esfinge está en disposición de crear una llave de acceso, y
	// **vuelve con `Dominios`, en la misma pregunta**. Es otra cosa que `Llaves`
	// vacía: ahí no se distingue «en este sitio no hay ninguna» de «están apagadas en
	// Ajustes», y el banner de crear necesita saberlo para no ofrecer lo que luego va
	// a ceder.
	PuedeCrear bool `json:"puedeCrear,omitempty"`
	// Dominios son los dominios registrables con llave, y **vuelven solo al
	// preguntar por las llaves sin decir de qué sitio**. El navegador se los queda
	// para saber, con la bóveda cerrada, si aquí merece la pena ofrecer abrirla.
	Dominios []string `json:"dominios,omitempty"`
	// Testigo solo vuelve al emparejar, y una sola vez.
	Testigo string `json:"testigo,omitempty"`
}

// Los motivos, que son los que la extensión mira para saber qué enseñar.
const (
	MotivoCerrada        = "cerrada"       // hay bóveda, pero está cerrada
	MotivoSinBoveda      = "sin-boveda"    // no hay ninguna
	MotivoSinEmparejar   = "sin-emparejar" // hace falta permitirlo en la ventana
	MotivoOrigenInvalido = "origen"        // no se rellena ahí, y por qué
	MotivoNoEncaja       = "no-encaja"     // esa entrada no es de ese sitio
	MotivoDemasiado      = "demasiado"     // demasiadas preguntas seguidas
	MotivoNoEntiendo     = "no-entiendo"   // versión o petición desconocida
)

func mal(motivo, texto string) Respuesta {
	return Respuesta{OK: false, Motivo: motivo, Error: texto}
}
