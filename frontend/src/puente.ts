// El puente entre la interfaz y Go.
//
// En la aplicación empaquetada, Wails cuelga los métodos de Go en window.go y la
// llamada no sale del proceso. Durante el desarrollo eso no existe —haría falta
// un entorno gráfico y webkit, que en la máquina donde se escribe esto no hay—,
// así que las mismas llamadas se hacen por HTTP contra el servidor que levanta
// «make dev».
//
// La interfaz no distingue entre los dos casos: llama a estas funciones y ya.
// Eso es lo que permite probar la interfaz entera de verdad, con un navegador,
// sin compilar la aplicación.

/**
 * Lo que la ventana necesita saber de sí misma **antes de pintar nada**.
 *
 * Va en una sola respuesta y no en tres llamadas: cada pregunta de más es una
 * espera de más antes del primer pintado. Quien la resuelve y la guarda es
 * `plataforma.ts`; aquí solo viaja.
 */
/** Quién dibuja la barra de título, y con qué medidas. Ver `app.MarcoDe` en Go. */
export type Marco = {
  /** La dibuja Esfinge, no el sistema. */
  propia: boolean;
  /** Lo que mide esa barra de alto. */
  alto: number;
  /** Lo que mide cada botón de ventana de ancho. */
  anchoBoton: number;
};

export type Plataforma = {
  /** «darwin», «windows» o «linux»: lo que devuelve Go. */
  sistema: string;
  /**
   * Solo en Linux: «gnome», «kde» u «otro», que se ve como GNOME a propósito.
   * **Vacío en macOS y en Windows**, donde el sistema ya dice cómo se organiza
   * una ventana suya.
   */
  escritorio: string;
  /** Si el sistema ha puesto una ventana translúcida detrás. */
  vidrio: boolean;
  /** Quién dibuja la barra de título de esta ventana. */
  marco: Marco;

  /** Si esta ventana lleva barra de menús. Lo decide Go: ver `app.MenuDelSistema`. */
  menuDelSistema: boolean;
};

export type Resultado = {
  texto: string;
  aviso: string;
};

export type ResultadoFichero = {
  origen: string;
  destino: string;
  error: string;
};

export type Fuerza = {
  nivel: number;
  bits: number;
  etiqueta: string;
  sugerencia: string;
};

export type Alfabeto = {
  nombre: string;
  etiqueta: string;
  seguroURL: boolean;
  aviso: string;
};

export type Entrada = {
  accion: "cifrar" | "descifrar";
  nombre: string;
  destino: string;
  cuando: string;
};

export type Progreso = {
  hechos: number;
  total: number;
  actual: string;
};

export type Medida = {
  bytes: number;
  caracteres: number;
  bits: number;
};

/** Lo que se sabe de una versión más nueva que la instalada. */
export type Novedad = {
  hay: boolean;
  version: string;
  pagina: string;
  /** El fichero que le toca a este sistema. Vacío si no hay ninguno. */
  fichero: string;
  bytes: number;
  /**
   * De qué gestor de paquetes viene esta copia: `deb`, `rpm`, `pacman`, `appimage`, o vacío si
   * se puso a mano.
   *
   * Sirve para una sola cosa, y es una frase: con `pacman` **no hay fichero que ofrecer** —el
   * `.deb` publicado no se instala con `pacman -U`—, y sin este dato la banda no distinguiría
   * «no hay nada para tu sistema», que parece un fallo nuestro, de «lo actualiza tu gestor»,
   * que es la verdad.
   */
  gestor: string;
  /**
   * «sola» si se reemplaza y reinicia; «instalador» si hace falta el del sistema;
   * **«a mano» si no lo instala nadie**, que es el caso de la AppImage: lo que se baja es
   * la aplicación entera, así que lo único que se puede hacer es enseñar dónde ha quedado.
   */
  comoSeInstala: "sola" | "instalador" | "a mano" | "";
  /** Al instalar saldrá el diálogo de la contraseña del sistema (Linux, ADR 0062). */
  pideAutorizacion: boolean;
  /** Lo pone al día su gestor —pacman, Chocolatey, winget— y aquí no se ofrece nada (ADR 0063). */
  loActualizaSuGestor: boolean;
};

/** Cómo va la descarga de la actualización. */
export type Avance = {
  bytes: number;
  total: number;
  hecho: boolean;
};

/**
 * Lo que hay que enseñar cuando el sistema manda ficheros.
 *
 * Un .esf puede llevar un fichero cifrado o el contenedor de una línea que sale
 * de cifrar un texto. Lo decide Go mirando dentro, no la extensión.
 */
export type Apertura = {
  modo: "texto" | "ficheros" | "";
  texto: string;
  rutas: string[] | null;
};

/** Lo que pide el menú del sistema. Los valores los fija Go, en ordenes.go. */
export type Orden = {
  que: string;
  /** Solo lo lleva «editar:pegar»: el portapapeles lo lee Go. */
  texto: string;
};

export type Preferencias = {
  buscarActualizaciones: boolean;
  ultimaComprobacion: string;
  /** Las últimas carpetas de cada diálogo. Las lleva Go; la interfaz no las toca. */
  carpetaAbrir: string;
  carpetaGuardar: string;
  /**
   * Los dos relojes de la bóveda. **«Nunca» es NUNCA, no cero.**
   *
   * El cero significa «no lo he dicho, deja lo que había», porque es lo que
   * llega cuando alguien guarda un objeto a medias. Lo explica entero
   * internal/app/preferencias.go.
   */
  minutosParaBloquear: number;
  segundosDePortapapeles: number;
  /**
   * Con qué aspecto se pinta la ventana: `"sistema"`, `"claro"` u `"oscuro"`.
   *
   * **La cadena vacía es «no lo he dicho»**, igual que el cero de los dos relojes de
   * aquí arriba y por el mismo motivo. Lo que vale lo decide Go (`TemasQueHay`): lo
   * que no entienda conserva lo que hubiera.
   */
  tema: string;
  /**
   * Trae el icono de cada sitio de la bóveda, pidiéndoselo al propio sitio.
   * **Es la segunda salida a la red del programa.**
   */
  descargarIconos: boolean;
  /** Si ya se dijo lo que eso hace. El aviso se da una vez. */
  iconosAvisados: boolean;
  /**
   * Abre el canal por el que la extensión del navegador consulta la bóveda.
   * **Viene apagado**: esto no sale a la red, abre una puerta a esta máquina.
   */
  puenteDelNavegador: boolean;
  /** El canal con los agentes de IA (ADR 0054). **Apagado de fábrica.** */
  canalDeAgentes: boolean;
  /**
   * Deja que la extensión use tus llaves de acceso en las páginas (ADR 0048).
   * **Viene encendida**, y es el freno de emergencia de esa fase: apagada, el
   * navegador pregunta como si Esfinge no estuviera.
   */
  llavesDeAccesoEnElNavegador: boolean;
  /**
   * La cuenta de Esfinge del servidor de esta casa, si hay uno (ADR 0057).
   *
   * Vacío, **la ventana no menciona nada**: un selector para un servidor que no
   * existe es ruido sobre algo que no se puede arreglar. Con él puesto, dentro de una
   * bóveda de proyecto sale el interruptor que le da acceso de solo ver.
   */
  correoDelServidor: string;
  /**
   * La huella de ese servidor **que ya se comparó por otro camino** (ADR 0058).
   *
   * Vacía quiere decir que nadie la ha mirado, y entonces el interruptor de cada
   * proyecto **no sale**: dar un acceso sella la clave de la bóveda hacia unas llaves
   * públicas, y esto es lo único que prueba que son del servidor y no unas que el
   * servidor de cuentas se haya inventado.
   *
   * **La ventana no la manda** —la pone `confirmarHuellaDelServidor`—, y Go la borra
   * sola en cuanto el correo cambia: lo confirmado es de un servidor concreto.
   */
  huellaDelServidor: string;
};

/** Lo que se manda para apagar uno de los dos relojes de la bóveda. */
export const NUNCA = -1;

/** Las siete clases de cosa que caben en la bóveda. Los nombres los fija Go. */
export type TipoEntrada = "credencial" | "nota" | "tarjeta" | "identidad" | "personal" | "llave" | "wifi";

/** Una contraseña que se sustituyó, con la fecha en que dejó de valer. */
export type Antigua = {
  secreto: string;
  hasta: string;
};

/**
 * Una entrada de la bóveda.
 *
 * **Llega de dos formas y hay que saber cuál se tiene.** La lista viaja sin
 * contraseñas —`buscarEnBoveda`— y la entrada entera solo cuando se pide una
 * concreta —`verDeBoveda`—. Es la regla del puente: los secretos salen de uno en
 * uno. Por eso todo lo sensible es opcional aquí.
 */
export type EntradaBoveda = {
  id: string;
  tipo: TipoEntrada;
  titulo: string;
  notas?: string;
  etiquetas?: string[];
  carpeta?: string;
  creada: string;
  cambiada: string;
  papelera?: boolean;
  borradaEn?: string;

  usuario?: string;
  secreto?: string;
  sitios?: string[];
  totp?: string;
  historial?: Antigua[];

  titular?: string;
  numero?: string;
  caduca?: string;
  verificacion?: string;

  nombreCompleto?: string;
  documento?: string;
  numeroDocumento?: string;
  correo?: string;
  telefono?: string;
  nacimiento?: string;
  destinatario?: string;
  calle?: string;
  edificio?: string;
  piso?: string;
  puerta?: string;
  codigoPostal?: string;
  ciudad?: string;
  provincia?: string;
  pais?: string;
  /** La llave de acceso (ADR 0048). `clavePrivada` **no cruza nunca**: se vacía antes de salir. */
  rpId?: string;
  idCredencial?: string;
  idUsuario?: string;
  nombreVisible?: string;
  algoritmo?: number;
  /**
   * Cuándo el sitio dijo por primera vez que tiene esta llave, o vacío.
   *
   * Es lo que distingue una llave **huérfana** —creada aquí y que el sitio nunca
   * registró— de una que sirve, y por eso se enseña en la ficha.
   */
  confirmada?: string;
  /**
   * La última vez que se firmó con esta llave, o vacío si nunca.
   *
   * **La otra señal, y dice menos que `confirmada`**: que alguien la eligiera no prueba
   * que el sitio la tenga registrada. Hace falta porque la fuerte casi nunca llega — en
   * el «entrar con llave de acceso» de GitHub el sitio no nombra ninguna.
   */
  usada?: string;
  /** El nombre que emite la red, que no es el título: el título es cómo la llamas tú. */
  ssid?: string;
  /** `wpa`, `wep` o `abierta`. */
  seguridad?: string;
  /** Si la red no anuncia su nombre; el código lo necesita para que el móvil la busque. */
  oculta?: boolean;
};

/**
 * El código de un solo uso de una entrada, ya calculado.
 *
 * **Lo que cruza el puente son las seis cifras, no la semilla**: el código
 * caduca en treinta segundos y la semilla es el segundo factor entero.
 */
export type CodigoDeUnSoloUso = {
  codigo: string;
  /** Segundos que le quedan de vida. */
  quedan: number;
  /** Cuánto dura entero, para poder dibujar qué fracción queda. */
  periodo: number;
};

/** Un navegador al que se le ha dado permiso para hablar con la bóveda. */
export type NavegadorPermitido = {
  /** Cómo se llamó a sí mismo. **No se cree**: sirve para poder enseñarlo. */
  quien: string;
  /** Cuándo se le dio el permiso. Es lo que lo identifica al retirarlo: el
   *  testigo no cruza el puente. */
  desde: string;
};

/** Cómo está el canal por el que la extensión del navegador consulta la bóveda. */
export type EstadoDelNavegador = {
  encendido: boolean;
  /** Si de verdad hay un socket abierto: el ajuste puede estar puesto y el canal
   *  no haber podido arrancar, y eso hay que poder verlo. */
  escuchando: boolean;
  donde: string;
  error?: string;
  /** El navegador que está esperando permiso, si hay alguno. */
  pide?: string;
  /**
   * Los navegadores a los que se ha dejado el manifiesto que declara el puente.
   *
   * **Se enseña**, y es lo que convierte «no funciona» en «ya veo por qué»: sin
   * esto, un navegador al que no se avisó se ve exactamente igual que uno avisado.
   */
  avisados: string[];
  permitidos: NavegadorPermitido[];
};

/** Una cosa que se le dio a un agente, o que se le negó (ADR 0054). **Sin secretos.** */
export type ApunteDelAgente = {
  id: string;
  cuando: string;
  quien: string;
  que: string;
  sobre?: string;
  titulo?: string;
  resultado: string;
  como?: string;
};

/** Cómo está el canal con los agentes de IA (ADR 0054). */
export type EstadoDelAgente = {
  encendido: boolean;
  escuchando: boolean;
  donde: string;
  error?: string;
  /** Quién está esperando permiso, vacío si no hay nadie. */
  pide?: string;
  /** Los que tienen permiso. **Sin el testigo**: no cruza el puente. */
  /**
   * El permiso de este equipo. **Tiene una fila**, no una por programa.
   *
   * El testigo que guarda el cliente MCP vive en un fichero por usuario, así que lo crea
   * el primero que llega y lo reutilizan todos: no es un permiso por agente aunque la
   * pantalla lo enseñara así hasta el 2026-10-20. `clientes` es quién ha hablado de
   * verdad, que es lo que Esfinge sí sabe —el nombre viaja en cada petición—.
   */
  permitidos: {
    quien: string;
    desde: string;
    clientes?: { quien: string; ultima: string }[];
  }[];
  /** El bloque para los clientes que se configuran con un fichero. **Lo tosco.** */
  configuracion: string;
  /** Y la orden de una línea para Claude Code, que no usa fichero. */
  orden: string;
  /**
   * El mismo bloque **con otra clave**, para VS Code.
   *
   * No es lo mismo con otro nombre: VS Code lee `servers` y Claude y Cursor leen
   * `mcpServers`. Darle el de Claude **no da error, no carga nada**.
   */
  vscode: string;
  /** Dónde está el servidor MCP, suelta, para quien tenga que escribirla a mano. */
  ruta: string;
  /**
   * Lo que hay que contar cuando esa ruta **no** se ha podido dejar en un sitio estable.
   *
   * Pasa corriendo desde una AppImage: el binario vive en un montaje de /tmp que cambia en
   * cada arranque, así que Esfinge deja una copia en ~/.local/bin y da ésa. Si no ha
   * podido, lo que se pegue en el otro programa deja de valer al cerrar Esfinge y el fallo
   * de allí no se parece a la causa.
   */
  rutaProblema?: string;
  /** Está puesto el permiso que no caduca, y a quién se le dio. */
  siempre: boolean;
  siempreQuien?: string;
  /**
   * Lo que un agente está pidiendo y hay que contestar, ausente si no hay nada.
   *
   * **Lleva el título de la entrada**, y tiene que llevarlo: «un agente quiere una
   * contraseña» no es una pregunta que se pueda contestar.
   */
  quiere?: {
    quien: string;
    que: string;
    id: string;
    titulo: string;
    cuando: string;
    /**
     * En qué bóveda está pasando (ADR 0055).
     *
     * Desde que un agente puede nombrar la bóveda, la acción puede estar ocurriendo en
     * una que no estás mirando: **aprobar sin saber dónde es aprobar a ciegas**, porque
     * «la contraseña de GitHub» no es la misma pregunta en la tuya que en la de un
     * cliente.
     */
    boveda: string;
    /** A dónde se la lleva, cuando lo que se pide es mover (ADR 0056). */
    destino?: string;
    /**
     * Identifica **esta** petición, y se devuelve al aprobarla para que Go sepa qué se
     * estaba mirando. Ver `aprobarLoQuePideElAgente`.
     */
    ref: string;
    /**
     * Si **este verbo** puede ir por la válvula de cinco minutos y por el permiso que
     * no caduca. Lo dice Go (`PasaPorLaValvula`), y los dos botones anchos de la
     * tarjeta cuelgan de aquí.
     *
     * **No se deduce del verbo en esta pantalla**, y por eso viaja: había un
     * `que !== "codigo"` escrito a mano y el día que `mover` entró en el grupo de los
     * que no pasan se quedó corto. La tarjeta ofrecía dos botones que no hacían lo que
     * decían, y el cliente aprobó con uno de ellos: no se movió nada y se encendió el
     * permiso permanente de otros verbos.
     */
    porValvula: boolean;
  };
  /** Cómo va el «todo lo de este agente durante un rato», si está abierta. */
  valvula: { abierta: boolean; quedan: number; usadas: number; tope: number; ultimos?: string[] };
  /**
   * Lo último que se le ha dado a un agente.
   *
   * **Viene aquí dentro y no por su propia llamada**: el registro vive en la bóveda, así
   * que pedirlo aparte falla con la bóveda cerrada y deja un 400 en la consola de una
   * pantalla que por lo demás funciona.
   */
  dado?: ApunteDelAgente[];
};


/** Lo que hace falta saber para decidir qué pantalla de la bóveda se enseña. */
/** Cómo va la sincronización con la cuenta (ADR 0038). */
export type EstadoSincro = {
  estado:
    | "apagada"
    | "sincronizando"
    | "al-dia"
    | "sin-conexion"
    | "sin-red"
    | "hay-que-entrar"
    | "muchos-borrados"
    /** Te han quitado el acceso a esa bóveda ajena, o solo puedes verla (ADR 0052). */
    | "sin-acceso"
    | "error";
  /** Cuándo salió bien la última pasada, en RFC3339. */
  ultima?: string;
  /** Lo que hay que enseñar si algo no va bien, tal cual. */
  mensaje?: string;
};

/** Si este equipo trabaja en local o con cuenta (ADR 0035). */
export type EstadoCuenta = {
  /** Vacío: todavía no se ha elegido, y toca la bienvenida. */
  modo: "" | "local" | "cuenta";
  correo?: string;
  equipo?: string;
  servidor: string;
  sincro: EstadoSincro;
  /** Una entrada a medias espera el código del correo (al abrir con la contraseña nueva). */
  codigoPendiente?: boolean;
};

/** Un equipo con sesión en la cuenta. */
/** Lo que se enseña de una identidad: su huella, y nada más. */
export type IdentidadParaCompartir = { huella: string; suite: string };

/**
 * Lo que la ventana necesita del desbloqueo del sistema (fase C).
 *
 * `nombre` es cómo lo llama cada sistema —«Touch ID», «Windows Hello»— y viene
 * vacío donde no hay ninguno: entonces **no se ofrece nada**, en vez de enseñar
 * un botón que no puede funcionar.
 */
export type EstadoDesbloqueo = {
  hay: boolean;
  nombre: string;
  puesto: boolean;
  /**
   * Si hay que ofrecérselo: este equipo puede, **esta bóveda** no lo lleva puesto,
   * y a esta bóveda no se le ha ofrecido todavía. **Lo decide Go**, que es el que
   * sabe de qué bóveda se trata; la pantalla solo obedece.
   */
  sugerir: boolean;
  /**
   * Esta versión todavía no tiene el permiso del llavero, así que la primera
   * huella traerá un diálogo del sistema pidiendo la contraseña del equipo. Pasa
   * **una vez por actualización**: sin firmar, cada versión es un binario nuevo.
   */
  trasActualizar: boolean;
};

/**
 * Una copia mandada a quien todavía no tenía cuenta, esperando (ADR 0043, B3).
 * **No lleva el secreto**: dice a quién, cuándo y con qué llaves se intentó.
 */
export type EnvioEsperando = {
  id: string;
  entrada: string;
  correo: string;
  huella: string;
  creado: string;
};

/** Un envío esperando en el buzón, ya abierto y comprobado. */
export type EnvioRecibido = {
  id: string;
  huella: string;
  titulo: string;
  usuario: string;
  tipo: string;
  momento: number;
  /**
   * Esto **no es la copia de una entrada sino el acceso a una bóveda de proyecto**
   * (ADR 0052). Cambia lo que se puede hacer con ello: no se guarda una entrada, se
   * mete una bóveda en tu lista y se baja. `titulo` es entonces el nombre del
   * proyecto, y `permiso`, lo que te dejan hacer dentro.
   */
  acceso?: boolean;
  permiso?: string;
  /**
   * La dirección que escribe quien manda el acceso, **sin comprobar**. Va aparte de
   * `huella` porque la huella prueba y esto no: la pantalla lo dice con esas palabras.
   */
  diceSer?: string;
  /** Por qué no se puede abrir, si es el caso. Se enseña en vez de esconderlo. */
  error?: string;
};

export type EquipoDeCuenta = {
  id: string;
  nombre: string;
  /** Cuándo se usó por última vez, en RFC3339. */
  visto: string;
  actual: boolean;
};

/** En qué punto se ha quedado entrar en una cuenta. */
export type ResultadoEntrada = {
  necesitaCodigo: boolean;
  hayOtraBoveda: boolean;
  listo: boolean;
  /** Dónde ha quedado la bóveda que había en este equipo, si se apartó. */
  apartada?: string;
};

/** Una bóveda de otra persona a la que tengo acceso (ADR 0052). */
export type CompartidaEnLaLista = {
  dueno: string;
  ref: string;
  nombre: string;
  /** "ver" o "editar". **Informativo**: el que manda es el del servidor. */
  permiso: string;
  huella: string;
  usado: string;
  /** Si el fichero ya está aquí. Si no, la lista ofrece traerlo. */
  enEsteEquipo: boolean;
  /**
   * Cuándo el dueño quitó el acceso (ADR 0053). Con fecha, esta fila ya **no es una
   * bóveda**: es el aviso de una que se fue, el fichero ya no está en este equipo y lo
   * único que se puede hacer con ella es quitarla de la lista.
   */
  retirada: string;
};

/** Una persona con acceso a la bóveda abierta. */
export type QuienTieneAcceso = {
  titular: string;
  correo: string;
  permiso: string;
  desde: string;
  /**
   * Si el servidor también le deja entrar. **Son dos listas y no pueden ser una**:
   * el servidor no sabe correos y la pantalla no puede depender de él para nombres.
   */
  enElServidor: boolean;
};

export type EstadoBoveda = {
  existe: boolean;
  abierta: boolean;
  ruta: string;
  cuantas: number;
  soloLectura: boolean;
  minutosParaBloquear: number;
  /** Cuántas entradas hay en la papelera, para saber si enseñar el botón. */
  enLaPapelera: number;
  /** Las llaves de acceso vivas (ADR 0048). */
  llaves: number;
  /**
   * La bóveda de proyecto abierta, o vacío si es la personal (ADR 0050).
   *
   * Es lo que la barra de herramientas necesita para decir **en qué bóveda se está
   * trabajando**: con varias, «Bóveda» a secas deja de identificar nada.
   */
  proyecto: string;
  /**
   * Y cómo se llama, para la barra de herramientas. Viaja aquí y no se pide
   * aparte: con la referencia sola habría que pedir la lista para traducirla, y
   * pedirla con la bóveda cerrada es un error seguro.
   */
  nombreDelProyecto: string;
};

/** Una bóveda de proyecto, como la ve la ventana (ADR 0050). */
export type Proyecto = {
  /** Hex de 8 bytes. Es también el nombre de su fichero, que no lleva el nombre. */
  ref: string;
  nombre: string;
  creado: string;
  /** La última vez que se abrió. Por aquí se ordena la lista. */
  usado: string;
  archivado: boolean;
  /**
   * Si su fichero está en este equipo. Falso es **dormido**, no roto: el proyecto
   * existe y está en el servidor, y este equipo todavía no lo ha bajado.
   */
  enEsteEquipo: boolean;
  /** El que está abierto ahora mismo. */
  activo: boolean;
};

/** Lo que se cuenta después de traer un CSV de otro gestor. */
export type ResumenImportacion = {
  metidas: number;
  /** Ya estaban **exactamente igual**, así que no se han vuelto a meter. */
  repetidas: number;
  /** Ya estaban **con otra contraseña**: ésas sí entran, marcadas. */
  conflictos: number;
  /** Las filas que traía el fichero, sin la cabecera. Es lo que contesta «¿están todas?». */
  filas: number;
  /** Las filas que no llevaban nada que guardar. */
  vacias: number;
  deDonde: string;
  /** El CSV del que se importó, para poder ofrecer borrarlo. */
  fichero: string;
};

type MetodosGo = Record<string, (...args: unknown[]) => Promise<unknown>>;

declare global {
  interface Window {
    go?: { app?: { App?: MetodosGo } };
    runtime?: {
      EventsOn: (evento: string, cb: (...datos: unknown[]) => void) => void;
      WindowMinimise?: () => void;
      WindowToggleMaximise?: () => void;
      WindowIsMaximised?: () => Promise<boolean>;
      Quit?: () => void;
    };
    /** El runtime de Wails, que es quien decide el arrastre y el redimensionado. */
    wails?: { flags: { borderThickness: number } };
  }
}

/**
 * Lo que se le pide a la ventana desde su propia barra de título (ADR 0066).
 *
 * **No pasa por Go ni por la lista blanca del puente**: las cuatro las exporta
 * ya el runtime de Wails, así que dibujar nuestra barra no abre ninguna puerta
 * nueva entre la interfaz y la aplicación.
 *
 * En el navegador de desarrollo no existe ese runtime, así que no hacen nada:
 * ahí la barra se puede ver y retratar, pero no mueve ninguna ventana. Lo que sí
 * se puede probar es que cada botón llama a lo suyo, poniendo un runtime de
 * mentira antes de cargar la página.
 */
export const ventana = {
  minimizar: () => window.runtime?.WindowMinimise?.(),
  alternarMaximizada: () => window.runtime?.WindowToggleMaximise?.(),
  estaMaximizada: async () => (await window.runtime?.WindowIsMaximised?.()) ?? false,
  cerrar: () => window.runtime?.Quit?.(),

  /**
   * Pone la banda de agarre al ancho del margen de la sombra.
   *
   * Con marco propio (ADR 0073) el `body` lleva un margen transparente para que la sombra no se
   * recorte, así que **el canto de la ventana no es el canto que se ve**: ese margen queda más
   * allá. Y Wails decide el redimensionado midiendo desde el borde del viewport con
   * `borderThickness`, que **de serie son 6 px** —leído en su
   * `internal/frontend/runtime/runtime_prod_desktop.js`—, o sea que la banda caería entera en el
   * aire y a 16 px del borde visible: la ventana no se podría agarrar por donde se ve.
   *
   * El ancho **se lee del margen de verdad**, no se repite aquí: son dos números que tienen que
   * concordar y esa familia ya ha costado ocho veces. Los cuatro de más son para poder agarrar
   * también justo por dentro del canto, que es lo que hace GTK con la suya.
   *
   * Maximizada el margen es cero, así que vuelve sola a los 6 de siempre y no se come una franja
   * del contenido pegada al borde de la pantalla.
   */
  ajustarBandaDeRedimensionado: () => {
    const flags = window.wails?.flags;
    if (!flags) return;
    const margen = parseFloat(getComputedStyle(document.body).paddingLeft);
    flags.borderThickness = Math.max(6, (Number.isFinite(margen) ? margen : 0) + 4);
  },
};

/** Dice si estamos dentro de la aplicación de verdad o en el navegador. */
export function enWails(): boolean {
  return typeof window.go?.app?.App?.CifrarTexto === "function";
}

/**
 * llamar ejecuta un método de Go por el camino que haya disponible.
 *
 * Los errores de Go llegan aquí como promesa rechazada en Wails y como respuesta
 * con estado 400 por HTTP; los dos acaban siendo un Error con el mismo mensaje,
 * que es lo que la interfaz enseña tal cual. Los mensajes ya vienen escritos
 * para leerse: no hay que adornarlos.
 */
async function llamar<T>(metodo: string, ...args: unknown[]): Promise<T> {
  const go = window.go?.app?.App;
  if (go && typeof go[metodo] === "function") {
    return (await go[metodo](...args)) as T;
  }

  const respuesta = await fetch(`/api/${metodo}`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(args),
  });

  const cuerpo = await respuesta.json();
  if (!respuesta.ok) {
    throw new Error(cuerpo?.error ?? "Algo ha fallado y no sé decir qué");
  }
  return cuerpo as T;
}

export const esfinge = {
  cifrarTexto: (texto: string, clave: string) =>
    llamar<Resultado>("CifrarTexto", texto, clave),

  descifrarTexto: (texto: string, clave: string) =>
    llamar<Resultado>("DescifrarTexto", texto, clave),

  cifrarFicheros: (rutas: string[], clave: string) =>
    llamar<ResultadoFichero[]>("CifrarFicheros", rutas, clave),

  descifrarFicheros: (rutas: string[], clave: string) =>
    llamar<ResultadoFichero[]>("DescifrarFicheros", rutas, clave),

  generarContrasena: (bytes: number, alfabeto: string) =>
    llamar<string>("GenerarContrasena", bytes, alfabeto),

  evaluarClave: (clave: string) => llamar<Fuerza>("EvaluarClave", clave),

  alfabetos: () => llamar<Alfabeto[]>("Alfabetos"),

  elegirFicheros: (varios: boolean) => llamar<string[]>("ElegirFicheros", varios),

  elegirCifrados: () => llamar<string[]>("ElegirCifrados"),

  guardarTexto: (nombre: string, contenido: string) =>
    llamar<string>("GuardarTexto", nombre, contenido),

  verHistorial: () => llamar<Entrada[]>("VerHistorial"),

  vaciarHistorial: () => llamar<void>("VaciarHistorial"),

  dondeVive: () => llamar<string>("DondeVive"),

  version: () => llamar<string>("Version"),

  /** Dónde corre la ventana y con qué marco. Lo resuelve `plataforma.ts`. */
  /**
   * Avisa de cómo está el botón de maximizar de la barra de título propia.
   *
   * Lo manda la ventana invisible del menú de Snap, que es la que tiene el
   * ratón ahí: ver `BarraDeTitulo`. Fuera de Windows no llega nunca.
   */
  alCambiarElBotonDeMaximizar: (cb: (estado: "fuera" | "encima" | "pulsado") => void) =>
    escuchar<"fuera" | "encima" | "pulsado">("ventana-maximizar", cb),

  plataforma: () => llamar<Plataforma>("Plataforma"),

  aperturaDeArranque: () => llamar<Apertura>("AperturaDeArranque"),

  medirPorCaracteres: (caracteres: number, alfabeto: string) =>
    llamar<Medida>("MedirPorCaracteres", caracteres, alfabeto),

  novedadPendiente: () => llamar<Novedad>("NovedadPendiente"),

  comprobarActualizacion: () => llamar<Novedad>("ComprobarActualizacion"),

  descargarActualizacion: () => llamar<string>("DescargarActualizacion"),

  instalarActualizacion: () => llamar<void>("InstalarActualizacion"),

  verPreferencias: () => llamar<Preferencias>("VerPreferencias"),

  guardarPreferencias: (p: Preferencias) => llamar<void>("GuardarPreferencias", p),

  // --------------------------------------------------------------- la bóveda

  /**
   * copiar pone algo en el portapapeles **desde Go**, que es lo que arma el
   * borrado pasado el plazo.
   *
   * Copiar sabe hacerlo el navegador; borrar pasado un rato, no: el temporizador
   * de un webview muere al recargar y el sistema lo puede pausar, y entonces un
   * secreto se queda ahí para siempre creyendo que se limpió.
   */
  copiar: (texto: string) => llamar<void>("Copiar", texto),

  /** Dice que alguien está usando la aplicación, para aplazar el bloqueo. */
  actividad: () => llamar<void>("Actividad"),

  // --------------------------------------------------------------- la cuenta

  estadoDeCuenta: () => llamar<EstadoCuenta>("EstadoDeCuenta"),

  /**
   * Repite la pasada aceptando una fusión que se lleve más de la mitad de las
   * entradas: la salida de «Parada: los cambios de otro equipo borrarían media
   * bóveda». Vale para una sola pasada.
   */
  sincronizarAunqueBorre: () => llamar<void>("SincronizarAunqueBorre"),

  /** Lo que se elige en la bienvenida para trabajar sin cuenta. */
  elegirModoLocal: () => llamar<void>("ElegirModoLocal"),

  sincronizarAhora: () => llamar<void>("SincronizarAhora"),

  /**
   * Deja la cuenta en este equipo: la bóveda se queda aquí tal como está y deja de
   * sincronizarse. La cuenta sigue en el servidor para los demás equipos.
   */
  salirDeCuenta: (maestra: string) => llamar<void>("SalirDeCuenta", maestra),

  /** Manda un código al correo para recuperar la cuenta. */
  empezarRecuperacion: (correo: string) => llamar<void>("EmpezarRecuperacion", correo),

  /**
   * Recupera la cuenta con el código, la clave de recuperación y una contraseña nueva,
   * y deja su bóveda abierta en este equipo, como al entrar.
   */
  terminarRecuperacion: (correo: string, codigo: string, clave: string, nueva: string) =>
    llamar<ResultadoEntrada>("TerminarRecuperacion", correo, codigo, clave, nueva),

  dispositivosDeCuenta: () =>
    llamar<EquipoDeCuenta[] | null>("DispositivosDeCuenta").then((l) => l ?? []),

  olvidarDispositivo: (id: string) => llamar<void>("OlvidarDispositivo", id),

  pedirCodigoParaBorrarCuenta: () => llamar<void>("PedirCodigoParaBorrarCuenta"),

  /** Borra la cuenta del servidor. La bóveda de este equipo se queda, en local. */
  borrarCuenta: (maestra: string, codigo: string) => llamar<void>("BorrarCuenta", maestra, codigo),

  /** Guarda en un fichero lo que el servidor tiene de la cuenta; devuelve dónde. */
  exportarDatosDeCuenta: () => llamar<string>("ExportarDatosDeCuenta"),

  // ---------------------------------------------------------------- compartir
  //
  // **Lo que cruza de una identidad es su huella**, nunca la semilla ni las
  // llaves (ADR 0043). Y del buzón, de quién viene y qué es: la contraseña solo
  // entra en la bóveda al aceptarla, como el resto de los secretos.

  /** La huella de esta bóveda. La crea si aún no la tiene y la publica. */
  miIdentidad: () => llamar<IdentidadParaCompartir>("MiIdentidad"),

  /**
   * La huella de quien tiene ese correo, para comparar antes de mandar.
   *
   * **Siempre contesta**, tenga cuenta o no esa dirección: el servidor no dice
   * quién está en Esfinge. Por eso lo que se enseña al lado es «compárala con
   * quien la tenga delante» y no «esta persona existe».
   */
  huellaDe: (correo: string) => llamar<IdentidadParaCompartir>("HuellaDe", correo),

  /** Manda una copia de esa entrada a ese correo. */
  mandarCopia: (id: string, correo: string) => llamar<void>("MandarCopia", id, correo),

  /** Las copias de esa entrada que esperan a que quien las recibe tenga cuenta. */
  enviosPendientes: (id: string) => llamar<EnvioEsperando[] | null>("EnviosPendientes", id).then((l) => l ?? []),

  // Desbloquear con el sistema: Touch ID o Windows Hello (fase C). **El secreto
  // no cruza por aquí**: vive en el llavero del sistema y lo lee Go.
  estadoDelDesbloqueo: () => llamar<EstadoDesbloqueo>("EstadoDelDesbloqueo"),
  activarDesbloqueo: () => llamar<void>("ActivarDesbloqueo"),
  quitarDesbloqueo: () => llamar<void>("QuitarDesbloqueo"),
  abrirBovedaConElSistema: () => llamar<void>("AbrirBovedaConElSistema"),
  /** Apunta que a esta bóveda ya se le ofreció el desbloqueo del sistema. */
  noOfrecerElDesbloqueo: () => llamar<void>("NoOfrecerElDesbloqueo"),

  /** Lo que ha llegado, abierto y con la firma comprobada, pero sin secretos. */
  buzon: () => llamar<EnvioRecibido[] | null>("Buzon").then((l) => l ?? []),

  /** Mete la copia en la bóveda, con identificador nuevo, y la quita del buzón. */
  aceptarDelBuzon: (id: string) => llamar<void>("AceptarDelBuzon", id),

  /** La tira sin abrirla. */
  tirarDelBuzon: (id: string) => llamar<void>("TirarDelBuzon", id),

  /** Manda el código al correo para crear la cuenta. */
  empezarRegistro: (correo: string) => llamar<void>("EmpezarRegistro", correo),

  /**
   * Crea la cuenta. Si en este equipo no había bóveda, se crea una y **devuelve su
   * clave de recuperación, que es la única vez que se ve**; si la había, vacío.
   */
  terminarRegistro: (correo: string, codigo: string, maestra: string, nueva = "") =>
    llamar<string>("TerminarRegistro", correo, codigo, maestra, nueva),

  entrarEnCuenta: (correo: string, maestra: string) =>
    llamar<ResultadoEntrada>("EntrarEnCuenta", correo, maestra),

  confirmarEntrada: (codigo: string) => llamar<ResultadoEntrada>("ConfirmarEntrada", codigo),

  /** Juntar la bóveda que había aquí con la de la cuenta, o apartarla sin más. */
  resolverOtraBoveda: (juntar: boolean, maestraLocal: string) =>
    llamar<ResultadoEntrada>("ResolverOtraBoveda", juntar, maestraLocal),

  // --------------------------------------------------------------- la bóveda en sí

  estadoBoveda: () => llamar<EstadoBoveda>("EstadoBoveda"),

  /** Devuelve la clave de recuperación, **y es la única vez que se ve**. */
  crearBoveda: (maestra: string) => llamar<string>("CrearBoveda", maestra),

  /** Vale la contraseña maestra o la clave de recuperación; no hay que decir cuál. */
  abrirBoveda: (llave: string) => llamar<void>("AbrirBoveda", llave),

  cerrarBoveda: () => llamar<void>("CerrarBoveda"),

  // ---------------------------------------------------------------- los proyectos
  //
  // Las bóvedas de proyecto (ADR 0050). **Una abierta a la vez**: abrir un proyecto
  // cierra el anterior, así que todo lo de arriba —buscar, ver, guardar— sigue
  // hablando de «la bóveda» y contesta de la que esté activa.

  /** Los proyectos de la bóveda personal, el último usado primero. */
  proyectos: () => llamar<Proyecto[] | null>("Proyectos").then((l) => l ?? []),

  /**
   * Crea uno y devuelve su referencia.
   *
   * **No pide contraseña y no devuelve clave de recuperación**, y eso hay que
   * decirlo en la pantalla: se abre con la bóveda personal, y la clave de
   * recuperación de la personal lo recupera. Quien ha creado una bóveda antes
   * espera la ceremonia, y su ausencia sin explicar parece un olvido.
   */
  crearProyecto: (nombre: string) => llamar<string>("CrearProyecto", nombre),

  /** Conmuta: cierra lo que haya abierto y abre ese proyecto. */
  abrirProyecto: (ref: string) => llamar<void>("AbrirProyecto", ref),

  /**
   * Cierra el proyecto abierto y **deja tu bóveda abierta**, en la lista de
   * proyectos.
   *
   * Hasta el 2026-10-05 pedía la maestra otra vez, y entonces esto y «Cerrar la
   * bóveda» hacían exactamente lo mismo. Sigue habiendo **una sola bóveda abierta**:
   * ésta se abre después de cerrar la otra, no a la vez.
   */
  volverALaBovedaPersonal: () => llamar<void>("VolverALaBovedaPersonal"),

  /**
   * Trae del servidor una bóveda de proyecto que todavía no está en este equipo:
   * lo que la lista llama «dormido».
   *
   * Se abre con la bóveda personal sin preguntar nada, porque **la ranura viaja
   * dentro del fichero**. Y se comprueba que abre antes de dejarla puesta.
   */
  bajarProyecto: (ref: string) => llamar<void>("BajarProyecto", ref),

  // ------------------------------------------------- las que me han compartido
  //
  // Dar acceso a una bóveda de proyecto (ADR 0052). **No sustituye a entregar una
  // copia**: entregar sigue al lado, para cuando el proyecto se acaba de verdad.

  /** Lo que me han compartido, lo último usado primero. */
  compartidas: () => llamar<CompartidaEnLaLista[] | null>("Compartidas").then((l) => l ?? []),

  /**
   * Da acceso a esa dirección **sobre el proyecto que esté abierto**.
   *
   * Se hace desde dentro a propósito: poner su ranura cambia el fichero de ese
   * proyecto, y lo que lo sube es la sincronización de la bóveda abierta.
   */
  darAcceso: (correo: string, permiso: "ver" | "editar") => llamar<void>("DarAcceso", correo, permiso),

  /**
   * Se lo quita a ese titular.
   *
   * **Deja de recibir desde ya**, pero lo que ya tenía en su equipo se queda ahí y
   * desde aquí no hay forma de borrarlo. La pantalla lo dice con esas palabras.
   */
  quitarAcceso: (titular: string) => llamar<void>("QuitarAcceso", titular),
  rotarLaClave: () => llamar<void>("RotarLaClave"),
  /**
   * Le sube o le baja el permiso a quien ya tiene acceso (ADR 0058).
   *
   * **Se cambia en el sitio**: no quita y vuelve a dar, que le costaría a esa persona
   * borrar su copia y volver a bajarse la bóveda entera. Lo que esa persona tiene
   * guardado se pone al día por su sincronización, porque el servidor dice el permiso
   * al bajar.
   */
  cambiarPermiso: (titular: string, permiso: "ver" | "editar") =>
    llamar<void>("CambiarPermiso", titular, permiso),
  /**
   * Apunta que alguien ha comparado la huella del servidor de esta casa (ADR 0058).
   *
   * Se le manda **la huella que la pantalla enseñó**, no se le pide que la vuelva a
   * buscar: Go la comprueba contra el servidor antes de darla por buena, así que lo
   * que queda confirmado es lo que la persona miró y no lo que hubiera un segundo
   * después.
   */
  confirmarHuellaDelServidor: (huella: string) =>
    llamar<void>("ConfirmarHuellaDelServidor", huella),
  /**
   * El interruptor de «Trabajar con esta bóveda en el servidor» (ADR 0057 y 0058).
   *
   * No es `darAcceso` con el correo del servidor: **compara la huella** antes de
   * sellar nada, y se niega si no es la que se confirmó. Hasta la 0058 el interruptor
   * se saltaba eso, que es lo único que protege en el primer envío.
   */
  darAccesoAlServidor: () => llamar<void>("DarAccesoAlServidor"),

  /** Quién tiene acceso a la bóveda abierta. La ven todos los que la tienen. */
  quienTiene: () => llamar<QuienTieneAcceso[] | null>("QuienTiene").then((l) => l ?? []),

  /** Acepta un acceso que ha llegado al buzón y se baja la bóveda. */
  aceptarAcceso: (id: string) => llamar<void>("AceptarAcceso", id),

  /** Abre una bóveda que me han compartido. */
  abrirCompartida: (dueno: string, ref: string) => llamar<void>("AbrirCompartida", dueno, ref),

  /** Se trae a este equipo una compartida que todavía no está aquí. */
  bajarCompartida: (dueno: string, ref: string) => llamar<void>("BajarCompartida", dueno, ref),

  /**
   * La saca de mi lista y borra el fichero de este equipo.
   *
   * **No toca nada de la otra persona**: la bóveda es suya y sigue donde estaba.
   */
  dejarDeVerCompartida: (dueno: string, ref: string) => llamar<void>("DejarDeVerCompartida", dueno, ref),

  /**
   * Entrega una copia independiente de esa bóveda, con la contraseña que se le
   * ponga, y devuelve **su clave de recuperación** — que se enseña una vez y no
   * se puede volver a pedir, como la de cualquier bóveda.
   *
   * Lo entregado no depende de nada de aquí: tiene su propio identificador, su
   * contraseña, su recuperación, y **no lleva la identidad** de quien lo entrega
   * —que es la firma de sus envíos compartidos—.
   */
  entregarProyecto: (ref: string, maestraNueva: string) =>
    llamar<string>("EntregarProyecto", ref, maestraNueva),

  /**
   * Lo saca de la lista del día a día **y borra su fichero de este equipo**,
   * dejando el del servidor. Desarchivar lo devuelve a la lista; el fichero se
   * baja aparte.
   */
  archivarProyecto: (ref: string, archivar: boolean) =>
    llamar<void>("ArchivarProyecto", ref, archivar),

  /** Lo borra de este equipo, del servidor y de la lista. **Pide la maestra.** */
  borrarProyecto: (ref: string, maestra: string) => llamar<void>("BorrarProyecto", ref, maestra),

  /** Le cambia el nombre. No toca su fichero, que se llama por la referencia. */
  renombrarProyecto: (ref: string, nombre: string) => llamar<void>("RenombrarProyecto", ref, nombre),

  /**
   * Lleva una entrada a otra bóveda, o la copia. Con `aProyecto` vacío, a la
   * bóveda personal.
   *
   * **El secreto no cruza el puente**: van dos identificadores y Go hace el viaje
   * entero por dentro. Y el orden lo pone Go: primero existe en el destino, después
   * desaparece de aquí —a la papelera, treinta días—.
   */
  llevarAOtraBoveda: (id: string, aProyecto: string, copiar: boolean) =>
    llamar<void>("LlevarAOtraBoveda", id, aProyecto, copiar),

  /** La lista, **sin contraseñas**. */
  buscarEnBoveda: (q: string) =>
    llamar<EntradaBoveda[] | null>("BuscarEnBoveda", q).then((l) => l ?? []),

  /** Una entrada entera, con su secreto. De una en una a propósito. */
  verDeBoveda: (id: string) => llamar<EntradaBoveda>("VerDeBoveda", id),

  /**
   * El código de un solo uso que vale **ahora**, calculado en Go.
   *
   * Se pide de nuevo cada vez que caduca, y por eso **no cuenta como
   * actividad** al otro lado: si contara, una entrada abierta encima de la mesa
   * mantendría la bóveda abierta para siempre.
   */
  codigoDeBoveda: (id: string) => llamar<CodigoDeUnSoloUso>("CodigoDeBoveda", id),

  guardarEnBoveda: (e: EntradaBoveda) => llamar<void>("GuardarEnBoveda", e),

  /** Manda la entrada a la papelera, **entera**: de ahí se saca durante 30 días. */
  borrarDeBoveda: (id: string) => llamar<void>("BorrarDeBoveda", id),

  /** Lo borrado que todavía se puede recuperar, sin secretos y con lo último arriba. */
  /** Cuántas entradas sobran por ser iguales en todo a otra. */
  repetidasEnBoveda: () => llamar<number>("RepetidasEnBoveda"),

  /** Manda a la papelera las repetidas; devuelve cuántas. */
  quitarRepetidasDeBoveda: () => llamar<number>("QuitarRepetidasDeBoveda"),

  papeleraDeBoveda: () =>
    llamar<EntradaBoveda[] | null>("PapeleraDeBoveda").then((l) => l ?? []),

  restaurarDeBoveda: (id: string) => llamar<void>("RestaurarDeBoveda", id),

  /** Quita una entrada de la papelera. Esta vez no hay vuelta atrás. */
  borrarDelTodoDeBoveda: (id: string) => llamar<void>("BorrarDelTodoDeBoveda", id),

  /** Vacía la papelera entera y dice cuántas entradas se ha llevado. */
  vaciarPapeleraDeBoveda: () => llamar<number>("VaciarPapeleraDeBoveda"),

  cambiarMaestraDeBoveda: (vieja: string, nueva: string) =>
    llamar<void>("CambiarMaestraDeBoveda", vieja, nueva),

  /** Genera otra clave de recuperación y deja la anterior inservible. */
  rotarRecuperacionDeBoveda: () => llamar<string>("RotarRecuperacionDeBoveda"),

  /**
   * Borra la bóveda del disco. **No hay vuelta atrás y la clave de recuperación
   * no sirve de nada**: lo que se borra es el fichero que ella abriría.
   */
  borrarBoveda: (maestra: string) => llamar<void>("BorrarBoveda", maestra),

  /**
   * Los iconos de los sitios, por anfitrión.
   *
   * **Van por su propio método y no dentro de la lista de entradas**: la lista se
   * vuelve a pedir en cada tecla del buscador, y meterlos ahí sería mandarlos
   * todos por el puente en cada pulsación.
   */
  iconosDeBoveda: () =>
    llamar<Record<string, string> | null>("IconosDeBoveda").then((m) => m ?? {}),

  importarEnBoveda: (deDonde: string) =>
    llamar<ResumenImportacion>("ImportarEnBoveda", deDonde),

  estadoDelNavegador: () =>
    // **Con la lista puesta a la fuerza.** Una porción vacía de Go se serializa
    // como `null`, no como `[]`, y un `null.length` en el render tira **el panel
    // entero de Ajustes**, no solo esa línea: React desmonta el árbol y la
    // pantalla se queda en blanco. Es el mismo remiendo que ya llevan
    // `buscarEnBoveda` y `papeleraDeBoveda`, y por lo mismo.
    llamar<EstadoDelNavegador>("EstadoDelNavegador").then((e) => ({
      ...e,
      permitidos: e.permitidos ?? [],
      avisados: e.avisados ?? [],
    })),

  /** El «sí» de la persona: el navegador que esté esperando recibe su permiso. */
  permitirNavegador: () => llamar<void>("PermitirNavegador"),

  /** Retira un permiso dado, por la fecha en que se dio. */
  olvidarNavegador: (desde: string) => llamar<void>("OlvidarNavegador", desde),

  /**
   * El canal con los agentes de IA (ADR 0054). **Con la lista puesta a la fuerza**,
   * por lo mismo que el del navegador: una porción vacía de Go llega como `null` y un
   * `null.length` en el render tira el panel entero de Ajustes.
   */
  estadoDelAgente: () =>
    llamar<EstadoDelAgente>("EstadoDelAgente").then((e) => ({
      ...e,
      permitidos: e.permitidos ?? [],
    })),

  /** El «sí» de la persona: el agente que esté esperando recibe su permiso. */
  permitirAgente: () => llamar<void>("PermitirAgente"),

  /** Retira un permiso dado, **por la fecha**: el testigo no cruza el puente. */
  olvidarAgente: (desde: string) => llamar<void>("OlvidarAgente", desde),

  /**
   * El «sí» a lo que un agente está pidiendo.
   *
   * Con `unRato`, además abre la válvula: a partir de ahí no pregunta durante cinco
   * minutos. Sin él vale **una vez y solo para esa entrada**.
   */
  /**
   * Aprueba lo que pide un agente, **diciendo qué**.
   *
   * `ref` es la referencia de la petición que la tarjeta estaba enseñando. Si cuando
   * llega ya no es la que espera —la contestó alguien, caducó, o llegó otra—, Go **no
   * concede nada** y lo dice. Sin eso se aprobaba «lo que hubiera», así que una petición
   * que llegara entre leer y pulsar se aprobaba creyendo que era la que se vio.
   */
  aprobarLoQuePideElAgente: (ref: string, unRato: boolean) =>
    llamar<void>("AprobarLoQuePideElAgente", ref, unRato),
  /** Cierra la válvula en el acto. */
  cortarAlAgente: () => llamar<void>("CortarAlAgente"),

  /**
   * El tercer botón: no volver a preguntar por una contraseña (2026-10-08).
   *
   * **Cubre lo mismo que la válvula y ni un verbo más**: el código de un solo uso,
   * cambiar un secreto y borrar siguen preguntando uno a uno. Y no caduca, que es lo
   * que lo distingue — por eso la ventana lo anuncia mientras esté puesto.
   */
  aprobarSiempreAlAgente: (ref: string) => llamar<void>("AprobarSiempreAlAgente", ref),
  /** Y quitarlo, que es lo que hace aceptable darlo. */
  quitarElSiempreAlAgente: () => llamar<void>("QuitarElSiempreAlAgente"),

  /**
   * Guarda el paquete `.mcpb` de Claude Desktop donde diga el diálogo del sistema.
   *
   * El servidor MCP ya está dentro de esta instalación, así que no hace falta ir a
   * la web a por él: lo arma Esfinge con **la versión que tiene puesta**. Devuelve
   * dónde lo ha dejado, o vacío si se canceló el diálogo.
   */
  guardarPaqueteMCP: () => llamar<string>("GuardarPaqueteMCP"),
  /** Y el «no», que **queda apuntado**: es la señal por la que el registro existe. */
  denegarLoQuePideElAgente: () => llamar<void>("DenegarLoQuePideElAgente"),

  /** Escribe las entradas **en claro**, por el diálogo del sistema. */
  exportarBoveda: () => llamar<string>("ExportarBoveda"),

  /** Las llaves de acceso, aparte y **cifradas** (ADR 0048). La clave no es la maestra. */
  exportarLlaves: (clave: string) => llamar<string>("ExportarLlaves", clave),

  /**
   * El código QR de una red (ADR 0049): el lado y las filas en `0` y `1`.
   *
   * **Lo compone Go entero**, incluida la cadena `WIFI:…` con sus escapes. Lo que llega
   * aquí es la matriz, y el margen blanco lo pone el dibujo: la zona tranquila no es
   * parte del código.
   */
  codigoDeWifi: (id: string) => llamar<{ lado: number; filas: string[] }>("CodigoDeWifi", id),

  borrarElCSVImportado: (ruta: string) => llamar<void>("BorrarElCSVImportado", ruta),

  /**
   * Los sitios en los que la extensión no ofrece guardar (ADR 0032). **Nunca nula**:
   * un `null` de Go aquí ya tumbó Ajustes una vez.
   */
  sitiosExcluidos: () => llamar<string[]>("SitiosExcluidos").then((l) => l ?? []),

  /** Vuelve a dejar que la extensión ofrezca guardar en ese sitio. */
  quitarSitioExcluido: (dominio: string) => llamar<void>("QuitarSitioExcluido", dominio),
};

/** Los límites de longitud los pone Go, no la interfaz. */
export const CARACTERES_MINIMO = 16;
export const CARACTERES_MAXIMO = 96;

/**
 * alHaberNovedad escucha el aviso de que hay una versión nueva.
 *
 * Llega tarde a propósito: la comprobación sale a la red en su propia gorrutina
 * para no retrasar la ventana, así que este evento puede caer segundos después
 * de abrir. Quien se monte más tarde puede preguntar por «novedadPendiente».
 */
export function alHaberNovedad(cb: (n: Novedad) => void): () => void {
  return escuchar("novedad", cb);
}

/**
 * alAbrirFichero escucha los ficheros que manda el sistema con la ventana ya
 * abierta: doble clic en un .esf mientras Esfinge corre.
 *
 * Los que llegan **antes** de que la interfaz esté escuchando no vienen por
 * aquí: ésos los guarda Go y se recogen con «ficherosDeArranque». Por eso hay
 * que suscribirse antes de preguntar, y no al revés.
 */
export function alAbrirFichero(cb: (a: Apertura) => void): () => void {
  return escuchar("fichero-abierto", cb);
}

/** alOrdenar escucha lo que se pide desde el menú del sistema. */
export function alOrdenar(cb: (o: Orden) => void): () => void {
  return escuchar("orden", cb);
}

/** alDescargar escucha el avance de la descarga de la actualización. */
export function alDescargar(cb: (a: Avance) => void): () => void {
  return escuchar("descarga", cb);
}

/**
 * alBloquearseLaBoveda avisa de que la bóveda se ha cerrado sola.
 *
 * Lo decide un reloj de Go y no uno de aquí, y por la misma razón por la que el
 * portapapeles se borra desde allí: los temporizadores de un webview se pausan y
 * se pierden al recargar, y un bloqueo que a veces no ocurre no es un bloqueo.
 */
/** Avisa de que un navegador quiere conectarse a la bóveda. */
/** Avisa de cómo va la sincronización con la cuenta. */
export function alCambiarLaSincro(cb: (e: EstadoSincro) => void): () => void {
  return escuchar("sincro", cb);
}

/** Avisa cuando un agente de IA pide permiso (ADR 0054). */
export function alPedirloUnAgente(cb: (quien: string) => void) {
  return escuchar("agente-pide", cb);
}

/** Avisa cuando un agente pide algo que hay que aprobar (ADR 0054). */
export function alQuererAlgoUnAgente(cb: () => void) {
  return escuchar("agente-quiere", cb);
}

/**
 * Y cuando algo **ya se le ha dado** a un agente, para que la lista de «Lo que les has
 * dado» no se quede vieja.
 *
 * Hace falta porque el apunte no se escribe al aprobar sino cuando el agente vuelve a
 * pedir, y para entonces la ventana ya ha mirado. Sin este aviso no se enteraba hasta
 * reiniciar: las secciones no se desmontan, así que volver a Ajustes no vuelve a
 * preguntar nada.
 */
export function alApuntarloElAgente(cb: (quien: string) => void): () => void {
  return escuchar("agente-apuntado", cb);
}

export function alPedirloUnNavegador(cb: (quien: string) => void) {
  return escuchar("navegador-pide", cb);
}

/**
 * Avisa cada vez que la bóveda se abre o se cierra, por el camino que sea: a mano,
 * sola por inactividad, al entrar en la cuenta o al borrarla. Lo usa el candado de
 * la barra lateral.
 */
export function alCambiarElEstadoDeLaBoveda(cb: (abierta: boolean) => void): () => void {
  return escuchar("boveda-estado", cb);
}

export function alBloquearseLaBoveda(cb: () => void): () => void {
  return escuchar("boveda-bloqueada", cb);
}

/** alHaberIconos avisa de que la tanda de fondo ha traído alguno nuevo. */
export function alHaberIconos(cb: () => void): () => void {
  return escuchar("iconos", cb);
}

/**
 * alCambiarLaBoveda avisa de que **alguien de fuera ha escrito en la bóveda**: el
 * navegador ha guardado o actualizado una cuenta, o ha apuntado un sitio en el que
 * no ofrecer. Sin esto, la lista se quedaba con lo de antes.
 */
export function alCambiarLaBoveda(cb: () => void): () => void {
  return escuchar("boveda-cambiada", cb);
}

/**
 * alCambiarElPortapapeles trae los segundos que le quedan a lo copiado, o cero
 * cuando ya se ha borrado.
 */
export function alCambiarElPortapapeles(cb: (segundos: number) => void): () => void {
  return escuchar("portapapeles", cb);
}

/**
 * escuchar es el camino de dos vías de siempre: los eventos de Wails cuando hay
 * ventana, y el flujo del servidor de desarrollo cuando hay navegador.
 */
function escuchar<T>(evento: string, cb: (datos: T) => void): () => void {
  if (window.runtime?.EventsOn) {
    window.runtime.EventsOn(evento, (datos) => cb(datos as T));
    return () => {};
  }

  const oyente = (e: Event) => cb(JSON.parse((e as MessageEvent).data) as T);
  const fuente = laFuente();
  fuente.addEventListener(evento, oyente);
  return () => fuente.removeEventListener(evento, oyente);
}

/**
 * laFuente es **una sola conexión de eventos para todos los oyentes**.
 *
 * Un EventSource por suscripción parece inocente y no lo es. El navegador solo
 * abre seis conexiones a la vez contra el mismo origen, y un flujo de eventos no
 * termina nunca: a partir del sexto oyente **toda llamada al puente se queda
 * esperando para siempre**, sin error, sin petición en la red y sin nada que
 * mirar. Con cinco oyentes la aplicación funcionaba; la bóveda trajo el sexto y
 * el síntoma fue un botón de copiar que no hacía nada.
 *
 * Esto solo pasa en el navegador. En la ventana los eventos los reparte Wails
 * por dentro y no hay ninguna conexión de por medio.
 */
let fuenteUnica: EventSource | null = null;

function laFuente(): EventSource {
  if (!fuenteUnica) fuenteUnica = new EventSource("/api/eventos");
  return fuenteUnica;
}

/**
 * alEmpezarProgreso escucha cómo va una tanda de ficheros.
 *
 * Wails lo entrega por su sistema de eventos; el servidor de desarrollo, por un
 * flujo de eventos del servidor. Devuelve la función que deja de escuchar.
 */
export function alProgresar(cb: (p: Progreso) => void): () => void {
  return escuchar("progreso", cb);
}

/**
 * alSoltarFicheros escucha lo que se arrastre encima de la ventana.
 *
 * Wails entrega las rutas absolutas de lo que se ha soltado, que es lo que hace
 * falta para poder cifrarlo: el arrastrar y soltar del navegador da un objeto
 * File sin ruta, y por ahí no se llega al fichero desde Go.
 */
export function alSoltarFicheros(cb: (rutas: string[]) => void): () => void {
  const runtime = window.runtime as
    | { OnFileDrop?: (cb: (x: number, y: number, rutas: string[]) => void, usarCSS: boolean) => void }
    | undefined;

  if (runtime?.OnFileDrop) {
    // El segundo argumento es «solo sobre zonas marcadas». Va en false: se
    // acepta en toda la ventana. Con true, Wails exige que el elemento declare
    // la propiedad CSS --wails-drop-target, y soltar fuera de ella no hace nada
    // ni avisa de por qué.
    runtime.OnFileDrop((_x, _y, rutas) => cb(rutas), false);
    return () => {};
  }

  // En el navegador no hay rutas absolutas, así que solo se usa para poder
  // ejercitar la interfaz: se entregan los nombres y la propia interfaz avisa
  // de que ahí no se puede trabajar.
  const evitar = (e: DragEvent) => e.preventDefault();
  const soltar = (e: DragEvent) => {
    e.preventDefault();
    const nombres = Array.from(e.dataTransfer?.files ?? []).map((f) => f.name);
    if (nombres.length) cb(nombres);
  };
  window.addEventListener("dragover", evitar);
  window.addEventListener("drop", soltar);
  return () => {
    window.removeEventListener("dragover", evitar);
    window.removeEventListener("drop", soltar);
  };
}
