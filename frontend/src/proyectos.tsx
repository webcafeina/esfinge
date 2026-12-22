// El apartado «Proyectos»: una bóveda por cliente (ADR 0050).
//
// Lo que esta pantalla tiene que decir y es fácil olvidar, porque no se ve
// mirándola:
//
//   - **Un proyecto no tiene clave de recuperación propia.** Quien ha creado una
//     bóveda antes espera la ceremonia de la clave —pantalla entera, insistiendo en
//     que se apunte—, así que su ausencia sin explicar parece un olvido o un fallo.
//     Lo dice el formulario de crear, **antes** de crear.
//   - ~~**Lo que se guarde aquí todavía no sale de este equipo.**~~ Lo decía un aviso
//     en esta pantalla mientras la sincronización no estuvo desplegada. **Desde el
//     2026-10-02 sincronizan**, y el aviso se quitó: un texto que miente en la
//     pantalla donde alguien decide guardar algo es peor que no decir nada. Lo vio el
//     cliente leyéndolo en su Mac el mismo día del despliegue.
//   - ~~**Volver a la bóveda personal pide la contraseña maestra.**~~ **Ya no, desde el
//     2026-10-05**: vuelve abierta. Lo de antes se justificaba diciendo que la personal
//     no puede quedarse abierta por detrás —dos bóvedas a la vez es lo que se descartó—
//     y eso valía para tenerlas abiertas *a la vez*, no para abrir una **después** de
//     cerrar la otra. Lo preguntó el cliente viendo que «Cerrar la bóveda» y «Salir del
//     proyecto» hacían exactamente lo mismo. Ahora **salir** devuelve la tuya abierta y
//     lleva a esta lista; **cerrar** cierra todo y olvida la clave.
//
// Y una cosa que esta pantalla **no** hace: enseñar nombres con la bóveda cerrada.
// No es una decisión de aquí — es que no los tiene, porque viven dentro del cuerpo
// cifrado de la bóveda personal.

import { useCallback, useEffect, useState } from "react";
import { esfinge, type CompartidaEnLaLista, type Proyecto, type QuienTieneAcceso } from "./puente";
import { HuellaGrande, Icono, MenuDeFila, TarjetaAjuste, type OrdenDeFila } from "./componentes";
import { Ceremonia } from "./boveda";

export function Proyectos({
  activo,
  alEntrar,
  proyectoAbierto,
  mirandoElAcceso,
  alMirarElAcceso,
  alPedirLaCuenta,
}: {
  /** Si la sección está a la vista: se recarga al entrar, como el historial. */
  activo: boolean;
  /** Se llama al conmutar, para llevar a la bóveda. */
  alEntrar: () => void;
  /**
   * Lleva a Ajustes → Cuenta, que es donde se compara la huella de un servidor.
   *
   * **Es el camino inverso del de «Quién tiene acceso…»**, y por la misma razón que
   * está escrita ahí (2026-10-06): la pieza vive donde le toca y *ahí no es donde se
   * busca*. Decirle a alguien «ve a Ajustes → Cuenta» en un aviso es dictarle una ruta;
   * el cliente recorrió esto entero el 2026-11-09 y dijo que no era nada intuitivo.
   */
  alPedirLaCuenta: () => void;
  /** El nombre del proyecto abierto, o vacío si lo abierto es la bóveda personal. */
  proyectoAbierto: string;
  /** Se está mirando quién tiene acceso a él, que es una pantalla y no un desplegable. */
  mirandoElAcceso: boolean;
  alMirarElAcceso: (v: boolean) => void;
}) {
  const [lista, setLista] = useState<Proyecto[] | null>(null);
  const [cerrada, setCerrada] = useState(false);
  const [error, setError] = useState("");
  const [busca, setBusca] = useState("");
  const [creando, setCreando] = useState(false);
  const [nombre, setNombre] = useState("");
  const [trabajando, setTrabajando] = useState(false);
  const [renombrando, setRenombrando] = useState("");
  const [otroNombre, setOtroNombre] = useState("");
  const [verArchivados, setVerArchivados] = useState(false);
  const [bajando, setBajando] = useState("");
  // Qué proyecto tiene desplegado «Al acabar…». Lo de terminar un proyecto se usa
  // una vez en su vida, así que no ocupa sitio en la fila del día a día.
  const [alAcabar, setAlAcabar] = useState("");
  // La clave de recuperación de una bóveda recién entregada: se enseña **una vez**
  // con la ceremonia de siempre y no se puede volver a pedir.
  const [entregada, setEntregada] = useState("");
  // Lo que me han compartido (ADR 0052). Lo trae la misma recarga que los proyectos.
  const [compartidas, setCompartidas] = useState<CompartidaEnLaLista[]>([]);
  // Si este equipo está en una cuenta. **Sin ella no se archiva**: archivar borra la
  // copia de aquí, y sería la única.
  const [conCuenta, setConCuenta] = useState(false);

  const recargar = useCallback(async () => {
    // **Se mira si hay bóveda abierta antes de pedir la lista.** No es una
    // optimización: pedirla con la bóveda cerrada es un error seguro, y un error
    // seguro deja un 400 en la consola del navegador —que es ruido en el sitio donde
    // se mira cuando algo va mal— y en la ventana, un viaje al puente para nada.
    // Es la regla de `ExportarLlaves`: lo que hace falta para decidir se mira antes
    // de pedirle a alguien que decida.
    try {
      const e = await esfinge.estadoBoveda();
      if (!e.abierta) {
        setLista(null);
        setCerrada(true);
        return;
      }
      setLista(await esfinge.proyectos());
      // **Y lo compartido, en la misma pasada.** Pedirlo aparte desde su componente
      // significaba pedirlo también con la bóveda cerrada, y eso es un 400 seguro en
      // la consola: el mismo fallo que ya costó una vuelta con `POST /api/Proyectos`
      // el 2026-10-02. Lo que la pantalla necesita para dibujar va en lo que ya pide.
      setCompartidas(await esfinge.compartidas());
      setConCuenta((await esfinge.estadoDeCuenta()).modo === "cuenta");
      setCerrada(false);
      setError("");
    } catch (e) {
      setLista(null);
      setCerrada(true);
    }
  }, []);

  useEffect(() => {
    if (activo) void recargar();
  }, [activo, recargar]);

  // **La clave de recuperación de lo entregado, a pantalla completa y una sola
  // vez.** Es la misma ceremonia que al crear una bóveda, sin tocarla: quien reciba
  // el fichero la necesita tanto como su contraseña, y aquí no hay «vuélvemela a
  // enseñar».
  if (entregada) {
    return <Ceremonia clave={entregada} nueva={true} alSeguir={() => setEntregada("")} />;
  }

  if (cerrada) {
    return (
      <div className="panel">
        <p className="aviso">
          Abre tu bóveda: sus nombres viven dentro, cifrados.
        </p>
      </div>
    );
  }

  // **Solo con un proyecto abierto**, y no es una limitación de la pantalla: dar acceso
  // escribe una ranura en el fichero de ese proyecto, y lo que lo sube es la
  // sincronización de la bóveda abierta. Al salir del proyecto, esto se va con él.
  if (mirandoElAcceso && proyectoAbierto !== "") {
    return (
      <ElAcceso
        key={proyectoAbierto}
        nombre={proyectoAbierto}
        esMia={(lista ?? []).some((p) => p.activo)}
        activo={activo}
        alVolver={() => alMirarElAcceso(false)}
        alPedirLaCuenta={alPedirLaCuenta}
      />
    );
  }

  const vivos = (lista ?? []).filter((p) => !p.archivado);
  const archivados = (lista ?? []).filter((p) => p.archivado);
  const filtra = (p: Proyecto) => p.nombre.toLowerCase().includes(busca.trim().toLowerCase());
  const visibles = vivos.filter(filtra);

  async function crear() {
    const n = nombre.trim();
    if (!n) return;
    setTrabajando(true);
    setError("");
    try {
      await esfinge.crearProyecto(n);
      setNombre("");
      setCreando(false);
      await recargar();
    } catch (e) {
      setError(mensaje(e));
    } finally {
      setTrabajando(false);
    }
  }

  async function entrar(ref: string) {
    setError("");
    try {
      await esfinge.abrirProyecto(ref);
      alEntrar();
    } catch (e) {
      setError(mensaje(e));
    }
  }

  async function bajar(ref: string) {
    setBajando(ref);
    setError("");
    try {
      await esfinge.bajarProyecto(ref);
      await recargar();
    } catch (e) {
      setError(mensaje(e));
    } finally {
      setBajando("");
    }
  }

  async function archivar(ref: string, si: boolean) {
    setError("");
    try {
      await esfinge.archivarProyecto(ref, si);
      setAlAcabar("");
      await recargar();
    } catch (e) {
      setError(mensaje(e));
    }
  }

  // **Y lo archivado vuelve.** Go lo sabía hacer desde el principio y aquí no había
  // ningún botón, así que archivar era un camino de ida (2026-12-17). Son dos pasos:
  // si el de bajar falla, el proyecto ya está otra vez en la lista, con su «Bajar a este
  // equipo» al lado para cuando haya red.
  async function recuperar(ref: string) {
    setBajando(ref);
    setError("");
    try {
      await esfinge.archivarProyecto(ref, false);
      await esfinge.bajarProyecto(ref);
    } catch (e) {
      setError(mensaje(e));
    } finally {
      setBajando("");
      await recargar();
    }
  }

  async function renombrar(ref: string) {
    const n = otroNombre.trim();
    if (!n) return;
    setError("");
    try {
      await esfinge.renombrarProyecto(ref, n);
      setRenombrando("");
      await recargar();
    } catch (e) {
      setError(mensaje(e));
    }
  }

  // Lo que hay detrás de «•••». Solo sale lo que se puede hacer con ésa.
  const ordenesDe = (p: Proyecto): OrdenDeFila[] => [
    ...(p.activo
      ? [{ rotulo: "Quién tiene acceso…", hacer: () => alMirarElAcceso(true) }]
      : [{ rotulo: "Abrir", hacer: () => void entrar(p.ref) }]),
    {
      rotulo: "Cambiar el nombre…",
      hacer: () => {
        setRenombrando(p.ref);
        setOtroNombre(p.nombre);
      },
    },
    { rotulo: "Al acabar…", hacer: () => setAlAcabar(p.ref) },
  ];

  return (
    <div className="panel">
      {/* Buscar y crear en una línea, como en la bóveda. La explicación de qué es esto
          sale solo cuando no hay ninguno, que es cuando hace falta. */}
      <div className="boveda-barra">
        {vivos.length > 2 && (
          <input
            id="proyecto-buscar"
            type="text"
            value={busca}
            placeholder="Buscar"
            aria-label="Buscar un proyecto"
            onChange={(e) => setBusca(e.target.value)}
          />
        )}
        <span className="crece" />
        {!creando && (
          <button className={vivos.length === 0 ? "principal" : undefined} onClick={() => setCreando(true)}>
            Nuevo proyecto
          </button>
        )}
      </div>

      {error && <p className="error">{error}</p>}

      {creando && (
        <div className="grupo">
          <div>
            <label htmlFor="proyecto-nombre">Nombre</label>
            <input
              id="proyecto-nombre"
              type="text"
              autoComplete="off"
              autoFocus
              value={nombre}
              onChange={(e) => setNombre(e.target.value)}
              onKeyDown={(e) => e.key === "Enter" && nombre.trim() !== "" && crear()}
            />
          </div>

          {/* **La ausencia de la ceremonia, explicada antes de crear.** */}
          <p className="nota">
            Se abre con tu misma contraseña maestra, así que{" "}
            <strong>no tiene clave de recuperación propia</strong>: la de tu bóveda la recupera igual.
          </p>

          <div className="botones">
            <button className="principal" onClick={crear} disabled={nombre.trim() === "" || trabajando}>
              {trabajando ? "Creando…" : "Crear"}
            </button>
            <button
              className="discreto"
              onClick={() => {
                setCreando(false);
                setNombre("");
                setError("");
              }}
            >
              Cancelar
            </button>
          </div>
        </div>
      )}

      {lista != null && vivos.length === 0 && !creando && (
        <p className="nota">
          Una bóveda por proyecto o por cliente: guarda lo mismo que la tuya y se entrega entera al
          acabar.
        </p>
      )}

      {vivos.length > 0 && visibles.length === 0 && (
        <p className="nota">Ningún proyecto se llama así.</p>
      )}

      {visibles.length > 0 && (
        <ul className="proyectos">
          {visibles.map((p) => (
            <li key={p.ref} data-activo={p.activo ? "si" : undefined}>
              {renombrando === p.ref ? (
                <div className="renombrar">
                  <label htmlFor={`renombrar-${p.ref}`}>Nombre</label>
                  <input
                    id={`renombrar-${p.ref}`}
                    type="text"
                    autoComplete="off"
                    autoFocus
                    value={otroNombre}
                    onChange={(e) => setOtroNombre(e.target.value)}
                    onKeyDown={(e) => e.key === "Enter" && otroNombre.trim() !== "" && renombrar(p.ref)}
                  />
                  <button
                    className="principal"
                    onClick={() => renombrar(p.ref)}
                    disabled={otroNombre.trim() === ""}
                  >
                    Guardar
                  </button>
                  <button className="discreto" onClick={() => setRenombrando("")}>
                    Cancelar
                  </button>
                </div>
              ) : (
                <>
                  <button
                    className="abrir-proyecto"
                    onClick={() => entrar(p.ref)}
                    disabled={!p.enEsteEquipo || p.activo}
                    title={p.activo ? "Es la bóveda que estás usando" : undefined}
                  >
                    <Icono nombre="proyectos" />
                    {/* El punto va `aria-hidden`: lo que dice ya lo dice su renglón. */}
                    <DosLineas nombre={p.nombre} estado={segundaLinea(p)} activo={p.activo} />
                  </button>
                  {/* **Un proyecto dormido se baja desde aquí.** Sin este botón, un
                      equipo nuevo ve sus proyectos en la lista y no puede abrir
                      ninguno, que es peor que no verlos. */}
                  {!p.enEsteEquipo ? (
                    <button className="discreto" onClick={() => bajar(p.ref)} disabled={bajando === p.ref}>
                      {bajando === p.ref ? "Bajando…" : "Bajar a este equipo"}
                    </button>
                  ) : (
                    <MenuDeFila nombre={p.nombre} ordenes={ordenesDe(p)} />
                  )}
                </>
              )}
              {alAcabar === p.ref && (
                <AlAcabarElProyecto
                  proyecto={p}
                  conCuenta={conCuenta}
                  alCerrar={() => setAlAcabar("")}
                  alEntregar={(clave) => {
                    setAlAcabar("");
                    setEntregada(clave);
                  }}
                  alArchivar={() => archivar(p.ref, true)}
                  alBorrar={async () => {
                    setAlAcabar("");
                    await recargar();
                  }}
                  alFallar={setError}
                />
              )}
            </li>
          ))}
        </ul>
      )}

      {/* **Lo que me han compartido va en su propio grupo**, no mezclado con lo mío
          (ADR 0052): no son proyectos míos, no se entregan, no se borran del
          servidor y a algunos solo puedo mirarlos. Mezclarlos obligaría a explicar
          en cada fila de qué clase es. */}
      <CompartidasConmigo lista={compartidas} alEntrar={alEntrar} alFallar={setError} alCambiar={recargar} />

      {archivados.length > 0 && (
        <div className="archivados">
          <button className="discreto" onClick={() => setVerArchivados((v) => !v)}>
            {verArchivados ? "Ocultar los archivados" : `Archivados (${archivados.length})`}
          </button>
          {verArchivados && (
            <ul className="proyectos">
              {archivados.filter(filtra).map((p) => (
                <li key={p.ref}>
                  <button
                    className="abrir-proyecto"
                    onClick={() => entrar(p.ref)}
                    disabled={!p.enEsteEquipo}
                  >
                    <Icono nombre="proyectos" />
                    <DosLineas nombre={p.nombre} estado={segundaLinea(p)} />
                  </button>
                  <button className="discreto" onClick={() => recuperar(p.ref)} disabled={bajando === p.ref}>
                    {bajando === p.ref ? "Recuperando…" : "Recuperar"}
                  </button>
                </li>
              ))}
            </ul>
          )}
        </div>
      )}
    </div>
  );
}

/** El nombre entero arriba y su estado debajo (ADR 0083). */
function DosLineas({ nombre, estado, activo = false }: { nombre: string; estado: string; activo?: boolean }) {
  return (
    <span className="dos-lineas">
      <span className="nombre">{nombre}</span>
      <span className="estado">
        {activo && <span className="punto-activa" aria-hidden="true" />}
        {estado}
      </span>
    </span>
  );
}

/**
 * La segunda línea de una fila dice **lo que la distingue**, en este orden: si no
 * está aquí, si es la que se está usando, y cuándo se abrió por última vez.
 *
 * «Dormido en este equipo» no se escribe como un error, porque no lo es: el proyecto
 * existe y este ordenador no tiene su fichero todavía.
 */
function segundaLinea(p: Proyecto): string {
  if (!p.enEsteEquipo) return "Dormido en este equipo";
  if (p.activo) return "La estás usando";
  if (p.usado) return `Abierta ${cuando(p.usado)}`;
  return "Sin abrir todavía";
}

function cuando(iso: string): string {
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return "alguna vez";
  const dias = Math.floor((Date.now() - d.getTime()) / 86_400_000);
  if (dias <= 0) return "hoy";
  if (dias === 1) return "ayer";
  if (dias < 30) return `hace ${dias} días`;
  // **En español, no en el idioma del sistema.** Esfinge habla español y nada
  // más, así que una fecha en formato de otro sitio —«11/20, 10:55 AM»— no es
  // adaptarse a nadie: es una pantalla a medias. Lo mismo que ya hacía
  // `compartir.tsx`, que era el único de los cinco que lo decía.
  return d.toLocaleDateString("es-ES");
}

function mensaje(e: unknown): string {
  return (e instanceof Error ? e.message : String(e)).replace(/^Error:\s*/, "");
}

/**
 * Llevar una entrada a otra bóveda (ADR 0050, E3).
 *
 * Se elige el destino de una lista y se decide **mover o copiar**, y las dos cosas
 * se dicen con esas palabras porque no significan lo mismo: copiar deja dos
 * contraseñas que a partir de ahí se cambian por separado.
 *
 * Lo que no se ve y hay que decir: **el secreto no cruza el puente**. La ventana
 * manda dos identificadores y Go hace el viaje por dentro.
 */
export function LlevarEntrada({
  id,
  titulo,
  alVolver,
  alHecho,
}: {
  id: string;
  titulo: string;
  alVolver: () => void;
  /** Se llama cuando la entrada ya no está aquí, para rehacer la lista. */
  alHecho: (dicho: string) => void;
}) {
  const [lista, setLista] = useState<Proyecto[] | null>(null);
  const [activa, setActiva] = useState("");
  const [error, setError] = useState("");
  const [trabajando, setTrabajando] = useState(false);
  // A cuál va. `null` es que no se ha elegido; la personal es la cadena vacía.
  const [elegido, setElegido] = useState<string | null>(null);

  useEffect(() => {
    void (async () => {
      try {
        const [e, l] = await Promise.all([esfinge.estadoBoveda(), esfinge.proyectos()]);
        setActiva(e.proyecto);
        setLista(l);
      } catch (e) {
        setError(mensaje(e));
      }
    })();
  }, []);

  // Los destinos posibles: las bóvedas que están en este equipo y no son ésta.
  // La personal entra en la lista **solo si no es la activa**.
  const destinos: { ref: string; nombre: string }[] = [
    ...(activa !== "" ? [{ ref: "", nombre: "Tu bóveda" }] : []),
    ...(lista ?? [])
      .filter((p) => p.ref !== activa && p.enEsteEquipo && !p.archivado)
      .map((p) => ({ ref: p.ref, nombre: p.nombre })),
  ];

  // Con un solo sitio adonde ir no hay nada que elegir.
  const destino = destinos.length === 1 ? destinos[0] : destinos.find((d) => d.ref === elegido);

  async function llevar(copiar: boolean) {
    if (!destino) return;
    const { ref, nombre } = destino;
    setTrabajando(true);
    setError("");
    try {
      await esfinge.llevarAOtraBoveda(id, ref, copiar);
      alHecho(
        copiar
          ? `«${titulo}» también está ahora en ${nombre}.`
          : `«${titulo}» se ha ido a ${nombre}. Aquí queda en la papelera 30 días.`,
      );
    } catch (e) {
      setError(mensaje(e));
      setTrabajando(false);
    }
  }

  return (
    <div className="panel">
      <div className="boveda-barra">
        <button onClick={alVolver}>← Volver</button>
      </div>

      <h2>Llevar «{titulo}» a otra bóveda</h2>
      <p className="nota">La contraseña no sale de Esfinge.</p>

      {error && <p className="error">{error}</p>}

      {lista != null && destinos.length === 0 && (
        <p className="nota">
          No hay otra bóveda aquí. Crea una en «Proyectos» o baja una dormida.
        </p>
      )}

      {destinos.length > 0 && (
        <>
          <ul className="proyectos" role="radiogroup" aria-label="A qué bóveda">
            {destinos.map((d) => (
              <li key={d.ref || "personal"} role="none" data-elegida={destino === d ? "si" : undefined}>
                {/* Un botón de opción de verdad, escondido: trae las flechas y el
                    espacio sin escribirlos. Lo que se ve es la marca. */}
                <label className="elegible">
                  <input
                    type="radio"
                    name="destino"
                    checked={destino === d}
                    disabled={trabajando}
                    onChange={() => setElegido(d.ref)}
                  />
                  <Icono nombre={d.ref === "" ? "boveda" : "proyectos"} />
                  <span className="nombre">{d.nombre}</span>
                  <span className="marca-elegida" aria-hidden="true">
                    ✓
                  </span>
                </label>
              </li>
            ))}
          </ul>
          <div className="botones">
            <button className="principal" onClick={() => llevar(false)} disabled={!destino || trabajando}>
              {destino ? `Mover a ${destino.nombre}` : "Mover"}
            </button>
            <button onClick={() => llevar(true)} disabled={!destino || trabajando}>
              Dejar una copia
            </button>
          </div>
          <p className="nota">Al moverla, aquí queda en la papelera 30 días.</p>
        </>
      )}
    </div>
  );
}

/**
 * Lo que se hace con un proyecto **cuando se acaba** (ADR 0051): entregárselo al
 * cliente, archivarlo o borrarlo.
 *
 * Va detrás del «•••» y no en la fila porque esto se usa una vez en la vida de
 * un proyecto, y porque las tres son decisiones: una entrega una copia de todas
 * sus contraseñas, otra se lleva el fichero de este equipo y la tercera no tiene
 * vuelta atrás.
 */
function AlAcabarElProyecto({
  proyecto,
  conCuenta,
  alCerrar,
  alEntregar,
  alArchivar,
  alBorrar,
  alFallar,
}: {
  proyecto: Proyecto;
  /** Sin cuenta no se puede archivar: la copia de aquí es la única. */
  conCuenta: boolean;
  alCerrar: () => void;
  /** Recibe la clave de recuperación de lo entregado, para la ceremonia. */
  alEntregar: (clave: string) => void;
  alArchivar: () => void;
  alBorrar: () => void;
  alFallar: (mensaje: string) => void;
}) {
  const [que, setQue] = useState<"" | "entregar" | "borrar">("");
  const [clave, setClave] = useState("");
  const [trabajando, setTrabajando] = useState(false);

  async function entregar() {
    setTrabajando(true);
    try {
      alEntregar(await esfinge.entregarProyecto(proyecto.ref, clave));
      setClave("");
    } catch (e) {
      alFallar(mensaje(e));
    } finally {
      setTrabajando(false);
    }
  }

  async function borrar() {
    setTrabajando(true);
    try {
      await esfinge.borrarProyecto(proyecto.ref, clave);
      setClave("");
      alBorrar();
    } catch (e) {
      alFallar(mensaje(e));
    } finally {
      setTrabajando(false);
    }
  }

  if (que === "entregar") {
    return (
      <div className="al-acabar">
        <h3>Entregar «{proyecto.nombre}»</h3>
        <p className="nota">
          Una copia con la contraseña que le pongas. A partir de ahí es suya.
        </p>
        <label htmlFor={`entregar-${proyecto.ref}`}>Contraseña para quien la reciba</label>
        <input
          id={`entregar-${proyecto.ref}`}
          type="password"
          autoComplete="off"
          autoFocus
          value={clave}
          onChange={(e) => setClave(e.target.value)}
        />
        {clave !== "" && clave.length < MINIMO && <p className="nota">Al menos {MINIMO} caracteres</p>}
        <p className="aviso">
          <strong>Dísela por otro camino</strong>, no en el mismo correo que el fichero.
        </p>
        <div className="botones">
          <button className="principal" onClick={entregar} disabled={clave.length < MINIMO || trabajando}>
            {trabajando ? "Entregando…" : "Elegir dónde guardarla"}
          </button>
          <button className="discreto" onClick={() => setQue("")}>
            Cancelar
          </button>
        </div>
      </div>
    );
  }

  if (que === "borrar") {
    return (
      <div className="al-acabar">
        <h3>Borrar «{proyecto.nombre}»</h3>
        {/* **Lo único irreversible que hay aquí**, y se dice con todas las letras
            antes de pedir nada: no va a la papelera, no está en otro equipo y no se
            puede recuperar con la clave de recuperación. */}
        <p className="aviso">
          <strong>Esto no se puede deshacer.</strong> Se borra de todas partes, con lo que tenga
          dentro. Si quieres conservarla, entrégala antes.
        </p>
        <label htmlFor={`borrar-${proyecto.ref}`}>Tu contraseña maestra</label>
        <input
          id={`borrar-${proyecto.ref}`}
          type="password"
          autoComplete="off"
          autoFocus
          value={clave}
          onChange={(e) => setClave(e.target.value)}
        />
        <div className="botones">
          <button className="peligro" onClick={borrar} disabled={clave === "" || trabajando}>
            {trabajando ? "Borrando…" : "Borrarla para siempre"}
          </button>
          <button className="discreto" onClick={() => setQue("")}>
            Cancelar
          </button>
        </div>
      </div>
    );
  }

  // Las tres, cada una con lo que hace al lado: las tres tienen consecuencias y antes solo
  // se explicaba archivar.
  return (
    <div className="al-acabar">
      <TarjetaAjuste
        elemento
        titulo="Entregársela al cliente"
        nota="Un fichero con la contraseña que le pongas. La tuya se queda."
        control={
          <button aria-label="Entregársela al cliente…" onClick={() => setQue("entregar")}>
            Entregar…
          </button>
        }
      />
      <TarjetaAjuste
        elemento
        titulo="Archivarla"
        nota={
          conCuenta ? (
            <>
              Sale de la lista y <strong>se borra de este ordenador</strong>. Sigue en tu cuenta y se
              recupera cuando quieras.
            </>
          ) : (
            <>
              Necesita una cuenta: <strong>aquí está la única copia</strong>.
            </>
          )
        }
        control={
          <button aria-label="Archivarla" onClick={alArchivar} disabled={!conCuenta}>
            Archivar
          </button>
        }
      />
      <TarjetaAjuste
        elemento
        titulo="Borrarla"
        nota="Se borra de todas partes y no se puede deshacer."
        control={
          <button className="peligro" aria-label="Borrarla…" onClick={() => setQue("borrar")}>
            Borrar…
          </button>
        }
      />
      <div className="botones">
        <button className="discreto" onClick={alCerrar}>
          Cerrar
        </button>
      </div>
    </div>
  );
}

/** El mismo mínimo que al crear una bóveda. */
const MINIMO = 10;


/**
 * Las bóvedas de otras personas a las que tengo acceso (ADR 0052).
 *
 * Tres cosas que esta lista tiene que decir y que no se ven mirándola:
 *
 *   - **De quién es cada una.** Una bóveda compartida se parece a un proyecto propio
 *     y no lo es: no se entrega, no se borra del servidor y a veces solo se mira.
 *   - **Si solo puedo verla**, antes de entrar. Enterarse al ir a guardar es la regla
 *     que costó `ExportarLlaves`: lo que hace falta para decidir se mira antes.
 *   - **Que dejar de verla no se la quita a nadie más.** Es mi lista, no la suya.
 */
function CompartidasConmigo({
  lista,
  alEntrar,
  alFallar,
  alCambiar,
}: {
  /** **La trae el padre**, en la misma pasada que los proyectos. Pidiéndola aquí se
   * pedía también con la bóveda cerrada, y eso es un 400 en la consola: el fallo que
   * ya costó una vuelta con `POST /api/Proyectos`. */
  lista: CompartidaEnLaLista[];
  alEntrar: () => void;
  alFallar: (m: string) => void;
  alCambiar: () => void | Promise<void>;
}) {
  const [trabajando, setTrabajando] = useState("");

  if (lista.length === 0) return null;

  async function entrar(c: CompartidaEnLaLista) {
    setTrabajando(c.dueno + c.ref);
    try {
      if (!c.enEsteEquipo) await esfinge.bajarCompartida(c.dueno, c.ref);
      await esfinge.abrirCompartida(c.dueno, c.ref);
      alEntrar();
    } catch (e) {
      alFallar(mensaje(e));
    } finally {
      setTrabajando("");
    }
  }

  async function quitar(c: CompartidaEnLaLista) {
    try {
      await esfinge.dejarDeVerCompartida(c.dueno, c.ref);
      await alCambiar();
    } catch (e) {
      alFallar(mensaje(e));
    }
  }

  return (
    <div className="compartidas">
      <h3>Compartido conmigo</h3>
      <ul className="proyectos">
        {lista.map((c) => (
          <li key={c.dueno + c.ref} className={c.retirada ? "retirada" : undefined}>
            {/* **Una retirada ya no es una bóveda: es el aviso de una que se fue**
                (ADR 0053). No se puede pulsar —el fichero no está— y dice qué pasó y
                cuándo. Sin la fila no habría forma de contar cuál era. */}
            {c.retirada ? (
              <>
                <span className="abrir-proyecto">
                  <Icono nombre="proyectos" />
                  <DosLineas
                    nombre={c.nombre}
                    estado={`Te quitaron el acceso ${cuando(c.retirada)}. Su copia se ha borrado de este equipo.`}
                  />
                </span>
                <button className="discreto" onClick={() => void quitar(c)}>
                  Quitarla de la lista
                </button>
              </>
            ) : (
              <>
                <button className="abrir-proyecto" onClick={() => entrar(c)} disabled={trabajando !== ""}>
                  {/* El mismo glifo que un proyecto propio, **a propósito**: es un
                      proyecto, de otra persona. Lo que lo distingue va en el texto. */}
                  <Icono nombre="proyectos" />
                  <DosLineas
                    nombre={c.nombre}
                    estado={
                      trabajando === c.dueno + c.ref
                        ? "Abriendo…"
                        : !c.enEsteEquipo
                          ? "Se traerá a este equipo"
                          : c.permiso === "ver"
                            ? "Solo puedes ver"
                            : "Puedes editar"
                    }
                  />
                </button>
                <MenuDeFila
                  nombre={c.nombre}
                  ordenes={[
                    { rotulo: "Abrir", hacer: () => void entrar(c) },
                    { rotulo: "Dejar de verla", hacer: () => void quitar(c) },
                  ]}
                />
              </>
            )}
          </li>
        ))}
      </ul>
      <p className="nota">
        Son de otras personas. <strong>Dejar de verlas no se las quita a nadie</strong>: salen de
        tu lista y se borra la copia de aquí.
      </p>
    </div>
  );
}


/**
 * Quién tiene acceso a la bóveda abierta, y cómo se da o se quita (ADR 0052).
 *
 * Lo que esta pantalla tiene que decir y no se ve mirándola:
 *
 *   - **La huella se enseña antes de dar el acceso**, y se explica para qué sirve.
 *     Es lo único que protege del servidor en el primer envío, y una huella que nadie
 *     mira no protege nada (ADR 0043).
 *   - **«Ver» lo impone el servidor, no el cifrado.** Quien puede ver tiene con qué
 *     descifrar, así que puede escribir en su copia; lo que no puede es subirla. Se
 *     dice con las mismas palabras con que Esfinge dice que Touch ID es un cerrojo.
 *   - **Quitar el acceso borra la bóveda en el equipo del otro** (ADR 0053), y la
 *     pantalla dice **lo que eso no es**: pasa cuando esa persona abre Esfinge, así que
 *     si no lo abre no pasa, y no protege de quien haya querido guardarse una copia.
 *     Hasta la 2.41.1 no se borraba nada y aquí ponía que no había forma; sí la había,
 *     la misma que usan Dashlane y Bitwarden, y lo que no se puede es **prometerlo**.
 *   - **Quien recibe acceso ve el correo de los demás que lo tienen.** No hay forma
 *     de que no lo vea si la lista se puede leer, así que se dice.
 */
function ElAcceso({
  nombre,
  esMia,
  activo,
  alVolver,
  alPedirLaCuenta,
}: {
  nombre: string;
  /** Si el proyecto es mío. En uno compartido conmigo, quién entra lo cambia su dueño. */
  esMia: boolean;
  activo: boolean;
  alVolver: () => void;
  alPedirLaCuenta: () => void;
}) {
  const [gente, setGente] = useState<QuienTieneAcceso[] | null>(null);
  // El error se dice aquí: esta pantalla tapa la lista, que es donde salía.
  const [error, alFallar] = useState("");
  // Se está dando acceso a alguien: el formulario ocupa el sitio de la lista de personas.
  const [dando, setDando] = useState(false);
  const [correo, setCorreo] = useState("");
  const [permiso, setPermiso] = useState<"ver" | "editar">("editar");
  const [huella, setHuella] = useState("");
  const [trabajando, setTrabajando] = useState(false);
  const [quitando, setQuitando] = useState("");
  // Cambiar la clave es de dos toques, como quitar un acceso: no es un clic cualquiera.
  const [cambiando, setCambiando] = useState(false);
  // Y cuando se cambia **no se ve nada**, porque por dentro no cambia nada que se mire:
  // sin esta línea, el botón parecería no haber hecho nada.
  const [cambiada, setCambiada] = useState(false);
  // El correo del servidor de esta casa, si hay uno (ADR 0057). Vacío, **no se
  // menciona nada**: un interruptor para un servidor que no existe es ruido.
  const [servidor, setServidor] = useState("");
  // Y si su huella **ya se comparó** (ADR 0058). Sin ella el interruptor no sale, y no
  // es por prudencia: ponerlo sería ofrecer sellar la clave de esta bóveda hacia unas
  // llaves que nadie ha visto, que es justo lo que la huella existe para impedir. Lo
  // dice Go en las preferencias, y Go la borra en cuanto el correo cambia.
  const [huellaDelServidor, setHuellaDelServidor] = useState("");

  const recargar = useCallback(async () => {
    try {
      setGente(await esfinge.quienTiene());
    } catch (e) {
      alFallar(mensaje(e));
      setGente([]);
    }
  }, []);
  useEffect(() => {
    void recargar();
  }, [recargar]);
  // **Se lee al entrar en la sección, no solo al montarse.** Las secciones se
  // esconden y no se desmontan, así que este bloque puede llevar abierto desde antes
  // de que alguien pusiera su servidor en Ajustes: leyéndolo una sola vez, el
  // interruptor no aparecería hasta cerrar y abrir el bloque. Es lo mismo que hace el
  // historial.
  useEffect(() => {
    if (!activo) return;
    esfinge
      .verPreferencias()
      .then((p) => {
        setServidor(p.correoDelServidor ?? "");
        setHuellaDelServidor(p.huellaDelServidor ?? "");
      })
      .catch(() => {});
  }, [activo]);

  async function mirar() {
    alFallar("");
    setTrabajando(true);
    try {
      setHuella((await esfinge.huellaDe(correo.trim())).huella);
    } catch (e) {
      alFallar(mensaje(e));
    } finally {
      setTrabajando(false);
    }
  }

  function dejarDeDar() {
    setDando(false);
    setCorreo("");
    setHuella("");
    alFallar("");
  }

  async function dar() {
    alFallar("");
    setTrabajando(true);
    try {
      await esfinge.darAcceso(correo.trim(), permiso);
      dejarDeDar();
      await recargar();
    } catch (e) {
      alFallar(mensaje(e));
    } finally {
      setTrabajando(false);
    }
  }

  // El titular del servidor en esta bóveda, si lo tiene: es lo que dice si el
  // interruptor está puesto, y lo que hace falta para quitarlo.
  const elDelServidor = servidor === "" ? undefined : gente?.find((t) => t.correo === servidor);

  // **El segundo interruptor, y solo si el primero está puesto** (ADR 0058): que el
  // servidor pueda además escribir en esta bóveda.
  //
  // Por debajo no quita y vuelve a dar: `cambiarPermiso` lo mueve en el sitio, que es
  // lo que evita que al marcarlo el servidor pierda su copia y tenga que volver a
  // bajarse la bóveda entera — en medio de un despliegue, eso es el despliegue caído.
  async function alternarLaEscritura(poner: boolean) {
    if (!elDelServidor) return;
    setTrabajando(true);
    try {
      await esfinge.cambiarPermiso(elDelServidor.titular, poner ? "editar" : "ver");
      await recargar();
    } catch (e) {
      alFallar(mensaje(e));
    } finally {
      setTrabajando(false);
    }
  }

  async function alternarElServidor(poner: boolean) {
    setTrabajando(true);
    try {
      // **No es `darAcceso` con su correo**: `darAccesoAlServidor` compara la huella
      // con la que se confirmó antes de sellar nada, y se niega si no cuadra. Confirmar
      // es una vez por servidor; comparar es cada vez, porque si no, confirmar una vez
      // solo habría protegido al primer proyecto.
      if (poner) await esfinge.darAccesoAlServidor();
      else if (elDelServidor) await esfinge.quitarAcceso(elDelServidor.titular);
      await recargar();
    } catch (e) {
      alFallar(mensaje(e));
    } finally {
      setTrabajando(false);
    }
  }

  const hayServidor = servidor !== "" && huellaDelServidor !== "";
  // El servidor tiene su tarjeta, así que no sale también entre las personas.
  const personas = (gente ?? []).filter((t) => !(esMia && hayServidor && t === elDelServidor));

  async function quitar(t: QuienTieneAcceso) {
    if (quitando !== t.titular) {
      setQuitando(t.titular);
      return;
    }
    alFallar("");
    setTrabajando(true);
    try {
      await esfinge.quitarAcceso(t.titular);
      setQuitando("");
      await recargar();
    } catch (e) {
      alFallar(mensaje(e));
    } finally {
      setTrabajando(false);
    }
  }

  async function cambiarLaClave() {
    if (!cambiando) {
      setCambiando(true);
      return;
    }
    alFallar("");
    setTrabajando(true);
    setCambiada(false);
    try {
      await esfinge.rotarLaClave();
      setCambiando(false);
      setCambiada(true);
      await recargar();
    } catch (e) {
      alFallar(mensaje(e));
    } finally {
      setTrabajando(false);
    }
  }

  return (
    <div className="panel el-acceso">
      <div className="boveda-barra">
        <button onClick={alVolver}>← Proyectos</button>
      </div>

      <h2>Quién tiene acceso a «{nombre}»</h2>

      {error !== "" && <p className="error">{error}</p>}

      {dando ? (
        <section className="bloque dar-acceso">
          <div>
            <label htmlFor="acceso-correo">Dar acceso a</label>
            <input
              id="acceso-correo"
              type="email"
              autoComplete="off"
              autoFocus
              spellCheck={false}
              placeholder="correo@ejemplo.com"
              value={correo}
              onChange={(e) => {
                setCorreo(e.target.value);
                setHuella("");
              }}
              onKeyDown={(e) => e.key === "Enter" && correo.trim() !== "" && huella === "" && void mirar()}
            />
          </div>

          {huella !== "" && (
            <>
              <div>
                <p className="nota">Su huella:</p>
                <HuellaGrande valor={huella} />
                <p className="aviso">
                  <strong>Compárala con esa persona por otro camino</strong> antes de darle acceso: es
                  lo único que prueba a quién van las contraseñas.
                </p>
              </div>
              <div>
                <label htmlFor="acceso-permiso">Qué puede hacer</label>
                <select
                  id="acceso-permiso"
                  value={permiso}
                  onChange={(e) => setPermiso(e.target.value === "ver" ? "ver" : "editar")}
                >
                  <option value="editar">Ver y editar</option>
                  <option value="ver">Solo ver</option>
                </select>
                <p className="nota">
                  {permiso === "ver" ? (
                    <>
                      <strong>«Solo ver» lo decide el servidor, no el cifrado.</strong> Puede escribir en
                      su copia, pero no subirla: nadie más lo verá.
                    </>
                  ) : (
                    <>
                      Puede <strong>cambiar y borrar</strong> lo de aquí.
                    </>
                  )}{" "}
                  Verá también el correo de las demás personas con acceso.
                </p>
              </div>
            </>
          )}

          <div className="botones">
            {huella === "" ? (
              <button className="principal" onClick={mirar} disabled={correo.trim() === "" || trabajando}>
                {trabajando ? "Mirando…" : "Ver su huella"}
              </button>
            ) : (
              <button className="principal" onClick={dar} disabled={trabajando}>
                {trabajando ? "Dando acceso…" : "Dar acceso"}
              </button>
            )}
            <button onClick={dejarDeDar} disabled={trabajando}>
              Cancelar
            </button>
          </div>
        </section>
      ) : (
        gente !== null && (
          <section className="bloque personas">
            {personas.map((t) => (
              <TarjetaAjuste
                key={t.titular}
                elemento
                titulo={t.correo}
                avisa={quitando === t.titular || !t.enElServidor}
                nota={
                  quitando === t.titular ? (
                    <>
                      Dejará de recibir cambios, la bóveda <strong>se borrará de su ordenador</strong> y{" "}
                      <strong>la clave cambia</strong>. Lo que se copió mientras tenía acceso sigue en
                      sus manos.
                    </>
                  ) : !t.enElServidor ? (
                    /* Las dos listas no cuadran, y eso se enseña: es lo que permite
                       arreglarlo en vez de descubrirlo el día que esa persona no entra. */
                    <strong>El servidor no le deja entrar</strong>
                  ) : undefined
                }
                control={
                  <span className="mandos">
                    <span className="permiso">{t.permiso === "ver" ? "Solo puede ver" : "Puede editar"}</span>
                    {esMia && (
                      <button
                        className={quitando === t.titular ? "peligro" : undefined}
                        aria-label={
                          quitando === t.titular
                            ? `Sí, quitarle el acceso a ${t.correo}`
                            : `Quitar el acceso a ${t.correo}…`
                        }
                        disabled={trabajando}
                        onClick={() => void quitar(t)}
                      >
                        {quitando === t.titular ? "Sí, quitarlo" : "Quitar…"}
                      </button>
                    )}
                  </span>
                }
              />
            ))}
            {esMia ? (
              <TarjetaAjuste
                elemento
                titulo="Dar acceso a otra persona"
                nota="Verá los cambios en cuanto los hagas."
                control={
                  <button
                    aria-label="Dar acceso a otra persona…"
                    onClick={() => {
                      setQuitando("");
                      setDando(true);
                    }}
                  >
                    Añadir…
                  </button>
                }
              />
            ) : (
              <p className="nota">Es de otra persona, y desde aquí no se cambia quién entra.</p>
            )}
          </section>
        )
      )}

      {/* **El servidor, aparte de las personas** (ADR 0057). Por debajo es «dar acceso de
          solo ver» a su cuenta; lo que añade es que la pantalla dice lo que cuesta: un
          servidor tiene su llave en un fichero. Sale solo si hay uno puesto en Ajustes. */}
      {esMia && servidor !== "" && gente !== null && (
        <section className="bloque titulada">
          <header className="bloque-cabecera">
            <div>
              <h3>Servidor</h3>
            </div>
          </header>
          {!hayServidor ? (
            <TarjetaAjuste
              titulo={servidor}
              avisa
              nota={
                <>
                  Tiene <strong>su huella sin comparar</strong>. Hasta que la compares no se le puede
                  marcar ninguna bóveda.
                </>
              }
              control={<button onClick={alPedirLaCuenta}>Comparar su huella</button>}
            />
          ) : (
            <>
              <TarjetaAjuste
                id="boveda-en-el-servidor"
                titulo="Trabajar con esta bóveda en el servidor"
                puesto={elDelServidor !== undefined}
                trabajando={trabajando}
                alCambiar={(v) => void alternarElServidor(v)}
                avisa={elDelServidor !== undefined}
                nota={
                  elDelServidor !== undefined ? (
                    <>
                      {!elDelServidor.enElServidor && (
                        <>
                          <strong>El servidor no le deja entrar.</strong>{" "}
                        </>
                      )}
                      Su llave está en un fichero de ese equipo, así que{" "}
                      <strong>quien entre en él abre esto</strong>. Al quitarlo,{" "}
                      <strong>su copia se borra</strong> la próxima vez que trabaje.
                    </>
                  ) : (
                    <>
                      Le dará acceso de <strong>solo ver</strong> a <strong>{servidor}</strong>: podrá
                      usar estas contraseñas, no cambiarlas.
                    </>
                  )
                }
              />
              {/* **Y el segundo, debajo y solo si el primero está puesto** (ADR 0058): es
                  una cosa más sobre un acceso que ya existe, no otra forma de darlo. */}
              {elDelServidor !== undefined && (
                <TarjetaAjuste
                  id="boveda-en-el-servidor-escribe"
                  titulo="Y puede escribir en ella"
                  puesto={elDelServidor.permiso === "editar"}
                  trabajando={trabajando}
                  alCambiar={(v) => void alternarLaEscritura(v)}
                  avisa={elDelServidor.permiso === "editar"}
                  nota={
                    elDelServidor.permiso === "editar" ? (
                      <>
                        Puede <strong>crear y cambiar</strong> credenciales de esta bóveda{" "}
                        <strong>sin que nadie lo apruebe</strong>, y queda apuntado. Quien entre en ese
                        equipo puede <strong>cambiar lo que usan tus clientes</strong>.
                      </>
                    ) : (
                      <>
                        Hoy solo lee. Marcándolo podrá <strong>guardar y rotar</strong> contraseñas de
                        esta bóveda por su cuenta, sin que nadie lo apruebe.
                      </>
                    )
                  }
                />
              )}
              {/* **Y el paso que falta, que no ocurre aquí** (2026-12-21). Marcar el
                  interruptor deja el acceso **en el buzón** de la cuenta del servidor, y el
                  servidor no lo recoge solo: hay que lanzar allí `recibir`, una vez. Eso sólo
                  lo decía la ayuda de esa orden; el cliente creó una bóveda, la marcó, miró
                  `servidor estado` y creyó que no había funcionado.

                  **«Una vez» y no «falta»**: la ventana no sabe si el servidor ya la aceptó
                  —`enElServidor` dice que el servidor de cuentas le deja entrar, no que su
                  equipo haya pasado a recogerla—, y un «falta un paso» seguiría ahí después
                  de darlo. Va **debajo de los dos interruptores** y no entre ellos: el segundo
                  cuelga del primero. Y se deja seleccionar, que es una orden para pegar en
                  una terminal. */}
              {elDelServidor !== undefined && (
                <p className="nota seleccionable">
                  En el servidor hay que aceptarla, una vez:{" "}
                  <code>esfinge boveda servidor recibir</code>
                </p>
              )}
            </>
          )}
        </section>
      )}

      {esMia && gente !== null && (
        <section className="bloque cambiar-la-clave">
          <TarjetaAjuste
            elemento
            titulo="Cambiar la clave"
            nota={
              cambiada
                ? "Clave cambiada. Quien tuvo acceso antes no puede abrir lo que escribas a partir de ahora."
                : "Vuelve a cifrarla y la deja abierta solo para quien tiene acceso ahora."
            }
            control={
              <button
                className={cambiando ? "principal" : undefined}
                aria-label={cambiando ? "Sí, cambiar la clave" : "Cambiar la clave de esta bóveda…"}
                disabled={trabajando}
                onClick={() => void cambiarLaClave()}
              >
                {cambiando ? "Sí, cambiarla" : "Cambiarla…"}
              </button>
            }
          />
        </section>
      )}
    </div>
  );
}
