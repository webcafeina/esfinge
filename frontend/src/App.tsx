import { useCallback, useEffect, useRef, useState, type CSSProperties } from "react";
import { obedecerEdicion } from "./ordenes";
import { aplicarTema } from "./tema";
import { usaAtras } from "./atras";
import { cabeceraEsBarraDeTitulo, laPlataforma } from "./plataforma";
import {
  alAbrirFichero,
  alDescargar,
  alHaberNovedad,
  alOrdenar,
  alPedirloUnAgente,
  alApuntarloElAgente,
  alQuererAlgoUnAgente,
  alPedirloUnNavegador,
  alProgresar,
  alSoltarFicheros,
  enWails,
  ventana,
  esfinge,
  type Alfabeto,
  type Apertura,
  type Avance,
  type Entrada,
  type EstadoDelAgente,
  type EstadoDelNavegador,
  type EstadoDesbloqueo,
  type Medida,
  type Orden,
  type Novedad,
  type Preferencias,
  type Progreso as TipoProgreso,
  type ResultadoFichero,
  CARACTERES_MINIMO,
  CARACTERES_MAXIMO,
  NUNCA,
  alCambiarLaBoveda,
  alBloquearseLaBoveda,
  alCambiarElEstadoDeLaBoveda,
} from "./puente";
import {
  BandaNovedad,
  BarraDeTitulo,
  BarraLateral,
  laVentanaEsAncha,
  CampoClave,
  GlifoDeLateral,
  Icono,
  Interruptor,
  Marca,
  nombreDe,
  PanelResultado,
  Progreso,
  Segmentado,
  TarjetaAjuste,
  ZonaFicheros,
  MenuPrincipal,
} from "./componentes";
import {
  avisoDelSistemaAlGuardar,
  BorrarLaBoveda,
  Boveda,
  Ceremonia,
  Seguridad,
  Traer,
  usaEstadoDeLaBoveda,
  usaLatidoDeActividad,
} from "./boveda";
import { Proyectos } from "./proyectos";
import {
  Asistente,
  Bienvenida,
  GrupoCuenta,
  haceCuanto,
  usaCuenta,
  usaSincroAlVolver,
  type TipoAsistente,
} from "./cuenta";

// **«mcp» no es una pantalla, es una puerta a un bloque de Ajustes.** Se pidió así
// —«para no hacer una pantalla nueva»— y tiene su razón: lo que hay ahí dentro son
// ajustes, y partirlos en dos sitios obligaría a decidir cuál enseña el interruptor.
// Lo que gana es que **se encuentre**: quien busca cómo conectar su agente no mira en
// Ajustes, mira en la barra.
/**
 * Las secciones de la ventana.
 *
 * **«Cifrar» es las dos cosas desde la Tanda C** (2026-12-14): cifrar y descifrar
 * eran dos filas y dos títulos para el mismo componente parametrizado —cambia el
 * rótulo del campo y el del botón—, y el cliente las juntó en una con un conmutador
 * dentro. Lo que **no** desaparece son las dos órdenes: `ir:cifrar` e `ir:descifrar`
 * siguen existiendo porque las manda el menú del sistema, los atajos y el doble clic
 * en un `.esf`, y ahora llevan a la misma sección **poniendo el conmutador**.
 */
type Tarea =
  | "cifrar"
  | "generar"
  | "boveda"
  | "proyectos"
  | "historial"
  | "mcp"
  | "ajustes";
type Modo = "texto" | "ficheros";

export default function App() {
  /**
   * **Se abre en la bóveda** (2026-12-10, pedido por el cliente al agrupar la barra
   * lateral, ADR 0077): «debe abrir en Personal ya, que es el primer elemento que
   * sale». Abría en «Cifrar», que era la primera fila cuando las secciones eran una
   * lista plana y pasó a estar en el segundo grupo: al arrancar, lo marcado quedaba
   * en medio de la barra y lo primero que se lee no era dónde estás.
   *
   * Sin bóveda creada, esta pantalla es la que ofrece crearla, así que estrenar
   * Esfinge lleva directo a lo que hay que hacer en vez de a cifrar un fichero
   * suelto. Y con bóveda, a la pantalla que pide la contraseña maestra, que es lo
   * que se iba a hacer de todos modos.
   */
  const [tarea, setTarea] = useState<Tarea>("boveda");
  // La salida de lo que se está viendo, si la tiene: la pinta la barra de título
  // donde su sistema la lleva ahí (`atras.ts`).
  const atras = usaAtras(tarea);

  /**
   * El panel de navegación, en los tres estados del NavigationView de WinUI.
   *
   * **Abierto** con la ventana ancha; **compacto** —solo los iconos— al plegarlo
   * o cuando la ventana se estrecha; y **encima** del contenido cuando, estando
   * estrecha, se pide desplegarlo. Ese tercero no es un adorno: en una ventana
   * estrecha, empujar el contenido 240 px lo dejaría sin sitio para nada.
   *
   * El atributo se pone en los cuatro sistemas y **lo lee solo la hoja de
   * Windows**, que es quien hoy pliega. Así esto no es una decisión de aspecto
   * tomada en el marcado, que es lo que vigila `TestElAspectoNoSeDecideEnElMarcado`.
   */
  const [plegado, setPlegado] = useState(false);
  const [encima, setEncima] = useState(false);
  const ancha = laVentanaEsAncha();
  const panel: "abierto" | "compacto" | "encima" = ancha
    ? plegado
      ? "compacto"
      : "abierto"
    : encima
      ? "encima"
      : "compacto";
  // Lo que se ha visitado alguna vez. Una sección se monta la primera vez que se
  // entra en ella y a partir de ahí se queda, solo que escondida.
  const [visitadas, setVisitadas] = useState<Set<Tarea>>(() => new Set<Tarea>(["cifrar"]));

  /**
   * Cuál de las dos mitades de «Cifrar o descifrar» se está mirando (Tanda C).
   *
   * **Son dos paneles y no uno con la acción cambiada**, igual que las secciones:
   * con un solo componente al que se le cambia el prop, React conserva su estado y
   * el texto que se estaba cifrando aparecería dentro de «El texto cifrado». Cada
   * mitad guarda lo suyo y se puede ir y volver, que es lo que hacían las dos
   * secciones de antes.
   */
  const [accion, setAccion] = useState<"cifrar" | "descifrar">("cifrar");
  const [accionesVistas, setAccionesVistas] = useState(
    () => new Set<"cifrar" | "descifrar">(["cifrar"]),
  );
  const irAlCifrado = useCallback((cual: "cifrar" | "descifrar") => {
    setTarea("cifrar");
    setAccion(cual);
    setAccionesVistas((antes) => (antes.has(cual) ? antes : new Set(antes).add(cual)));
  }, []);

  useEffect(() => {
    setVisitadas((antes) => (antes.has(tarea) ? antes : new Set(antes).add(tarea)));
  }, [tarea]);
  const [version, setVersion] = useState("");
  const [alArrancar, setAlArrancar] = useState<Apertura | null>(null);
  // Cambia cada vez que el sistema manda ficheros, para que la pantalla de
  // descifrar se rehaga con ellos aunque ya estuviera abierta.
  const [tanda, setTanda] = useState(0);

  // La clave que viene del generador. El sello es un contador y no el valor:
  // lo que dispara el efecto de abajo es que **cambie**, y pedir dos veces
  // seguidas la misma contraseña es perfectamente posible.
  const [claveGenerada, setClaveGenerada] = useState<{ valor: string; sello: number } | null>(null);

  // La cuenta (ADR 0035): sin elegir todavía, toca la bienvenida; y el asistente
  // para crearla o entrar, que va a ventana entera. `selloBoveda` rehace la
  // sección de la bóveda al terminar, que ya no es la de antes.
  const [cuenta, refrescarCuenta] = usaCuenta();
  const [asistente, setAsistente] = useState<{ tipo: TipoAsistente; hayBoveda: boolean } | null>(null);
  const [selloBoveda, setSelloBoveda] = useState(0);
  // Si en «Proyectos» se está mirando quién tiene acceso al que está abierto, que es una
  // pantalla propia (ADR 0083). Vive aquí porque se llega por dos sitios —la barra de
  // dentro del proyecto y su fila de la lista— y «Proyectos» de la izquierda la cierra.
  const [elAcceso, setElAcceso] = useState(false);
  // Salir del proyecto pide dos clics, y **hay dos sitios donde darlos**: el botón de la
  // barra y «Personal», a la izquierda. Con un estado en cada uno, el primer clic en uno
  // no armaría el otro.
  const [saliendo, setSaliendo] = useState(false);
  // Y lo mismo hacia Ajustes → Cuenta, que es donde se compara la huella de un
  // servidor: **un contador y no un booleano**, porque lo que llega es un gesto y
  // pulsarlo dos veces tiene que volver a llevar allí.
  const [verLaCuenta, setVerLaCuenta] = useState(0);
  usaSincroAlVolver(cuenta?.modo === "cuenta");

  // Lo que pide un agente de IA, **a este nivel y no dentro de Ajustes** (ADR 0054).
  //
  // Está aquí porque la tarjeta de aprobación se dibuja en cualquier pantalla, y
  // porque el estado tiene que ser uno: Ajustes también lo necesita —la orden de
  // configurar, la lista de agentes, el registro— y con una copia en cada sitio
  // aprobar arriba dejaría la de abajo diciendo lo de antes.
  const [elAgente, setElAgente] = useState<EstadoDelAgente | null>(null);
  const leerAgente = useCallback(() => {
    esfinge.estadoDelAgente().then(setElAgente).catch(() => {});
  }, []);

  // Y lo mismo con el navegador, por lo mismo: la pregunta de emparejarse se dibuja
  // arriba y en cualquier pantalla, y Ajustes necesita el resto del estado —por dónde
  // escucha, a quién se ha avisado—, así que el estado es uno y se lo pasa la ventana.
  const [navegador, setNavegador] = useState<EstadoDelNavegador | null>(null);
  const leerNavegador = useCallback(() => {
    esfinge.estadoDelNavegador().then(setNavegador).catch(() => {});
  }, []);
  useEffect(() => {
    // Quien lo pide está mirando la otra ventana, así que esto tiene que aparecer
    // **sin que nadie recargue nada**.
    const dejarDeOir = alPedirloUnNavegador(leerNavegador);
    leerNavegador();
    return dejarDeOir;
  }, [leerNavegador]);

  useEffect(() => {
    // Quien pide está mirando su terminal, no esta ventana, así que esto tiene que
    // aparecer **sin que nadie recargue nada**. Son tres eventos y no uno: pedir
    // emparejarse, pedir un secreto, y haberlo dado —que es cuando se escribe el
    // apunte del registro, porque al aprobar todavía no hay nada que enseñar—.
    const dejarDeOirPide = alPedirloUnAgente(leerAgente);
    const dejarDeOirQuiere = alQuererAlgoUnAgente(leerAgente);
    const dejarDeOirApuntes = alApuntarloElAgente(leerAgente);
    // **Y dos eventos más, porque el registro vive dentro de la bóveda** (2026-11-09).
    // Los tres de arriba son del canal de los agentes, así que esto solo se volvía a
    // leer cuando hablaba un agente: abrir la bóveda, cerrarla o entrar en un proyecto
    // dejaba en pantalla **el registro de otra bóveda, o ninguno**, para siempre. Y
    // desde la ADR 0058 hay una fuente más que no pasa por aquí —la línea de comandos
    // de un servidor—, cuyos apuntes llegan **por la sincronización**: el cliente
    // escribió desde el VPS, la entrada apareció en la lista y el registro no, porque
    // nadie había vuelto a preguntar.
    //
    // **Son dos y no uno**, que es la distinción que este proyecto ya ha pagado:
    // `boveda-estado` es abrir, cerrar y conmutar; `boveda-cambiada` es que alguien de
    // fuera ha escrito —y lo manda la pasada de sincronización cuando baja algo—.
    const dejarDeOirBoveda = alCambiarElEstadoDeLaBoveda(leerAgente);
    const dejarDeOirEscrito = alCambiarLaBoveda(leerAgente);
    leerAgente();
    return () => {
      dejarDeOirPide();
      dejarDeOirQuiere();
      dejarDeOirApuntes();
      dejarDeOirBoveda();
      dejarDeOirEscrito();
    };
  }, [leerAgente]);

  const abrirAsistente = (tipo: TipoAsistente) => {
    esfinge
      .estadoBoveda()
      .then((e) => setAsistente({ tipo, hayBoveda: e.existe }))
      .catch(() => setAsistente({ tipo, hayBoveda: false }));
  };

  // El candado de la barra lateral: se pregunta una vez y luego lo avisa Go en
  // cada cambio. Crear la bóveda la deja abierta y también avisa.
  const [bovedaAbierta, setBovedaAbierta] = useState<boolean | null>(null);
  // Y **cuál** es la que está abierta (ADR 0050): con varias bóvedas, «Bóveda» a
  // secas en la barra de herramientas deja de identificar nada. Vacío es la personal.
  // El nombre viene **dentro del estado de la bóveda**: con la referencia sola
  // habría que pedir la lista para traducirla, y pedirla con la bóveda cerrada es
  // un error seguro que acaba como un 400 en la consola del navegador.
  const [nombreDelProyecto, setNombreDelProyecto] = useState("");
  useEffect(() => {
    const mirar = (abierta?: boolean) =>
      esfinge
        .estadoBoveda()
        .then((e) => {
          setBovedaAbierta(e.existe ? e.abierta : null);
          setNombreDelProyecto(e.abierta ? e.nombreDelProyecto : "");
        })
        .catch(() => abierta !== undefined && setBovedaAbierta(abierta));
    void mirar();
    return alCambiarElEstadoDeLaBoveda((abierta) => void mirar(abierta));
  }, []);

  const enUnProyecto = nombreDelProyecto !== "";

  // Lo armado no se queda esperando para siempre, ni pasa de un proyecto a otro: el clic
  // siguiente, días después, saldría de ahí sin que nadie lo haya pedido.
  useEffect(() => setSaliendo(false), [nombreDelProyecto]);
  useEffect(() => {
    if (!saliendo) return;
    const t = setTimeout(() => setSaliendo(false), 8000);
    return () => clearTimeout(t);
  }, [saliendo]);

  async function salirDelProyecto(a: Tarea) {
    if (!saliendo) {
      setSaliendo(true);
      return;
    }
    try {
      await esfinge.volverALaBovedaPersonal();
      setElAcceso(false);
      setSelloBoveda((n) => n + 1);
      setTarea(a);
    } finally {
      setSaliendo(false);
    }
  }



  const [novedad, setNovedad] = useState<Novedad | null>(null);
  /**
   * La versión que la persona ha quitado de en medio con «Ahora no».
   *
   * **Existe porque un aviso que llega tarde deshacía lo que ya se había decidido.** La
   * novedad entra por tres caminos —el evento que manda la comprobación de fondo, la
   * pregunta de «¿hay algo pendiente?» al montar, y el botón «Buscar ahora»—, y los dos
   * primeros son pasivos: una respuesta pedida **antes** del clic puede llegar **después**
   * y volver a abrir la banda que acababa de cerrarse. Es la misma familia que las
   * preferencias, donde una lectura en vuelo borraba el cambio que se acababa de hacer.
   *
   * Lo vio una prueba de interfaz en la máquina de la publicación —aquí pasaba, porque todo
   * llega antes del clic— y tiró dos intentos de publicar la 2.65.
   *
   * **Va en una `ref` y no en un estado**, y eso no es indiferente: el oyente del evento se
   * registra en el efecto de montar, así que una variable de estado quedaría **capturada en
   * su valor inicial** y la guarda no haría nada. Es el mismo cuidado que `cambiosHechos`.
   */
  const descartada = useRef("");

  /**
   * mostrarNovedad abre la banda porque **alguien lo ha pedido**: el botón «Buscar ahora» o
   * la orden del menú. Un gesto de la persona borra el «ahora no» de antes, que para eso lo
   * ha pedido.
   */
  const mostrarNovedad = useCallback((n: Novedad) => {
    if (!n.hay) return;
    descartada.current = "";
    setNovedad(n);
  }, []);

  /**
   * siNoLaHaQuitado abre la banda por los caminos **pasivos** —el evento de la comprobación
   * de fondo y la pregunta al montar—, y es el único sitio donde se mira si esa versión ya
   * se quitó de en medio. Uno solo, porque la misma regla escrita en dos sitios se desalinea
   * sola y aquí ya ha costado seis veces.
   */
  const siNoLaHaQuitado = useCallback((n: Novedad) => {
    if (!n.hay || n.version === descartada.current) return;
    setNovedad(n);
  }, []);
  const [avance, setAvance] = useState<Avance | undefined>();
  const [falloAlBajar, setFalloAlBajar] = useState("");
  const [instalando, setInstalando] = useState(false);

  /**
   * obedecer hace lo que se pide, **venga del menú del sistema o del de la ventana**.
   *
   * Es una sola función a propósito: donde no hay barra de menús la cabecera lleva su
   * botón (ADR 0071), y los dos tienen que hacer exactamente lo mismo. Escritos por
   * separado se desalinean solos, que es el patrón que en este proyecto ya ha costado
   * varios fallos.
   */
  const obedecer = useCallback(
    (o: Orden) => {
      if (obedecerEdicion(o)) return;
      if (o.que === "ir:cifrar" || o.que === "ir:descifrar") {
        // Las dos llevan a la misma sección y lo que cambian es el conmutador.
        irAlCifrado(o.que === "ir:cifrar" ? "cifrar" : "descifrar");
        return;
      }
      if (o.que.startsWith("ir:")) {
        setTarea(o.que.slice("ir:".length) as Tarea);
        return;
      }
      if (o.que === "actualizar:buscar") {
        setTarea("ajustes");
        esfinge
          .comprobarActualizacion()
          .then(mostrarNovedad)
          .catch(() => {});
      }
    },
    [mostrarNovedad],
  );

  useEffect(() => {
    esfinge.version().then(setVersion).catch(() => setVersion("?"));

    // El sistema, el escritorio y el vidrio **no se piden aquí**: los resuelve
    // `main.tsx` antes del primer pintado y los deja en la raíz del documento
    // (ver `plataforma.ts`). Pedirlos en un efecto era pedirlos después de
    // pintar, y de ellos cuelga todo el CSS de cada escritorio.

    // La comprobación de versiones sale a la red desde Go, en su propia
    // gorrutina, y puede contestar segundos después de abrirse la ventana. Por
    // eso se escucha el evento y además se pregunta: quien llega tarde al primero
    // se entera por lo segundo.
    const dejarDeEscuchar = alHaberNovedad(siNoLaHaQuitado);

    // Lo que se pide desde el menú del sistema. Las órdenes de edición las
    // resuelve ordenes.ts, que es quien sabe mirar el campo con el foco; aquí
    // quedan las que cambian de pantalla.
    const dejarDeObedecer = alOrdenar(obedecer);

    // **Los atajos de las secciones, donde no hay barra de menús que los lleve**
    // (ADR 0071). Colgaban del menú «Ver», así que al quitarlo en GNOME se
    // habrían perdido; aquí se reponen contra el mismo `obedecer`, que es lo que
    // garantiza que hagan lo mismo que hacían.
    //
    // **Y sólo donde no hay menú**, porque donde lo hay ya los tiene él y
    // escucharlos aquí además sería contestar dos veces a la misma tecla.
    const SECCIONES = ["cifrar", "descifrar", "generar", "boveda", "historial", "ajustes"];
    const atajos = (e: KeyboardEvent) => {
      if (!(e.ctrlKey || e.metaKey) || e.altKey || e.shiftKey) return;
      const n = Number(e.key);
      if (!Number.isInteger(n) || n < 1 || n > SECCIONES.length) return;
      e.preventDefault();
      obedecer({ que: `ir:${SECCIONES[n - 1]}`, texto: "" });
    };
    if (!laPlataforma().menuDelSistema) document.addEventListener("keydown", atajos);
    esfinge
      .novedadPendiente()
      .then(siNoLaHaQuitado)
      .catch(() => {});

    // Doble clic en un .esf: la aplicación se abre directamente en descifrar,
    // con el fichero puesto. Quien hace ese gesto quiere abrir ese fichero, no
    // buscarlo otra vez desde dentro.
    //
    // El orden importa. Primero se escucha, porque un fichero puede llegar en
    // cualquier momento —doble clic con Esfinge ya abierta—, y solo después se
    // pregunta por los que llegaron antes de que hubiera nadie escuchando. Al
    // revés queda un hueco por el que se pierde el fichero, que es lo que hacía
    // que la ventana se abriera vacía.
    const abrir = (a: Apertura) => {
      if (!a.modo) return;
      setAlArrancar(a);
      setTanda((n) => n + 1);
      irAlCifrado("descifrar");
    };

    const dejarDeAbrir = alAbrirFichero(abrir);
    esfinge.aperturaDeArranque().then(abrir).catch(() => {});

    return () => {
      if (!laPlataforma().menuDelSistema) document.removeEventListener("keydown", atajos);
      dejarDeEscuchar();
      dejarDeObedecer();
      dejarDeAbrir();
    };
  // **`obedecer` entra en las dependencias aunque no cambie nunca.** Es un
  // `useCallback` estable, así que el efecto sigue corriendo una sola vez al
  // montar; ponerlo es decir de dónde sale, no invitar a que se repita.
  }, [obedecer]);

  async function descargar() {
    setFalloAlBajar("");
    setAvance({ bytes: 0, total: novedad?.bytes ?? 0, hecho: false });

    const dejarDeEscuchar = alDescargar(setAvance);
    try {
      await esfinge.descargarActualizacion();
      // **Que la llamada vuelva ya dice que ha terminado**: Go no contesta hasta que el
      // fichero está en disco y comprobado. Antes sólo lo decía el evento, que va por
      // otro canal y sin orden respecto a ésta; si llegaba después ya no había quien lo
      // oyera, y la banda se quedaba en «Descargando… 0 %» para siempre. Tiró la 2.85.0.
      const total = novedad?.bytes ?? 0;
      setAvance({ bytes: total, total, hecho: true });
    } catch (e) {
      setAvance(undefined);
      setFalloAlBajar(mensaje(e));
    } finally {
      dejarDeEscuchar();
    }
  }

  if (asistente) {
    return (
      <Asistente
        tipo={asistente.tipo}
        version={version}
        hayBoveda={asistente.hayBoveda}
        alVolver={() => setAsistente(null)}
        alTerminar={() => {
          setAsistente(null);
          refrescarCuenta();
          setSelloBoveda((n) => n + 1);
          setTarea("boveda");
        }}
      />
    );
  }

  if (cuenta?.modo === "") {
    return (
      <Bienvenida
        version={version}
        alElegirLocal={refrescarCuenta}
        alCrearCuenta={() => abrirAsistente({ que: "crear" })}
        alEntrar={() => abrirAsistente({ que: "entrar" })}
      />
    );
  }

  return (
    <div className="ventana" data-panel={panel} data-ventana={ancha ? "ancha" : "estrecha"}>
      {/* La barra de título, que solo se ve donde la dibuja Esfinge (ADR 0066).
          Va siempre en el marcado: ver el componente. */}
      <BarraDeTitulo
        panelAbierto={panel !== "compacto"}
        alMenu={() => (ancha ? setPlegado(!plegado) : setEncima(!encima))}
        alVolver={atras}
      />

      <BarraLateral
        valor={tarea}
        alCambiar={(v) => {
          // «Proyectos» es la lista, también si lo que se miraba era un acceso.
          if (v === "proyectos") setElAcceso(false);
          setTarea(v);
          // Elegir cierra el panel que está **encima** del contenido, que es lo
          // que hace cualquier menú que tapa: dejarlo abierto esconde justo lo
          // que se acaba de pedir. Plegado o abierto del todo no se toca, que
          // ahí no tapa nada.
          if (panel === "encima") setEncima(false);
        }}
        version={version}
        bovedaAbierta={bovedaAbierta}
        nombreDelProyecto={nombreDelProyecto}
        saliendo={saliendo}
        alSalirDelProyecto={() => void salirDelProyecto("boveda")}
        compacto={panel === "compacto"}
      />

      {/* **El botón que pliega la barra lateral, en los cuatro sistemas.**
          En Windows el que lo hace es la hamburguesa de la barra de título, que allí
          la dibuja Esfinge (ADR 0066); donde la barra la pone el sistema no hay dónde
          ponerla. Va en el marcado de los cuatro y **lo esconde la hoja de quien no lo
          use**, que es la regla de la ADR 0064 y lo que hace que la simulación por URL
          cambie de aspecto sin recargar.

          **Y va aquí, colgando de la ventana, y no dentro de la barra de
          herramientas.** En macOS 27 esa cápsula vive **sobre la cabeza de la barra
          lateral** —pegada a su canto derecho— y **se desliza hasta los semáforos**
          cuando la barra se pliega; dentro de la barra de herramientas no puede
          hacerlo, porque allí es un hijo más de una fila. Metido en la fila se parecía
          sin serlo, que fue lo que el cliente vio al comparar con Apolo. */}
      <button
        type="button"
        className="boton-lateral"
        onClick={() => (ancha ? setPlegado(!plegado) : setEncima(!encima))}
        aria-expanded={panel !== "compacto"}
        aria-label={panel !== "compacto" ? "Ocultar la barra lateral" : "Enseñar la barra lateral"}
        title={panel !== "compacto" ? "Ocultar la barra lateral" : "Enseñar la barra lateral"}
      >
        {/* **El glifo es el del escritorio, no el de macOS.** Hasta el 2026-12-01
            esto era un `<svg>` escrito aquí mismo con el rectángulo de macOS, y
            salía igual en los cuatro sistemas: el cliente lo señaló comparando
            con Apolo, que usa el nativo. Pasando por `Icono` se elige solo —
            Breeze en KDE, Yaru en GNOME, y el dibujado donde no hay juego.

            **Y los dos estados sólo se distinguen en KDE**, como en Apolo:
            Breeze trae el de enseñar y el de ocultar, y Yaru no —su
            `sidebar-hide-symbolic` lleva atributos que el cosechador no sabe
            tratar y se niega a adivinar—. Pedir aquí una clave que un juego no
            tiene dejaría un estado con el glifo de macOS y el otro con el
            nativo, que se vería peor que no haberlo tocado. */}
        <GlifoDeLateral abierta={panel !== "compacto"} />
      </button>

      <div className="zona">
        {/* **El doble clic maximiza, donde la cabecera es la barra de título.**
            En GNOME lo es desde la ADR 0073, y ese gesto lo traía la barra de
            GTK: al dejar de ponerla el escritorio se perdió, y el cliente lo
            echó en falta con la 2.80.0. El manejador existía —en
            `BarraDeTitulo`— pero vive en la capa que va con
            `pointer-events: none` para no tapar la cabeza de la lateral, así
            que **no recibe clics**. Va aquí, que es la pieza que sí los recibe.

            **En los dos escritorios de Linux, no sólo en GNOME.** Esto se escribió
            cuando sólo GNOME dibujaba su marco, y al dárselo también a KDE se
            quedó con la condición de entonces: el cliente hizo doble clic en
            Kubuntu y no pasó nada. Es la guarda escrita para el caso que ya
            funcionaba, que en este proyecto ya ha costado varias veces. En
            Windows la barra de título es su propia banda y ya lo hace, y en
            macOS la cabecera **no** es la barra del sistema, así que ponerlo
            allí sería inventar un gesto que ese escritorio no tiene. */}
        <header
          className={enUnProyecto ? "herramientas en-proyecto" : "herramientas"}
          onDoubleClick={
            cabeceraEsBarraDeTitulo() ? () => ventana.alternarMaximizada() : undefined
          }
        >

          {/* **En qué bóveda se está trabajando.** Con varias, saber que la bóveda
              está abierta no basta: hay que saber cuál. Y el nombre **es el título**,
              no un rótulo al lado: puesto al lado, lo que más se leía seguía diciendo
              «Bóveda» y la pantalla parecía la personal. Lo vio el cliente con la
              2.38.0 —«parecería que estoy en mi bóveda personal»—. */}
          <div className="titulo">
            {tarea === "boveda" && (
              <span className="antetitulo">{enUnProyecto ? "Proyecto" : "Bóveda"}</span>
            )}
            <h1>{enUnProyecto && tarea === "boveda" ? nombreDelProyecto : TITULOS[tarea]}</h1>
          </div>
          {/* Y la salida, **siempre a la vista** mientras haya un proyecto abierto.
              Antes no estaba en ninguna parte: `VolverALaBovedaPersonal` existía en Go
              y no la llamaba nadie, así que la única forma de salir era bloquear la
              bóveda y desbloquear. */}
          {/* **Y quién tiene acceso, desde dentro.** La pantalla cuelga de «Proyectos»,
              pero **ahí no es donde se busca**: el cliente lo buscó dentro del proyecto,
              que es donde se está trabajando (2026-10-06). Esto lleva a ella. */}
          {enUnProyecto && tarea === "boveda" && (
            <button
              className="discreto"
              onClick={() => {
                setElAcceso(true);
                setTarea("proyectos");
              }}
            >
              Quién tiene acceso…
            </button>
          )}
          {/* Armada desde «Personal», sale estés donde estés: con la barra de la izquierda
              plegada es lo único que dice que falta un clic. */}
          {enUnProyecto && (tarea === "boveda" || tarea === "proyectos" || saliendo) && (
            <button
              className="discreto salir-proyecto"
              title="Cierra este proyecto y vuelve a tu bóveda personal"
              // **A la lista de proyectos, que es lo que dice el botón.** Lo pidió el
              // cliente con esas palabras: salir es salir de ahí, no entrar en otro sitio.
              onClick={() => void salirDelProyecto("proyectos")}
            >
              {saliendo ? "Sí, salir y cerrar" : "Salir del proyecto"}
            </button>
          )}
          {!enWails() && <span className="aparte">Modo desarrollo</span>}

          {/* **El menú de la ventana, donde el sistema no pone barra de menús**
              (ADR 0071). Va en el marcado de los cuatro y lo esconde el CSS de
              quien no lo use, como la barra de título. */}
          <MenuPrincipal obedecer={obedecer} />
        </header>

        {novedad && (
          <BandaNovedad
            novedad={novedad}
            avance={avance}
            error={falloAlBajar}
            instalando={instalando}
            alDescargar={descargar}
            alInstalar={() => {
              setInstalando(true);
              esfinge.instalarActualizacion().catch((e) => {
                setInstalando(false);
                setFalloAlBajar(mensaje(e));
              });
            }}
            alCerrar={() => {
              // Lo que se quita de en medio **se recuerda**, o un aviso pasivo que venga
              // detrás la vuelve a abrir.
              descartada.current = novedad.version;
              setNovedad(null);
            }}
          />
        )}

        {/* **Y lo que pide quien está fuera, aquí, pase lo que pase.** Mismo sitio que la
            banda de versión nueva —entre la barra y el contenido— y por la misma razón:
            es la ventana hablando, no la pantalla en la que estés trabajando. */}
        <LoQueEsperaRespuesta
          navegador={navegador}
          leerNavegador={leerNavegador}
          elAgente={elAgente}
          leerAgente={leerAgente}
        />

        <main className="contenido">
          {/* Cada sección se queda montada desde la primera vez que se visita, y
              lo que hace se esconde en vez de desmontarse.

              Antes se desmontaba al salir, y con ella se iba lo escrito: se
              tecleaba el secreto, se iba uno a Generar a por una clave, y al
              volver el campo estaba vacío. Justo el camino que la propia
              aplicación propone desde que existe «Usar como clave».

              **Montadas la primera vez, no todas de golpe**: Generar saca una
              contraseña nada más montarse, y una herramienta que cifra no debería
              fabricar un secreto que nadie ha pedido solo por si acaso. */}
          <Panel activo={tarea === "cifrar"} visitado={visitadas.has("cifrar")}>
            {/* **Una tarjeta para las dos mitades, y un solo conmutador** (Tanda C,
                2026-12-14). La primera versión pintaba un conmutador dentro de cada
                mitad, y entonces la selección **no se deslizaba nunca**: al pulsar
                «Descifrar» se escondía el panel con el conmutador pulsado y salía
                otro que ya lo traía puesto, que en macOS es un salto justo encima
                del de texto y ficheros, que sí se desliza. Con una sola instancia
                lo mueve `segmentados.ts` como a los demás.

                **`herramienta` acota la tanda**: la tarjeta que contiene la pantalla
                entera es cosa de cifrar, descifrar y generar, y sin esa marca el CSS
                alcanzaba a cualquier panel con un grupo dentro —la bóveda y Ajustes
                incluidos—, que es un rediseño que nadie ha visto. */}
            <div className="panel herramienta">
              <Segmentado<"cifrar" | "descifrar">
                nombre="Qué hacer"
                valor={accion}
                alCambiar={irAlCifrado}
                opciones={[
                  { valor: "cifrar", etiqueta: "Cifrar" },
                  { valor: "descifrar", etiqueta: "Descifrar" },
                ]}
              />
              {accionesVistas.has("cifrar") && (
                <Trabajo
                  accion="cifrar"
                  oculto={accion !== "cifrar"}
                  claveGenerada={claveGenerada}
                />
              )}
              {/* La clave lleva el número de tanda: si el sistema manda otro fichero
                  con la pantalla ya abierta, se rehace con él en vez de quedarse con
                  el de antes. */}
              {accionesVistas.has("descifrar") && (
                <Trabajo
                  key={`descifrar-${tanda}`}
                  accion="descifrar"
                  oculto={accion !== "descifrar"}
                  alArrancar={alArrancar ?? undefined}
                />
              )}
            </div>
          </Panel>

          <Panel activo={tarea === "generar"} visitado={visitadas.has("generar")}>
            <Generar
              alUsarComoClave={(valor) => {
                setClaveGenerada((antes) => ({ valor, sello: (antes?.sello ?? 0) + 1 }));
                irAlCifrado("cifrar");
              }}
            />
          </Panel>

          {/* La bóveda se entera de que la están mirando, y no le da igual: es lo
              que aplaza el bloqueo por inactividad y lo que hace que al volver se
              vea el estado de ahora y no el de hace media hora. */}
          <Panel activo={tarea === "boveda"} visitado={visitadas.has("boveda")}>
            <Boveda
              key={selloBoveda}
              activo={tarea === "boveda"}
              alVolverAEntrar={(correo) => abrirAsistente({ que: "entrar", correo, deNuevo: true })}
              alEntrarConLaNueva={(correo) => abrirAsistente({ que: "entrar", correo })}
              alRecuperar={(correo) => abrirAsistente({ que: "recuperar", correo })}
            />
          </Panel>

          <Panel activo={tarea === "proyectos"} visitado={visitadas.has("proyectos")}>
            <Proyectos
              activo={tarea === "proyectos"}
              proyectoAbierto={nombreDelProyecto}
              mirandoElAcceso={elAcceso}
              alMirarElAcceso={setElAcceso}
              alPedirLaCuenta={() => {
                setVerLaCuenta((n) => n + 1);
                setTarea("ajustes");
              }}
              alEntrar={() => {
                // Conmutar rehace la pantalla de la bóveda: lo que había montado era
                // la lista de la otra, con su búsqueda y su ficha abierta.
                setSelloBoveda((n) => n + 1);
                setTarea("boveda");
              }}
            />
          </Panel>

          <Panel activo={tarea === "historial"} visitado={visitadas.has("historial")}>
            <Historial recargar={tarea === "historial"} />
          </Panel>

          {/* **Las dos filas abren este panel**, y por eso `activo` mira las dos: si
              «mcp» no contara, entrar por ahí dejaría la pantalla en blanco. */}
          <Panel
            activo={tarea === "ajustes" || tarea === "mcp"}
            visitado={visitadas.has("ajustes") || visitadas.has("mcp")}
          >
            <Ajustes
              porElBloqueMCP={tarea === "mcp"}
              verLaCuenta={verLaCuenta}
              alIrAProyectos={() => setTarea("proyectos")}
              enQueBoveda={nombreDelProyecto}
              elAgente={elAgente}
              leerAgente={leerAgente}
              navegador={navegador}
              leerNavegador={leerNavegador}
              version={version}
              alEncontrar={mostrarNovedad}
              alCrearCuenta={() => abrirAsistente({ que: "crear" })}
              alEntrar={(correo, deNuevo) => abrirAsistente({ que: "entrar", correo, deNuevo })}
            />
          </Panel>
        </main>
      </div>
    </div>
  );
}

/**
 * Panel guarda una sección: la monta la primera vez que se visita y luego la
 * esconde en vez de quitarla, para que no se pierda lo que hubiera dentro.
 *
 * El «hidden» necesita ayuda del CSS: la hoja del navegador lo resuelve con
 * «display: none», pero «.panel» declara «display: flex» y gana por ser de
 * autor. En estilos.css hay un «[hidden] { display: none !important }» que lo
 * arregla, y sin él esconder no escondería nada.
 */
function Panel({
  activo,
  visitado,
  children,
}: {
  activo: boolean;
  visitado: boolean;
  children: React.ReactNode;
}) {
  if (!visitado) return null;
  return <div hidden={!activo}>{children}</div>;
}

/** El nombre de cada sección, que es lo que pone la barra de herramientas. */
const TITULOS: Record<Tarea, string> = {
  // **«Cifrar o descifrar», las dos cosas** (Tanda C, 2026-12-14): la fila de la
  // barra lateral y el título dicen lo mismo, que es la regla de la ADR 0077.
  cifrar: "Cifrar o descifrar",
  generar: "Generar una contraseña",
  // **«Personal», con «Bóveda» de antetítulo** (2026-12-10, elegido por el cliente
  // entre tres candidatas). La barra lateral llama a esta fila «Personal» desde la
  // ADR 0077 y el título seguía diciendo «Bóveda»: la izquierda y el centro de la
  // ventana nombraban la misma pantalla de dos formas. Es el mismo tratamiento que
  // un proyecto abierto —antetítulo pequeño encima, nombre debajo—, que estaba
  // decidido desde el 2026-10-02 y sólo valía para los proyectos.
  boveda: "Personal",
  proyectos: "Proyectos",
  historial: "Historial",
  mcp: "Ajustes",
  ajustes: "Ajustes",
};

/**
 * Trabajo sirve para cifrar y para descifrar, que son la misma pantalla con los
 * verbos cambiados. Tenerlas separadas duplicaría el manejo de ficheros, el de
 * la clave y el de los errores para ganar dos palabras distintas.
 */
function Trabajo({
  accion,
  oculto,
  alArrancar,
  claveGenerada,
}: {
  accion: "cifrar" | "descifrar";
  /**
   * La otra mitad es la que se está mirando. **Se esconde, no se desmonta**, igual
   * que las secciones: lo escrito en una sigue ahí al volver de la otra.
   */
  oculto: boolean;
  alArrancar?: Apertura;
  /** Lo que manda el generador. Ver el efecto de más abajo. */
  claveGenerada?: { valor: string; sello: number } | null;
}) {
  const cifrando = accion === "cifrar";

  // Lo que manda el sistema decide en qué modo se abre esta pantalla: un .esf
  // que lleva un fichero cifrado se abre en ficheros, y uno que lleva el
  // contenedor de una línea se abre en texto, con la línea puesta. Lo mira Go
  // por dentro; aquí solo se obedece.
  const [modo, setModo] = useState<Modo>(alArrancar?.modo === "ficheros" ? "ficheros" : "texto");
  const [texto, setTexto] = useState(alArrancar?.texto ?? "");
  const [clave, setClave] = useState("");
  const [ficheros, setFicheros] = useState<string[]>(alArrancar?.rutas ?? []);

  // Si la clave viene del generador hay que decirlo, porque es distinta de una
  // que la persona sabe: ésta no está en ninguna parte. Se apaga en cuanto se
  // teclea encima, que entonces ya es otra cosa.
  const [claveDelGenerador, setClaveDelGenerador] = useState(false);

  // La clave que llega del generador se aplica **sin rehacer la pantalla**. El
  // patrón de remontar con «key» que usan los ficheros del sistema aquí borraría
  // el texto que se estuviera escribiendo, que es justo lo que se iba a cifrar.
  useEffect(() => {
    if (!claveGenerada) return;
    setClave(claveGenerada.valor);
    setClaveDelGenerador(true);
  }, [claveGenerada?.sello]);

  // Sacar una clave al azar sin salir de aquí. Los valores por defecto son los
  // de la pantalla de Generar: 32 caracteres en hexadecimal, que es el único
  // alfabeto que sobrevive dentro de una URL (ADR 0004).
  const generarClave = useCallback(async () => {
    try {
      const m = await esfinge.medirPorCaracteres(32, "hex");
      setClave(await esfinge.generarContrasena(m.bytes, "hex"));
      setClaveDelGenerador(true);
    } catch (e) {
      setError(mensaje(e));
    }
  }, []);

  const [trabajando, setTrabajando] = useState(false);
  const [progreso, setProgreso] = useState<TipoProgreso | null>(null);
  const [resultado, setResultado] = useState<{ texto: string; aviso: string } | null>(null);
  const [hechos, setHechos] = useState<ResultadoFichero[]>([]);
  const [error, setError] = useState("");
  const [guardadoEn, setGuardadoEn] = useState("");
  const [copiadoSolo, setCopiadoSolo] = useState(false);

  // Lo que se suelte sobre la ventana entra por aquí, con su ruta absoluta.
  useEffect(() => {
    return alSoltarFicheros((rutas) => {
      setModo("ficheros");
      setFicheros((antes) => [...new Set([...antes, ...rutas])]);
      setError("");
    });
  }, []);

  useEffect(() => alProgresar(setProgreso), []);

  const limpiar = () => {
    setResultado(null);
    setHechos([]);
    setError("");
    setGuardadoEn("");
    setCopiadoSolo(false);
    setProgreso(null);
  };

  const elegir = useCallback(async () => {
    try {
      const rutas = cifrando
        ? await esfinge.elegirFicheros(true)
        : await esfinge.elegirCifrados();
      if (rutas?.length) {
        setFicheros((antes) => [...new Set([...antes, ...rutas])]);
        setError("");
      }
    } catch (e) {
      setError(mensaje(e));
    }
  }, [cifrando]);

  async function ejecutar() {
    limpiar();
    setTrabajando(true);
    try {
      if (modo === "texto") {
        const r = cifrando
          ? await esfinge.cifrarTexto(texto, clave)
          : await esfinge.descifrarTexto(texto, clave);
        setResultado(r);

        // Al cifrar, lo siguiente que se hace con el resultado es pegarlo en
        // algún sitio, siempre. Al descifrar no: eso es el secreto en claro, y
        // dejarlo en el portapapeles sin que nadie lo pida es meterlo donde
        // puede leerlo cualquier cosa.
        if (cifrando) {
          try {
            await navigator.clipboard.writeText(r.texto);
            setCopiadoSolo(true);
          } catch {
            /* sin portapapeles queda el botón de guardar */
          }
        }
      } else {
        const r = cifrando
          ? await esfinge.cifrarFicheros(ficheros, clave)
          : await esfinge.descifrarFicheros(ficheros, clave);
        setHechos(r);
      }
    } catch (e) {
      setError(mensaje(e));
    } finally {
      setTrabajando(false);
    }
  }

  const listo =
    clave !== "" && (modo === "texto" ? texto.trim() !== "" : ficheros.length > 0);
  const verbo = cifrando ? "Cifrar" : "Descifrar";

  return (
    <div className="mitad" hidden={oculto}>
      <p className="entradilla">
        {cifrando
          ? "Lo que salga solo se abre con la clave que pongas. Vale cualquier fichero."
          : "Hace falta la misma clave con la que se cifró."}
      </p>

      <div className="grupo">
        <Segmentado<Modo>
          valor={modo}
          alCambiar={(m) => {
            setModo(m);
            limpiar();
          }}
          opciones={[
            // Con su glifo, como las pestañas de Ajustes y las clases de la bóveda:
            // lo pidió el cliente el 2026-11-23 viendo macOS. Los renglones son lo
            // que se teclea y las hojas lo que se arrastra, que es exactamente la
            // diferencia entre las dos pantallas.
            { valor: "texto", etiqueta: "Texto", icono: "texto" },
            { valor: "ficheros", etiqueta: "Ficheros", icono: "ficheros" },
          ]}
          conIconos
        />

        {modo === "texto" ? (
          <div>
            <label htmlFor={`texto-${accion}`}>
              {cifrando ? "Qué quieres cifrar" : "El texto cifrado"}
            </label>
            <textarea
              id={`texto-${accion}`}
              value={texto}
              onChange={(e) => setTexto(e.target.value)}
              placeholder={
                cifrando
                  ? "Una contraseña, un token, lo que sea"
                  : "Pega aquí el ESF1.… que te han pasado"
              }
            />
          </div>
        ) : (
          <ZonaFicheros
            ficheros={ficheros}
            alElegir={elegir}
            alQuitar={(r) => setFicheros((a) => a.filter((x) => x !== r))}
            texto={
              cifrando
                ? "Arrastra aquí los ficheros que quieras cifrar"
                : "Arrastra aquí los ficheros cifrados"
            }
            admite={
              cifrando
                ? "vale cualquier fichero"
                : "ficheros .esf, o de texto con un ESF1.…"
            }
          />
        )}

        <CampoClave
          valor={clave}
          alCambiar={(v) => {
            setClave(v);
            setClaveDelGenerador(false);
          }}
          alEnviar={() => listo && ejecutar()}
          alGenerar={cifrando ? generarClave : undefined}
          id={`clave-${accion}`}
          /* **Al descifrar no se mide la clave** (Tanda C, 2026-12-14). Aquí la
             clave no se elige, se recuerda: medirla no sirve para nada y encima
             decía «Excelente» justo encima del error que dice que no es ésa. */
          medir={cifrando}
          /* **El error, pegado al campo que falló.** Vivía debajo del botón, a
             cinco filas de la clave, así que para corregir había que subir la
             vista; y es la pantalla donde un mensaje impreciso ya costó una tarde
             entera (2.30.0). Se le da a la clave a propósito: lo que falla casi
             siempre es ella. */
          error={error || undefined}
        />
      </div>

      {/* El aviso desaparece cuando ya hay resultado: el propio resultado trae
          el suyo, y aquí no cambiamos de pantalla, así que se verían los dos a la
          vez diciendo lo mismo. */}
      {cifrando && !resultado && hechos.length === 0 && (
        <p className="aviso">
          {claveDelGenerador
            ? "Esta clave acaba de generarse y no está guardada en ninguna parte. Cópiala o guárdala antes de cifrar, o el contenido se perderá."
            : "Si pierdes la clave, se pierde el contenido. No hay forma de recuperarlo."}
        </p>
      )}

      <div className="botones">
        <button className="principal" onClick={ejecutar} disabled={!listo || trabajando}>
          {trabajando ? "Trabajando…" : verbo}
        </button>
      </div>

      {trabajando && progreso && progreso.total > 1 && <Progreso {...progreso} />}

      {resultado && (
        <PanelResultado
          texto={resultado.texto}
          aviso={resultado.aviso}
          exito={
            copiadoSolo
              ? "Copiado al portapapeles · ya lo puedes pegar donde haga falta"
              : guardadoEn
                ? `Guardado en ${guardadoEn}`
                : undefined
          }
          nombreSugerido={cifrando ? "secreto.esf" : "secreto.txt"}
          alGuardar={setGuardadoEn}
        />
      )}

      {hechos.length > 0 && <Tanda hechos={hechos} />}
    </div>
  );
}

/** Tanda enseña cómo le ha ido a cada fichero. */
function Tanda({ hechos }: { hechos: ResultadoFichero[] }) {
  const bien = hechos.filter((h) => !h.error);
  const mal = hechos.filter((h) => h.error);

  return (
    <div>
      {bien.length > 0 && (
        <p className="exito">
          {bien.length === 1
            ? "Un fichero listo"
            : `${bien.length} ficheros listos`}
        </p>
      )}
      {mal.length > 0 && (
        <p className="error">
          {mal.length === 1 ? "Uno ha fallado" : `${mal.length} han fallado`}
        </p>
      )}

      <ul className="lista-ficheros" style={{ marginTop: 12 }}>
        {hechos.map((h) => (
          <li key={h.origen}>
            <span className="nombre" title={h.destino || h.origen}>
              {nombreDe(h.origen)}
            </span>
            <span className={h.error ? "error" : "nota"}>
              {h.error ? h.error : `→ ${nombreDe(h.destino)}`}
            </span>
          </li>
        ))}
      </ul>
    </div>
  );
}

function Generar({ alUsarComoClave }: { alUsarComoClave: (clave: string) => void }) {
  const [alfabetos, setAlfabetos] = useState<Alfabeto[]>([]);
  const [alfabeto, setAlfabeto] = useState("hex");

  // Una contraseña se mide de dos maneras: en caracteres, cuando hay que
  // pegarla en un formulario que limita la longitud, y en bits, cuando lo que
  // importa es lo cara que sea de adivinar. Se puede mover cualquiera de las
  // dos, y la otra se recalcula: quien conoce una no tiene por qué conocer la
  // otra. Las cuentas las hace Go, que es quien genera la contraseña.
  const [caracteres, setCaracteres] = useState(32);
  const [medida, setMedida] = useState<Medida | null>(null);

  const [contrasena, setContrasena] = useState("");
  const [error, setError] = useState("");
  const [guardadoEn, setGuardadoEn] = useState("");

  useEffect(() => {
    esfinge.alfabetos().then(setAlfabetos).catch(() => {});
  }, []);

  const generar = useCallback(async () => {
    setError("");
    setGuardadoEn("");
    try {
      const m = await esfinge.medirPorCaracteres(caracteres, alfabeto);
      setMedida(m);
      setContrasena(await esfinge.generarContrasena(m.bytes, alfabeto));
    } catch (e) {
      setError(mensaje(e));
    }
  }, [caracteres, alfabeto]);

  useEffect(() => {
    generar();
  }, [generar]);

  const elegido = alfabetos.find((a) => a.nombre === alfabeto);
  const bits = medida?.bits ?? 0;
  const salen = medida?.caracteres ?? caracteres;

  // La misma escala que el medidor de claves, para no dar dos opiniones
  // distintas sobre lo mismo.
  const nivel = bits >= 128 ? 4 : bits >= 100 ? 3 : bits >= 80 ? 2 : bits >= 60 ? 1 : 0;
  const juicio =
    nivel >= 4 ? "Excelente" : nivel === 3 ? "Buena" : nivel === 2 ? "Aceptable" : "Corta";

  return (
    <div className="panel herramienta">
      <p className="entradilla">Al azar, con la entropía del sistema.</p>

      <div className="grupo">
        <div>
          <label>Qué caracteres</label>
          <Segmentado
            valor={alfabeto}
            alCambiar={setAlfabeto}
            opciones={alfabetos.map((a) => ({ valor: a.nombre, etiqueta: a.etiqueta }))}
          />
        </div>

        <div>
          <div className="fila">
            <label htmlFor="largo" style={{ marginBottom: 0 }}>
              Longitud
            </label>
            <span className="cifra">
              {salen} caracteres · {bits} bits
            </span>
          </div>
          {/* **Cuánto se lleva recorrido, como variable de CSS.** El deslizador de
              Fluent pinta del acento la parte de la izquierda, y un
              `::-webkit-slider-runnable-track` no puede saber el valor: solo lo
              sabe quien lo dibuja. Es media línea y evita la alternativa, que
              sería dibujar un deslizador entero a mano. */}
          <input
            id="largo"
            type="range"
            min={CARACTERES_MINIMO}
            max={CARACTERES_MAXIMO}
            step={2}
            value={caracteres}
            onChange={(e) => setCaracteres(Number(e.target.value))}
            style={
              {
                "--recorrido": `${((caracteres - CARACTERES_MINIMO) / (CARACTERES_MAXIMO - CARACTERES_MINIMO)) * 100}%`,
              } as CSSProperties
            }
          />
          <div className="medidor" data-nivel={nivel} aria-hidden="true">
            <span />
            <span />
            <span />
            <span />
            <span />
          </div>
          <p className="nota" style={{ marginTop: 6 }}>
            {juicio} · cuantos más caracteres, más cara de adivinar
          </p>
        </div>

        {elegido?.aviso ? (
          <p className="aviso">{elegido.aviso}</p>
        ) : (
          <p className="nota">Segura dentro de una URL</p>
        )}
      </div>

      {error && <p className="error">{error}</p>}

      {/* **El nombre que propone el diálogo lleva su eñe.** Es texto que lee una
          persona, y los tres sistemas guardan nombres en UTF-8 desde hace años:
          escribirlo sin tilde era una precaución de otra época que se veía en la
          pantalla. Lo pidió el cliente el 2026-11-20 viendo el diálogo de Windows. */}
      {contrasena && (
        <PanelResultado
          texto={contrasena}
          exito={guardadoEn ? `Guardado en ${guardadoEn}` : undefined}
          nombreSugerido="contraseña.txt"
          alGuardar={setGuardadoEn}
          extra={
            <>
              <button
                onClick={async () => {
                  // Se copia además de llevarla, para que quepa pegarla en un
                  // gestor de contraseñas sin volver atrás. Es la misma decisión
                  // que al cifrar un texto (ADR 0011), con la misma pega: el
                  // portapapeles lo ve cualquier programa que lo vigile.
                  try {
                    await navigator.clipboard.writeText(contrasena);
                  } catch {
                    // Si el portapapeles falla, llevarla sigue valiendo.
                  }
                  alUsarComoClave(contrasena);
                }}
              >
                Usar como clave
              </button>
              <button onClick={generar}>Generar otra</button>
            </>
          }
        />
      )}
    </div>
  );
}

/**
 * Ajustes es donde se cuenta la única cosa que Esfinge hace fuera de esta
 * máquina, y donde se apaga.
 *
 * Que esté a la vista no es cortesía: la portada dice que nada sale del
 * ordenador, y a partir de la comprobación de versiones sale una petición. Si se
 * hace, se dice, y se deja apagar.
 */
/**
 * Desbloquear la bóveda con el sistema: Touch ID o Windows Hello (fase C).
 *
 * **Lo que esta fila tiene que decir**: sin firmar la aplicación —que es la
 * decisión de la ADR 0012— esto es un cerrojo y no una llave. Va en una frase y
 * **dentro de la fila** desde la ADR 0082, pero no se quita. Protege de quien se siente delante de tu ordenador desbloqueado;
 * no protege de un programa que corra como tú, que es de lo que sí protege la
 * contraseña maestra. Quien lo activa tiene derecho a saberlo aquí y no en un
 * documento.
 *
 * Y donde no hay biometría —Linux, un Mac sin Touch ID— **no se enseña un botón
 * apagado**: se dice que este equipo no tiene, que es una respuesta y no un
 * misterio.
 */
function DesbloqueoDelSistema() {
  const [estado, setEstado] = useState<EstadoDesbloqueo | null>(null);
  const [trabajando, setTrabajando] = useState(false);
  const [error, setError] = useState("");

  // **Lo mismo que las preferencias, y por lo mismo** (ver `cambiosHechos` más
  // abajo): esto se lee al montar y otra vez cada vez que la bóveda se abre o se
  // cierra, así que **una lectura pedida antes de un cambio puede llegar
  // después** y dejar el interruptor enseñando lo de antes. Con el interruptor,
  // además, el siguiente clic parte de ahí y deshace lo que se acababa de hacer.
  //
  // Y devuelve la promesa a propósito: quien cambia el interruptor la espera
  // antes de volver a dejarlo pulsable, para que no se pueda pulsar dos veces
  // sobre un estado que todavía no se sabe.
  const cambiosHechos = useRef(0);
  const mirar = useCallback(() => {
    const cuandoSePidio = cambiosHechos.current;
    return esfinge
      .estadoDelDesbloqueo()
      .then((e) => {
        if (cambiosHechos.current !== cuandoSePidio) return; // lo leído ya es viejo
        setEstado(e);
      })
      .catch(() => {});
  }, []);
  useEffect(() => {
    void mirar();
  }, [mirar]);
  // Activarlo exige la bóveda abierta, así que el estado se vuelve a mirar cuando
  // se abre o se cierra: si no, el interruptor se queda diciendo lo de antes.
  useEffect(() => alCambiarElEstadoDeLaBoveda(() => void mirar()), [mirar]);

  // Activarlo exige la bóveda abierta, y eso se dice antes de que el clic falle.
  const cerrada = usaEstadoDeLaBoveda()?.abierta === false;

  async function cambiar(activar: boolean) {
    setTrabajando(true);
    setError("");
    cambiosHechos.current++;
    try {
      if (activar) await esfinge.activarDesbloqueo();
      else await esfinge.quitarDesbloqueo();
    } catch (e) {
      setError(mensaje(e));
    } finally {
      await mirar();
      setTrabajando(false);
    }
  }

  if (!estado) return null;

  if (!estado.hay) {
    return (
      <p className="nota">
        <strong>Este equipo no tiene desbloqueo del sistema.</strong> La bóveda se abre siempre
        con la contraseña maestra.
      </p>
    );
  }

  return (
    <>
      <TarjetaAjuste
        id="desbloqueo-del-sistema"
        titulo={`Abrir la bóveda con ${estado.nombre}`}
        icono="dactilar"
        puesto={estado.puesto}
        trabajando={trabajando || (!estado.puesto && cerrada)}
        alCambiar={cambiar}
        nota={
          estado.puesto
            ? undefined
            : cerrada
              ? "Abre antes la bóveda para activarlo."
              : /* Lo que el sistema va a preguntar, dicho antes de que lo pregunte. */
                avisoDelSistemaAlGuardar()
        }
        aviso="Protege de quien se siente delante de tu ordenador desbloqueado, no de un programa que corra en él."
      />

      {error && <p className="error">{error}</p>}
    </>
  );
}

/**
 * ComoConectarlo: lo que hay que hacer en cada cliente para que vea la bóveda.
 *
 * **Son cuatro caminos distintos y no uno con variantes**, que es lo que había hasta
 * la 2.44.0 —un párrafo, una orden y un JSON «para lo demás»— y por lo que instalarlo
 * en Claude Code falló el primer día. Dos cosas lo demuestran:
 *
 *   - **Claude Code quiere `--scope user`.** Sin eso el servidor queda registrado solo
 *     en la carpeta donde se pegó la orden, y desde cualquier otro proyecto Esfinge
 *     no está. Sin ningún error.
 *   - **VS Code no lee `mcpServers`, lee `servers`.** Pegarle el bloque de Claude
 *     tampoco da error: no carga nada.
 *
 * Un bloque genérico acierta en la mitad de los sitios y en la otra mitad falla
 * callado. Así que cada uno con su nombre, y se elige con el mismo control segmentado
 * que las clases de la bóveda — que ya existe y tiene sus colores medidos.
 */
/**
 * loQueSeLeDio pone en palabras una línea del registro.
 *
 * **Un registro que no dice qué se dio no contesta la pregunta para la que existe.**
 * Hasta la 2.46.0 la línea ponía el sitio, quién y «copiada», y con eso no se sabe si
 * lo que salió fue la contraseña, el código o si la entrada se borró. Lo vio el
 * cliente mirando su primer apunte de verdad.
 *
 * Y la distinción que esto tiene que dejar leer, porque es la que decide cuánto
 * importa cada línea: **la contraseña se copia al portapapeles y el agente no la ve;
 * el código de un solo uso se le enseña**, y en cuanto se le enseña está en la
 * conversación de su modelo. En el registro no pueden parecer lo mismo.
 */
function loQueSeLeDio(que: string, resultado: string): string {
  if (resultado === "negado") return "Dijiste que no";
  if (resultado !== "hecho") return "Nadie contestó";
  switch (que) {
    case "copiar-secreto":
      return "Contraseña copiada";
    case "codigo":
      return "Código enseñado";
    case "borrar":
      return "Borrada, a la papelera";
    case "crear":
      return "Creada";
    case "editar":
      return "Cambiada";
    case "mover":
      return "Movida a otra bóveda, con su secreto";
    case "mover:sin-secreto":
      return "Movida a otra bóveda";
    case "ejecutar":
      return "Contraseña, a un programa";
    default:
      return que;
  }
}

/**
 * comoSeAutorizo pone en palabras **si alguien aprobó esa línea**.
 *
 * Es la mitad del registro que faltaba. `Como` existe desde la 2.58.0 y su propio
 * comentario dice para qué: «leerlo después solo sirve si dice que eso no lo aprobó
 * nadie esa vez». Llegaba entero a la ventana y **la pantalla no lo pintaba**, así que
 * un apunte que nadie aprobó se leía igual que uno aprobado de uno en uno — y desde la
 * ADR 0058 eso tapa una distinción nueva, porque ahora hay apuntes que **no pasaron por
 * ninguna ventana**: los que escribe la línea de comandos en un servidor.
 *
 * Por eso las frases se escriben en dos grupos y no en cinco matices: **la aprobaste**
 * o **no la aprobó nadie**, que es lo que se lee de un tirón y contesta la pregunta. El
 * porqué va aparte y sale al dejar el puntero encima (ADR 0082).
 *
 * Vacío son los apuntes de antes de que el campo existiera, y entonces no se dice nada:
 * inventar «no lo aprobó nadie» para una línea que no lo sabe sería peor que callar.
 */
function comoSeAutorizo(
  que: string,
  como: string | undefined,
  resultado: string,
): { dice: string; porque?: string } | null {
  // Con un «no» o sin respuesta ya lo dice `loQueSeLeDio`, y añadir cómo se pidió ahí
  // se leería al revés: «Dijiste que no · La aprobaste».
  if (resultado !== "hecho") return null;
  const lo = que === "codigo" ? "o" : "a";
  const aprobado = `L${lo} aprobaste`;
  const nadie = `No l${lo} aprobó nadie`;
  switch (como) {
    case "preguntado":
      return { dice: aprobado };
    case "valvula":
      return { dice: aprobado, porque: "Antes, dentro de los cinco minutos." };
    case "siempre":
      return { dice: nadie, porque: "Tenías puesto «No volver a preguntar»." };
    case "directo":
      return { dice: nadie, porque: "Ese verbo no pregunta." };
    case "llave-del-equipo":
      return {
        dice: nadie,
        porque: "Fue la línea de comandos, sin ventana donde preguntar.",
      };
    default:
      return null;
  }
}

/** «Chrome, Firefox y Brave». */
function enLista(nombres: string[]): string {
  if (nombres.length < 2) return nombres.join("");
  return `${nombres.slice(0, -1).join(", ")} y ${nombres[nombres.length - 1]}`;
}

function ComoConectarlo({ elAgente }: { elAgente: EstadoDelAgente }) {
  const [cual, setCual] = useState<"desktop" | "code" | "cursor" | "vscode">("desktop");
  const [guardado, setGuardado] = useState("");
  const [fallo, setFallo] = useState("");
  const [guardando, setGuardando] = useState(false);

  async function guardarElPaquete() {
    setFallo("");
    setGuardado("");
    setGuardando(true);
    try {
      const donde = await esfinge.guardarPaqueteMCP();
      // Vacío es que se canceló el diálogo, que no es un fallo ni es nada que decir.
      if (donde) setGuardado(donde);
    } catch (e) {
      setFallo(mensaje(e));
    } finally {
      setGuardando(false);
    }
  }

  return (
    <div className="conectar">
      <Segmentado
        opciones={[
          { valor: "desktop", etiqueta: "Claude Desktop" },
          { valor: "code", etiqueta: "Claude Code" },
          { valor: "cursor", etiqueta: "Cursor" },
          { valor: "vscode", etiqueta: "VS Code" },
        ]}
        valor={cual}
        alCambiar={setCual}
      />

      {cual === "desktop" && (
        <div className="receta">
          <p className="nota">
            Un paquete que se instala abriéndolo. Lo arma Esfinge con{" "}
            <strong>la versión que tienes</strong>.
          </p>
          {/* **Lo que el paquete arrastra, y nadie lo adivina.**

              El `.mcpb` lleva el servidor **dentro**, que es lo que hace que no se
              rompa si mueves Esfinge de carpeta. El precio es el otro lado: al
              actualizar Esfinge, ese servidor se queda como estaba. Y los clientes
              MCP **se quedan con la lista de herramientas** al conectar, así que una
              herramienta nueva no aparece ni reiniciando la conversación.

              Lo vio el cliente con la 2.47.0: pidió crear una cuenta con su sitio y
              el agente contestó que su versión no tenía ese campo. Tenía razón: era
              la de antes. */}
          <p className="aviso">
            Al actualizar Esfinge, <strong>vuelve a guardarlo y a abrirlo</strong>: el servidor
            va dentro del paquete. En Claude Code no hace falta.
          </p>
          <div className="botones">
            <button className="principal" onClick={guardarElPaquete} disabled={guardando}>
              {guardando ? "Guardando…" : "Guardar el paquete…"}
            </button>
          </div>
          {guardado && (
            <p className="nota seleccionable">
              Guardado en {guardado}. <strong>Ábrelo con doble clic</strong> y Claude Desktop
              lo instalará.
            </p>
          )}
          {fallo && <p className="error">{fallo}</p>}
        </div>
      )}

      {cual === "code" && (
        <div className="receta">
          <p className="nota">Pega esto en una terminal. No hay ningún fichero que tocar.</p>
          <ParaCopiar id="config-mcp-orden" valor={elAgente.orden} />
          <p className="nota">
            <code>--scope user</code> lo deja en todos tus proyectos. Sin eso, solo en la carpeta
            desde donde lo ejecutes.
          </p>
          {/* **Y esto cubre también los IDE, que es lo que no se ve.** La extensión de
              Claude Code es el mismo Claude Code, y lee la misma configuración: con la
              orden de arriba, Esfinge ya está dentro de tu editor. Sin decirlo, quien
              usa Claude dentro de Cursor se va a la pestaña de Cursor y acaba
              configurando **el agente de Cursor**, que es otro programa. */}
          <p className="nota">
            <strong>Vale también dentro de tu editor</strong>: la extensión de Claude Code lee
            esta misma configuración.
          </p>
        </div>
      )}

      {cual === "cursor" && (
        <div className="receta">
          {/* **Esto es para el agente de Cursor, no para Claude dentro de Cursor.** Son
              dos agentes distintos en el mismo editor y cada uno lee su configuración;
              confundirlos es configurar el que no se está usando. */}
          <p className="nota">
            Esto es para <strong>el agente propio de Cursor</strong>. Si usas la extensión de
            Claude Code, es la pestaña anterior.
          </p>
          <p className="nota">
            Va en <code>~/.cursor/mcp.json</code>, o en <code>.cursor/mcp.json</code> si lo
            quieres solo en un proyecto.
          </p>
          <textarea
            id="config-mcp"
            className="seleccionable"
            readOnly
            rows={7}
            value={elAgente.configuracion}
            onFocus={(e) => e.currentTarget.select()}
          />
        </div>
      )}

      {cual === "vscode" && (
        <div className="receta">
          <p className="nota">
            Esto es para <strong>el agente propio de VS Code</strong>. Si ahí usas la extensión
            de Claude Code, es su pestaña.
          </p>
          <p className="nota">
            Va en <code>.vscode/mcp.json</code>, o en tu perfil con{" "}
            <strong>MCP: Add Server</strong> desde la paleta de órdenes.
          </p>
          <textarea
            id="config-mcp-vscode"
            className="seleccionable"
            readOnly
            rows={8}
            value={elAgente.vscode}
            onFocus={(e) => e.currentTarget.select()}
          />
          <p className="aviso">
            Ojo: VS Code usa <code>servers</code> y los demás usan <code>mcpServers</code>.
            Con el bloque equivocado <strong>no da ningún error y no carga nada</strong>.
          </p>
        </div>
      )}

      <details>
        <summary>En otro agente</summary>
        <p className="nota">
          Casi todos esperan el bloque de arriba. Si el tuyo solo pide una orden, es ésta:
        </p>
        <ParaCopiar id="config-mcp-ruta" valor={elAgente.ruta} />
      </details>
    </div>
  );
}

/**
 * ParaCopiar es una línea que se copia: un campo de solo lectura que se selecciona
 * entero al enfocarlo.
 *
 * **No lleva botón de copiar a propósito.** De un campo normal el navegador sí deja
 * copiar —lo que no deja es de uno de contraseña, que es otra historia y está resuelta
 * por Go—, así que un botón aquí sería un camino más que mantener para ganar un clic.
 */
function ParaCopiar({ id, valor }: { id: string; valor: string }) {
  return (
    <input
      id={id}
      className="seleccionable para-copiar"
      readOnly
      value={valor}
      onFocus={(e) => e.currentTarget.select()}
    />
  );
}

/**
 * Lo que alguien de fuera pide o tiene concedido, **en cualquier pantalla**.
 *
 * Son dos programas y la misma pregunta: un navegador que quiere emparejarse y un
 * agente de IA que quiere emparejarse o usar un secreto. Van juntos porque **lo que
 * los distingue no es lo que hay que hacer con ellos**: los dos llegan mientras estás
 * trabajando en otra cosa, los dos caducan y los dos se contestan aquí.
 *
 * Esto vivía dentro de `Ajustes`, encima de sus pestañas, y el comentario de allí
 * decía que lo que espera respuesta no vive en ninguna pestaña. Era verdad a medias:
 * salía en las cinco pestañas **de Ajustes**, y en el resto de la ventana no salía en
 * ninguna parte. Así que con la bóveda abierta en la lista —que es como se trabaja— el
 * agente decía «apruébalo en la ventana de Esfinge» y en la ventana **no había nada que
 * aprobar**; la petición caducaba a los dos minutos sin que nadie se enterara. Lo
 * encontró el cliente usándolo el 2026-10-13, y no lo vio ninguna prueba porque de la
 * tarjeta de aprobación no había ninguna: las de Ajustes cubren la configuración.
 *
 * Y las cuatro cosas van juntas a propósito. Separarlas sería peor que no moverlas:
 * aprobar «todo lo suyo, 5 minutos» aquí arriba y tener el contador con su botón de
 * cortar escondido en otra pantalla es dar el permiso y esconder cómo se retira.
 *
 * **La suscripción sube con ellas.** Antes la montaba `Ajustes`, así que en una sesión
 * en la que nadie entrara en Ajustes la ventana no escuchaba el evento siquiera.
 *
 * **Y el del navegador llegó un día después** (2026-10-14), a propósito: se quedó fuera
 * de la 2.53.0 para que la publicación que arreglaba lo del agente no llevara dentro un
 * cambio del camino del navegador. Tenía el mismo fallo y dolía menos **por casualidad**,
 * porque emparejar el navegador se hace una vez y justo después de haber entrado en
 * Ajustes a encender el canal — que es exactamente la casualidad que tapó el otro.
 *
 * Lo que **no** se ha traído es el aviso de los iconos, y no por olvido: pregunta algo
 * que no corre prisa y que nadie está esperando desde fuera, así que puesto aquí se
 * quedaría encima del trabajo hasta que alguien lo contestara. Vive donde se contesta.
 */
function LoQueEsperaRespuesta({
  navegador,
  leerNavegador,
  elAgente,
  leerAgente,
}: {
  navegador: EstadoDelNavegador | null;
  leerNavegador: () => void;
  elAgente: EstadoDelAgente | null;
  leerAgente: () => void;
}) {
  // Sin nada que contestar no se dibuja **nada**: una banda vacía con su filete en
  // todas las pantallas sería ruido permanente, que es como se deja de leer un aviso.
  const hayAlgo = Boolean(
    navegador?.pide ||
      elAgente?.pide ||
      elAgente?.quiere ||
      elAgente?.valvula?.abierta ||
      elAgente?.siempre,
  );
  if (!hayAlgo) return null;

  // **La referencia de lo que se está pintando**, para devolvérsela a Go al contestar.
  //
  // Se coge aquí y no dentro del manejador del clic a propósito: lo que se aprueba tiene
  // que ser **lo que se dibujó**, y si entre el render y el clic llega otra petición, Go
  // ve que ya no es ésa y no concede nada. Leerla dentro del manejador aprobaría la de
  // después, que es el fallo que esto viene a quitar.
  const refDeLoQuePide = elAgente?.quiere?.ref ?? "";

  return (
    <div className="espera">
      {/* El navegador pidiendo emparejarse. Va en «peligro» a propósito: es una
          pregunta cuya respuesta le abre la bóveda a otro programa. */}
      {navegador?.pide && (
        <div className="grupo peligro">
          <label>{navegador.pide} quiere consultar tu bóveda</label>
          <p className="aviso">
            Si no has sido tú al abrir el navegador, <strong>di que no</strong>. Podrá preguntar
            qué cuentas tienes de cada sitio y pedir su contraseña.
          </p>
          <div className="botones">
            <button
              className="principal"
              onClick={async () => {
                await esfinge.permitirNavegador();
                leerNavegador();
              }}
            >
              Permitirlo
            </button>
            <button onClick={leerNavegador}>Ahora no</button>
          </div>
        </div>
      )}
      {/* Lo que pide permiso. En «peligro» por lo mismo que el del navegador: su
          respuesta le abre la bóveda a otro programa. */}
      {elAgente?.pide && (
        <div className="grupo peligro">
          <label>{elAgente.pide} quiere consultar tu bóveda</label>
          <p className="aviso">
            Si no has sido tú al abrir ese programa, <strong>di que no</strong>. Para usar una
            contraseña tendrá que pedírtelo cada vez.
          </p>
          <div className="botones">
            <button
              className="principal"
              onClick={async () => {
                await esfinge.permitirAgente();
                leerAgente();
              }}
            >
              Permitirlo
            </button>
            <button onClick={leerAgente}>Ahora no</button>
          </div>
        </div>
      )}
      {/* **Lo que un agente quiere ahora mismo.** En «peligro» como la de emparejar,
          y por una razón de más: aquí lo que se aprueba es **una contraseña
          concreta**, y el sí vale una vez y solo para ella.

          Dice **qué** se pide, no solo que se pide algo: «un agente quiere una
          contraseña» no es una pregunta que se pueda contestar. */}
      {elAgente?.quiere && (
        <div className="grupo peligro">
          <label>
            {elAgente.quiere.quien} quiere{" "}
            {elAgente.quiere.que === "codigo"
              ? `el código de un solo uso de «${elAgente.quiere.titulo}»`
              : `la contraseña de «${elAgente.quiere.titulo}»`}
            {/* **Y en qué bóveda** (ADR 0055). Desde que un agente puede nombrarla, esto
                puede estar pasando en una que no estás mirando, y «la contraseña de
                GitHub» no es la misma pregunta en la tuya que en la de un cliente. */}
            {elAgente.quiere.boveda && (
              <span className="aparte"> · en {elAgente.quiere.boveda}</span>
            )}
          </label>
          {/* **Las dos peticiones no son lo mismo y no se dicen igual.** Una se copia
              y el agente no la ve; la otra **se la enseñas**, y eso se queda en la
              conversación de su modelo. Decirlas con el mismo texto sería esconder
              justo la diferencia que hace falta para contestar. */}
          {/* **Mover dice lo suyo**, que no es ninguna de las otras dos: aquí no se
              enseña nada ni se copia nada, se **quita** de una bóveda. Y lo que hace
              falta para contestar es a dónde va, porque si el destino está compartido
              el secreto pasa a verlo todo el que tenga acceso. */}
          {elAgente.quiere.que === "mover" ? (
            <p className="aviso">
              Sale de {elAgente.quiere.boveda} y <strong>deja de estar ahí</strong>. Si
              {" "}{elAgente.quiere.destino} está compartida, lo verá quien tenga acceso.
            </p>
          ) : elAgente.quiere.que === "codigo" ? (
            <p className="aviso">
              Esas seis cifras <strong>sí las verá</strong>, y se quedan en la conversación de su
              modelo. Si no le has pedido nada que lo necesite, <strong>di que no</strong>.
            </p>
          ) : (
            <p className="aviso">
              Se copia al portapapeles: <strong>el agente no la ve</strong>. Si no le has pedido
              nada que la necesite, <strong>di que no</strong>.
            </p>
          )}
          <div className="botones">
            <button
              className="principal"
              onClick={async () => {
                await esfinge.aprobarLoQuePideElAgente(refDeLoQuePide, false);
                leerAgente();
              }}
            >
              {elAgente.quiere.que === "codigo" ? "Darle el código" : "Solo ésta"}
            </button>
            {/* **El «un rato» no es el botón principal**, y eso es a propósito: es
                lo único de esta pantalla que quita una pregunta, así que no puede
                ser lo que se pulsa sin mirar.

                **Y solo sale si este verbo entra en la válvula**: ofrecer aquí un
                botón que no va a hacer lo que dice sería peor que no ofrecerlo.

                Eso lo decía un `que !== "codigo"` escrito aquí, o sea **la misma regla
                que Go en otra lista**, y el día que `mover` entró en el grupo de los que
                no pasan se quedó corta. El cliente aprobó un movimiento con el botón de
                al lado: no se movió nada y se encendió el permiso permanente de copiar
                contraseñas. Ahora lo dice Go en la propia petición. */}
            {elAgente.quiere.porValvula && (
              <button
                onClick={async () => {
                  await esfinge.aprobarLoQuePideElAgente(refDeLoQuePide, true);
                  leerAgente();
                }}
              >
                Todo lo suyo, 5 minutos
              </button>
            )}
            {/* **Y el que no caduca.** Lo pidió el cliente al usarlo de verdad:
                aprobar una por una cansa, y **lo que cansa se aprueba sin mirar**,
                que es peor que no preguntar porque da la apariencia de control sin
                el control.

                Cubre lo mismo que la válvula —por eso cuelga de la misma
                condición, que ahora es la de Go— y va **el último de los que dicen que
                sí**: es el más cómodo y el que más abre, y el orden de los botones es lo
                que dice cuál es el camino de siempre. */}
            {elAgente.quiere.porValvula && (
              <button
                className="discreto"
                onClick={async () => {
                  await esfinge.aprobarSiempreAlAgente(refDeLoQuePide);
                  leerAgente();
                }}
              >
                No volver a preguntar
              </button>
            )}
            <button
              onClick={async () => {
                await esfinge.denegarLoQuePideElAgente();
                leerAgente();
              }}
            >
              No
            </button>
          </div>
        </div>
      )}
      {/* **El contador de la válvula, mientras está abierta.** Es lo que hace
          soportable haber dicho «durante cinco minutos»: se ve lo que se le va
          dando y se puede cortar sin esperar a que caduque. */}
      {elAgente?.valvula?.abierta && (
        <div className="grupo peligro">
          <label>
            Dándole lo que pida durante {Math.max(0, Math.ceil(elAgente.valvula.quedan / 60))} min
          </label>
          <p className="nota">
            Van {elAgente.valvula.usadas} de {elAgente.valvula.tope}
            {elAgente.valvula.ultimos && elAgente.valvula.ultimos.length > 0 && (
              <> · {elAgente.valvula.ultimos.slice(-3).join(", ")}</>
            )}
            . Al llegar al tope vuelve a preguntar.
          </p>
          <div className="botones">
            <button
              className="principal"
              onClick={async () => {
                await esfinge.cortarAlAgente();
                leerAgente();
              }}
            >
              Cortar
            </button>
          </div>
        </div>
      )}

      {/* **El permiso que no caduca, dicho mientras dure** (2026-10-08).

          Un permiso permanente que no se ve es un permiso que se olvida. Es la
          condición con la que se dio: el cliente pidió el botón **y** que quedara
          señalado con prioridad visual y con cómo revertirlo.

          Y por eso está aquí y no en Ajustes: puesto allí se cumplía la letra —se veía
          en las cinco pestañas— y no lo que se había pedido, porque mientras un agente
          trabaja nadie está mirando Ajustes. */}
      {elAgente?.siempre && (
        <div className="grupo peligro">
          <label>
            {elAgente.siempreQuien || "Un agente"} puede usar tus contraseñas sin preguntarte
          </label>
          <p className="aviso">
            Lo diste tú y <strong>no caduca</strong>. Sigue preguntando el código de un solo uso
            y los cambios de contraseña; lo demás se lo lleva sin avisar.
          </p>
          <div className="botones">
            <button
              className="principal"
              onClick={async () => {
                await esfinge.quitarElSiempreAlAgente();
                leerAgente();
              }}
            >
              Volver a preguntarme
            </button>
          </div>
        </div>
      )}
    </div>
  );
}

function Ajustes({
  version,
  alEncontrar,
  alCrearCuenta,
  alEntrar,
  elAgente,
  leerAgente,
  navegador,
  leerNavegador,
  porElBloqueMCP = false,
  verLaCuenta = 0,
  alIrAProyectos,
  enQueBoveda = "",
}: {
  version: string;
  /**
   * El estado del agente **lo tiene la ventana**, no esta pantalla.
   *
   * Lo que se contesta —emparejar, aprobar un secreto, cortar la válvula, quitar el
   * permiso que no caduca— se dibuja arriba y en cualquier pantalla. Aquí queda lo que
   * de verdad es configuración: cómo conectarlo, quién está permitido y qué se le ha
   * dado. Y el estado es uno porque los dos sitios lo leen: con una copia en cada uno,
   * aprobar arriba dejaba esta lista diciendo lo de antes.
   *
   * **Y lo mismo con el navegador** desde el 2026-10-14: aquí queda por dónde escucha
   * y a quién se ha avisado, y la pregunta de emparejarse se contesta arriba.
   */
  elAgente: EstadoDelAgente | null;
  leerAgente: () => void;
  navegador: EstadoDelNavegador | null;
  leerNavegador: () => void;
  alEncontrar: (n: Novedad) => void;
  alCrearCuenta: () => void;
  alEntrar: (correo?: string, deNuevo?: boolean) => void;
  /**
   * Se ha entrado por la fila «MCP» de la barra lateral, no por «Ajustes».
   *
   * Es la misma pantalla —lo pidió así el cliente, «para no hacer una pantalla
   * nueva»— y lo único que cambia es **por dónde se abre**: el bloque de los agentes
   * está abajo del todo y llegar ahí a ciegas es no llegar.
   */
  porElBloqueMCP?: boolean;
  /**
   * Sube cada vez que alguien pide llegar a «Tu servidor» **desde un proyecto**, y
   * entonces esta pantalla se abre en la pestaña Cuenta. Contador y no booleano, por lo
   * mismo que `verAcceso`: lo que llega es un gesto.
   */
  verLaCuenta?: number;
  /** Lleva a la lista de proyectos, que es lo que toca después de comparar la huella. */
  alIrAProyectos: () => void;
  /**
   * El nombre de la bóveda de proyecto abierta, o vacío si es la personal (ADR 0050).
   *
   * **Lo necesita el registro**: es de la bóveda abierta y no de todas, y sin decir cuál
   * se lee mal. Le pasó al cliente el 2026-11-09 — leyó el de su bóveda personal
   * buscando lo que había escrito un servidor en la de un proyecto, y lo que vio era
   * cierto y de otro sitio.
   */
  enQueBoveda?: string;
}) {
  const [cuenta] = usaCuenta();
  const [prefs, setPrefs] = useState<Preferencias | null>(null);
  const [buscando, setBuscando] = useState(false);
  const [dicho, setDicho] = useState("");
  const [error, setError] = useState("");

  // **Si la bóveda está abierta**, que es lo que hace falta para pedirle al servidor de
  // cuentas la huella de una dirección: la sesión de la cuenta vive mientras lo está.
  // `null` es «todavía no se sabe», y entonces se ofrece igual: esconder un botón que
  // funciona es peor que ofrecer uno que va a decir por qué no.
  //
  // **Es `boveda-estado` y no `boveda-cambiada`**, que son dos eventos distintos: el
  // segundo lo manda quien escribe desde fuera y no dice nada de abrir ni cerrar.
  const [bovedaAbierta, setBovedaAbierta] = useState<boolean | null>(null);
  // Y dónde está el fichero, que hasta la ADR 0084 lo decía la pantalla de la bóveda cerrada.
  const [rutaDeLaBoveda, setRutaDeLaBoveda] = useState("");
  useEffect(() => {
    const mirar = () =>
      esfinge
        .estadoBoveda()
        .then((e) => {
          setBovedaAbierta(e.abierta);
          setRutaDeLaBoveda(e.existe ? e.ruta : "");
        })
        .catch(() => {});
    mirar();
    return alCambiarElEstadoDeLaBoveda((abierta) => {
      setBovedaAbierta(abierta);
      mirar();
    });
  }, []);

  // Lo último que se ha decidido guardar, que **no es lo mismo que el estado**.
  //
  // Go recibe el objeto entero, así que cada cambio manda también lo que no se ha
  // tocado. Si eso se lee del estado, dos cambios seguidos —bajar el bloqueo y
  // acto seguido el portapapeles— salen los dos del mismo valor de partida,
  // porque entre el primero y el segundo React todavía no ha vuelto a dibujar: el
  // segundo guardado **deshace el primero**, y en pantalla los dos se ven puestos.
  // Lo encontró una prueba, no una persona, y en un ajuste que apaga el bloqueo de
  // la bóveda eso no puede quedarse así.
  const ultimasPrefs = useRef<Preferencias | null>(null);

  // Cuántos cambios se han hecho aquí dentro. **Es lo que impide que una lectura
  // que llega tarde deshaga uno de ellos.**
  //
  // Las preferencias se leen más de una vez —al montar el panel, y otra vez
  // después de buscar actualizaciones— y una respuesta pedida antes de un cambio
  // puede llegar después: trae lo que había, se aplica encima, y **el cambio
  // siguiente parte de ahí y borra el anterior sin que nada lo diga**. Pasó
  // exactamente así: bajar el bloqueo a cinco minutos y acto seguido el
  // portapapeles a diez dejaba el bloqueo otra vez en quince.
  const cambiosHechos = useRef(0);

  const leerPreferencias = useCallback(() => {
    const cuandoSePidio = cambiosHechos.current;
    esfinge
      .verPreferencias()
      .then((p) => {
        if (cambiosHechos.current !== cuandoSePidio) return; // lo leído ya es viejo
        ultimasPrefs.current = p;
        setPrefs(p);
      })
      .catch(() => {});
  }, []);

  // El correo del servidor mientras se escribe (ADR 0057). **`null` es «nadie ha
  // tecleado»**, y entonces manda lo que digan las preferencias: con una cadena vacía
  // de partida, el campo se quedaría con lo del primer render —antes de que las
  // preferencias lleguen— y no se pondría al día nunca, que es la trampa de siempre
  // de React con un campo no controlado.
  const [correoDelServidor, setCorreoDelServidor] = useState<string | null>(null);

  // La huella del servidor **que se está mirando ahora**, antes de confirmarla (ADR
  // 0058). Es distinta de `prefs.huellaDelServidor`, que es la que ya se comparó: la
  // de aquí todavía no prueba nada y por eso no se guarda hasta que alguien diga que
  // coincide.
  const [huellaVista, setHuellaVista] = useState("");
  const [mirandoHuella, setMirandoHuella] = useState(false);

  // Los sitios en los que la extensión no ofrece guardar, que viven dentro de la
  // bóveda. Se vuelven a leer cuando el navegador apunta uno nuevo.
  const [excluidos, setExcluidos] = useState<string[]>([]);
  const leerExcluidos = useCallback(() => {
    esfinge.sitiosExcluidos().then(setExcluidos).catch(() => {});
  }, []);
  useEffect(() => {
    leerExcluidos();
    return alCambiarLaBoveda(leerExcluidos);
  }, [leerExcluidos]);

  useEffect(() => {
    leerPreferencias();
    // **Lo que llega de fuera lo escucha la ventana**, no esta pantalla: un navegador
    // o un agente que piden permiso se contestan arriba y en cualquier sección, así que
    // montados aquí no se escuchaban siquiera hasta que alguien entrara en Ajustes.
  }, [leerPreferencias]);

  async function cambiar(cambio: Partial<Preferencias>) {
    const base = ultimasPrefs.current ?? prefs;
    if (!base) return;
    const siguiente = { ...base, ...cambio };
    cambiosHechos.current++;
    ultimasPrefs.current = siguiente;
    setPrefs(siguiente);
    try {
      await esfinge.guardarPreferencias(siguiente);
      leerNavegador();
      leerAgente();
    } catch (e) {
      setError(mensaje(e));
    }
  }

  async function buscarAhora() {
    setBuscando(true);
    setError("");
    setDicho("");
    try {
      const n = await esfinge.comprobarActualizacion();
      if (n.hay) {
        alEncontrar(n);
        setDicho(`Hay una versión nueva: Esfinge ${n.version}.`);
      } else {
        setDicho("Ya tienes la última versión.");
      }
      leerPreferencias();
    } catch (e) {
      setError(mensaje(e));
    } finally {
      setBuscando(false);
    }
  }

  // **Mientras no hayan llegado, los controles no se pueden tocar.**
  //
  // Se dibujan con su valor de siempre —la casilla marcada, quince minutos— para
  // que la pantalla no dé un salto al cargar, y eso está bien; lo que no vale es
  // dejar que se pulsen, porque `cambiar` no tiene de dónde partir y **el clic no
  // hace nada, en silencio**: la casilla vuelve sola a como estaba. Dura lo que
  // tarda una llamada al proceso de al lado, pero una prueba lo pilló.
  const cargando = prefs === null;

  // **Qué sección se está mirando.** De fábrica «General», que es la primera (ADR 0082);
  // entrando por la fila «MCP» de la barra, la de los agentes.
  //
  // **Esto sustituye al desplazamiento**, que es lo que había hasta la 2.45.0 y nunca
  // llegaba del todo a su altura: el bloque está abajo, el contenido de arriba cambia
  // de alto mientras llegan las preferencias y la cuenta, y para cuando el salto
  // termina lo que buscabas ya se ha movido. Con una pestaña no hay nada que acertar.
  const [seccion, setSeccion] = useState<
    "general" | "cuenta" | "boveda" | "navegador" | "agentes"
  >(porElBloqueMCP ? "agentes" : "general");
  useEffect(() => {
    // Volver a pulsar «MCP» con Ajustes ya abierto tiene que llevar otra vez ahí: el
    // estado inicial solo vale la primera vez que esta pantalla se monta, y las
    // secciones **no se desmontan** al cambiar de sección.
    if (porElBloqueMCP) setSeccion("agentes");
  }, [porElBloqueMCP]);
  useEffect(() => {
    if (verLaCuenta > 0) setSeccion("cuenta");
  }, [verLaCuenta]);

  // Lo que se lee una vez —cómo conectar un programa, por dónde escucha cada canal— va
  // detrás de su botón (ADR 0082).
  const [viendoComo, setViendoComo] = useState(false);
  const [viendoElCanal, setViendoElCanal] = useState(false);

  // La clave de recuperación recién hecha, **tapando Ajustes entero**: se ve una sola vez,
  // y dentro de su pestaña se perdería al pulsar la de al lado. Con la bóveda cerrada se
  // va, como se iba cuando vivía allí.
  const [ceremonia, setCeremonia] = useState("");
  useEffect(() => alBloquearseLaBoveda(() => setCeremonia("")), []);
  usaLatidoDeActividad(ceremonia !== "");
  if (ceremonia) {
    return <Ceremonia clave={ceremonia} nueva={false} alSeguir={() => setCeremonia("")} />;
  }

  return (
    // `ajustes` nombra la pantalla para las hojas: lo que aquí va suelto entre tarjetas
    // —un aviso, un error— no se viste igual en todas las pantallas (ADR 0089).
    <div className="panel ajustes">
      {/* **Lo que espera respuesta no vive en ninguna pestaña — ni en esta pantalla.**

          Esto decía que un navegador pidiendo permiso, un agente pidiendo una
          contraseña y el aviso de los iconos salen arriba «en cualquier pestaña», y
          cumplirlo así era cumplir la letra: se veían en las cinco pestañas de Ajustes
          y en ninguna otra pantalla. Los dos primeros viven ya en
          `LoQueEsperaRespuesta`, que se dibuja encima del contenido y en cualquier
          sección.

          El de los iconos **se queda aquí a propósito**: no lo espera nadie de fuera,
          no caduca, y arriba se quedaría encima del trabajo hasta que se contestara.
          Se contesta donde se configura. */}

      {/* **El aviso de los iconos, una vez.**
       *
       * Es la segunda cosa que Esfinge hace fuera de este ordenador y viene
       * encendida, así que quien actualice empezará a preguntar por sus sitios sin
       * haber pedido nada. La costumbre de esta casa para eso está escrita desde la
       * ADR 0014: si se hace, se dice, y se deja apagar. Aquí se dice una vez, con
       * el «no, gracias» al lado y con el dato incómodo delante —que el nombre del
       * sitio viaja en claro aunque el icono venga cifrado—. */}
      {prefs && prefs.descargarIconos && !prefs.iconosAvisados && (
        <div className="grupo peligro">
          <label>Esfinge va a pedir el icono de cada sitio de tu bóveda</label>
          <p className="aviso">
            Se lo pide <strong>a cada sitio directamente</strong>. Quien pueda mirar tu red verá
            <strong> a qué sitios pregunta</strong>.
          </p>
          <p className="nota">
            Poco a poco, y cifrados junto a la bóveda.
          </p>
          <div className="botones">
            <button
              className="principal"
              onClick={() => cambiar({ iconosAvisados: true })}
            >
              De acuerdo
            </button>
            <button onClick={() => cambiar({ descargarIconos: false, iconosAvisados: true })}>
              No, gracias
            </button>
          </div>
        </div>
      )}

      {/* **Ajustes se recorre por pestañas y no en vertical** (2026-10-08).

          Ordenarlo en bloques con cabecera lo hizo legible y **no resolvió el
          problema**: lo dijo el cliente con la 2.45.0 puesta —«sigue habiendo
          demasiado scroll, al estar todo encima de otro»—. Una pantalla de ajustes que
          hay que recorrer es una pantalla donde no se encuentra nada; con una sección
          a la vez, llegar a cualquiera cuesta un clic y ninguna lectura.

          De paso cae el salto a la sección de los agentes, que nunca llegaba del todo
          a su altura: ya no hay a dónde saltar, se abre su pestaña y ya está. */}
      <Segmentado
        opciones={[
          // **Con su glifo, y es el mismo que lleva la cabecera de cada sección**
          // (pedido el 2026-11-19). Aquí estuvieron sin iconos un tiempo, porque
          // con ellos las cinco pestañas pedían 566 px y la columna está topada en
          // 560: de las tres salidas que se miraron entonces —quitarlos, dejar el
          // rótulo solo en la activa o abreviar un nombre— se eligió quitarlos.
          //
          // Lo que lo resuelve ahora sin perder ninguna de las dos cosas es
          // `envuelve`: antes que tirar un rótulo o un glifo, **la fila se parte en
          // dos**. El rótulo dice qué hay dentro y el glifo es lo que se reconoce
          // de un vistazo; partir una fila no quita nada. Lo mide una prueba a
          // tres anchos.
          { valor: "general", etiqueta: "General", icono: "ajustes" },
          { valor: "cuenta", etiqueta: "Cuenta", icono: "personal" },
          { valor: "boveda", etiqueta: "Bóveda", icono: "boveda" },
          { valor: "navegador", etiqueta: "Navegador", icono: "navegador" },
          { valor: "agentes", etiqueta: "Agentes", icono: "mcp" },
        ]}
        valor={seccion}
        alCambiar={setSeccion}
        conIconos
        envuelve
      />


      {/* **El error va encima de las pestañas, no dentro de una** (2026-11-09).
          Estaba dentro de la de «Actualizaciones», que es donde se escribió, así que
          cualquier fallo de las otras cuatro —guardar una preferencia, pedir la huella
          del servidor— se apuntaba en un estado que **no lo dibujaba nadie**: el cliente
          pulsó «Ver su huella» en Cuenta y no pasó nada, ni bien ni mal. Es la misma
          regla que ya está escrita aquí para lo que pide un agente: **lo que espera
          respuesta no vive en ninguna pestaña**, y un error es estado, no configuración. */}
      {error && <p className="error">{error}</p>}

      {/* **General junta Apariencia y Actualizaciones** (ADR 0082): eran dos pestañas para
          un desplegable, un interruptor y un botón. Y con ellas lo que es Esfinge, que
          estaba en «Cuenta» sin ser de la cuenta. */}
      {seccion === "general" && (
        <>
          <section className="bloque">
            <TarjetaAjuste
              id="aspecto"
              titulo="Aspecto"
              icono="tema"
              control={
                <select
                  id="aspecto"
                  disabled={cargando}
                  value={prefs?.tema || "sistema"}
                  onChange={(e) => {
                    const t = e.target.value as Preferencias["tema"];
                    // **Se aplica aquí mismo y no se espera a Go.** Lo que se elige se
                    // tiene que ver al soltar el ratón: esperar a que vuelva el guardado
                    // deja medio segundo en el que parece que no ha hecho nada. Y si el
                    // guardado falla, el error sale arriba como cualquier otro; al
                    // volver a abrir mandará lo guardado, que es la verdad.
                    aplicarTema(t);
                    void cambiar({ tema: t });
                  }}
                >
                  <option value="sistema">El del sistema</option>
                  <option value="claro">Claro</option>
                  <option value="oscuro">Oscuro</option>
                </select>
              }
            />
            <TarjetaAjuste
              id="buscar-actualizaciones"
              titulo="Avisarme cuando haya una versión nueva"
              icono="campana"
              nota="Mira una vez al día. No sale nada de tu bóveda."
              puesto={prefs?.buscarActualizaciones ?? true}
              trabajando={cargando}
              alCambiar={(v) => cambiar({ buscarActualizaciones: v })}
            />
          </section>

          {/* **La atribución de los iconos, dentro del programa** (ADR 0070).
              El repositorio es público y `TERCEROS.md` lo cuenta entero, pero quien
              recibe Esfinge no lee el repositorio — y Yaru es CC BY-SA, que pide decir
              de quién es. */}
          <section className="bloque titulada" id="acerca-de">
            <header className="bloque-cabecera">
              <div>
                <h3>Acerca de</h3>
              </div>
            </header>
            {/* **La ficha de la aplicación, como la lleva cualquier programa de Windows**
                (ADR 0090, que matiza la 0082): qué es y de quién, su versión, y debajo
                —en la misma lista— buscar actualizaciones y las licencias. La versión
                vivía en una tarjeta de arriba que se llamaba «Esfinge 2.0.3».
                **El icono va en el marcado de los cuatro y sólo lo enseña Windows**: la
                0082 quitó la marca de Ajustes y en los otros tres sigue fuera. */}
            <TarjetaAjuste
              elemento
              icono={<img src="/favicon.png" alt="" draggable={false} />}
              titulo="Esfinge"
              nota="De Webcafeína"
              // Dentro de `.mandos`, que es lo que las cuatro hojas ya saben colocar a la
              // derecha y centrado: suelto, cada una lo dejaba donde cayera.
              control={
                <div className="mandos">
                  <span className="version-de-acerca">Versión {version}</span>
                </div>
              }
            />
            <TarjetaAjuste
              elemento
              titulo="Actualizaciones"
              nota={
                prefs?.ultimaComprobacion
                  ? `Se miró por última vez ${haceCuanto(prefs.ultimaComprobacion)}.`
                  : undefined
              }
              control={
                <button onClick={buscarAhora} disabled={buscando}>
                  {buscando ? "Buscando…" : "Buscar ahora"}
                </button>
              }
            />
            <TarjetaAjuste
              elemento
              titulo="Iconos"
              nota={
                "Sin modificar: Fluent System Icons, de Microsoft (MIT); Yaru, de " +
                "Canonical (CC BY-SA 4.0); Breeze, de KDE (LGPL-3.0)."
              }
              control={null}
            />
            {dicho && <p className="exito">{dicho}</p>}
          </section>
        </>
      )}

      {seccion === "cuenta" && (
        <>
        <GrupoCuenta alCrearCuenta={alCrearCuenta} alEntrar={alEntrar} />

        {/* **El servidor de esta casa** (ADR 0057).
            Va en Cuenta porque es una cuenta: la del servidor, que no es la tuya. Con
            esto puesto, dentro de una bóveda de proyecto sale un interruptor que le da
            acceso de solo ver; vacío, **no se menciona en ninguna parte**, que es la
            regla de la biometría —no se ofrece lo que no hay—. */}
        <section className="bloque de-una-pieza">
          <header className="bloque-cabecera">
            <Icono nombre="servidor" />
            <div>
              <h3>Tu servidor</h3>
              <p className="nota">
                Para que un servidor use las contraseñas de un proyecto sin tenerlas en un{" "}
                <code>.env</code>.
              </p>
            </div>
          </header>
          <div>
            <label htmlFor="correo-del-servidor">Cuenta de Esfinge de tu servidor</label>
            {/* **Intro guarda, porque es lo que hace una persona** (2026-11-06).
                Esto solo guardaba al salir del campo, y aquí no hay botón: quien
                escribía el correo y pulsaba Intro **no guardaba nada y el campo se
                quedaba con el texto puesto**, o sea con la apariencia de haberlo hecho.
                Lo único que lo delataba era que debajo no aparecía el bloque de la
                huella, que es lo que hay que mirar y nadie sabe todavía. Lo vio el
                cliente al ponerlo por primera vez.
                **Intro suelta el foco en vez de guardar él**: la regla de cuándo se
                guarda vive en un solo sitio, y dos caminos que guardan se desalinean
                solos —es lo que este proyecto ya ha pagado tres veces—. */}
            <input
              id="correo-del-servidor"
              type="email"
              autoComplete="off"
              placeholder="servidor@ejemplo.com"
              disabled={cargando}
              value={correoDelServidor ?? prefs?.correoDelServidor ?? ""}
              onChange={(e) => setCorreoDelServidor(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === "Enter") e.currentTarget.blur();
              }}
              onBlur={() => {
                const v = (correoDelServidor ?? "").trim();
                if (correoDelServidor !== null && v !== (prefs?.correoDelServidor ?? "")) {
                  void cambiar({ correoDelServidor: v });
                }
              }}
            />
            {/* **Dos líneas, y una es la que cuesta** (2026-11-09, a petición del cliente:
                «veo exceso de texto»). Aquí había cuatro párrafos antes de poder hacer
                nada. Lo que no se toca es la frase de lo que cuesta, con las palabras de
                Touch ID y en la pantalla donde se activa (ADR 0057): decirlo solo en la
                documentación sería venderlo. Lo que se fue: que su bóveda está vacía, que
                tiene su propia contraseña, el nombre del interruptor que aparecerá después
                —se lee en el proyecto, no hace falta anunciarlo— y qué se gana, que ya
                está en el subtítulo. */}
            <p className="nota">
              Es la cuenta del servidor, <strong>no la tuya</strong>.
            </p>
            <p className="aviso">
              Su llave vive en un fichero de ese equipo, así que{" "}
              <strong>quien entre en él abre las bóvedas que le marques</strong>.
            </p>

            {/* **La huella, y aquí es donde va** (ADR 0058, sobre la 0043).
                Se compara **una vez por servidor** y no una por proyecto: la identidad
                es la misma para todas sus bóvedas, y preguntarla en cada una es la
                forma segura de que se pulse sin mirar. Pero es **obligatoria**, porque
                hasta ahora el interruptor sellaba la clave de la bóveda hacia las
                llaves que el servidor de cuentas diera para esa dirección **sin que
                nadie las hubiera comparado nunca** — con una persona la pantalla te
                obliga a mirar la huella, y el interruptor se lo saltaba.
                Go la borra sola si el correo cambia, así que esto vuelve a salir. */}
            {(prefs?.correoDelServidor ?? "") !== "" && (
              <div className="la-huella-del-servidor">
                {prefs?.huellaDelServidor ? (
                  /* **Y aquí se dice qué toca después** (2026-11-09). Esto se quedaba en
                     «está comparada» y punto, y lo siguiente —marcarle una bóveda— vive
                     en otra pantalla, dentro de cada proyecto: quien no lo sabía se
                     quedaba mirando una confirmación que no llevaba a ninguna parte. */
                  <>
                    <p className="nota">
                      Su huella está comparada:{" "}
                      <code className="huella">{prefs.huellaDelServidor}</code>. Ahora márcale las
                      bóvedas que quieras, una por proyecto.
                    </p>
                    <div className="botones">
                      <button className="discreto" onClick={alIrAProyectos}>
                        Ir a Proyectos
                      </button>
                    </div>
                  </>
                ) : huellaVista === "" ? (
                  <>
                    <p className="aviso">
                      <strong>Falta comparar su huella.</strong> Sin eso no podrás marcarle ninguna
                      bóveda.
                    </p>
                    {/* **Con la bóveda cerrada no se ofrece: se dice qué hacer** (2026-11-09).
                        Comparar la huella es preguntarle al servidor de cuentas quién es
                        esa dirección, y esa sesión existe mientras la bóveda está
                        abierta. El botón estaba ahí igual, fallaba, y **el motivo era el
                        correcto** —«Abre la bóveda de la cuenta para hacer esto»— pero no
                        tenía dónde dibujarse, así que pulsarlo no hacía nada: el cliente
                        se quedó parado en la primera pantalla de montar su servidor. Lo
                        de arriba lo arregla; esto es la otra mitad, la regla que ya costó
                        `ExportarLlaves`: **lo que hace falta para decidir se mira antes de
                        pedirle a alguien que decida**. */}
                    {bovedaAbierta === false ? (
                      <p className="nota">Abre tu bóveda para comparar su huella.</p>
                    ) : (
                    <div className="botones">
                      <button
                        className="discreto"
                        disabled={mirandoHuella || cargando}
                        onClick={async () => {
                          setMirandoHuella(true);
                          setError("");
                          try {
                            const i = await esfinge.huellaDe(prefs?.correoDelServidor ?? "");
                            setHuellaVista(i.huella);
                          } catch (e) {
                            setError(mensaje(e));
                          } finally {
                            setMirandoHuella(false);
                          }
                        }}
                      >
                        {mirandoHuella ? "Mirando…" : "Ver su huella"}
                      </button>
                    </div>
                    )}
                  </>
                ) : (
                  <>
                    <p className="nota">
                      Su huella es <code className="huella">{huellaVista}</code>. Compárala con la
                      que diga ese equipo (<code>esfinge boveda servidor huella</code>): es lo único
                      que prueba que no hay nadie en medio.
                    </p>
                    <div className="botones">
                      <button
                        className="principal"
                        disabled={mirandoHuella}
                        onClick={async () => {
                          setMirandoHuella(true);
                          setError("");
                          try {
                            await esfinge.confirmarHuellaDelServidor(huellaVista);
                            setHuellaVista("");
                            await leerPreferencias();
                          } catch (e) {
                            setError(mensaje(e));
                          } finally {
                            setMirandoHuella(false);
                          }
                        }}
                      >
                        Coincide, es mi servidor
                      </button>
                      <button className="discreto" onClick={() => setHuellaVista("")}>
                        No coincide
                      </button>
                    </div>
                  </>
                )}
              </div>
            )}
          </div>
        </section>
        </>
      )}

      {/* **Tres tarjetas y no una** (ADR 0082): lo que se ajusta, lo que se hace una vez y
          lo que lo borra todo. Y **sin repetir el nombre de la pestaña** como título: sólo
          lo llevan las secciones que tienen ahí su interruptor. */}
      {seccion === "boveda" && (
        <>
        <section className="bloque">
          <TarjetaAjuste
            id="bloqueo"
            titulo="Cerrar la bóveda sola"
            icono="temporizador"
            control={
              <select
              id="bloqueo"
              disabled={cargando}
              value={prefs?.minutosParaBloquear ?? 15}
              onChange={(e) => cambiar({ minutosParaBloquear: Number(e.target.value) })}
            >
              {[1, 5, 15, 30, 60, 240, NUNCA].map((m) => (
                <option key={m} value={m}>
                  {m === NUNCA ? "Nunca" : `Tras ${m} ${m === 1 ? "minuto" : "minutos"} sin tocar nada`}
                </option>
              ))}
              </select>
            }
            nota="Después vuelve a pedir la maestra."
          />

          {/* Se pliega y se despliega aquí mismo. Estuvo al pie de la bóveda hasta el
              2026-12-16 (ADR 0079, ampliada). */}
          <Seguridad alRotar={setCeremonia} />

          <DesbloqueoDelSistema />

          <TarjetaAjuste
            id="descargar-iconos"
            titulo="Descargar el icono de cada sitio de la bóveda"
            icono="imagen"
            nota="Se lo pide a cada sitio, así que quien mire tu red verá a cuáles."
            puesto={prefs?.descargarIconos ?? true}
            trabajando={cargando}
            alCambiar={(v) => cambiar({ descargarIconos: v, iconosAvisados: true })}
          />

          <TarjetaAjuste
            id="portapapeles"
            titulo="Borrar del portapapeles lo que se copie"
            icono="portapapeles"
            control={
              <select
              id="portapapeles"
              disabled={cargando}
              value={prefs?.segundosDePortapapeles ?? 30}
              onChange={(e) => cambiar({ segundosDePortapapeles: Number(e.target.value) })}
            >
              {[10, 30, 60, 120, NUNCA].map((s) => (
                <option key={s} value={s}>
                  {s === NUNCA ? "Nunca" : `A los ${s} segundos`}
                </option>
              ))}
              </select>
            }
            nota="También las que generes aquí. Nunca pisa lo que copies tú."
          />

          {rutaDeLaBoveda && (
            <TarjetaAjuste
              titulo="Dónde se guarda"
              icono="carpeta-abierta"
              nota={<span className="seleccionable">{rutaDeLaBoveda}</span>}
            />
          )}
        </section>

        {/* **Traer de otro gestor y exportar, que vivían debajo de la lista**
            (ADR 0079). No son configuración: se hacen una vez. */}
        <Traer />

        <BorrarLaBoveda />
        </>
      )}

      {seccion === "navegador" && (
        <section className="bloque">
          <header className="bloque-cabecera">
            <Icono nombre="navegador" />
            <div>
              <h3>El navegador</h3>
              <p className="nota">Rellenar, guardar y los códigos.</p>
            </div>
            {/* **El interruptor de la sección vive en su cabecera**, y solo ahí. Dejar
                también la casilla de antes sería preguntar dos veces lo mismo y dejar
                sin respuesta única a quien la busque por su nombre. El rótulo se
                conserva tal cual en `aria-label`: es como la localizan las pruebas y
                quien usa un lector de pantalla. */}
            <Interruptor
              puesto={prefs?.puenteDelNavegador ?? false}
              trabajando={cargando}
              alCambiar={(v) => cambiar({ puenteDelNavegador: v })}
              rotulo="Dejar que la extensión del navegador consulte la bóveda"
            />
          </header>

          <p className="nota">
            Abre un canal <strong>dentro de este ordenador</strong>, sin puerto al que nadie pueda
            conectarse desde fuera. Por él sale una contraseña cada vez que la pides. Nunca la
            maestra.
          </p>

          {/* **Con cuenta, este canal sobra, y hay que decirlo donde se ve.** Desde la
              2.25.0 la extensión entra con la cuenta en su propio panel y va siempre
              por ella, esté Esfinge abierta o cerrada (ADR 0040). El interruptor se
              queda —en local sigue siendo la única forma— y quien estrene Esfinge lo
              tiene apagado, que es como viene de fábrica. Lo que no se hace es
              apagarlo solo al entrar en una cuenta: en un navegador donde todavía no
              se haya entrado con la cuenta, eso dejaría de rellenar sin avisar. */}
          {cuenta?.modo === "cuenta" && (
            <p className="nota">
              <strong>Con cuenta no hace falta.</strong> Su panel funciona también con Esfinge cerrada.
            </p>
          )}

          {navegador?.error && <p className="error">{navegador.error}</p>}

          {navegador?.escuchando && (
            <>
              {/* **A quién se ha avisado.** Sin esto, un navegador al que no se le
                  dejó el manifiesto se ve igual que uno al que sí: el interruptor
                  puesto y nada más. Costó un viaje al Mac. Y por eso lo que queda detrás
                  del botón es la ruta, no esto. */}
              <TarjetaAjuste
                id="conexion-del-navegador"
                titulo="Conexión con Esfinge"
                icono="conexion"
                avisa={navegador.avisados.length === 0}
                nota={
                  navegador.avisados.length > 0
                    ? `Preparada en ${enLista(navegador.avisados)}.`
                    : "El canal está abierto y ningún navegador lo sabe todavía."
                }
                control={
                  <button
                    id="conexion-del-navegador"
                    aria-expanded={viendoElCanal}
                    aria-label={
                      viendoElCanal ? "Ocultar los detalles de la conexión" : "Detalles de la conexión…"
                    }
                    onClick={() => setViendoElCanal(!viendoElCanal)}
                  >
                    {viendoElCanal ? "Ocultar" : "Detalles…"}
                  </button>
                }
              />
              {viendoElCanal && (
                <p className="nota seleccionable">Escucha en {navegador.donde}</p>
              )}
            </>
          )}

          {/* **El freno de las llaves de acceso** (ADR 0048).
              Va aquí, con lo del navegador, porque es de lo que apaga: no toca nada
              de la bóveda ni de la ventana, solo lo que la extensión puede hacer
              dentro de una página. Viene encendido, que es como se decidió
              publicarlo, y existe porque hay código de Esfinge dentro de cada página
              `https`: si un sitio cambia y deja de entrar, esto se apaga y se sigue
              trabajando sin esperar a una versión. */}
          <TarjetaAjuste
            id="llaves-en-el-navegador"
            titulo="Usar tus llaves de acceso en el navegador"
            icono="llave"
            nota="Esfinge las ofrece cuando un sitio las pide. Apágalo si alguno falla."
            puesto={prefs?.llavesDeAccesoEnElNavegador ?? true}
            trabajando={cargando}
            alCambiar={(v) => cambiar({ llavesDeAccesoEnElNavegador: v })}
          />


          {navegador && navegador.permitidos?.length > 0 && (
            <div>
              <label>Navegadores permitidos</label>
              <ul className="lista-papelera">
                {navegador.permitidos.map((n) => (
                  <li key={n.desde}>
                    <span className="nombre">{n.quien}</span>
                    <span className="nota">Desde el {fecha(n.desde)}</span>
                    <span className="acciones">
                      <button
                        className="discreto"
                        onClick={async () => {
                          await esfinge.olvidarNavegador(n.desde);
                          leerNavegador();
                        }}
                      >
                        Retirar
                      </button>
                    </span>
                  </li>
                ))}
              </ul>
            </div>
          )}
          {/* «Nunca en este sitio» se decide en la tarjeta de la página y se deshace
              aquí (ADR 0032). La lista está dentro de la bóveda, cifrada, y por eso
              solo se ve con la bóveda abierta. */}
          {excluidos.length > 0 && (
            <div>
              <label>Sitios en los que no se ofrece guardar</label>
              <ul className="lista-papelera">
                {excluidos.map((d) => (
                  <li key={d}>
                    <span className="nombre">{d}</span>
                    <span className="acciones">
                      <button
                        className="discreto"
                        onClick={async () => {
                          await esfinge.quitarSitioExcluido(d);
                          leerExcluidos();
                        }}
                      >
                        Quitar
                      </button>
                    </span>
                  </li>
                ))}
              </ul>
            </div>
          )}
        </section>
      )}

      {seccion === "agentes" && (
        <>
        <section className="bloque" id="ajustes-mcp">
          <header className="bloque-cabecera">
            <Icono nombre="mcp" />
            <div>
              <h3>Agentes de IA</h3>
              <p className="nota">
                Claude, Cursor y los demás, por el protocolo MCP.
              </p>
            </div>
            <Interruptor
              puesto={prefs?.canalDeAgentes ?? false}
              trabajando={cargando}
              alCambiar={(v) => cambiar({ canalDeAgentes: v })}
              rotulo="Dejar que un agente de IA consulte la bóveda"
            />
          </header>

        
          <p className="nota">
            Abre otro canal para que programas como Claude busquen en tu bóveda.{" "}
            <strong>No les da tus contraseñas</strong>: se copian al portapapeles, y cada uso se
            aprueba aquí.
          </p>

          <p className="aviso">
            Lo que un agente lea <strong>acaba en la conversación de su modelo</strong>. Y si
            tiene terminal, puede leer el portapapeles: lo que protege es{" "}
            <strong>que cada uso te lo pregunte y quede apuntado</strong>.
          </p>

          {elAgente?.error && <p className="error">{elAgente.error}</p>}

          {elAgente?.escuchando && (
            <>
              {/* La ruta que llevan dentro las recetas no se ha podido dejar en un sitio
                  fijo, así que lo que se pegue dejará de valer. **Fuera del botón**: es
                  estado, no configuración. */}
              {elAgente.rutaProblema && <p className="aviso">{elAgente.rutaProblema}</p>}
              <TarjetaAjuste
                id="conectar-un-programa"
                titulo="Conectar un programa"
                icono="programa"
                nota="Claude Desktop, Claude Code, Cursor, VS Code y otros."
                control={
                  <button
                    id="conectar-un-programa"
                    aria-expanded={viendoComo}
                    aria-label={
                      viendoComo ? "Ocultar cómo se conecta un programa" : "Cómo se conecta un programa…"
                    }
                    onClick={() => setViendoComo(!viendoComo)}
                  >
                    {viendoComo ? "Ocultar" : "Cómo se hace…"}
                  </button>
                }
              />
              {viendoComo && (
                <div className="grupo">
                  <ComoConectarlo elAgente={elAgente} />
                  <p className="nota seleccionable">Escucha en {elAgente.donde}</p>
                </div>
              )}
            </>
          )}

          {/* **El permiso es del equipo, no de un programa**, y la pantalla lo dice
              así desde el 2026-10-20.

              Antes era una lista de «agentes permitidos» con un nombre y un «Retirar»
              por fila, o sea la forma de un permiso por programa. Y no lo es: el testigo
              que guarda el cliente vive en **un fichero por usuario**, así que lo crea el
              primero que llega y lo reutilizan todos. El cliente instaló Claude Code,
              entró con el permiso de Claude Desktop y **aquí seguía saliendo un solo
              agente, con el nombre del otro**. Lo que leía era falso en lo que importa:
              quién puede entrar.

              Lo que sí sabe Esfinge —porque el nombre viaja en cada petición, y por eso
              la tarjeta de aprobación sí dice «Claude Code»— es **quién ha hablado**. Eso
              es lo que va debajo. */}
          {elAgente?.permitidos?.map((g) => (
            <TarjetaAjuste
              key={g.desde}
              titulo="Permiso de este equipo"
              icono="permiso"
              nota={
                `Desde el ${elDia(g.desde)}. ` +
                (g.clientes && g.clientes.length > 0
                  ? `Lo han usado ${enLista(g.clientes.map((c) => c.quien))}.`
                  : `Lo pidió ${g.quien}. Cualquier cliente MCP tuyo puede usarlo.`)
              }
              control={
                <button
                  aria-label="Retirar el permiso de este equipo"
                  onClick={async () => {
                    await esfinge.olvidarAgente(g.desde);
                    leerAgente();
                  }}
                >
                  Retirar
                </button>
              }
            />
          ))}
        </section>

          {/* **Lo que se le ha dado a un agente**, que es la otra mitad de dejarle
              entrar: hasta la ADR 0054, Esfinge no registraba qué entradas se abrían, y
              con una persona delante eso se sostiene —lo que has mirado lo has mirado
              tú—. Con un programa pidiendo cosas, «¿qué le di la semana pasada?» es una
              pregunta que se hace sola.

              Vive **dentro de la bóveda cifrada**, así que esto solo se ve con ella
              abierta. Se guardan noventa días. */}
          {(elAgente?.dado?.length ?? 0) > 0 && (
            <section className="bloque titulada registro">
              {/* **«Lo que ha salido de la bóveda», y lo eligió el cliente** (2026-11-09).
                  Se llamaba «Lo que les has dado», de cuando los apuntes venían todos del
                  canal de los agentes. Desde la ADR 0058 los escribe también la línea de
                  comandos de un servidor, así que ni «les» ni «has» eran ciertos. Escogió
                  éste porque **describe los dos casos sin nombrar a quién**. */}
              <header className="bloque-cabecera">
                <div>
                  <h3>Lo que ha salido de la bóveda</h3>
                </div>
              </header>
              {(elAgente?.dado ?? []).map((d) => {
                const como = comoSeAutorizo(d.que, d.como, d.resultado);
                return (
                  <TarjetaAjuste
                    key={d.id}
                    elemento
                    titulo={d.titulo || "Una entrada"}
                    nota={
                      <>
                        {loQueSeLeDio(d.que, d.resultado)}
                        {como && (
                          <>
                            {" · "}
                            <span title={como.porque}>{como.dice}</span>
                          </>
                        )}
                      </>
                    }
                    control={
                      <p className="quien-y-cuando">
                        <span>{d.quien}</span>
                        <time dateTime={d.cuando} title={fecha(d.cuando)}>
                          {conMayuscula(haceCuanto(d.cuando))}
                        </time>
                      </p>
                    }
                  />
                );
              })}
              {/* **De qué bóveda es** (2026-11-09, lo pidió el cliente después de
                  tropezar con ello). El registro vive dentro del cuerpo cifrado, así
                  que es de la bóveda abierta y de ninguna otra — y sin decirlo se lee
                  como si fuera de todas. */}
              <p className="nota">
                De {enQueBoveda !== "" ? <strong>{enQueBoveda}</strong> : <>tu bóveda</>}; cada una
                tiene su registro. Se guarda noventa días.
              </p>
            </section>
          )}
        </>
      )}
    </div>
  );
}

function Historial({ recargar: aLaVista }: { recargar: boolean }) {
  const [entradas, setEntradas] = useState<Entrada[]>([]);
  const [donde, setDonde] = useState("");

  const recargar = useCallback(() => {
    esfinge.verHistorial().then(setEntradas).catch(() => {});
    esfinge.dondeVive().then(setDonde).catch(() => {});
  }, []);

  // Se recarga cada vez que se entra, no solo al montarse. Desde que las
  // secciones se quedan montadas, montarse pasa una sola vez: sin esto, el
  // historial enseñaría lo que había la primera vez que se miró y no lo que se
  // acaba de cifrar.
  useEffect(() => {
    if (aLaVista) recargar();
  }, [aLaVista, recargar]);

  // **Dos clics, como todo lo que borra en esta ventana.** Hasta la ADR 0084 era lo único
  // que lo hacía con uno. Y al salir de la sección se desarma: un clic de otro día no puede
  // encontrárselo esperando.
  const [seguro, setSeguro] = useState(false);
  useEffect(() => {
    if (!aLaVista) setSeguro(false);
  }, [aLaVista]);

  async function vaciar() {
    if (!seguro) return setSeguro(true);
    setSeguro(false);
    await esfinge.vaciarHistorial();
    recargar();
  }

  return (
    <div className="panel">
      <div className="barra-historial">
        <p className="nota">Qué fichero y cuándo. Nunca el contenido ni la clave.</p>
        {entradas.length > 0 && (
          <div className="botones">
            <button
              className={seguro ? "peligro" : undefined}
              aria-label={seguro ? "Sí, vaciar el historial" : "Vaciar el historial…"}
              onClick={vaciar}
            >
              {seguro ? "Sí, vaciarlo" : "Vaciar…"}
            </button>
            {seguro && (
              <button className="discreto" onClick={() => setSeguro(false)}>
                Cancelar
              </button>
            )}
          </div>
        )}
      </div>

      {entradas.length === 0 ? (
        // El único sitio de la aplicación donde la marca se permite ser grande,
        // y solo porque aquí no hay nada que estorbar (ADR 0021). En cuanto haya
        // una entrada, desaparece.
        //
        // Se tiñe con «--filete», que es un color que ya existe y que ya está
        // medido contra el lienzo en los dos temas. Con «opacity» habría que
        // inventar dos valores, uno por tema, y ninguno tendría prueba.
        <div className="vacio">
          <Marca lado={112} />
          <p className="nota">Todavía no has hecho nada.</p>
        </div>
      ) : (
        porDias(entradas).map(([dia, suyas]) => (
          <section className="dia" key={dia}>
            <h3>{dia}</h3>
            <ul className="historial">
              {suyas.map((e, i) => (
                <li key={`${e.cuando}-${i}`}>
                  <Icono nombre={e.accion === "cifrar" ? "candado-cerrado" : "candado-abierto"} />
                  <span className="nombre" title={e.nombre}>
                    {e.nombre}
                  </span>
                  <span className="cuando">
                    {e.accion === "cifrar" ? "Cifrado" : "Descifrado"} · {laHora(e.cuando)}
                  </span>
                </li>
              ))}
            </ul>
          </section>
        ))
      )}

      {donde && <p className="nota seleccionable">Se guarda en {donde}</p>}
    </div>
  );
}

/**
 * porDias agrupa lo del historial, que llega de lo último a lo primero: «Hoy», «Ayer» y
 * después la fecha. El año sólo se dice cuando no es éste, que es cuando hace falta.
 */
function porDias(entradas: Entrada[]): [string, Entrada[]][] {
  const ahora = new Date();
  const ayer = new Date(ahora.getFullYear(), ahora.getMonth(), ahora.getDate() - 1);
  const grupos: [string, Entrada[]][] = [];
  for (const e of entradas) {
    const d = new Date(e.cuando);
    const dia = Number.isNaN(d.getTime())
      ? "Sin fecha"
      : d.toDateString() === ahora.toDateString()
        ? "Hoy"
        : d.toDateString() === ayer.toDateString()
          ? "Ayer"
          : d.toLocaleDateString("es-ES", {
              day: "numeric",
              month: "long",
              year: d.getFullYear() === ahora.getFullYear() ? undefined : "numeric",
            });
    const ultimo = grupos[grupos.length - 1];
    if (ultimo?.[0] === dia) ultimo[1].push(e);
    else grupos.push([dia, [e]]);
  }
  return grupos;
}

function laHora(iso: string): string {
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return "";
  return d.toLocaleTimeString("es-ES", { hour: "2-digit", minute: "2-digit" });
}

function conMayuscula(frase: string): string {
  return frase.charAt(0).toUpperCase() + frase.slice(1);
}

/** «20 de octubre», para lo que dura: ahí la hora no dice nada. */
function elDia(iso: string): string {
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return "";
  return d.toLocaleDateString("es-ES", { day: "numeric", month: "long" });
}

function fecha(iso: string): string {
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return "";
  // **En español, no en el idioma del sistema.** Esfinge habla español y nada
  // más, así que una fecha en formato de otro sitio —«11/20, 10:55 AM»— no es
  // adaptarse a nadie: es una pantalla a medias. Lo mismo que ya hacía
  // `compartir.tsx`, que era el único de los cinco que lo decía.
  return d.toLocaleString("es-ES", {
    day: "2-digit",
    month: "2-digit",
    hour: "2-digit",
    minute: "2-digit",
  });
}

function mensaje(e: unknown): string {
  if (e instanceof Error) return e.message;
  return String(e);
}
