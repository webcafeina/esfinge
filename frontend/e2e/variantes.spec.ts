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
  .filter((f) => f.endsWith(".js") && f !== "comun.js")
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
          return `${t(".lateral")}|${t(".herramientas")}|${document.querySelectorAll(".lateral nav button").length}`;
        });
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
        await page.addScriptTag({ content: envuelto("comun.js") });
        await page.addScriptTag({ content: envuelto(`${variante}.js`) });
        if ((await firma()) !== antes) hanCambiado = true;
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
      const titulo = `Brevo ${tema}`;
      if (!(await page.getByText(titulo).count())) {
        await boton("Nueva").click();
        await dentro.getByRole("tab", { name: "Credencial", exact: true }).click();
        await page.locator("#boveda-titulo").fill(titulo);
        await page.locator("#boveda-usuario").fill("alvaro@webcafeina.com");
        await page.locator("#boveda-secreto").fill("una-contraseña-de-ejemplo");
        await page.locator("#boveda-sitios").fill("app.brevo.com");
        await boton("Guardar").click();
      }
      await page.locator("#boveda-buscar").waitFor({ timeout: 20_000 });
      await aplicar();
      await foto("lista");

      // 3. Y la ficha, que es donde se mira el título.
      await page.getByText(titulo).first().click();
      await dentro.getByRole("button", { name: "Editar", exact: true }).waitFor({ timeout: 20_000 });
      await aplicar();
      await foto("ficha");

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
          `${variante}: el DOM no cambia en ninguna de las tres pantallas, así que sus capturas son las de hoy`,
        ).toBe(true);
      }
    });
  }
});
