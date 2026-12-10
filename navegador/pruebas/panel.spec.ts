import { expect, test, type Page } from "@playwright/test";
import { build } from "vite";
import { mkdtempSync, readFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { dirname, extname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { tinteDe } from "../../frontend/src/monograma";
import { VERSION_DEL_AVISO } from "../src/consentimiento";

const aqui = dirname(fileURLToPath(import.meta.url));

/**
 * El panel, compilado de verdad y movido con una `chrome` de mentira.
 *
 * # Por qué existe
 *
 * **Los dos fallos de la 2.18.0 estaban fuera de lo probado.** La detección de
 * campos tenía doce casos en un Chromium de verdad; lo que la envuelve no lo
 * probaba nadie, y ahí salieron el oyente que contestaba desde el `iframe` del
 * captcha y el relleno a mano que no escribía. Los dos los vio el cliente a la
 * primera. Esto prueba **el panel**, que es la mitad de ese envoltorio.
 *
 * No carga la extensión en el navegador —eso sigue siendo deuda, y es la otra
 * mitad—, pero sí el `panel.html` que se publica, compilado con la configuración
 * de verdad, con la marca, los tokens y el CSS dentro. Lo falso es solo el
 * trabajador de fondo y la página, que aquí contestan lo que cada caso necesita.
 */

let compilado = "";

test.beforeAll(async () => {
  compilado = mkdtempSync(join(tmpdir(), "esfinge-panel-"));
  await build({
    configFile: resolve(aqui, "../vite.config.ts"),
    logLevel: "silent",
    build: { outDir: compilado, emptyOutDir: true },
  });
});

/** Lo que contesta la `chrome` de mentira en cada caso. */
type Guion = {
  /** Lo que contesta el trabajador a «cuentas». */
  cuentas: unknown;
  /** Lo que contesta el trabajador a «buscar» (ADR 0075). */
  buscado?: unknown;
  /**
   * Lo que contestan las tramas de la página al pedir «rellenar», con el retraso
   * de cada una. **Varias a propósito**: `tabs.connect` llega a todas las tramas.
   */
  tramas?: { ms: number; r: unknown }[];
  /** El icono que el navegador dice tener de la pestaña. */
  favicon?: string;
  /** Si ya se ha aceptado el aviso de datos (ADR 0033). Por defecto, sí. */
  aceptado?: boolean;
  /**
   * La versión del aviso que se da por aceptada. **Se pasa y no se escribe a
   * mano**: subirla es lo que hace que el panel vuelva a preguntar, y una prueba
   * con el número escrito dentro se cae sola en cuanto alguien la sube.
   */
  aviso?: number;
  /**
   * Lo que el trabajador contesta a lo de la cuenta —`{cuenta: …}`— en su campo
   * `estado`. Sin esto, el panel no pinta nada de la cuenta y el selector de bóveda no
   * existe: los mensajes de la cuenta caían en el `else` del doble, que contesta lo del
   * portapapeles (ADR 0052).
   */
  estado?: unknown;
};

/** Lo que la `chrome` de mentira deja a la vista de las pruebas. */
type Rastro = {
  /** Lo que el panel ha mandado al trabajador de fondo. */
  __mensajes: { que: string }[];
  /** Lo que el panel ha guardado en `storage.local`. */
  __guardado: Record<string, { version: number }>;
  /**
   * Cuántas veces el panel ha intentado cerrarse.
   *
   * **Hace falta porque `window.close()` no cierra esta página**: Playwright la abre
   * con `goto`, no un guion, así que el navegador se niega y no pasa nada. Sin
   * contarlo, una prueba de «Escape **no** cierra el panel» pasa en verde con el
   * arreglo quitado — y encima por otra razón que tampoco es la suya: en Chromium un
   * `type="search"` lo vacía **el propio navegador** con Escape. Comprobado mutando.
   */
  __cerrado: number;
};

const ORIGEN = "http://panel.esfinge.test";
const TIPOS: Record<string, string> = {
  ".html": "text/html",
  ".css": "text/css",
  ".js": "text/javascript",
};

async function abrir(page: Page, guion: Guion) {
  guion = { aviso: VERSION_DEL_AVISO, ...guion };
  const errores: string[] = [];
  page.on("pageerror", (e) => errores.push(String(e)));
  page.on("console", (m) => m.type() === "error" && errores.push(m.text()));

  await page.route(`${ORIGEN}/**`, (ruta) => {
    const fichero = new URL(ruta.request().url()).pathname;
    try {
      ruta.fulfill({
        body: readFileSync(join(compilado, fichero)),
        contentType: TIPOS[extname(fichero)] ?? "application/octet-stream",
      });
    } catch {
      ruta.fulfill({ status: 404 });
    }
  });

  await page.addInitScript((g: Guion) => {
    type Oyente = (m: unknown) => void;
    const puerto = (alMandar: (m: unknown, oyentes: Oyente[]) => void) => {
      const oyentes: Oyente[] = [];
      return {
        onMessage: { addListener: (f: Oyente) => oyentes.push(f) },
        onDisconnect: { addListener: () => {} },
        disconnect() {},
        postMessage(m: unknown) {
          alMandar(m, oyentes);
        },
      };
    };
    const rastro = globalThis as unknown as Rastro;
    rastro.__cerrado = 0;
    window.close = () => {
      rastro.__cerrado++;
    };
    rastro.__mensajes = [];
    rastro.__guardado =
      g.aceptado === false ? {} : { consentimiento: { version: g.aviso ?? 0 } };
    (globalThis as Record<string, unknown>).chrome = {
      storage: {
        local: {
          get: async () => ({ ...rastro.__guardado }),
          set: async (o: Record<string, { version: number }>) => {
            Object.assign(rastro.__guardado, o);
          },
        },
        onChanged: { addListener: () => {}, removeListener: () => {} },
      },
      runtime: {
        getManifest: () => ({ version: "9.9.9" }),
        connect: () =>
          puerto((m, oyentes) => {
            rastro.__mensajes.push(m as { que: string });
            const p = m as { que?: string; cuenta?: string };
            // **Lo de la cuenta se distingue por el campo y no por el valor**: el
            // protocolo del canal usa `que` y el de la cuenta `cuenta`, y así un verbo
            // nuevo de la cuenta no se cuela como una respuesta del portapapeles.
            const r =
              p.cuenta !== undefined
                ? { ok: true, estado: g.estado }
                : p.que === "cuentas"
                  ? g.cuentas
                  : p.que === "buscar"
                    ? g.buscado
                    : { ok: true, copiado: { portapapeles: 30 } };
            setTimeout(() => oyentes.forEach((f) => f(r)), 10);
          }),
      },
      tabs: {
        query: async () => [{ id: 7, url: "https://login.ejemplo.es/entrar", favIconUrl: g.favicon }],
        connect: () =>
          puerto((_, oyentes) => {
            for (const t of g.tramas ?? []) setTimeout(() => oyentes.forEach((f) => f(t.r)), t.ms);
          }),
      },
    };
  }, guion);

  await page.goto(`${ORIGEN}/panel.html`);
  return errores;
}

const TRES = {
  ok: true,
  cuentas: [
    { id: "1", titulo: "Correo", usuario: "yo@ejemplo.es", tieneCodigo: true },
    { id: "2", titulo: "Correo de la agencia", usuario: "agencia@ejemplo.es", tieneCodigo: false },
    { id: "3", titulo: "", usuario: "", tieneCodigo: true },
  ],
};

test("una fila por cuenta, y el código solo en las que lo tienen", async ({ page }) => {
  const errores = await abrir(page, { cuentas: TRES });

  const filas = page.locator("#lista li");
  await expect(filas).toHaveCount(3);
  await expect(page.locator("#cargando")).toBeHidden();

  await expect(filas.nth(0).getByRole("button", { name: "Copiar el código de un solo uso" })).toHaveCount(1);
  await expect(filas.nth(1).getByRole("button", { name: "Copiar el código de un solo uso" })).toHaveCount(0);

  // Lo que falta se dice, no se deja en blanco: con varias cuentas del mismo
  // sitio, la segunda línea es lo único que las distingue.
  await expect(filas.nth(2)).toContainText("Sin título");
  await expect(filas.nth(2)).toContainText("Sin usuario");

  expect(errores).toEqual([]);
});

/**
 * **El «Rellenar» de todas las filas cae en la misma columna.** En la primera
 * captura del panel nuevo no caía: la fila sin código tenía las acciones más
 * estrechas y su botón se iba a la derecha. Una prueba lo mide porque este tipo
 * de cosa vuelve sola en cuanto alguien toca el CSS.
 */
test("los botones de rellenar están alineados aunque falte el de código", async ({ page }) => {
  await abrir(page, { cuentas: TRES });
  // Primero que estén: medir antes de que llegue la lista era una carrera que la
  // pregunta por la cuenta (E2), una más al abrir, hizo visible.
  await expect(page.locator(".rellenar")).toHaveCount(3);
  const xs = await page.locator(".rellenar").evaluateAll((bs) => bs.map((b) => Math.round(b.getBoundingClientRect().left)));
  expect(xs).toHaveLength(3);
  expect(new Set(xs).size).toBe(1);
});

/**
 * **El reloj va el último de la fila, y su hueco sólo existe si alguien lo usa**
 * (2026-12-10). El hueco está para lo de arriba —que «Rellenar» no se mueva—, y con el
 * reloj en medio, una fila sin código enseñaba un diente de menos **entre dos botones**.
 *
 * **Las dos pruebas van con cuenta a propósito**, que es lo único que saca el botón de
 * «Mandar una copia». Sin él, el reloj es el último por no haber nadie detrás, así que el
 * orden viejo y el nuevo son **indistinguibles**: la prueba no podría ver lo que dice
 * vigilar. Y es el caso del cliente, que es donde se vio.
 *
 * Mutadas las dos, las dos rojas: devolver el reloj al medio cae en la primera, y volver
 * a poner el hueco siempre cae en la segunda.
 */
const glifos = (page: Page) =>
  page.locator("#lista li .acciones").evaluateAll((as) =>
    as.map((a) => [...a.children].map((e) => e.getAttribute("data-glifo") ?? e.className)),
  );

test("el reloj va el último de la fila, detrás del sobre", async ({ page }) => {
  await abrir(page, { cuentas: TRES, estado: CON_COMPARTIDA });
  await expect(page.locator("#lista li")).toHaveCount(3);
  await expect(page.getByRole("button", { name: "Mandar una copia" }).first()).toBeVisible();
  expect(await glifos(page)).toEqual([
    ["rellenar", "llave", "sobre", "reloj"],
    ["rellenar", "llave", "sobre", "icono-hueco"],
    ["rellenar", "llave", "sobre", "reloj"],
  ]);
});

test("sin ninguna cuenta con código, la columna del reloj no existe", async ({ page }) => {
  await abrir(page, {
    cuentas: {
      ok: true,
      cuentas: [
        { id: "1", titulo: "Correo", usuario: "yo@ejemplo.es", tieneCodigo: false },
        { id: "2", titulo: "Correo de la agencia", usuario: "agencia@ejemplo.es", tieneCodigo: false },
      ],
    },
    estado: CON_COMPARTIDA,
  });
  await expect(page.locator("#lista li")).toHaveCount(2);
  await expect(page.getByRole("button", { name: "Mandar una copia" }).first()).toBeVisible();
  expect(await glifos(page)).toEqual([
    ["rellenar", "llave", "sobre"],
    ["rellenar", "llave", "sobre"],
  ]);
  // Y lo que el hueco protege sigue en pie: todos los «Rellenar» en la misma columna.
  const xs = await page.locator(".rellenar").evaluateAll((bs) => bs.map((b) => Math.round(b.getBoundingClientRect().left)));
  expect(new Set(xs).size).toBe(1);
});

/**
 * Lo que viene de la bóveda se escribe como texto. El título de una entrada lo
 * escribió alguien —o salió de un CSV importado—, y el panel vive dentro de la
 * extensión, con sus permisos.
 */
test("un título con HTML dentro se enseña como texto", async ({ page }) => {
  const errores = await abrir(page, {
    cuentas: {
      ok: true,
      cuentas: [{ id: "1", titulo: '<img src=x onerror="document.title=1">', usuario: "<b>yo</b>" }],
    },
  });
  await expect(page.locator("#lista li")).toHaveCount(1);
  await expect(page.locator("#lista img, #lista b")).toHaveCount(0);
  await expect(page.locator("#lista li .nombre")).toHaveText('<img src=x onerror="document.title=1">');
  expect(await page.title()).toBe("Esfinge");
  expect(errores).toEqual([]);
});

/**
 * **El fallo de la 2.18.0, reproducido.** `tabs.connect` sin `frameId` llega a
 * todas las tramas de la pestaña: el `iframe` del captcha contestaba «aquí no hay
 * formulario» antes que la trama buena, y el panel se quedaba con eso en una
 * página que acababa de rellenarse sola.
 */
test("si una trama dice que no y otra que sí, gana el sí", async ({ page }) => {
  await abrir(page, {
    cuentas: TRES,
    tramas: [
      { ms: 10, r: { ok: false, error: "Aquí no hay ningún formulario de entrar que Esfinge sepa rellenar." } },
      { ms: 150, r: { ok: true } },
    ],
  });
  await page.locator(".rellenar").first().click();
  await expect(page.locator("#resultado")).toHaveText("Rellenado.");
  await expect(page.locator("#resultado")).toHaveClass(/bien/);
});

test("si todas dicen que no, se dice lo que dijeron", async ({ page }) => {
  await abrir(page, {
    cuentas: TRES,
    tramas: [{ ms: 10, r: { ok: false, error: "Aquí no hay ningún formulario de entrar que Esfinge sepa rellenar." } }],
  });
  await page.locator(".rellenar").first().click();
  await expect(page.locator("#resultado")).toHaveText(/Aquí no hay ningún formulario/);
  await expect(page.locator("#resultado")).toHaveClass(/mal/);
});

/**
 * Sin Esfinge, **lo que hay que hacer y lo que dijo el navegador van aparte**. Lo
 * segundo es lo único que distingue un manifiesto que falta de un binario que no
 * se puede ejecutar, así que no se esconde; pero no se mezcla con la instrucción.
 */
test("sin Esfinge, la instrucción y el detalle del navegador van separados", async ({ page }) => {
  const errores = await abrir(page, {
    cuentas: {
      ok: false,
      motivo: "sin-esfinge",
      error:
        "No se puede hablar con Esfinge. Comprueba que está instalada y que el canal con el " +
        "navegador está encendido en sus Ajustes. El navegador dice: Specified native messaging host not found.",
    },
  });
  await expect(page.locator("#estado h1")).toHaveText("No se encuentra Esfinge");
  await expect(page.locator("#estado .texto")).not.toContainText("El navegador dice");
  await expect(page.locator("#estado .detalle")).toHaveText("Specified native messaging host not found.");
  await expect(page.locator("#lista")).toBeHidden();
  expect(errores).toEqual([]);
});

/* ------------------------------------------------ la segunda pasada visual */

/**
 * El cuadro de cada cuenta sale de **la misma función que la ventana**, con el sitio
 * de la pestaña: el mismo sitio, el mismo color, en los dos sitios.
 */
test("el cuadro de la inicial tiene el tinte de la ventana para ese sitio", async ({ page }) => {
  await abrir(page, { cuentas: TRES });
  const cuadros = page.locator("#lista li .monograma");
  await expect(cuadros).toHaveCount(3);
  const esperado = String(tinteDe("login.ejemplo.es"));
  for (const t of await cuadros.evaluateAll((cs) => cs.map((c) => (c as HTMLElement).dataset.tinte))) {
    expect(t).toBe(esperado);
  }
  await expect(cuadros.nth(0)).toHaveText("C");
});

/**
 * **El icono de la web nunca se pide a internet**, que es la regla de la ADR 0024.
 * En Firefox —aquí, porque el manifiesto de mentira no lleva el permiso `favicon`—
 * solo vale uno incrustado; uno con `https:` se descarta y sale la inicial.
 */
test("el icono de la web nunca sale de internet", async ({ page }) => {
  const peticiones: string[] = [];
  page.on("request", (r) => peticiones.push(r.url()));
  await abrir(page, { cuentas: TRES, favicon: "https://login.ejemplo.es/favicon.ico" });
  await expect(page.locator("#lista li")).toHaveCount(3);
  await expect(page.locator("#favicon")).toBeHidden();
  await expect(page.locator("#inicial-sitio")).toBeVisible();
  expect(peticiones.filter((u) => u.includes("ejemplo.es"))).toEqual([]);
});

test("con un icono incrustado, se enseña", async ({ page }) => {
  const punto =
    "data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mP8z8DwHwAFBQIAX8jx0gAAAABJRU5ErkJggg==";
  await abrir(page, { cuentas: TRES, favicon: punto });
  await expect(page.locator("#favicon")).toBeVisible();
  await expect(page.locator("#inicial-sitio")).toBeHidden();
});

test("«Abierta» cuando la bóveda contesta, y no cuando está cerrada", async ({ page }) => {
  await abrir(page, { cuentas: TRES });
  await expect(page.locator("#abierta")).toBeVisible();

  const otra = await page.context().newPage();
  await abrir(otra, { cuentas: { ok: false, motivo: "cerrada" } });
  await expect(otra.locator("#estado h1")).toHaveText("La bóveda está cerrada");
  await expect(otra.locator("#abierta")).toBeHidden();
});

test("al rellenar, la fila dice «✓ Hecho» y luego vuelve", async ({ page }) => {
  await abrir(page, { cuentas: TRES, tramas: [{ ms: 50, r: { ok: true } }] });
  const boton = page.locator(".rellenar").first();
  await boton.click();
  await expect(boton).toHaveText("✓ Hecho");
  await expect(boton).toHaveText("Rellenar", { timeout: 4000 });
});

/**
 * **Sin tocar el ratón, y sin marco hasta usar el teclado.** En la 2.20.0 la primera
 * fila salía marcada al abrir el panel, sin que nadie tocara nada, y se leía como
 * seleccionada. Ahora al abrir no hay marco, Intro rellena la primera, y las flechas
 * marcan y mueven.
 */
const sombraDe = (li: import("@playwright/test").Locator) =>
  li.evaluate((e) => getComputedStyle(e).boxShadow);

test("con el teclado: sin marco al abrir, e Intro rellena la primera", async ({ page }) => {
  await abrir(page, { cuentas: TRES, tramas: [{ ms: 20, r: { ok: true } }] });
  const filas = page.locator("#lista li");
  await expect(filas).toHaveCount(3);
  await expect(filas.nth(0)).not.toBeFocused();
  expect(await sombraDe(filas.nth(0))).toBe("none");
  await page.keyboard.press("Enter");
  await expect(page.locator("#resultado")).toHaveText("Rellenado.");
});

test("con el teclado: las flechas marcan y mueven, e Intro rellena la marcada", async ({ page }) => {
  await abrir(page, { cuentas: TRES, tramas: [{ ms: 20, r: { ok: true } }] });
  const filas = page.locator("#lista li");
  await expect(filas).toHaveCount(3);
  await page.keyboard.press("ArrowDown");
  await expect(filas.nth(0)).toBeFocused();
  expect(await sombraDe(filas.nth(0))).not.toBe("none");
  await page.keyboard.press("ArrowDown");
  await expect(filas.nth(1)).toBeFocused();
  await page.keyboard.press("ArrowUp");
  await expect(filas.nth(0)).toBeFocused();
  await page.keyboard.press("Enter");
  await expect(page.locator("#resultado")).toHaveText("Rellenado.");
});

/**
 * **La esfinge tenue es el icono de verdad y va sin color** (pedido el 2026-12-09).
 *
 * Lo del color no es gusto: el oro es marca y **en una pantalla de trabajo no entra**
 * (ADR 0021). Quitarle el `grayscale` dejaría el icono entero —oro incluido— de fondo
 * de un aviso, que es exactamente lo que esa ficha prohíbe, y **no lo diría ninguna
 * otra prueba**: no es texto, así que el contraste no lo mide.
 */
test("la esfinge tenue en los avisos, sin color, y la firma al pie", async ({ page }) => {
  await abrir(page, { cuentas: { ok: true, cuentas: [] } });
  await expect(page.locator("#estado h1")).toHaveText("No hay cuentas de este sitio");
  const tenue = page.locator("#estado .tenue img");
  await expect(tenue).toHaveCount(1);
  // **Y es la silueta sin placa, no el icono de la aplicación.** Con la placa, en
  // gris no queda una silueta sino un azulejo, y de fondo de un aviso eso es una
  // mancha: lo vio el cliente en la captura del 2026-12-09. Se mira el dibujo que
  // viaja dentro, que es lo único que distingue los dos.
  const dibujo = decodeURIComponent(
    (await tenue.getAttribute("src"))!.replace("data:image/svg+xml;utf8,", ""),
  );
  expect(dibujo).toContain("<svg");
  expect(dibujo).not.toContain('rx="228"'); // la placa del icono de la aplicación

  // **Y el recuadro da para el contorno entero.** El `viewBox` del fichero está
  // ajustado al trazado, así que el contorno de piedra —90 de grosor, o sea 45 por
  // fuera— se sale por arriba y por abajo y **lo recorta el propio `viewBox`**. En
  // la barra son 0,3 px; a 112 la cabeza sale plana, que es como lo vio el cliente
  // el 2026-12-09. Los dos números son los extremos del dibujo con su contorno: el
  // tocado empieza en 150 y el ojal acaba en 946.
  const [x, y, ancho, alto] = /viewBox="([-\d.\s]+)"/
    .exec(dibujo)![1]
    .trim()
    .split(/\s+/)
    .map(Number);
  expect(y).toBeLessThanOrEqual(150 - 45);
  expect(y + alto).toBeGreaterThanOrEqual(946 + 45);
  // Y de lado, que el tocado es lo más ancho: de 214 a 810.
  expect(x).toBeLessThanOrEqual(214 - 45);
  expect(x + ancho).toBeGreaterThanOrEqual(810 + 45);
  const como = await tenue.evaluate((e) => {
    const s = getComputedStyle(e);
    return { filtro: s.filter, opacidad: Number(s.opacity) };
  });
  expect(como.filtro).toContain("grayscale");
  // Y tenue de verdad: de fondo, no compitiendo con el texto de delante.
  expect(como.opacidad).toBeGreaterThan(0);
  expect(como.opacidad).toBeLessThan(0.3);
  await expect(page.locator("footer .firma")).toHaveText("▍webcafeína");
});

/**
 * **Y en la cabecera va en color**, que es la otra mitad de lo mismo: ahí la marca sí
 * es marca —está al lado del nombre— y no el fondo de una pantalla de trabajo.
 */
test("el icono de la cabecera va en color", async ({ page }) => {
  await abrir(page, { cuentas: TRES });
  const marca = page.locator("header .marca img");
  await expect(marca).toHaveCount(1);
  expect(await marca.evaluate((e) => getComputedStyle(e).filter)).not.toContain("grayscale");
});

/**
 * **La esfinge tenue, entera dentro del aviso.** En la 2.20.0 salía desplazada fuera
 * de su caja y la caja la recortaba por abajo, así que se veía cortada y parecía mal
 * dibujada. Se mide la caja del dibujo contra la del aviso.
 */
test("la esfinge tenue cabe entera dentro del aviso", async ({ page }) => {
  await abrir(page, { cuentas: { ok: false, motivo: "cerrada" } });
  await expect(page.locator("#estado h1")).toHaveText("La bóveda está cerrada");
  const [dibujo, aviso] = await Promise.all([
    page.locator("#estado .tenue").boundingBox(),
    page.locator("#estado").boundingBox(),
  ]);
  expect(dibujo && aviso).toBeTruthy();
  expect(dibujo!.x).toBeGreaterThanOrEqual(aviso!.x);
  expect(dibujo!.y).toBeGreaterThanOrEqual(aviso!.y);
  expect(dibujo!.x + dibujo!.width).toBeLessThanOrEqual(aviso!.x + aviso!.width + 0.5);
  expect(dibujo!.y + dibujo!.height).toBeLessThanOrEqual(aviso!.y + aviso!.height + 0.5);
});

/**
 * **«Rellenar» con la letra del panel, fijada.** En Chrome de macOS salía más pequeño
 * que en Firefox, porque el botón traía la letra de su aspecto nativo. Esta prueba no
 * puede reproducir macOS, pero sí vigilar que el botón no depende de heredarla: sin
 * aspecto nativo y con el mismo tamaño que el título de la cuenta.
 */
test("el botón «Rellenar» lleva la letra del panel y no la del sistema", async ({ page }) => {
  await abrir(page, { cuentas: TRES });
  const boton = page.locator(".rellenar").first();
  const nombre = page.locator("#lista li .nombre").first();
  const [estiloBoton, tamanoNombre] = await Promise.all([
    boton.evaluate((b) => {
      const e = getComputedStyle(b);
      return { tamano: e.fontSize, aspecto: e.appearance };
    }),
    nombre.evaluate((n) => getComputedStyle(n).fontSize),
  ]);
  expect(estiloBoton.aspecto).toBe("none");
  expect(estiloBoton.tamano).toBe(tamanoNombre);
});

/**
 * **Y el texto del aviso no pisa la esfinge tenue.** Al dejarla entera, el texto
 * largo —el de «No se encuentra Esfinge», con su detalle— le pasaba por encima. Se
 * mide con el aviso más largo que hay.
 */
test("el texto del aviso no pasa por encima de la esfinge tenue", async ({ page }) => {
  await abrir(page, {
    cuentas: {
      ok: false,
      motivo: "sin-esfinge",
      error:
        "No se puede hablar con Esfinge. Comprueba que está instalada y que el canal con el " +
        "navegador está encendido en sus Ajustes. El navegador dice: Specified native messaging host not found.",
    },
  });
  await expect(page.locator("#estado .detalle")).toBeVisible();
  const dibujo = await page.locator("#estado .tenue").boundingBox();
  for (const sitio of ["#estado h1", "#estado .texto", "#estado .detalle"]) {
    const derecha = await page.locator(sitio).evaluate((e) => {
      // El borde derecho de lo escrito, no de la caja: un párrafo ocupa todo el ancho
      // aunque sus líneas no lleguen.
      const rango = document.createRange();
      rango.selectNodeContents(e);
      return Math.max(...[...rango.getClientRects()].map((r) => r.right));
    });
    expect(derecha, `${sitio} pisa la esfinge`).toBeLessThanOrEqual(dibujo!.x);
  }
});

/* -------------------------------------------- el aviso de datos (ADR 0033) */

const rastro = (page: Page): Promise<Rastro> =>
  page.evaluate(() => {
    // **Los dos campos y no `globalThis`**: la ventana entera no se puede pasar de la
    // página a la prueba, y llega vacía.
    const g = globalThis as unknown as Rastro;
    return { __mensajes: g.__mensajes, __guardado: g.__guardado };
  });

test("aviso de datos: sin aceptarlo, se enseña y no se pregunta nada a Esfinge", async ({ page }) => {
  const errores = await abrir(page, { cuentas: TRES, aceptado: false });
  await expect(page.locator("#aviso")).toBeVisible();
  await expect(page.locator("#aviso h1")).toHaveText("Esfinge y tus datos");
  await expect(page.locator("#lista")).toBeHidden();
  await expect(page.locator("#cargando")).toBeHidden();
  // **La prueba que importa**: ni una petición al trabajador de fondo, que es lo que
  // emparejaría el navegador y haría salir el aviso de permiso en Esfinge.
  await page.waitForTimeout(300);
  expect((await rastro(page)).__mensajes).toEqual([]);
  expect(errores).toEqual([]);
});

test("aviso de datos: aceptarlo lo guarda con su versión y trae las cuentas", async ({ page }) => {
  await abrir(page, { cuentas: TRES, aceptado: false });
  await page.click("#aceptar");
  await expect(page.locator("#lista li")).toHaveCount(3);
  await expect(page.locator("#aviso")).toBeHidden();
  const r = await rastro(page);
  expect(r.__guardado.consentimiento.version).toBe(VERSION_DEL_AVISO);
  // Primero el estado de la cuenta —¿hay cuenta y está cerrada?— y luego las
  // cuentas del sitio. Nada antes de aceptar, que es lo que mira la prueba de arriba.
  expect(r.__mensajes.map((m) => (m as { que?: string; cuenta?: string }).que ?? `cuenta:${(m as { cuenta?: string }).cuenta}`)).toEqual([
    "cuenta:estado",
    "cuentas",
  ]);
});

test("aviso de datos: Intro acepta, sin marco de foco al abrir", async ({ page }) => {
  await abrir(page, { cuentas: TRES, aceptado: false });
  await expect(page.locator("#aviso")).toBeVisible();
  expect(await page.evaluate(() => document.activeElement === document.body)).toBe(true);
  await page.keyboard.press("Enter");
  await expect(page.locator("#lista li")).toHaveCount(3);
});

test("aviso de datos: los enlaces van a la web del proyecto, en otra pestaña", async ({ page }) => {
  await abrir(page, { cuentas: TRES, aceptado: false });
  const enlaces = await page.locator("#aviso a").evaluateAll((as) =>
    as.map((a) => [(a as HTMLAnchorElement).href, (a as HTMLAnchorElement).target]),
  );
  // **Las condiciones van con la política**: desde aquí se puede crear una cuenta,
  // y eso es contratar un servicio (revisión de los textos, 2026-09-23).
  expect(enlaces).toEqual([
    ["https://webcafeina.github.io/esfinge/privacidad.html", "_blank"],
    ["https://webcafeina.github.io/esfinge/condiciones.html", "_blank"],
    ["https://webcafeina.github.io/esfinge/soporte.html", "_blank"],
  ]);
});

test("aviso de datos: ya aceptado, no se enseña", async ({ page }) => {
  await abrir(page, { cuentas: TRES });
  await expect(page.locator("#lista li")).toHaveCount(3);
  await expect(page.locator("#aviso")).toBeHidden();
});

/**
 * El selector de bóveda con una compartida dentro (ADR 0052).
 *
 * # Por qué esto se prueba y no solo el núcleo
 *
 * Una bóveda ajena se identifica por **dos cosas** —el dueño y la referencia— y un
 * `<option>` solo tiene `value`, que es texto. Así que el panel las pega para pintar y
 * las vuelve a partir al elegir, y **eso no lo mira nada más**: si el formato se desviara
 * entre las dos mitades, el síntoma sería «elegir una bóveda compartida no hace nada» o,
 * peor, abrir la referencia como si fuera un proyecto propio.
 *
 * Lo que aquí **no** se prueba, y hay que decirlo: que la bóveda se abra de verdad. Para
 * eso hace falta una compartida real, y darla es cosa de la ventana.
 */
const CON_COMPARTIDA = {
  modo: "cuenta",
  correo: "yo@ejemplo.es",
  abierta: true,
  codigoPendiente: false,
  apartada: false,
  sincro: { estado: "al-dia" },
  bloqueo: 15,
  activa: "",
  nombreActiva: "",
  proyectos: [{ ref: "a1b2c3d4e5f60718", nombre: "Acme", enEsteNavegador: true }],
  duenoActiva: "",
  compartidas: [
    { dueno: "aaaaaaaabbbbbbbbccccccccdddddddd", ref: "1122334455667788", nombre: "Zeri", permiso: "ver", enEsteNavegador: true },
    { dueno: "eeeeeeeeffffffff00000000111111111", ref: "99aabbccddeeff00", nombre: "Mora", permiso: "editar", enEsteNavegador: false },
  ],
  soloPuedoVer: false,
};

test("el selector enseña las bóvedas compartidas, y dice cuál es de solo ver", async ({ page }) => {
  const errores = await abrir(page, { cuentas: TRES, estado: CON_COMPARTIDA });

  const sel = page.locator("#boveda-activa");
  await expect(sel).toBeVisible();
  // **Los rótulos dicen lo que cambia al entrar**, no solo el nombre: una ajena de solo
  // ver se comporta distinto, y enterarse después de entrar es tarde.
  await expect(sel.locator("option")).toHaveText(["Tu bóveda", "Acme", "Zeri (solo ver)", "Mora (se traerá)"]);
  // Estando en la propia no se dice nada de permisos: sería ruido en un panel de 360 px.
  await expect(page.locator("#solo-ver")).toBeHidden();
  await expect(page.locator("#sin-acceso")).toBeHidden();

  expect(errores).toEqual([]);
});

test("elegir una compartida manda el dueño y la referencia, cada uno en su sitio", async ({ page }) => {
  await abrir(page, { cuentas: TRES, estado: CON_COMPARTIDA });

  await page.locator("#boveda-activa").selectOption({ label: "Zeri (solo ver)" });
  await expect
    .poll(async () =>
      page.evaluate(() => (globalThis as unknown as Rastro).__mensajes.find((m) => (m as { cuenta?: string }).cuenta === "abrirCompartida")),
    )
    .toEqual({ cuenta: "abrirCompartida", dueno: "aaaaaaaabbbbbbbbccccccccdddddddd", ref: "1122334455667788" });

  // Y un proyecto propio sigue yendo por su verbo: la marca del valor es lo que los
  // separa, y sin ella una referencia de 48 cifras sería indistinguible de la pareja.
  await page.locator("#boveda-activa").selectOption({ label: "Acme" });
  await expect
    .poll(async () =>
      page.evaluate(() => (globalThis as unknown as Rastro).__mensajes.find((m) => (m as { cuenta?: string }).cuenta === "abrirProyecto")),
    )
    .toEqual({ cuenta: "abrirProyecto", ref: "a1b2c3d4e5f60718" });
});

/**
 * **Dentro de una compartida de solo ver se dice, y antes de que nadie lo intente.**
 *
 * Después del 403 ya se ha escrito algo que no va a salir de este navegador, así que el
 * aviso tiene que estar en la pantalla desde que se entra.
 */
test("dentro de una compartida de solo ver, el panel lo dice", async ({ page }) => {
  const errores = await abrir(page, {
    cuentas: TRES,
    estado: {
      ...CON_COMPARTIDA,
      activa: "1122334455667788",
      duenoActiva: "aaaaaaaabbbbbbbbccccccccdddddddd",
      nombreActiva: "Zeri",
      soloPuedoVer: true,
    },
  });
  await expect(page.locator("#solo-ver")).toBeVisible();
  await expect(page.locator("#solo-ver")).toContainText("solo puedes verla");
  await expect(page.locator("#boveda-activa")).toHaveValue("de:aaaaaaaabbbbbbbbccccccccdddddddd:1122334455667788");
  expect(errores).toEqual([]);
});

/**
 * Y cuando el servidor dice que no, el panel lo cuenta **con lo que no se puede
 * deshacer**: lo que ya está en este navegador se queda, porque desde aquí no hay forma
 * de borrarlo. Disimularlo sería prometer un borrado remoto que no existe.
 */
test("quitado el acceso, el panel lo dice y dice lo que se queda", async ({ page }) => {
  await abrir(page, {
    cuentas: TRES,
    estado: {
      ...CON_COMPARTIDA,
      activa: "1122334455667788",
      duenoActiva: "aaaaaaaabbbbbbbbccccccccdddddddd",
      soloPuedoVer: true,
      sincro: { estado: "sin-acceso", mensaje: "Ya no tienes acceso a esa bóveda" },
    },
  });
  const aviso = page.locator("#sin-acceso");
  await expect(aviso).toBeVisible();
  await expect(aviso).toContainText("Ya no tienes acceso a esa bóveda");
  await expect(aviso).toContainText("se queda");
});

/* ------------------------------------------- el buscador (ADR 0075) */

/** Dos resultados de otro sitio y uno de éste, para los casos de abajo. */
const ENCONTRADAS = {
  ok: true,
  cuentas: [
    { id: "9", titulo: "Banco", usuario: "yo@ejemplo.es", sitio: "https://banco.es", tieneCodigo: false },
    { id: "8", titulo: "Correo", usuario: "yo@ejemplo.es", sitio: "https://login.ejemplo.es" },
  ],
};

/** Escribe en el buscador como una persona y espera a que la lista conteste. */
async function buscarEnElPanel(page: Page, texto: string) {
  await page.locator("#busqueda").pressSequentially(texto, { delay: 20 });
}

/**
 * **El caso que la ADR 0075 vino a abrir**: aquí no hay ninguna cuenta y antes eso
 * era el final del camino. La lupa de ese estado estaba dibujada y no buscaba nada.
 */
test("el buscador sale con la bóveda abierta, también cuando aquí no hay cuentas", async ({
  page,
}) => {
  const errores = await abrir(page, { cuentas: { ok: true, cuentas: [] } });
  await expect(page.locator("#estado")).toContainText("No hay cuentas de este sitio");
  await expect(page.locator("#buscador")).toBeVisible();
  await expect(page.locator("#busqueda")).toHaveAttribute("placeholder", "Buscar en la bóveda");
  expect(errores).toEqual([]);
});

/** Y con la bóveda cerrada no sale: ahí lo que toca es la contraseña maestra. */
test("con la bóveda cerrada no hay buscador", async ({ page }) => {
  await abrir(page, { cuentas: { ok: false, motivo: "cerrada", error: "La bóveda está cerrada" } });
  await expect(page.locator("#estado")).toBeVisible();
  await expect(page.locator("#buscador")).toBeHidden();
});

/**
 * **El punto de toda la ficha**: una cuenta de otro sitio se encuentra, se copia **y
 * no se rellena** — y lo que se le manda a Esfinge para copiarla lleva **el sitio de
 * la propia entrada** como origen, que es lo que hace que no haya que relajar
 * ninguna comprobación.
 */
test("un resultado de otro sitio se copia con su propio sitio, y no se puede rellenar", async ({
  page,
}) => {
  const errores = await abrir(page, { cuentas: TRES, buscado: ENCONTRADAS });
  await buscarEnElPanel(page, "banco");

  const deOtro = page.locator("#lista li").first();
  await expect(deOtro.locator(".nombre")).toHaveText("Banco");
  // El sitio va **en la línea del usuario y delante de él**: detrás se cortaba justo
  // el sitio, que es el dato por el que esa fila está en la lista. Lo dijo una
  // captura, no una prueba.
  await expect(deOtro.locator(".usuario")).toHaveText("banco.es · yo@ejemplo.es");
  await expect(deOtro.locator(".rellenar")).toHaveCount(0);

  await deOtro.locator('[data-glifo="llave"]').click();
  const mandado = await page.evaluate(
    () => (window as unknown as Rastro).__mensajes.filter((m) => m.que === "copiar-secreto"),
  );
  expect(mandado).toHaveLength(1);
  expect((mandado[0] as { origen?: string }).origen).toBe("https://banco.es");
  expect(errores).toEqual([]);
});

/** Lo que sí es de este sitio se rellena, que es la fila de siempre. */
test("un resultado de este sitio conserva «Rellenar»", async ({ page }) => {
  await abrir(page, { cuentas: TRES, buscado: ENCONTRADAS });
  await buscarEnElPanel(page, "correo");
  const deAqui = page.locator("#lista li").nth(1);
  await expect(deAqui.locator(".nombre")).toHaveText("Correo");
  await expect(deAqui.locator(".rellenar")).toHaveCount(1);
  // Y sin el sufijo del sitio: es el de la pestaña y decirlo sería ruido.
  await expect(deAqui.locator(".usuario")).toHaveText("yo@ejemplo.es");
});

/**
 * **Por debajo del mínimo no se pregunta**, y no es una comodidad de la pantalla:
 * con una letra, buscar es volcar la bóveda en veintisiete peticiones. Y vaciar el
 * campo tiene que devolver lo del sitio, no dejar la lista vacía.
 */
test("con una letra no se pregunta, y al vaciar vuelve lo de este sitio", async ({ page }) => {
  await abrir(page, { cuentas: TRES, buscado: ENCONTRADAS });
  await buscarEnElPanel(page, "b");
  // **Se espera a que el plazo haya corrido de verdad, y eso no se ve en la lista**:
  // las tres filas del sitio ya estaban ahí, así que `toHaveCount(3)` pasaba al
  // instante y la prueba medía antes de que pasara nada — en verde con el mínimo
  // quitado, comprobado mutándolo. Lo que sí lo dice es que por debajo del mínimo el
  // panel **vuelve a pedir las cuentas del sitio**: cuando llega la segunda, el reloj
  // ha disparado.
  await expect
    .poll(() =>
      page.evaluate(
        () => (window as unknown as Rastro).__mensajes.filter((m) => m.que === "cuentas").length,
      ),
    )
    .toBeGreaterThan(1);
  const preguntas = await page.evaluate(
    () => (window as unknown as Rastro).__mensajes.filter((m) => m.que === "buscar").length,
  );
  expect(preguntas).toBe(0);
});

/**
 * Escape con algo escrito **borra la búsqueda**; sin nada, cierra el panel. Cerrarlo
 * con el texto puesto sería tirar lo tecleado con el gesto que en todas partes
 * deshace.
 */
test("Escape borra la búsqueda antes de cerrar el panel", async ({ page }) => {
  await abrir(page, { cuentas: TRES, buscado: ENCONTRADAS });
  await buscarEnElPanel(page, "banco");
  await expect(page.locator("#lista li")).toHaveCount(2);

  await page.locator("#busqueda").press("Escape");
  // **Lo que afirma esta prueba es que el panel no se cierra**, no que el campo se
  // vacíe: en Chromium eso lo hace el navegador por ser un `type="search"`, así que
  // con el arreglo quitado el campo se vaciaba igual y la prueba pasaba. Lo que
  // cambia de verdad es que sin él Escape llamaría a `window.close()`, y en un popup
  // de verdad eso tira lo que se acaba de teclear.
  expect(await page.evaluate(() => (window as unknown as Rastro).__cerrado)).toBe(0);
  await expect(page.locator("#busqueda")).toHaveValue("");
  await expect(page.locator("#lista li")).toHaveCount(3);

  // Y sin nada escrito, Escape **sí** cierra: es el gesto de siempre del panel.
  await page.locator("#busqueda").press("Escape");
  await expect
    .poll(() => page.evaluate(() => (window as unknown as Rastro).__cerrado))
    .toBeGreaterThan(0);
});

/**
 * Intro en el campo **lleva el foco al primer resultado y no copia nada**: con
 * «copiar» ahí, teclear y pulsar Intro sacaría una contraseña al portapapeles sin
 * que nadie hubiera elegido cuál.
 */
test("Intro en el buscador lleva el foco al primer resultado, sin copiar", async ({ page }) => {
  await abrir(page, { cuentas: TRES, buscado: ENCONTRADAS });
  await buscarEnElPanel(page, "banco");
  await page.locator("#busqueda").press("Enter");

  await expect(page.locator("#lista li").first()).toBeFocused();
  const copiados = await page.evaluate(
    () => (window as unknown as Rastro).__mensajes.filter((m) => m.que === "copiar-secreto").length,
  );
  expect(copiados).toBe(0);
});

/**
 * **Y el campo no estrena ninguna pareja de color**: reusa los tokens de los campos
 * que ya hay, que son los medidos en `parejasDe`. Se compara contra el token y no
 * contra otro elemento, que sería compararlo consigo mismo.
 */
test("el buscador usa los colores ya medidos de un campo", async ({ page }) => {
  await abrir(page, { cuentas: { ok: true, cuentas: [] } });
  const medido = await page.evaluate(() => {
    const campo = document.getElementById("busqueda") as HTMLElement;
    const raiz = getComputedStyle(document.documentElement);
    const color = (v: string) => {
      const d = document.createElement("div");
      d.style.color = v;
      document.body.append(d);
      const r = getComputedStyle(d).color;
      d.remove();
      return r;
    };
    const suyo = getComputedStyle(campo);
    return {
      tinta: suyo.color === color(raiz.getPropertyValue("--tinta")),
      campo: suyo.backgroundColor === color(raiz.getPropertyValue("--campo")),
    };
  });
  expect(medido).toEqual({ tinta: true, campo: true });
});

/**
 * **Todo el texto del panel cumple el contraste de la WCAG, en los dos temas.**
 *
 * # Por qué se mide y no se lee
 *
 * La ADR 0029 dice que «una pareja que no esté en ese test no se usa en el panel», y
 * hasta hoy eso era disciplina: las citas que cada regla lleva al lado y nada más.
 * Lo primero que se intentó fue una prueba en Go que leyera `panel.css` y cotejara
 * cada pareja contra `parejasDe` — y **no se puede**: de las 42 declaraciones de
 * `color:` que tiene la hoja, **36 heredan el fondo de un antepasado**, así que el
 * dato que hace falta no está en el fichero. Y no es una ambigüedad a resolver:
 * `.nombre` tiene dos fondos legítimos, tarjeta y elevada, porque la fila sube un
 * escalón al pasar el puntero. Reconstruir el árbol desde el CSS es escribir un
 * navegador dentro de una prueba.
 *
 * Aquí hay un Chromium de verdad con el panel compilado dentro, así que **el fondo
 * efectivo se pregunta en vez de deducirse**: se sube por los antepasados hasta el
 * primero que pinte. Eso da tres cosas que leer el CSS no podía dar: cubre lo que
 * dibuja `panel.ts` en JavaScript —la mitad del panel—, cubre el `:hover` de verdad,
 * y **no necesita ninguna convención nueva en la hoja**.
 *
 * # Qué exige
 *
 * La regla de la WCAG, con el umbral que le toca a cada texto según su tamaño: 3:1
 * para el texto grande —24 px, o 18,66 y negrita— y **4,5:1 para todo lo demás**. No
 * es la lista de parejas de `contraste_test.go`: es la regla de la que esa lista
 * sale, aplicada a lo que se ve.
 *
 * # Qué no puede medir, y lo dice
 *
 * Un fondo translúcido, porque el resultado depende de lo que haya debajo y
 * componerlo aquí sería reimplementar el renderizador; y lo que vaya dentro de algo
 * con `opacity` parcial. Esos se cuentan y salen en el registro, en vez de callarse.
 */
type SinContraste = {
  donde: string;
  texto: string;
  ratio: number;
  minimo: number;
  frente: string;
  fondo: string;
};

const contrasteDelTexto = (page: Page) =>
  page.evaluate(() => {
    const canal = (v: number) => {
      const s = v / 255;
      return s <= 0.03928 ? s / 12.92 : Math.pow((s + 0.055) / 1.055, 2.4);
    };
    const luminancia = ([r, g, b]: number[]) =>
      0.2126 * canal(r) + 0.7152 * canal(g) + 0.0722 * canal(b);
    const ratio = (a: number[], b: number[]) => {
      const [x, y] = [luminancia(a), luminancia(b)].sort((p, q) => q - p);
      return (x + 0.05) / (y + 0.05);
    };
    const leer = (css: string): number[] | null => {
      const m = /rgba?\(([^)]+)\)/.exec(css);
      if (!m) return null;
      const n = m[1].split(/[\s,/]+/).filter(Boolean).map(Number);
      if (n.length < 3) return null;
      // Alfa parcial: no se compone, se descarta.
      return n.length > 3 && n[3] < 1 ? null : [n[0], n[1], n[2]];
    };
    const comoSeLlama = (e: Element) => {
      const clases = [...e.classList].map((c) => "." + c).join("");
      return e.tagName.toLowerCase() + (e.id ? "#" + e.id : "") + clases;
    };

    const malos: SinContraste[] = [];
    const donde = new Set<string>();
    let medidos = 0;
    let sinMedir = 0;
    for (const e of document.querySelectorAll<HTMLElement>("body *")) {
      if (!e.getClientRects().length) continue;

      // **Sólo los elementos con texto propio.** Un contenedor hereda el color y no
      // pinta ninguna letra: medirlo sería contar la misma pareja muchas veces y, lo
      // que importa, inventarse fallos donde no hay nada escrito.
      const suyo = [...e.childNodes]
        .filter((n) => n.nodeType === Node.TEXT_NODE)
        .map((n) => n.textContent ?? "")
        .join("")
        .trim();
      if (!suyo) continue;

      const cs = getComputedStyle(e);
      if (cs.visibility === "hidden") continue;
      const frente = leer(cs.color);
      if (!frente) {
        sinMedir++;
        continue;
      }

      // El fondo efectivo: el primer antepasado que pinte algo opaco. Y si por el
      // camino hay opacidad parcial, esto no se puede medir.
      let fondo: number[] | null = null;
      let opacidad = false;
      for (let a: Element | null = e; a; a = a.parentElement) {
        const ca = getComputedStyle(a);
        if (Number(ca.opacity) < 1) opacidad = true;
        const c = leer(ca.backgroundColor);
        if (c) {
          fondo = c;
          break;
        }
      }
      if (!fondo || opacidad) {
        sinMedir++;
        continue;
      }

      const tamano = parseFloat(cs.fontSize);
      const negrita = Number(cs.fontWeight) >= 700;
      const minimo = tamano >= 24 || (tamano >= 18.66 && negrita) ? 3 : 4.5;
      medidos++;
      // Lo que se apunta es **la pieza**, no el selector entero: lo que la prueba
      // de cobertura pregunta es si se ha llegado a pintar una fila, un botón
      // discreto o una etiqueta, no cuál de ellos.
      donde.add(e.tagName.toLowerCase());
      for (const c of e.classList) donde.add("." + c);
      const r = ratio(frente, fondo);
      if (r < minimo) {
        malos.push({
          donde: comoSeLlama(e),
          texto: suyo.slice(0, 40),
          ratio: Math.round(r * 100) / 100,
          minimo,
          frente: cs.color,
          fondo: `rgb(${fondo.join(", ")})`,
        });
      }
    }
    return { malos, medidos, sinMedir, donde: [...donde] };
  });

for (const [tema, enEspanol] of [
  ["light", "claro"],
  ["dark", "oscuro"],
] as const) {
  test(`todo el texto del panel cumple el contraste de la WCAG en tema ${enEspanol}`, async ({ browser }) => {
    const contexto = await browser.newContext({ colorScheme: tema });
    // Las escenas que deciden: la lista densa, la lista de una, el estado vacío, la
    // bóveda cerrada —que es la única con campo de contraseña— y el aviso de datos,
    // que es el que más texto tiene de todo el panel.
    // **Cada escena lleva la señal de que ha pintado**, y eso no es ceremonia: la
    // primera versión esperaba a que `#cargando` se escondiera, y `toBeHidden()`
    // pasa **al instante** cuando el elemento nunca llegó a enseñarse. Así que en
    // media de las escenas se medía el panel **antes de pintar**, y lo delató que
    // ningún `h1` apareciera entre las piezas vistas. Es la trampa de contar antes
    // de que exista el primer elemento, que aquí ya tiró una publicación.
    const escenas: [string, Guion, string][] = [
      ["varias cuentas", { cuentas: TRES }, "#lista li .nombre"],
      ["una cuenta", { cuentas: { ok: true, cuentas: [TRES.cuentas[0]] } }, "#lista li .nombre"],
      ["sin cuentas de este sitio", { cuentas: { ok: true, cuentas: [] } }, "#estado h1"],
      ["bóveda cerrada", { cuentas: { ok: false, motivo: "cerrada" } }, "#estado h1"],
      ["aviso de datos", { cuentas: { ok: true, cuentas: [] }, aceptado: false }, "#aviso h1"],
      // **Y una con cuenta**, que es la que enciende los gestos del pie y el
      // selector de bóvedas. Sin ella, los siete botones `.discreto` del panel van
      // `hidden` y no se mide ni uno: el primer intento de esta prueba tenía cinco
      // escenas y **daba verde con el oro puesto como texto**, porque ninguna lo
      // enseñaba. Lo dijo mutarla, no leerla.
      ["con cuenta y varias bóvedas", { cuentas: TRES, estado: CON_COMPARTIDA }, "#bovedas"],
    ];

    const fallos: string[] = [];
    const vistos = new Set<string>();
    let medidosEnTotal = 0;
    let saltados = 0;
    for (const [escena, guion, señal] of escenas) {
      const page = await contexto.newPage();
      await abrir(page, guion);
      await expect(page.locator(señal).first()).toBeVisible();

      for (const momento of ["en reposo", "con el puntero encima"] as const) {
        if (momento === "con el puntero encima") {
          const fila = page.locator("#lista li").first();
          if (!(await fila.count())) continue;
          await fila.hover();
        }
        const { malos, medidos, sinMedir, donde } = await contrasteDelTexto(page);
        medidosEnTotal += medidos;
        saltados += sinMedir;
        for (const d of donde) vistos.add(d);
        for (const m of malos) {
          fallos.push(
            `${escena}, ${momento}: ${m.donde} «${m.texto}» da ${m.ratio}:1 ` +
              `y hace falta ${m.minimo}:1 — ${m.frente} sobre ${m.fondo}`,
          );
        }
      }
      await page.close();
    }
    await contexto.close();

    console.log(
      `contraste en tema ${enEspanol}: ${medidosEnTotal} textos medidos, ` +
        `${saltados} sin medir (fondo translúcido u opacidad parcial)`,
    );
    expect(fallos).toEqual([]);
    // **Y que ha medido algo.** Sin esta línea, un selector que no encuentre nada
    // —o una escena que no llegue a pintar— deja la prueba en verde sin haber
    // mirado un solo texto, que es el peor resultado posible: el de una prueba que
    // dice que todo está bien porque no ha visto nada.
    expect(medidosEnTotal).toBeGreaterThan(60);

    // **Y que ha visto las piezas que cargan el panel.** Contar textos no basta:
    // esta prueba sólo puede medir lo que una escena pinte, así que una pieza que
    // deje de aparecer —porque su escena cambió, o porque nace `hidden`— sale de la
    // vigilancia **sin que nada se ponga rojo**. Ya pasó: con cinco escenas, ningún
    // botón `.discreto` se pintaba. Esta lista es la cobertura, escrita.
    console.log("piezas vistas: " + [...vistos].sort().join(" "));
    for (const pieza of [".nombre", ".usuario", ".rellenar", ".discreto", ".firma", "h1", "label"]) {
      expect([...vistos], `ninguna escena pinta «${pieza}»: esta prueba ha dejado de vigilarlo`).toContain(pieza);
    }
  });
}
