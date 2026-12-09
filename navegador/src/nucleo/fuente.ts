/**
 * Lo que la extensión contesta **con su propia bóveda**, cuando hay cuenta
 * (ADR 0040): los mismos verbos del canal con la aplicación, con las mismas reglas
 * y las mismas frases que `Servidor.Atender` (`internal/navegador/servidor.go`) y
 * `fuenteDelNavegador` (`internal/app/navegador.go`).
 *
 * Así el panel, el guion de las páginas y la tarjeta de guardar no cambian: piden
 * lo mismo y reciben lo mismo, venga la respuesta de la aplicación o de aquí.
 *
 * Dos diferencias con la aplicación, dichas porque se notan:
 *
 * - **No hay emparejamiento**: la bóveda está dentro de la propia extensión, así
 *   que no hay otro programa al que pedir permiso.
 * - **Copiar no lo hace quien tiene la bóveda.** La aplicación copia por Go y
 *   borra el portapapeles pasado el plazo; el trabajador de fondo no puede tocar
 *   el portapapeles, así que devuelve lo que hay que copiar y lo copia el panel,
 *   que es donde se ha hecho el clic. **Ese portapapeles no se borra solo**, y está
 *   dicho en `docs/seguridad.md`.
 */

// `ahora` del núcleo —el reloj que las pruebas pueden parar— con alias, porque aquí
// dentro `ahora` ya es el instante en milisegundos que usan los frenos.
import { ahora as ahoraDelNucleo, type Boveda } from "./boveda";
import { codigoEn, leerSemilla, quedan } from "./codigos";
import { dominioDeOrigen, encaja, hostDe } from "./dominios";
import { cambiarSecreto, rfc3339, type Entrada } from "./entrada";
import { MINIMO_DE_LA_BUSQUEDA, TOPE_DE_RESULTADOS } from "../protocolo";
import type { Afirmacion, Cuenta, Oferta, Peticion, Respuesta } from "../protocolo";
import {
  crearLlave,
  firmarConLlave,
  idDeCredencial,
  llavesDe,
  origenDe,
  publicaEnCOSE,
  rpIdPermitido,
} from "./llaves";
import { objetoDeAtestacion } from "./cbor";
import {
  aBase64Url,
  BANDERAS_AL_CREAR,
  BANDERAS_AL_FIRMAR,
  datosDelAutenticador,
  datosDelAutenticadorAlCrear,
  datosDelCliente,
  deBase64Url,
  loQueSeFirma,
} from "./afirmacion";

/**
 * **Y en la compilación de pruebas los frenos van holgados**, por la misma razón que los
 * del servidor de cuentas en local: una tanda entera hace en un minuto lo que una persona
 * no hace en una hora, y entonces el freno deja de proteger de nada y se convierte en el
 * fallo. Costó dos tandas enteras y un diagnóstico: la prueba del banner con la bóveda
 * cerrada se caía porque **las pruebas anteriores ya se habían gastado las sesenta
 * preguntas del minuto**, así que la segunda pregunta —la de firmar— volvía con
 * `motivo: "demasiado"`, se cedía y el banner no salía. El síntoma, «el banner no salió»,
 * no se parecía en nada a la causa.
 *
 * **Lo que esto no deja de comprobarse**: el freno de verdad lo mide
 * `pruebas/nucleo-fuente.spec.ts`, que importa este módulo sin pasar por Vite y ve los
 * topes de producción. Lo que se relaja es solo lo que corre dentro de un Chromium con la
 * extensión cargada, y la bandera la pone la misma variable que ya manda la compilación de
 * pruebas a `dist/pruebas`.
 */
declare const __FRENOS_HOLGADOS__: boolean;
const holgados = typeof __FRENOS_HOLGADOS__ !== "undefined" && __FRENOS_HOLGADOS__;

const PREGUNTAS_POR_MINUTO = holgados ? 600 : 60;
const RELLENOS_POR_MINUTO = holgados ? 120 : 12;
const ESCRITURAS_POR_MINUTO = holgados ? 60 : 6;
// Y el de buscar (ADR 0075), **el más estrecho de los de leer** y por una razón:
// es el único verbo que no filtra por sitio, así que lo que una búsqueda de más
// entrega es un trozo de la lista de sitios de la bóveda.
const BUSQUEDAS_POR_MINUTO = holgados ? 200 : 20;


/** Un freno de ventana fija de un minuto, como `contador` en Go. */
class Freno {
  private desde = 0;
  private n = 0;
  constructor(private readonly tope: number) {}
  cabe(ahora: number): boolean {
    if (ahora - this.desde >= 60_000) {
      this.desde = ahora;
      this.n = 0;
    }
    if (this.n >= this.tope) return false;
    this.n++;
    return true;
  }
}

/**
 * **Los frenos viven lo que vive el trabajador de fondo**, que en MV3 son unos
 * minutos. No es el freno del canal —ahí protege de otros programas de la
 * máquina—: aquí quien pregunta es la propia extensión, y el freno solo acota lo
 * que una página rara pueda pedir por el puerto de las páginas.
 */
const frenos = {
  preguntas: new Freno(PREGUNTAS_POR_MINUTO),
  rellenos: new Freno(RELLENOS_POR_MINUTO),
  escrituras: new Freno(ESCRITURAS_POR_MINUTO),
  busquedas: new Freno(BUSQUEDAS_POR_MINUTO),
};

const mal = (motivo: Respuesta["motivo"], error: string): Respuesta => ({ ok: false, motivo, error });

export type EstadoDeLaFuente = {
  existe: boolean;
  boveda: Boveda | null;
  /**
   * La bóveda abierta es **de otra persona y solo se puede mirar** (ADR 0052).
   *
   * Viene de fuera y no de la bóveda porque el permiso no está en ella: está en la
   * lista de compartidas de mi bóveda personal, y esta fuente no sabe de personales ni
   * de cuentas. Con el canal de la aplicación lo contesta Go; con cuenta, `concuenta.ts`.
   */
  soloVer?: boolean;
};

/**
 * Contesta una petición. Lo que se escribe en la bóveda lo guarda ella, y su
 * `alGuardar` es lo que avisa a quien la use para que suba el cambio.
 */
export async function atender(p: Peticion, e: EstadoDeLaFuente, ahora = Date.now()): Promise<Respuesta> {
  if (!frenos.preguntas.cabe(ahora)) return mal("demasiado", "Demasiadas preguntas seguidas");
  if ((p.que === "rellenar" || p.que === "rellenar-codigo") && !frenos.rellenos.cabe(ahora)) {
    return mal("demasiado", "Demasiados rellenos seguidos");
  }
  if (esEscritura(p.que) && !frenos.escrituras.cabe(ahora)) {
    return mal("demasiado", "Demasiados cambios seguidos en la bóveda");
  }
  if (p.que === "buscar" && !frenos.busquedas.cabe(ahora)) {
    return mal("demasiado", "Demasiadas búsquedas seguidas");
  }

  if (p.que === "estado") return { ok: true, estado: { existe: e.existe, abierta: e.boveda !== null } };
  if (p.que === "emparejar") return { ok: true, testigo: "cuenta" };

  // **Buscar es la excepción a lo de abajo, y la única** (ADR 0075): busca en toda
  // la bóveda, así que no tiene un origen con el que filtrar. Exigírselo igual
  // dejaría sin buscador justo donde más se quiere, una pestaña en blanco.
  //
  // Y **quién puede pedirlo no se decide aquí**: lo decide `fondo.ts` mirando a
  // quién pertenece el puerto. Esto es el núcleo, y le llega lo que el trabajador
  // ya ha dejado pasar.
  if (p.que === "buscar") {
    const b0 = e.boveda;
    if (!b0) {
      if (!e.existe) return mal("sin-boveda", "Aquí no hay ninguna bóveda todavía");
      return mal("cerrada", "La bóveda está cerrada");
    }
    const texto = (p.texto ?? "").trim();
    if ([...texto].length < MINIMO_DE_LA_BUSQUEDA) return mal("no-encaja", "Escribe al menos dos letras");
    return { ok: true, cuentas: buscarEn(b0, texto) };
  }

  // El origen se comprueba **antes** de mirar si hay bóveda, como en Go: una
  // dirección que no vale contesta siempre lo mismo, esté abierta o cerrada.
  let dominio: string;
  try {
    dominio = dominioDeOrigen(p.origen ?? "");
  } catch (err) {
    return mal("origen", (err as Error).message);
  }
  const b = e.boveda;
  if (!b) {
    if (!e.existe) return mal("sin-boveda", "Aquí no hay ninguna bóveda todavía");
    return mal("cerrada", "La bóveda está cerrada");
  }

  try {
    switch (p.que) {
      case "cuentas":
        return { ok: true, cuentas: cuentasDe(b, dominio) };
      case "copiar-secreto": {
        const x = entradaDe(b, p.id ?? "", dominio);
        if (!x.secreto) throw new Error("Esa entrada no tiene contraseña");
        return { ok: true, copiado: { portapapeles: 0 }, paraCopiar: x.secreto };
      }
      case "copiar-codigo": {
        const c = await codigoDe(entradaDe(b, p.id ?? "", dominio));
        return { ok: true, copiado: { portapapeles: 0, quedan: c.quedan }, paraCopiar: c.codigo };
      }
      case "rellenar": {
        const x = entradaDe(b, p.id ?? "", dominio);
        if (!x.secreto) throw new Error("Esa entrada no tiene contraseña");
        return { ok: true, relleno: { usuario: x.usuario ?? "", secreto: x.secreto } };
      }
      case "rellenar-codigo":
        return { ok: true, codigo: await codigoDe(entradaDe(b, p.id ?? "", dominio)) };
      case "ofrecer":
        return { ok: true, oferta: ofrecer(b, p.origen ?? "", dominio, p, porQueNoSeEscribe(b, e)) };
      case "guardar-cuenta":
        return { ok: true, guardada: await guardarCuenta(b, p.origen ?? "", dominio, p, porQueNoSeEscribe(b, e)) };
      case "actualizar-cuenta":
        return { ok: true, guardada: await actualizarCuenta(b, p.id ?? "", dominio, p, porQueNoSeEscribe(b, e)) };
      // **Las llaves de acceso** (ADR 0048). Las dos empiezan por lo mismo: el
      // `rpId` que pide el sitio se comprueba contra el origen que pone el
      // navegador. `encaja` no sirve aquí y el porqué está en `llaves.ts`.
      case "llaves": {
        // **Sin `rpId` se contesta «lo que este origen podría usar»**, que es otra
        // pregunta y hace falta: para saber si hay que ofrecerse hay que mirar antes
        // de que el sitio diga nada, y una llave guardada como `ejemplo.com` sirve
        // en `login.ejemplo.com`. Preguntando por el anfitrión a secas esa llave no
        // saldría nunca.
        if (p.rpId === undefined) {
          const conLlave = b
            .buscar("")
            .filter((x) => x.tipo === "llave")
            .map((x) => b.ver(x.id))
            .filter((x): x is Entrada => Boolean(x))
            .filter((x) => Boolean(x.clavePrivada) && Boolean(x.rpId));
          const usables = conLlave.filter((x) => rpIdPermitido(x.rpId ?? "", p.origen ?? "") === x.rpId);
          // **Y con ello la lista de dominios, solo aquí** (ADR 0048): es lo único de
          // la bóveda que el navegador se queda, para que el banner pueda salir con la
          // bóveda cerrada. En la pregunta de firmar no va: el sitio ya está dicho.
          return {
            ok: true,
            llaves: usables.map((x) => ({ id: x.id, nombre: x.nombreVisible || x.titulo })),
            dominios: [...new Set(conLlave.map((x) => x.rpId as string))].sort(),
            // **Con cuenta siempre se puede crear**: el interruptor vive en los
            // Ajustes de la aplicación y aquí no hay aplicación que preguntar. Está
            // apuntado en `docs/deuda.md` como la laguna que es.
            puedeCrear: porQueNoSeEscribe(b, e) === "",
          };
        }
        const rp = rpIdPermitido(p.rpId, p.origen ?? "");
        if (!rp) return mal("no-encaja", "Ese sitio no puede pedir esa llave de acceso");
        // **`buscar` devuelve las entradas pasadas por `sinSecretos`**, y eso vacía
        // la clave privada y el identificador de credencial — que es justo por lo
        // que hay que filtrar. Se cogen las candidatas por lo que sí viaja —clase y
        // sitio— y se miran enteras con `ver`, que es la regla que este proyecto ya
        // tiene escrita y en la que se cayó igual.
        const enteras = b
          .buscar("")
          .filter((x) => x.tipo === "llave" && x.rpId === rp)
          .map((x) => b.ver(x.id))
          .filter((x): x is Entrada => Boolean(x));
        const usables = llavesDe(enteras, rp, p.permitidas);
        // **Si el sitio las ha nombrado, quedan confirmadas** (ADR 0048): solo puede
        // pedir por su identificador una credencial que tenga registrada, así que esto
        // es la única señal fiable de que una llave no es huérfana.
        //
        // Es una escritura dentro de lo que parece una lectura, y se hace a sabiendas:
        // ocurre **una vez por llave** y sin ella no hay forma de distinguir una que el
        // sitio rechazó. Con la bóveda en solo lectura se sigue como si nada: lo que se
        // pierde es la marca, no la firma.
        if ((p.permitidas ?? []).length > 0 && porQueNoSeEscribe(b, e) === "") {
          for (const x of usables) {
            if (!x.confirmada) await b.poner({ ...x, confirmada: rfc3339(ahoraDelNucleo()) });
          }
        }
        return {
          ok: true,
          llaves: usables.map((x) => ({
            id: x.id,
            // Lo que se lee en el banner, y nada más. Ni el identificador de
            // credencial ni el de usuario: no hacen falta para elegir.
            nombre: x.nombreVisible || x.titulo,
          })),
        };
      }
      case "firmar-llave": {
        const rp = rpIdPermitido(p.rpId, p.origen ?? "");
        if (!rp) return mal("no-encaja", "Ese sitio no puede pedir esa llave de acceso");
        const x = b.ver(p.id ?? "");
        if (!x || x.tipo !== "llave" || x.papelera || x.rpId !== rp || !x.clavePrivada) {
          return mal("no-encaja", "Esa llave no es de este sitio");
        }
        const afirmacion = await afirmar(x, rp, p.origen ?? "", p.reto ?? "");
        // **Y se apunta cuándo se ha usado** (ADR 0048), espejo de `FirmarLlave` de Go.
        // Dice algo distinto de `confirmada`: esto solo prueba que alguien la eligió. Va
        // después de firmar, y si guardar falla **la firma sale igual**: lo que se pierde
        // es el dato. No se reescribe con la misma fecha —resolución de un segundo— ni con
        // la bóveda en solo lectura.
        // **`rfc3339(ahora())`, no `toISOString()`**: el formato tiene resolución de un
        // segundo y el reloj se para en las pruebas. Con los milisegundos dentro, lo que
        // escribe este lado no es lo que escribiría Go para el mismo instante.
        const cuando = rfc3339(ahoraDelNucleo());
        if (x.usada !== cuando && porQueNoSeEscribe(b, e) === "") {
          try {
            await b.poner({ ...x, usada: cuando });
          } catch {
            /* el dato se pierde; la firma no */
          }
        }
        return { ok: true, afirmacion };
      }
      // **Crear una llave de acceso** (ADR 0048, P3), espejo de `CrearLlave` de Go.
      //
      // El orden de las comprobaciones es parte del diseño: primero lo que no depende
      // de la bóveda, y solo al final se genera y se escribe. Lo que se va a rechazar
      // se rechaza sin tocar nada.
      case "crear-llave": {
        if (porQueNoSeEscribe(b, e)) throw new Error(porQueNoSeEscribe(b, e));
        const rp = rpIdPermitido(p.rpId, p.origen ?? "");
        if (!rp) return mal("no-encaja", "Ese sitio no puede crear una llave de acceso para ese dominio");
        const suyo = origenDe(p.origen ?? "");
        if (!suyo) return mal("no-encaja", "Esa dirección no vale");
        // **Sin `-7` no se crea nada**: es el único que Esfinge sabe firmar, y crearla
        // con otro la registraría en el sitio dejando la cuenta con una llave muerta.
        // Una lista vacía es «me da igual», que sí vale.
        if ((p.algoritmos ?? []).length > 0 && !(p.algoritmos ?? []).includes(-7)) {
          return mal("no-encaja", "Ese sitio pide un tipo de llave que Esfinge no sabe hacer");
        }
        const desafio = deBase64Url(p.reto ?? "");

        // Si el sitio dice que ya tiene una llave nuestra, no se hace otra.
        const excluidas = new Set(p.excluidas ?? []);
        if (excluidas.size > 0) {
          const suyas = b
            .buscar("")
            .filter((x) => x.tipo === "llave" && x.rpId === rp)
            .map((x) => b.ver(x.id))
            .filter((x): x is Entrada => Boolean(x));
          if (suyas.some((x) => x.idCredencial && excluidas.has(x.idCredencial))) {
            return mal("no-encaja", "Ya hay una llave de acceso de Esfinge para esa cuenta");
          }
        }

        const par = await crearLlave();
        const cose = await publicaEnCOSE(par.publica);
        const id = idDeCredencial();
        const nombre = (p.usuario ?? "").trim();
        const entrada = {
          id: "",
          tipo: "llave",
          titulo: (p.titulo ?? "").trim().slice(0, 120) || rp,
          rpId: rp,
          idCredencial: aBase64Url(id),
          idUsuario: p.idUsuario ?? "",
          nombreVisible: nombre,
          usuario: nombre,
          algoritmo: -7,
          clavePrivada: aBase64Url(par.privada),
          sitios: ["https://" + rp],
          creada: "",
          cambiada: "",
        } as Entrada;
        await b.poner(entrada);

        // **Los bytes, al final y con lo guardado.** Si guardar fallara, lo que no
        // puede pasar es que el sitio se quede con una llave que aquí no existe: eso
        // es una cuenta con una credencial registrada y sin forma de firmar con ella.
        const cliente = datosDelCliente("webauthn.create", desafio, suyo);
        const datos = await datosDelAutenticadorAlCrear(rp, BANDERAS_AL_CREAR, id, cose);
        return {
          ok: true,
          atestacion: {
            idCredencial: aBase64Url(id),
            datosDelCliente: aBase64Url(cliente),
            objeto: aBase64Url(objetoDeAtestacion(datos)),
            datosDelAutenticador: aBase64Url(datos),
            publica: aBase64Url(par.publica),
          },
        };
      }
      case "nunca-aqui":
        if (porQueNoSeEscribe(b, e)) throw new Error(porQueNoSeEscribe(b, e));
        await b.excluir(dominio);
        return { ok: true };
    }
  } catch (err) {
    return mal("no-encaja", (err as Error).message);
  }
  return mal("no-entiendo", "Esfinge no sabe hacer eso");
}

const SOLO_LECTURA = "Esta bóveda es de una versión más nueva de Esfinge y aquí no se puede escribir en ella";

/**
 * **Y la otra razón para no escribir, que no es la misma** (ADR 0052): la bóveda se
 * entiende perfectamente, lo que pasa es que es de otra persona y solo me dejó mirar.
 *
 * Son dos frases y no una porque un mensaje impreciso no es impreciso: señala a otro
 * sitio. «Actualiza Esfinge» ante un permiso de solo ver manda a mirar donde no hay nada.
 *
 * Y dice **lo que de verdad pasaría**: la clave para descifrar la tengo, así que escribir
 * aquí funcionaría — y se quedaría en este navegador para siempre, porque el servidor
 * rechaza la subida con un 403. Es lo mismo que la ventana dice en la pantalla de quién
 * tiene acceso, con las mismas palabras: lo impone el servidor, no el cifrado.
 */
const SOLO_VER = "Solo puedes ver esta bóveda compartida: lo que escribieras aquí no llegaría a nadie más";

/** Por qué no se puede escribir en la bóveda abierta, o vacío si sí se puede. */
function porQueNoSeEscribe(b: Boveda, e: EstadoDeLaFuente): string {
  if (b.soloLectura) return SOLO_LECTURA;
  if (e.soloVer === true) return SOLO_VER;
  return "";
}

function esEscritura(que: Peticion["que"]): boolean {
  // **Crear una llave de acceso es la escritura más cara de todas**, y por eso está
  // aquí y no en su `case`: una contraseña de más es molesta, y una llave de más en un
  // sitio es una credencial que él guarda sin que nadie la haya pedido.
  return (
    que === "guardar-cuenta" || que === "actualizar-cuenta" || que === "nunca-aqui" || que === "crear-llave"
  );
}

const leEncaja = (x: Entrada, dominio: string) => (x.sitios ?? []).some((s) => encaja(s, dominio));

/**
 * Firma una aserción con una llave de acceso.
 *
 * **El origen lo construye este lado**, del que puso el navegador, y jamás el que
 * mande la página: es lo que va dentro de `clientDataJSON` y lo que el sitio
 * compara. Y lo que sale son **los bytes exactos** que se han hasheado.
 */
async function afirmar(x: Entrada, rpId: string, origen: string, reto: string): Promise<Afirmacion> {
  const cliente = datosDelCliente("webauthn.get", deBase64Url(reto), origenDe(origen));
  const autenticador = await datosDelAutenticador(rpId, BANDERAS_AL_FIRMAR);
  const firma = await firmarConLlave(deBase64Url(x.clavePrivada ?? ""), await loQueSeFirma(autenticador, cliente));
  return {
    idCredencial: x.idCredencial ?? "",
    idUsuario: x.idUsuario,
    datosDelCliente: aBase64Url(cliente),
    datosDelAutenticador: aBase64Url(autenticador),
    firma: aBase64Url(firma),
  };
}

const cuentaDe = (x: Entrada): Cuenta => ({
  id: x.id,
  titulo: x.titulo,
  usuario: x.usuario ?? "",
  tieneCodigo: !!x.totp,
});

/** Solo credenciales y solo de ese sitio. Si tiene código se mira en la entrada entera. */
export function cuentasDe(b: Boveda, dominio: string): Cuenta[] {
  const out: Cuenta[] = [];
  for (const x of b.buscar("")) {
    if (x.tipo !== "credencial" || !leEncaja(x, dominio)) continue;
    out.push(cuentaDe(b.ver(x.id)!));
  }
  return out;
}

/**
 * Toda la bóveda, **sin filtrar por sitio** (ADR 0075). Sólo credenciales, igual
 * que `cuentasDe`, y con el sitio de cada una dentro: es lo que el panel devuelve
 * como origen al copiar, para que la comprobación de siempre pase por construcción.
 *
 * Se corta **antes** de abrir cada entrada, no después: saber si tiene segundo
 * factor obliga a mirarla entera, y hacerlo con todo lo que casa con «ab» sería
 * leer la bóveda para tirar casi todo.
 */
export function buscarEn(b: Boveda, texto: string): Cuenta[] {
  const out: Cuenta[] = [];
  for (const x of b.buscar(texto)) {
    if (x.tipo !== "credencial") continue;
    if (out.length >= TOPE_DE_RESULTADOS) break;
    out.push({ ...cuentaDe(b.ver(x.id)!), sitio: x.sitios?.[0] ?? "" });
  }
  return out;
}

/** Una entrada **que sea de ese sitio**: el único sitio por el que sale un secreto. */
function entradaDe(b: Boveda, id: string, dominio: string): Entrada {
  const x = b.ver(id);
  if (!x || x.papelera) throw new Error("Esa entrada ya no está en la bóveda");
  if (!leEncaja(x, dominio)) throw new Error("Esa entrada no es de ese sitio");
  return x;
}

async function codigoDe(x: Entrada): Promise<{ codigo: string; quedan: number }> {
  if (!x.totp) throw new Error("Esa entrada no tiene código de un solo uso");
  const s = leerSemilla(x.totp);
  const t = new Date();
  return { codigo: await codigoEn(s, t), quedan: Math.floor(quedan(s, t)) };
}

const mismoUsuario = (a: string, b: string) => a.trim().toLowerCase() === b.trim().toLowerCase();

/** «brevo.com» da «Brevo». Solo una propuesta. */
export function tituloDeSitio(dominio: string): string {
  const nombre = dominio.trim().split(".")[0];
  const r = Array.from(nombre);
  if (r.length === 0) return "Cuenta nueva";
  return r[0].toUpperCase() + r.slice(1).join("");
}

/** Qué proponer tras un envío, sin escribir nada. Las reglas de `Ofrecer` en Go, en el mismo orden. */
export function ofrecer(b: Boveda, origen: string, dominio: string, e: Peticion, noSeEscribe = ""): Oferta {
  const host = hostDe(origen);
  const nada: Oferta = { accion: "nada", sitio: host };
  const secreto = e.secreto ?? "";
  const usuarioEnvio = e.usuario ?? "";
  // **Si no se puede escribir, no se ofrece.** Con una bóveda de solo ver eso es lo
  // único que hay que decidir aquí: la tarjeta es iniciativa de Esfinge en la página de
  // otro, y proponer guardar algo que nunca va a salir de este navegador es media
  // promesa — que en un gestor de contraseñas es peor que ninguna.
  if (!secreto || noSeEscribe || b.excluido(dominio)) return nada;
  const delSitio = b
    .buscar("")
    .filter((x) => x.tipo === "credencial" && leEncaja(x, dominio))
    .map((x) => b.ver(x.id)!)
    .filter(Boolean);
  for (const x of delSitio) {
    if (x.secreto === secreto && (usuarioEnvio === "" || mismoUsuario(x.usuario ?? "", usuarioEnvio))) return nada;
  }
  const usuario = usuarioEnvio.trim();
  if (usuario) {
    const suya = delSitio.find((x) => mismoUsuario(x.usuario ?? "", usuario));
    if (suya) return { accion: "actualizar", sitio: host, cuentas: [cuentaDe(suya)] };
    return { accion: "guardar", sitio: host, titulo: tituloDeSitio(dominio) };
  }
  if (delSitio.length > 0) return { accion: "actualizar", sitio: host, cuentas: delSitio.map(cuentaDe) };
  return { accion: "guardar", sitio: host, titulo: tituloDeSitio(dominio) };
}

async function guardarCuenta(b: Boveda, origen: string, dominio: string, e: Peticion, noSeEscribe = ""): Promise<Cuenta> {
  if (noSeEscribe) throw new Error(noSeEscribe);
  if (!e.secreto) throw new Error("No hay ninguna contraseña que guardar");
  const host = hostDe(origen);
  if (!host) throw new Error("De esa dirección no se puede sacar un dominio");
  let titulo = (e.titulo ?? "").trim() || tituloDeSitio(dominio);
  titulo = Array.from(titulo).slice(0, 120).join("");
  const nueva: Entrada = {
    id: "",
    tipo: "credencial",
    titulo,
    usuario: (e.usuario ?? "").trim() || undefined,
    sitios: ["https://" + host],
    creada: "",
    cambiada: "",
  };
  cambiarSecreto(nueva, e.secreto, new Date());
  const puesta = await b.poner(nueva);
  return { id: "", titulo: puesta.titulo, usuario: puesta.usuario ?? "" };
}

async function actualizarCuenta(b: Boveda, id: string, dominio: string, e: Peticion, noSeEscribe = ""): Promise<Cuenta> {
  if (noSeEscribe) throw new Error(noSeEscribe);
  if (!e.secreto) throw new Error("No hay ninguna contraseña nueva");
  const x = entradaDe(b, id, dominio);
  if (x.tipo !== "credencial") throw new Error("Esa entrada no es una cuenta");
  cambiarSecreto(x, e.secreto, new Date());
  if (!x.usuario) x.usuario = (e.usuario ?? "").trim() || undefined;
  return cuentaDe(await b.poner(x));
}
