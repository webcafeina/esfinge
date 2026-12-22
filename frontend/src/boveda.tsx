import { type ReactNode, useCallback, useEffect, useId, useLayoutEffect, useRef, useState } from "react";
import {
  alBloquearseLaBoveda,
  alCambiarElPortapapeles,
  alHaberIconos,
  esfinge,
  type EntradaBoveda,
  type EnvioRecibido,
  type EstadoBoveda,
  type EstadoDesbloqueo,
  type ResumenImportacion,
  type TipoEntrada,
  alCambiarLaBoveda,
  alCambiarLaSincro,
  alCambiarElEstadoDeLaBoveda,
} from "./puente";
import {
  CampoClave,
  dominioDe,
  GlifoDeCopiar,
  Icono,
  Marca,
  Monograma,
  Ojo,
  Segmentado,
  TarjetaAjuste,
} from "./componentes";
import { usaOfrecerAtras } from "./atras";
import { Buzon, Compartir } from "./compartir";
import { LineaSincro, usaCuenta } from "./cuenta";
import { LlevarEntrada } from "./proyectos";

/**
 * La bóveda, asomada a la ventana.
 *
 * Va en su propio fichero y no dentro de App.tsx a propósito: aquella pantalla
 * ya pasa de novecientas líneas, y esto no es una sección más —es media docena
 * de estados que se turnan (no hay bóveda, está cerrada, se está creando, se
 * está enseñando la clave de recuperación, se está mirando una entrada)—.
 *
 * Dos reglas gobiernan todo lo de aquí, y las dos vienen de Go:
 *
 *   - **Los secretos se piden de uno en uno.** La lista llega sin contraseñas;
 *     la contraseña de una entrada solo se pide al abrirla. Eso hace más por que
 *     un secreto no acabe en un volcado de memoria que cualquier limpieza de
 *     variables, porque en cuanto algo cruza el puente vive en el montón del
 *     webview hasta que su recolector decida.
 *   - **Los relojes son de Go.** El bloqueo por inactividad y el borrado del
 *     portapapeles no se llevan con un setTimeout: el temporizador de un webview
 *     se pausa y muere al recargar, y un bloqueo que a veces no ocurre no es un
 *     bloqueo. Aquí solo se escucha lo que Go decide.
 */
export function Boveda({
  activo,
  alVolverAEntrar,
  alEntrarConLaNueva,
  alRecuperar,
}: {
  activo: boolean;
  alVolverAEntrar: (correo: string) => void;
  /** Con cuenta y la bóveda cerrada: la contraseña se cambió en otro equipo. */
  alEntrarConLaNueva: (correo: string) => void;
  alRecuperar: (correo: string) => void;
}) {
  const [estado, setEstado] = useState<EstadoBoveda | null>(null);
  const [error, setError] = useState("");
  // La clave de recuperación, cuando toca enseñarla. **Es la única vez que se
  // ve**, así que mientras esté puesta tapa todo lo demás: nada de que se pierda
  // por un clic en otro sitio.
  // Rotarla se hace en Ajustes y se enseña allí; aquí sólo la del día que se crea.
  const [ceremonia, setCeremonia] = useState("");
  // Si se marcó «Abrir con Touch ID a partir de ahora» en la pantalla de
  // desbloquear. Se decide allí y **se ejecuta dentro**, que es donde hay sitio
  // para decir que no se ha podido.
  const [activarDesbloqueo, setActivarDesbloqueo] = useState(false);

  const refrescar = useCallback(async () => {
    try {
      setEstado(await esfinge.estadoBoveda());
    } catch (e) {
      setError(mensaje(e));
    }
  }, []);

  useEffect(() => {
    if (activo) refrescar();
  }, [activo, refrescar]);

  // Cuando Go la cierra por inactividad, la pantalla tiene que enterarse aunque
  // nadie esté mirando esta sección: si no, se vuelve y se ve la lista de antes,
  // que ya no se puede pedir.
  useEffect(() => alBloquearseLaBoveda(() => {
    setCeremonia("");
    refrescar();
  }), [refrescar]);

  // Y cerrada por cualquier otro camino —desde la cuenta, al borrarla, o por el
  // puente—, lo mismo: la lista de dentro no puede seguir preguntando a una bóveda
  // que ya no está abierta. Abierta desde fuera, también se refresca.
  useEffect(() => alCambiarElEstadoDeLaBoveda(() => refrescar()), [refrescar]);

  usaLatidoDeActividad(activo && (estado?.abierta ?? false));

  if (error) return <div className="panel"><p className="error">{error}</p></div>;
  if (!estado) return <div className="panel" />;

  if (ceremonia) {
    return (
      <Ceremonia
        clave={ceremonia}
        nueva
        mia
        paso="Paso 2 de 2"
        alSeguir={() => {
          setCeremonia("");
          refrescar();
        }}
      />
    );
  }

  if (!estado.existe) {
    return (
      <Crear
        alCrear={setCeremonia}
      />
    );
  }

  if (!estado.abierta) {
    return (
      <Cerrada
        activo={activo}
        alAbrir={(activar) => {
          setActivarDesbloqueo(activar);
          refrescar();
        }}
        alEntrarConLaNueva={alEntrarConLaNueva}
        alRecuperar={alRecuperar}
      />
    );
  }

  return (
    <Dentro
      estado={estado}
      activarDesbloqueo={activarDesbloqueo}
      alVolverAEntrar={alVolverAEntrar}
      alCambiar={refrescar}
    />
  );
}

/**
 * usaLatidoDeActividad le dice a Go que hay alguien delante.
 *
 * **Con moderación**: una vez cada diez segundos como mucho, y solo si se ha
 * tocado algo. Cruzar el puente en cada movimiento del ratón sería gastar por
 * gastar, y lo que hay que aplazar es un plazo de minutos.
 */
export function usaLatidoDeActividad(encendido: boolean) {
  const ultimo = useRef(0);

  useEffect(() => {
    if (!encendido) return;

    const avisar = () => {
      const ahora = Date.now();
      if (ahora - ultimo.current < 10_000) return;
      ultimo.current = ahora;
      esfinge.actividad().catch(() => {});
    };

    avisar();
    window.addEventListener("pointerdown", avisar);
    window.addEventListener("keydown", avisar);
    return () => {
      window.removeEventListener("pointerdown", avisar);
      window.removeEventListener("keydown", avisar);
    };
  }, [encendido]);
}

// --------------------------------------------------------------- crear y abrir

/** El mínimo de la contraseña maestra. Corta abajo, no es una opinión de estilo. */
const MINIMO_MAESTRA = 10;

function Crear({ alCrear }: { alCrear: (recuperacion: string) => void }) {
  const [maestra, setMaestra] = useState("");
  const [repetida, setRepetida] = useState("");
  const [trabajando, setTrabajando] = useState(false);
  const [error, setError] = useState("");

  const cortas = maestra.length < MINIMO_MAESTRA;
  const distintas = repetida !== "" && repetida !== maestra;
  const listo = !cortas && !distintas && repetida !== "";

  async function crear() {
    setTrabajando(true);
    setError("");
    try {
      alCrear(await esfinge.crearBoveda(maestra));
    } catch (e) {
      setError(mensaje(e));
    } finally {
      setTrabajando(false);
    }
  }

  return (
    <div className="panel centrada">
      <header className="cabeza-de-paso">
        <p className="nota">Paso 1 de 2</p>
        <h2>Elige tu contraseña maestra</h2>
        <p className="entradilla">
          Abre todo lo que guardes aquí.{" "}
          <strong>No se guarda en ninguna parte: nadie puede recuperarla.</strong>
        </p>
      </header>

      <div className="grupo">
        <CampoClave
          id="boveda-maestra"
          etiqueta="Contraseña maestra"
          valor={maestra}
          alCambiar={setMaestra}
          conFoco
        />

        <div>
          <label htmlFor="boveda-maestra-2">Repítela</label>
          <input
            id="boveda-maestra-2"
            type="password"
            autoComplete="off"
            value={repetida}
            onChange={(e) => setRepetida(e.target.value)}
            onKeyDown={(e) => e.key === "Enter" && listo && crear()}
          />
          {distintas && <p className="error">Las dos no coinciden</p>}
          {!distintas && cortas && maestra !== "" && (
            <p className="nota">Al menos {MINIMO_MAESTRA} caracteres</p>
          )}
        </div>
      </div>

      {error && <p className="error">{error}</p>}

      <div className="botones">
        <button className="principal" onClick={crear} disabled={!listo || trabajando}>
          {trabajando ? "Creando…" : "Seguir"}
        </button>
      </div>
    </div>
  );
}

/**
 * La ceremonia de la clave de recuperación.
 *
 * Se enseña una vez y no se puede volver a pedir. Por eso hay una casilla que
 * hay que marcar para seguir: no es burocracia, es la última oportunidad.
 */
export function Ceremonia({
  clave,
  nueva,
  mia = false,
  paso,
  alSeguir,
}: {
  clave: string;
  nueva: boolean;
  /** La de una bóveda que se estrena aquí y se va a abrir ahora. La de una copia que se
      entrega a un cliente también es nueva, y ésa no es de quien la está mirando. */
  mia?: boolean;
  paso?: string;
  alSeguir: () => void;
}) {
  const [guardada, setGuardada] = useState(false);
  const [copiado, setCopiado] = useState(false);
  const [guardadoEn, setGuardadoEn] = useState("");
  const [error, setError] = useState("");

  async function copiar() {
    // **Aquí sí se copia por el navegador y no con esfinge.copiar.** El de Go
    // arma el borrado a los treinta segundos, que para una contraseña que se va a
    // pegar enseguida está bien y para esto es una trampa: quien copia esta clave
    // para dejarla en el gestor de la empresa puede tardar más, y no hay forma de
    // volver a verla.
    try {
      await navigator.clipboard.writeText(clave);
      setCopiado(true);
    } catch {
      setError("No he podido usar el portapapeles; guárdala en un fichero");
    }
  }

  async function guardar() {
    try {
      const donde = await esfinge.guardarTexto("clave-de-recuperacion-esfinge.txt", clave);
      if (donde) setGuardadoEn(donde);
    } catch (e) {
      setError(mensaje(e));
    }
  }

  return (
    <div className="panel centrada">
      <header className="cabeza-de-paso">
        {paso && <p className="nota">{paso}</p>}
        <h2>
          {mia
            ? "Apunta tu clave de recuperación"
            : nueva
              ? "Apunta esta clave de recuperación"
              : "Ésta es tu clave nueva"}
        </h2>
        <p className="entradilla">
          Abre la bóveda si olvidas la contraseña maestra. <strong>Se enseña una sola vez</strong> y
          no se puede volver a pedir.
        </p>
      </header>

      {/* En grupos, que es como se copia a mano. Los guiones van dentro del texto: lo que
          se selecciona con el ratón tiene que ser la clave entera. */}
      <div className="clave-recuperacion seleccionable">
        {clave.split("-").map((g, i, todos) => (
          <span key={i} className={i === 0 ? "prefijo" : undefined}>
            {g}
            {i < todos.length - 1 && <i>-</i>}
          </span>
        ))}
      </div>

      {copiado && <p className="exito">Copiada al portapapeles</p>}
      {guardadoEn && <p className="exito">Guardada en {guardadoEn}</p>}
      {error && <p className="error">{error}</p>}

      <p className="aviso">
        Guárdala en otro sitio que la maestra. Quien la tenga entra en la bóveda.
      </p>
      {!nueva && <p className="nota">La clave anterior ya no vale.</p>}

      <div className="botones">
        <button onClick={copiar}>Copiar</button>
        <button onClick={guardar}>Guardar como…</button>
      </div>

      <label className="fila-ajuste">
        <input
          type="checkbox"
          checked={guardada}
          onChange={(e) => setGuardada(e.target.checked)}
        />
        <span>La he apuntado en un sitio seguro</span>
      </label>

      <div className="botones">
        <button className="principal" onClick={alSeguir} disabled={!guardada}>
          {mia ? "Abrir mi bóveda" : "Continuar"}
        </button>
      </div>
    </div>
  );
}

/**
 * La huella de la pantalla de desbloquear.
 *
 * **Dibujada aquí y no tomada de nadie.** El glifo de Touch ID es de Apple: nombrar
 * el producto con el que se interopera es legítimo —«Touch ID» va escrito al lado— pero
 * calcar su marca dentro del binario es otra cosa. Son arcos nuestros.
 *
 * Va a trazo y en `currentColor`, como la marca, para poder teñirla desde CSS: el
 * color es `--acento`, **nunca el oro**, que como línea sobre fondo claro da
 * 1,37-1,68:1 y desaparece.
 *
 * Y el grosor va **en el grupo**, no en el `svg`: un atributo de presentación en
 * el grupo le gana a lo que se herede, así que puesto arriba no haría nada. Eso
 * ya cortó la esfinge del panel en la 2.20.0.
 */
function HuellaDactilar() {
  return (
    <svg className="dactilar" viewBox="0 0 44 44" aria-hidden="true" focusable="false">
      <g
        fill="none"
        stroke="currentColor"
        strokeWidth="2.1"
        strokeLinecap="round"
        strokeLinejoin="round"
      >
        <path d="M19 27.5L19 24A3 3.5 0 0 1 25 24L25 30.5" />
        <path d="M15.5 31.5L15.5 24A6.5 7.5 0 0 1 28.5 24L28.5 27.5" />
        <path d="M12 27.5L12 24A10 11.5 0 0 1 32 24L32 34.5" />
        <path d="M8.5 35.5L8.5 24A13.5 15.5 0 0 1 35.5 24L35.5 30" />
        <path d="M5 32L5 24A17 19.5 0 0 1 39 24L39 36.5" />
      </g>
    </svg>
  );
}

/**
 * «¿Quieres abrirla con Touch ID?», **una vez y donde se ve**.
 *
 * El interruptor vive en Ajustes, y ahí no entra quien no sabe que existe: sin
 * esto, desbloquear con el sistema es una función que solo encuentra el que ya la
 * estaba buscando. Lo pidió el cliente al probar la 2.27.1.
 *
 * Tres reglas de esta tarjeta:
 *
 *   - **Solo donde se puede**: si este equipo no tiene biometría, no se ofrece
 *     nada. Nada de «tu equipo no lo admite», que es ruido sobre algo que no se
 *     puede arreglar.
 *   - **Una vez.** Se apunta en las preferencias —locales, como la propia ranura—
 *     tanto si se acepta como si no. Una sugerencia que vuelve cada día deja de
 *     ser una sugerencia.
 *   - **Y dice lo que es.** Aquí se repite lo que ya dice Ajustes, porque es
 *     donde se decide: esto es un cerrojo, no cambia quién puede abrir la bóveda
 *     desde dentro de este ordenador.
 */
/**
 * Lo que el sistema va a preguntar al guardar la llave, dicho antes.
 *
 * En macOS, guardar en el llavero de inicio de sesión desde una aplicación **sin
 * firmar** hace que el sistema pida la contraseña del Mac para autorizarla. Es
 * correcto y es lo que protege esa llave; lo que no puede ser es que aparezca sin
 * que nadie lo haya anunciado, porque un gestor de contraseñas se pasa el día
 * enseñando a desconfiar exactamente de eso.
 *
 * Vive aquí y no en el texto fijo porque **solo vale para macOS**: en Windows la
 * credencial de Hello no pide nada, y en Linux no hay nada que pedir.
 */
export function avisoDelSistemaAlGuardar(): string {
  if (document.documentElement.dataset.sistema !== "darwin") return "";
  return "Al activarlo, macOS pide la contraseña del Mac: elige «Permitir siempre».";
}

/**
 * Y lo mismo la primera vez después de actualizar.
 *
 * El permiso que se dio con «Permitir siempre» va atado a **ese** binario, y cada
 * versión de Esfinge es uno nuevo porque no está firmada (ADR 0044, decisión 3,
 * contestada en el Mac del cliente). Así que una vez por actualización el sistema
 * vuelve a preguntar al poner el dedo, y hay que decirlo antes.
 */
function avisoTrasActualizar(): string {
  if (document.documentElement.dataset.sistema !== "darwin") return "";
  return "Acabas de actualizar: macOS pedirá una vez la contraseña del Mac. Elige «Permitir siempre».";
}

function SugerirDesbloqueo({ activarYa }: { activarYa: boolean }) {
  const avisoDelLlavero = avisoDelSistemaAlGuardar();
  const [estado, setEstado] = useState<EstadoDesbloqueo | null>(null);
  const [trabajando, setTrabajando] = useState(false);
  const [hecho, setHecho] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    esfinge
      .estadoDelDesbloqueo()
      .then(setEstado)
      .catch(() => setEstado(null));
  }, []);

  // **Quien decide si se ofrece es Go**, que es el único que sabe de qué bóveda se
  // trata. Antes se deducía aquí de un sí/no de las preferencias, y por eso una
  // bóveda distinta en el mismo equipo —una cuenta nueva, o entrar en la tuya— se
  // quedaba sin oferta y sin desbloqueo, en silencio.
  async function noVolverAOfrecer() {
    await esfinge.noOfrecerElDesbloqueo().catch(() => {});
    setEstado((e) => (e ? { ...e, sugerir: false } : e));
  }

  async function activar() {
    setTrabajando(true);
    setError("");
    try {
      // Activar ya cuenta como contestar: lo apunta Go al poner la ranura.
      await esfinge.activarDesbloqueo();
      setEstado((e) => (e ? { ...e, puesto: true, sugerir: false } : e));
      setHecho(true);
    } catch (e) {
      // **Y aquí sí se dice.** Es el único sitio de este camino con pantalla
      // delante y con alguien mirando.
      setError(mensaje(e));
    } finally {
      setTrabajando(false);
    }
  }

  // Si se marcó la casilla al abrir, se activa **aquí**, nada más montarse: así lo
  // hace quien puede enseñar el error si falla, y de paso se ve «Activando…» y
  // después «Touch ID activado» en vez de que no pase nada visible.
  //
  // El cerrojo es por `StrictMode`, que monta dos veces en desarrollo.
  const yaLanzado = useRef(false);
  useEffect(() => {
    if (!activarYa || !estado || yaLanzado.current) return;
    if (!estado.hay || estado.puesto) return;
    yaLanzado.current = true;
    void activar();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [activarYa, estado]);

  // Se calla mientras no sepa a qué atenerse: enseñarla y quitarla medio segundo
  // después es peor que tardar medio segundo en enseñarla.
  if (!estado) return null;
  // Tras activarlo la tarjeta **se queda diciendo que está hecho** en vez de
  // desaparecer: quien acaba de pulsar un botón necesita saber que pasó algo, y
  // lo que cambia —la pantalla de desbloquear— no se ve hasta la próxima vez.
  //
  // Y si venía marcada la casilla, se queda **aunque haya fallado**: ahí es donde
  // se lee por qué.
  if (!hecho && !error && !estado.sugerir) return null;

  async function ahoraNo() {
    await noVolverAOfrecer();
  }

  return (
    <div className="grupo sugerencia">
      <HuellaDactilar />
      <div className="sugerencia-texto">
        {hecho ? (
          <p>
            <strong>{estado.nombre} activado.</strong> La próxima vez que abras la bóveda te lo pedirá.
            Se quita en Ajustes.
          </p>
        ) : (
          <>
            <p>
              <strong>Abre esta bóveda con {estado.nombre}</strong>
            </p>
            {/* **Un diálogo del sistema que pide una contraseña sin avisar es lo
                que un gestor de contraseñas enseña a desconfiar.** macOS lo saca
                al guardar la llave en el llavero, y quien no sabe que viene tiene
                todos los motivos para cancelarlo — que es, casi seguro, lo que
                pasó con la 2.27.3. Se avisa antes y se dice qué botón pulsar. */}
            <p className="nota">
              Protege de quien se siente delante de tu ordenador desbloqueado, no de un programa
              que corra en él. {avisoDelLlavero}
            </p>
            {error && <p className="error">{error}</p>}
            <div className="botones">
              <button
                id="sugerencia-activar"
                className="principal"
                onClick={activar}
                disabled={trabajando}
              >
                {trabajando ? "Activando…" : `Activar ${estado.nombre}`}
              </button>
              <button
                id="sugerencia-ahora-no"
                className="discreto"
                onClick={ahoraNo}
                disabled={trabajando}
              >
                Ahora no
              </button>
            </div>
          </>
        )}
      </div>
    </div>
  );
}

/**
 * La bóveda cerrada: **la puerta, y sólo la puerta** (ADR 0084).
 *
 * Es la pantalla que más se ve, así que lleva lo que hace falta para entrar y nada más.
 * La ruta del fichero y los minutos del bloqueo se miran en Ajustes, que es donde se
 * buscan. Y la marca sale grande porque esto es una puerta y no una pantalla de trabajo
 * (ADR 0021).
 */
function Cerrada({
  activo,
  alAbrir,
  alEntrarConLaNueva,
  alRecuperar,
}: {
  /** Si esta sección es la que se ve: el cursor se pone al llegar, no al montarse. */
  activo: boolean;
  /** `activar` llega a true si se marcó la casilla: lo hace la tarjeta de dentro. */
  alAbrir: (activar: boolean) => void;
  alEntrarConLaNueva: (correo: string) => void;
  alRecuperar: (correo: string) => void;
}) {
  const [cuenta] = usaCuenta();
  const [llave, setLlave] = useState("");
  const [trabajando, setTrabajando] = useState(false);
  const [error, setError] = useState("");
  // **Y en local, qué hacer si se ha olvidado la maestra**, que hasta la 2.25.7 no
  // lo decía nadie (revisión de los textos, 2026-09-23). Con cuenta hay un
  // asistente que la recupera; sin cuenta no hay adónde ir, pero **la clave de
  // recuperación se escribe en este mismo campo** y eso no se adivina.
  const [ayudaOlvidada, setAyudaOlvidada] = useState(false);
  // Con cuenta, la contraseña nueva puede no bastar: si este equipo no es de
  // confianza —caducó, o venía de la 2.24.0—, el servidor pide el código del
  // correo. Se pide aquí mismo, sin mandar a nadie a otro asistente.
  const [pidiendoCodigo, setPidiendoCodigo] = useState(false);
  const [codigo, setCodigo] = useState("");
  // Desbloquear con el sistema (fase C). Se pregunta al montar y **solo se
  // ofrece si este equipo lo tiene y esta bóveda lo lleva puesto**: donde no hay,
  // no se enseña nada en vez de un botón que no puede funcionar.
  const [delSistema, setDelSistema] = useState<EstadoDesbloqueo | null>(null);
  // **Y ofrecerlo aquí, que es donde duele.** Activarlo exige la bóveda abierta
  // —es lo que impide encenderlo sin saber la maestra—, así que en esta pantalla
  // no puede haber un botón que lo haga. Lo que sí puede haber es una casilla:
  // se marca, se teclea la maestra, y al abrir queda activado. Sigue exigiendo la
  // maestra, que es la condición entera, y ataja justo cuando estás a punto de
  // escribirla otra vez. Lo pidió el cliente al ver que la tarjeta solo salía
  // dentro (2026-09-25).
  const [activarAlAbrir, setActivarAlAbrir] = useState(false);

  // **El cursor, en el campo, en cuanto se sabe que no va antes la huella.** Hasta la
  // 2.91.1 había que pulsarlo para poder teclear la maestra, en la pantalla de cada día.
  const [teclear, setTeclear] = useState(false);

  useEffect(() => {
    esfinge
      .estadoDelDesbloqueo()
      .then((d) => {
        setDelSistema(d);
        setTeclear(!(d.hay && d.puesto));
      })
      .catch(() => {
        setDelSistema(null);
        setTeclear(true);
      });
  }, []);

  // **Marcar la casilla no cuenta como haber contestado.** Lo que apunta «ya se
  // ofreció» es activarlo o decir «ahora no» en la tarjeta de dentro; si esto lo
  // apuntara, quien la deja sin marcar se quedaría sin la tarjeta y sin saber que
  // existe la función.
  // **Esta pantalla no activa nada: lo pide.** Lo hace la tarjeta de dentro, que
  // es la que tiene dónde decir que ha ido mal.
  //
  // La primera versión (2.27.3) activaba aquí mismo, entre abrir y entrar, y se
  // tragaba el error porque la pantalla desaparecía de todos modos. Eso dejó un
  // fallo mudo: el cliente marcaba la casilla, entraba, y **la tarjeta seguía
  // ofreciendo lo que él acababa de pedir**, sin que nada dijera por qué. Aquí no
  // se pudo reproducir —el llavero de mentira no falla— y eso es exactamente lo
  // que pasa cuando algo se calla: no hay nada que mirar.

  // **La huella se pide sola al llegar**, que es lo que se decidió con el cliente
  // (2026-09-25): un botón más no es desbloquear con el sistema, es un botón. Lo
  // que se paga está dicho y es real: si lo que quieres es teclear la maestra,
  // primero hay que cancelar el diálogo del sistema.
  //
  // El cerrojo **no es una optimización**. `StrictMode` monta dos veces en
  // desarrollo, y sin él el diálogo de macOS saldría por duplicado; y tras
  // cancelar no se vuelve a pedir sola, porque insistir en un diálogo modal que
  // alguien acaba de cerrar es pelearse con quien lo cerró.
  const yaPedida = useRef(false);
  const conHuella = Boolean(delSistema?.hay && delSistema.puesto);

  useEffect(() => {
    if (!conHuella || yaPedida.current) return;
    yaPedida.current = true;
    void abrirConElSistema();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [conHuella]);

  // **Su propio estado, y no `trabajando`.** Los dos caminos abren la bóveda, pero
  // solo uno tiene un diálogo del sistema delante: compartiendo el estado, teclear
  // la maestra ponía la huella a decir «pon el dedo» sin que nadie lo hubiera
  // pedido.
  const [esperandoHuella, setEsperandoHuella] = useState(false);

  async function abrirConElSistema() {
    setEsperandoHuella(true);
    setTrabajando(true);
    setError("");
    try {
      await esfinge.abrirBovedaConElSistema();
      alAbrir(false);
    } catch (e) {
      // **Cancelar no es un fallo**, así que no se pinta en rojo: se vuelve al
      // campo de la contraseña, que sigue estando ahí.
      const m = mensaje(e);
      setError(m.includes("comprobar quién eres") ? "" : m);
      // Y si el sistema ya no abre esta bóveda, deja de ofrecerse.
      setDelSistema(await esfinge.estadoDelDesbloqueo().catch(() => null));
      // Quien cancela la huella va a escribir la contraseña.
      setTeclear(true);
    } finally {
      setEsperandoHuella(false);
      setTrabajando(false);
    }
  }

  async function abrir() {
    setTrabajando(true);
    setError("");
    try {
      await esfinge.abrirBoveda(llave);
      setLlave("");
      alAbrir(activarAlAbrir);
    } catch (e) {
      const estado = cuenta?.modo === "cuenta" ? await esfinge.estadoDeCuenta().catch(() => null) : null;
      if (estado?.codigoPendiente) {
        setPidiendoCodigo(true);
      } else {
        setError(mensaje(e));
      }
    } finally {
      setTrabajando(false);
    }
  }

  async function confirmar() {
    setTrabajando(true);
    setError("");
    try {
      await esfinge.confirmarEntrada(codigo);
      setLlave("");
      setCodigo("");
      setPidiendoCodigo(false);
      alAbrir(activarAlAbrir);
    } catch (e) {
      setError(mensaje(e));
    } finally {
      setTrabajando(false);
    }
  }

  if (pidiendoCodigo) {
    return (
      <div className="panel centrada">
        <header className="cabeza-de-paso">
          <h2>Escribe el código</h2>
          <p className="entradilla">Es la contraseña nueva de tu cuenta.</p>
        </header>
        <div className="grupo">
          <p className="nota">
            Te hemos mandado un código a{" "}
            <span className="seleccionable">{cuenta?.correo}</span>. Al escribirlo, la bóveda de
            aquí se pone al día.
          </p>
          <div>
            <label htmlFor="abrir-codigo">Código</label>
            <input
              id="abrir-codigo"
              type="text"
              inputMode="numeric"
              autoComplete="one-time-code"
              maxLength={7}
              autoFocus
              value={codigo}
              onChange={(e) => setCodigo(e.target.value.replace(/[^\d]/g, ""))}
              onKeyDown={(e) => e.key === "Enter" && codigo.length === 6 && confirmar()}
            />
          </div>
        </div>
        {error && <p className="error">{error}</p>}
        <div className="botones">
          <button className="principal" onClick={confirmar} disabled={codigo.length !== 6 || trabajando}>
            {trabajando ? "Abriendo…" : "Abrir la bóveda"}
          </button>
          <button
            className="discreto"
            onClick={() => {
              setPidiendoCodigo(false);
              setCodigo("");
              setError("");
            }}
          >
            Cancelar
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="panel puerta">
      {/* Se ha cerrado sola porque la cuenta ya no reconoce este equipo (2.24.5):
          sin decirlo, parecería el bloqueo de siempre y el siguiente paso —volver a
          entrar en la cuenta— no se adivina. */}
      {cuenta?.modo === "cuenta" && cuenta.sincro.estado === "hay-que-entrar" && cuenta.sincro.mensaje && (
        <p className="aviso">{cuenta.sincro.mensaje}</p>
      )}

      {/* **La huella va primero y ocupa sitio**, que es de lo que se trata: si
          esto está puesto, es la forma normal de entrar y la maestra es el
          respaldo. Antes era un botón más debajo del primario, y un botón más no
          se lee como «pon el dedo». */}
      {conHuella && delSistema ? (
        <>
          <div className="dactilar-zona">
            <button
              id="boveda-con-el-sistema"
              className={"dactilar-boton" + (esperandoHuella ? " esperando" : "")}
              onClick={abrirConElSistema}
              disabled={trabajando}
            >
              <HuellaDactilar />
              {/* El nombre va **dentro** del botón: es su nombre accesible, y es
                  por lo único que se puede localizar sin depender del dibujo. */}
              <span className="dactilar-pie">
                {esperandoHuella
                  ? `Pon el dedo en ${delSistema.nombre}`
                  : `Abrir con ${delSistema.nombre}`}
              </span>
              {/* **Una vez por actualización, y solo entonces.** Sin firmar, cada
                  versión es un binario nuevo y el llavero vuelve a pedir permiso
                  la primera vez. Decirlo siempre sería mentir casi siempre; no
                  decirlo deja una petición de la contraseña del sistema sin
                  explicación, en el programa donde eso más asusta. */}
              {delSistema.trasActualizar && avisoTrasActualizar() && (
                <span className="dactilar-aviso">{avisoTrasActualizar()}</span>
              )}
            </button>
          </div>
          <p className="o-bien">
            <span>o</span>
          </p>
        </>
      ) : (
        <header className="puerta-cabeza">
          <Marca lado={64} />
          <h2>Tu bóveda está cerrada</h2>
        </header>
      )}

      <div className="puerta-campo">
        {/* **La clave de recuperación se escribe en este mismo campo.** Lo dice el rótulo,
            que se oye, y lo explica «¿La has olvidado?», que es cuando hace falta. */}
        <CampoClave
          id="boveda-llave"
          etiqueta="Contraseña maestra o clave de recuperación"
          ejemplo="Contraseña maestra"
          medir={false}
          valor={llave}
          alCambiar={setLlave}
          conFoco={teclear && activo}
          alEnviar={() => llave && !trabajando && abrir()}
        />
        {/* El nombre entero, para quien no ve lo que hay alrededor. */}
        <button
          className="principal"
          aria-label="Abrir la bóveda"
          onClick={abrir}
          disabled={!llave || trabajando}
        >
          {trabajando && !esperandoHuella ? "Abriendo…" : "Abrir"}
        </button>
      </div>

      {error && <p className="error">{error}</p>}

      {/* La otra cara de la huella de arriba: si este equipo puede y esta bóveda
          no lo lleva, se ofrece aquí mismo. Nunca salen las dos. */}
      {delSistema?.sugerir && (
        <label className="fila-ajuste">
          <input
            id="boveda-activar-al-abrir"
            type="checkbox"
            checked={activarAlAbrir}
            disabled={trabajando}
            onChange={(e) => setActivarAlAbrir(e.target.checked)}
          />
          <span>Abrir con {delSistema.nombre} a partir de ahora</span>
        </label>
      )}

      {/* Y aquí también, que es donde se marca: el diálogo del sistema sale justo
          después de abrir, y sin avisar parece que algo va mal. */}
      {delSistema?.sugerir && avisoDelSistemaAlGuardar() && (
        <p className="nota">{avisoDelSistemaAlGuardar()}</p>
      )}

      {/* Con cuenta, la contraseña pudo cambiarse en otro equipo, y la de aquí es la
          de antes: entrar con la nueva la pone al día sin perder nada. */}
      {cuenta?.modo === "cuenta" && (
        <div className="puerta-pie">
          <button className="discreto" onClick={() => alEntrarConLaNueva(cuenta.correo ?? "")}>
            La cambié en otro equipo
          </button>
          <button className="discreto" onClick={() => alRecuperar(cuenta.correo ?? "")}>
            ¿La has olvidado?
          </button>
        </div>
      )}

      {cuenta?.modo !== "cuenta" && (
        <div className="puerta-pie">
          <button className="discreto" onClick={() => setAyudaOlvidada((a) => !a)} aria-expanded={ayudaOlvidada}>
            ¿La has olvidado?
          </button>
        </div>
      )}

      {cuenta?.modo !== "cuenta" && ayudaOlvidada && (
        <p className="nota">
          <strong>Escribe arriba tu clave de recuperación</strong>, la que se te enseñó al crear la
          bóveda. Si tampoco la tienes, <strong>esta bóveda no se abre</strong>: tampoco nosotros
          podemos.
        </p>
      )}

    </div>
  );
}

// ---------------------------------------------------------------------- dentro

function Dentro({
  estado,
  activarDesbloqueo,
  alCambiar,
  alVolverAEntrar,
}: {
  estado: EstadoBoveda;
  /** Se marcó la casilla al abrir: la tarjeta lo activa nada más montarse. */
  activarDesbloqueo: boolean;
  alCambiar: () => void;
  alVolverAEntrar: (correo: string) => void;
}) {
  const [cuenta] = usaCuenta();
  const [q, setQ] = useState("");
  const [tipo, setTipo] = useState<Filtro>("todo");
  const [orden, setOrden] = useState<Orden>("nombre");
  const [lista, setLista] = useState<EntradaBoveda[]>([]);
  const [iconos, setIconos] = useState<Record<string, string>>({});
  const [mirando, setMirando] = useState<EntradaBoveda | null>(null);
  const [editando, setEditando] = useState<EntradaBoveda | null>(null);
  // **Al abrir una entrada, que se vea: ella y su fila** (2026-12-16). Se puede venir
  // de muy abajo en la lista, y al pasar a dos columnas esa posición ya no significa
  // nada: la página vuelve arriba, y la columna se mueve lo justo para que la marcada
  // esté a la vista. Donde la hoja esconde la columna, lo segundo no hace nada.
  const conLaFicha = useRef<HTMLDivElement>(null);
  const idQueMiro = mirando?.id;
  useLayoutEffect(() => {
    const dos = conLaFicha.current;
    if (!idQueMiro || !dos) return;
    dos.closest(".contenido")?.scrollTo(0, 0);
    dos.querySelector('[aria-current="true"]')?.scrollIntoView({ block: "nearest" });
  }, [idQueMiro]);
  const [enLaPapelera, setEnLaPapelera] = useState(false);
  // Compartir y el buzón (ADR 0043). El buzón se pregunta al entrar en la bóveda
  // y después de cada cambio: **solo con cuenta**, porque sin ella no hay adónde
  // preguntar y el botón no llevaría a ninguna parte.
  const [compartiendo, setCompartiendo] = useState<EntradaBoveda | null>(null);
  const [llevando, setLlevando] = useState<EntradaBoveda | null>(null);
  const [enElBuzon, setEnElBuzon] = useState(false);
  const [buzon, setBuzon] = useState<EnvioRecibido[]>([]);
  // Lo que se dice después de borrar. **Hace falta decirlo**: lo borrado va a la
  // papelera y se puede recuperar, y quien acaba de dar al botón no tiene forma
  // de saberlo si nadie se lo cuenta.
  const [dicho, setDicho] = useState("");
  const [error, setError] = useState("");

  // **Al cerrar, esta pantalla deja de preguntar.** La búsqueda espera 120 ms a que
  // se deje de teclear, y si en ese hueco se pulsa «Cerrar la bóveda» salía igual,
  // contra una bóveda ya cerrada: el Go contestaba «La bóveda está cerrada» y la
  // prueba de la clave de recuperación fallaba una vez de cada doce, desde antes de
  // las cuentas. Lo mismo vale para cualquier pregunta que llegue tarde.
  const cerrada = useRef(false);

  // **Solo pinta la última lista que se ha pedido.**
  //
  // Una respuesta que llega tarde pisaba a la buena, que es la trampa de las
  // preferencias con otra cara. Hasta la 2.56.0 costaba verla —la bóveda solo cambiaba
  // cuando la cambiaba una persona— y desde que **un agente la conmuta por debajo** hay
  // dos listas en vuelo contra bóvedas distintas con cualquier tanda de trabajo.
  //
  // Contar **peticiones** y no cambios de bóveda no es un detalle: con un contador de
  // cambios, un aviso que llegue entre que se pide la buena y que contesta la tira
  // también, y entonces la lista se queda con lo de antes. La pregunta que hay que
  // contestar no es «¿ha cambiado algo?», es «¿hay una más nueva que ésta?».
  const ultimaPeticion = useRef(0);

  const buscar = useCallback(async (texto: string) => {
    if (cerrada.current) return;
    const mia = ++ultimaPeticion.current;
    try {
      const lista = await esfinge.buscarEnBoveda(texto);
      if (cerrada.current || mia !== ultimaPeticion.current) return;
      setLista(lista);
    } catch (e) {
      if (cerrada.current || mia !== ultimaPeticion.current) return;
      setError(mensaje(e));
    }
  }, []);

  // Los iconos se piden **una vez** al entrar y cuando la tanda de fondo avisa de
  // que hay alguno nuevo. Nunca con la lista: ésa se vuelve a pedir en cada tecla.
  const traerIconos = useCallback(() => {
    esfinge.iconosDeBoveda().then(setIconos).catch(() => {});
  }, []);

  useEffect(() => {
    traerIconos();
    return alHaberIconos(traerIconos);
  }, [traerIconos]);

  // El buzón: al entrar y cada vez que cambia algo. **Solo con cuenta**: sin ella
  // no hay servidor al que preguntar, y preguntar de todos modos llenaría el
  // registro de errores que no son errores.
  const mirarElBuzon = useCallback(async () => {
    if (cerrada.current || cuenta?.modo !== "cuenta") {
      setBuzon([]);
      return;
    }
    try {
      setBuzon(await esfinge.buzon());
    } catch {
      setBuzon([]);
    }
  }, [cuenta?.modo]);

  useEffect(() => {
    void mirarElBuzon();
  }, [mirarElBuzon]);

  // **Y en cada pasada de la sincronización**, que es lo que faltaba.
  //
  // Hasta aquí el buzón se pedía **solo al montar esta pantalla**, así que con la
  // bóveda abierta una copia que llegaba **no se veía nunca**: ni al cambiar de
  // sección —las secciones se esconden, no se desmontan— ni al sincronizar. Lo
  // encontró el cliente en la primera prueba de compartir de verdad, con la
  // pregunta más simple que hay: «¿dónde está el buzón?».
  //
  // Se cuelga de la sincronización y **no de un reloj propio**: ya corre cada
  // cinco minutos, al volver el foco y después de cada guardado, así que no hace
  // falta inventar otra cadencia. Y se pide **al terminar la pasada**, no al
  // empezarla, que es cuando el servidor ya tiene lo que haya llegado.
  //
  // Esto **no cuenta como actividad**, y es la razón de que se pueda hacer:
  // `Buzon` no llama a `Actividad()`, así que una bóveda abierta encima de la mesa
  // se sigue cerrando sola aunque el buzón se mire cada cinco minutos.
  //
  // Y **solo cuando la pasada sale bien**, no cada vez que el estado cambia. La
  // primera versión preguntaba con cualquier estado que no fuera «sincronizando»,
  // y eso incluye «hay que entrar» —que llega **con la bóveda ya cerrada**, porque
  // la cuenta ha olvidado este equipo—: entonces el puente contesta 400 y la
  // consola se llena de errores que no son errores. Lo cazó la prueba de las dos
  // ventanas. Con el resto de estados tampoco se gana nada: sin conexión ni sesión
  // no hay buzón que mirar.
  useEffect(
    () =>
      alCambiarLaSincro((e) => {
        if (e.estado === "al-dia") void mirarElBuzon();
      }),
    [mirarElBuzon],
  );

  // **Y cuando el navegador guarda o actualiza una cuenta, la lista se pide otra vez.**
  // Lo escribe otro —la extensión, por el canal—, y sin este aviso la lista seguía
  // enseñando lo de antes hasta que se tocara el buscador.
  useEffect(() => alCambiarLaBoveda(() => void buscar(q)), [buscar, q]);

  // **Y cuando cambia la bóveda, que no es lo mismo que cuando alguien escribe en ella.**
  //
  // Esto faltaba, y es lo que el cliente vio a los diez minutos de publicar la ADR 0055:
  // un agente conmutaba a la bóveda de un proyecto, **escribía** —eso sí avisa, y la
  // lista se volvía a pedir estando dentro, con lo suyo— y al volver a la personal **ese
  // aviso la lista no lo escuchaba**. Se quedaba enseñando las entradas del proyecto para
  // siempre: dos filas que al pulsarlas decían «Esa entrada ya no está en la bóveda»,
  // con el contador diciendo «80 entradas en total» porque ése sí se había refrescado.
  //
  // Hasta entonces no hacía falta porque **conmutar rehace esta sección** (`selloBoveda`),
  // y eso solo pasa cuando conmuta una persona con el ratón.
  useEffect(
    () =>
      alCambiarElEstadoDeLaBoveda((abierta) => {
        if (abierta) void buscar(q);
      }),
    [buscar, q],
  );

  // **Las repetidas, la misma cuenta que otra**, se cuentan cada vez que cambia la
  // lista. Salieron de juntar dos bóvedas importadas del mismo gestor al entrar
  // en una cuenta (2.24.2): cada cuenta dos veces, en todos los equipos.
  const [repetidas, setRepetidas] = useState(0);
  useEffect(() => {
    if (cerrada.current) return;
    esfinge.repetidasEnBoveda().then(setRepetidas).catch(() => setRepetidas(0));
  }, [lista]);

  async function quitarRepetidas() {
    setError("");
    try {
      const n = await esfinge.quitarRepetidasDeBoveda();
      setDicho(
        `${n === 1 ? "Una cuenta repetida está" : `${n} cuentas repetidas están`} en la papelera. Se borran solas en 30 días.`,
      );
      await buscar(q);
      alCambiar();
    } catch (e) {
      setError(mensaje(e));
    }
  }

  // La búsqueda cruza el puente, así que se espera a que se deje de teclear. No
  // es por coste: es que cada pulsación devolvería una lista y las respuestas
  // pueden llegar desordenadas.
  useEffect(() => {
    const t = setTimeout(() => buscar(q), 120);
    return () => clearTimeout(t);
  }, [q, buscar]);

  // El filtro y el orden se aplican aquí y no en Go: la lista ya ha cruzado el
  // puente entera —viene sin secretos— y volver a pedirla por cada pestaña sería
  // un viaje para nada. Y el orden es cosa de quien mira, no del almacén: la
  // bóveda guarda las entradas como entraron y no tiene por qué opinar.
  const visibles = ordenar(
    tipo === "todo" ? lista : lista.filter((e) => e.tipo === tipo),
    orden,
  );

  async function ver(id: string) {
    setError("");
    setDicho("");
    try {
      setMirando(await esfinge.verDeBoveda(id));
    } catch (e) {
      setError(mensaje(e));
    }
  }

  async function cerrar() {
    cerrada.current = true;
    await esfinge.cerrarBoveda();
    alCambiar();
  }

  // **La ficha tiene adónde volver sólo cuando es lo que se ve.** Llevar, compartir,
  // el buzón, el editor y la papelera sustituyen a la pantalla y traen su propia
  // salida; con la ficha debajo, el botón de la barra de título cerraría una entrada
  // que no está a la vista. Si se enseña o no lo decide la hoja de cada sistema.
  const fichaALaVista =
    mirando !== null && !llevando && !compartiendo && !enElBuzon && !editando && !enLaPapelera;
  usaOfrecerAtras("boveda", fichaALaVista ? () => setMirando(null) : null);

  if (llevando) {
    return (
      <LlevarEntrada
        id={llevando.id}
        titulo={llevando.titulo || "Sin título"}
        alVolver={() => setLlevando(null)}
        alHecho={async (d) => {
          setLlevando(null);
          setMirando(null);
          setDicho(d);
          await buscar(q);
          alCambiar();
        }}
      />
    );
  }

  if (compartiendo) {
    return (
      <Compartir
        entrada={compartiendo}
        alVolver={() => setCompartiendo(null)}
        alHecho={(d) => {
          setCompartiendo(null);
          setDicho(d);
          // Por si se ha mandado a la propia cuenta: el buzón se mira otra vez sin
          // esperar a volver a entrar.
          void mirarElBuzon();
        }}
      />
    );
  }

  if (enElBuzon) {
    return (
      <Buzon
        envios={buzon}
        alVolver={() => setEnElBuzon(false)}
        alCambiar={async (d) => {
          setDicho(d);
          await mirarElBuzon();
          await buscar(q);
          alCambiar();
        }}
      />
    );
  }

  if (editando) {
    return (
      <Editor
        entrada={editando}
        alGuardar={async (e) => {
          await esfinge.guardarEnBoveda(e);
          setEditando(null);
          setMirando(null);
          await buscar(q);
          alCambiar();
        }}
        alDejarlo={() => setEditando(null)}
      />
    );
  }

  // **Las filas se arman una vez y se pintan en dos sitios**: la lista de siempre y
  // la columna estrecha que acompaña a una entrada abierta (ADR 0078). Escritas dos
  // veces se desalinearían solas, que es la regla de la casa que ya ha costado ocho
  // veces; y el `aria-current` es lo único que dice cuál se está mirando cuando las
  // dos cosas se ven a la vez.
  // **El campo de buscar se arma una vez y se pinta en dos sitios**: en la barra de
  // la lista ancha y, con una entrada abierta, encima de la columna estrecha
  // (ADR 0078). Escrito dos veces se desalinearía solo, que es la lección de la casa;
  // y lleva el mismo `id` porque **las dos ramas nunca están a la vez**: o se ve la
  // lista ancha o se ve la ficha.
  const buscador = (
    <input
      id="boveda-buscar"
      type="text"
      value={q}
      placeholder="Buscar"
      aria-label="Buscar en la bóveda"
      onChange={(e) => setQ(e.target.value)}
    />
  );

  const filas = visibles.map((e) => (
    <li key={e.id}>
      <button
        onClick={() => ver(e.id)}
        aria-current={mirando?.id === e.id ? "true" : undefined}
      >
        <Monograma
          sitio={e.sitios?.[0]}
          titulo={e.titulo || "Sin título"}
          icono={iconoDe(e, iconos)}
        />
        <span className="nombre">{e.titulo || "Sin título"}</span>
        <span className="nota">{deQuien(e)}</span>
        {/* La clase solo en «Todo»: dentro de «Tarjetas» todas son
            tarjetas y repetirlo no dice nada. Decorativo, que el nombre
            de la fila ya está en su sitio. */}
        {tipo === "todo" && (
          <span className="clase" title={NOMBRE_TIPO[e.tipo]}>
            <Icono nombre={e.tipo} />
          </span>
        )}
      </button>
    </li>
  ));

  // **Y la ficha no sustituye a la pantalla, sólo a la lista** (2026-12-11).
  //
  // La primera versión devolvía aquí mismo, así que con una entrada abierta
  // desaparecían **la barra entera y todo lo de debajo**: «Nueva», las ocho pestañas
  // de clase, el orden, «Cerrar la bóveda», traer de otro gestor y exportar. Y como
  // en macOS «← Volver» va escondido, **no quedaba ninguna salida**: tampoco pulsando
  // la bóveda en la barra lateral. Medido con una sonda, no leído: con la ficha
  // abierta los únicos botones vivos eran los suyos.
  //
  // Lo cazó recorrer el camino a mano —«¿y desde aquí cómo creo otra?»—, que es lo
  // que en esta casa ha encontrado tres métodos del puente que no llamaba nadie. **No
  // lo vio ninguna de las 316 pruebas**, ni la maqueta de la galería: una maqueta
  // enseña una pantalla y lo que faltaba era una salida.
  const laFicha = mirando ? (
      /* **La lista no se va al abrir una entrada** (ADR 0078): se queda a la
         izquierda, estrecha, con la abierta marcada. Lo eligió el cliente sobre
         capturas, y es lo que hacen Contraseñas, Mail y Contactos de macOS.

         **El marcado es el mismo en los cuatro sistemas** y la columna la enciende
         cada hoja: la de macOS y, desde el 2026-12-21, la de Windows a partir de 960
         de ventana (ADR 0088). En GNOME y en KDE esto sigue siendo una pantalla que
         sustituye a la otra hasta que les toque su fase. Por eso «← Volver» **sigue
         en el marcado**: es la única salida donde no hay columna — salvo en Windows,
         que con la ventana estrecha la lleva a la barra de título (`atras.ts`). */
      <div className="con-ficha" ref={conLaFicha}>
        <div className="columna-lista" aria-label="Entradas">
          <ul className="lista-boveda">{filas}</ul>
        </div>
        {/* **La `key` es lo que impide que lo armado en una entrada pase a la
            siguiente.** Con la lista al lado se cambia de una a otra sin desmontar la
            ficha, y sin esto «Sí, a la papelera» y la contraseña destapada se quedaban
            puestos sobre otra cuenta. Salió así en la 2.88.0. */}
        <Detalle
        key={mirando.id}
        entrada={mirando}
        alVolver={() => setMirando(null)}
        alEditar={() => setEditando(mirando)}
        alLlevar={() => setLlevando(mirando)}
        alCompartir={
          cuenta?.modo === "cuenta"
            ? () => {
                setCompartiendo(mirando);
                setMirando(null);
              }
            : undefined
        }
        alBorrar={async () => {
          const era = mirando.titulo || "Sin título";
          await esfinge.borrarDeBoveda(mirando.id);
          setMirando(null);
          setDicho(`«${era}» está en la papelera. Se borra sola en 30 días.`);
            await buscar(q);
            alCambiar();
          }}
        />
      </div>
  ) : null;


  if (enLaPapelera) {
    return (
      <Papelera
        alVolver={() => setEnLaPapelera(false)}
        alCambiar={async () => {
          await buscar(q);
          alCambiar();
        }}
      />
    );
  }

  return (
    <div className="panel">
      {/* Arriba del todo y antes de la barra: es lo primero que se ve al abrir la
          bóveda, y solo la primera vez. */}
      <SugerirDesbloqueo activarYa={activarDesbloqueo} />
      <div className="boveda-barra">
        {buscador}
        {/* **El orden vive aquí y no con las pestañas** (2026-11-20). Estaba a la
            derecha de las clases, y ahí los dos controles no caben: la barra de
            pestañas mide entre 344 y 434 px según el rótulo de la clase activa, de
            los 560 que hay, así que con cuatro de las ocho clases el desplegable
            **caía a una segunda fila** y con las otras cuatro no. Medido, no
            razonado, y es lo que el cliente vio como «salto de líneas».
            Aquí no compite con nadie: el campo de buscar es elástico y cede. Y de
            paso quedan juntas las tres cosas que dicen qué se ve —buscar, ordenar
            y filtrar— en vez de repartidas en dos filas. */}
        <label htmlFor="boveda-orden" className="solo-se-oye">
          Ordenar por
        </label>
        <select
          id="boveda-orden"
          className="discreto"
          value={orden}
          onChange={(e) => setOrden(e.target.value as Orden)}
        >
          <option value="nombre">Por nombre</option>
          <option value="cambiada">Cambiada la última</option>
          <option value="carpeta">Por carpeta</option>
        </select>
        {/* Lo nuevo se crea de la clase que se esté mirando: estando en Tarjetas,
            «Nueva» es una tarjeta. */}
        <button onClick={() => setEditando(entradaNueva(tipo))}>Nueva</button>
        {/* Solo cuando hay algo dentro. Una papelera vacía en la barra es un
            botón que no lleva a ninguna parte, y en cuanto se borra algo aparece
            —que es justo cuando hace falta—. */}
        {estado.enLaPapelera > 0 && (
          <button
            onClick={() => {
              setDicho("");
              setEnLaPapelera(true);
            }}
          >
            Papelera ({estado.enLaPapelera})
          </button>
        )}
        {/* Como la papelera: solo cuando hay algo. Un buzón vacío en la barra
            es un botón que no lleva a ninguna parte. */}
        {buzon.length > 0 && (
          <button
            onClick={() => {
              setDicho("");
              setEnElBuzon(true);
            }}
          >
            Te han mandado ({buzon.length})
          </button>
        )}
        {/* **Dentro de un proyecto este botón no es «salir»**, y el rótulo tiene que
            decirlo: cierra el proyecto **y** tu bóveda personal, y entonces hay que
            teclear la maestra otra vez. Para volver a la tuya está «Salir del
            proyecto», que la deja abierta. Las dos hacían lo mismo hasta el
            2026-10-05 y lo preguntó el cliente: con dos nombres distintos y un solo
            efecto, el que sobraba era éste. */}
        <button
          onClick={cerrar}
          title={estado.proyecto !== "" ? "Cierra el proyecto y tu bóveda: habrá que teclear la maestra" : undefined}
        >
          {estado.proyecto !== "" ? "Cerrar todo" : "Cerrar la bóveda"}
        </button>
      </div>

      {/* Cómo va la sincronización, si este equipo está en una cuenta. */}
      <LineaSincro alVolverAEntrar={alVolverAEntrar} />

      {repetidas > 0 && (
        <div className="grupo">
          <p className="aviso">
            {repetidas === 1
              ? "Hay una cuenta repetida: mismo título, usuario y contraseña que otra."
              : `Hay ${repetidas} cuentas repetidas: mismo título, usuario y contraseña que otra.`}{" "}
            Se queda una de cada y el resto va a la papelera, de donde se pueden recuperar.
          </p>
          <div className="botones">
            <button onClick={quitarRepetidas}>Quitar las repetidas</button>
          </div>
        </div>
      )}

      {/* **Las siete clases, separadas.** Con sesenta y cinco entradas dentro un
          listado único deja de navegarse, y las tarjetas y los documentos no se
          buscan escribiendo: se buscan mirando, porque son cuatro y se sabe cuáles
          son. Las pestañas están siempre, incluso vacías: que la de tarjetas
          exista es lo que dice que se pueden guardar tarjetas. */}
      <div className="boveda-barra">
        <Segmentado<Filtro>
          conIconos
          compacto
          valor={tipo}
          alCambiar={setTipo}
          opciones={[
            { valor: "todo", etiqueta: "Todo", icono: "todo" },
            { valor: "credencial", etiqueta: "Credenciales", icono: "credencial" },
            { valor: "nota", etiqueta: "Notas", icono: "nota" },
            { valor: "tarjeta", etiqueta: "Tarjetas", icono: "tarjeta" },
            { valor: "identidad", etiqueta: "Identidades", icono: "identidad" },
            { valor: "personal", etiqueta: "Datos personales", icono: "personal" },
            { valor: "llave", etiqueta: "Llaves de acceso", icono: "llave" },
            { valor: "wifi", etiqueta: "Wi-Fi", icono: "wifi" },
          ]}
        />
      </div>

      {error && <p className="error">{error}</p>}
      {dicho && <p className="exito">{dicho}</p>}

      {/* **La ficha ocupa el sitio de la lista y no el de la pantalla**: así siguen
          a la vista la barra de arriba —buscar, ordenar, «Nueva», las clases,
          «Cerrar la bóveda»— y todo lo de abajo. Y va **antes** que el caso vacío,
          porque buscar algo que no está no puede llevarse por delante la entrada que
          se está mirando: dejaría la pantalla sin ella y sin forma de recuperarla. */}
      {laFicha ??
        (visibles.length === 0 ? (
          /* **Con la bóveda vacía sale el módulo de traer entero, y sólo entonces**
             (ADR 0079, decidido el 2026-12-11 mirando esta pantalla). El bloque se
             fue a Ajustes y con él se fueron las dos frases que decían «o importa lo
             que ya tengas»: quedaba una bóveda recién creada que manda a añadir a
             mano **sin mencionar que se pueda traer un gestor entero**, que es justo
             lo que hace quien llega el primer día.

             **Y es el módulo completo y no un enlace a Ajustes**, que fue la primera
             versión: quien acaba de crear su bóveda no tiene nada que hacer en esta
             pantalla, así que mandarle a otra para lo único que puede hacer era
             ponerle un paso por delante. Con una entrada dentro desaparece, que es lo
             que lo separa de la nota permanente que el cliente descartó.

             Es **el mismo componente** que el de Ajustes, no una copia: si se
             duplicara, el día que cambie una de las dos la otra se queda como estaba. */
          !q && lista.length === 0 ? (
            <>
              <p className="nota">
                La bóveda está vacía. Añádele algo con «Nueva» o trae lo que ya tengas.
              </p>
              <Traer />
            </>
          ) : (
            <p className="nota">{nadaQueEnsenar(q, tipo)}</p>
          )
        ) : (
          <ul className="lista-boveda">{filas}</ul>
        ))}

      <p className="nota">
        {tipo !== "todo" && `${cuantasDe(visibles.length, tipo)} · `}
        {estado.cuantas === 1 ? "Una entrada" : `${estado.cuantas} entradas`} en total
        {estado.minutosParaBloquear > 0 &&
          ` · se cierra sola tras ${estado.minutosParaBloquear} minutos sin tocar nada`}
      </p>

      {/* **Aquí estuvo «Traer de otro gestor» hasta el 2026-12-11** (ADR 0079), y
          lo que queda es esta ausencia: se fue entero a Ajustes → Bóveda, **sin
          dejar nota**. Se decidió sobre la galería de la ronda 6, y la segunda
          mitad la dijo el cliente: una nota diciendo dónde está sería una pieza
          más que leer en la pantalla donde se vive, para algo que se hace el
          primer día. **Y el 2026-12-16 se fue detrás la contraseña maestra**, con
          la clave de recuperación y borrar la bóveda: era un enlace suelto y
          desalineado al pie. */}
    </div>
  );
}

const NOMBRE_TIPO: Record<TipoEntrada, string> = {
  credencial: "Credencial",
  nota: "Nota",
  tarjeta: "Tarjeta",
  identidad: "Identidad",
  personal: "Dato personal",
  llave: "Llave de acceso",
  wifi: "Wi-Fi",
};

/**
 * Las clases que se pueden crear a mano, que **no son todas**.
 *
 * Una llave de acceso no se inventa: la emite el sitio y la guarda Esfinge cuando
 * el navegador se la pide. Una llave escrita a mano no abre nada, así que
 * ofrecerla en «Nueva» sería ofrecer una entrada que no puede funcionar.
 */
const CLASES_A_MANO = (Object.keys(NOMBRE_TIPO) as TipoEntrada[]).filter((t) => t !== "llave");

/**
 * iconoDe busca el icono que le toca a una entrada.
 *
 * Por anfitrión y no por entrada: dos cuentas del mismo sitio comparten icono, y
 * guardarlo dos veces sería guardar dos veces lo mismo.
 */
function iconoDe(e: EntradaBoveda, iconos: Record<string, string>): string | undefined {
  for (const sitio of e.sitios ?? []) {
    const icono = iconos[dominioDe(sitio)] ?? iconos[anfitrionCrudo(sitio)];
    if (icono) return icono;
  }
  return undefined;
}

/** El anfitrión tal cual, con «www.» incluido: Go lo guarda así. */
function anfitrionCrudo(sitio: string): string {
  try {
    const limpio = sitio.trim().toLowerCase();
    return new URL(limpio.includes("://") ? limpio : `https://${limpio}`).hostname;
  } catch {
    return "";
  }
}

/** Lo que va debajo del título en la lista: de quién es esta entrada. */
function deQuien(e: EntradaBoveda): string {
  // **Una llave de acceso lleva cuándo se creó**, y no es un adorno: de un mismo
  // sitio puede haber varias con el mismo título y la misma cuenta, así que sin la
  // hora la lista enseña cuatro filas idénticas. Las demás clases no lo necesitan:
  // ahí el usuario o el sitio ya distinguen.
  if (e.tipo === "llave") {
    const cuando = fechaYHora(e.creada);
    const quien = e.nombreVisible || e.usuario || "";
    return cuando ? (quien ? `${quien} · ${cuando}` : cuando) : quien;
  }
  return e.usuario || e.sitios?.[0] || e.titular || e.nombreCompleto || "";
}

/** Lo que se puede estar mirando: una clase concreta o todas. */
type Filtro = TipoEntrada | "todo";

/** Y en qué orden. */
type Orden = "nombre" | "cambiada" | "carpeta";

/**
 * ordenar deja la lista como se pide, **sin tocar la original**.
 *
 * Por nombre con `localeCompare`, que es lo único que pone la «ñ» entre la n y la
 * o y trata «Ángel» como empieza por A. Comparar cadenas a pelo deja el
 * castellano ordenado como no lo ordena nadie.
 */
function ordenar(lista: EntradaBoveda[], orden: Orden): EntradaBoveda[] {
  const porNombre = (a: EntradaBoveda, b: EntradaBoveda) =>
    a.titulo.localeCompare(b.titulo, undefined, { sensitivity: "base", numeric: true });

  const copia = [...lista];
  switch (orden) {
    case "cambiada":
      // Lo más reciente arriba, y **con desempate por nombre**, que no es un
      // adorno: la fecha se guarda con precisión de segundo, así que una
      // importación de sesenta y cinco entradas las deja a todas con la misma. Sin
      // desempate, esta vista sale en el orden en que entraron —o sea, aleatorio—
      // justo en el caso en que más entradas hay.
      return copia.sort(
        (a, b) => (b.cambiada ?? "").localeCompare(a.cambiada ?? "") || porNombre(a, b),
      );
    case "carpeta":
      // Y dentro de cada carpeta, por nombre: una carpeta desordenada por dentro
      // no es mejor que una lista desordenada.
      return copia.sort(
        (a, b) =>
          (a.carpeta ?? "").localeCompare(b.carpeta ?? "", undefined, { sensitivity: "base" }) ||
          porNombre(a, b),
      );
    default:
      return copia.sort(porNombre);
  }
}

function entradaNueva(tipo: Filtro): EntradaBoveda {
  const e: EntradaBoveda = {
    id: "",
    tipo: tipo === "todo" ? "credencial" : tipo,
    titulo: "",
    creada: "",
    cambiada: "",
  };
  // **Una red nace con su seguridad puesta**, y no es un adorno: el desplegable enseña
  // «WPA» desde el primer momento, así que sin esto quien no lo toque guarda una red con
  // el campo vacío y la ficha no dice de qué tipo es. Se vio mirando la captura, no en
  // una prueba. El código QR sale bien igual —lo normaliza Go al dibujarlo—, pero lo que
  // se enseña y lo que se guarda tienen que decir lo mismo.
  if (e.tipo === "wifi") e.seguridad = "wpa";
  return e;
}

/**
 * La dirección compuesta, para leerla y para copiarla.
 *
 * **Es el mismo cálculo que `Entrada.Direccion()` en Go, escrito dos veces**, y eso
 * pide explicación en un proyecto que vigila que la bóveda diga lo mismo en los dos
 * lados. La diferencia es qué se pierde si se separan: los formatos canónicos
 * tienen que dar **los mismos bytes** o las dos bóvedas se pasan la misma entrada
 * sin fin, y por eso los vigilan pruebas cruzadas; esto es una frase para leer, y
 * si algún día se escribe de otra forma, lo que pasa es que se lee de otra forma.
 * Mandarlo por el puente sería un campo más en el formato que no guarda nada.
 *
 * Lo que sí importa y por eso está aquí y no en línea: **el orden es el del sobre**,
 * no el de los campos ni el que usan los gestores.
 */
function direccionDe(e: EntradaBoveda): string {
  const con = (sep: string, ...partes: (string | undefined)[]) =>
    partes.map((p) => (p ?? "").trim()).filter(Boolean).join(sep);

  let municipio = con(" ", e.codigoPostal, e.ciudad);
  // La provincia solo cuando añade algo: en media España se llama igual que la
  // capital y «Madrid (Madrid)» no informa de nada.
  const provincia = (e.provincia ?? "").trim();
  if (provincia && provincia.toLowerCase() !== (e.ciudad ?? "").trim().toLowerCase()) {
    municipio = con(" ", municipio, `(${provincia})`);
  }
  return con("\n", e.destinatario, con(", ", e.calle, e.edificio), con(", ", e.piso, e.puerta), municipio, e.pais);
}

/** El plural de cada clase, que es como se llaman cuando son varias. */
/** Cómo se lee en la ficha lo que se guarda en `seguridad`. */
const NOMBRE_SEGURIDAD: Record<string, string> = {
  wpa: "WPA / WPA2 / WPA3",
  wep: "WEP (antigua)",
  abierta: "Abierta, sin contraseña",
};

/**
 * El código QR de una red, dibujado en SVG desde la matriz que da Go (ADR 0049).
 *
 * **En SVG y no en imagen** por dos razones: se ve nítido a cualquier tamaño, que es lo
 * que decide si una cámara lo lee de lejos, y no hace falta codificar un PNG ni meterlo
 * en un `data:` que acabaría en la memoria del webview como una cadena con la contraseña
 * dentro.
 *
 * El margen blanco —cuatro módulos, la «zona tranquila»— lo pone este dibujo: no es parte
 * del código y sin él muchos lectores no lo encuentran.
 *
 * **Y los colores van a mano, negro sobre blanco, no con la paleta.** Es la única cosa de
 * toda la interfaz que se salta los tokens, y a propósito: un código con poco contraste
 * no lo lee ninguna cámara, y en tema oscuro los colores del tema lo dejarían gris sobre
 * gris. No se mide en `contraste_test.go` porque no es texto que alguien vaya a leer.
 */
function CodigoDeRed({ id }: { id: string }) {
  const [codigo, setCodigo] = useState<{ lado: number; filas: string[] } | null>(null);
  const [error, setError] = useState("");
  useEffect(() => {
    let vivo = true;
    esfinge
      .codigoDeWifi(id)
      .then((c) => vivo && setCodigo(c))
      .catch((e) => vivo && setError(String(e)));
    return () => {
      vivo = false;
    };
  }, [id]);

  if (error) return <p className="nota">No se ha podido dibujar el código: {error}</p>;
  if (!codigo) return null;

  const margen = 4;
  const lado = codigo.lado + margen * 2;
  // Un `<rect>` por módulo oscuro. Con un código de red son unos cuatrocientos, que el
  // navegador dibuja sin despeinarse y se lee mucho mejor que un `<path>` gigante.
  const modulos = [];
  for (let y = 0; y < codigo.lado; y++) {
    for (let x = 0; x < codigo.lado; x++) {
      if (codigo.filas[y][x] === "1") {
        modulos.push(<rect key={`${x}-${y}`} x={x + margen} y={y + margen} width={1} height={1} />);
      }
    }
  }

  return (
    <div className="grupo">
      <label>Código para conectarse</label>
      <div className="codigo-wifi">
        <svg viewBox={`0 0 ${lado} ${lado}`} role="img" aria-label="Código QR de la red">
          <rect x={0} y={0} width={lado} height={lado} fill="#ffffff" />
          <g fill="#000000" shapeRendering="crispEdges">
            {modulos}
          </g>
        </svg>
      </div>
      {/* **Esto se dice aquí y no solo en la documentación** (ADR 0049): es la primera
          vez que Esfinge enseña un secreto sin que nadie lo pida, y quien lo ve tiene
          que saber qué está mirando. */}
      <p className="nota">
        <strong>Este dibujo es la contraseña.</strong> Apunta con la cámara y se conecta solo;
        quien lo fotografíe, también.
      </p>
    </div>
  );
}

const PLURAL: Record<TipoEntrada, [string, string]> = {
  credencial: ["credencial", "credenciales"],
  nota: ["nota", "notas"],
  tarjeta: ["tarjeta", "tarjetas"],
  identidad: ["identidad", "identidades"],
  personal: ["dato personal", "datos personales"],
  llave: ["llave de acceso", "llaves de acceso"],
  wifi: ["red wifi", "redes wifi"],
};

function cuantasDe(cuantas: number, tipo: Filtro): string {
  if (tipo === "todo") return `${cuantas}`;
  const [una, varias] = PLURAL[tipo];
  return cuantas === 1 ? `Una ${una}` : `${cuantas} ${varias}`;
}

/**
 * nadaQueEnsenar dice **por qué** no hay nada, que no es lo mismo en cada caso:
 * la búsqueda no encaja con nada, o no hay ninguna de esa clase. Un «no hay nada»
 * a secas deja pensando si se ha roto algo.
 *
 * **La bóveda vacía del todo no está aquí** desde la ADR 0079: ésa se ofrece a
 * traer de otro gestor, con un botón, y por eso vive en el marcado.
 */
function nadaQueEnsenar(q: string, tipo: Filtro): string {
  if (q) return "Nada encaja con esa búsqueda.";
  // **La bóveda vacía ya no se contesta aquí** (ADR 0079): lleva un botón para
  // traer de otro gestor, así que es marcado y no una frase, y vive en el sitio
  // donde se pinta. Aquí quedaría un caso que no puede ocurrir —sin búsqueda y con
  // cero entradas no se llega a esta función—, y una rama que nadie puede alcanzar
  // es una rama que nadie prueba. Por eso esta función ya no recibe el total: un
  // parámetro que nadie mira es la siguiente condición escrita al revés.
  if (tipo === "todo") return "No hay nada que enseñar.";
  // **Y éste tampoco nombra ya importar.** Decía «Añádela con «Nueva» o impórtala»
  // de cuando el bloque de traer estaba justo debajo; desde que se fue a Ajustes,
  // eso es mandar a hacer algo sin decir por dónde. Y aquí no se ofrece, porque
  // esto sale **filtrando** una bóveda que tiene cosas dentro: traer un gestor
  // entero no es lo que se está buscando.
  return `Todavía no hay ninguna ${PLURAL[tipo][0]}. Añádela con «Nueva».`;
}

// -------------------------------------------------------------------- papelera

/**
 * La papelera: lo borrado que todavía se puede recuperar.
 *
 * **Es una lista de filas con acciones, no de filas que se pulsan**, y por eso
 * no reutiliza `.lista-boveda`: allí la regla convierte cualquier botón de
 * dentro en una fila entera, que es lo que se quiere en la lista de verdad y lo
 * contrario de lo que hace falta aquí.
 *
 * La lista llega **sin secretos**, como cualquier otra: estar borrada no hace a
 * una entrada menos secreta, y quien quiera ver lo que había la restaura antes.
 */
function Papelera({
  alVolver,
  alCambiar,
}: {
  alVolver: () => void;
  alCambiar: () => Promise<void>;
}) {
  const [lista, setLista] = useState<EntradaBoveda[]>([]);
  const [seguro, setSeguro] = useState(false);
  const [error, setError] = useState("");

  const traer = useCallback(async () => {
    try {
      setLista(await esfinge.papeleraDeBoveda());
      setError("");
    } catch (e) {
      setError(mensaje(e));
    }
  }, []);

  useEffect(() => {
    traer();
  }, [traer]);

  // Las tres acciones hacen lo mismo alrededor: tocar la bóveda, volver a pedir
  // la papelera y avisar a la lista de fuera, que ha cambiado de tamaño.
  async function hacer(que: () => Promise<unknown>) {
    setError("");
    try {
      await que();
      await traer();
      await alCambiar();
    } catch (e) {
      setError(mensaje(e));
    }
  }

  return (
    <div className="panel">
      <div className="boveda-barra">
        <button onClick={alVolver}>← Volver</button>
        <span className="crece" />
        {lista.length > 0 && (
          <button
            className={seguro ? "principal" : undefined}
            onClick={() =>
              seguro
                ? hacer(esfinge.vaciarPapeleraDeBoveda).then(() => setSeguro(false))
                : setSeguro(true)
            }
          >
            {seguro ? `Sí, vaciar las ${lista.length}` : "Vaciar la papelera"}
          </button>
        )}
      </div>

      <h2>Papelera</h2>

      {error && <p className="error">{error}</p>}

      {lista.length === 0 ? (
        <p className="nota">La papelera está vacía.</p>
      ) : (
        <>
          <ul className="lista-papelera">
            {lista.map((e) => (
              <li key={e.id}>
                <span className="clase" title={NOMBRE_TIPO[e.tipo]}>
                  <Icono nombre={e.tipo} />
                </span>
                <span className="nombre">{e.titulo || "Sin título"}</span>
                <span className="nota">{borradaHace(e.borradaEn)}</span>
                <span className="acciones">
                  <button
                    className="discreto"
                    onClick={() => hacer(() => esfinge.restaurarDeBoveda(e.id))}
                  >
                    Restaurar
                  </button>
                  <button
                    className="discreto"
                    onClick={() => hacer(() => esfinge.borrarDelTodoDeBoveda(e.id))}
                  >
                    Borrar del todo
                  </button>
                </span>
              </li>
            ))}
          </ul>

          {/* Se dice el plazo, y se dice que lo de aquí dentro **sigue siendo
              secreto**: es lo que se compra a cambio de poder recuperarlo. */}
          <p className="nota">
            Se guarda entero, con su contraseña, y se va solo a los 30 días.
          </p>
        </>
      )}
    </div>
  );
}

/**
 * borradaHace lo cuenta en días, que es como se piensa en un plazo de treinta.
 *
 * En horas no: «borrada hace 27 horas» obliga a dividir para saber si queda
 * mucho, y lo que se está preguntando es cuánto falta para que desaparezca.
 */
function borradaHace(iso?: string): string {
  if (!iso) return "";
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return "";
  const dias = Math.floor((Date.now() - d.getTime()) / 86_400_000);
  if (dias <= 0) return "Borrada hoy";
  if (dias === 1) return "Borrada ayer";
  return `Borrada hace ${dias} días`;
}

// --------------------------------------------------------------------- detalle

function Detalle({
  entrada,
  alVolver,
  alEditar,
  alBorrar,
  alCompartir,
  alLlevar,
}: {
  entrada: EntradaBoveda;
  alVolver: () => void;
  alEditar: () => void;
  alBorrar: () => void;
  /** Solo con cuenta: sin ella no hay a quién mandar nada. */
  alCompartir?: () => void;
  /** Llevarla a otra bóveda (ADR 0050). Sin proyectos no hay adónde. */
  alLlevar?: () => void;
}) {
  // Borrar pide una segunda pulsación en vez de un diálogo. El diálogo del
  // sistema pararía la ventana entera para una pregunta que se contesta aquí.
  const [seguro, setSeguro] = useState(false);
  const [verHistorial, setVerHistorial] = useState(false);

  return (
    <div className="panel">
      <div className="boveda-barra">
        {/* **Se queda en el marcado aunque macOS lo esconda** (ADR 0078): con la lista
            al lado no hace falta, pero en los otros tres sistemas la ficha sigue
            sustituyendo a la lista y entonces ésta es la única salida. Lo decide la
            hoja de cada sistema, no un condicional aquí. */}
        <button className="volver" onClick={alVolver}>← Volver</button>
        <span className="crece" />
        {/* **«Llevar» va antes que «Compartir» y las dos antes que «Editar»**, de
            menos a más destructivo de izquierda a derecha.

            **Y «Borrar» deja de ser la cuarta de una fila de cuatro** (ADR 0078,
            2026-12-11): lleva `peligro`, que es el botón destructivo que las hojas de
            macOS, GNOME y KDE **ya tenían escrito y no usaba ningún botón** —se
            inventariaron contra la de Apolo y se quedaron sin estrenar—. En macOS
            además se va al otro extremo de la fila, y eso **lo hace su hoja con
            `order`**: moverlo en el marcado lo movería en los cuatro sistemas.
            Armado se queda como estaba: confirmar no es lo mismo que borrar. */}
        {alLlevar && <button onClick={alLlevar}>Llevar a otra bóveda</button>}
        {alCompartir && <button onClick={alCompartir}>Compartir</button>}
        <button onClick={alEditar}>Editar</button>
        {/* La segunda pulsación dice **adónde va**, y no es un adorno: es el
            único momento en que alguien que duda se entera de que esto se puede
            deshacer. «Sí, borrar» hacía pensar lo contrario. */}
        <button
          className={seguro ? "principal" : "peligro"}
          onClick={() => (seguro ? alBorrar() : setSeguro(true))}
        >
          {seguro ? "Sí, a la papelera" : "Borrar"}
        </button>
      </div>

      <h2>{entrada.titulo || "Sin título"}</h2>
      <p className="nota">
        {NOMBRE_TIPO[entrada.tipo]}
        {entrada.carpeta ? ` · ${entrada.carpeta}` : ""}
      </p>

      <div className="grupo">
        {/* **El nombre de la red va antes que la clave**, al revés que en una credencial:
            lo que identifica una red es su nombre, y mirando la ficha se leía «Contraseña»
            antes de saber de qué red. Se vio en una captura. */}
        {entrada.tipo === "wifi" && <Dato etiqueta="Nombre de la red" valor={entrada.ssid} />}
        {/* **En una llave, el usuario y los sitios no se repiten.** Al crearla se guardan
            también en los campos de siempre —para que la búsqueda y la lista funcionen
            como con una credencial— y enseñarlos aquí dejaba la ficha diciendo cuatro
            veces dos cosas: «Usuario» y «Cuenta» con el mismo nombre, «Sitios» y «Sitio»
            con la misma dirección. Se quedan los de la llave, que son los que el sitio
            emitió. */}
        {entrada.tipo !== "llave" && <Dato etiqueta="Usuario" valor={entrada.usuario} />}
        <Secreto etiqueta="Contraseña" valor={entrada.secreto} />
        {entrada.tipo !== "llave" && <Dato etiqueta="Sitios" valor={entrada.sitios?.join("\n")} />}
        {entrada.totp && <CodigoDeUnSoloUso id={entrada.id} />}

        <Dato etiqueta="Titular" valor={entrada.titular} />
        <Secreto etiqueta="Número de la tarjeta" valor={entrada.numero} />
        <Dato etiqueta="Caduca" valor={entrada.caduca} />
        <Secreto etiqueta="Código de verificación" valor={entrada.verificacion} />

        <Dato etiqueta="Nombre completo" valor={entrada.nombreCompleto} />
        <Dato etiqueta="Documento" valor={entrada.documento} />
        <Secreto etiqueta="Número del documento" valor={entrada.numeroDocumento} />

        {/* El dato personal (ADR 0047). **El ojo y lo que cruza el puente contestan
            preguntas distintas**, y por eso no coinciden: de la lista se vacían los
            cuatro, porque una lista no los necesita; con ojo van solo la dirección
            y la fecha de nacimiento, que son las dos que no se quieren en pantalla
            con alguien al lado. Un correo y un teléfono tapados serían un ojo para
            ver el propio número. */}
        {/* La llave de acceso (ADR 0048). **No lleva ningún «Ver» ni «Copiar»**, y
            no es un olvido: de una llave no hay nada que leer ni que teclear en
            ningún sitio. La clave privada no sale de la bóveda ni siquiera hacia
            esta pantalla —`SinSecretos` la vacía—, así que aquí no hay nada que
            enseñar aunque se quisiera. */}
        <Dato etiqueta="Sitio" valor={entrada.rpId} />
        <Dato etiqueta="Cuenta" valor={entrada.nombreVisible} />
        {entrada.tipo === "llave" && (
          <>
            {/* **Cuándo se creó, con la hora**, y va aquí y no solo en el editor:
                de un mismo sitio puede haber varias con el mismo título y la misma
                cuenta, y entonces esto es lo único que dice cuál es cuál. Tener que
                abrir el editor para verlo sería esconder el único dato que
                distingue. */}
            <Dato etiqueta="Creada" valor={fechaYHora(entrada.creada)} />
            {/* **Las dos señales, y cada una dice lo suyo** (ADR 0048). «Usada» es que
                se ha firmado con ella: prueba que alguien la eligió. «Reconocida» es que
                el sitio la ha nombrado al pedirla, que es lo único que prueba que la
                tiene registrada. Van separadas porque mezclarlas haría pasar la débil por
                la fuerte, y **la fuerte casi nunca llega**: en el «entrar con llave de
                acceso» de GitHub el sitio no nombra ninguna, así que una llave que
                funciona puede estar sin reconocer. Eso lo vio el cliente con la 2.35.0 y
                es la razón de que haya dos. */}
            {entrada.usada && <Dato etiqueta="Usada" valor={fechaYHora(entrada.usada)} />}
            {entrada.confirmada && (
              <Dato etiqueta="Reconocida por el sitio" valor={fechaYHora(entrada.confirmada)} />
            )}
            {/* Y el aviso, solo cuando **ninguna de las dos** ha pasado: ahí sí es una
                llave de la que no se sabe nada. Dicho como un hecho y no como un juicio,
                porque una recién creada está así y es lo normal. */}
            {!entrada.usada && !entrada.confirmada && (
              <p className="nota">
                {/* **Dice lo que Esfinge sabe, no lo que supone.** La primera versión afirmaba
                    «todavía no has entrado con esta llave», y eso es falso para cualquier llave
                    usada antes de que esto se apuntara: el cliente la vio en una llave con la que
                    había entrado el día anterior, rematada con que quizá no servía para nada.
                    Asustar con una suposición es peor que no decir nada. */}
                <strong>Esfinge no ha apuntado ningún uso de esta llave.</strong> Puede que no hayas entrado aún.
              </p>
            )}
            <p className="nota">
              No se puede ver ni copiar: se usa firmando, y firma Esfinge.
            </p>
          </>
        )}

        <Dato etiqueta="Correo" valor={entrada.correo} />
        <Dato etiqueta="Teléfono" valor={entrada.telefono} />
        {/* **La dirección se guarda en nueve campos y se lee en uno.** Guardada por
            trozos porque es como la pide un formulario de compra y como la da un
            gestor; enseñada compuesta porque una dirección se lee y se copia
            entera, y nueve filas con su ojo y su «Copiar» sería un formulario en
            una ficha. Componerla es de una línea; partirla sería adivinar. */}
        <Secreto etiqueta="Dirección" valor={direccionDe(entrada)} />
        <Secreto etiqueta="Fecha de nacimiento" valor={entrada.nacimiento} />

        {/* La red wifi (ADR 0049). El nombre que emite va aparte del título porque no
            son lo mismo: el título es cómo la llamas tú y esto es lo que el móvil
            busca. La clave va con su ojo, **como cualquier otra contraseña**, aunque el
            código de abajo la lleve dentro: el código lo lee una cámara apuntada a
            propósito y el texto lo lee de un vistazo quien pase por detrás. */}
        {entrada.tipo === "wifi" && (
          <>
            <Dato etiqueta="Seguridad" valor={NOMBRE_SEGURIDAD[entrada.seguridad ?? ""] ?? entrada.seguridad} />
            {entrada.oculta && <Dato etiqueta="Red oculta" valor="Sí, no anuncia su nombre" />}
          </>
        )}

        <Dato etiqueta="Notas" valor={entrada.notas} />
        <Dato etiqueta="Etiquetas" valor={entrada.etiquetas?.join(", ")} />
      </div>

      {entrada.tipo === "wifi" && <CodigoDeRed id={entrada.id} />}

      {entrada.historial && entrada.historial.length > 0 && (
        <div className="grupo">
          <div className="fila">
            <label style={{ marginBottom: 0 }}>Contraseñas anteriores</label>
            <button className="discreto" onClick={() => setVerHistorial(!verHistorial)}>
              {verHistorial ? "Ocultar" : `Ver las ${entrada.historial.length}`}
            </button>
          </div>
          {/* Se dice en voz alta porque es una consecuencia de guardarlas, no un
              detalle: un secreto sustituido sigue dentro de la bóveda. */}
          <p className="nota">
            Siguen dentro de la bóveda hasta que se borre la entrada.
          </p>
          {verHistorial &&
            entrada.historial.map((h, i) => (
              <Secreto
                key={i}
                etiqueta={`Hasta el ${fecha(h.hasta)}`}
                valor={h.secreto}
              />
            ))}
        </div>
      )}

      <p className="nota">Cambiada el {fecha(entrada.cambiada)}</p>
    </div>
  );
}

/**
 * Lo que se puede hacer con un dato, **dentro de su línea y con iconos** (2026-12-16).
 *
 * Eran dos verbos subrayados al lado del rótulo, y pesaban más que el dato. El nombre
 * sigue siendo el verbo, en `aria-label` y en el `title`: un dibujo solo no dice qué
 * hace. Y como en una tarjeta hay varios «Copiar», cada uno cuelga de su rótulo.
 */
function AccionDeDato({
  nombre,
  de,
  pulsado,
  alPulsar,
  children,
}: {
  nombre: string;
  /** El `id` del rótulo del dato. */
  de: string;
  pulsado?: boolean;
  alPulsar: () => void;
  children: ReactNode;
}) {
  return (
    <button
      className="accion-dato"
      aria-label={nombre}
      aria-describedby={de}
      aria-pressed={pulsado}
      title={nombre}
      onClick={alPulsar}
    >
      {children}
    </button>
  );
}

/** Un dato que no es un secreto: se ve y se puede seleccionar. */
function Dato({ etiqueta, valor }: { etiqueta: string; valor?: string }) {
  if (!valor) return null;
  return (
    <div className="dato-fila">
      <label>{etiqueta}</label>
      <p className="dato seleccionable">{valor}</p>
    </div>
  );
}

/**
 * El código de un solo uso, contando hacia atrás.
 *
 * **Se enseña destapado, y es a propósito.** Todo lo demás de esta pantalla va
 * bajo puntos suspensivos porque sirve para siempre; esto caduca en treinta
 * segundos y hay que poder teclearlo mirando la pantalla, que es exactamente lo
 * que hace cualquier autenticador. Lo que sigue tapado —y ni siquiera aparece
 * aquí— es **la semilla**, que es el segundo factor entero y vive en el editor.
 *
 * Las cifras las calcula Go y llegan hechas. Lo único que lleva la ventana es la
 * cuenta atrás, y **cuando llega a cero vuelve a pedirlas**: no se calcula el
 * siguiente código de memoria, porque el reloj bueno es el de Go y aquí no hay
 * ninguna semilla con la que hacerlo.
 */
function CodigoDeUnSoloUso({ id }: { id: string }) {
  const rotulo = useId();
  const [codigo, setCodigo] = useState("");
  const [periodo, setPeriodo] = useState(30);
  const [quedan, setQuedan] = useState(0);
  const [error, setError] = useState("");
  const [dicho, setDicho] = useState("");

  const pedir = useCallback(async () => {
    try {
      const c = await esfinge.codigoDeBoveda(id);
      setCodigo(c.codigo);
      setPeriodo(c.periodo || 30);
      setQuedan(c.quedan);
      setError("");
    } catch (e) {
      setCodigo("");
      setError(mensaje(e));
    }
  }, [id]);

  useEffect(() => {
    pedir();
  }, [pedir]);

  // El tic va contra `quedan` y no contra un intervalo suelto: un intervalo que
  // se reprograma solo acaba multiplicándose cuando la pantalla se vuelve a
  // dibujar, y entonces hay cuatro relojes pidiendo el código a la vez.
  useEffect(() => {
    if (error) return;
    if (quedan <= 0) {
      // Un pelín después del cambio de intervalo: pedirlo justo en el borde
      // devuelve a veces el código de antes, con cero segundos de vida, y la
      // pantalla se queda pidiéndolo en bucle.
      const t = setTimeout(pedir, 250);
      return () => clearTimeout(t);
    }
    const t = setTimeout(() => setQuedan((n) => n - 1), 1000);
    return () => clearTimeout(t);
  }, [quedan, error, pedir]);

  async function copiar() {
    try {
      await esfinge.copiar(codigo);
      setDicho("Copiado");
    } catch (e) {
      setDicho(mensaje(e));
    }
  }

  return (
    <div className="dato-fila">
      <label id={rotulo}>Código de un solo uso</label>

      {error ? (
        // Se dice lo que pasa en vez de no enseñar nada: una semilla que no se
        // entiende y una entrada sin semilla se ven igual desde aquí, y el
        // arreglo de cada una es distinto.
        <p className="aviso">{error}</p>
      ) : (
        <>
          <div className="dato-linea">
            <p className="dato codigo-unico">{enGrupos(codigo)}</p>
            {codigo && (
              <AccionDeDato nombre="Copiar" de={rotulo} alPulsar={copiar}>
                <GlifoDeCopiar />
              </AccionDeDato>
            )}
          </div>
          <div
            className="barra-progreso codigo-restante"
            aria-hidden="true"
            title={`Vale ${quedan} segundos más`}
          >
            <i style={{ width: `${(quedan / periodo) * 100}%` }} />
          </div>
          <p className="nota">Vale {quedan} s más</p>
        </>
      )}

      {dicho && <p className="exito">{dicho}</p>}
    </div>
  );
}

/**
 * Parte el código por la mitad para poder leerlo de un vistazo, como hace
 * cualquier autenticador.
 *
 * **Sin meter un espacio de verdad**: son dos trozos separados por CSS, así que
 * quien seleccione las cifras con el ratón se lleva las seis seguidas y no
 * «123 456», que en el campo del servicio no vale.
 */
function enGrupos(codigo: string) {
  if (!codigo) return null;
  if (codigo.length % 2 !== 0) return <span>{codigo}</span>;
  const mitad = codigo.length / 2;
  return (
    <>
      <span>{codigo.slice(0, mitad)}</span>
      <span>{codigo.slice(mitad)}</span>
    </>
  );
}

/**
 * Un dato que sí lo es: tapado, con un botón para verlo y otro para copiarlo.
 *
 * Copiar va por Go —`esfinge.copiar`— y no por el navegador, que es lo que arma
 * el borrado pasado el plazo.
 */
function Secreto({ etiqueta, valor }: { etiqueta: string; valor?: string }) {
  const rotulo = useId();
  const [visible, setVisible] = useState(false);
  const [dicho, setDicho] = useState("");
  const [quedan, setQuedan] = useState(0);

  useEffect(() => alCambiarElPortapapeles(setQuedan), []);

  // La cuenta atrás la lleva la pantalla; el borrado, Go. Aquí solo se enseña.
  useEffect(() => {
    if (quedan <= 0) return;
    const t = setTimeout(() => setQuedan((n) => n - 1), 1000);
    return () => clearTimeout(t);
  }, [quedan]);

  if (!valor) return null;

  async function copiar() {
    try {
      await esfinge.copiar(valor!);
      setDicho("Copiado");
    } catch (e) {
      setDicho(mensaje(e));
    }
  }

  return (
    <div className="dato-fila">
      <label id={rotulo}>{etiqueta}</label>
      <div className="dato-linea">
        <p className={visible ? "dato secreto seleccionable" : "dato secreto"}>
          {visible ? valor : "••••••••••••"}
        </p>
        <AccionDeDato
          nombre={visible ? "Ocultar" : "Ver"}
          de={rotulo}
          pulsado={visible}
          alPulsar={() => setVisible(!visible)}
        >
          <Ojo tachado={visible} />
        </AccionDeDato>
        <AccionDeDato nombre="Copiar" de={rotulo} alPulsar={copiar}>
          <GlifoDeCopiar />
        </AccionDeDato>
      </div>
      {dicho && (
        <p className="exito">
          {dicho}
          {quedan > 0 && ` · se borra del portapapeles en ${quedan} s`}
        </p>
      )}
    </div>
  );
}

// ---------------------------------------------------------------------- editor

function Editor({
  entrada,
  alGuardar,
  alDejarlo,
}: {
  entrada: EntradaBoveda;
  alGuardar: (e: EntradaBoveda) => Promise<void>;
  alDejarlo: () => void;
}) {
  const [e, setE] = useState<EntradaBoveda>(entrada);
  const [trabajando, setTrabajando] = useState(false);
  const [error, setError] = useState("");
  const nueva = entrada.id === "";

  const pon = (cambio: Partial<EntradaBoveda>) => setE((a) => ({ ...a, ...cambio }));

  async function guardar() {
    setTrabajando(true);
    setError("");
    try {
      await alGuardar(e);
    } catch (err) {
      setError(mensaje(err));
      setTrabajando(false);
    }
  }

  return (
    <div className="panel">
      <div className="boveda-barra">
        <button onClick={alDejarlo}>← Dejarlo</button>
        <span className="crece" />
        <button className="principal" onClick={guardar} disabled={!e.titulo.trim() || trabajando}>
          {trabajando ? "Guardando…" : "Guardar"}
        </button>
      </div>

      <div className="grupo">
        {nueva && (
          <div>
            <label>Qué es</label>
            <Segmentado<TipoEntrada>
              valor={e.tipo}
              // **Cambiar de clase aquí no recrea la entrada**, solo le cambia el tipo,
              // así que lo que una clase necesita de salida hay que ponerlo también
              // aquí: una red abierta en este segmentado se quedaba sin seguridad y la
              // ficha no decía de qué tipo era, aunque el desplegable enseñara «WPA».
              alCambiar={(t) => pon(t === "wifi" && !e.seguridad ? { tipo: t, seguridad: "wpa" } : { tipo: t })}
              opciones={CLASES_A_MANO.map((t) => ({
                valor: t,
                etiqueta: NOMBRE_TIPO[t],
              }))}
            />
          </div>
        )}

        <Campo id="boveda-titulo" etiqueta="Título" valor={e.titulo} alCambiar={(v) => pon({ titulo: v })} />

        {e.tipo === "credencial" && (
          <>
            <Campo id="boveda-usuario" etiqueta="Usuario" valor={e.usuario} alCambiar={(v) => pon({ usuario: v })} />
            <CampoClave
              id="boveda-secreto"
              etiqueta="Contraseña"
              valor={e.secreto ?? ""}
              alCambiar={(v) => pon({ secreto: v })}
              alGenerar={async () => {
                const m = await esfinge.medirPorCaracteres(24, "alnum");
                pon({ secreto: await esfinge.generarContrasena(m.bytes, "alnum") });
              }}
            />
            <Campo
              id="boveda-sitios"
              etiqueta="Sitios"
              valor={e.sitios?.join("\n")}
              alCambiar={(v) => pon({ sitios: enLineas(v) })}
              largo
              pista="Uno por línea"
            />
            <Campo
              id="boveda-totp"
              etiqueta="Semilla del código de un solo uso"
              valor={e.totp}
              alCambiar={(v) => pon({ totp: v })}
              pista="La cadena en base32 que da el servicio, no el código de seis cifras"
            />
          </>
        )}

        {e.tipo === "tarjeta" && (
          <>
            <Campo id="boveda-titular" etiqueta="Titular" valor={e.titular} alCambiar={(v) => pon({ titular: v })} />
            <Campo id="boveda-numero" etiqueta="Número" valor={e.numero} alCambiar={(v) => pon({ numero: v })} />
            <Campo id="boveda-caduca" etiqueta="Caduca" valor={e.caduca} alCambiar={(v) => pon({ caduca: v })} pista="MM/AA" />
            <Campo
              id="boveda-verificacion"
              etiqueta="Código de verificación"
              valor={e.verificacion}
              alCambiar={(v) => pon({ verificacion: v })}
            />
          </>
        )}

        {e.tipo === "identidad" && (
          <>
            <Campo
              id="boveda-nombre"
              etiqueta="Nombre completo"
              valor={e.nombreCompleto}
              alCambiar={(v) => pon({ nombreCompleto: v })}
            />
            <Campo
              id="boveda-documento"
              etiqueta="Documento"
              valor={e.documento}
              alCambiar={(v) => pon({ documento: v })}
              pista="DNI, pasaporte, lo que sea"
            />
            <Campo
              id="boveda-num-documento"
              etiqueta="Número del documento"
              valor={e.numeroDocumento}
              alCambiar={(v) => pon({ numeroDocumento: v })}
            />
          </>
        )}

        {e.tipo === "personal" && (
          <>
            <Campo
              id="boveda-personal-nombre"
              etiqueta="Nombre completo"
              valor={e.nombreCompleto}
              alCambiar={(v) => pon({ nombreCompleto: v })}
            />
            <Campo id="boveda-correo" etiqueta="Correo" valor={e.correo} alCambiar={(v) => pon({ correo: v })} />
            <Campo id="boveda-telefono" etiqueta="Teléfono" valor={e.telefono} alCambiar={(v) => pon({ telefono: v })} />
            <Campo
              id="boveda-nacimiento"
              etiqueta="Fecha de nacimiento"
              valor={e.nacimiento}
              alCambiar={(v) => pon({ nacimiento: v })}
              pista="AAAA-MM-DD"
            />
            {/* La dirección, en sus trozos y **en el orden del sobre**, que es el
                que se sigue al escribirla. No es el orden en que la dan los
                gestores: Dashlane pone el país antes que la ciudad. */}
            <Campo
              id="boveda-destinatario"
              etiqueta="A nombre de"
              valor={e.destinatario}
              alCambiar={(v) => pon({ destinatario: v })}
              pista="Si el envío no va a tu nombre"
            />
            {/* **La dirección es un dato, no ocho** (ADR 0080, elegido por el cliente
                el 2026-12-11 sobre la galería de la ronda 7). Son los nueve trozos
                del quinto fichero de Dashlane (ADR 0047) y sueltos se leían como ocho
                cosas sin relación entre la fecha de nacimiento y el teléfono.

                **Es un `div` con `role="group"` y no un `fieldset`**, y se probaron
                los dos: el `fieldset` da la misma agrupación a un lector de pantalla
                —«Dirección, Piso» en vez de «Piso» a secas— y **su `legend` se dibuja
                encima del borde**, que es el aspecto de un formulario web y no el de
                macOS, donde el rótulo de un grupo va dentro y arriba. Sacarlo de ahí
                pide un `float` que en un contenedor flexible no se aplica. Con
                `role="group"` y `aria-labelledby` el nombre accesible es el mismo y
                el rótulo es un elemento cualquiera.

                **Y los cortos comparten fila**: piso, puerta y código postal caben
                de sobra en una, y lo mismo ciudad, provincia y país. Las columnas
                son iguales a propósito —no proporcionales al dato— porque lo que se
                pidió es que quede armónico, y tres anchos distintos en una fila se
                leen como tres cosas de tamaños sin razón. Calle y «Edificio o
                portal» se quedan enteras: son las dos que de verdad usan el ancho. */}
            <div className="sub-grupo" role="group" aria-labelledby="boveda-direccion">
              <h3 id="boveda-direccion">Dirección</h3>
              <Campo id="boveda-calle" etiqueta="Calle" valor={e.calle} alCambiar={(v) => pon({ calle: v })} />
              <Campo
                id="boveda-edificio"
                etiqueta="Edificio o portal"
                valor={e.edificio}
                alCambiar={(v) => pon({ edificio: v })}
              />
              <div className="fila-campos">
                <Campo id="boveda-piso" etiqueta="Piso" valor={e.piso} alCambiar={(v) => pon({ piso: v })} />
                <Campo id="boveda-puerta" etiqueta="Puerta" valor={e.puerta} alCambiar={(v) => pon({ puerta: v })} />
                <Campo
                  id="boveda-codigo-postal"
                  etiqueta="Código postal"
                  valor={e.codigoPostal}
                  alCambiar={(v) => pon({ codigoPostal: v })}
                />
              </div>
              <div className="fila-campos">
                <Campo id="boveda-ciudad" etiqueta="Ciudad" valor={e.ciudad} alCambiar={(v) => pon({ ciudad: v })} />
                <Campo
                  id="boveda-provincia"
                  etiqueta="Provincia"
                  valor={e.provincia}
                  alCambiar={(v) => pon({ provincia: v })}
                />
                <Campo id="boveda-pais" etiqueta="País" valor={e.pais} alCambiar={(v) => pon({ pais: v })} />
              </div>
            </div>
          </>
        )}

        {e.tipo === "llave" && (
          <>
            {/* Se puede cambiar cómo se llama y poco más: el sitio y la cuenta los
                puso el sitio, y tocarlos no cambiaría la llave, la dejaría sin
                encontrar. Por eso salen desactivados en vez de no salir: que estén
                dice qué llave es ésta. */}
            <Campo id="boveda-rpid" etiqueta="Sitio" valor={e.rpId} alCambiar={() => {}} desactivado />
            <Campo
              id="boveda-nombre-visible"
              etiqueta="Cuenta"
              valor={e.nombreVisible}
              alCambiar={() => {}}
              desactivado
            />
            {/* **Cuándo se creó, con la hora**, porque puede ser lo único que la
                distinga de otra del mismo sitio y la misma cuenta. */}
            <Campo
              id="boveda-creada"
              etiqueta="Creada"
              valor={fechaYHora(e.creada)}
              alCambiar={() => {}}
              desactivado
            />
          </>
        )}

        {/* La red wifi (ADR 0049). Se crea a mano como cualquier otra —al contrario que
            una llave de acceso—, porque una red es un dato que alguien teclea. */}
        {e.tipo === "wifi" && (
          <>
            <Campo
              id="boveda-ssid"
              etiqueta="Nombre de la red"
              valor={e.ssid}
              alCambiar={(v) => pon({ ssid: v })}
              pista="El que sale en la lista del móvil, con sus mayúsculas"
            />
            {/* **Con su ojo, como cualquier contraseña**, aunque el código de la ficha la
                lleve dentro. Y con «Generar una» porque una red nueva la pone alguien y
                una clave de wifi es de las que más tiempo duran sin cambiarse. */}
            <CampoClave
              id="boveda-clave-wifi"
              etiqueta="Contraseña"
              valor={e.secreto ?? ""}
              alCambiar={(v) => pon({ secreto: v })}
              alGenerar={async () => {
                const m = await esfinge.medirPorCaracteres(20, "alnum");
                pon({ secreto: await esfinge.generarContrasena(m.bytes, "alnum") });
              }}
            />
            <div className="campo">
              <label htmlFor="boveda-seguridad">Seguridad</label>
              <select
                id="boveda-seguridad"
                value={e.seguridad || "wpa"}
                onChange={(ev) => pon({ seguridad: ev.target.value })}
              >
                <option value="wpa">WPA / WPA2 / WPA3</option>
                <option value="wep">WEP (antigua)</option>
                <option value="abierta">Abierta, sin contraseña</option>
              </select>
            </div>
            <label className="fila-ajuste">
              <input
                type="checkbox"
                id="boveda-oculta"
                checked={e.oculta ?? false}
                onChange={(ev) => pon({ oculta: ev.target.checked })}
              />
              {/* Se dice para qué sirve, porque si no parece un dato de adorno: una red
                  oculta no sale en la lista del móvil y el código tiene que decirle que
                  la busque. */}
              <span>Red oculta — no anuncia su nombre, y el código se lo dice al móvil</span>
            </label>
          </>
        )}

        <Campo id="boveda-notas" etiqueta="Notas" valor={e.notas} alCambiar={(v) => pon({ notas: v })} largo />
        <Campo
          id="boveda-etiquetas"
          etiqueta="Etiquetas"
          valor={e.etiquetas?.join(", ")}
          alCambiar={(v) => pon({ etiquetas: enComas(v) })}
          pista="Separadas por comas"
        />
      </div>

      {error && <p className="error">{error}</p>}
    </div>
  );
}

function Campo({
  id,
  etiqueta,
  valor,
  alCambiar,
  largo,
  pista,
  desactivado,
}: {
  id: string;
  etiqueta: string;
  valor?: string;
  alCambiar: (v: string) => void;
  largo?: boolean;
  pista?: string;
  /** Se enseña y no se toca: lo puso otro y cambiarlo aquí no cambiaría nada allí. */
  desactivado?: boolean;
}) {
  return (
    <div>
      <label htmlFor={id}>{etiqueta}</label>
      {largo ? (
        <textarea
          id={id}
          value={valor ?? ""}
          disabled={desactivado}
          onChange={(ev) => alCambiar(ev.target.value)}
        />
      ) : (
        <input
          id={id}
          type="text"
          autoComplete="off"
          value={valor ?? ""}
          disabled={desactivado}
          onChange={(ev) => alCambiar(ev.target.value)}
        />
      )}
      {pista && <p className="nota">{pista}</p>}
    </div>
  );
}

const enLineas = (v: string) => v.split("\n").map((s) => s.trim()).filter(Boolean);
const enComas = (v: string) => v.split(",").map((s) => s.trim()).filter(Boolean);

/**
 * usaEstadoDeLaBoveda trae el estado de la bóveda y lo tiene al día.
 *
 * Escucha **los dos eventos**: abrir, cerrar y conmutar mandan uno, y lo que escribe
 * alguien de fuera —un navegador, un agente— manda el otro, que es el que cambia cuántas
 * llaves de acceso hay.
 */
export function usaEstadoDeLaBoveda(): EstadoBoveda | null {
  const [estado, setEstado] = useState<EstadoBoveda | null>(null);
  useEffect(() => {
    const mirar = () => void esfinge.estadoBoveda().then(setEstado).catch(() => {});
    mirar();
    const uno = alCambiarElEstadoDeLaBoveda(mirar);
    const otro = alCambiarLaBoveda(mirar);
    return () => {
      uno();
      otro();
    };
  }, []);
  return estado;
}

// -------------------------------------------------------- importar y exportar

/**
 * Los gestores de los que se sabe leer.
 *
 * El nombre es el que va a Go, que reconoce el fichero por sus columnas y no por
 * esto: aquí solo sirve para rotular la carpeta donde caen las entradas.
 */
const GESTORES = ["Dashlane", "Bitwarden", "1Password", "LastPass", "Chrome"];

/**
 * Traer de otro gestor y exportar. **Vive en Ajustes → Bóveda** (ADR 0079).
 *
 * Estuvo debajo de la lista hasta el 2026-12-11, ocupando 216 px fijos —más que
 * las propias entradas en una bóveda recién creada— para algo que se hace **una
 * vez en la vida**, al llegar desde Dashlane. Lo eligió el cliente sobre la
 * galería de la ronda 6 frente a plegarlo en una línea discreta, y con la segunda
 * mitad dicha por él: **en la bóveda no queda nota** diciendo dónde está. Una
 * nota es una pieza más que leer en la pantalla donde se vive, y quien traiga su
 * gestor lo hace el primer día y mirando Ajustes.
 *
 * **Y no recibe nada de la lista**, que es lo que hace posible la mudanza: se
 * pregunta a Go cuántas llaves de acceso hay y si la bóveda está abierta. La
 * lista se entera de lo que entra por `EventoBovedaCambiada`, que Go manda desde
 * `ImportarEnBoveda`.
 */
export function Traer() {
  const estado = usaEstadoDeLaBoveda();
  return (
    <section className="bloque titulada">
      <header className="bloque-cabecera">
        <div>
          <h3>Traer y exportar</h3>
        </div>
      </header>
      {estado?.abierta ? (
        <ElTraer llaves={estado.llaves} />
      ) : (
        /* Se dice en vez de esconderlo: lo que desaparece sin motivo se busca en otro sitio. */
        <p className="nota">
          Abre la bóveda para traer entradas de otro gestor o para exportarlas.
        </p>
      )}
    </section>
  );
}

function ElTraer({ llaves }: { llaves: number }) {
  const [deDonde, setDeDonde] = useState(GESTORES[0]);
  const [resumen, setResumen] = useState<ResumenImportacion | null>(null);
  const [borrado, setBorrado] = useState(false);
  const [salida, setSalida] = useState("");
  const [seguro, setSeguro] = useState(false);
  const [claveDeLlaves, setClaveDeLlaves] = useState("");
  const [pidiendoLlaves, setPidiendoLlaves] = useState(false);
  const [error, setError] = useState("");
  const [trabajando, setTrabajando] = useState(false);

  async function importar() {
    setError("");
    setResumen(null);
    setBorrado(false);
    setTrabajando(true);
    try {
      const r = await esfinge.importarEnBoveda(deDonde);
      if (!r.fichero) return; // lo ha cancelado, que no es un error
      setResumen(r);
      // La lista no se refresca desde aquí: está en otro panel. Lo hace Go
      // mandando `EventoBovedaCambiada`, que es quien la tiene escuchando.
    } catch (e) {
      setError(mensaje(e));
    } finally {
      setTrabajando(false);
    }
  }

  async function exportar() {
    setError("");
    setSalida("");
    try {
      const donde = await esfinge.exportarBoveda();
      if (donde) setSalida(donde);
      setSeguro(false);
    } catch (e) {
      setError(mensaje(e));
    }
  }

  async function exportarLlaves() {
    setError("");
    setSalida("");
    try {
      const donde = await esfinge.exportarLlaves(claveDeLlaves);
      if (donde) setSalida(donde);
      setPidiendoLlaves(false);
      setClaveDeLlaves("");
    } catch (e) {
      setError(mensaje(e));
    }
  }

  return (
    <>
      {/* **Que son varios ficheros no es una nota de cortesía.** Dashlane no exporta uno,
          exporta uno por clase de dato, y quien trae solo el de las credenciales se queda
          con la mitad de su gestor fuera sin que nada se lo diga. Pasó de verdad: 65
          entradas importadas y más cosas en Dashlane, sin ningún error por medio. */}
      <TarjetaAjuste
        id="de-que-gestor"
        titulo="Traer de otro gestor"
        icono="traer"
        nota="Si exporta varios ficheros, tráelos uno a uno."
        control={
          <div className="mandos">
            <select id="de-que-gestor" value={deDonde} onChange={(e) => setDeDonde(e.target.value)}>
              {GESTORES.map((g) => (
                <option key={g} value={g}>
                  {g}
                </option>
              ))}
            </select>
            <button
              aria-label={`Elegir la exportación de ${deDonde}…`}
              onClick={importar}
              disabled={trabajando}
            >
              {trabajando ? "Leyendo…" : "Elegir…"}
            </button>
          </div>
        }
      />

      {resumen && (
        <div className="grupo">
          {/* Tres cuentas y no una, porque son tres cosas distintas y la persona
              tiene que poder distinguirlas: lo que ha entrado, lo que ya estaba
              igual —y por tanto no se ha tocado— y lo que ya estaba **con otra
              contraseña**, que sí entra marcado porque una de las dos está mal. */}
          <p className="exito">
            {resumen.metidas === 0
              ? "No había nada nuevo que traer"
              : `${resumen.metidas === 1 ? "Una entrada" : `${resumen.metidas} entradas`} de ${resumen.deDonde}`}
            {resumen.repetidas > 0 &&
              ` · ${resumen.repetidas} ya estaban igual y no se han vuelto a meter`}
          </p>
          {/* **La cuenta del fichero, siempre.** Es lo que contesta «¿están
              todas?», que es la pregunta que se hace cualquiera después de
              importar: ver 65 entradas dentro no dice si el fichero traía 65 u
              80, y contar las líneas por fuera tampoco vale porque una nota con
              saltos de línea ocupa varias. */}
          <p className="nota">
            El fichero traía {resumen.filas} {resumen.filas === 1 ? "fila" : "filas"}
            {resumen.vacias > 0 &&
              `, ${resumen.vacias} sin nada que guardar`}
            {resumen.metidas + resumen.repetidas + resumen.vacias === resumen.filas
              ? " · están todas"
              : " · repasa la cuenta"}
          </p>
          {resumen.conflictos > 0 && (
            <p className="aviso">
              {resumen.conflictos === 1
                ? "Una cuenta ya estaba con otra contraseña"
                : `${resumen.conflictos} cuentas ya estaban con otra contraseña`}
              . Han entrado marcadas como «duplicada»: búscalas por esa palabra y quédate con la
              buena.
            </p>
          )}
          {!borrado && (
            <>
              {/* Se ofrece con insistencia porque ese fichero es una lista de
                  contraseñas en claro en el disco, y quien lo exportó de su gestor
                  rara vez se acuerda de quitarlo. */}
              <p className="aviso seleccionable">
                {resumen.fichero} sigue en el disco con las contraseñas en claro.
              </p>
              <div className="botones">
                <button
                  className="principal"
                  onClick={async () => {
                    try {
                      await esfinge.borrarElCSVImportado(resumen.fichero);
                      setBorrado(true);
                    } catch (e) {
                      setError(mensaje(e));
                    }
                  }}
                >
                  Borrarlo
                </button>
              </div>
              <p className="nota">
                En un disco de estado sólido, borrar no lo elimina del todo: puede seguir ahí un
                tiempo.
              </p>
            </>
          )}
          {borrado && <p className="exito">Borrado</p>}
        </div>
      )}

      <TarjetaAjuste
        titulo="Exportar la bóveda"
        icono="exportar"
        avisa={seguro}
        nota={
          seguro ? (
            <>
              Sale una lista de contraseñas <strong>sin cifrar</strong>: piensa dónde la dejas.
              Las llaves de acceso salen aparte.
            </>
          ) : (
            "Sale sin cifrar: bórrala al terminar."
          )
        }
        control={
          <button
            aria-label={seguro ? "Sí, exportar en claro" : "Exportar la bóveda…"}
            onClick={() => (seguro ? exportar() : setSeguro(true))}
          >
            {seguro ? "Sí, exportar en claro" : "Exportar…"}
          </button>
        }
      />

      {/* **Las llaves de acceso no salen en claro** (ADR 0048). Una llave
          sustituye a la contraseña, así que escribirla en un CSV sería poner en el
          disco lo que abre la cuenta; y además ningún otro gestor sabe leerla. Sale
          cifrada, y con una clave que **no es la maestra**: quien guarda esta copia
          la guarda en otro sitio, y reutilizar la maestra haría que perder este
          fichero fuera perder la bóveda.

          **Y que no hay ninguna se dice antes, no al final.** La 2.32.0 pedía la clave y
          abría el diálogo del sistema para descubrir al escribir que no había qué
          guardar —que es como sale la bóveda de fábrica—. */}
      <TarjetaAjuste
        id="exportar-llaves"
        titulo="Exportar las llaves de acceso"
        icono="llave"
        nota={
          llaves === 0 ? "Todavía no tienes ninguna." : "Salen cifradas, con una clave que pones tú."
        }
        control={
          <button
            id="exportar-llaves"
            aria-expanded={pidiendoLlaves}
            aria-label={pidiendoLlaves ? "Dejar de exportar las llaves" : "Exportar las llaves de acceso…"}
            disabled={llaves === 0}
            onClick={() => setPidiendoLlaves(!pidiendoLlaves)}
          >
            {pidiendoLlaves ? "Cancelar" : "Exportar…"}
          </button>
        }
      />
      {pidiendoLlaves && (
        <div className="grupo">
          <p className="nota">
            Ponle una clave <strong>que no sea la maestra</strong>: sin ella, el fichero no sirve.
          </p>
          <Campo
            id="boveda-clave-llaves"
            etiqueta="Clave del fichero"
            valor={claveDeLlaves}
            alCambiar={setClaveDeLlaves}
          />
          <div className="botones">
            <button onClick={exportarLlaves} disabled={claveDeLlaves.trim() === ""}>
              Exportar las llaves
            </button>
          </div>
        </div>
      )}

      {salida && <p className="exito seleccionable">Exportada en {salida}</p>}

      {error && <p className="error">{error}</p>}
    </>
  );
}

// -------------------------------------------------------------------- llaves

/**
 * La contraseña maestra y la clave de recuperación.
 *
 * **Vive en Ajustes → Bóveda** (2026-12-16), que es donde ya estaban traer y exportar
 * (ADR 0079): se hacen una vez al año y ocupaban un enlace suelto al pie de la pantalla
 * donde se trabaja. Borrar la bóveda iba aquí dentro y tiene su propia tarjeta desde la
 * ADR 0082.
 *
 * **Son de la bóveda personal**, así que con un proyecto abierto el botón no se
 * ofrece y la nota dice por qué. Lo que de verdad lo impide está en Go: hasta ese día,
 * cambiarla desde un proyecto se la cambiaba a él.
 *
 * Y la clave nueva no se enseña aquí sino arriba, en la pantalla de Ajustes entera: se ve
 * una sola vez, y dentro de una pestaña se perdería al pulsar la de al lado.
 */
export function Seguridad({ alRotar }: { alRotar: (clave: string) => void }) {
  const estado = usaEstadoDeLaBoveda();
  const [desplegado, setDesplegado] = useState(false);
  const [vieja, setVieja] = useState("");
  const [nueva, setNueva] = useState("");
  const [repetida, setRepetida] = useState("");
  const [dicho, setDicho] = useState("");
  const [error, setError] = useState("");
  const [trabajando, setTrabajando] = useState(false);

  const plegar = useCallback(() => {
    setDesplegado(false);
    setVieja("");
    setNueva("");
    setRepetida("");
    setDicho("");
    setError("");
  }, []);

  // Con la bóveda cerrada, lo tecleado no se queda esperando: son contraseñas. Con un
  // proyecto delante sí, que un agente conmuta diez segundos y vuelve (ADR 0055); si se
  // pulsa en medio, quien dice que no es Go.
  useEffect(() => {
    if (estado && !estado.abierta) plegar();
  }, [estado, plegar]);

  // Rellenar esto es estar delante, y el latido de la pantalla de la bóveda no llega aquí.
  usaLatidoDeActividad(desplegado);

  const listo = vieja !== "" && nueva.length >= MINIMO_MAESTRA && nueva === repetida;

  async function cambiar() {
    setTrabajando(true);
    setError("");
    setDicho("");
    try {
      await esfinge.cambiarMaestraDeBoveda(vieja, nueva);
      setVieja("");
      setNueva("");
      setRepetida("");
      setDicho("Contraseña maestra cambiada. La clave de recuperación sigue valiendo.");
    } catch (e) {
      setError(mensaje(e));
    } finally {
      setTrabajando(false);
    }
  }

  // Sin bóveda no hay nada de esto, y mientras no se sepa no se ofrece.
  if (!estado?.existe) return null;
  const enUnProyecto = estado.proyecto !== "";

  const fila = (
    <TarjetaAjuste
      id="maestra"
      titulo="Contraseña maestra"
      icono="maestra"
      control={
        <button
          id="maestra"
          aria-expanded={desplegado}
          aria-label={desplegado ? "Cerrar el cambio de contraseña maestra" : "Cambiar la contraseña maestra"}
          disabled={!desplegado && (!estado.abierta || enUnProyecto)}
          onClick={() => (desplegado ? plegar() : setDesplegado(true))}
        >
          {desplegado ? "Cerrar" : "Cambiar…"}
        </button>
      }
      nota={
        enUnProyecto
          ? "Es la de tu bóveda: sal del proyecto para cambiarla."
          : estado.abierta
            ? "También la clave de recuperación."
            : "Abre la bóveda para cambiarla."
      }
    />
  );

  if (!desplegado) return fila;

  return (
    <>
    {fila}
    <div className="grupo">
      <div>
        <label htmlFor="boveda-vieja">La de ahora</label>
        <input
          id="boveda-vieja"
          type="password"
          autoComplete="off"
          value={vieja}
          onChange={(e) => setVieja(e.target.value)}
        />
        {/* Pedirla aunque la bóveda esté abierta no es un trámite: una bóveda
            abierta encima de una mesa es una bóveda a la que cualquiera que pase
            puede cambiarle la contraseña y dejar fuera a su dueño. */}
        <p className="nota">Se pide aunque la bóveda esté abierta.</p>
      </div>

      <CampoClave id="boveda-nueva" etiqueta="La nueva" valor={nueva} alCambiar={setNueva} />

      <div>
        <label htmlFor="boveda-nueva-2">Repítela</label>
        <input
          id="boveda-nueva-2"
          type="password"
          autoComplete="off"
          value={repetida}
          onChange={(e) => setRepetida(e.target.value)}
        />
      </div>

      <div className="botones">
        <button className="principal" onClick={cambiar} disabled={!listo || trabajando}>
          {trabajando ? "Cambiando…" : "Cambiar la contraseña"}
        </button>
      </div>

      {dicho && <p className="exito">{dicho}</p>}
      {error && <p className="error">{error}</p>}

      <div>
        <label>Clave de recuperación</label>
        <p className="nota">
          Generar otra deja la anterior inservible. Hazlo si crees que alguien más la tiene.
        </p>
      </div>
      <div className="botones">
        <button
          onClick={async () => {
            try {
              alRotar(await esfinge.rotarRecuperacionDeBoveda());
            } catch (e) {
              setError(mensaje(e));
            }
          }}
        >
          Generar otra…
        </button>
      </div>
    </div>
    </>
  );
}

/**
 * Borrar la bóveda entera.
 *
 * **Es la acción más destructiva del programa** y por eso está construida para
 * costar: va la última, pide la contraseña maestra, ofrece exportar antes y
 * necesita dos pulsaciones.
 *
 * Lo que la contraseña protege aquí conviene tenerlo claro, porque es fácil
 * confundirse: no protege de quien quiera hacer daño —quien puede abrir Esfinge
 * puede borrar el fichero desde el Finder— sino de un clic mal dado, y de que lo
 * haga quien no es el dueño con la bóveda abierta encima de una mesa.
 */
export function BorrarLaBoveda() {
  const estado = usaEstadoDeLaBoveda();
  const [desplegado, setDesplegado] = useState(false);
  const [maestra, setMaestra] = useState("");
  const [seguro, setSeguro] = useState(false);
  const [copia, setCopia] = useState("");
  const [error, setError] = useState("");
  const [trabajando, setTrabajando] = useState(false);

  async function exportar() {
    setError("");
    try {
      const donde = await esfinge.exportarBoveda();
      if (donde) setCopia(donde);
    } catch (e) {
      setError(mensaje(e));
    }
  }

  async function borrar() {
    setTrabajando(true);
    setError("");
    try {
      await esfinge.borrarBoveda(maestra);
      // Que ya no hay bóveda lo cuenta Go con su aviso, y con él se pliega esto.
      setMaestra("");
    } catch (e) {
      setError(mensaje(e));
      setSeguro(false);
    } finally {
      setTrabajando(false);
    }
  }

  const plegar = useCallback(() => {
    setDesplegado(false);
    setMaestra("");
    setSeguro(false);
    setCopia("");
    setError("");
  }, []);
  useEffect(() => {
    if (estado && !estado.abierta) plegar();
  }, [estado, plegar]);
  usaLatidoDeActividad(desplegado);

  if (!estado?.existe) return null;
  const enUnProyecto = estado.proyecto !== "";

  return (
    <section className="bloque">
      <TarjetaAjuste
        id="borrar-la-boveda"
        titulo="Borrar la bóveda"
        icono="borrar"
        nota={
          enUnProyecto
            ? "Es la tuya: sal del proyecto para borrarla."
            : estado.abierta
              ? "No hay vuelta atrás. Pide la contraseña maestra."
              : "Abre la bóveda para borrarla."
        }
        control={
          <button
            id="borrar-la-boveda"
            className={desplegado ? undefined : "peligro"}
            aria-expanded={desplegado}
            aria-label={desplegado ? "Cancelar y no borrar la bóveda" : "Borrar la bóveda"}
            disabled={!desplegado && (!estado.abierta || enUnProyecto)}
            onClick={() => (desplegado ? plegar() : setDesplegado(true))}
          >
            {desplegado ? "Cancelar" : "Borrar…"}
          </button>
        }
      />
      {desplegado && (
    <div className="grupo">
      <p className="aviso">
        Se borra el fichero entero. <strong>No hay vuelta atrás</strong>, y la clave de
        recuperación tampoco sirve.
      </p>
      <p className="nota">
        Si quieres quedarte con lo que hay, sácalo antes. Lo que salga estará <strong>sin
        cifrar</strong>.
      </p>

      <div className="botones">
        <button onClick={exportar}>Exportar una copia antes…</button>
      </div>
      {copia && <p className="exito seleccionable">Exportada en {copia}</p>}

      <div>
        <label htmlFor="boveda-borrar">Contraseña maestra</label>
        <input
          id="boveda-borrar"
          type="password"
          autoComplete="off"
          value={maestra}
          onChange={(e) => {
            setMaestra(e.target.value);
            setSeguro(false);
          }}
        />
      </div>

      {error && <p className="error">{error}</p>}

      <div className="botones">
        <button
          className={seguro ? "principal" : undefined}
          disabled={!maestra || trabajando}
          onClick={() => (seguro ? borrar() : setSeguro(true))}
        >
          {trabajando ? "Borrando…" : seguro ? "Sí, borrarla para siempre" : "Borrar la bóveda…"}
        </button>
        {seguro && !trabajando && (
          <button className="discreto" onClick={() => setSeguro(false)}>
            Mejor no
          </button>
        )}
      </div>
    </div>
      )}
    </section>
  );
}

/**
 * Fecha **con hora**, para lo que puede ocurrir varias veces el mismo día.
 *
 * Existe por las llaves de acceso: de un mismo sitio puede haber varias, todas con
 * el mismo título y la misma cuenta, y entonces **lo único que las distingue es
 * cuándo se crearon**. Con el día a secas, cuatro llaves de GitHub del mismo día se
 * ven idénticas y no hay forma de saber cuál borrar — y una llave de acceso no se
 * puede recrear ni corregir, así que borrar la que no es cuesta la cuenta.
 *
 * **Con segundos, y no es un exceso.** Las cuatro llaves que el cliente se encontró se
 * crearon en pocos minutos, y varias en el mismo: con la hora hasta el minuto seguían
 * saliendo idénticas. Un segundo es además la resolución de las fechas de la bóveda,
 * así que es todo lo que se puede distinguir.
 */
function fechaYHora(iso: string): string {
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return "";
  // **En español, no en el idioma del sistema.** Esfinge habla español y nada
  // más, así que una fecha en formato de otro sitio —«11/20, 10:55 AM»— no es
  // adaptarse a nadie: es una pantalla a medias. Lo mismo que ya hacía
  // `compartir.tsx`, que era el único de los cinco que lo decía.
  return d.toLocaleString("es-ES", {
    day: "2-digit",
    month: "2-digit",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
    second: "2-digit",
  });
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
    year: "numeric",
  });
}

function mensaje(e: unknown): string {
  if (e instanceof Error) return e.message;
  return String(e);
}
