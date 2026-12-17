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
import { Icono, TarjetaAjuste } from "./componentes";
import { Ceremonia } from "./boveda";

export function Proyectos({
  activo,
  alEntrar,
  verAcceso = 0,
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
  /**
   * Sube cada vez que alguien pide ver quién tiene acceso **desde dentro del
   * proyecto**, y entonces esta pantalla despliega ese bloque en la fila del proyecto
   * abierto.
   *
   * Es un contador y no un booleano porque lo que llega es **un gesto**, no un estado:
   * con un booleano habría que apagarlo después y el segundo clic no haría nada.
   */
  verAcceso?: number;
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
  // Y cuál tiene desplegado «Quién tiene acceso…».
  const [elAcceso, setElAcceso] = useState("");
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

  // **Y si se ha pedido desde dentro del proyecto, se despliega al llegar aquí.**
  //
  // Se espera a tener la lista, no se hace en el clic: la lista **se vuelve a pedir al
  // entrar en la sección**, así que apuntar la referencia antes de que llegue es la
  // misma carrera que ya costó un ayudante de pruebas. Con la lista en la mano, el
  // proyecto abierto es el que viene marcado como activo.
  useEffect(() => {
    if (verAcceso === 0 || lista === null) return;
    const abierto = lista.find((p) => p.activo);
    if (abierto) setElAcceso(abierto.ref);
  }, [verAcceso, lista]);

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

  return (
    <div className="panel">
      <p className="entradilla">
        Una por proyecto o por cliente, con lo mismo dentro y tu misma maestra. <strong>solo una está abierta a la vez</strong>.
      </p>

      {error && <p className="error">{error}</p>}

      <div className="botones">
        {!creando && (
          <button className="principal" onClick={() => setCreando(true)}>
            Nueva bóveda de proyecto
          </button>
        )}
      </div>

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

      {vivos.length > 2 && (
        <div>
          <label htmlFor="proyecto-buscar">Buscar</label>
          <input
            id="proyecto-buscar"
            type="search"
            value={busca}
            onChange={(e) => setBusca(e.target.value)}
            placeholder="Nombre del proyecto"
          />
        </div>
      )}

      {lista != null && vivos.length === 0 && !creando && (
        <p className="nota">
          Guardan lo mismo que la tuya y se entregan enteras al acabar.
        </p>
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
                    <span className="nombre">{p.nombre}</span>
                    {/* **El punto dice de un vistazo cuál está abierta.** Lo pidió el
                        cliente (2026-10-07): el fondo y el rótulo se leían poco entre
                        varias filas. Va `aria-hidden` porque **el rótulo de al lado ya
                        lo dice** —«La estás usando»—, y repetirlo sería ruido; y por eso
                        mismo el rótulo se queda: quien no distinga el verde o tenga el
                        movimiento apagado tiene que poder saberlo igual. */}
                    {p.activo && <span className="punto-activa" aria-hidden="true" />}
                    <span className="aparte">{segundaLinea(p)}</span>
                  </button>
                  {/* **Un proyecto dormido se baja desde aquí.** Sin este botón, un
                      equipo nuevo ve sus proyectos en la lista y no puede abrir
                      ninguno, que es peor que no verlos. */}
                  {!p.enEsteEquipo ? (
                    <button className="discreto" onClick={() => bajar(p.ref)} disabled={bajando === p.ref}>
                      {bajando === p.ref ? "Bajando…" : "Bajar a este equipo"}
                    </button>
                  ) : (
                    /* **Los botones van juntos en un grupo, y no sueltos en la fila.**
                       Sueltos, cada uno es una columna más del `flex` del `li` y la fila
                       se parte por donde toque: con el proyecto abierto son tres, y «Al
                       acabar…» se caía solo a una segunda línea pegado a la izquierda,
                       debajo del nombre, como si fuera de otra cosa. Agrupados, o caben
                       los tres o bajan los tres, y bajan alineados con los de arriba.
                       Lo vio el cliente; aquí se vio en la captura (2026-10-06). */
                    <div className="acciones-proyecto">
                      <button
                        className="discreto"
                        onClick={() => {
                          setRenombrando(p.ref);
                          setOtroNombre(p.nombre);
                        }}
                      >
                        Cambiar el nombre
                      </button>
                      {/* **Quién tiene acceso solo sale en el proyecto abierto**, y
                          no es una limitación de la pantalla: dar acceso escribe una
                          ranura en el fichero de ese proyecto, y lo que sube ese
                          fichero es la sincronización de la bóveda abierta. Desde
                          aquí, la ranura se quedaría en este equipo y quien recibiera
                          el acceso se bajaría una bóveda que no puede abrir. */}
                      {p.activo && (
                        <button
                          className="discreto"
                          onClick={() => setElAcceso(elAcceso === p.ref ? "" : p.ref)}
                          aria-expanded={elAcceso === p.ref}
                        >
                          Quién tiene acceso…
                        </button>
                      )}
                      <button
                        className="discreto"
                        onClick={() => setAlAcabar(alAcabar === p.ref ? "" : p.ref)}
                        aria-expanded={alAcabar === p.ref}
                      >
                        Al acabar…
                      </button>
                    </div>
                  )}
                </>
              )}
              {/* **Y se cierra solo al salir del proyecto.** `elAcceso` guarda una
                  referencia, no «lo que está abierto», así que al salir el bloque se
                  quedaba desplegado con su campo de correo **y sin forma de cerrarlo**:
                  el botón que lo cierra es «Quién tiene acceso…», y ése solo sale con el
                  proyecto abierto. Lo vio el cliente al salir (2026-10-06). Se mira
                  `p.activo` aquí y no se limpia al salir porque esto no se entera de que
                  alguien salió: lo que cambia es la lista, y la lista llega con `activo`
                  ya puesto. */}
              {p.activo && elAcceso === p.ref && (
                <ElAcceso alFallar={setError} activo={activo} alPedirLaCuenta={alPedirLaCuenta} />
              )}
              {alAcabar === p.ref && (
                <AlAcabarElProyecto
                  proyecto={p}
                  conCuenta={conCuenta}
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
                    <span className="nombre">{p.nombre}</span>
                    <span className="aparte">{segundaLinea(p)}</span>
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

  async function llevar(ref: string, nombre: string, copiar: boolean) {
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
      <p className="nota">
        Aquí queda en la papelera 30 días. La contraseña no sale de Esfinge.
      </p>

      {error && <p className="error">{error}</p>}

      {lista != null && destinos.length === 0 && (
        <p className="nota">
          No hay otra bóveda aquí. Crea una en «Proyectos» o baja una dormida.
        </p>
      )}

      {destinos.length > 0 && (
        <ul className="proyectos">
          {destinos.map((d) => (
            <li key={d.ref || "personal"}>
              <span className="abrir-proyecto">
                <Icono nombre={d.ref === "" ? "boveda" : "proyectos"} />
                <span className="nombre">{d.nombre}</span>
              </span>
              <button className="discreto" onClick={() => llevar(d.ref, d.nombre, true)} disabled={trabajando}>
                Copiar
              </button>
              <button className="principal" onClick={() => llevar(d.ref, d.nombre, false)} disabled={trabajando}>
                Mover
              </button>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}

/**
 * Lo que se hace con un proyecto **cuando se acaba** (ADR 0051): entregárselo al
 * cliente, archivarlo o borrarlo.
 *
 * Va detrás de un botón y no en la fila porque esto se usa una vez en la vida de
 * un proyecto, y porque las tres son decisiones: una entrega una copia de todas
 * sus contraseñas, otra se lleva el fichero de este equipo y la tercera no tiene
 * vuelta atrás.
 */
function AlAcabarElProyecto({
  proyecto,
  conCuenta,
  alEntregar,
  alArchivar,
  alBorrar,
  alFallar,
}: {
  proyecto: Proyecto;
  /** Sin cuenta no se puede archivar: la copia de aquí es la única. */
  conCuenta: boolean;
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
          <button className="principal" onClick={borrar} disabled={clave === "" || trabajando}>
            {trabajando ? "Borrando…" : "Borrarla para siempre"}
          </button>
          <button className="discreto" onClick={() => setQue("")}>
            Cancelar
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="al-acabar">
      <div className="botones">
        <button onClick={() => setQue("entregar")}>Entregársela al cliente</button>
        <button onClick={alArchivar} disabled={!conCuenta}>
          Archivarla
        </button>
        <button className="discreto" onClick={() => setQue("borrar")}>
          Borrarla
        </button>
      </div>
      <p className="nota">
        {conCuenta ? (
          <>
            Archivarla la saca de la lista y <strong>borra su copia de este ordenador</strong>; sigue en tu
            cuenta y se puede recuperar cuando haga falta.
          </>
        ) : (
          <>
            Archivar necesita una cuenta: <strong>aquí está la única copia</strong>.
          </>
        )}
      </p>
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

  return (
    <div className="compartidas">
      <h3>Compartido conmigo</h3>
      <ul className="proyectos">
        {lista.map((c) => (
          <li key={c.dueno + c.ref} className={c.retirada ? "retirada" : undefined}>
            {/* **Una retirada ya no es una bóveda: es el aviso de una que se fue**
                (ADR 0053). Así que no se puede pulsar — el fichero no está—, y lo que
                dice es qué pasó y cuándo. La fila se queda, tachada, porque sin ella
                no hay forma de contar cuál era: es lo que hace el resto del proyecto
                al cerrar algo. */}
            {c.retirada ? (
              <p className="aviso">
                <strong>{c.nombre}</strong> ya no está: quien te la compartió te quitó el acceso{" "}
                {cuando(c.retirada)}. Se ha borrado de este equipo.
              </p>
            ) : (
              <button className="abrir-proyecto" onClick={() => entrar(c)} disabled={trabajando !== ""}>
                {/* El mismo glifo que un proyecto propio, **a propósito**: es un
                    proyecto, de otra persona. Lo que lo distingue va en el texto —de
                    quién es y si solo se puede mirar—, que es lo que de verdad hay que
                    leer antes de entrar. Un glifo nuevo aquí sería una cosa más que
                    aprender para decir lo mismo peor. */}
                <Icono nombre="proyectos" />
                <span className="nombre">{c.nombre}</span>
                <span className="aparte">
                  {trabajando === c.dueno + c.ref
                    ? "Abriendo…"
                    : !c.enEsteEquipo
                      ? "Se traerá a este equipo"
                      : c.permiso === "ver"
                        ? "Solo puedes ver"
                        : "Puedes editar"}
                </span>
              </button>
            )}
            <button
              className="discreto"
              onClick={async () => {
                try {
                  await esfinge.dejarDeVerCompartida(c.dueno, c.ref);
                  await alCambiar();
                } catch (e) {
                  alFallar(mensaje(e));
                }
              }}
            >
              {c.retirada ? "Quitarla de la lista" : "Dejar de verla"}
            </button>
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
  alFallar,
  activo,
  alPedirLaCuenta,
}: {
  alFallar: (m: string) => void;
  activo: boolean;
  alPedirLaCuenta: () => void;
}) {
  const [gente, setGente] = useState<QuienTieneAcceso[] | null>(null);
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
  }, [alFallar]);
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
    setTrabajando(true);
    try {
      setHuella((await esfinge.huellaDe(correo.trim())).huella);
    } catch (e) {
      alFallar(mensaje(e));
    } finally {
      setTrabajando(false);
    }
  }

  async function dar() {
    setTrabajando(true);
    try {
      await esfinge.darAcceso(correo.trim(), permiso);
      setCorreo("");
      setHuella("");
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

  return (
    <div className="el-acceso">
      {/* **El selector del servidor** (ADR 0057), arriba y aparte de las personas.
          Por debajo no hay nada nuevo: es «dar acceso de solo ver» a la cuenta del
          servidor. Lo que añade son dos cosas, y la segunda es la que importa: no hay
          que acordarse del correo, y **la pantalla dice lo que cuesta** — un servidor
          tiene su llave en un fichero, y eso no se parece a dar acceso a una persona.
          Sale solo si hay un servidor puesto en Ajustes. */}
      {servidor !== "" && huellaDelServidor === "" && gente !== null && (
        <>
          <p className="aviso">
            Tienes un servidor puesto —<strong>{servidor}</strong>— y{" "}
            <strong>su huella sin comparar</strong>. Hasta que la compares no se le puede marcar
            ninguna bóveda.
          </p>
          <div className="botones">
            <button className="discreto" onClick={alPedirLaCuenta}>
              Comparar su huella
            </button>
          </div>
        </>
      )}
      {servidor !== "" && huellaDelServidor !== "" && gente !== null && (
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
                Su llave está en un fichero de ese equipo, así que{" "}
                <strong>quien entre en él abre esto</strong>. Al quitarlo,{" "}
                <strong>su copia se borra</strong> la próxima vez que trabaje.
              </>
            ) : (
              <>
                Le dará acceso de <strong>solo ver</strong> a <strong>{servidor}</strong>: podrá usar
                estas contraseñas, no cambiarlas.
              </>
              )
            }
          />

          {/* **Y el segundo, debajo y solo si el primero está puesto** (ADR 0058).
              Debajo porque es lo que es: una cosa más sobre un acceso que ya existe, no
              otra forma de darlo. Lo pidió así el cliente. */}
          {elDelServidor !== undefined && (
            <>
              <TarjetaAjuste
                id="boveda-en-el-servidor-escribe"
                titulo="y puede escribir en ella"
                sangrada
                puesto={elDelServidor.permiso === "editar"}
                trabajando={trabajando}
                alCambiar={(v) => void alternarLaEscritura(v)}
                avisa={elDelServidor.permiso === "editar"}
                nota={
                  elDelServidor.permiso === "editar" ? (
                  <>
                    Puede <strong>crear y cambiar</strong> credenciales de esta bóveda{" "}
                    <strong>sin que nadie lo apruebe</strong>, y queda apuntado. Quien entre en ese
                    equipo puede <strong>cambiar lo que usan tus clientes</strong> y{" "}
                    <strong>dar acceso a otras cuentas</strong>.
                  </>
                ) : (
                  <>
                    Hoy solo lee. Marcándolo podrá <strong>guardar y rotar</strong> contraseñas de esta
                    bóveda por su cuenta, sin que nadie lo apruebe.
                  </>
                  )
                }
              />
            </>
          )}
        </>
      )}

      {gente !== null && gente.length > 0 && (
        <ul className="titulares">
          {gente.map((t) => (
            <li key={t.titular}>
              <span className="nombre">{t.correo}</span>
              <span className="aparte">{t.permiso === "ver" ? "Solo puede ver" : "Puede editar"}</span>
              {!t.enElServidor && (
                /* Las dos listas no cuadran, y eso se enseña en vez de disimularlo:
                   es lo que permite arreglarlo en vez de descubrirlo el día que esa
                   persona no entra. */
                <span className="aparte">
                  <strong>El servidor no le deja entrar</strong>
                </span>
              )}
              <button
                className={quitando === t.titular ? "principal" : "discreto"}
                disabled={trabajando}
                onClick={async () => {
                  if (quitando !== t.titular) {
                    setQuitando(t.titular);
                    return;
                  }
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
                }}
              >
                {quitando === t.titular ? "Sí, quitarle el acceso" : "Quitar"}
              </button>
            </li>
          ))}
        </ul>
      )}

      {quitando !== "" && (
        <p className="aviso">
          Dejará de recibir cambios, la bóveda <strong>se borrará de su ordenador</strong> y{" "}
          <strong>la clave cambia</strong>, así que lo que escribas ya no lo abre. Lo que se copió
          mientras tenía acceso sigue en sus manos.
        </p>
      )}

      {gente !== null && (
        <div className="cambiar-la-clave">
          <button
            className={cambiando ? "principal" : "discreto"}
            disabled={trabajando}
            onClick={async () => {
              if (!cambiando) {
                setCambiando(true);
                return;
              }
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
            }}
          >
            {cambiando ? "Sí, cambiar la clave" : "Cambiar la clave de esta bóveda"}
          </button>
          <p className="nota">
            {cambiada
              ? "Clave cambiada. Quien tuvo acceso antes no puede abrir lo que escribas a partir de ahora."
              : "Vuelve a cifrarla con una clave nueva y la deja abierta solo para quien tiene acceso ahora mismo."}
          </p>
        </div>
      )}

      <div>
        <label htmlFor="acceso-correo">Dar acceso a</label>
        <input
          id="acceso-correo"
          type="email"
          autoComplete="off"
          placeholder="correo@ejemplo.com"
          value={correo}
          onChange={(e) => {
            setCorreo(e.target.value);
            setHuella("");
          }}
        />
      </div>

      <div className="botones">
        <button className="discreto" onClick={mirar} disabled={correo.trim() === "" || trabajando}>
          {trabajando ? "Mirando…" : "Ver su huella"}
        </button>
      </div>

      {huella !== "" && (
        <>
          <p className="nota">
            Su huella es <code className="huella">{huella}</code>. Compárala con esa persona por
            otro camino antes de darle acceso: es lo único que prueba a quién van las contraseñas.
          </p>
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
          </div>
          <p className="nota">
            {permiso === "ver" ? (
              <>
                <strong>«Solo ver» lo decide el servidor, no el cifrado.</strong> Puede escribir en su copia, pero no subirla: nadie más lo verá.
              </>
            ) : (
              <>
                Quien pueda editar puede <strong>cambiar y borrar</strong> lo de aquí, y{" "}
                <strong>dar acceso a más gente</strong>.
              </>
            )}{" "}
            Verá también el correo de las demás personas con acceso.
          </p>
          <div className="botones">
            <button className="principal" onClick={dar} disabled={trabajando}>
              {trabajando ? "Dando acceso…" : "Dar acceso"}
            </button>
          </div>
        </>
      )}
    </div>
  );
}
