/**
 * Las candidatas del rediseño de la ventana de Windows (ADR 0086).
 *
 * Es el mismo arnés que el de macOS (`variantes-macos`), con su misma regla: **cada
 * candidata contesta una pregunta distinta** y **ninguna toca `sistema-windows.css`**
 * hasta que alguien elija. La hoja de cada una se inyecta después de cargar y su
 * guion, si lo trae, corre sobre el DOM ya pintado.
 *
 * Aquí el guion pinta menos que allí: en Windows **el marcado no se mueve** —lo
 * decidió el cliente el 2026-12-18—, así que casi todas las candidatas son una hoja y
 * nada más. Un `.js` solo hace falta para lo que una hoja no puede fingir, como el
 * color de acento que cada persona tenga puesto en su Windows.
 */
export const VARIANTES = [
  {
    id: "hoy",
    ronda: 0,
    titulo: "Hoy",
    pregunta: "El punto de partida.",
    porque:
      "Sale por el mismo camino que las demás, con los mismos datos: capturado aparte, se estaría " +
      "comparando una pantalla con otra cosa.",
  },
  // ------------------------------------------------------------------ Tanda A
  //
  // **Las tres del acento comparten gramática** (`a1-acento.css`) y sólo cambian de
  // color: lo que se elige no es un azul, es si Esfinge se pinta con el color que cada
  // persona tenga puesto en su Windows. Por eso hay tres muestras y la tercera es el
  // caso malo a propósito.
  {
    id: "a1-azul",
    ronda: 1,
    juntas: ["a1-acento", "a1-azul"],
    titulo: "El acento de Windows · azul",
    pregunta: "¿El oro de Esfinge, o el color que cada persona tenga puesto en su Windows?",
    porque:
      "Es lo que hace cualquier aplicación de Windows 11: el botón de acción, el interruptor, el " +
      "deslizador, el indicador de la fila elegida y la línea del campo enfocado van del color de " +
      "acento del sistema. Esta muestra es **el azul con el que viene Windows**. Y cambia la " +
      "gramática, no sólo el color: la fila elegida deja de ir teñida y pasa al gris casi invisible " +
      "de WinUI, porque ahora el indicador sí se ve —5,4:1 contra el fondo; el oro daba 1,6—.",
    pega:
      "Esfinge deja de reconocerse por el oro dentro de la ventana en Windows: la marca queda en el " +
      "icono, en las portadas y en el historial vacío. Y es código nuevo: Go tiene que leer el acento " +
      "del sistema y medirlo antes de usarlo.",
    mirar: {
      lista: "La fila elegida: gris, con el indicador azul. Y la marca de la pestaña.",
            cifrar: "El campo enfocado lleva la línea de abajo en azul. El botón de acción, con letra blanca.",
      generar: "El deslizador y el botón de copiar.",
      "ajustes-general": "El interruptor encendido y el botón del aviso.",
    },
  },
  {
    id: "a1-morado",
    ronda: 1,
    juntas: ["a1-acento", "a1-morado"],
    titulo: "El acento de Windows · morado",
    pregunta: "¿Y con otro color cualquiera?",
    porque:
      "La misma candidata con un morado de la paleta de Windows, para ver que no es «Esfinge en " +
      "azul»: sigue a quien la usa. Los tonos claro y oscuro de cada color los calcula Windows; aquí " +
      "van aproximados.",
    mirar: {
      lista: "Lo mismo que con el azul, en el color de otra persona.",
      generar: "El deslizador y el botón de copiar.",
      "ajustes-general": "El interruptor.",
    },
  },
  {
    id: "a1-amarillo",
    ronda: 1,
    juntas: ["a1-acento", "a1-amarillo"],
    titulo: "El acento de Windows · amarillo",
    pregunta: "¿Qué pasa cuando alguien tiene puesto un color que no se lee?",
    porque:
      "El amarillo de la paleta de Windows es el caso malo: con letra blanca encima da **2,3:1** y " +
      "como línea sobre el fondo claro **2,2:1**. Así que lleva **un suelo**: sobre el acento se " +
      "escribe en blanco o en piedra, lo que más contraste dé —aquí piedra, 6,0:1—, y donde el acento " +
      "es una línea y no llega a 3:1, la línea se queda en tinta. Es exactamente lo que ya hace el oro " +
      "hoy: «el oro rellena, la piedra escribe» pasa a ser la regla para cualquier color.",
    pega:
      "WinUI no pone ese suelo: una aplicación de Microsoft con este amarillo escribe en blanco y se " +
      "lee mal. Ponerlo es apartarse del sistema a propósito.",
    mirar: {
      lista: "El indicador de la fila vuelve a la tinta, porque el amarillo ahí no se vería.",
      cifrar: "El botón de acción, con la letra en piedra y no en blanco.",
      generar: "El deslizador y el botón de copiar.",
      "ajustes-general": "El interruptor, con el pomo oscuro.",
    },
  },
  {
    id: "a2-panel-280",
    ronda: 1,
    titulo: "El panel a 280",
    pregunta: "¿Cuánto mide el panel de navegación?",
    porque:
      "Hoy mide 240, que se decidió en noviembre con una letra que salía un 20 % más ancha de lo que " +
      "es en Windows. WinUI abre el suyo a 320. Esta es la intermedia: los nombres largos de un " +
      "proyecto caben sin cortarse y el contenido conserva su columna.",
    mirar: {
      lista: "El ancho del panel, y la lista con 40 píxeles menos.",
    },
  },
  {
    id: "a2-panel-320",
    ronda: 1,
    titulo: "El panel a 320",
    pregunta: "¿Y con la medida de fábrica de WinUI?",
    porque:
      "Es `OpenPaneLength`, lo que mide el panel de Configuración de Windows 11 con la ventana ancha.",
    pega:
      "Con la ventana a 980 —como abre Esfinge— WinUI ya habría plegado el panel: lo abre a partir de " +
      "1008. A este ancho se come un tercio de la ventana.",
    mirar: {
      lista: "Un tercio de la ventana para siete filas, y la lista con 80 píxeles menos.",
    },
  },
  {
    id: "a3-medidas",
    ronda: 1,
    titulo: "Las medidas de WinUI",
    pregunta: "¿Se corrigen los números que se apartan del sistema?",
    porque:
      "Lo que el medidor da por fuera y no es opinable: los campos a 32 de alto y con 10 de relleno " +
      "—medían 30 y 12—, los botones con 11 a los lados, el desplegable de Ajustes a 32, las pestañas " +
      "con 12, los iconos del panel a 16 —había de 18 y de 14— y **las tarjetas de formulario con " +
      "radio 4**, que es el de un control; el 8 que llevan hoy es el de lo que flota.",
    pega: "El radio es lo único que se nota a simple vista: las tarjetas quedan más secas.",
    mirar: {
      lista: "El buscador, dos píxeles más alto, y los iconos del panel.",
      ficha: "La tarjeta de la ficha, con las esquinas de un control.",
      cifrar: "La tarjeta y los campos.",
      generar: "La tarjeta.",
    },
  },
  {
    id: "a4-cabeceras",
    ronda: 1,
    titulo: "El panel como lo dibuja WinUI",
    pregunta: "¿Las cabeceras de grupo y la fila elegida, como en el sistema?",
    porque:
      "En el `NavigationView` la cabecera de un grupo va a 14 y en seminegra, no en pequeño; y la " +
      "fila elegida **no se pone en negrita**: la señalan el fondo y el indicador. Hoy «Bóvedas» y " +
      "«Herramientas» se leen como una nota al margen y la fila elegida cambia de peso.",
    pega: "Las cabeceras pesan más y el panel gana 20 píxeles de alto.",
    mirar: {
      lista: "«Bóvedas» y «Herramientas», y el peso de la fila elegida.",
    },
  },
  {
    id: "a5-pestana",
    ronda: 1,
    titulo: "La pestaña sin relleno",
    pregunta: "¿La pestaña elegida se dice una vez o dos?",
    porque:
      "Hoy lleva relleno **y** marca debajo. En la `SelectorBar` de WinUI sólo hay marca: el fondo " +
      "de la elegida es transparente y las demás van en gris. Es lo mismo que pidió con el botón " +
      "discreto —una afordancia no se dice dos veces—.",
    pega: "Con el oro, la marca va en tinta y lo elegido pierde su único color.",
    mirar: {
      lista: "Las pestañas de clase, encima de la lista.",
      cifrar: "«Cifrar» y «Descifrar», y «Texto» y «Ficheros» dentro de la tarjeta.",
      generar: "El alfabeto.",
    },
  },
  {
    id: "a6-icono",
    ronda: 1,
    titulo: "El icono en la barra de título",
    pregunta: "¿La ventana lleva su icono, como las demás de Windows?",
    porque:
      "El control `TitleBar` pone el icono de la aplicación, de 16, antes del nombre. No es el lockup " +
      "que se quitó de la barra lateral (ADR 0065): es el icono de ventana que lleva cualquier " +
      "programa, y es lo que se busca con el rabillo del ojo al cambiar de ventana.",
    pega: "Es marcado nuevo: entra en los cuatro sistemas y lo esconden los otros tres.",
    mirar: {
      lista: "Arriba a la izquierda, entre el botón de plegar y «Esfinge».",
    },
  },
  // ------------------------------------------------------------------ Tanda B
  //
  // La bóveda. **Aquí sí hay guiones**: tres de las seis proponen marcado —la regla que
  // hoy esconde la lista, las migas del título y el botón de atrás— y una hoja no lo
  // puede fingir. El marcado de la lista junto a la ficha ya es el de los cuatro
  // sistemas desde la ADR 0078; lo que falta en Windows es encenderlo.
  {
    id: "b1-al-lado",
    ronda: 2,
    titulo: "La lista y la ficha, al lado",
    pregunta: "¿Abrir una entrada es irse de la lista?",
    porque:
      "Es lo que macOS tiene desde su Tanda B y lo que en Windows hacen Correo y Configuración " +
      "(la `ListDetailsView` del Community Toolkit): la lista se queda a la izquierda, estrecha, con " +
      "la abierta marcada como la fila del panel. Pasar de una entrada a otra es un clic, y «Nueva», " +
      "buscar y las clases siguen a la vista.",
    pega:
      "A 980 de ancho la ficha se queda en unos 420 píxeles. Y con la ventana estrecha no caben las " +
      "dos: ahí se queda como hoy, con su «← Volver».",
    mirar: {
      ficha: "La lista a la izquierda con la abierta marcada, y la barra de arriba que no se va.",
      estrecha: "Con la ventana estrecha, igual que hoy.",
    },
  },
  {
    id: "b2-migas",
    ronda: 2,
    titulo: "El título dice el camino",
    pregunta: "¿Dónde estoy, y cómo vuelvo?",
    porque:
      "«Personal › Brevo», como la cabecera de cualquier página de Configuración (una " +
      "`BreadcrumbBar`). El nombre de la entrada pasa a ser lo más grande de la pantalla —hoy va a 14, " +
      "como el rótulo de un campo—, y **pulsar «Personal» es volver**, así que «← Volver» y el " +
      "antetítulo dejan de hacer falta.",
    pega:
      "Es marcado nuevo en la barra de herramientas, para los cuatro sistemas. Y un nombre largo se " +
      "corta con puntos suspensivos.",
    mirar: {
      ficha: "El título, y lo que desaparece debajo: «← Volver» y el nombre repetido.",
      estrecha: "Con la ventana estrecha.",
    },
  },
  {
    id: "b4-volver-en-la-barra",
    ronda: 2,
    titulo: "«Volver», en la barra de título",
    pregunta: "¿Dónde va el botón de atrás?",
    porque:
      "En Windows 11 el botón de atrás vive en la barra de título, antes del de plegar el panel " +
      "(`TitleBar`, 40 de ancho), y sólo aparece cuando hay adónde volver. Hoy es un botón del " +
      "contenido con una flecha escrita.",
    pega:
      "Es marcado nuevo en la barra de título. Si eliges la lista al lado, este botón sólo saldría con " +
      "la ventana estrecha.",
    mirar: {
      ficha: "Arriba a la izquierda, antes de las tres rayas. Y la fila de acciones, sin «← Volver».",
    },
  },
  {
    id: "b3-filas",
    ronda: 2,
    titulo: "Las filas, como una lista de Windows",
    pregunta: "¿La lista es una tarjeta con rayas, o filas sueltas?",
    porque:
      "Un `ListView` de WinUI no lleva tarjeta ni filetes: cada fila tiene su radio de 4 y 40 de " +
      "alto, y se tiñe de un gris muy leve al pasar el puntero. Es como se ven las listas de Correo " +
      "o de la Tienda.",
    pega: "Sin el marco, una lista de dos entradas se lee menos como «una cosa»; gana con muchas.",
    mirar: {
      lista: "Las filas, sin tarjeta ni rayas.",
    },
  },
  {
    id: "b5-sin-antetitulo",
    ronda: 2,
    titulo: "Sin «BÓVEDA» encima del título",
    pregunta: "¿El título lleva antetítulo?",
    porque:
      "El antetítulo en versalitas se eligió para macOS (ADR 0077). En Windows una página dice su " +
      "nombre y nada más; de quién cuelga lo dice el panel, con la fila marcada al lado.",
    pega: "Dentro de un proyecto el antetítulo dice «Proyecto», y eso sí distingue: habría que mirarlo ahí.",
    mirar: {
      lista: "El título, solo.",
    },
  },
  {
    id: "b6-nombre",
    ronda: 2,
    titulo: "El nombre de la entrada, más grande",
    pregunta: "¿Qué es lo primero que se lee en una ficha?",
    porque:
      "Hoy el nombre va a 14 en negrita, igual que «Usuario» o «Contraseña», y «Credencial» flota " +
      "debajo como otro bloque. Aquí el nombre va a 20 en seminegra (`SubtitleTextBlock`) y su clase " +
      "pegada debajo, como una leyenda.",
    pega: "Si eliges el título con el camino, el nombre ya está arriba y esto sobra.",
    mirar: {
      ficha: "«Brevo» y «Credencial», encima de la tarjeta.",
    },
  },
  // **Las dos enteras.** Las seis de arriba son piezas, y tres de ellas contestan a lo
  // mismo desde sitios distintos, así que sueltas no se ve cómo queda la pantalla. Es
  // la lección de la ronda 8 de macOS: nadie vio las cuatro a la vez hasta escribirlas.
  {
    id: "b7-lista-y-ficha",
    ronda: 2,
    juntas: ["b1-al-lado", "b6-nombre", "b5-sin-antetitulo", "b4-volver-en-la-barra"],
    titulo: "Entera · lista y ficha",
    pregunta: "¿Cómo queda todo junto si la lista se queda?",
    porque:
      "La lista al lado, el nombre grande encima de su ficha, el título sin antetítulo y, sólo con la " +
      "ventana estrecha, el botón de atrás en la barra de título. Es una `ListDetailsView`: el título " +
      "sigue diciendo «Personal» porque no te has ido de la lista.",
    pega: "Son dos marcados nuevos: la lista encendida en Windows y el botón de atrás.",
    mirar: {
      lista: "El título, solo.",
      ficha: "Lista, ficha y el nombre grande. Sin botón de atrás: la lista está a la vista.",
      estrecha: "Con la ventana estrecha: una columna, y la flecha arriba a la izquierda.",
    },
  },
  {
    id: "b8-el-camino",
    ronda: 2,
    juntas: ["b2-migas", "b5-sin-antetitulo"],
    titulo: "Entera · el camino",
    pregunta: "¿Y si abrir una entrada es entrar en ella?",
    porque:
      "Sin lista al lado: la ficha ocupa la pantalla y el título dice «Personal › Brevo», como una " +
      "página de Configuración. Es la que menos cambia lo de hoy.",
    pega: "Pasar de una entrada a otra sigue siendo volver y entrar.",
    mirar: {
      lista: "El título, solo.",
      ficha: "El camino arriba, y la ficha a todo el ancho.",
      estrecha: "Con la ventana estrecha, lo mismo.",
    },
  },
];

/** Cada ronda declara su título, su entradilla y las pantallas que enseña. */
export const RONDAS = {
  1: {
    titulo: "Windows · Tanda A · el marco, la escala y el acento",
    entradilla:
      "Lo que sale en todas las pantallas, así que decide lo demás. <strong>Cada candidata contesta " +
      "una pregunta distinta y no se excluyen</strong>: se puede decir que sí a varias. La grande es " +
      "la primera —el oro o el color de cada Windows—, y va con tres muestras porque no se elige un " +
      "color, se elige una regla. Dibujado con una letra de las medidas de Segoe: los textos miden " +
      "un 5 % más que en un Windows de verdad.",
    // La ventana de Windows es más estrecha que la de macOS y el recorte de la galería
    // está medido para aquélla: entera, que cabe.
    enteras: true,
    decidir: [
      [
        "El color: ¿el oro, o el de cada Windows?",
        "Recomiendo **el de Windows, con el suelo de contraste, y el oro elegible en Ajustes**. Es lo que " +
          "más acerca la ventana al sistema, y quien quiera a Esfinge en oro lo tiene a un clic.",
      ],
      ["El panel: ¿240, 280 o 320?", "Recomiendo **280**."],
      ["¿Las medidas de WinUI?", "Recomiendo que **sí**: son números, y el radio de las tarjetas."],
      ["¿Las cabeceras y la fila elegida como en WinUI?", "Recomiendo que **sí**."],
      [
        "¿La pestaña sin relleno?",
        "**Sí si eliges el color de Windows**, que le da color a la marca. Con el oro la dejaría como está.",
      ],
      ["¿El icono en la barra de título?", "Recomiendo que **sí**."],
    ],
    pantallas: [
      // **Sin «al arrancar».** Desde la ADR 0077 la aplicación abre en la bóveda, así
      // que esa pantalla es la lista otra vez — salvo en la primera candidata de una
      // pasada, que se encuentra la bóveda sin crear y saldría enfrentada a las demás
      // con otra pantalla. El marco se mira aquí.
      ["lista", "La bóveda", "La pantalla de todos los días, y donde se mira el marco: la barra de título y el panel."],
      ["ficha", "Una ficha", "Dentro de una credencial."],
      ["cifrar", "Cifrar o descifrar", "Con el campo de la clave enfocado."],
      ["generar", "Generar", "El deslizador es donde más acento hay junto."],
      ["ajustes-general", "Ajustes · General", "Un interruptor encendido y un aviso con su botón."],
    ],
  },
  2: {
    titulo: "Windows · Tanda B · la bóveda",
    entradilla:
      "La pantalla donde se vive. Las seis primeras son <strong>piezas sueltas</strong>, y tres de " +
      "ellas —la lista al lado, el camino en el título y «Volver» en la barra— contestan a lo mismo: " +
      "cómo se sale de una entrada. Por eso al final van <strong>dos pantallas enteras</strong>, que " +
      "es lo que de verdad se elige. Dibujado con una letra de las medidas de Segoe.",
    enteras: true,
    decidir: [
      [
        "¿«Lista y ficha» o «El camino»?",
        "Recomiendo **«Lista y ficha»**: es lo que ya tienes en macOS, y pasar de una entrada a otra " +
          "es un clic. Con la lista a la vista, el camino en el título repite lo que la fila marcada ya dice.",
      ],
      [
        "¿«Volver» en la barra de título?",
        "Recomiendo que **sí, y sólo con la ventana estrecha**, que es cuando hay adónde volver.",
      ],
      ["¿El nombre de la entrada más grande?", "Recomiendo que **sí**, si no eliges el camino."],
      ["¿Sin «BÓVEDA» encima del título?", "Recomiendo que **sí** en la personal; dentro de un proyecto lo miramos aparte."],
      ["¿Las filas sueltas, sin tarjeta?", "La dejaría **como está**: con pocas entradas la tarjeta ordena más."],
    ],
    pantallas: [
      ["lista", "La bóveda", "La lista, como se ve al entrar."],
      ["ficha", "Una ficha", "Dentro de una credencial: es donde más cambia."],
      ["estrecha", "Con la ventana estrecha", "A 760 de ancho, con el panel plegado."],
    ],
  },
};

/**
 * Lo que vale mientras una ronda no declare lo suyo. La galería **no** monta con
 * esto —para sin pantallas declaradas—; el recorrido sí lo usa para el «hoy».
 */
export const RESERVA = {
  titulo: "La ventana de Windows: las candidatas",
  entradilla:
    "El «hoy» —marcado en oro— contra las propuestas, en los dos temas. " +
    "<strong>Cada una contesta una pregunta distinta</strong>, no son variaciones del mismo gesto.",
  pantallas: [
    ["marco", "Al arrancar", "Lo primero que se ve al abrir Esfinge. Aquí se mira el marco entero."],
    ["lista", "La bóveda", "Con una entrada dentro, que es la pantalla de todos los días."],
    ["ficha", "Una ficha", "Dentro de una credencial."],
  ],
};
