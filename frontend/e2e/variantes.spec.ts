import { readFileSync, readdirSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

import { expect, test } from "@playwright/test";

import { MAESTRA, abrirLaBoveda, pasarLaBienvenida, raiz } from "./ayuda-capturas";

/**
 * Retrata cada candidata del rediseño sobre la aplicación **de verdad**.
 *
 * La hoja se inyecta después de cargar y el guion corre sobre el DOM ya pintado:
 * así **nada experimental entra en `sistema-macos.css`** hasta que alguien elija, y
 * lo que se retrata sigue siendo la ventana con su Go detrás y no una maqueta de
 * HTML suelto. Es la misma regla que la galería de la extensión.
 *
 * Y **«hoy» es una variante vacía más**, que sale por este mismo camino y con los
 * mismos datos. Capturado aparte, se compararía la pantalla de hoy con una entrada
 * contra las candidatas con otra, y la comparación mentiría.
 *
 * Uso: `VARIANTES=1 CAPTURAS_SISTEMA=darwin pnpm exec playwright test variantes`
 */
const CARPETA = `capturas/variantes-${process.env.CAPTURAS_SISTEMA ?? "darwin"}`;
// Módulo ESM: aquí no hay `__dirname`, y pedirlo no da `undefined` sino un error
// que Playwright cuenta como «no hay pruebas», que no se parece a la causa.
const DONDE = join(dirname(fileURLToPath(import.meta.url)), "..", "herramientas", "variantes-macos");

const candidatas = ["hoy", ...readdirSync(DONDE)
  // **Todo lo que empieza por `comun` es ayuda compartida, no una candidata.** Antes
  // se nombraba `comun.js` a secas y la Tanda B estrenó un segundo fichero común:
  // con el filtro por nombre exacto, `comun-b.js` habría salido en la galería como
  // una candidata vacía, con su captura idéntica a hoy y su guarda en rojo.
  .filter((f) => f.endsWith(".js") && !f.startsWith("comun"))
  .map((f) => f.replace(/\.js$/, ""))
  .sort()];

test.describe("Variantes", () => {
  test.skip(!process.env.VARIANTES, "Solo cuando se piden con VARIANTES=1");
  test.describe.configure({ timeout: 120_000 });

  for (const variante of candidatas) {
    test(variante, async ({ page }, info) => {
      const tema = info.project.name;
      const dentro = page.locator(".contenido");
      const boton = (n: string) => dentro.getByRole("button", { name: n, exact: true });
      const foto = async (pantalla: string) => {
        await page.waitForTimeout(350);
        await page.screenshot({ path: `${CARPETA}/${variante}-${pantalla}-${tema}.png` });
      };
      // **Se aplica después de cada navegación, no una vez.** La interfaz no recarga
      // —las secciones se esconden, no se desmontan—, pero la ficha se monta al
      // entrar, así que un guion que toque la ficha tiene que correr con ella
      // delante. Volver a aplicarlo es barato y quita una clase entera de fallo.
      // La firma de lo que una candidata del marco puede tocar: los rótulos de la
      // barra lateral **en su orden**, lo que dice la barra de herramientas y
      // cuántas filas hay. El texto en orden es lo que hace que un reordenado
      // cuente como cambio, que es justo lo que la primera versión de esto no veía.
      const firma = () =>
        page.evaluate(() => {
          const t = (s: string) => (document.querySelector(s) as HTMLElement | null)?.innerText ?? "";
          // **Y el contenido, desde la Tanda B.** Con la firma mirando sólo el marco,
          // una candidata que rehaga la ficha entera —que es de lo que va esta tanda—
          // sale por «no ha hecho nada» con el trabajo hecho: las acciones de una
          // entrada viven en `.contenido`, no en la barra de herramientas. Es la misma
          // familia que la primera versión de esta guarda, que contaba filas y no veía
          // un reordenado.
          return `${t(".lateral")}|${t(".herramientas")}|${t(".contenido")}|${document.querySelectorAll(".lateral nav button").length}`;
        });
      // La hoja de la candidata, si la trae. Se lee una vez: la guarda de abajo
      // pregunta por las clases que estrena, y un fichero que no existe es una
      // candidata que sólo es marcado, que es correcto.
      const hojaDe = (v: string) => {
        try {
          return readFileSync(join(DONDE, `${v}.css`), "utf8");
        } catch {
          return "";
        }
      };
      let hanCambiado = false;
      const aplicar = async () => {
        if (variante === "hoy") return;
        const antes = await firma();
        // La hoja común —las medidas de la cabecera de grupo— y, si la trae, la
        // suya. No todas traen hoja propia, y es correcto: hay candidatas que son
        // sólo marcado.
        for (const hoja of ["comun.css", `${variante}.css`]) {
          try {
            await page.addStyleTag({ content: readFileSync(join(DONDE, hoja), "utf8") });
          } catch {
            /* esta candidata no trae esa hoja */
          }
        }
        // **Envueltos, porque esto se inyecta tres veces.** Un guion suelto declara
        // sus `const` en el ámbito global, así que la segunda inyección del mismo
        // fichero es un «Identifier has already been declared» y **no hace nada**.
        // Lo tapaba que casi todas las candidatas tocan la primera pantalla y ya
        // habían hecho su trabajo; la del título sólo actúa en la ficha, que es la
        // tercera, así que era la única que salía idéntica a hoy.
        const envuelto = (f: string) => `(() => {\n${readFileSync(join(DONDE, f), "utf8")}\n})();`;
        for (const ayuda of ["comun.js", "comun-b.js"]) {
          await page.addScriptTag({ content: envuelto(ayuda) });
        }
        await page.addScriptTag({ content: envuelto(`${variante}.js`) });
        if ((await firma()) !== antes) hanCambiado = true;

        // **Y lo que la candidata pinta tiene que verse.** «Ha cambiado el DOM» es
        // necesario y no suficiente: la primera versión de «la lista y la ficha al
        // lado» movió las acciones —así que la firma cambiaba— y montó la lista
        // dentro de un contenedor con `display: none`, porque las secciones se
        // esconden y no se desmontan y cogió el panel de otra pantalla. La captura
        // salió enseñando la ficha de hoy con un trozo de la candidata, que es
        // justo lo que esta galería existe para no hacer.
        //
        // Se mira **lo que su propia hoja declara**: cada clase que la candidata
        // estrena, si está en el DOM, tiene que medir algo en alguna parte.
        const suyas = [...(hojaDe(variante).matchAll(/^\.([a-záéíóúñ-]+)/gim))].map((m) => m[1]);
        for (const clase of new Set(suyas)) {
          const cuantas = await page.locator(`.${clase}`).count();
          if (!cuantas) continue;
          const alto = await page.evaluate(
            (c) => Math.max(0, ...[...document.querySelectorAll(`.${c}`)].map((e) => e.getBoundingClientRect().height)),
            clase,
          );
          expect(alto, `${variante}: pinta «${clase}» y mide 0 de alto, así que la captura no la enseña`).toBeGreaterThan(0);
        }
      };

      await page.setViewportSize({ width: 980, height: 680 });
      await page.goto(raiz());
      await pasarLaBienvenida(page);

      // 1. El marco, en la pantalla con la que abre la aplicación.
      await aplicar();
      await foto("marco");

      // 2. La lista, con una entrada dentro.
      //
      // **Se recarga antes de navegar, y eso no es una comodidad.** Una candidata
      // puede renombrar la fila por la que se navega —«Bóveda» pasa a «Personal» en
      // una de ellas— y entonces el recorrido se queda sin encontrarla. La recarga
      // se lleva lo inyectado, así que se navega por la aplicación de verdad y se
      // vuelve a aplicar con la pantalla ya puesta. Que esto haga falta **es la
      // pega de esa candidata**, dicha en el catálogo: ese rótulo es el nombre
      // accesible del botón en una pila de pruebas.
      await page.reload();
      await abrirLaBoveda(page);
      // **Se espera a que la bóveda haya cargado antes de preguntar si algo está.**
      // `count()` es una foto instantánea y no espera a nada: preguntando nada más
      // entrar contesta cero con las entradas en camino, y entonces el recorrido
      // crea una copia de lo que ya estaba. Así salieron cuatro filas —dos «Brevo» y
      // dos «Hacienda»—, y en la galería eso se lee como un fallo del patrón que se
      // está proponiendo, no como un recorrido que pregunta pronto.
      //
      // **Y la señal no es el buscador**, que es lo primero que se intentó: ése se
      // pinta con la sección, con las entradas todavía en camino, así que esperarlo
      // no esperaba nada. Lo que dice que la bóveda ha contestado es su recuento,
      // que existe también cuando está vacía.
      await dentro.getByText(/en total/).first().waitFor({ timeout: 20_000 });

      // **«¿Está ya?» se pregunta esperando, no contando.** `count()` es una foto
      // instantánea: la bóveda contesta por HTTP y entre dos líneas seguidas la lista
      // pasa de cero filas a tenerlas todas —medido, imprimiendo las dos cosas—, así
      // que preguntando por el recuento un recorrido crea una copia de lo que ya
      // estaba. Salían cuatro filas, dos de cada, y en la galería eso se lee como un
      // fallo del patrón que se propone. Y no vale esperar «la pantalla»: el buscador
      // y el recuento se pintan antes que las entradas. Lo único que dice que una
      // entrada está es **esa entrada**, con plazo y tolerando que no esté, que es el
      // caso de la primera candidata de la tanda.
      const estaYa = (texto: string) =>
        page
          .getByText(texto)
          .first()
          .waitFor({ state: "visible", timeout: 4_000 })
          .then(() => true)
          .catch(() => false);

      const titulo = `Brevo ${tema}`;
      if (!(await estaYa(titulo))) {
        await boton("Nueva").click();
        await dentro.getByRole("tab", { name: "Credencial", exact: true }).click();
        await page.locator("#boveda-titulo").fill(titulo);
        await page.locator("#boveda-usuario").fill("alvaro@webcafeina.com");
        await page.locator("#boveda-secreto").fill("una-contraseña-de-ejemplo");
        await page.locator("#boveda-sitios").fill("app.brevo.com");
        await boton("Guardar").click();
      }
      // **Y una segunda entrada, distinta.** Con una sola, una candidata que propone
      // lista y ficha a la vez no se puede juzgar: lo que hace una lista maestra es
      // pasar de una entrada a otra sin volver, y con una fila eso no se ve. Tiene
      // que ser **de otra clase y de otro nombre**, que dos filas parecidas enseñan
      // un error de maqueta donde no lo hay.
      const otra = `Hacienda ${tema}`;
      if (!(await estaYa(otra))) {
        await boton("Nueva").click();
        await dentro.getByRole("tab", { name: "Credencial", exact: true }).click();
        await page.locator("#boveda-titulo").fill(otra);
        await page.locator("#boveda-usuario").fill("12345678Z");
        await page.locator("#boveda-secreto").fill("otra-contraseña");
        await page.locator("#boveda-sitios").fill("agenciatributaria.gob.es");
        await boton("Guardar").click();
      }
      await dentro.getByText(titulo).first().waitFor({ timeout: 20_000 });
      await dentro.getByText(otra).first().waitFor({ timeout: 20_000 });
      await aplicar();
      await foto("lista");

      // 3. Y la ficha, que es donde se mira el título.
      await page.getByText(titulo).first().click();
      await dentro.getByRole("button", { name: "Editar", exact: true }).waitFor({ timeout: 20_000 });
      await aplicar();
      await foto("ficha");

      // 4. Y el editor, que es la segunda pantalla de una entrada.
      //
      // **Tolerante a propósito, y eso no es relajar la prueba.** La pregunta de esta
      // tanda es justamente si esa segunda pantalla debe existir, así que hay
      // candidatas que la quitan: exigir el botón las daría por rotas por hacer lo que
      // proponen. Cuando no está, se retrata la ficha otra vez **y la galería lo dice**
      // —«no hay editor: es esta misma»—, que es la respuesta, no un hueco.
      const editar = dentro.getByRole("button", { name: "Editar", exact: true });
      if (await editar.count()) {
        await editar.first().click();
        await page.locator("#boveda-titulo").waitFor({ timeout: 20_000 });
        await aplicar();
      }
      await foto("editor");

      // **Se afirma que la candidata ha hecho algo**, comparando el DOM antes y
      // después de aplicarla. Una hoja que no engancha o un guion que revienta dan
      // una captura idéntica a la de hoy, y entonces se estaría decidiendo sobre
      // algo que no está; es «el buscador no se ve (alto 0)» de la otra galería.
      //
      // **Basta con que cambie en una de las tres pantallas**: hay candidatas que
      // sólo tocan la ficha, y exigirlo en el marco las daría por rotas. La primera
      // versión de esta guarda contaba filas y buscaba cabeceras, y así un
      // reordenado —que no cambia ni el número ni los rótulos— salía por «no ha
      // hecho nada» estando bien.
      if (variante !== "hoy") {
        expect(
          hanCambiado,
          `${variante}: el DOM no cambia en ninguna de las cuatro pantallas, así que sus capturas son las de hoy`,
        ).toBe(true);
      }
    });
  }
});
