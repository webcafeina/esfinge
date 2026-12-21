/**
 * Lo que comparten los recorridos que retratan la ventana.
 *
 * Vivía dentro de `capturas.spec.ts`, y al escribir el recorrido de las candidatas
 * del rediseño iba a ser la segunda copia del mismo baile —abrir la bóveda ya
 * estaba escrito dos veces ahí dentro antes de extraerlo—. Un sitio del que
 * preguntan los dos, que es lo que en este proyecto ya ha costado ocho veces.
 */
import { expect, test, type Page } from "@playwright/test";

import { conLaLetraDeWindows, laLetraDeWindowsEstaPuesta } from "./letra-de-windows";

import { estaDeclarada } from "./catalogo-de-pantallas";

/**
 * No comprueba nada: recorre la interfaz sacando capturas para poder mirarla
 * antes de compilar. Se ejecuta a propósito, con
 * «pnpm exec playwright test capturas --project=claro».
 *
 * Vive aquí y no en un script suelto para aprovechar que la configuración ya
 * levanta el Go de verdad y Vite: así las capturas salen de la aplicación
 * funcionando, no de una maqueta.
 *
 * # El aspecto de cada sistema (ADR 0064)
 *
 * Con `CAPTURAS_SISTEMA=windows` el recorrido entero se hace **con el aspecto de
 * ese sistema**, pidiéndoselo por la URL (ver `frontend/src/plataforma.ts`), y las
 * capturas van a su propia carpeta. Eso es lo único que permite mirar Windows,
 * GNOME y KDE desde un servidor sin pantalla, que es donde se escribe esto, y es
 * sobre lo que el cliente elige: en Apolo las decisiones de aspecto se tomaron
 * así, generando **las dos opciones** y mirándolas.
 *
 * Y los dos temas salen gratis: son los dos proyectos de Playwright.
 */
const SISTEMA = process.env.CAPTURAS_SISTEMA ?? "";
const ESCRITORIO = process.env.CAPTURAS_ESCRITORIO ?? "";
const VIDRIO = process.env.CAPTURAS_VIDRIO === "si";

/**
 * **El tamaño con el que abre cada sistema**, que es con el que hay que retratarlo.
 *
 * Desde la ADR 0078 no es el mismo en los cuatro: macOS abre más ancho para que la
 * lista quepa al lado de la entrada. El recorrido lo tenía **escrito a mano en seis
 * sitios**, así que las capturas de macOS salían a 980 cuando la ventana de verdad
 * mide 1180: la ficha se retrataba en 444 px y de verdad mide 644. Eso no es un
 * detalle de la foto, es **sobre qué se decide** — una galería que enseña una
 * ventana más estrecha hace elegir con el espacio equivocado.
 *
 * El ancho manda y **sale de `app.VentanaDe`**, que es el único sitio donde se
 * decide. Como Go y TypeScript no pueden compartir la lista, hay una prueba que las
 * compara entre sí: `TestElArnesRetrataLaVentanaDeCadaSistema`.
 *
 * El alto **no** se ata: ahí el sistema se queda con lo suyo —la barra de título que
 * dibuja Wails, el menú— y cuánto es eso no se sabe desde aquí. 680 es lo que el
 * recorrido ha usado siempre y lo que cabe en la página de la galería.
 */
export const VENTANAS: Record<string, number> = {
  darwin: 1180,
  windows: 980,
  linux: 980,
};

/** El tamaño con el que retratar este sistema. */
export function laVentana(): { width: number; height: number } {
  return { width: VENTANAS[SISTEMA] ?? 980, height: 680 };
}

/** La carpeta: `capturas/windows-vidrio`, `capturas/linux-kde`, `capturas`… */
export const CARPETA =
  process.env.CAPTURAS_EN ??
  (SISTEMA
    ? `capturas/${SISTEMA}${ESCRITORIO ? `-${ESCRITORIO}` : ""}${VIDRIO ? "-vidrio" : ""}`
    : "capturas");

/**
 * Lo que la simulación de un sistema necesita además de su hoja.
 *
 * Hoy es una sola cosa: **la letra de Windows**, que en Linux no existe. Va antes de
 * cargar nada, y `retrato` comprueba que se está dibujando con ella.
 */
export async function vestirElSistema(page: Page) {
  if (SISTEMA === "windows") await conLaLetraDeWindows(page);
}

/** Lo que hay que afirmar antes de una foto: que el sistema está vestido de verdad. */
export async function afirmarElSistema(page: Page) {
  if (SISTEMA !== "windows") return;
  if (!(await laLetraDeWindowsEstaPuesta(page))) {
    throw new Error(
      "Se iba a retratar Windows con la letra de esta máquina. Falta llamar a `vestirElSistema` " +
        "antes de cargar la página.",
    );
  }
}

/** La raíz con lo que se le pide a la interfaz, para que `goto` sea siempre igual. */
export function raiz(extra = ""): string {
  const q = new URLSearchParams(extra);
  if (SISTEMA) q.set("sistema", SISTEMA);
  if (ESCRITORIO) q.set("escritorio", ESCRITORIO);
  if (VIDRIO) q.set("vidrio", "si");
  const cola = q.toString();
  return cola ? `/?${cola}` : "/";
}
/**
 * Saca una captura, **y sólo si está declarada** en `catalogo-de-pantallas.ts`.
 *
 * Vive aquí y no dentro de cada prueba porque eran tres copias de la misma línea
 * —la cuarta se habría escrito igual—, y porque la comprobación tiene que valer
 * para las tres: una captura que nadie ha declarado es una pantalla que la
 * galería va a enseñar sin que exista en ninguna lista, y eso es exactamente lo
 * que no se podía ver antes de que hubiera catálogo.
 */
export function retrato(donde: string, tema: string, page: Page) {
  return (n: string) => {
    if (!estaDeclarada(n)) {
      throw new Error(
        `La captura «${n}» no está declarada en catalogo-de-pantallas.ts, o está marcada como ` +
          `todavía sin retratar. Declárala ahí primero: el catálogo es la lista de lo que la ` +
          `galería puede enseñar.`,
      );
    }
    return afirmarElSistema(page).then(() => page.screenshot({ path: `${donde}/${n}-${tema}.png` }));
  };
}

/**
 * Pasa la bienvenida de la cuenta (ADR 0039), que tapa la ventana entera mientras no
 * haya bóveda ni modo elegido.
 *
 * **La alternativa del `or(...)` tiene que ser algo que no pueda convivir con la
 * bienvenida**, y ahí estaba el fallo: se esperaba al botón **o al campo de Cifrar**,
 * y ese campo ya está pintado por debajo —las secciones se esconden, no se desmontan
 * (2.9.0)—, así que el `or` se cumplía al instante, se preguntaba por el número
 * cuando la bienvenida todavía no existía, se contestaba cero y **no se pulsaba
 * nada**. El recorrido seguía, el campo estaba tapado, y el fallo salía treinta
 * segundos después señalando a otra línea.
 *
 * La barra lateral sí sirve de alternativa: durante la bienvenida no hay ninguna.
 */
export async function pasarLaBienvenida(page: Page, antesDePulsar?: () => Promise<void>) {
  const boton = page.getByRole("button", { name: "Usar en este ordenador" });
  // **Se espera a la bienvenida con plazo, no a «lo que llegue antes».** Que salga
  // depende de que Go conteste si hay modo elegido, y la barra lateral se pinta
  // antes de eso: esperando «el botón o la barra» se cumple con la barra, se
  // pregunta por el botón cuando todavía no existe, no se pulsa, y la bienvenida
  // aparece **encima** un instante después. Entonces lo que falla es el `fill` de
  // la línea siguiente, contra un campo que está ahí y tapado. Son ocho segundos
  // sólo cuando no hay bienvenida, que es el caso del servidor reutilizado.
  const haySaludo = await boton
    .waitFor({ state: "visible", timeout: 8_000 })
    .then(() => true)
    .catch(() => false);
  if (haySaludo) {
    if (antesDePulsar) await antesDePulsar();
    await boton.click();
  }
  // **Y se afirma que se ha pasado de verdad.** Pulsar y seguir deja el fallo
  // saliendo en la línea de después —un `fill` que espera noventa segundos por un
  // campo que está tapado—, y eso manda a mirar el campo en vez de la bienvenida.
  // Pasó dos veces el 2026-12-10, las dos con el mismo síntoma engañoso.
  await expect(
    page.locator(".lateral"),
    "no se ha pasado de la bienvenida: no se pulsó o pulsar no hizo nada",
  ).toBeVisible({ timeout: 20_000 });
}

/** La contraseña maestra de las capturas. No es un secreto de nadie: la bóveda la
 *  crea el recorrido en la carpeta aislada del servidor de desarrollo. */
export const MAESTRA = "caballo grapa batería correcto";

/**
 * Deja la bóveda abierta y la lista delante, creándola si hace falta.
 *
 * **Se espera a que haya algo antes de preguntar cuál hay.** `isVisible` no espera:
 * con la pantalla aún pintándose contesta que no a las dos, no se crea ni se abre
 * nada, y lo que falla es la línea de después. Es la misma trampa que la bienvenida.
 *
 * Y vale para las tres escenas que entran en la bóveda porque **el Go es uno y la
 * bóveda sobrevive entre pruebas y entre temas**: la primera la crea y las demás se
 * la encuentran hecha, así que el baile tiene que saber hacer las dos cosas. Escrito
 * tres veces se desalinea solo, que es lo que aquí ya ha costado ocho veces.
 */
export async function abrirLaBoveda(page: Page) {
  const dentro = page.locator(".contenido");
  const boton = (n: string) => dentro.getByRole("button", { name: n, exact: true });
  const maestra = MAESTRA;
  await page.locator(".lateral").getByRole("button", { name: "Personal", exact: true }).click();
  await boton("Seguir")
    .or(boton("Abrir la bóveda"))
    .or(page.locator("#boveda-buscar"))
    .first()
    .waitFor({ timeout: 20_000 });
  if (await boton("Seguir").isVisible().catch(() => false)) {
    await page.locator("#boveda-maestra").fill(maestra);
    await page.locator("#boveda-maestra-2").fill(maestra);
    await boton("Seguir").click();
    await page.getByText("La he apuntado en un sitio seguro").click();
    await boton("Abrir mi bóveda").click();
  } else if (await boton("Abrir la bóveda").isVisible().catch(() => false)) {
    await page.locator("#boveda-llave").fill(maestra);
    await boton("Abrir la bóveda").click();
  }
  await page.locator("#boveda-buscar").waitFor({ timeout: 20_000 });
}

/**
 * Lleva a «Cifrar».
 *
 * **Desde el 2026-12-10 la aplicación abre en la bóveda** (ADR 0077), así que el
 * recorrido ya no empieza donde empezaba. Y las secciones **se esconden, no se
 * desmontan**: una captura que vaya directa a los campos de cifrar los encuentra en
 * el DOM pero invisibles, y lo que se ve es un plazo agotado sobre un elemento que el
 * registro enseña resuelto.
 *
 * Esto no lo cazó `make e2e`: **el recorrido de capturas es otro objetivo** y no corre
 * en esa tanda, así que el cambio pasó por una puerta verde y se cayó al retratar.
 */
export async function aCifrar(page: Page) {
  await page.locator(".lateral").getByRole("button", { name: "Cifrar o descifrar", exact: true }).click();
  await expect(page.getByLabel("Qué quieres cifrar"), "no se ha llegado a «Cifrar»").toBeVisible();
}

/**
 * Deja una credencial en la bóveda y devuelve su título, abriéndola si hace falta.
 *
 * **Vive aquí y no dentro de una prueba porque varias la necesitan** —las de macOS y,
 * desde su Tanda B, las de Windows—, y la primera
 * versión de esto la creaba en una y la daba por puesta en la otra: corriendo la
 * segunda sola —que es lo que se hace al mutar— se quedaba esperando veinte segundos
 * una entrada que nadie había creado, y entonces el rojo **no dice si la mutación se
 * ha cazado**. Una prueba que depende de otra no es una prueba, es media.
 */
export async function conUnaEntrada(page: Page, titulo: string) {
  const dentro = page.locator(".contenido");
  // **Se espera a que la bóveda conteste antes de preguntar nada**: su recuento se
  // pinta con las entradas ya cargadas, el buscador antes. Y «¿está ya?» se pregunta
  // esperando y no contando, que `count()` es una foto instantánea y contesta cero
  // con las entradas en camino — así se crean copias de lo que ya estaba.
  await dentro.getByText(/en total/).first().waitFor({ timeout: 20_000 });
  const yaEsta = await page
    .getByText(titulo)
    .first()
    .waitFor({ state: "visible", timeout: 4_000 })
    .then(() => true)
    .catch(() => false);
  if (!yaEsta) {
    await dentro.getByRole("button", { name: "Nueva", exact: true }).click();
    await dentro.getByRole("tab", { name: "Credencial", exact: true }).click();
    await page.locator("#boveda-titulo").fill(titulo);
    await page.locator("#boveda-usuario").fill("alvaro@webcafeina.com");
    await page.locator("#boveda-secreto").fill("una-contraseña-de-ejemplo");
    await dentro.getByRole("button", { name: "Guardar", exact: true }).click();
  }
  await dentro.getByText(titulo).first().waitFor({ timeout: 20_000 });
  await page.getByText(titulo).first().click();
  await dentro.getByRole("button", { name: "Editar", exact: true }).waitFor({ timeout: 20_000 });
  return dentro;
}
