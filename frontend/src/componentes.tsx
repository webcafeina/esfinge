import { createElement, useEffect, useLayoutEffect, useRef, useState, type ReactNode } from "react";
import {
  esfinge,
  ventana,
  type Avance,
  type Fuerza,
  type Novedad,
  type Orden,
} from "./puente";
import { ICONOS_FLUENT } from "./iconos-fluent";
import { ICONOS_BREEZE } from "./iconos-breeze";
import { ICONOS_YARU, type NodoYaru } from "./iconos-yaru";
import { esGnome, esKde, esWindows } from "./plataforma";

// La marca se importa **en crudo desde build/**, donde vive el resto del dibujo
// de la casa, y no se copia a frontend/: una segunda copia del logotipo es
// exactamente lo que este proyecto ya ha pagado caro tres veces —el icono del
// volumen y el del documento salieron los dos de duplicar sin querer—.
//
// Va en línea y no como <img> porque así hereda «currentColor», que es lo que
// permite que la misma pieza sea la tinta en el lockup y el filete en el vacío
// del historial. Ver build/marca.svg, que explica cómo está dibujada.
import marcaSVG from "../../build/marca.svg?raw";
// El monograma —inicial y tinte de cada sitio— vive en un módulo sin React desde
// la 2.20.0, porque **lo usa también el panel de la extensión** y tiene que dar el
// mismo color en los dos sitios. Se reexporta para que nada más cambie aquí.
import { dominioDe, inicialDe, tinteDe } from "./monograma";
export { dominioDe, inicialDe, tinteDe };

/**
 * Marca dibuja la esfinge, monocroma y del color que herede.
 *
 * El tamaño se pasa en píxeles; el grosor del trazo lo puede ajustar el CSS de
 * cada sitio, porque en el SVG es un atributo y no está clavado.
 */
export function Marca({ lado, clase }: { lado: number; clase?: string }) {
  return (
    <span
      className={clase ? `marca-esfinge ${clase}` : "marca-esfinge"}
      style={{ width: lado, height: lado }}
      dangerouslySetInnerHTML={{ __html: marcaSVG }}
    />
  );
}

/**
 * BarraLateral es la navegación de la ventana, a la izquierda.
 *
 * Es la estructura de cualquier aplicación de macOS con secciones —Ajustes,
 * Correo, App Store—: una columna con las secciones, la activa resaltada, y lo
 * que configura la aplicación separado abajo del todo.
 *
 * Arriba queda un hueco vacío a propósito: es el de los semáforos. Como la
 * ventana no tiene barra de título, los botones del sistema caen ahí encima.
 *
 * **Y aquí vive la marca** (ADR 0021): el lockup de Esfinge debajo de ese hueco
 * y la firma de la casa al fondo. Ninguna de las dos es interactiva, y eso no es
 * pereza sino dos decisiones:
 *
 * - `.lateral` es zona de arrastre de la ventana. Un enlace ahí obligaría a
 *   marcarlo `no-drag` y dejaría una tira muerta justo donde la gente agarra la
 *   ventana. El enlace a la casa va en la ficha de Ajustes, que no tiene ese
 *   problema.
 * - Las pruebas localizan las secciones con «.lateral + getByRole("button")».
 *   Un botón o un enlace de más aquí rompería ese localizador en todo el fichero
 *   de pruebas, y hay una prueba que cuenta cuántos hay. **Son siete**:
 *   cinco secciones más MCP y Ajustes, y ocho con un proyecto abierto. Las
 *   cabeceras de grupo **no son botones**, así que no entran en esa cuenta.
 *
 * **La fila de la bóveda dice si está abierta o cerrada** con un candado pequeño
 * a la derecha, apagado como los iconos, que lo pidió el cliente con la 2.24.3.
 * Va marcado como decorativo y el estado se dice en el `title`: si entrara en el
 * nombre accesible, la sección dejaría de llamarse «Personal» para quien la busca
 * por su nombre —las pruebas, y quien usa un lector de pantalla—. Sin bóveda
 * creada no sale nada: no hay nada que esté abierto ni cerrado.
 */
export function BarraLateral<T extends string>({
  valor,
  alCambiar,
  version,
  bovedaAbierta,
  nombreDelProyecto = "",
  saliendo = false,
  alSalirDelProyecto = () => {},
  compacto = false,
}: {
  valor: T;
  alCambiar: (v: T) => void;
  version: string;
  /** null: no hay bóveda. */
  bovedaAbierta?: boolean | null;
  /** El proyecto abierto (ADR 0050); vacío es la bóveda personal. */
  nombreDelProyecto?: string;
  /** Alguien ha pedido salir del proyecto y falta el segundo clic. */
  saliendo?: boolean;
  /** «Personal» con un proyecto abierto es salir de él: dos clics, como el botón. */
  alSalirDelProyecto?: () => void;
  /**
   * El panel está plegado y de cada fila solo se ve su icono.
   *
   * Lo único que cambia aquí es que **el nombre pasa al `title`**: esconder el
   * rótulo lo hace el CSS, que es quien sabe en qué sistema se pliega. Sin esto,
   * una columna de ocho dibujos no dice adónde lleva ninguno.
   */
  compacto?: boolean;
}) {
  const conProyecto = nombreDelProyecto !== "";
  const candado = (abierta: boolean) => (
    <span className="estado-boveda" data-abierta={abierta ? "si" : "no"} aria-hidden="true">
      <Icono nombre={abierta ? "candado-abierto" : "candado-cerrado"} />
    </span>
  );

  const fila = (v: string, etiqueta: string) => {
    // Con un proyecto abierto, el candado y la marca son de su fila y no de la personal.
    const esLaBoveda = v === "boveda" && !conProyecto && bovedaAbierta != null;
    const paraSalir = v === "boveda" && conProyecto;
    return (
      <button
        key={v}
        onClick={() => (paraSalir ? alSalirDelProyecto() : alCambiar(v as T))}
        aria-current={v === valor && !paraSalir ? "page" : undefined}
        className={paraSalir && saliendo ? "armada" : undefined}
        title={
          paraSalir
            ? `Salir de «${nombreDelProyecto}» y volver a tu bóveda`
            : esLaBoveda
              ? bovedaAbierta
                ? "La bóveda está abierta"
                : "La bóveda está cerrada"
              : compacto
                ? etiqueta
                : undefined
        }
      >
        <Icono nombre={v} />
        {/* El nombre accesible es el rótulo a secas, y la segunda línea va
            `aria-hidden`: hay pruebas, y lectores de pantalla, que localizan la
            sección por él. Lo de debajo lo dice también el botón de la barra. */}
        <span className="rotulo">
          {etiqueta}
          {paraSalir && saliendo && (
            <span className="pie-de-fila" aria-hidden="true">
              Otra vez para salir
            </span>
          )}
        </span>
        {esLaBoveda && candado(bovedaAbierta)}
      </button>
    );
  };

  return (
    <aside className="lateral">
      <div className="semaforos" />

      {/* **Dos grupos con cabecera**, elegido por el cliente el 2026-12-10 sobre la
          galería de la Tanda A. Seis filas seguidas no dicen en qué parte del
          programa estás, y agruparlas cuesta dos filas de alto.

          **Arriba van las dos bóvedas y el grupo se llama «Bóvedas»**, en plural, y
          por eso la personal se llama aquí **«Personal»**: con el grupo diciendo
          «Bóveda» y una fila debajo diciendo lo mismo, la palabra salía dos veces,
          una encima de la otra. Así el grupo son las bóvedas y dentro están la tuya
          y las de proyecto, que es como funciona esto desde la ADR 0050.

          **Y el Historial va con las herramientas, no con las bóvedas**, que es
          donde estaba en la primera maqueta y era un error: esa pantalla registra lo
          que hacen Cifrar y Descifrar, y **la bóveda no escribe en ella nunca** —es
          regla absoluta, `credenciales-dashlane.csv` ahí sería una señal de tráfico
          apuntando a lo que alguien acaba de exportar en claro—.

          Las cabeceras son `<p>` y no encabezados a propósito: la barra lateral va
          **antes** que la barra de herramientas en el marcado, así que un `h2` aquí
          quedaría por delante del `h1` del título y el documento se leería al revés. */}
      <nav aria-label="Secciones">
        <p className="grupo-lateral">Bóvedas</p>
        {fila("boveda", "Personal")}
        {fila("proyectos", "Proyectos")}
        {/* **El proyecto abierto tiene su fila, debajo de «Proyectos»** (ADR 0083).
            Antes se marcaba «Personal» con su nombre en pequeño, y lo que se leía es
            que estabas en la tuya. */}
        {conProyecto && (
          <button
            onClick={() => alCambiar("boveda" as T)}
            aria-current={valor === "boveda" ? "page" : undefined}
            className="proyecto-abierto"
            title={`La bóveda de «${nombreDelProyecto}» está abierta`}
          >
            <Icono nombre="proyectos" />
            <span className="rotulo">
              <span className="corto">{nombreDelProyecto}</span>
            </span>
            {candado(true)}
          </button>
        )}

        <p className="grupo-lateral">Herramientas</p>
        {/* **Una fila para las dos** (Tanda C, 2026-12-14): dentro hay un
            conmutador. El rótulo y el título dicen lo mismo, que es la regla de
            la ADR 0077. */}
        {fila("cifrar", "Cifrar o descifrar")}
        {fila("generar", "Generar")}
        {fila("historial", "Historial")}
      </nav>

      {/* **MCP va encima de Ajustes y lleva al mismo panel.** Lo pidió así el cliente
          el 2026-10-08, después de que instalarlo en Claude Code fallara por una
          bandera que faltaba: lo que no se encuentra no se usa, y quien quiere
          conectar su agente no se le ocurre mirar en Ajustes. Las dos filas abren la
          misma pantalla y **cada una se queda marcada**, que es lo que dice por dónde
          se entró; si no, el clic parecería no haber hecho nada. */}
      <nav className="abajo" aria-label="Configuración">
        {fila("mcp", "MCP")}
        {fila("ajustes", "Ajustes")}
      </nav>

      {/* **Al pie va el número de versión y nada más** (ADR 0065). Aquí estaban el
          lockup de Esfinge arriba y la firma «Webcafeína ▍ versión» abajo; el cliente
          los vio en la galería del 2026-11-19 y los quitó de los cuatro sistemas. Lo
          que se queda es lo único de ese pie que sirve para algo: **la versión es lo
          primero que se pregunta cuando algo va raro**, y en Ajustes hay que ir a
          buscarla. La marca sigue en el icono de la ventana, en las portadas y en el
          historial vacío. */}
      <p className="version">{version || "…"}</p>
    </aside>
  );
}

/**
 * Firma es quién hizo esto y qué versión es: «Webcafeína ▍ 2.11.0».
 *
 * El glifo de bloque es el de la casa —el mismo del pie del LÉEME del DMG, del
 * README y de la línea de comandos, donde vive en Go como `salida.GlifoBarra`—
 * pero aquí hace de separador entre el nombre y la versión, que es lo que se
 * pidió al ver la 2.11.0. Se repite en vez de pedírselo a Go porque es un
 * rótulo, no un dato: cruzar el puente por dos cadenas constantes es un viaje
 * para nada.
 *
 * **La versión estaba solo en Ajustes**, que es un sitio al que hay que ir. Aquí
 * se ve siempre, y es lo primero que se pregunta cuando algo va raro.
 *
 * El glifo va marcado como decorativo para que quien lea la pantalla en voz alta
 * no oiga el nombre del carácter de bloque en medio de la frase.
 */
export function Firma({ version }: { version: string }) {
  return (
    <p className="firma">
      Webcafeína
      <span className="barra" aria-hidden="true">
        ▍
      </span>
      {version || "…"}
    </p>
  );
}

/**
 * Icono dibuja los glifos de la barra lateral.
 *
 * Van en SVG y no como emoji ni como SF Symbols. Los emoji son de color y
 * desentonan —las aplicaciones del sistema usan trazo monocromo— y de los SF
 * Symbols ya se sabe lo que pasa: no se puede comprobar desde CSS si la fuente
 * está, y cuando no lo está salen cuadrados vacíos. Dibujarlos es lo único que
 * se ve igual en los tres sistemas.
 */
/**
 * Pinta un nodo de un icono nativo, con sus atributos y lo que lleve dentro.
 *
 * Genérica a propósito: lo que viene del escritorio son `<path>`, `<rect>` y
 * `<g transform>` anidados, y escribir un caso por etiqueta sería la forma de
 * que el día que Yaru use un `<circle>` se dibuje de menos sin que nada avise.
 * El cosechador ya se niega a traer lo que no sabe tratar, así que aquí lo que
 * llega se pinta.
 */
function pintarNodo(n: NodoYaru, i: number): ReactNode {
  return createElement(
    n.t,
    { key: i, ...enReact(n.a) },
    n.h ? n.h.map(pintarNodo) : undefined,
  );
}

/**
 * Los nombres de atributo como los quiere React: `fill-rule` pasa a `fillRule`.
 *
 * **Y la conversión va aquí y no en el fichero cosechado**, a propósito: lo que
 * se guarda tiene que seguir siendo el árbol del SVG tal como vino —es lo que
 * compara `TestLosIconosDeYaruNoSeHanAdaptado`, que es lo que respalda la
 * licencia—, y que React escriba los atributos en camello es cosa de React.
 *
 * Sin esto no se rompe nada que se vea: React **avisa en la consola** —«Invalid
 * DOM property `fill-rule`»— y pinta igual. Pero aquí la consola limpia es una
 * aserción, así que eso son **ciento ocho pruebas en rojo** de golpe, casi todas
 * sin relación aparente con los iconos. Lo cazó `make e2e`.
 *
 * La conversión es a ciegas de `kebab` a camello, y es seguro porque **el
 * cosechador sólo deja pasar una lista cerrada de atributos** (ver `yaru.py`):
 * ahí no hay ningún `data-` ni `aria-`, que son los que deben quedarse con su
 * guion.
 */
function enReact(a: Record<string, string> | undefined): Record<string, string> {
  if (!a) return {};
  const salida: Record<string, string> = {};
  for (const [nombre, valor] of Object.entries(a)) {
    salida[nombre.replace(/-([a-z])/g, (_, l: string) => l.toUpperCase())] = valor;
  }
  return salida;
}

/**
 * El glifo del botón que pliega la barra lateral.
 *
 * **Los dos estados sólo se distinguen en KDE**, como en Apolo: Breeze trae el
 * de enseñar y el de ocultar, y Yaru no —su `sidebar-hide-symbolic` lleva
 * atributos que el cosechador no sabe tratar y se niega a adivinar—. Pedir una
 * clave que un juego no tiene dejaría un estado con el glifo nativo y el otro
 * con el dibujado, que se vería peor que no haberlo tocado.
 *
 * Vive aquí, al lado de `Icono`, porque **elegir entre los juegos es cosa de los
 * iconos y no de la pantalla**: en la vista sería una pregunta por el escritorio
 * en el marcado, que es justo lo que `TestElAspectoNoSeDecideEnElMarcado` existe
 * para impedir.
 */
export function GlifoDeLateral({ abierta }: { abierta: boolean }) {
  return <Icono nombre={esKde() && abierta ? "lateral-ocultar" : "lateral"} />;
}

export function Icono({ nombre, grande }: { nombre: string; grande?: boolean }) {
  // **El de MCP es el oficial, y es el único que no se dibuja aquí.** Lo pidió el
  // cliente tras ver el nuestro: un glifo inventado para un protocolo no lo reconoce
  // nadie, y el parecido razonable no basta — o es el símbolo o es ruido. Se le dijo
  // lo que arrastra: es marca de la Linux Foundation, y eso lo decide quien encarga.
  //
  // Va aparte porque **es relleno y no trazo**, así que no cabe en el `<svg>` común:
  // metido ahí con `fill="none"` no se vería nada. Y lleva su propio `viewBox`, que
  // es el del original: reescalarlo a mano es la forma de romper una curva.
  if (nombre === "mcp") {
    return (
      <svg className="icono" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
        <path d="M13.85 0a4.16 4.16 0 0 0-2.95 1.217L1.456 10.66a.835.835 0 0 0 0 1.18.835.835 0 0 0 1.18 0l9.442-9.442a2.49 2.49 0 0 1 3.541 0 2.49 2.49 0 0 1 0 3.541L8.59 12.97l-.1.1a.835.835 0 0 0 0 1.18.835.835 0 0 0 1.18 0l.1-.098 7.03-7.034a2.49 2.49 0 0 1 3.542 0l.049.05a2.49 2.49 0 0 1 0 3.54l-8.54 8.54a1.96 1.96 0 0 0 0 2.755l1.753 1.753a.835.835 0 0 0 1.18 0 .835.835 0 0 0 0-1.18l-1.753-1.753a.266.266 0 0 1 0-.394l8.54-8.54a4.185 4.185 0 0 0 0-5.9l-.05-.05a4.16 4.16 0 0 0-2.95-1.218c-.2 0-.401.02-.6.048a4.17 4.17 0 0 0-1.17-3.552A4.16 4.16 0 0 0 13.85 0m0 3.333a.84.84 0 0 0-.59.245L6.275 10.56a4.186 4.186 0 0 0 0 5.902 4.186 4.186 0 0 0 5.902 0L19.16 9.48a.835.835 0 0 0 0-1.18.835.835 0 0 0-1.18 0l-6.985 6.984a2.49 2.49 0 0 1-3.54 0 2.49 2.49 0 0 1 0-3.54l6.983-6.985a.835.835 0 0 0 0-1.18.84.84 0 0 0-.59-.245" />
      </svg>
    );
  }

  // **Los de Windows, que son los de Fluent** (ADR 0064). Se consulta el sistema
  // al dibujar y no al cargar el módulo, y eso es correcto justamente porque
  // `main.tsx` resuelve la plataforma antes del primer pintado: cuando esto corre,
  // el atributo ya está puesto.
  //
  // Son **de relleno** y llevan **su propio viewBox**, así que no caben en el
  // `<svg>` común de abajo: metidos ahí con `fill="none"` no se vería nada, y
  // reescalarlos a mano es la forma de romper una curva. Cada trazado va en su
  // `<path>`, tal como vino: no se juntan (ver el cosechador).
  const fluent = esWindows() ? ICONOS_FLUENT[nombre] : undefined;
  if (fluent) {
    // El tamaño pintado lo decide el CSS (`--icono`); aquí se elige **el dibujo
    // más cercano**, que no es el mismo reescalado: Fluent dibuja el de 16 y el de
    // 20 por separado, y eso es la mitad de por qué sus iconos se ven nítidos.
    //
    // **`grande` pide el de 20**, que es el de una tarjeta de ajuste: pintado a 20
    // desde el dibujo de 16 saldría con el trazo engordado.
    const caja = grande && fluent["20"] ? "20" : fluent["16"] ? "16" : "20";
    return (
      <svg
        className="icono"
        viewBox={`0 0 ${caja} ${caja}`}
        fill="currentColor"
        aria-hidden="true"
      >
        {fluent[caja].map((d, i) => (
          <path key={i} d={d} />
        ))}
      </svg>
    );
  }

  // **Los de GNOME, que son los de Yaru** (ADR 0070). Mismo trato que los de
  // Fluent: se pregunta el escritorio al dibujar y no al cargar el módulo, lo
  // que es correcto porque `main.tsx` resuelve la plataforma antes del primer
  // pintado.
  //
  // Van como **árbol** y no como lista de trazados, y eso no es un capricho: de
  // los dieciocho, seis llevan un `transform` y dos dibujan con `<rect>`, así
  // que quedarse con las `d` daría iconos fuera de su caja —la trampa de Yaru
  // que en Apolo costó dos vueltas—. Se pintan tal cual vinieron, que es además
  // lo que la licencia pide (ver `iconos-yaru.ts`).
  const yaru = esGnome() ? ICONOS_YARU[nombre] : undefined;
  if (yaru) {
    return (
      <svg className="icono" viewBox={yaru.caja} fill="currentColor" aria-hidden="true">
        {yaru.nodos.map(pintarNodo)}
      </svg>
    );
  }

  // **Y los de KDE, que son los de Breeze** (ADR 0074). Mismo trato y mismo
  // tipo de nodo: los dos juegos son «un árbol de dibujo», y declararlo dos
  // veces habría sido invitar a que una de las dos declaraciones se quedara
  // corta. Son veintiuno y no veinticinco —en KDE los botones de ventana los
  // dibuja KWin—, así que los que falten caen al dibujo de la casa, que es lo
  // que hace la tabla de abajo.
  const breeze = esKde() ? ICONOS_BREEZE[nombre] : undefined;
  if (breeze) {
    return (
      <svg className="icono" viewBox={breeze.caja} fill="currentColor" aria-hidden="true">
        {breeze.nodos.map(pintarNodo)}
      </svg>
    );
  }

  const trazos: Record<string, React.ReactNode> = {
    // **El botón que pliega la barra lateral.** Un rectángulo con su columna
    // izquierda marcada, que es el glifo de macOS — y el que se usa donde no hay
    // juego nativo. Las dos claves dibujan lo mismo aquí: distinguir enseñar de
    // ocultar sólo lo hace Breeze, que trae los dos.
    lateral: (
      <>
        <rect x="2.25" y="3.75" width="13.5" height="10.5" rx="2.25" />
        <path d="M7 3.75v10.5" />
      </>
    ),
    "lateral-ocultar": (
      <>
        <rect x="2.25" y="3.75" width="13.5" height="10.5" rx="2.25" />
        <path d="M7 3.75v10.5" />
      </>
    ),
    // Candado cerrado.
    cifrar: (
      <>
        <rect x="3.5" y="7" width="11" height="7.5" rx="2" />
        <path d="M6 7V5a3 3 0 0 1 6 0v2" />
      </>
    ),
    // El mismo, con el arco abierto hacia un lado.
    descifrar: (
      <>
        <rect x="3.5" y="7" width="11" height="7.5" rx="2" />
        <path d="M12 7V5a3 3 0 0 0-6 0" />
      </>
    ),
    // Los candados del estado de la bóveda, en la barra lateral. No son los de
    // «Cifrar» y «Descifrar»: a trece píxeles aquel arco apenas movido no se
    // distinguía del cerrado. Aquí el cuerpo es más bajo y, abierto, el arco sube y
    // se separa del todo: se lee sin tener que buscar la diferencia.
    "candado-cerrado": (
      <>
        <rect x="3.5" y="8" width="11" height="7.5" rx="2" />
        <path d="M6 8V5.5a3 3 0 0 1 6 0V8" />
      </>
    ),
    "candado-abierto": (
      <>
        <rect x="3.5" y="8" width="11" height="7.5" rx="2" />
        <path d="M12 8V4a3 3 0 0 0-6 0v.6" />
      </>
    ),
    // Chispa: lo que se genera sale de la nada.
    generar: (
      <path d="M9 2.5v13M2.5 9h13M4.6 4.6l8.8 8.8M13.4 4.6l-8.8 8.8" />
    ),
    // Una caja fuerte: el cuerpo, el disco y la manilla.
    boveda: (
      <>
        <rect x="2.8" y="3.6" width="12.4" height="10.8" rx="2" />
        <circle cx="8.2" cy="9" r="2.4" />
        <path d="M12.8 7.7v2.6" />
      </>
    ),
    // Una carpeta, con el canto de otra asomando por detrás.
    //
    // **Se dibujaron dos enteras primero y a 18 px no se leían**: dos solapas y dos
    // cuerpos a este tamaño son un borrón, y hubo que ampliarlo a cuatro aumentos
    // para ver que lo que se entendía era «una carpeta» a secas. Así que queda una,
    // que es lo que se lee, y el canto de detrás basta para que no sea la carpeta
    // genérica de guardar cosas. Lo demás lo dice el rótulo de al lado.
    proyectos: (
      <>
        <path d="M2.6 6.2h4l1.2 1.4h5.6v6.2a1.4 1.4 0 0 1-1.4 1.4H4a1.4 1.4 0 0 1-1.4-1.4V6.2Z" />
        <path d="M5 4.4h3.4l1 1.2h5" />
      </>
    ),
    // Reloj.
    historial: (
      <>
        <circle cx="9" cy="9" r="6.2" />
        <path d="M9 5.4V9l2.6 1.8" />
      </>
    ),
    // Las siete clases de la bóveda, más el «todo» que las junta.
    //
    // **Sustituyen a unos emoji**, que es lo que había y lo que este mismo
    // comentario prohibía cuatro líneas más arriba: son de color, no se tiñen, y
    // cada sistema los dibuja a su manera. Al lado de los seis de la barra
    // lateral se veía enseguida que no eran de la misma familia.
    todo: (
      <>
        <path d="M3 5.5h12M3 9h12M3 12.5h12" />
      </>
    ),
    // Una llave: el ojo y el paletón.
    credencial: (
      <>
        <circle cx="5.6" cy="8.6" r="2.9" />
        <path d="M8.2 7.2 15 4.6M13.2 5.4l1 2.1M11 6.2l.9 2" />
      </>
    ),
    // Una hoja con renglones y la esquina doblada, como el icono del documento.
    nota: (
      <>
        <path d="M4 2.8h6.4L14 6.4v8.8H4Z" />
        <path d="M10.2 3v3.4h3.4" />
        <path d="M6.4 9.4h5M6.4 12h3.4" />
      </>
    ),
    // Una tarjeta: el plástico y su banda.
    tarjeta: (
      <>
        <rect x="2.2" y="4.4" width="13.6" height="9.2" rx="1.8" />
        <path d="M2.2 7.6h13.6" />
        <path d="M5 11h2.6" />
      </>
    ),
    // Un documento con la foto de quien es, que es lo que distingue un carné de
    // una tarjeta: el retrato a un lado y los datos al otro.
    identidad: (
      <>
        <rect x="2.2" y="4" width="13.6" height="10" rx="1.8" />
        <circle cx="6.4" cy="7.9" r="1.5" />
        <path d="M4.2 11.6c.5-1.1 1.3-1.6 2.2-1.6s1.7.5 2.2 1.6" />
        <path d="M11 7.6h2.8M11 10.4h2.8" />
      </>
    ),
    // Un dato personal: quien es, sin el carné alrededor. Es lo que lo separa de
    // la identidad, que es el documento y no la persona.
    personal: (
      <>
        <circle cx="9" cy="6.1" r="2.9" />
        <path d="M3.5 15.2c.5-3 2.7-4.7 5.5-4.7s5 1.7 5.5 4.7" />
      </>
    ),
    // Una llave de acceso: la llave vista de frente, con su anilla arriba y los
    // dientes a un lado. **No es la de `credencial`**, que va tumbada y es la de
    // una contraseña: a quince píxeles lo que las separa es la orientación.
    llave: (
      <>
        <circle cx="9" cy="5.2" r="2.7" />
        <path d="M9 7.9v7.3M9 10.8h2.6M9 13.2h1.9" />
      </>
    ),
    // Una red wifi: las tres ondas y el punto, que es el dibujo que entiende todo el
    // mundo y el único de esta tira que no se confunde con nada. Las ondas son arcos
    // concéntricos abiertos hacia arriba, no semicírculos: a quince píxeles un
    // semicírculo se cierra y parece una ceja.
    wifi: (
      <>
        <path d="M2.4 7.3a9.5 9.5 0 0 1 13.2 0" />
        <path d="M4.9 10a6 6 0 0 1 8.2 0" />
        <path d="M7.3 12.6a2.5 2.5 0 0 1 3.4 0" />
        <circle cx="9" cy="14.9" r=".35" fill="currentColor" stroke="none" />
      </>
    ),
    // Deslizadores, que es como el sistema dibuja los ajustes.
    ajustes: (
      <>
        <path d="M3 5.5h12M3 12.5h12" />
        <circle cx="7" cy="5.5" r="1.8" />
        <circle cx="11.5" cy="12.5" r="1.8" />
      </>
    ),
    // Renglones de texto: lo que se escribe a mano, frente a lo que se arrastra.
    texto: (
      <>
        <path d="M3.5 4.5h11M3.5 8h11M3.5 11.5h7" />
      </>
    ),
    // Dos hojas, una detrás de otra: una tanda de ficheros.
    ficheros: (
      <>
        <path d="M5.5 2.5h4l3 3v8a1 1 0 0 1-1 1h-6a1 1 0 0 1-1-1v-10a1 1 0 0 1 1-1z" />
        <path d="M9.5 2.5v3h3" />
        <path d="M3.5 5v8.5a2 2 0 0 0 2 2h5" />
      </>
    ),
    // Un círculo con media cara en sombra: el glifo del aspecto, el mismo que usa
    // Ajustes del Sistema para claro y oscuro. La media luna va rellena a propósito
    // —es la única forma de que a 16 px se lea como una mitad y no como un gajo—
    // aunque los demás glifos de la casa sean de trazo.
    tema: (
      <>
        <circle cx="9" cy="9" r="6" />
        <path d="M9 3a6 6 0 0 1 0 12z" fill="currentColor" stroke="none" />
      </>
    ),
    // Una flecha que baja a una bandeja: lo que llega de fuera.
    descargar: (
      <>
        <path d="M9 3v8.5M5.6 8.1 9 11.5l3.4-3.4" />
        <path d="M3.5 13.5v1a1 1 0 0 0 1 1h9a1 1 0 0 0 1-1v-1" />
      </>
    ),
    // Una ventana de navegador: el marco y su barra.
    navegador: (
      <>
        <rect x="2.5" y="3.5" width="13" height="11" rx="2" />
        <path d="M2.5 7h13" />
        <circle cx="5" cy="5.2" r="0.6" />
      </>
    ),
    // Un aspa: quitar una cosa de una lista. Corta a propósito —no llega a los
    // cantos de la caja— para que al lado de un nombre se lea como un botón pequeño
    // y no como una tachadura.
    quitar: (
      <>
        <path d="M5 5l8 8M13 5l-8 8" />
      </>
    ),
    // Una marca de «hecho»: lo que un botón de dibujo enseña un momento después de
    // hacer lo suyo, en el sitio donde se pulsó.
    hecho: (
      <>
        <path d="M4 9.6l3.3 3.3L14 5.6" />
      </>
    ),
    // Un servidor: dos bandejas apiladas, cada una con su piloto. Es la forma con la
    // que se dibuja una máquina sin pantalla desde siempre.
    //
    // **Lo que lo hace reconocible a dieciséis píxeles son las dos bandejas**, no los
    // pilotos: mirando la captura, un punto de 1,4 al lado de un trazo de 1,4 casi no
    // está. Se quedan porque a tamaños mayores son lo que lo separa de una lista, y
    // porque es lo que hace el icono del navegador de aquí al lado.
    servidor: (
      <>
        <rect x="2.5" y="3.5" width="13" height="5" rx="1.5" />
        <rect x="2.5" y="9.5" width="13" height="5" rx="1.5" />
        <path d="M5 6h0.01M5 12h0.01" />
      </>
    ),
  };

  return (
    <svg
      className="icono"
      viewBox="0 0 18 18"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.4"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      {trazos[nombre]}
    </svg>
  );
}

/**
 * Monograma es el cuadro que identifica una entrada de la bóveda.
 *
 * La inicial del sitio sobre uno de los ocho tintes, elegido por el propio sitio:
 * `banco.es` sale siempre del mismo color, y ese color es lo que permite recorrer
 * sesenta y cinco filas sin leerlas.
 *
 * Va `aria-hidden` porque **no añade nada**: el nombre de la entrada está al lado
 * en texto, y quien lea la pantalla en voz alta no necesita oír una letra suelta
 * antes de cada fila.
 */
export function Monograma({
  sitio,
  titulo,
  icono,
}: {
  sitio?: string;
  titulo: string;
  /** El icono del sitio, si se ha podido traer. Va como URI de datos. */
  icono?: string;
}) {
  // **El icono se pinta con una URI de datos y nunca con la dirección del sitio.**
  // Un `<img src="https://…">` haría que el propio webview saliera a internet, sin
  // pasar por el filtro de direcciones privadas ni por los topes de tamaño, y con
  // las cabeceras que le diera la gana. Los bytes los trae Go, ya comprobados.
  if (icono) {
    return <img className="monograma" src={icono} alt="" aria-hidden="true" />;
  }
  return <MonogramaDeLetra sitio={sitio} titulo={titulo} />;
}

function MonogramaDeLetra({ sitio, titulo }: { sitio?: string; titulo: string }) {
  // **La letra sale del nombre y el color del sitio**, y son dos cosas a
  // propósito. El color identifica el sitio y tiene que ser estable: dos entradas
  // del mismo banco salen del mismo color aunque se llamen distinto. La letra, en
  // cambio, tiene que cuadrar con lo que se lee justo al lado: sacándola del
  // dominio, «Hacienda» salía con una «A» —de agenciatributaria.gob.es— y parecía
  // un fallo. Se vio en una captura, no en una prueba.
  const dominio = dominioDe(sitio);
  return (
    <span
      className="monograma"
      data-tinte={tinteDe(dominio || titulo.trim().toLowerCase())}
      aria-hidden="true"
    >
      {inicialDe(titulo)}
    </span>
  );
}

/**
 * Control segmentado, que es como los dos sistemas agrupan modos excluyentes.
 *
 * Con `icono`, cada opción lleva un glifo delante del rótulo. **El rótulo sigue
 * estando en el DOM aunque la ventana lo esconda**: se recorta con `.solo-se-oye`
 * y no con `display: none`, porque `display: none` se lleva por delante el nombre
 * accesible del botón —y con él a quien lee la pantalla en voz alta y a los
 * localizadores de las pruebas, que buscan las pestañas por su nombre—.
 */
export function Segmentado<T extends string>({
  opciones,
  valor,
  alCambiar,
  conIconos,
  compacto,
  envuelve,
  nombre,
}: {
  opciones: { valor: T; etiqueta: string; icono?: string }[];
  valor: T;
  alCambiar: (v: T) => void;
  conIconos?: boolean;
  /**
   * El nombre accesible del grupo de pestañas, para quien lo oye en vez de verlo.
   * Hace falta cuando en la misma pantalla hay más de uno: en «Cifrar o descifrar»
   * conviven el que elige qué hacer y el de texto o ficheros.
   */
  nombre?: string;
  /**
   * Deja que el rótulo se retire cuando la ventana se estrecha.
   *
   * **No va con `conIconos` a la fuerza, y es a propósito.** Las clases de la
   * bóveda se adivinan por su glifo —una llave, una tarjeta— y «Agentes» o «Cuenta»
   * no: ahí el rótulo se queda siempre.
   */
  compacto?: boolean;
  /**
   * Deja que la fila se parta en dos antes que perder un rótulo.
   *
   * **Es la salida cuando `compacto` no vale**, y lo que decide cuál usar es qué se
   * pierde al quitar el rótulo: una llave o una tarjeta se adivinan por su glifo;
   * «Cuenta» y «Bóveda» no.
   */
  envuelve?: boolean;
}) {
  const clases = ["segmentado"];
  if (conIconos) clases.push("con-iconos");
  if (compacto) clases.push("compacto");
  if (envuelve) clases.push("envuelve");
  return (
    <div className={clases.join(" ")} role="tablist" aria-label={nombre}>
      {opciones.map((o) => (
        <button
          key={o.valor}
          role="tab"
          aria-selected={o.valor === valor}
          onClick={() => alCambiar(o.valor)}
        >
          {o.icono && <Icono nombre={o.icono} />}
          <span className="rotulo">{o.etiqueta}</span>
        </button>
      ))}
    </div>
  );
}

/**
 * CampoClave es el campo de la clave con su medidor.
 *
 * La valoración la hace Go, no el navegador: es la misma que usa la línea de
 * comandos, y tener dos opiniones distintas sobre la misma clave sería peor que
 * no tener ninguna.
 */
export function CampoClave({
  valor,
  alCambiar,
  etiqueta = "Clave",
  medir = true,
  alEnviar,
  alGenerar,
  error,
  id = "clave",
  ejemplo,
  conFoco,
}: {
  valor: string;
  alCambiar: (v: string) => void;
  etiqueta?: string;
  medir?: boolean;
  alEnviar?: () => void;
  /**
   * Lo que ha fallado, **pegado al campo** (Tanda C, 2026-12-14).
   *
   * Va aquí dentro y no como un párrafo suelto en el formulario por dos razones:
   * el hueco lo pone el campo —el mismo de su nota— y no el del grupo, que lo
   * dejaba a veinte píxeles; y así el campo **lleva el error como descripción**,
   * que es lo que oye quien no lo ve al volver a él para corregir. No se marca
   * `aria-invalid`: al cifrar, lo que falla nunca es la clave —vale cualquiera—, y
   * decir que es inválida sería acusar al campo equivocado.
   */
  error?: string;
  /**
   * Si se pasa, aparece un botón para sacar una clave al azar sin salir de esta
   * pantalla.
   *
   * Solo tiene sentido al cifrar: al descifrar la clave no se elige, se
   * recuerda, y un botón de generar ahí no significa nada.
   */
  alGenerar?: () => void;
  /** Lo que se lee dentro del campo vacío. Con él, el rótulo se oye y no se ve. */
  ejemplo?: string;
  /**
   * Cuando pasa a `true`, el cursor se pone en el campo. No es `autoFocus`: en la
   * bóveda cerrada hay que esperar a saber si antes va la huella.
   */
  conFoco?: boolean;
  /**
   * Distinto en cada pantalla: cifrar y descifrar están montadas a la vez —para
   * que cambiar de sección no borre lo escrito— y dos campos con el mismo
   * identificador dejarían la etiqueta apuntando a cualquiera de los dos.
   */
  id?: string;
}) {
  const [fuerza, setFuerza] = useState<Fuerza | null>(null);

  // **Tapada de partida y destapada a petición**, nunca al revés: quien teclea
  // una clave con alguien detrás no tiene que acordarse de esconderla primero.
  //
  // No es solo comodidad. De un campo de contraseña el navegador **se niega a
  // copiar** —lo hacen WebKit y Chromium, a propósito y sin avisar—, así que sin
  // esto la clave que acaba de fabricar «Generar una» no se podía sacar de aquí,
  // y es la única que no está apuntada en ningún otro sitio. Copiar de un campo
  // de contraseña se arregló además por su lado, en ordenes.ts.
  const [aLaVista, setALaVista] = useState(false);

  useEffect(() => {
    if (!medir || !valor) {
      setFuerza(null);
      return;
    }
    let vigente = true;
    esfinge
      .evaluarClave(valor)
      .then((f) => vigente && setFuerza(f))
      .catch(() => {});
    return () => {
      vigente = false;
    };
  }, [valor, medir]);

  const campo = useRef<HTMLInputElement>(null);
  useEffect(() => {
    if (conFoco) campo.current?.focus();
  }, [conFoco]);

  return (
    <div>
      <label htmlFor={id} className={ejemplo ? "solo-se-oye" : undefined}>
        {etiqueta}
      </label>

      {/* El ojo va **dentro del campo**, a la derecha, que es donde lo pone todo
          el mundo y donde se busca sin pensar. Fuera competía con «Generar una»
          por el mismo sitio y parecía otra acción del formulario, cuando no es
          una acción: es una propiedad de lo que se está mirando.
          **Y desde el 2026-11-20 la llave está al lado, dentro también**, por lo
          mismo y porque lo pidió el cliente: como botón de texto encima del campo
          competía con el rótulo y pesaba más que la acción de la pantalla. Lleva
          su nombre accesible, igual que el ojo: un dibujo solo no dice qué hace. */}
      <div className="campo-con-ojo">
        <input
          id={id}
          ref={campo}
          type={aLaVista ? "text" : "password"}
          value={valor}
          placeholder={ejemplo}
          autoComplete="off"
          /* Con la clave a la vista, el corrector y el autocompletado del sistema
             dejan de ser inocentes: los dos leen lo que hay escrito. */
          spellCheck={false}
          autoCorrect="off"
          autoCapitalize="off"
          className={aLaVista ? "a-la-vista" : undefined}
          aria-describedby={error ? `${id}-error` : undefined}
          onChange={(e) => alCambiar(e.target.value)}
          onKeyDown={(e) => e.key === "Enter" && alEnviar?.()}
        />
        {/* Con nombre de verdad y no solo un dibujo: quien lea la pantalla en voz
            alta tiene que oír qué hace, y «botón» a secas no lo dice. */}
        {alGenerar && (
          <button
            className="ojo llave"
            onClick={alGenerar}
            aria-label="Generar una clave"
            title="Generar una clave"
          >
            {/* **`credencial` y no `llave`**: aquí la llave es la de una
                contraseña —tumbada, con su ojo y su paletón— y `llave` es la de
                acceso, que es otra cosa y otra clase de la bóveda. Lo dice el
                comentario del propio catálogo. */}
            <Icono nombre="credencial" />
          </button>
        )}
        <button
          className="ojo"
          onClick={() => setALaVista(!aLaVista)}
          aria-controls={id}
          aria-pressed={aLaVista}
          aria-label={aLaVista ? "Ocultar la clave" : "Ver la clave"}
          title={aLaVista ? "Ocultar la clave" : "Ver la clave"}
        >
          <Ojo tachado={aLaVista} />
        </button>
      </div>

      {error && (
        <p className="error pegado" id={`${id}-error`}>
          {error}
        </p>
      )}

      {fuerza && (
        <>
          <div className="medidor" data-nivel={fuerza.nivel} aria-hidden="true">
            <span />
            <span />
            <span />
            <span />
            <span />
          </div>
          <p className="nota">
            {fuerza.etiqueta}
            {fuerza.sugerencia ? ` · ${fuerza.sugerencia}` : ""}
          </p>
        </>
      )}
    </div>
  );
}

/**
 * Ojo dibuja el interruptor de ver la clave: el ojo abierto para destaparla y el
 * ojo tachado cuando ya se ve.
 *
 * El tachado va **por delante y con su propia línea de fondo**, del color del
 * campo: sin esa línea, la barra oblicua se confunde con el contorno del ojo y a
 * 18 px los dos estados se parecen demasiado.
 */
export function Ojo({ tachado }: { tachado: boolean }) {
  return (
    <svg
      className="icono"
      viewBox="0 0 18 18"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.4"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <path d="M1.7 9S4.6 4.3 9 4.3 16.3 9 16.3 9s-2.9 4.7-7.3 4.7S1.7 9 1.7 9Z" />
      <circle cx="9" cy="9" r="2.2" />
      {tachado && (
        <>
          <path d="M3.4 15.2 14.6 2.8" stroke="var(--corte, var(--campo))" strokeWidth="3.2" />
          <path d="M3.4 15.2 14.6 2.8" />
        </>
      )}
    </svg>
  );
}

/** Copiar: dos hojas, una detrás de otra. Va al lado del ojo, así que lleva su trazo. */
export function GlifoDeCopiar() {
  return (
    <svg
      className="icono"
      viewBox="0 0 18 18"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.4"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <rect x="6.6" y="6.6" width="8.6" height="8.6" rx="2" />
      <path d="M11.4 3.9a2 2 0 0 0-1.9-1.4H4.5a2 2 0 0 0-2 2v5a2 2 0 0 0 1.4 1.9" />
    </svg>
  );
}

/** Zona donde soltar ficheros, con su lista. */
export function ZonaFicheros({
  ficheros,
  alElegir,
  alQuitar,
  texto,
  admite,
}: {
  ficheros: string[];
  alElegir: () => void;
  alQuitar: (ruta: string) => void;
  texto: string;
  admite: string;
}) {
  // El resaltado al arrastrar por encima lo lleva el navegador. Wails entrega
  // las rutas cuando se suelta, pero no avisa de que hay algo encima, y sin esa
  // señal no se sabe si la ventana va a aceptar lo que se lleva en la mano.
  const [encima, setEncima] = useState(false);

  useEffect(() => {
    const entra = (e: DragEvent) => {
      e.preventDefault();
      setEncima(true);
    };
    const sale = (e: DragEvent) => {
      if (e.relatedTarget === null) setEncima(false);
    };
    const soltar = () => setEncima(false);

    window.addEventListener("dragover", entra);
    window.addEventListener("dragleave", sale);
    window.addEventListener("drop", soltar);
    return () => {
      window.removeEventListener("dragover", entra);
      window.removeEventListener("dragleave", sale);
      window.removeEventListener("drop", soltar);
    };
  }, []);

  return (
    <div>
      <div className={`soltar${encima ? " encima" : ""}`} onClick={alElegir}>
        <p className="icono" aria-hidden="true">
          ⇱
        </p>
        {/* **El mismo sitio, con un dibujo** (ADR 0089). El carácter de arriba lo
            dibuja cada letra a su manera; esto es el icono de «lo que llega de
            fuera» del juego de cada sistema. Va en el marcado de los cuatro y
            **lo enseña sólo quien lo haya elegido** —hoy Windows—: la base lo
            esconde, y la hoja que lo enseñe esconde el carácter. */}
        <p className="dibujo" aria-hidden="true">
          <Icono nombre="descargar" />
        </p>
        <p>{texto}</p>
        {/* Sin «justifyContent»: las notas dejaron de ser contenedores flexibles
            y aquí lo que centra es el «text-align» de la zona de soltar. */}
        <p className="nota" style={{ marginTop: 4 }}>
          O haz clic para elegirlos · {admite}
        </p>
      </div>

      {ficheros.length > 0 && (
        <ul className="lista-ficheros" style={{ marginTop: 12 }}>
          {ficheros.map((f) => (
            <li key={f}>
              <span className="nombre" title={f}>
                {nombreDe(f)}
              </span>
              <button className="discreto quitar-verbo" onClick={() => alQuitar(f)}>
                Quitar
              </button>
              {/* Lo mismo, con un aspa (ADR 0089): son dos botones del mismo marcado
                  y el CSS enseña uno, como los dos de plegar la barra lateral. El
                  nombre sigue siendo el verbo —un dibujo solo no dice qué hace— y
                  dice **de qué fichero**, que en una lista hay varios. */}
              <button
                className="accion-dato quitar-aspa"
                aria-label={`Quitar ${nombreDe(f)}`}
                title="Quitar"
                onClick={() => alQuitar(f)}
              >
                <Icono nombre="quitar" />
              </button>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}

/** Panel de resultado, con lo que se puede hacer con él. */
export function PanelResultado({
  texto,
  aviso,
  exito,
  nombreSugerido,
  alGuardar,
  extra,
}: {
  texto: string;
  aviso?: string;
  exito?: string;
  nombreSugerido: string;
  alGuardar: (donde: string) => void;
  extra?: React.ReactNode;
}) {
  const [copiado, setCopiado] = useState(false);
  const [error, setError] = useState("");
  const caja = useRef<HTMLDivElement>(null);

  // El resultado aparece debajo del formulario, no en otra pantalla. Sin llevar
  // la vista hasta él, lo que se ve es el formulario de siempre y hay que
  // adivinar que abajo ha pasado algo.
  useEffect(() => {
    caja.current?.scrollIntoView({ behavior: "smooth", block: "end" });
  }, [texto]);

  async function copiar() {
    try {
      await navigator.clipboard.writeText(texto);
      setCopiado(true);
      setTimeout(() => setCopiado(false), 2500);
    } catch {
      setError("No he podido usar el portapapeles; guárdalo en un fichero");
    }
  }

  async function guardar() {
    try {
      const donde = await esfinge.guardarTexto(nombreSugerido, texto);
      if (donde) alGuardar(donde);
    } catch (e) {
      setError(String(e instanceof Error ? e.message : e));
    }
  }

  return (
    <div className="bloque-resultado" ref={caja}>
      <div className="resultado seleccionable">{texto}</div>
      {/* **Copiar, dentro de lo que se copia** (ADR 0089): el mismo botón de dibujo
          que lleva cada dato de la ficha de la bóveda. Va **justo detrás del
          resultado y sin envoltorio** —lo coloca el CSS sobre su esquina—, para no
          mover el marcado que los otros tres sistemas ya tienen vestido. La base lo
          esconde; quien lo enseñe esconde el «Copiar» de abajo, que hace lo mismo. */}
      {/* **Y contesta en el sitio**: un momento con la marca de «hecho» y el nombre
          cambiado, que es lo que hace un botón de copiar en Windows. Por eso quien
          enseñe este botón puede esconder la frase de abajo (`de-copiar`), que dice lo
          mismo: al cifrar ya hay otra que lo dice —se copia solo—, y como barras eran
          dos verdes seguidas, una de ellas apareciendo y yéndose con un salto. */}
      <button
        className="accion-dato copiar-dentro"
        aria-label={copiado ? "Copiado" : "Copiar"}
        title="Copiar"
        data-hecho={copiado ? "si" : undefined}
        onClick={copiar}
      >
        {copiado ? <Icono nombre="hecho" /> : <GlifoDeCopiar />}
      </button>
      {exito && <p className="exito">{exito}</p>}
      {copiado && <p className="exito de-copiar">Copiado al portapapeles</p>}
      {aviso && <p className="aviso">{aviso}</p>}
      {error && <p className="error">{error}</p>}
      <div className="botones">
        <button className="principal copiar-fuera" onClick={copiar}>
          Copiar
        </button>
        <button onClick={guardar}>Guardar como…</button>
        {extra}
      </div>
    </div>
  );
}

/** Barra de progreso de una tanda. */
export function Progreso({ hechos, total, actual }: { hechos: number; total: number; actual: string }) {
  const porcentaje = total > 0 ? Math.round((hechos / total) * 100) : 0;
  return (
    <div>
      <div className="barra-progreso">
        <i style={{ width: `${porcentaje}%` }} />
      </div>
      <p className="nota" style={{ marginTop: 6 }}>
        {hechos} de {total}
        {actual ? ` · ${actual}` : ""}
      </p>
    </div>
  );
}

/** nombreDe se queda con el nombre del fichero, sin la carpeta. */
export function nombreDe(ruta: string): string {
  const trozos = ruta.split(/[/\\]/);
  return trozos[trozos.length - 1] || ruta;
}

/** usaMontado evita tocar el estado de un componente que ya no está. */
export function usaMontado() {
  const montado = useRef(true);
  useEffect(() => {
    montado.current = true;
    return () => {
      montado.current = false;
    };
  }, []);
  return montado;
}

/**
 * BandaNovedad es el aviso de que hay una versión nueva.
 *
 * Va entre la barra y el contenido, no dentro del panel: dentro se repetiría en
 * las cuatro pestañas y se mezclaría con los avisos de lo que se está cifrando,
 * que son de otra cosa. Y no se llama «aviso» porque esa clase ya es la de los
 * avisos del propio trabajo.
 *
 * Los tres estados son el mismo sitio contando tres momentos: hay algo nuevo,
 * se está bajando, está listo para instalar.
 */
export function BandaNovedad({
  novedad,
  avance,
  error,
  instalando,
  alDescargar,
  alInstalar,
  alCerrar,
}: {
  novedad: Novedad;
  avance?: Avance;
  error?: string;
  instalando?: boolean;
  alDescargar: () => void;
  alInstalar: () => void;
  alCerrar: () => void;
}) {
  const bajando = avance !== undefined && !avance.hecho;
  const lista = avance?.hecho === true;
  // Donde Esfinge puede reemplazarse sola no hay nada que arrastrar, y el botón
  // no puede prometer lo contrario.
  const sola = novedad.comoSeInstala === "sola";
  // Y donde no la instala nadie —la AppImage— las palabras del instalador son falsas:
  // lo que se baja **es la aplicación**, así que «abrir el instalador» abriría una
  // segunda Esfinge y la que se está usando seguiría siendo la vieja.
  const aMano = novedad.comoSeInstala === "a mano";
  // Y a quien lo instaló con su gestor de paquetes no se le ofrece nada que bajar: en Arch
  // porque el `.deb` publicado no se instala con `pacman -U`, y en Chocolatey y winget porque
  // el paquete **es** este mismo instalador y adelantarnos dejaría al gestor viendo una
  // versión vieja. La banda informa y se calla.
  //
  // **Lo decide Go**, que es quien sabe de qué gestor viene esta copia. Antes se deducía aquí
  // —«no hay fichero y el gestor es pacman»— y eso es la misma regla escrita en dos sitios,
  // que en este proyecto ya ha costado seis fallos: el día que apareció un gestor con fichero
  // publicado, esta copia habría contestado que no.
  const loActualizaSuGestor = novedad.loActualizaSuGestor;
  // Y en Linux, instalarla **saca el diálogo de la contraseña del sistema**. Se dice antes de
  // que aparezca, que es la misma regla del llavero en macOS: un diálogo que pide la
  // contraseña sin avisar invita a cancelarlo, y cancelarlo deja la actualización sin hacer.
  const pedira = novedad.pideAutorizacion;

  return (
    <div className={"novedad" + (error ? " con-error" : "")} role="status">
      <div className="dice">
        {error ? (
          <span className="error">{error}</span>
        ) : instalando ? (
          <span>
            Instalando Esfinge {novedad.version}.{" "}
            {/* **Y que puede tardar, donde tarda.** Donde el sistema pide la
                contraseña —Linux con paquete, ADR 0062— entre que se autoriza y
                que la ventana se va pasan unos segundos **sin que nada se
                mueva**, y el cliente lo leyó como que se había quedado colgada.
                Donde la aplicación se reemplaza sola eso no pasa, así que
                decirlo allí sería avisar de algo que no ocurre. */}
            {pedira
              ? "Tu sistema te pedirá la contraseña. Puede tardar unos segundos antes de que la ventana se cierre y vuelva a abrirse sola."
              : "La ventana se cerrará y volverá a abrirse…"}
          </span>
        ) : lista ? (
          <span>
            <strong>
              Esfinge {novedad.version} está {aMano ? "descargada" : "lista"}.
            </strong>
            {sola
              ? pedira
                ? " Tu sistema te pedirá la contraseña para instalarla, y después la ventana volverá a abrirse."
                : " Se cerrará un momento y volverá a abrirse."
              : aMano
                ? " Reemplaza con ella la copia que usas."
                : ""}
          </span>
        ) : bajando ? (
          <span>
            <strong>Descargando Esfinge {novedad.version}</strong>
            {avance.total > 0 && ` · ${Math.round((avance.bytes / avance.total) * 100)} %`}
          </span>
        ) : loActualizaSuGestor ? (
          <span>
            Hay una versión nueva, <strong>Esfinge {novedad.version}</strong>: la instala tu gestor
            de paquetes.
          </span>
        ) : (
          <span>
            <strong>Esfinge {novedad.version}</strong>{" "}
            {novedad.fichero ? "ya se puede descargar." : "ya ha salido."}
          </span>
        )}

        {bajando && (
          <div className="barra-progreso">
            <i style={{ width: anchoDe(avance) }} />
          </div>
        )}
      </div>

      <div className="botones">
        {instalando ? null : lista ? (
          <>
            <button className="principal" onClick={alInstalar}>
              {sola ? "Instalar y reiniciar" : aMano ? "Abrir la carpeta" : "Abrir el instalador"}
            </button>
            {/* Ya está bajada, así que no se pierde nada: «Buscar ahora», en Ajustes,
                la vuelve a traer lista para instalar. */}
            <button className="discreto" onClick={alCerrar}>
              Luego
            </button>
          </>
        ) : (
          !bajando && (
            <>
              {novedad.fichero ? (
                <>
                  <button className="principal" onClick={alDescargar}>
                    Descargar
                  </button>
                  <a className="discreto" href={novedad.pagina} target="_blank" rel="noreferrer">
                    Qué cambia
                  </a>
                </>
              ) : loActualizaSuGestor ? (
                // Nada que pulsar: ni descarga —no hay fichero— ni «ver la publicación», que
                // mandaría a una página llena de ficheros que no debe instalar.
                null
              ) : (
                <a className="discreto" href={novedad.pagina} target="_blank" rel="noreferrer">
                  Ver la publicación
                </a>
              )}
              <button className="discreto" onClick={alCerrar}>
                Ahora no
              </button>
            </>
          )
        )}
      </div>
    </div>
  );
}

/**
 * anchoDe evita la barra vacía cuando todavía no se sabe el tamaño total: sin
 * esto, una descarga sin «Content-Length» se vería como una barra que no avanza,
 * que se lee como que algo va mal.
 */
function anchoDe(a: Avance): string {
  if (a.total <= 0) return "100%";
  return `${Math.min(100, (a.bytes / a.total) * 100)}%`;
}

/**
 * Un interruptor: el control de un ajuste, dibujado entero.
 *
 * **El pomo es un hermano y no un `::before`.** En WebKit un `<input>` no pinta
 * pseudoelementos, así que ahí el interruptor saldría sin la bolita **en la
 * ventana de macOS** mientras aquí, en Chromium, se vería perfecto: o sea el
 * fallo que solo aparece en la máquina del cliente. Lleva `aria-hidden` porque
 * no es información, es la pieza que se mueve.
 *
 * **El marcado es el mismo en los cuatro sistemas y lo que cambia es el CSS**:
 * la casilla cuadrada de 18 px en la base y la píldora de 40 × 20 de Fluent en
 * Windows. Y **sigue siendo una casilla**, no un `role="switch"`: cambiarlo
 * renombraría el control para quien usa un lector de pantalla y para las
 * pruebas, que lo buscan por `getByRole("checkbox")`.
 */
export function Interruptor({
  id,
  puesto,
  trabajando,
  alCambiar,
  rotulo,
}: {
  id?: string;
  puesto: boolean;
  trabajando?: boolean;
  alCambiar: (v: boolean) => void;
  /** Para los que no tienen rótulo al lado porque lo dice el título del bloque. */
  rotulo?: string;
}) {
  return (
    <span className="interruptor">
      <input
        type="checkbox"
        id={id}
        checked={puesto}
        disabled={trabajando}
        onChange={(e) => alCambiar(e.target.checked)}
        aria-label={rotulo}
      />
      <span className="pomo" aria-hidden="true" />
    </span>
  );
}

/**
 * Una tarjeta de ajuste: qué se decide, qué cuesta y con qué se cambia.
 *
 * Es la anatomía de la SettingsCard de WinUI (ADR 0066) y de la fila agrupada de
 * los Ajustes del Sistema de macOS: **el texto a un lado y el control al otro**.
 * Aquí hay una sola forma en el marcado y una gramática por sistema en el CSS,
 * que es lo que impide que mantener cuatro aspectos sea mantener cuatro
 * interfaces.
 *
 * **La nota va fuera del `label`**, y eso no es cosmético: el nombre accesible
 * del control es lo que dice el rótulo y nada más. Metiéndola dentro, el control
 * pasaría a llamarse «Descargar el icono de cada sitio de la bóveda Una de las
 * dos salidas a internet…» y dejarían de encontrarlo tanto las pruebas como
 * quien lo busca con un lector de pantalla.
 *
 * **No es para cualquier casilla**: una casilla dentro de un formulario —«La he
 * apuntado en un sitio seguro»— sigue siendo una casilla en los cuatro sistemas,
 * y ésas se quedan en `.fila-ajuste`.
 *
 * **Y desde la ADR 0082 también es la fila de una acción y la de una cosa de una
 * lista** —exportar, un equipo de la cuenta, un apunte del registro—: el texto a un lado
 * y lo que se puede hacer al otro.
 */
export function TarjetaAjuste({
  id,
  titulo,
  nota,
  aviso,
  puesto,
  trabajando,
  alCambiar,
  control,
  sangrada,
  avisa,
  elemento,
  icono,
}: {
  /**
   * El del control, para que pulsar el rótulo lo accione. **Sin él, el rótulo no acciona
   * nada**, que es lo que tiene que pasar cuando el botón hace algo en el acto —olvidar
   * un equipo, retirar un permiso—.
   */
  id?: string;
  titulo: ReactNode;
  nota?: ReactNode;
  /** Lo que hay que saber antes de tocarlo. Va debajo de la nota, no en su lugar. */
  aviso?: ReactNode;
  puesto?: boolean;
  trabajando?: boolean;
  alCambiar?: (v: boolean) => void;
  /**
   * Cuando no es un interruptor: un desplegable, un botón, o varios dentro de un
   * `.mandos`. Sin él y sin `alCambiar`, la fila solo informa: no lleva nada a la derecha.
   */
  control?: ReactNode;
  /** Cuelga de la de arriba: es una cosa más sobre algo que ya está decidido. */
  sangrada?: boolean;
  /** La nota cuenta un riesgo que ya está corriendo, no lo que pasaría. */
  avisa?: boolean;
  /** Una cosa de una lista y no un ajuste: en KDE no lleva la forma de un formulario. */
  elemento?: boolean;
  /**
   * El dibujo de delante, por su nombre de `Icono` o ya hecho.
   *
   * **Va en el marcado de los cuatro sistemas y sólo lo enseña Windows** (ADR 0090): allí
   * es el `HeaderIcon` de una `SettingsCard`, y en los otros tres un ajuste no lleva
   * dibujo. Decidir aquí si se monta sería decidir el aspecto en el marcado.
   */
  icono?: string | ReactNode;
}) {
  // **Sin nada que cambiar no hay interruptor**: «Dónde se guarda» salía con uno apagado
  // que no hacía nada, y lo vio el cliente (2.92.1).
  const propio = control !== undefined || !alCambiar;
  const laNota = nota ? <p className={avisa ? "aviso" : "nota"}>{nota}</p> : null;
  const elAviso = aviso ? <p className="aviso">{aviso}</p> : null;
  return (
    <div
      className={[
        "ajuste",
        propio ? "con-control" : "",
        propio && !control && !elemento ? "solo-informa" : "",
        sangrada ? "sangrada" : "",
        elemento ? "elemento" : "",
        icono ? "con-icono" : "",
        // Sin nota, el rótulo se centra con su control en vez de quedarse en su renglón.
        laNota || elAviso ? "" : "sola",
      ]
        .filter(Boolean)
        .join(" ")}
    >
      {icono ? (
        <span className="icono-de-ajuste" aria-hidden="true">
          {typeof icono === "string" ? <Icono nombre={icono} grande /> : icono}
        </span>
      ) : null}
      <label htmlFor={id}>{titulo}</label>
      {propio ? (
        control
      ) : (
        <Interruptor id={id} puesto={puesto ?? false} trabajando={trabajando} alCambiar={alCambiar} />
      )}
      {laNota && elAviso ? (
        <div className="notas">
          {laNota}
          {elAviso}
        </div>
      ) : (
        (laNota ?? elAviso)
      )}
    </div>
  );
}

/**
 * La barra de título de la ventana, cuando la dibuja Esfinge (ADR 0066).
 *
 * # Por qué está siempre en el marcado
 *
 * Se dibuja en los cuatro sistemas y **la esconde el CSS** donde la barra la
 * pinta el sistema. Lo contrario —montarla solo si el marco es nuestro— parece
 * lo evidente y rompe dos cosas: la regla de la ADR 0064 de que el marcado es el
 * mismo en todos los sistemas, y, más caro en el día a día, **la simulación por
 * URL**, que cambia de aspecto sin recargar nada. Escondida con `display: none`
 * no está en el árbol de accesibilidad, no entra en el orden de tabulación y
 * ninguna prueba la encuentra, así que donde no se usa no existe.
 *
 * # Y por qué el doble clic va a mano
 *
 * Wails no lo trae: no hay un solo `dblclick` ni en su runtime ni en su capa de
 * Windows —mirado en el fuente, no deducido—. Lo que sí hace es **no empezar a
 * arrastrar cuando hay más de un clic** (`e.detail !== 1`), que es justo el
 * hueco por donde esto cabe.
 */
/**
 * Lo que hace cualquier menú, en un sitio: se cierra al pulsar fuera y con Escape.
 * Lo comparten el de la ventana y el de cada fila.
 *
 * **El `pointerdown` va en captura**: con `click` normal, pulsar el propio botón cerraría
 * y volvería a abrir en el mismo gesto.
 */
function usaMenu() {
  const [abierto, setAbierto] = useState(false);
  const caja = useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (!abierto) return;
    const fuera = (e: PointerEvent) => {
      if (!caja.current?.contains(e.target as Node)) setAbierto(false);
    };
    const escape = (e: KeyboardEvent) => {
      if (e.key !== "Escape") return;
      setAbierto(false);
      // El foco vuelve a donde estaba: si no, se pierde con el menú.
      caja.current?.querySelector("button")?.focus();
    };
    document.addEventListener("pointerdown", fuera, true);
    document.addEventListener("keydown", escape);
    return () => {
      document.removeEventListener("pointerdown", fuera, true);
      document.removeEventListener("keydown", escape);
    };
  }, [abierto]);
  return { abierto, setAbierto, caja };
}

/** Una orden del menú de una fila. */
export type OrdenDeFila = { rotulo: string; hacer: () => void };

/**
 * El «•••» de una fila y su menú (ADR 0083).
 *
 * **El menú va colocado a mano y no con `absolute`**: las listas recortan lo que se sale
 * de ellas, que es lo que les redondea las esquinas, y la última fila dejaría el suyo
 * cortado. Con `fixed` sale de la lista, y si abajo no cabe, se abre hacia arriba.
 */
export function MenuDeFila({ nombre, ordenes }: { nombre: string; ordenes: OrdenDeFila[] }) {
  const { abierto, setAbierto, caja } = usaMenu();
  const menu = useRef<HTMLDivElement>(null);
  const [sitio, setSitio] = useState<{ top: number; right: number } | null>(null);

  useLayoutEffect(() => {
    if (!abierto || !menu.current || !caja.current) {
      setSitio(null);
      return;
    }
    // **Sigue a su fila al desplazar, y se va si la fila se va.** Cerrarse al primer
    // desplazamiento parecía más sencillo y lo cerraba la inercia de uno anterior: se
    // pulsaba, y el menú no llegaba a verse.
    const colocar = () => {
      if (!menu.current || !caja.current) return;
      const b = caja.current.getBoundingClientRect();
      if (b.bottom < 0 || b.top > window.innerHeight) return setAbierto(false);
      const alto = menu.current.offsetHeight;
      const cabe = b.bottom + 4 + alto <= window.innerHeight - 8;
      setSitio({
        top: cabe ? b.bottom + 4 : Math.max(8, b.top - 4 - alto),
        right: document.documentElement.clientWidth - b.right,
      });
    };
    colocar();
    window.addEventListener("scroll", colocar, true);
    window.addEventListener("resize", colocar);
    return () => {
      window.removeEventListener("scroll", colocar, true);
      window.removeEventListener("resize", colocar);
    };
  }, [abierto]);

  // El foco, **cuando ya se ve**: a algo escondido no se le puede dar, y no lo dice.
  const colocado = sitio !== null;
  useLayoutEffect(() => {
    if (colocado) menu.current?.querySelector("button")?.focus({ preventScroll: true });
  }, [colocado]);

  return (
    <div className="menu-de-fila" ref={caja}>
      <button
        type="button"
        className="mas-acciones"
        aria-haspopup="menu"
        aria-expanded={abierto}
        aria-label={`Más acciones de «${nombre}»`}
        title="Más acciones"
        onClick={() => setAbierto((a) => !a)}
      >
        <svg viewBox="0 0 16 16" aria-hidden="true">
          <circle cx="3" cy="8" r="1.4" />
          <circle cx="8" cy="8" r="1.4" />
          <circle cx="13" cy="8" r="1.4" />
        </svg>
      </button>
      {abierto && (
        <div
          className="emergente-menu"
          role="menu"
          ref={menu}
          style={sitio ? { position: "fixed", ...sitio } : { position: "fixed", visibility: "hidden" }}
          onKeyDown={(e) => {
            if (e.key !== "ArrowDown" && e.key !== "ArrowUp") return;
            e.preventDefault();
            const todas = [...e.currentTarget.querySelectorAll("button")];
            const i = todas.indexOf(document.activeElement as HTMLButtonElement);
            todas[(i + (e.key === "ArrowDown" ? 1 : -1) + todas.length) % todas.length].focus();
          }}
        >
          {ordenes.map((o) => (
            <button
              key={o.rotulo}
              type="button"
              role="menuitem"
              onClick={() => {
                setAbierto(false);
                o.hacer();
              }}
            >
              {o.rotulo}
            </button>
          ))}
        </div>
      )}
    </div>
  );
}

/**
 * La huella que hay que comparar con otra persona, en grande y en grupos (ADR 0083).
 *
 * Es lo único que protege del servidor en el primer envío (ADR 0043), y se dicta por
 * teléfono: partida por donde caiga, se pierde el sitio a la segunda línea.
 */
export function HuellaGrande({ valor }: { valor: string }) {
  return (
    <code className="huella-grande seleccionable" aria-label={valor}>
      {valor.split("-").map((g, i) => (
        <span key={i}>{g}</span>
      ))}
    </code>
  );
}

/**
 * El menú principal de la ventana, en un botón de la cabecera (ADR 0071).
 *
 * # Dónde se ve
 *
 * **Donde este sistema no lleva barra de menús**, que hoy es GNOME. Lo decide Go
 * —`app.MenuDelSistema`— y llega como `data-menu` en la raíz; el CSS lo esconde
 * donde sobra. Va en el marcado de los cuatro sistemas por lo mismo que la barra
 * de título: montarlo sólo donde se usa rompe que el marcado sea el mismo
 * (ADR 0064) y la simulación por URL, que cambia de aspecto sin recargar.
 *
 * # Qué lleva dentro, y qué no
 *
 * Lo que la barra de menús tenía **y no está en ninguna otra parte**: los dos
 * enlaces de ayuda. Y dos que sí están en Ajustes —buscar actualizaciones y
 * Acerca de—, porque un menú principal de GNOME los lleva siempre y quien lo
 * abre los busca ahí.
 *
 * **No lleva «Ver»**: esas seis entradas son la barra lateral, y repetirlas en un
 * menú es decir dos veces lo mismo. Lo que sí había que reponer son sus atajos,
 * y eso lo hace `App.tsx` con el teclado, no este menú.
 *
 * **Ni «Edición» ni «Ventana»**: en Linux los atajos de edición los resuelve el
 * propio webview, y minimizar o ir a pantalla completa los tiene el gestor de
 * ventanas.
 */
export function MenuPrincipal({ obedecer }: { obedecer: (o: Orden) => void }) {
  const { abierto, setAbierto, caja } = usaMenu();

  const hacer = (que: string) => () => {
    setAbierto(false);
    obedecer({ que, texto: "" });
  };

  return (
    <div className="menu-principal" ref={caja}>
      <button
        type="button"
        className="boton-menu"
        aria-haspopup="menu"
        aria-expanded={abierto}
        aria-label="Menú principal"
        title="Menú principal"
        onClick={() => setAbierto((a) => !a)}
      >
        <svg viewBox="0 0 16 16" aria-hidden="true">
          <rect x="2" y="3.25" width="12" height="1.5" rx=".75" />
          <rect x="2" y="7.25" width="12" height="1.5" rx=".75" />
          <rect x="2" y="11.25" width="12" height="1.5" rx=".75" />
        </svg>
      </button>

      {abierto && (
        <div className="emergente-menu" role="menu">
          <button type="button" role="menuitem" onClick={hacer("actualizar:buscar")}>
            Buscar actualizaciones…
          </button>
          <button type="button" role="menuitem" onClick={hacer("ir:ajustes")}>
            Acerca de Esfinge
          </button>
          <hr />
          {/* Los enlaces salen al navegador del sistema: Wails intercepta un
              «target=_blank» y lo abre fuera, que es lo que ya hacen los de la
              bienvenida y el de la banda de versión nueva. */}
          <a
            role="menuitem"
            href="https://github.com/webcafeina/esfinge"
            target="_blank"
            rel="noreferrer"
            onClick={() => setAbierto(false)}
          >
            Documentación de Esfinge
          </a>
          <a
            role="menuitem"
            href="https://github.com/webcafeina/esfinge/blob/main/docs/seguridad.md"
            target="_blank"
            rel="noreferrer"
            onClick={() => setAbierto(false)}
          >
            Qué protege y qué no
          </a>
        </div>
      )}
    </div>
  );
}

/**
 * El glifo de un botón de ventana.
 *
 * **En GNOME son los de Yaru** y no los nuestros: desde que Esfinge dibuja el
 * marco (ADR 0073) esos tres botones son suyos, y el cliente los vio por lo que
 * eran — «propios, no los nativos». Son los mismos cuatro que ya eligió para
 * Apolo, cosechados aquí con nuestro guion desde el commit fijado.
 *
 * **Se elige aquí y no pasando los tres por `Icono` a secas**, que sería lo
 * bonito: `Icono` cae al juego dibujado cuando un nombre no está en el del
 * sistema, y los de ventana **no existen en el de Fluent**, así que hacerlo
 * así le cambiaría los glifos a Windows — que hoy funcionan y están revisados.
 * Lo que cambia aquí es el dibujo, no dónde cae nada, así que el marcado sigue
 * siendo el mismo en los cuatro sistemas (ADR 0064).
 */
function GlifoDeVentana({ nombre, children }: { nombre: string; children: ReactNode }) {
  // Donde hay juego nativo, el suyo: Yaru en GNOME y Breeze en KDE. En Breeze
  // minimizar y maximizar **son los chevrones** —sus ficheros son enlaces a
  // `go-down` y `go-up`—, que es lo que dibuja su decoración. Donde no lo hay,
  // el dibujo de la casa que viene como hijo.
  if (esGnome() || esKde()) return <Icono nombre={nombre} />;
  return (
    <svg viewBox="0 0 10 10" aria-hidden="true">
      {children}
    </svg>
  );
}

export function BarraDeTitulo({
  panelAbierto,
  alMenu,
  alVolver,
}: {
  /** Para decir en el botón si lo que va a hacer es abrir o cerrar el panel. */
  panelAbierto?: boolean;
  alMenu?: () => void;
  /** Sólo cuando la pantalla que se ve tiene adónde volver (`atras.ts`). */
  alVolver?: () => void;
}) {
  const [maximizada, setMaximizada] = useState(false);

  /**
   * Cómo está el botón de maximizar, **dicho desde fuera**.
   *
   * Sobre ese botón hay una ventana invisible de Windows, que es lo único que
   * hace salir el menú de Snap (ADR 0066), y se queda con el ratón: desde que
   * está ahí **la página no se entera de que alguien pasa por encima**, así que
   * el `:hover` del CSS no se dispara nunca y el botón se quedaría muerto
   * mientras los otros dos se iluminan. Lo dice Go, que es quien lo sabe.
   *
   * Fuera de Windows ese aviso no llega nunca y esto se queda en «fuera», que
   * es lo correcto: allí manda el `:hover` de siempre.
   */
  const [elMaximizar, setElMaximizar] = useState<"fuera" | "encima" | "pulsado">("fuera");
  useEffect(() => esfinge.alCambiarElBotonDeMaximizar(setElMaximizar), []);

  // Se le pregunta a la ventana en vez de llevar la cuenta: maximizar también se
  // hace arrastrando a la parte de arriba y con el teclado, y una cuenta propia
  // se desalinearía con el sistema sin que nada avisara.
  const mirar = () => void ventana.estaMaximizada().then(setMaximizada);
  useEffect(() => {
    mirar();
    window.addEventListener("resize", mirar);
    return () => window.removeEventListener("resize", mirar);
  }, []);

  const alternar = () => {
    ventana.alternarMaximizada();
    mirar();
  };

  // **Que esté maximizada se dice en la raíz**, donde ya viven `data-sistema`,
  // `data-barra` y los demás. Lo necesita el CSS de GNOME: ahí la ventana lleva
  // esquinas redondeadas y un margen para la sombra (ADR 0073), y maximizada hay
  // que quitarle las dos — si no, se ven esquinas redondeadas y un hueco contra
  // el borde de la pantalla.
  //
  // Lo pone este componente y no `ponerEnLaRaiz`, que es quien pone los demás,
  // porque esto **cambia mientras la ventana vive** y aquél resuelve la
  // plataforma una vez, antes del primer pintado.
  useEffect(() => {
    document.documentElement.dataset.maximizada = maximizada ? "si" : "no";
  }, [maximizada]);

  return (
    <div className="barra-titulo" onDoubleClick={alternar}>
      {/* **La hamburguesa va aquí y no encima del panel**, que es lo que une las
          dos cosas: en una ventana con NavigationView, Windows pone la barra de
          título alta —48 y no 32— y el botón que pliega el panel dentro de ella,
          alineado con la columna de iconos. Con el botón encima del panel, la
          barra y el panel se leen como dos piezas pegadas en vez de una.
          Lleva `no-drag` como los de la derecha: si no, pulsarlo arrastraría. */}
      {/* **El botón de atrás, antes del de plegar** (Windows, Tanda B), que es donde
          lo pone el `TitleBar` de Windows 11, y sólo cuando hay adónde volver. Va en
          el marcado de los cuatro sistemas y lo enseña la hoja de quien lo lleve; los
          demás conservan su «← Volver» en el contenido. El doble clic se queda aquí:
          dos pulsaciones seguidas sobre un botón no son maximizar la ventana. */}
      {alVolver && (
        <button
          type="button"
          className="boton-atras"
          onClick={alVolver}
          onDoubleClick={(e) => e.stopPropagation()}
          aria-label="Volver"
          title="Volver"
        >
          <svg viewBox="0 0 16 16" aria-hidden="true">
            <path
              d="M14 8H2.5M7 3.5 2.5 8 7 12.5"
              stroke="currentColor"
              fill="none"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          </svg>
        </button>
      )}
      {alMenu && (
        <button
          type="button"
          className="boton-menu"
          onClick={alMenu}
          aria-expanded={panelAbierto ?? true}
          aria-label={panelAbierto ? "Plegar el menú" : "Desplegar el menú"}
          title={panelAbierto ? "Plegar el menú" : "Desplegar el menú"}
        >
          <svg viewBox="0 0 16 16" aria-hidden="true">
            <path d="M1.5 4h13M1.5 8h13M1.5 12h13" stroke="currentColor" fill="none" />
          </svg>
        </button>
      )}

      {/* El nombre de la ventana, que es lo que dibujaría el sistema si no lo
          dibujáramos nosotros. No es la marca volviendo al cromo (ADR 0065): es
          el título de la ventana, y en Windows lo lleva cualquier aplicación. */}
      {/* **El icono de la aplicación, delante del nombre** (ADR 0087), que es donde
          lo pone el `TitleBar` de Windows 11. Decorativo: el nombre va escrito al
          lado. Va en el marcado de los cuatro sistemas y lo enseña la hoja de quien
          lo lleve —hoy, Windows—. `draggable` apagado, o arrastrar la ventana por
          aquí arrastraría la imagen. */}
      <img className="icono-de-ventana" src="/favicon.png" alt="" draggable={false} />
      <span className="titulo-ventana">Esfinge</span>

      <div className="botones-ventana">
        <button type="button" aria-label="Minimizar la ventana" onClick={ventana.minimizar}>
          <GlifoDeVentana nombre="ventana-minimizar">
            <path d="M0 5h10" stroke="currentColor" fill="none" />
          </GlifoDeVentana>
        </button>
        <button
          type="button"
          aria-label={maximizada ? "Restaurar la ventana" : "Maximizar la ventana"}
          onClick={alternar}
          data-estado={elMaximizar === "fuera" ? undefined : elMaximizar}
        >
          {/* Restaurar lleva dos marcos escalonados, como en Windows: el de
              detrás abierto por abajo, que es lo que lo distingue del cuadrado
              de maximizar a este tamaño. */}
          <GlifoDeVentana nombre={maximizada ? "ventana-restaurar" : "ventana-maximizar"}>
            {maximizada ? (
              <path d="M2.5 2.5V0.5h7v7h-2M0.5 2.5h7v7h-7z" stroke="currentColor" fill="none" />
            ) : (
              <path d="M0.5 0.5h9v9h-9z" stroke="currentColor" fill="none" />
            )}
          </GlifoDeVentana>
        </button>
        <button
          type="button"
          className="cerrar"
          aria-label="Cerrar la ventana"
          onClick={ventana.cerrar}
        >
          <GlifoDeVentana nombre="ventana-cerrar">
            <path d="M0.5 0.5l9 9M9.5 0.5l-9 9" stroke="currentColor" fill="none" />
          </GlifoDeVentana>
        </button>
      </div>
    </div>
  );
}

/**
 * Si la ventana da de sí para tener el panel de navegación abierto al lado.
 *
 * 860 px no es un número redondo: es **donde la columna de contenido deja de
 * crecer**. Por debajo, abrir el panel le quita sitio a lo que se está
 * haciendo; por encima, cabe de sobra. La misma medida que ya manda en el resto
 * de la hoja.
 *
 * Se suscribe al medio y no se mira una vez: la ventana se redimensiona, y una
 * lectura al montar deja el panel decidido con el tamaño de entonces.
 */
export function laVentanaEsAncha(): boolean {
  const medio = "(min-width: 860px)";
  const [ancha, setAncha] = useState(() => window.matchMedia(medio).matches);
  useEffect(() => {
    const mq = window.matchMedia(medio);
    const alCambiar = () => setAncha(mq.matches);
    mq.addEventListener("change", alCambiar);
    alCambiar();
    return () => mq.removeEventListener("change", alCambiar);
  }, []);
  return ancha;
}
