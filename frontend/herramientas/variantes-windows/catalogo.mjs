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
  // ------------------------------------------------------------------ Tanda C
  //
  // «Cifrar o descifrar» y «Generar». El marcado ya es el de la Tanda C de macOS
  // (ADR 0081) —una sección, el conmutador, el error pegado al campo—, y aquí sale
  // **sin vestir**: lo que se decide es cómo lo pinta Windows.
  {
    id: "c1-tarjeta",
    ronda: 3,
    titulo: "La tarjeta contiene la pantalla",
    pregunta: "¿El aviso y el botón de la acción, dentro de la tarjeta?",
    porque:
      "Hoy la tarjeta lleva los campos, y el aviso, el botón y lo que sale quedan sueltos debajo. " +
      "Aquí la tarjeta es la pantalla entera, con el botón en su pie y a la derecha, que es donde " +
      "WinUI pone lo que se pulsa de una tarjeta. Es lo que elegiste en macOS. **El conmutador " +
      "«Cifrar | Descifrar» se queda fuera y arriba**: en Windows una `SelectorBar` es de la página.",
    pega: "El botón de la acción cambia de lado: hoy está abajo a la izquierda.",
    mirar: {
      cifrar: "La frase, los campos, el aviso y el botón, en una sola tarjeta.",
      resultado: "Lo que sale queda dentro, debajo del botón.",
      "descifrar-error": "El botón, a la derecha y sobre su filete.",
      generar: "La misma tarjeta, con el resultado dentro.",
    },
  },
  {
    id: "c2-segmentado",
    ronda: 3,
    titulo: "Las opciones, en un carril",
    pregunta: "¿Cómo se distingue lo que cambia de pantalla de lo que se elige dentro?",
    porque:
      "Hoy «Texto | Ficheros» y «Qué caracteres» se pintan igual que «Cifrar | Descifrar»: dos barras " +
      "de pestañas, una debajo de otra. En Windows son dos controles: las pestañas cambian la página, " +
      "y dentro del contenido se elige con un `Segmented` —un carril gris con la elegida en blanco, " +
      "el de los Ajustes de PowerToys—. Medidas leídas de su fuente.",
    pega: "Es un tercer aspecto del mismo control en Windows: pestañas, clases de la bóveda y éste.",
    mirar: {
      cifrar: "«Texto | Ficheros», debajo de «Cifrar | Descifrar»: ya no son lo mismo.",
      soltar: "Con «Ficheros» elegida.",
      generar: "«Qué caracteres», con los tres en su carril.",
    },
  },
  {
    id: "c2-radio",
    ronda: 3,
    titulo: "Las opciones, con botones de opción",
    pregunta: "¿O con el control de formulario de toda la vida?",
    porque:
      "La otra respuesta a lo mismo: `RadioButtons`, que es lo que WinUI da para «elige una de " +
      "éstas». El círculo de 20 con su punto de 12, en oro sobre claro como el pulgar del deslizador.",
    pega:
      "«Texto | Ficheros» no elige un valor: cambia lo que hay debajo, y un botón de opción no suele " +
      "hacer eso. En «Qué caracteres» encaja mejor.",
    mirar: {
      cifrar: "«Texto» y «Ficheros», cada uno con su círculo.",
      generar: "«Qué caracteres»: es donde más se parece a un formulario de Windows.",
    },
  },
  {
    id: "c3-medidas",
    ronda: 3,
    titulo: "Las medidas de WinUI",
    pregunta: "¿Las medidas de WinUI que faltan en estas pantallas?",
    porque:
      "Lo que el medidor da por fuera: el deslizador a 32 de alto con el pulgar de 18 —hoy 20 y 20—, " +
      "y **los rótulos de los campos en peso normal**, que es como los lleva un `TextBox`: en WinUI " +
      "la negrita es de los títulos.",
    pega: "Los rótulos sin negrita valen para todos los formularios de Windows, también la bóveda.",
    mirar: {
      cifrar: "«Qué quieres cifrar» y «Clave», sin negrita.",
      generar: "El deslizador, con más aire, y «Qué caracteres» y «Longitud» sin negrita.",
    },
  },
  {
    id: "c4-avisos",
    ronda: 3,
    titulo: "Los avisos, en su barra",
    pregunta: "¿Un aviso es una línea de color o una barra?",
    porque:
      "Hoy el aviso es texto ámbar suelto. En WinUI es un `InfoBar`: fondo teñido, borde, 48 de alto, " +
      "el icono a la izquierda y **el mensaje en el color del texto**, que se lee mejor que el ámbar. " +
      "El error pegado al campo se queda como está: eso es validación, no un aviso.",
    pega: "Pesa más en la pantalla. Y Ajustes tiene los mismos avisos: allí se decide en su tanda.",
    mirar: {
      cifrar: "«Si pierdes la clave…», debajo de la tarjeta.",
      resultado: "El aviso y «Copiado al portapapeles», cada uno en su barra.",
      "descifrar-error": "El error de la clave sigue siendo texto rojo bajo su campo.",
    },
  },
  {
    id: "c5-ficheros",
    ronda: 3,
    titulo: "Los ficheros",
    pregunta: "¿La zona con un dibujo, y un aspa para quitar cada fichero?",
    porque:
      "La zona de soltar lleva hoy un carácter de flecha que cada letra dibuja a su manera; aquí es un " +
      "dibujo. Y cada fichero es una fila de lista de WinUI, de 40, con **un aspa** en vez de la " +
      "palabra «Quitar» subrayada.",
    pega: "Son dos dibujos nuevos en el marcado, en los cuatro sistemas.",
    mirar: {
      soltar: "El dibujo de la zona, centrado.",
      ficheros: "Las filas y el aspa de cada una.",
    },
  },
  {
    id: "c6-resultado",
    ronda: 3,
    titulo: "Copiar, dentro del resultado",
    pregunta: "¿«Copiar» como dibujo dentro del campo, igual que el ojo de la clave?",
    porque:
      "Hoy el resultado es una caja gris con «Copiar» en oro debajo, así que al cifrar hay dos botones " +
      "de oro a la vista. Aquí lo que sale es un campo de sólo lectura y copiar va dentro, a la " +
      "derecha, con su dibujo —lo que pediste para la ficha de la bóveda—.",
    pega:
      "«Copiar» deja de ser el botón que más se ve, y es lo que casi siempre se hace con el " +
      "resultado. Al cifrar ya se copia solo; al generar, no.",
    mirar: {
      resultado: "El dibujo de copiar, arriba a la derecha del campo. Un solo botón de oro.",
      generar: "La contraseña en su campo, y los otros tres botones debajo.",
    },
  },
  {
    id: "c7-anchos",
    ronda: 3,
    titulo: "Cada campo, lo que pide",
    pregunta: "¿La clave a 320, en vez de a todo lo ancho?",
    porque:
      "Hoy la clave y su medidor miden los 630 de la tarjeta. Una clave son veinte caracteres: a 320 " +
      "—el ancho de un campo en los Ajustes de Windows 11— se lee como lo que es. Lo elegiste en macOS. " +
      "El campo grande y el deslizador se quedan enteros.",
    pega: "Ninguna que yo vea.",
    mirar: {
      cifrar: "La clave y su medidor, más cortos que el campo de arriba.",
      "descifrar-error": "El error sigue a todo lo ancho, debajo de la clave.",
    },
  },
  {
    id: "c8-entera",
    ronda: 3,
    juntas: ["c1-tarjeta", "c2-segmentado", "c3-medidas", "c4-avisos", "c5-ficheros", "c6-resultado", "c7-anchos"],
    titulo: "Entera · todo junto",
    pregunta: "¿Cómo quedan las siete a la vez?",
    porque:
      "La tarjeta con todo dentro, las opciones en su carril, las medidas de WinUI, los avisos en su " +
      "barra, los ficheros con sus dibujos, copiar dentro del campo y la clave a 320. Sueltas no se ve " +
      "cómo queda la pantalla.",
    pega: "Las de cada pieza.",
    mirar: {
      cifrar: "La pantalla entera.",
      resultado: "Después de cifrar.",
      soltar: "Los ficheros, sin ninguno.",
      ficheros: "Con una tanda.",
      "descifrar-error": "El error.",
      generar: "Generar.",
    },
  },
  // ------------------------------------------------ Tanda C · la tarjeta que pide algo
  //
  // **Estas tres sí se excluyen**: contestan a la misma pregunta. Salió al medir, con
  // los avisos ya en su barra (ADR 0089): la tarjeta `.peligro` —aprobar a un agente,
  // un navegador que pide permiso, los iconos— era el único aviso que seguía con el
  // aspecto de antes.
  {
    id: "c9-barra",
    ronda: 4,
    titulo: "La tarjeta entera, como una barra",
    pregunta: "¿La tarjeta que pide algo se viste como los demás avisos?",
    porque:
      "Es lo que en WinUI es una `InfoBar` con título, mensaje y su botón debajo: **fondo teñido de " +
      "aviso, un solo icono arriba a la izquierda y el mensaje en el color del texto**. Deja un solo " +
      "aspecto de aviso en Windows, y se ve de lejos que esa tarjeta no es un ajuste más.",
    pega:
      "Es la tarjeta más mirada del producto y cambia de cara. Sobre el fondo crema **el botón de oro " +
      "se distingue menos** (1,53 contra 1,68 sobre blanco; lo que lo separa es su borde), y hay dos " +
      "parejas de texto nuevas que medir en Go: salen a 9,87 y 9,37, de sobra.",
    mirar: {
      "pe-agente": "La pregunta de un agente, sobre la bóveda: un icono, el título en seminegra y el mensaje en negro.",
      "pe-varias": "Tres a la vez: se separan por su caja, no por un filete.",
      "pe-iconos": "En Ajustes, encima de las pestañas.",
    },
  },
  {
    id: "c9-dentro",
    ronda: 4,
    titulo: "Tarjeta normal, con la barra dentro",
    pregunta: "¿O la tarjeta se queda blanca y lo que avisa es el mensaje?",
    porque:
      "La tarjeta pierde el filete y pasa a ser una tarjeta como las demás; el mensaje de dentro va en " +
      "su barra, **idéntica a las de Ajustes y Cifrar**. El botón de oro sigue sobre blanco.",
    pega:
      "Es una caja dentro de otra, que es por lo que la frase de Touch ID se quedó como texto. Y sin " +
      "el filete, la tarjeta que pide permiso se parece más a una tarjeta cualquiera.",
    mirar: {
      "pe-agente": "La barra crema dentro de la tarjeta blanca.",
      "pe-varias": "La de la válvula no lleva aviso, así que se queda en una tarjeta lisa.",
      "pe-iconos": "La barra entre el título y la nota.",
    },
  },
  {
    id: "c9-tinta",
    ronda: 4,
    titulo: "Como hoy, con el mensaje en negro",
    pregunta: "¿O sólo se cambia el color de la frase?",
    porque:
      "El cambio más pequeño: la tarjeta conserva su filete ámbar, y el mensaje deja de ir escrito en " +
      "ámbar —se queda en ámbar su icono—. Es la regla de las barras nuevas, **el color del estado es " +
      "del icono y no de la frase**, sin tocar la forma.",
    pega: "Siguen siendo dos formas de avisar en Windows: la barra con fondo y la tarjeta con filete.",
    mirar: {
      "pe-agente": "La frase se lee mejor en negro; el filete y el icono siguen diciendo «aviso».",
      "pe-varias": "Igual que hoy, salvo la frase.",
      "pe-iconos": "Igual que hoy, salvo la frase.",
    },
  },

  // --- Tanda D · Ajustes (ronda 5) ------------------------------------------------
  //
  // Contra el patrón de Configuración de Windows 11 y las medidas de `SettingsCard` y
  // `SettingsExpander` del Windows Community Toolkit, que están cosechadas en
  // `internal/tema/testdata/winui/ajustes.tsv`. Las siete se pueden elegir sueltas.
  {
    id: "d1-medidas",
    ronda: 5,
    titulo: "Las medidas de la tarjeta",
    pregunta: "¿La tarjeta de ajuste toma las medidas de WinUI?",
    porque:
      "Relleno de **16** en vez de 12, y el nombre y su descripción **pegados**, con la descripción a " +
      "12/16. Una tarjeta de dos líneas pasa de 76 a los **68** de `SettingsCardMinHeight`, y todas " +
      "miden lo mismo tengan o no descripción. Es lo único de Ajustes que el medidor da hoy por fuera.",
    pega: "Las pestañas quedan algo más compactas: cada tarjeta con descripción pierde 8 de alto.",
    mirar: {
      "aj-general": "Las tres primeras tarjetas miden lo mismo; hoy la de «Aspecto» es más baja que las otras.",
      "aj-boveda": "Donde más tarjetas hay: la descripción va pegada a su nombre.",
    },
  },
  {
    id: "d2-cabecera",
    ronda: 5,
    titulo: "El interruptor de la sección, como las demás",
    pregunta: "¿La tarjeta de «El navegador» y «Agentes de IA» se iguala al resto?",
    porque:
      "Hoy es otra anatomía: el nombre en **seminegra** y la descripción a 14. En Configuración la " +
      "tarjeta de arriba —«Bluetooth», con su interruptor— es una `SettingsCard` más: nombre en peso " +
      "normal, descripción a 12 y el icono a 20 del texto.",
    pega: "Pierde algo de peso la tarjeta que enciende la sección entera; la sigue distinguiendo su icono.",
    mirar: {
      "aj-navegador": "La primera tarjeta, al lado de las de debajo.",
      "aj-agentes": "La primera tarjeta.",
    },
  },
  {
    id: "d3-textos",
    ronda: 5,
    titulo: "Lo que va suelto, en letra pequeña",
    pregunta: "¿Las explicaciones de entre las tarjetas bajan a texto secundario?",
    porque:
      "La frase de debajo de un interruptor y la nota de debajo de una lista van hoy a 14 y con aire, " +
      "al peso de una tarjeta. En Configuración eso es **texto secundario**: 12/16, apagado y pegado a " +
      "lo que explica. Se lee primero lo que se puede tocar.",
    pega:
      "Son frases que una ficha obliga a decir (lo que protege, lo que sale por el canal): se leen " +
      "enteras, pero **más pequeñas**. Y es una pareja de color por medir: el apagado sobre el fondo de la página.",
    mirar: {
      "aj-navegador": "Las dos frases de debajo de la primera tarjeta.",
      "aj-agentes": "La frase de debajo del interruptor y la última, bajo el registro.",
      "aj-cuenta": "«Al olvidar uno…», bajo la lista de equipos.",
    },
  },
  {
    id: "d4-listas",
    ronda: 5,
    titulo: "Las listas, una tarjeta con filas",
    pregunta: "¿Una lista es una sola tarjeta con sus filas?",
    porque:
      "Los equipos de la cuenta y el registro son hoy **una tarjeta por fila**, de 76 cada una. En WinUI " +
      "son los renglones de un `SettingsExpander`: una tarjeta, filas de 52 y una línea entre ellas. Y " +
      "las dos listas de Navegador, que hoy son **otra cosa** —fondo de página, el nombre en negrita y " +
      "«Retirar» como texto pelado—, pasan a ser lo mismo, con su cabecera de sección y un botón de verdad.",
    pega: "Las filas quedan más prietas: 52 en vez de 76. Con cinco apuntes en el registro, se gana media pantalla.",
    mirar: {
      "aj-cuenta": "«Equipos con tu cuenta»: tres filas en una tarjeta.",
      "aj-agentes": "«Lo que ha salido de la bóveda».",
      "aj-navegador": "«Navegadores permitidos» y «Sitios en los que no se ofrece guardar».",
    },
  },
  {
    id: "d5-servidor",
    ronda: 5,
    titulo: "«Tu servidor», en su tarjeta",
    pregunta: "¿«Tu servidor» va dentro de una tarjeta?",
    porque:
      "Es el único bloque de Ajustes **sin tarjeta**: la cabecera y el campo van sueltos sobre el fondo. " +
      "Como un `SettingsExpander` abierto: la cabecera con su icono, una línea, y debajo lo que se rellena.",
    pega: "El aviso de dentro es una barra dentro de una tarjeta, como pasa en Cifrar.",
    mirar: {
      "aj-cuenta": "Al final de la pestaña.",
    },
  },
  {
    id: "d6-acerca",
    ronda: 5,
    titulo: "«Acerca de», como en Windows",
    pregunta: "¿«Acerca de» lleva el icono, la versión y las actualizaciones en una ficha?",
    porque:
      "Es como lo lleva una aplicación de Windows: **el icono, el nombre y de quién es** a un lado y " +
      "**la versión** al otro; debajo, en la misma tarjeta, buscar actualizaciones y las licencias. Hoy " +
      "la versión vive en una tarjeta de arriba que se llama «Esfinge 2.0.3».",
    pega:
      "**Toca la ADR 0082**, que quitó la marca de Ajustes: aquí vuelve el icono de la aplicación, en " +
      "su ficha. Es marcado nuevo en los cuatro sistemas, y tres rótulos que cambian («Actualizaciones», «Iconos», «Versión»).",
    mirar: {
      "aj-general": "Abajo: una ficha con tres renglones. Arriba quedan dos tarjetas.",
    },
  },
  {
    id: "d7-iconos",
    ronda: 5,
    titulo: "Cada ajuste, con su icono",
    pregunta: "¿Cada tarjeta lleva un icono delante?",
    porque:
      "En Configuración casi todas las tarjetas llevan uno, y es lo que hace que una página de ajustes " +
      "se recorra con la vista. **Los dibujos de la maqueta son prestados** de los que ya hay en la " +
      "ventana, sólo para ver el efecto.",
    pega:
      "Es lo más caro de la ronda: **unos veinticinco dibujos** que cosechar de Fluent y elegir uno a " +
      "uno, y marcado en los cuatro sistemas. Y un icono que no dice nada es ruido: en las filas de las listas no irían.",
    mirar: {
      "aj-general": "Tres tarjetas con icono.",
      "aj-boveda": "La pestaña más larga.",
    },
  },
  {
    id: "d8-entera",
    ronda: 5,
    titulo: "Entera · todo menos los iconos",
    juntas: ["d1-medidas", "d2-cabecera", "d3-textos", "d4-listas", "d5-servidor", "d6-acerca"],
    pregunta: "¿Y todo junto?",
    porque: "Las seis primeras a la vez, para ver las cinco pestañas como quedarían. Los iconos van aparte porque son otra decisión.",
    pega: "La suma de las anteriores.",
    mirar: {
      "aj-general": "Las medidas y «Acerca de».",
      "aj-cuenta": "La lista de equipos, la nota pequeña y «Tu servidor» en su tarjeta.",
      "aj-boveda": "Las medidas.",
      "aj-navegador": "La cabecera, las frases y las dos listas.",
      "aj-agentes": "La cabecera, la frase y el registro.",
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
  3: {
    titulo: "Windows · Tanda C · cifrar o descifrar, y generar",
    entradilla:
      "Por donde abre la aplicación para quien no usa la bóveda. El marcado ya es el que elegiste en " +
      "macOS —una sección, el conmutador, el error junto a la clave— y en Windows sale <strong>sin " +
      "vestir</strong>. Las ocho primeras son <strong>piezas sueltas</strong>, y dos de ellas —el " +
      "carril y los botones de opción— contestan a lo mismo. Al final va <strong>la pantalla " +
      "entera</strong> con las que recomiendo. Dibujado con una letra de las medidas de Segoe.",
    enteras: true,
    decidir: [
      [
        "¿La tarjeta contiene la pantalla?",
        "Recomiendo que **sí**: hoy el aviso y el botón quedan sueltos entre la tarjeta y el resultado.",
      ],
      [
        "¿Las opciones de dentro: carril, botones de opción, o como están?",
        "Recomiendo **el carril**: es lo que distingue «Texto | Ficheros» de «Cifrar | Descifrar», y " +
          "sirve igual para «Qué caracteres».",
      ],
      ["¿Las medidas de WinUI?", "Recomiendo que **sí**, con los rótulos sin negrita en todos los formularios."],
      ["¿Los avisos en su barra?", "Recomiendo que **sí**: el mensaje en el color del texto se lee mejor."],
      ["¿Los ficheros con su dibujo y su aspa?", "Recomiendo que **sí**."],
      [
        "¿«Copiar» dentro del resultado?",
        "Recomiendo que **sí**, es lo que pediste en la bóveda; lo que cuesta es que deja de ser el botón de oro.",
      ],
      ["¿La clave a 320?", "Recomiendo que **sí**, como en macOS."],
    ],
    pantallas: [
      ["cifrar", "Cifrar un texto", "Con el texto y la clave puestos."],
      ["resultado", "El resultado", "Después de cifrar."],
      ["soltar", "Ficheros, sin ninguno", "La zona de soltar."],
      ["ficheros", "Ficheros, con una tanda", "Con dos ficheros elegidos."],
      ["descifrar-error", "Descifrar, con la clave mal", "El error, junto a la clave."],
      ["generar", "Generar", "El alfabeto, el deslizador y lo que sale."],
    ],
  },
  4: {
    titulo: "Windows · Tanda C · la tarjeta que pide algo",
    entradilla:
      "Con los avisos ya en su barra, queda uno con el aspecto de antes: <strong>la tarjeta que pide " +
      "algo</strong> —aprobar a un agente, un navegador que pide permiso, los iconos—, con su filete " +
      "ámbar a la izquierda y la frase escrita en ámbar. <strong>Estas tres sí se excluyen</strong>: " +
      "es una sola pregunta. <strong>Y «hoy» tiene un defecto que arreglan las tres</strong>: en la " +
      "banda de arriba la tarjeta no tiene relleno —el título toca el borde de arriba y los botones " +
      "el de abajo— y no cae en la columna de la página. Dibujado con una letra de las medidas de Segoe.",
    enteras: true,
    decidir: [
      [
        "¿Cómo avisa la tarjeta que pide algo: como una barra entera, con la barra dentro, sólo la frase en negro, o como está?",
        "Recomiendo **la barra entera**: deja un solo aspecto de aviso y es lo que más se ve cuando un " +
          "agente pregunta. Si prefieres no cambiarle la cara, **la frase en negro** conserva su forma. " +
          "«Como está» también vale, pero el relleno de la banda habría que arreglarlo igual.",
      ],
    ],
    pantallas: [
      ["pe-agente", "Un agente pide una contraseña", "Sale arriba, en la pantalla donde estés. Aquí, sobre la bóveda."],
      ["pe-varias", "Tres a la vez", "Un navegador pide permiso, un agente pide un código y hay un permiso que no caduca."],
      ["pe-iconos", "El aviso de los iconos", "En Ajustes, la primera vez."],
    ],
  },
  5: {
    titulo: "Windows · Tanda D · Ajustes",
    entradilla:
      "Ajustes, contra el patrón de <strong>Configuración de Windows 11</strong> y las medidas de sus " +
      "tarjetas, leídas del fuente. La estructura ya era la buena —pestañas arriba, tarjetas con el " +
      "control a la derecha—; lo que se aparta es <strong>de detalle y de coherencia</strong>: hay tres " +
      "anatomías de tarjeta, dos de lista y un bloque sin tarjeta. <strong>Las siete se pueden elegir " +
      "sueltas</strong>; la última las junta. Dibujado con una letra de las medidas de Segoe y con " +
      "datos de ejemplo.",
    enteras: true,
    decidir: [
      [
        "¿Entran las medidas de WinUI en la tarjeta de ajuste?",
        "Recomiendo que **sí**: es lo que el medidor da por fuera y hace que todas las tarjetas midan lo mismo.",
      ],
      [
        "¿La tarjeta con el interruptor de la sección se iguala a las demás?",
        "Recomiendo que **sí**: hoy es una anatomía aparte sin motivo.",
      ],
      [
        "¿Las explicaciones sueltas bajan a letra pequeña?",
        "Recomiendo que **sí**, sabiendo que son frases que hay que decir: se quedan enteras, más pequeñas.",
      ],
      [
        "¿Las listas pasan a ser una tarjeta con filas?",
        "Recomiendo que **sí**: es lo que más cambia la pestaña de Navegador, que es la peor resuelta hoy.",
      ],
      ["¿«Tu servidor» va en su tarjeta?", "Recomiendo que **sí**."],
      [
        "¿«Acerca de» lleva el icono y la versión?",
        "**Es tuya**: lo natural en Windows es que sí, pero devuelve el icono a Ajustes, de donde lo quitaste.",
      ],
      [
        "¿Cada ajuste lleva su icono?",
        "Recomiendo **dejarlo para más adelante**: es lo que más cuesta y lo que menos arregla. Si te gusta, lo hago en su propia versión.",
      ],
    ],
    pantallas: [
      ["aj-general", "General", "El aspecto, las actualizaciones y «Acerca de»."],
      ["aj-cuenta", "Cuenta", "Con cuenta, tres equipos y el bloque del servidor."],
      ["aj-boveda", "Bóveda", "La pestaña con más tarjetas."],
      ["aj-navegador", "Navegador", "Con dos navegadores permitidos y dos sitios excluidos."],
      ["aj-agentes", "Agentes", "Con el canal abierto y cinco apuntes en el registro."],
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
