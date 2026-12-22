import { useEffect, useRef, useState } from "react";
import { Ceremonia } from "./boveda";
import { BarraDeTitulo, CampoClave, Firma, Marca, Segmentado, TarjetaAjuste } from "./componentes";
import {
  alCambiarLaSincro,
  esfinge,
  type EquipoDeCuenta,
  type EstadoCuenta,
  type EstadoSincro,
} from "./puente";

/**
 * La cuenta, en la ventana (ADR 0035).
 *
 * Tres piezas:
 *
 *   - **La bienvenida**, la primera vez que se abre Esfinge sin nada: elegir entre
 *     trabajar en este ordenador o con cuenta, con lo bueno y lo malo de cada una
 *     dicho al lado. Se puede cambiar de idea en Ajustes.
 *   - **El asistente**, para crear la cuenta o entrar en una. Va a ventana entera,
 *     con el mismo marco que la bienvenida, porque es un momento de una vez y no
 *     una pantalla de trabajo.
 *   - **Lo que se enseña de la sincronización**: una línea en la bóveda y un grupo
 *     en Ajustes.
 *
 * **La marca sale aquí y no en las pantallas de trabajo** (ADR 0021): la
 * bienvenida y el asistente son la puerta, y ahí la esfinge grande tiene sitio.
 * Los colores son todos parejas ya medidas en `contraste_test.go`.
 */

// ------------------------------------------------------------------ la bienvenida

export function Bienvenida({
  version,
  alElegirLocal,
  alCrearCuenta,
  alEntrar,
}: {
  version: string;
  alElegirLocal: () => void;
  alCrearCuenta: () => void;
  alEntrar: () => void;
}) {
  const [error, setError] = useState("");

  async function local() {
    try {
      await esfinge.elegirModoLocal();
      alElegirLocal();
    } catch (e) {
      setError(mensaje(e));
    }
  }

  return (
    <Portada version={version}>
      <header className="portada-cabeza">
        <Marca lado={88} clase="portada-marca" />
        <h1>Te damos la bienvenida a Esfinge</h1>
        <p className="entradilla">¿Dónde quieres guardar tus contraseñas?</p>
      </header>

      {/* **Las dos contestan a las mismas preguntas, en la misma línea** (ADR 0084). En
          dos listas sueltas había que buscar la diferencia. */}
      <table className="comparar">
        <thead>
          <tr>
            <td />
            <th scope="col">
              <h2>En este ordenador</h2>
            </th>
            <th scope="col">
              <h2>Con cuenta</h2>
            </th>
          </tr>
        </thead>
        <tbody>
          <tr>
            <th scope="row">Dónde está</th>
            <td>Solo aquí. Nada sale de este ordenador.</td>
            <td>Aquí y, cifrada, en un servidor de Webcafeína en la UE que no puede leerla.</td>
          </tr>
          <tr>
            <th scope="row">En tus otros equipos</th>
            <td>No.</td>
            <td>La misma, al momento.</td>
          </tr>
          <tr>
            <th scope="row">Si pierdes este equipo</th>
            <td>Te queda la copia que hayas hecho tú.</td>
            <td>Entras desde otro.</td>
          </tr>
          <tr>
            <th scope="row">Qué te pide</th>
            <td>Una contraseña maestra.</td>
            <td>Una fuerte, y un código por correo en cada equipo nuevo.</td>
          </tr>
        </tbody>
        <tfoot>
          <tr>
            <td />
            <td>
              <button className="principal" onClick={local}>
                Usar en este ordenador
              </button>
            </td>
            <td>
              <div className="botones">
                <button className="principal" onClick={alCrearCuenta}>
                  Crear una cuenta
                </button>
                <button className="discreto" onClick={alEntrar}>
                  Ya tengo cuenta
                </button>
              </div>
            </td>
          </tr>
        </tfoot>
      </table>

      {error && <p className="error">{error}</p>}
      <p className="nota portada-pie">Puedes cambiar de idea cuando quieras, en Ajustes.</p>
    </Portada>
  );
}

/**
 * Portada es el marco de la bienvenida y del asistente: a ventana entera, sin
 * barra lateral y con la firma de la casa al pie.
 *
 * **Se puede arrastrar la ventana desde ella**: no hay barra de título, y sin
 * declararla zona de arrastre la ventana se quedaría clavada (CLAUDE.md).
 */
function Portada({ version, children }: { version: string; children: React.ReactNode }) {
  return (
    <div className="ventana sin-panel">
      {/* **También aquí, o no hay con qué cerrar la ventana**: donde el marco lo dibuja
          Esfinge (ADR 0066 y 0073), esta barra es la única que hay. Faltó desde la 2.70.0,
          y es lo primero que ve quien estrena Esfinge en Windows o en Linux. */}
      <BarraDeTitulo />
      <div className="portada">
        <div className="portada-cuerpo">{children}</div>
        <Firma version={version} />
      </div>
    </div>
  );
}

// ------------------------------------------------------------------ el asistente

export type TipoAsistente =
  | { que: "crear" }
  | { que: "entrar"; correo?: string; deNuevo?: boolean }
  | { que: "recuperar"; correo?: string };

/**
 * El asistente para crear la cuenta o entrar en ella. Al terminar, `alTerminar`:
 * la bóveda de la cuenta queda abierta en este equipo y sincronizándose.
 */
export function Asistente({
  tipo,
  version,
  hayBoveda,
  alTerminar,
  alVolver,
}: {
  tipo: TipoAsistente;
  version: string;
  /** Si en este equipo ya hay una bóveda: entonces la cuenta se crea con ella. */
  hayBoveda: boolean;
  alTerminar: () => void;
  alVolver: () => void;
}) {
  const [recuperando, setRecuperando] = useState(false);
  return (
    <Portada version={version}>
      <div className="asistente">
        {tipo.que === "crear" ? (
          <CrearCuenta hayBoveda={hayBoveda} alTerminar={alTerminar} alVolver={alVolver} />
        ) : tipo.que === "recuperar" || recuperando ? (
          <RecuperarCuenta
            correoInicial={tipo.correo ?? ""}
            alTerminar={alTerminar}
            alVolver={tipo.que === "recuperar" ? alVolver : () => setRecuperando(false)}
          />
        ) : (
          <EntrarEnCuenta
            correoFijo={tipo.correo}
            deNuevo={tipo.deNuevo ?? false}
            alTerminar={alTerminar}
            alVolver={alVolver}
            alOlvidarla={() => setRecuperando(true)}
          />
        )}
      </div>
    </Portada>
  );
}

function Cabecera({ titulo, texto }: { titulo: string; texto: string }) {
  return (
    <header className="asistente-cabeza">
      <Marca lado={44} clase="portada-marca" />
      <h1>{titulo}</h1>
      <p className="entradilla">{texto}</p>
    </header>
  );
}

/** En qué paso se va, con su nombre. Los de antes llevan su marca. */
function Pasos({ nombres, en }: { nombres: string[]; en: number }) {
  return (
    <ol className="pasos">
      {nombres.map((n, i) => (
        <li key={n} className={i < en ? "hecho" : undefined} aria-current={i === en ? "step" : undefined}>
          <b aria-hidden="true">{i < en ? "✓" : i + 1}</b>
          {n}
        </li>
      ))}
    </ol>
  );
}

/** El campo del código que llega por correo, igual en los tres asistentes. */
function CampoCodigo({
  id,
  correo,
  valor,
  alCambiar,
  alEnviar,
}: {
  id: string;
  correo: string;
  valor: string;
  alCambiar: (v: string) => void;
  alEnviar?: () => void;
}) {
  return (
    <div>
      <label htmlFor={id}>Código que te ha llegado a {correo}</label>
      <input
        id={id}
        type="text"
        inputMode="numeric"
        autoComplete="one-time-code"
        maxLength={7}
        autoFocus
        value={valor}
        onChange={(e) => alCambiar(e.target.value.replace(/[^\d]/g, ""))}
        onKeyDown={(e) => e.key === "Enter" && valor.length === 6 && alEnviar?.()}
      />
      <p className="nota">Caduca en diez minutos. Si no lo ves, mira en el correo no deseado.</p>
    </div>
  );
}

/** El listón de la contraseña con cuenta: se dice mientras no se llega, y se calla después. */
function HaceFaltaBuena({ nivel }: { nivel: number | null }) {
  if ((nivel ?? 0) >= 3) return null;
  return <p className="nota">Hace falta que llegue al menos a «Buena».</p>;
}

function CrearCuenta({
  hayBoveda,
  alTerminar,
  alVolver,
}: {
  hayBoveda: boolean;
  alTerminar: () => void;
  alVolver: () => void;
}) {
  // **Una cosa por pantalla** (ADR 0084): con el código, la contraseña y repetirla a la
  // vez, el botón podía quedar fuera de la ventana. «nueva» sólo sale si la de la
  // bóveda no llega a «Buena».
  const [paso, setPaso] = useState<"correo" | "codigo" | "clave" | "nueva">("correo");
  const [correo, setCorreo] = useState("");
  const [codigo, setCodigo] = useState("");
  const [maestra, setMaestra] = useState("");
  const [repetida, setRepetida] = useState("");
  // La que sustituye a la de la bóveda si ésa no llega a «Buena».
  const [nueva, setNueva] = useState("");
  const [nuevaRepetida, setNuevaRepetida] = useState("");
  const [recuperacion, setRecuperacion] = useState("");
  const nivel = usaNivel(maestra);
  const nivelNueva = usaNivel(nueva);
  const [trabajando, setTrabajando] = useState(false);
  const [error, setError] = useState("");

  async function hacer(f: () => Promise<void>) {
    setTrabajando(true);
    setError("");
    try {
      await f();
    } catch (e) {
      setError(mensaje(e));
    } finally {
      setTrabajando(false);
    }
  }

  const pedirCodigo = () =>
    hacer(async () => {
      await esfinge.empezarRegistro(correo);
      setPaso("codigo");
    });

  const crear = () =>
    hacer(async () => {
      try {
        const rec = await esfinge.terminarRegistro(correo, codigo, maestra, floja ? nueva : "");
        if (rec) setRecuperacion(rec);
        else alTerminar();
      } catch (e) {
        // El código y la contraseña de la bóveda se comprueban ahora, al final, así que
        // un fallo suyo lleva a su pantalla: aquí no habría campo donde corregirlo.
        const m = mensaje(e);
        if (/código/i.test(m)) setPaso("codigo");
        else if (/de tu bóveda/.test(m)) setPaso("clave");
        throw e;
      }
    });

  if (recuperacion) {
    return <Ceremonia clave={recuperacion} nueva mia alSeguir={alTerminar} />;
  }

  // Con la bóveda de siempre, si su contraseña no llega a «Buena» se pide una nueva
  // aquí mismo, y se cambia a la vez que se crea la cuenta. Sin bóveda, la que se
  // escribe tiene que llegar ya.
  const floja = hayBoveda && maestra !== "" && nivel !== null && nivel < 3;
  const distintas = !hayBoveda && repetida !== "" && repetida !== maestra;
  const nuevasDistintas = floja && nuevaRepetida !== "" && nuevaRepetida !== nueva;
  const listo =
    paso === "nueva"
      ? nueva !== "" && nuevaRepetida === nueva && (nivelNueva ?? 0) >= 3
      : maestra !== "" && nivel !== null && (hayBoveda || (repetida === maestra && nivel >= 3));

  const seguir = () => (paso === "clave" && floja ? setPaso("nueva") : crear());
  const volver = () => {
    setError("");
    if (paso === "correo") alVolver();
    else setPaso(paso === "codigo" ? "correo" : paso === "clave" ? "codigo" : "clave");
  };

  const cabecera = {
    correo: {
      titulo: "Crear una cuenta",
      texto: hayBoveda
        ? "Tu bóveda de siempre pasa a estar en la cuenta, y la podrás abrir en tus otros equipos."
        : "Crea tu bóveda en la cuenta, y la podrás abrir en tus otros equipos.",
    },
    codigo: { titulo: "Escribe el código", texto: "Así comprobamos que el correo es tuyo." },
    clave: hayBoveda
      ? {
          titulo: "Abre tu bóveda",
          texto: "La cuenta se crea con ella dentro, y su contraseña abrirá las dos.",
        }
      : {
          titulo: "Elige tu contraseña maestra",
          texto:
            "Tu bóveda cifrada vive también en el servidor, y esto es lo único que la protege.",
        },
    nueva: {
      titulo: "Hace falta una contraseña más fuerte",
      texto:
        "La de ahora no llega a «Buena», y con cuenta es lo único que protege tu bóveda en el servidor. La nueva abrirá las dos.",
    },
  }[paso];

  return (
    <>
      <Cabecera {...cabecera} />
      <Pasos nombres={["Correo", "Código", "Contraseña"]} en={{ correo: 0, codigo: 1, clave: 2, nueva: 2 }[paso]} />

      <div className="grupo">
        {paso === "correo" && (
          <div>
            <label htmlFor="cuenta-correo">Tu correo</label>
            <input
              id="cuenta-correo"
              type="email"
              autoComplete="email"
              autoFocus
              value={correo}
              onChange={(e) => setCorreo(e.target.value)}
              onKeyDown={(e) => e.key === "Enter" && correo && pedirCodigo()}
            />
            <p className="nota">Te mandaremos un código para comprobar que es tuyo.</p>
          </div>
        )}

        {paso === "codigo" && (
          <CampoCodigo
            id="cuenta-codigo"
            correo={correo}
            valor={codigo}
            alCambiar={setCodigo}
            alEnviar={() => setPaso("clave")}
          />
        )}

        {paso === "clave" && (
          <>
            <CampoClave
              id="cuenta-maestra"
              etiqueta={hayBoveda ? "La contraseña maestra de tu bóveda" : "Contraseña maestra"}
              valor={maestra}
              alCambiar={setMaestra}
              medir={!hayBoveda}
              conFoco
              alEnviar={() => hayBoveda && listo && seguir()}
            />
            {!hayBoveda && (
              <>
                <HaceFaltaBuena nivel={nivel} />
                <div>
                  <label htmlFor="cuenta-maestra-2">Repítela</label>
                  <input
                    id="cuenta-maestra-2"
                    type="password"
                    autoComplete="off"
                    value={repetida}
                    onChange={(e) => setRepetida(e.target.value)}
                    onKeyDown={(e) => e.key === "Enter" && listo && seguir()}
                  />
                  {distintas && <p className="error">Las dos no coinciden</p>}
                </div>
              </>
            )}
          </>
        )}

        {paso === "nueva" && (
          <>
            <CampoClave
              id="cuenta-maestra-nueva"
              etiqueta="Contraseña maestra nueva"
              valor={nueva}
              alCambiar={setNueva}
              conFoco
            />
            <HaceFaltaBuena nivel={nivelNueva} />
            <div>
              <label htmlFor="cuenta-maestra-nueva-2">Repítela</label>
              <input
                id="cuenta-maestra-nueva-2"
                type="password"
                autoComplete="off"
                value={nuevaRepetida}
                onChange={(e) => setNuevaRepetida(e.target.value)}
                onKeyDown={(e) => e.key === "Enter" && listo && crear()}
              />
              {nuevasDistintas && <p className="error">Las dos no coinciden</p>}
            </div>
          </>
        )}
      </div>

      {error && <p className="error">{error}</p>}

      <div className="botones">
        {paso === "correo" ? (
          <button className="principal" onClick={pedirCodigo} disabled={!correo || trabajando}>
            {trabajando ? "Mandando…" : "Mandarme el código"}
          </button>
        ) : paso === "codigo" ? (
          <button className="principal" onClick={() => setPaso("clave")} disabled={codigo.length !== 6}>
            Seguir
          </button>
        ) : (
          <button className="principal" onClick={seguir} disabled={!listo || trabajando}>
            {trabajando ? "Creando…" : paso === "clave" && floja ? "Seguir" : "Crear la cuenta"}
          </button>
        )}
        <button className="discreto" onClick={volver}>
          Volver
        </button>
      </div>

      {/* **Las condiciones y la política, antes de crear la cuenta y no después.**
          Crear una cuenta es contratar un servicio a distancia, y el artículo 27 de
          la LSSI pide que se puedan leer antes; hasta la 2.25.7 no se enlazaban
          desde ninguna parte de la ventana (revisión de los textos, 2026-09-23). */}
      <p className="nota">
        Al crear la cuenta aceptas las{" "}
        <a href="https://webcafeina.github.io/esfinge/condiciones.html" target="_blank" rel="noreferrer">
          condiciones de uso
        </a>{" "}
        y la{" "}
        <a href="https://webcafeina.github.io/esfinge/privacidad.html" target="_blank" rel="noreferrer">
          política de privacidad
        </a>
        .
      </p>
    </>
  );
}

function EntrarEnCuenta({
  correoFijo,
  deNuevo,
  alTerminar,
  alVolver,
  alOlvidarla,
}: {
  correoFijo?: string;
  deNuevo: boolean;
  alTerminar: () => void;
  alVolver: () => void;
  alOlvidarla: () => void;
}) {
  const [paso, setPaso] = useState<"datos" | "codigo" | "otra" | "hecho">("datos");
  const [correo, setCorreo] = useState(correoFijo ?? "");
  const [maestra, setMaestra] = useState("");
  const [codigo, setCodigo] = useState("");
  const [juntar, setJuntar] = useState(true);
  const [maestraLocal, setMaestraLocal] = useState("");
  const [apartada, setApartada] = useState("");
  const [trabajando, setTrabajando] = useState(false);
  const [error, setError] = useState("");

  async function hacer(f: () => Promise<void>) {
    setTrabajando(true);
    setError("");
    try {
      await f();
    } catch (e) {
      setError(mensaje(e));
    } finally {
      setTrabajando(false);
    }
  }

  function seguirCon(r: { necesitaCodigo: boolean; hayOtraBoveda: boolean; listo: boolean; apartada?: string }) {
    if (r.necesitaCodigo) setPaso("codigo");
    else if (r.hayOtraBoveda) setPaso("otra");
    else if (r.apartada) {
      setApartada(r.apartada);
      setPaso("hecho");
    } else alTerminar();
  }

  const entrar = () => hacer(async () => seguirCon(await esfinge.entrarEnCuenta(correo, maestra)));
  const confirmar = () => hacer(async () => seguirCon(await esfinge.confirmarEntrada(codigo)));
  const resolver = () =>
    hacer(async () => seguirCon(await esfinge.resolverOtraBoveda(juntar, juntar ? maestraLocal : "")));

  if (paso === "hecho") {
    return (
      <>
        <Cabecera titulo="Ya estás en la cuenta" texto="La bóveda de la cuenta está en este equipo." />
        <p className="nota seleccionable">
          La bóveda que había aquí no se ha borrado: se ha guardado aparte, en {apartada}.
        </p>
        <div className="botones">
          <button className="principal" onClick={alTerminar}>
            Continuar
          </button>
        </div>
      </>
    );
  }

  if (paso === "otra") {
    return (
      <>
        <Cabecera
          titulo="En este ordenador ya hay una bóveda"
          texto="Es distinta de la de tu cuenta. ¿Qué hacemos con ella?"
        />
        <div className="grupo">
          <Segmentado<"juntar" | "apartar">
            valor={juntar ? "juntar" : "apartar"}
            alCambiar={(v) => setJuntar(v === "juntar")}
            opciones={[
              { valor: "juntar", etiqueta: "Juntarlas" },
              { valor: "apartar", etiqueta: "Solo la de la cuenta" },
            ]}
          />
          {juntar ? (
            <>
              <p className="nota">
                Lo de este ordenador pasa a la cuenta y lo verás en todos.
              </p>
              <CampoClave
                id="cuenta-maestra-local"
                etiqueta="La contraseña de la bóveda de este ordenador"
                medir={false}
                valor={maestraLocal}
                alCambiar={setMaestraLocal}
              />
              <p className="nota">Déjala vacía si es la misma que la de la cuenta.</p>
            </>
          ) : (
            <p className="nota">Te quedas con la de la cuenta tal como está.</p>
          )}
        </div>
        <p className="nota">En los dos casos, la de este ordenador no se borra: se guarda aparte.</p>
        {error && <p className="error">{error}</p>}
        <div className="botones">
          <button className="principal" onClick={resolver} disabled={trabajando}>
            {trabajando ? "Un momento…" : "Seguir"}
          </button>
        </div>
      </>
    );
  }

  return (
    <>
      <Cabecera
        titulo={deNuevo ? "Vuelve a entrar en la cuenta" : "Entrar en tu cuenta"}
        texto={
          deNuevo
            ? "La sesión ha caducado. Escribe tu contraseña para seguir sincronizando."
            : "Tu bóveda de la cuenta se abrirá en este equipo."
        }
      />

      {paso === "datos" ? (
        <div className="grupo">
          <div>
            <label htmlFor="entrar-correo">Tu correo</label>
            <input
              id="entrar-correo"
              type="email"
              autoComplete="email"
              value={correo}
              readOnly={!!correoFijo}
              autoFocus={!correoFijo}
              onChange={(e) => setCorreo(e.target.value)}
              onKeyDown={(e) => e.key === "Enter" && correo && maestra && entrar()}
            />
          </div>
          <CampoClave
            id="entrar-maestra"
            etiqueta="Contraseña maestra"
            conFoco={!!correoFijo}
            medir={false}
            valor={maestra}
            alCambiar={setMaestra}
            alEnviar={() => correo && maestra && entrar()}
          />
        </div>
      ) : (
        <div className="grupo">
          <CampoCodigo
            id="entrar-codigo"
            correo={correo}
            valor={codigo}
            alCambiar={setCodigo}
            alEnviar={confirmar}
          />
        </div>
      )}

      {error && <p className="error">{error}</p>}

      <div className="botones">
        {paso === "datos" ? (
          <button className="principal" onClick={entrar} disabled={!correo || !maestra || trabajando}>
            {trabajando ? "Entrando…" : "Entrar"}
          </button>
        ) : null}
        {paso === "datos" ? (
          <button className="discreto" onClick={alOlvidarla}>
            ¿Has olvidado la contraseña?
          </button>
        ) : (
          <button className="principal" onClick={confirmar} disabled={codigo.length !== 6 || trabajando}>
            {trabajando ? "Comprobando…" : "Confirmar"}
          </button>
        )}
        <button className="discreto" onClick={paso === "datos" ? alVolver : () => setPaso("datos")}>
          Volver
        </button>
      </div>
    </>
  );
}

/**
 * Recuperar la cuenta **sin ningún equipo a mano** (A3): código por correo, la clave
 * de recuperación y una contraseña nueva. Sin la clave de recuperación no hay forma:
 * nosotros no podemos abrir la bóveda.
 */
function RecuperarCuenta({
  correoInicial,
  alTerminar,
  alVolver,
}: {
  correoInicial: string;
  alTerminar: () => void;
  alVolver: () => void;
}) {
  const [paso, setPaso] = useState<"correo" | "clave" | "nueva" | "hecho">("correo");
  const [correo, setCorreo] = useState(correoInicial);
  const [codigo, setCodigo] = useState("");
  const [clave, setClave] = useState("");
  const [nueva, setNueva] = useState("");
  const [repetida, setRepetida] = useState("");
  const [apartada, setApartada] = useState("");
  const [trabajando, setTrabajando] = useState(false);
  const [error, setError] = useState("");
  const nivel = usaNivel(nueva);

  async function hacer(f: () => Promise<void>) {
    setTrabajando(true);
    setError("");
    try {
      await f();
    } catch (e) {
      setError(mensaje(e));
    } finally {
      setTrabajando(false);
    }
  }

  const pedir = () =>
    hacer(async () => {
      await esfinge.empezarRecuperacion(correo);
      setPaso("clave");
    });
  const recuperar = () =>
    hacer(async () => {
      const r = await esfinge.terminarRecuperacion(correo, codigo, clave, nueva).catch((e) => {
        // Los dos se comprueban al final: si falla uno, se vuelve a donde se corrige.
        if (/código|clave de recuperación/i.test(mensaje(e))) setPaso("clave");
        throw e;
      });
      if (r.apartada) {
        setApartada(r.apartada);
        setPaso("hecho");
      } else if (r.hayOtraBoveda) {
        setError("En este ordenador hay otra bóveda. Entra en la cuenta con la contraseña nueva para decidir qué hacer con ella.");
      } else alTerminar();
    });

  const distintas = repetida !== "" && repetida !== nueva;
  const conClave = codigo.length === 6 && clave.trim() !== "";
  const listo = conClave && nueva !== "" && repetida === nueva && (nivel ?? 0) >= 3;
  const volver = () => {
    setError("");
    if (paso === "correo") alVolver();
    else setPaso(paso === "clave" ? "correo" : "clave");
  };

  if (paso === "hecho") {
    return (
      <>
        <Cabecera titulo="Cuenta recuperada" texto="Ya puedes entrar con tu contraseña nueva en todos tus equipos." />
        <p className="nota seleccionable">
          La bóveda que había en este ordenador no se ha borrado: se ha guardado aparte, en {apartada}.
        </p>
        <div className="botones">
          <button className="principal" onClick={alTerminar}>
            Continuar
          </button>
        </div>
      </>
    );
  }

  return (
    <>
      {paso === "nueva" ? (
        <Cabecera
          titulo="Pon una contraseña nueva"
          texto="Tus otros equipos la pedirán al volver a entrar."
        />
      ) : (
        <Cabecera
          titulo="Recuperar tu cuenta"
          texto={
            paso === "correo"
              ? "Con el código que te mandaremos y tu clave de recuperación, pondrás una contraseña nueva."
              : "Con las dos cosas podrás poner una contraseña nueva."
          }
        />
      )}
      <Pasos nombres={["Correo", "Clave", "Contraseña"]} en={{ correo: 0, clave: 1, nueva: 2 }[paso]} />

      <div className="grupo">
        {paso === "correo" && (
          <div>
            <label htmlFor="recuperar-correo">Tu correo</label>
            <input
              id="recuperar-correo"
              type="email"
              autoComplete="email"
              autoFocus
              value={correo}
              onChange={(e) => setCorreo(e.target.value)}
              onKeyDown={(e) => e.key === "Enter" && correo && pedir()}
            />
          </div>
        )}

        {paso === "clave" && (
          <>
            <CampoCodigo id="recuperar-codigo" correo={correo} valor={codigo} alCambiar={setCodigo} />
            <div>
              <label htmlFor="recuperar-clave">Clave de recuperación</label>
              <input
                id="recuperar-clave"
                type="text"
                autoComplete="off"
                spellCheck={false}
                placeholder="ESF-…"
                value={clave}
                onChange={(e) => setClave(e.target.value)}
                onKeyDown={(e) => e.key === "Enter" && conClave && setPaso("nueva")}
              />
              <p className="nota">La que apuntaste al crear la bóveda.</p>
            </div>
          </>
        )}

        {paso === "nueva" && (
          <>
            <CampoClave
              id="recuperar-nueva"
              etiqueta="Contraseña maestra nueva"
              valor={nueva}
              alCambiar={setNueva}
              conFoco
            />
            <HaceFaltaBuena nivel={nivel} />
            <div>
              <label htmlFor="recuperar-nueva-2">Repítela</label>
              <input
                id="recuperar-nueva-2"
                type="password"
                autoComplete="off"
                value={repetida}
                onChange={(e) => setRepetida(e.target.value)}
                onKeyDown={(e) => e.key === "Enter" && listo && recuperar()}
              />
              {distintas && <p className="error">Las dos no coinciden</p>}
            </div>
          </>
        )}
      </div>

      {error && <p className="error">{error}</p>}
      <div className="botones">
        {paso === "correo" ? (
          <button className="principal" onClick={pedir} disabled={!correo || trabajando}>
            {trabajando ? "Mandando…" : "Mandarme el código"}
          </button>
        ) : paso === "clave" ? (
          <button className="principal" onClick={() => setPaso("nueva")} disabled={!conClave}>
            Seguir
          </button>
        ) : (
          <button className="principal" onClick={recuperar} disabled={!listo || trabajando}>
            {trabajando ? "Recuperando…" : "Recuperar la cuenta"}
          </button>
        )}
        <button className="discreto" onClick={volver}>
          Volver
        </button>
      </div>
    </>
  );
}

/**
 * usaNivel pregunta a Go cuánto vale una contraseña (0 muy débil … 4 excelente),
 * con el mismo medidor que el resto de la ventana. Null mientras no contesta.
 */
function usaNivel(clave: string): number | null {
  const [nivel, setNivel] = useState<number | null>(null);
  useEffect(() => {
    if (!clave) {
      setNivel(null);
      return;
    }
    let vigente = true;
    const t = setTimeout(() => {
      esfinge
        .evaluarClave(clave)
        .then((f) => vigente && setNivel(f.nivel))
        .catch(() => {});
    }, 150);
    return () => {
      vigente = false;
      clearTimeout(t);
    };
  }, [clave]);
  return nivel;
}

// ------------------------------------------------------------------ la sincronización a la vista

/**
 * Lo que dice cada estado, en una frase.
 *
 * **Todos los estados que Go puede emitir tienen que estar aquí con su `case`**, y lo
 * vigila `TestLosEstadosDeLaSincroLosEnseñaLaVentana`. El `default` es la red de abajo,
 * no el sitio donde caen los que falten: cuando `sin-acceso` cayó ahí, la ventana decía
 * **«Sin sincronizar»** a alguien a quien acababan de quitarle el acceso a una bóveda
 * compartida —con el mensaje bueno ya llegando de Go, sin enseñarlo—, y lo vio el
 * cliente en su segundo Mac recorriendo la ADR 0052 (2026-10-07).
 */
export function frase(e: EstadoSincro): string {
  switch (e.estado) {
    case "al-dia":
      return e.ultima ? `Sincronizada ${haceCuanto(e.ultima)}` : "Sincronizada";
    case "sincronizando":
      return "Sincronizando…";
    case "sin-conexion":
      return "Sin conexión: se sube al volver";
    case "sin-red":
      return "Sin red: Esfinge tiene la red apagada";
    case "hay-que-entrar":
      return "Hay que volver a entrar en la cuenta";
    case "muchos-borrados":
      return "Parada: los cambios de otro equipo borrarían media bóveda";
    case "sin-acceso":
      // El mensaje lo pone el servidor —«Ya no tienes acceso a esa bóveda.»— y es el
      // que hay que leer: **esa frase es todo lo que explica por qué** se dejó de
      // sincronizar una bóveda que sigue abierta aquí.
      return e.mensaje ?? "Ya no tienes acceso a esta bóveda";
    case "error":
      return e.mensaje ?? "La sincronización ha fallado";
    case "apagada":
      return "Sin sincronizar";
    default:
      return "Sin sincronizar";
  }
}

export function haceCuanto(iso: string): string {
  const segundos = Math.max(0, (Date.now() - new Date(iso).getTime()) / 1000);
  if (segundos < 60) return "hace un momento";
  const minutos = Math.round(segundos / 60);
  if (minutos < 60) return minutos === 1 ? "hace un minuto" : `hace ${minutos} minutos`;
  const horas = Math.round(minutos / 60);
  if (horas < 24) return horas === 1 ? "hace una hora" : `hace ${horas} horas`;
  // Un equipo que no se usa desde el martes salía como «hace 51 horas».
  const dias = Math.round(horas / 24);
  return dias === 1 ? "hace un día" : `hace ${dias} días`;
}

/**
 * usaCuenta trae el estado de la cuenta y lo tiene al día con los avisos de Go.
 *
 * **Y la lectura y el aviso corren una carrera que hay que arbitrar**, que es la
 * trampa de las preferencias (CLAUDE.md) con el estado de la sincronización
 * dentro. Son las dos caras:
 *
 *   - **Un aviso que llega antes de la primera lectura no se puede tirar.** Con
 *     `c` todavía nulo no hay a qué aplicarlo, y `(c ? … : c)` lo soltaba al
 *     suelo. Se guarda y lo recoge la lectura.
 *   - **Una lectura pedida antes de un aviso no puede pisarlo.** Trae el estado
 *     de cuando se pidió, que es el de antes.
 *
 * **Lo que esto NO está demostrado que arregle es el intermitente de
 * «Sincronizada»** que tiró la puerta de la 2.41.0 (`deuda.md`). Encaja con el
 * síntoma y con que dependa de lo rápida que sea la máquina, y se escribió por
 * eso; pero al ir a fijarlo con una prueba que forzara el orden malo, **el rótulo
 * se recuperaba en menos de cuatro segundos con este arbitraje quitado** —por
 * otra vía, seguramente el refresco que dispara `EventoBovedaCambiada`—, o sea
 * que este camino por sí solo no deja el rótulo pegado. La prueba se quitó en vez
 * de dejarla en verde sin vigilar nada. Esto se queda porque **son dos fallos de
 * esta función de todas formas**, no porque cierre aquello.
 */
export function usaCuenta(activo = true): [EstadoCuenta | null, () => void] {
  const [cuenta, setCuenta] = useState<EstadoCuenta | null>(null);
  const avisos = useRef(0);
  const ultimoAviso = useRef<EstadoSincro | null>(null);
  const refrescar = () => {
    const alPedir = avisos.current;
    esfinge
      .estadoDeCuenta()
      .then((c) => {
        const hayAvisoMasNuevo = avisos.current !== alPedir && ultimoAviso.current !== null;
        setCuenta(hayAvisoMasNuevo ? { ...c, sincro: ultimoAviso.current! } : c);
      })
      .catch(() => {});
  };
  useEffect(() => {
    if (activo) refrescar();
  }, [activo]);
  useEffect(
    () =>
      alCambiarLaSincro((sincro) => {
        avisos.current++;
        ultimoAviso.current = sincro;
        setCuenta((c) => (c ? { ...c, sincro } : c));
      }),
    [],
  );
  // La frase «hace N minutos» envejece sola.
  const [, setLatido] = useState(0);
  useEffect(() => {
    const t = setInterval(() => setLatido((n) => n + 1), 30_000);
    return () => clearInterval(t);
  }, []);
  return [cuenta, refrescar];
}

/**
 * usaSincroAlVolver pide una pasada cuando se vuelve a la ventana de Esfinge, como
 * mucho una cada treinta segundos. Es lo natural: se cambia algo en otro equipo, se
 * vuelve a éste, y ya está. **No cuenta como actividad**: SincronizarAhora no toca
 * el reloj del bloqueo.
 */
export function usaSincroAlVolver(conCuenta: boolean) {
  useEffect(() => {
    if (!conCuenta) return;
    let ultima = 0;
    const pedir = () => {
      if (document.visibilityState === "hidden") return;
      const ahora = Date.now();
      if (ahora - ultima < 30_000) return;
      ultima = ahora;
      // Con la bóveda cerrada contesta que no hay nada que sincronizar: da igual.
      esfinge.sincronizarAhora().catch(() => {});
    };
    window.addEventListener("focus", pedir);
    document.addEventListener("visibilitychange", pedir);
    return () => {
      window.removeEventListener("focus", pedir);
      document.removeEventListener("visibilitychange", pedir);
    };
  }, [conCuenta]);
}

/** La línea de la sincronización, en la bóveda. Nada si no hay cuenta. */
export function LineaSincro({ alVolverAEntrar }: { alVolverAEntrar: (correo: string) => void }) {
  const [cuenta] = usaCuenta();
  if (!cuenta || cuenta.modo !== "cuenta") return null;
  const e = cuenta.sincro;
  // **`sin-acceso` va como aviso y no como nota** (ADR 0052): es lo único que explica
  // que una bóveda abierta haya dejado de sincronizar, y leído como una nota al pie
  // pasa por un detalle.
  const mal =
    e.estado === "hay-que-entrar" ||
    e.estado === "error" ||
    e.estado === "muchos-borrados" ||
    e.estado === "sin-acceso";
  return (
    <p className={mal ? "linea-sincro aviso" : "linea-sincro nota"} role="status">
      {frase(e)}
      {e.estado === "hay-que-entrar" && (
        <>
          {" "}
          <button className="discreto" onClick={() => alVolverAEntrar(cuenta.correo ?? "")}>
            Volver a entrar
          </button>
        </>
      )}
      {/* **La parada por muchos borrados tiene salida** (revisión del 2026-09-23).
          La comprobación existía desde la ADR 0038 y no había forma de decir que sí:
          la bóveda se quedaba sin sincronizar, sin subir lo de aquí, y lo único que
          se leía era que estaba parada. */}
      {e.estado === "muchos-borrados" && (
        <>
          {" "}
          <button
            className="discreto"
            onClick={() => {
              esfinge.sincronizarAunqueBorre().catch(() => {});
            }}
          >
            Juntarlo igual
          </button>
        </>
      )}
      {/* **Sincronizar a mano**, sin esperar a la pasada de cada minuto: lo pidió el
          cliente al ver que un cambio entre la aplicación y la extensión tardaba
          hasta un minuto (2.25.2). La pasada sola se queda. */}
      {e.estado !== "hay-que-entrar" && e.estado !== "apagada" && <BotonSincronizar sincro={e} />}
    </p>
  );
}

/**
 * Las dos flechas que giran mientras sincroniza. **Lo pidió el cliente así** con la
 * 2.25.2: un botón con la palabra y sin nada que se moviera no decía si había hecho
 * algo. Gira desde el clic hasta que llega el resultado de esa pasada —una fecha
 * igual o posterior al clic, o un fallo—, y al menos medio segundo, para que se vea
 * aunque vaya rapidísimo. Con «reducir movimiento», no gira: se atenúa.
 */
function BotonSincronizar({ sincro }: { sincro: EstadoSincro }) {
  const [desde, setDesde] = useState<number | null>(null);
  useEffect(() => {
    if (desde === null) return;
    const ultima = sincro.ultima ? Date.parse(sincro.ultima) : 0;
    // **Se escribe al revés: acabada es «ya no está sincronizando»**, en vez de una
    // lista de los estados que cuentan como final. La lista se quedó corta en cuanto
    // llegó `sin-acceso` (ADR 0052): no estaba en ella, así que el botón giraba los
    // veinte segundos del plazo de seguridad y, pulsándolo otra vez, otros veinte — el
    // cliente lo vio como unas flechas girando en bucle. Enumerar los finales obliga a
    // acordarse cada vez que se añade un estado; enumerar el único que sigue, no.
    const acabada =
      sincro.estado !== "sincronizando" &&
      (sincro.estado !== "al-dia" || ultima >= Math.floor(desde / 1000) * 1000);
    const resto = Math.max(0, 500 - (Date.now() - desde));
    // Si no llega nada, se para igual: un botón que gira para siempre miente.
    const t = setTimeout(() => setDesde(null), acabada ? resto : 20_000);
    return () => clearTimeout(t);
  }, [desde, sincro]);
  const girando = desde !== null;
  return (
    <button
      type="button"
      className={girando ? "boton-sincro girando" : "boton-sincro"}
      aria-label="Sincronizar ahora"
      title="Sincronizar ahora"
      aria-busy={girando}
      disabled={girando}
      onClick={() => {
        setDesde(Date.now());
        esfinge.sincronizarAhora().catch(() => setDesde(null));
      }}
    >
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
        <path d="M21 12a9 9 0 0 1-15.5 6.2L3 16" />
        <path d="M3 21v-5h5" />
        <path d="M3 12a9 9 0 0 1 15.5-6.2L21 8" />
        <path d="M21 3v5h-5" />
      </svg>
    </button>
  );
}

/** El grupo de la cuenta en Ajustes. */
export function GrupoCuenta({
  alCrearCuenta,
  alEntrar,
}: {
  alCrearCuenta: () => void;
  alEntrar: (correo?: string, deNuevo?: boolean) => void;
}) {
  const [cuenta, refrescar] = usaCuenta();
  const [error, setError] = useState("");
  const [saliendo, setSaliendo] = useState(false);
  const [maestra, setMaestra] = useState("");
  if (!cuenta) return null;

  async function salir() {
    setError("");
    try {
      await esfinge.salirDeCuenta(maestra);
      setSaliendo(false);
      setMaestra("");
      refrescar();
    } catch (e) {
      setError(mensaje(e));
    }
  }

  if (cuenta.modo !== "cuenta") {
    return (
      <div className="grupo">
        <h2>Cuenta y sincronización</h2>
        <p className="nota">
          Con cuenta estaría en todos tus equipos, cifrada antes de salir de aquí.
        </p>
        <div className="botones">
          <button onClick={alCrearCuenta}>Crear una cuenta</button>
          <button onClick={() => alEntrar()}>Entrar en una cuenta</button>
        </div>
      </div>
    );
  }

  // Los equipos, exportar y borrar necesitan la sesión, que solo existe con la
  // bóveda abierta y sin caducar.
  const conSesion = cuenta.sincro.estado !== "apagada" && cuenta.sincro.estado !== "hay-que-entrar";

  // **En filas, como el resto de Ajustes** (ADR 0082): era la única pestaña con los
  // botones debajo del texto, y cada uno quedaba lejos de lo que hace.
  return (
    <>
      <section className="bloque">
        <TarjetaAjuste
          titulo={<span className="seleccionable">{cuenta.correo}</span>}
          icono="correo"
          nota={
            <>
              <span role="status">{frase(cuenta.sincro)}</span>.{" "}
              {cuenta.sincro.estado === "apagada" && "Se sincroniza con la bóveda abierta. "}
              Sube cifrada: el servidor, en la UE, no puede leerla.
            </>
          }
          control={
            cuenta.sincro.estado === "hay-que-entrar" ? (
              <button onClick={() => alEntrar(cuenta.correo, true)}>Volver a entrar</button>
            ) : (
              <button
                onClick={() => {
                  setError("");
                  esfinge.sincronizarAhora().catch((e) => setError(mensaje(e)));
                }}
                disabled={cuenta.sincro.estado === "apagada"}
              >
                Sincronizar ahora
              </button>
            )
          }
        />
        {error && <p className="error">{error}</p>}

        <TarjetaAjuste
          id="dejar-la-cuenta"
          titulo="Dejar la cuenta en este equipo"
          icono="salir"
          nota="Tu bóveda se queda aquí y deja de sincronizarse."
          control={
            <button
              id="dejar-la-cuenta"
              aria-expanded={saliendo}
              aria-label={saliendo ? "Cancelar y seguir con la cuenta" : "Dejar la cuenta en este equipo…"}
              onClick={() => {
                setSaliendo(!saliendo);
                setMaestra("");
              }}
            >
              {saliendo ? "Cancelar" : "Dejarla…"}
            </button>
          }
        />
        {saliendo && (
          <div className="grupo">
            <CampoClave
              id="salir-maestra"
              etiqueta="Contraseña maestra"
              medir={false}
              valor={maestra}
              alCambiar={setMaestra}
              alEnviar={() => maestra && salir()}
            />
            <div className="botones">
              <button onClick={salir} disabled={!maestra}>
                Dejar la cuenta en este equipo
              </button>
            </div>
          </div>
        )}
      </section>
      {conSesion && <EquiposDeLaCuenta />}
      {/* **Siempre a la vista con cuenta**, aunque sin sesión no se pueda usar: con la
          bóveda cerrada el grupo no salía, y el cliente no encontraba dónde exportar. */}
      <BorrarLaCuenta alBorrar={refrescar} conSesion={conSesion} />
    </>
  );
}

/** Los equipos con la cuenta abierta, y quitarle la sesión a uno (A3). */
function EquiposDeLaCuenta() {
  const [equipos, setEquipos] = useState<EquipoDeCuenta[] | null>(null);
  const [error, setError] = useState("");
  const traer = () => {
    esfinge
      .dispositivosDeCuenta()
      .then(setEquipos)
      .catch((e) => setError(mensaje(e)));
  };
  useEffect(traer, []);

  async function olvidar(e: EquipoDeCuenta) {
    setError("");
    try {
      await esfinge.olvidarDispositivo(e.id);
      traer();
    } catch (err) {
      setError(mensaje(err));
    }
  }

  return (
    <section className="bloque titulada">
      <header className="bloque-cabecera">
        <div>
          <h3>Equipos con tu cuenta</h3>
        </div>
      </header>
      {equipos === null ? (
        <p className="nota">Cargando…</p>
      ) : (
        equipos.map((e) => (
          <TarjetaAjuste
            key={e.id}
            elemento
            titulo={e.nombre}
            nota={e.actual ? "Este equipo" : `Usado ${haceCuanto(e.visto)}`}
            control={
              e.actual ? null : (
                <button aria-label={`Olvidar ${e.nombre}`} onClick={() => olvidar(e)}>
                  Olvidar
                </button>
              )
            }
          />
        ))
      )}
      <p className="nota">
        Al olvidar uno tendrá que volver a entrar. Lo que ya tenga en su disco se queda allí,
        cifrado.
      </p>
      {error && <p className="error">{error}</p>}
    </section>
  );
}

/** Exportar lo que hay de la cuenta y borrarla del servidor (A3). */
function BorrarLaCuenta({ alBorrar, conSesion }: { alBorrar: () => void; conSesion: boolean }) {
  const [paso, setPaso] = useState<"nada" | "codigo">("nada");
  const [codigo, setCodigo] = useState("");
  const [maestra, setMaestra] = useState("");
  const [exportado, setExportado] = useState("");
  const [trabajando, setTrabajando] = useState(false);
  const [error, setError] = useState("");

  async function hacer(f: () => Promise<void>) {
    setTrabajando(true);
    setError("");
    try {
      await f();
    } catch (e) {
      setError(mensaje(e));
    } finally {
      setTrabajando(false);
    }
  }

  return (
    <section className="bloque titulada">
      <header className="bloque-cabecera">
        <div>
          <h3>Tus datos en el servidor</h3>
        </div>
      </header>
      <TarjetaAjuste
        id="exportar-la-cuenta"
        titulo="Exportar los datos de la cuenta"
        icono="descargar"
        nota={conSesion ? "Lo que tenemos de ti en el servidor." : "Abre antes la bóveda."}
        control={
          <button
            id="exportar-la-cuenta"
            aria-label="Exportar los datos de la cuenta…"
            onClick={() =>
              hacer(async () => {
                const donde = await esfinge.exportarDatosDeCuenta();
                if (donde) setExportado(donde);
              })
            }
            disabled={trabajando || !conSesion}
          >
            Exportar…
          </button>
        }
      />
      {exportado && <p className="exito seleccionable">Guardado en {exportado}</p>}

      {/* El rótulo no acciona el botón: el primer paso ya manda un correo. */}
      <TarjetaAjuste
        titulo="Borrar la cuenta"
        icono="borrar-cuenta"
        nota={
          conSesion
            ? "Se borra del servidor. La bóveda de tus equipos se queda."
            : "Abre antes la bóveda."
        }
        control={
          paso === "nada" ? (
            <button
              className="peligro"
              aria-label="Borrar la cuenta…"
              onClick={() =>
                hacer(async () => {
                  await esfinge.pedirCodigoParaBorrarCuenta();
                  setPaso("codigo");
                })
              }
              disabled={trabajando || !conSesion}
            >
              Borrar…
            </button>
          ) : (
            <button aria-label="Cancelar y no borrar la cuenta" onClick={() => setPaso("nada")}>
              Cancelar
            </button>
          )
        }
      />
      {paso === "codigo" && (
        <div className="grupo">
          <p className="aviso">
            <strong>No tiene vuelta atrás.</strong> Se borra del servidor todo lo tuyo. La bóveda
            de tus equipos se queda donde está, sin sincronizarse.
          </p>
          <div>
            <label htmlFor="borrar-codigo">Código que te ha llegado al correo</label>
            <input
              id="borrar-codigo"
              type="text"
              inputMode="numeric"
              autoComplete="one-time-code"
              maxLength={7}
              value={codigo}
              onChange={(e) => setCodigo(e.target.value.replace(/[^\d]/g, ""))}
            />
          </div>
          <CampoClave id="borrar-maestra" etiqueta="Contraseña maestra" medir={false} valor={maestra} alCambiar={setMaestra} />
          <div className="botones">
            <button
              onClick={() =>
                hacer(async () => {
                  await esfinge.borrarCuenta(maestra, codigo);
                  setPaso("nada");
                  alBorrar();
                })
              }
              disabled={codigo.length !== 6 || !maestra || trabajando}
            >
              {trabajando ? "Borrando…" : "Borrar la cuenta del servidor"}
            </button>
          </div>
        </div>
      )}
      {error && <p className="error">{error}</p>}
    </section>
  );
}

function mensaje(e: unknown): string {
  if (e instanceof Error) return e.message;
  return String(e);
}
