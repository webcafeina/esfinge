/**
 * Qué pantallas tiene la ventana, y cuáles retrata el recorrido de capturas.
 *
 * # Por qué existe
 *
 * Hasta hoy los nombres de las capturas vivían **sólo dentro de
 * `capturas.spec.ts`**, escritos en la llamada que las saca. Eso tiene dos
 * consecuencias y las dos se pagaron el 2026-12-10, auditando la ventana para el
 * rediseño de macOS: **nadie sabía qué no se retrata** —Descifrar no sale ni una
 * vez, y el bucle de Ajustes recorre cinco pestañas de las seis que hay— y no
 * había dónde apuntar que eso falta.
 *
 * Así que aquí se declara **lo que tiene que existir**, y el recorrido se compara
 * con esta lista en vez de ser la lista. Una pantalla nueva se añade aquí
 * primero: la guarda se pone roja hasta que alguien escriba los clics, que es el
 * orden que este proyecto quiere —primero lo que falta, después el código—.
 *
 * **El recorrido no se reescribe para iterar esto.** Lo que hay en ese fichero
 * —la preparación de la huella, el truco de `DesbloqueoSugeridoPara`, por qué se
 * pregunta por el número y no por la visibilidad— es conocimiento que costó
 * caro, y un catálogo no es razón para volver a aprenderlo. Lo que sí sale de
 * aquí son las pestañas de Ajustes, porque ahí la lista escrita a mano ya se
 * había quedado corta.
 *
 * # Las dos cosas que vigila la guarda
 *
 * `TestElCatalogoDePantallasYElRecorridoCoinciden` (en `internal/app`) lee este
 * fichero y el del recorrido y exige **los dos sentidos**: ni una entrada
 * `retratada` sin su `foto(...)`, ni una `foto(...)` que nadie haya declarado. Es
 * la familia de «una regla en dos listas», que aquí ya ha costado ocho veces, y
 * la única forma que ha funcionado es comparar las listas entre sí.
 *
 * # Lo que esto todavía no cubre
 *
 * **Las anchuras y el texto largo son ejes, no pantallas.** Hoy el recorrido va
 * siempre a 980×680, y un rediseño se rompe a 760 —donde entra
 * `data-panel="compacto"`— y con un título de sesenta caracteres, no en el caso
 * bonito. Eso entra en la Tanda A, y entonces cada entrada dirá a qué anchuras
 * se retrata en vez de darse por supuesta una.
 */

/** Una pantalla o un estado que hay que poder mirar. */
export type Pantalla = {
  /** El nombre del fichero, sin el tema ni la extensión. */
  id: string;
  /** La tanda del rediseño que la decide (ADR del método). */
  tanda: "A" | "B" | "C" | "D" | "E" | "F";
  /** Dónde está, en palabras: lo que diría alguien señalándola. */
  pantalla: string;
  /** En qué estado se retrata. */
  estado: string;
  /**
   * Si el recorrido la saca hoy. En `false` es **deuda declarada**: la galería
   * no la puede enseñar, y la `nota` dice qué hace falta.
   */
  retratada: boolean;
  /** Para las que faltan: por qué importa y qué hay que preparar. */
  nota?: string;
  /**
   * Un **primer plano de un elemento**, a la densidad de la pantalla
   * (`scale: "device"`), en vez de la ventana entera. **Era `"css"`** hasta que las
   * capturas pasaron a densidad 2: con `"css"` el recorte se vuelve a bajar a 1x,
   * o sea que el primer plano perdía el detalle justo donde se mira el detalle. Son las que juzgan el trazo y la densidad de una pieza: a
   * tamaño de ventana no se puede decidir si un glifo se distingue a 16 px.
   */
  detalle?: true;
};

/**
 * Las pestañas de Ajustes que se retratan, en el orden en que salen.
 *
 * **Sale de aquí y no de una lista escrita en el recorrido**, que es como se
 * quedó sin «Apariencia»: la lista de allí tenía cinco y `Segmentado` pinta seis
 * (`App.tsx`). La guarda las compara con las de la aplicación, así que una
 * pestaña nueva se nota.
 */
export const PESTANAS_DE_AJUSTES = [
  "Cuenta",
  "Bóveda",
  "Navegador",
  "Agentes",
  "Apariencia",
  "Actualizaciones",
] as const;

/** El nombre de fichero de la captura de una pestaña de Ajustes. */
export function idDePestana(etiqueta: string): string {
  return `6-ajustes-${etiqueta
    .toLowerCase()
    .normalize("NFD")
    .replace(/[̀-ͯ]/g, "")}`;
}

export const CATALOGO: Pantalla[] = [
  // ---- Tanda A · el marco -------------------------------------------------
  {
    id: "1-cifrar",
    tanda: "A",
    pantalla: "Cifrar",
    estado: "con un texto escrito y la clave puesta",
    retratada: true,
  },
  {
    id: "2-resultado",
    tanda: "A",
    pantalla: "Cifrar",
    estado: "con el resultado ya copiado",
    retratada: true,
  },
  {
    id: "5-historial",
    tanda: "A",
    pantalla: "Historial",
    estado: "vacío, con la esfinge tenue",
    retratada: true,
  },
  {
    id: "a-panel-plegado",
    tanda: "A",
    pantalla: "Cifrar",
    estado: "con la barra lateral plegada",
    retratada: true,
    nota:
      "La cápsula de plegar y el hueco de los semáforos son dos de las once aserciones de " +
      "`macos.spec.ts`. Lo que hay que mirar: dónde queda la cápsula sin barra lateral debajo.",
  },
  {
    id: "a-menu-de-la-ventana",
    tanda: "A",
    pantalla: "El menú de la ventana",
    estado: "abierto",
    retratada: false,
    nota:
      "En macOS **no se ve** —lo lleva la barra de menús del sistema—, así que es una captura de " +
      "Windows y Linux. Se retrata para que la galería no diga que esa pieza no existe.",
  },
  {
    id: "a-banda-de-novedad",
    tanda: "A",
    pantalla: "Cualquiera",
    estado: "con el aviso de versión nueva arriba",
    retratada: false,
    nota:
      "Flota sobre el contenido en todas las pantallas y no la retrata nadie. El servidor de " +
      "desarrollo la puede provocar: `/api/_novedad` existe tras la etiqueta `dev` justo para esto.",
  },
  {
    id: "a-tarjeta-de-agente",
    tanda: "A",
    pantalla: "La bóveda, con la lista delante",
    estado: "con la tarjeta de lo que pide un agente",
    retratada: false,
    nota:
      "**Desde una pantalla de trabajo y no desde Ajustes**: que esa tarjeta sólo se viera en " +
      "Ajustes es el fallo que costó la 2.53.0, y las cuatro pruebas que había navegaban hasta " +
      "ella antes de buscarla. Retratarla desde la lista es la mitad que faltaba.",
  },

  // ---- Tanda B · la bóveda ------------------------------------------------
  {
    id: "8h-lista",
    tanda: "B",
    pantalla: "La bóveda",
    estado: "la lista, vacía",
    retratada: true,
  },
  {
    id: "8i-lista-con-una",
    tanda: "B",
    pantalla: "La bóveda",
    estado: "la lista con una entrada",
    retratada: true,
  },
  {
    id: "8b-dato-personal-formulario",
    tanda: "B",
    pantalla: "La bóveda · editor",
    estado: "un dato personal, con sus catorce campos",
    retratada: true,
  },
  {
    id: "8c-dato-personal-ficha",
    tanda: "B",
    pantalla: "La bóveda · ficha",
    estado: "un dato personal",
    retratada: true,
  },
  {
    id: "8e-wifi-formulario",
    tanda: "B",
    pantalla: "La bóveda · editor",
    estado: "una red wifi",
    retratada: true,
  },
  {
    id: "8f-wifi-ficha",
    tanda: "B",
    pantalla: "La bóveda · ficha",
    estado: "una red wifi, con su código QR a la vista",
    retratada: true,
  },
  {
    id: "b-credencial-ficha",
    tanda: "B",
    pantalla: "La bóveda · ficha",
    estado: "una credencial, con el secreto oculto",
    retratada: true,
    nota:
      "**Es la pantalla que más se mira de todo el producto.** Las otras dos fichas son de un " +
      "dato personal y de una red, que no tienen ni secreto que destapar ni código.",
  },
  {
    id: "b-credencial-secreto",
    tanda: "B",
    pantalla: "La bóveda · ficha",
    estado: "la misma, con la contraseña destapada por su ojo",
    retratada: true,
    nota: "El ojo dentro del campo y a la derecha es una decisión escrita (ADR 0021) que nadie ha mirado.",
  },
  {
    id: "b-codigo-de-un-solo-uso",
    tanda: "B",
    pantalla: "La bóveda · ficha",
    estado: "con el código y su cuenta atrás",
    retratada: true,
    detalle: true,
    nota:
      "Lleva un reloj que la ventana vuelve a pedir cada treinta segundos, así que la captura hay " +
      "que sacarla en un momento estable de la cuenta atrás.",
  },
  {
    id: "b-papelera",
    tanda: "B",
    pantalla: "La bóveda · papelera",
    estado: "con una entrada borrada dentro",
    retratada: true,
    nota:
      "Treinta días de contenido guardado (ADR 0026). El botón sólo aparece cuando hay algo " +
      "dentro, y dice cuántas: un botón que no lleva a ninguna parte no se pone.",
  },
  {
    id: "b-traer",
    tanda: "B",
    pantalla: "La bóveda · traer de otro gestor",
    estado: "con los seis gestores",
    retratada: false,
    nota: "Los glifos de los gestores son dibujos de la casa y se eligieron sin verlos en una galería.",
  },
  {
    id: "b-cerrada",
    tanda: "B",
    pantalla: "La bóveda, cerrada",
    estado: "pidiendo la contraseña maestra, sin biometría",
    retratada: true,
    nota:
      "Es **lo primero que se ve cada día**. Aquí sale sin biometría, que es la otra variante: " +
      "la maestra manda y no hay «o». La de la huella tiene su propia escena.",
  },
  {
    id: "b-crear",
    tanda: "B",
    pantalla: "La bóveda · crear",
    estado: "sin bóveda todavía",
    retratada: false,
    nota: "La primera pantalla de la bóveda para quien estrena Esfinge, y no se ha mirado.",
  },
  {
    id: "b-ceremonia",
    tanda: "B",
    pantalla: "La bóveda · clave de recuperación",
    estado: "la ceremonia, tapando todo lo demás",
    retratada: false,
    nota:
      "Tapa la ventana entera y se ve **una vez en la vida** de cada bóveda. Es la que menos " +
      "margen tiene para verse rara.",
  },
  {
    id: "b-seguridad",
    tanda: "B",
    pantalla: "Ajustes · Bóveda · cambiar la maestra",
    estado: "con el medidor de fortaleza",
    retratada: true,
    nota: "El medidor pide aire vertical, que es una de las correcciones que trajo Windows.",
  },

  // ---- Tanda C · cifrar, descifrar y generar ------------------------------
  {
    id: "3-ficheros",
    tanda: "C",
    pantalla: "Cifrar · ficheros",
    estado: "la zona de soltar, vacía",
    retratada: true,
  },
  {
    id: "4-generar",
    tanda: "C",
    pantalla: "Generar",
    estado: "con una contraseña hecha",
    retratada: true,
  },
  {
    id: "c-descifrar",
    tanda: "C",
    pantalla: "Descifrar",
    estado: "con una línea `ESF1` pegada",
    retratada: true,
    nota:
      "La línea se cifra de verdad antes de pegarla: una escrita a mano no abre, y entonces lo " +
      "retratado no sería esta pantalla sino la de un texto que no es un contenedor.",
  },
  {
    id: "c-descifrar-error",
    tanda: "C",
    pantalla: "Descifrar",
    estado: "con la clave equivocada",
    retratada: true,
    nota:
      "Aquí vive el mensaje que la 2.30.0 dejó señalando a otro sitio una tarde entera, y hasta " +
      "hoy no estaba en ninguna captura. Su hermana `.exito` sigue sin salir.",
  },
  {
    id: "c-tanda-de-ficheros",
    tanda: "C",
    pantalla: "Cifrar · ficheros",
    estado: "con una tanda terminada y su barra de progreso",
    retratada: false,
    nota: "La barra de progreso va de `--acento` a propósito, y nadie la ha visto llena.",
  },

  // ---- Tanda D · Ajustes --------------------------------------------------
  ...PESTANAS_DE_AJUSTES.map(
    (etiqueta): Pantalla => ({
      id: idDePestana(etiqueta),
      tanda: "D",
      pantalla: `Ajustes · ${etiqueta}`,
      estado: "la pestaña abierta",
      // «Apariencia» es la que el bucle escrito a mano se dejó fuera; en cuanto
      // las pestañas salen de aquí, se retrata como las demás.
      retratada: true,
    }),
  ),
  {
    id: "6-ajustes-desbloqueo",
    tanda: "D",
    pantalla: "Ajustes · Bóveda",
    estado: "con el interruptor de abrir con el sistema",
    retratada: true,
  },
  {
    id: "d-mcp",
    tanda: "D",
    pantalla: "Ajustes · Agentes",
    estado: "cómo conectarlo, con sus cuatro clientes",
    retratada: true,
    nota:
      "Los cuatro caminos existen porque el genérico falla callado en la mitad de los sitios " +
      "(ADR 0054), y la pantalla que los explica no se ha mirado.",
  },

  // ---- Tanda E · proyectos y compartir ------------------------------------
  {
    id: "9a-proyectos-vacio",
    tanda: "E",
    pantalla: "Proyectos",
    estado: "sin ninguno",
    retratada: true,
  },
  {
    id: "9b-proyectos-creando",
    tanda: "E",
    pantalla: "Proyectos",
    estado: "creando uno",
    retratada: true,
  },
  {
    id: "9c-proyectos-con-uno",
    tanda: "E",
    pantalla: "Proyectos",
    estado: "con uno en la lista",
    retratada: true,
  },
  {
    id: "9g-dentro-del-proyecto",
    tanda: "E",
    pantalla: "Proyectos",
    estado: "con un proyecto abierto, y el título diciéndolo",
    retratada: true,
  },
  {
    id: "9d-llevar-a-otra-boveda",
    tanda: "E",
    pantalla: "La bóveda · llevar una entrada",
    estado: "eligiendo destino",
    retratada: true,
  },
  {
    id: "9e-al-acabar",
    tanda: "E",
    pantalla: "Proyectos · al acabar",
    estado: "con las tres salidas",
    retratada: true,
  },
  {
    id: "9f-entregar",
    tanda: "E",
    pantalla: "Proyectos · entregar una copia",
    estado: "con la contraseña y su aviso",
    retratada: true,
  },
  {
    id: "e-compartir",
    tanda: "E",
    pantalla: "La bóveda · compartir una entrada",
    estado: "con la huella de la otra persona a la vista",
    retratada: false,
    nota:
      "`compartir.tsx` **entero** no tiene ni una captura, y la huella que se enseña antes de " +
      "mandar es lo único que protege del servidor en el primer envío (ADR 0043).",
  },
  {
    id: "e-buzon",
    tanda: "E",
    pantalla: "La bóveda · buzón",
    estado: "con un envío esperando",
    retratada: false,
    nota:
      "Es la fila donde ya se colaron dos fallos publicados —un acceso enseñado como sobre roto, " +
      "y el botón cortado por el margen— y la que `deuda.md` dice que no mide ninguna prueba.",
  },
  {
    id: "e-el-acceso",
    tanda: "E",
    pantalla: "Proyectos · quién tiene acceso",
    estado: "con una persona y su permiso",
    retratada: false,
    nota: "«Solo puede ver» contra «puede ver y escribir» es la distinción que sostiene la ADR 0058.",
  },

  // ---- Tanda F · cuenta y puertas -----------------------------------------
  {
    id: "00-bienvenida",
    tanda: "F",
    pantalla: "La bienvenida",
    estado: "con las dos opciones",
    retratada: true,
  },
  {
    id: "6a-sugerencia",
    tanda: "F",
    pantalla: "La bóveda",
    estado: "con la tarjeta que ofrece el desbloqueo con el sistema",
    retratada: true,
  },
  {
    id: "6d-casilla-al-abrir",
    tanda: "F",
    pantalla: "La bóveda, cerrada",
    estado: "con la casilla «Abrir con Touch ID a partir de ahora»",
    retratada: true,
  },
  {
    id: "7-huella-reposo",
    tanda: "F",
    pantalla: "La bóveda, cerrada",
    estado: "la huella en reposo",
    retratada: true,
  },
  {
    id: "8-huella-esperando",
    tanda: "F",
    pantalla: "La bóveda, cerrada",
    estado: "la huella latiendo, esperando el dedo",
    retratada: true,
  },
  {
    id: "f-asistente-crear",
    tanda: "F",
    pantalla: "Cuenta · crear",
    estado: "el asistente, con la portada",
    retratada: false,
    nota: "De la bienvenida sólo se retrata el primer botón: el asistente que hay detrás no se ve nunca.",
  },
  {
    id: "f-asistente-entrar",
    tanda: "F",
    pantalla: "Cuenta · entrar",
    estado: "pidiendo el código del correo",
    retratada: false,
    nota: "Es la pantalla de cada equipo nuevo, y la que más veces se ve de las tres del asistente.",
  },
  {
    id: "f-asistente-recuperar",
    tanda: "F",
    pantalla: "Cuenta · recuperar",
    estado: "con la clave de recuperación",
    retratada: false,
    nota:
      "Recuperar se hace **en la aplicación y no en la extensión** porque exige volver a envolver " +
      "la bóveda (ADR 0035), así que esta pantalla no tiene equivalente en ningún otro sitio.",
  },
  {
    id: "f-historial-con-entradas",
    tanda: "F",
    pantalla: "Historial",
    estado: "con varias entradas",
    retratada: false,
    nota: "El vacío sí se retrata; la lista llena, que es lo que se ve de verdad al usarlo, no.",
  },

  // ---- Primeros planos ----------------------------------------------------
  // No son pantallas: son piezas miradas a escala real, que es lo único que
  // contesta si un trazo o un glifo se sostiene al tamaño que se va a ver.
  {
    id: "8a-clases",
    tanda: "B",
    pantalla: "La bóveda · la barra de clases",
    estado: "con «Todo» activa",
    retratada: true,
    detalle: true,
  },
  {
    id: "8d-clases-llave",
    tanda: "B",
    pantalla: "La bóveda · la barra de clases",
    estado: "con «Llaves» activa",
    retratada: true,
    detalle: true,
  },
  {
    id: "8g-clases-wifi",
    tanda: "B",
    pantalla: "La bóveda · la barra de clases",
    estado: "con «Wifi» activa",
    retratada: true,
    detalle: true,
  },
  {
    id: "6b-sugerencia-cerca",
    tanda: "F",
    pantalla: "La bóveda · la tarjeta del desbloqueo",
    estado: "el botón de activar, de cerca",
    retratada: true,
    detalle: true,
  },
  {
    id: "6c-sugerencia-tarjeta",
    tanda: "F",
    pantalla: "La bóveda · la tarjeta del desbloqueo",
    estado: "la tarjeta entera",
    retratada: true,
    detalle: true,
  },
  {
    id: "7b-huella-cerca",
    tanda: "F",
    pantalla: "La bóveda, cerrada · la huella",
    estado: "el dibujo a tamaño de pantalla",
    retratada: true,
    detalle: true,
  },
  {
    id: "9h-barra-proyecto",
    tanda: "E",
    pantalla: "La barra de herramientas",
    estado: "con un proyecto abierto",
    retratada: true,
    detalle: true,
  },
  {
    id: "9i-lateral-proyecto",
    tanda: "E",
    pantalla: "La barra lateral",
    estado: "con un proyecto abierto",
    retratada: true,
    detalle: true,
  },
  {
    id: "9j-barra-salir",
    tanda: "E",
    pantalla: "La barra de herramientas",
    estado: "con el botón de salir armado, en su segundo clic",
    retratada: true,
    detalle: true,
  },
  {
    id: "9j-lista-con-abierto",
    tanda: "E",
    pantalla: "La bóveda · la lista",
    estado: "dentro de un proyecto, con la fila llevando más cosas",
    retratada: true,
    detalle: true,
  },
];

/** Las que el recorrido saca hoy. */
export const RETRATADAS = CATALOGO.filter((p) => p.retratada);

/** Lo declarado y todavía sin retratar, que es la deuda a la vista. */
export const PENDIENTES = CATALOGO.filter((p) => !p.retratada);

/** Para que el recorrido pueda negarse a sacar una captura que nadie ha declarado. */
export function estaDeclarada(id: string): boolean {
  return CATALOGO.some((p) => p.id === id && p.retratada);
}
