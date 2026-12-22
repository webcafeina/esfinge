import { existsSync, readFileSync, readdirSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

import { expect, test } from "@playwright/test";

import { ESCENAS_DE_AJUSTES, conDatosDeEjemplo, irAAjustes } from "./escenas-de-ajustes";
import { ESCENAS_DE_PROYECTOS, entradasDeEjemplo, irAProyectos } from "./escenas-de-proyectos";
import { ESCENAS_DE_PUERTAS, irAPuertas } from "./escenas-de-puertas";
import { MAESTRA, abrirLaBoveda, afirmarElSistema, laVentana, pasarLaBienvenida, raiz, vestirElSistema } from "./ayuda-capturas";
import { variantesDe } from "../herramientas/variantes-de.mjs";

// **Cada sistema tiene sus candidatas** (ADR 0086): la carpeta sale de un sitio del
// que preguntan también la galería y el Makefile.
const SISTEMA = process.env.CAPTURAS_SISTEMA ?? "darwin";
const SUYO = variantesDe(SISTEMA);
// El catálogo dice de qué ronda es cada candidata, y es el mismo que lee la galería:
// dos listas de rondas se desalinearían solas, que aquí ya ha costado nueve veces.
const { RESERVA, RONDAS, VARIANTES: CATALOGO } = (await import(`../herramientas/${SUYO.carpeta}/catalogo.mjs`)) as {
  RESERVA: { pantallas: [string, string, string][] };
  RONDAS: Record<number, { pantallas?: [string, string, string][]; recortes?: Record<string, string> }>;
  VARIANTES: { id: string; ronda: number; juntas?: string[] }[];
};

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
const CARPETA = `capturas/variantes-${SISTEMA}`;
// Módulo ESM: aquí no hay `__dirname`, y pedirlo no da `undefined` sino un error
// que Playwright cuenta como «no hay pruebas», que no se parece a la causa.
const DONDE = join(dirname(fileURLToPath(import.meta.url)), "..", "herramientas", SUYO.carpeta);

// **Sólo se retrata la ronda que se va a enseñar, y la variable es la misma que lee
// la galería.** Hasta la sexta esto disparaba las veinticuatro candidatas en cada
// pasada: diez minutos para enseñar cinco, y —lo que de verdad importa— **con las de
// las rondas cerradas en rojo**, porque lo que proponían ya está en la aplicación y
// entonces su DOM no cambia. La guarda tenía razón; lo que estaba mal era preguntarle.
// Se quedan en el disco a propósito: son el registro de lo que se descartó y por qué,
// y volver a mirarlas es poner la ronda y repetir.
const RONDA = Number(process.env.GALERIA_RONDA ?? 1);

// **Las pantallas que retrata una ronda son las que la galería va a enseñar**, y
// salen de la misma lista (`RONDAS` en `catalogo.mjs`). Hasta la ronda 8 esto eran
// dos listas: el recorrido llevaba escritas sus cinco pantallas de la bóveda y las
// retrataba **también en las rondas que no las tocan**, y una ronda de otra tanda no
// tenía forma de pedir las suyas. Es la regla de la casa, la que aquí ya ha costado
// ocho veces: un sitio del que los demás preguntan.
//
// **Y `GALERIA_ESCENAS` las pide a mano**, separadas por comas, sin tocar el catálogo:
// es para mirar qué le ha hecho un cambio a las pantallas de *otra* tanda —un peso de
// letra que vale para todos los formularios se escribe en una y se ve en cuatro—. La
// galería no monta con eso; es para mirar las capturas del «hoy».
const ESCENAS = new Set(
  process.env.GALERIA_ESCENAS?.split(",") ??
    (RONDAS[RONDA]?.pantallas ?? RESERVA.pantallas).map(([id]: [string, string, string]) => id),
);

// **Una candidata puede ser la suma de otras** (`juntas` en el catálogo): es la lección
// de la ronda 8, donde nadie vio las cuatro a la vez hasta escribirlas. Se cargan los
// ficheros de las que nombra en vez de copiarlos en uno nuevo, que se desalinearía solo.
const piezasDe = (id: string): string[] =>
  (CATALOGO.find((v) => v.id === id) as { juntas?: string[] } | undefined)?.juntas ?? [id];
const RECORTES: Record<string, string> =
  (RONDAS[RONDA] as { recortes?: Record<string, string> } | undefined)?.recortes ?? {};

const candidatas = ["hoy", ...[
  ...readdirSync(DONDE),
  ...CATALOGO.filter((v) => "juntas" in v).map((v) => `${v.id}.css`),
]
  // **Todo lo que empieza por `comun` es ayuda compartida, no una candidata.** Antes
  // se nombraba `comun.js` a secas y la Tanda B estrenó un segundo fichero común:
  // con el filtro por nombre exacto, `comun-b.js` habría salido en la galería como
  // una candidata vacía, con su captura idéntica a hoy y su guarda en rojo.
  // **Por `.js` o por `.css`**: hasta la sexta ronda toda candidata traía guion,
  // porque las de arquitectura maquetan marcado; una de pintura es una hoja y nada
  // más, y con el filtro por `.js` **no existía para el arnés** — ni corría, ni
  // salía en la galería, ni se ponía nada rojo. La ronda 7 estrenó dos así.
  .filter((f) => (f.endsWith(".js") || f.endsWith(".css")) && !f.startsWith("comun"))
  .map((f) => f.replace(/\.(js|css)$/, ""))
  .filter((id, i, todos) => todos.indexOf(id) === i)
  .filter((id) => CATALOGO.find((v) => v.id === id)?.ronda === RONDA)
  .sort()];

/**
 * **Las capturas van a densidad 2, que es la de cualquier Mac** (2026-12-11, pedido
 * por el cliente).
 *
 * Este servidor pinta a densidad 1, y ahí el navegador **redondea a un píxel entero
 * el filete de medio píxel** con el que macOS dibuja un campo (ADR 0068). O sea que
 * todas las capturas de esta fase le han estado enseñando cada línea **más gruesa de
 * lo que es**, y sobre eso se decide el aspecto. Se vio midiendo el campo del
 * formulario: 24 de alto, radio 6 y letra de 13 —el kit clavado— con el filete
 * saliendo a 1 px.
 *
 * No cambia ni una medida: `deviceScaleFactor` es cuántos píxeles de pantalla se
 * pintan por cada píxel de CSS, así que la disposición y las aserciones de geometría
 * son las mismas. Lo único que cuesta son capturas de cuatro veces el peso.
 */
test.use({ deviceScaleFactor: 2 });

test.describe("Variantes", () => {
  test.skip(!process.env.VARIANTES, "Solo cuando se piden con VARIANTES=1");
  test.beforeEach(async ({ page }) => vestirElSistema(page));
  test.describe.configure({ timeout: 120_000 });

  for (const variante of candidatas) {
    test(variante, async ({ page }, info) => {
      const tema = info.project.name;
      const dentro = page.locator(".contenido");
      const boton = (n: string) => dentro.getByRole("button", { name: n, exact: true });
      const foto = async (pantalla: string) => {
        await afirmarElSistema(page);
        await page.waitForTimeout(350);
        const path = `${CARPETA}/${variante}-${pantalla}-${tema}.png`;
        if (!RECORTES[pantalla]) return void (await page.screenshot({ path }));
        // Lo que se ve de esa pieza: su caja, cortada por la del contenido.
        const clip = await page.evaluate((sel) => {
          const pieza = [...document.querySelectorAll(sel)].find((e) => e.getBoundingClientRect().height > 0)!;
          const a = pieza.getBoundingClientRect();
          const b = document.querySelector(".contenido")!.getBoundingClientRect();
          // Con un poco de aire: al ras, los bordes de las tarjetas se confunden con los de la foto.
          const aire = 12;
          const x = Math.max(a.left - aire, b.left);
          const y = Math.max(a.top - aire, b.top);
          return {
            x,
            y,
            width: Math.min(a.right + aire, b.right) - x,
            height: Math.min(a.bottom + aire, b.bottom) - y,
          };
        }, RECORTES[pantalla]);
        await page.screenshot({ path, clip });
      };
      // **Se aplica después de cada navegación, no una vez.** La interfaz no recarga
      // —las secciones se esconden, no se desmontan—, pero la ficha se monta al
      // entrar, así que un guion que toque la ficha tiene que correr con ella
      // delante. Volver a aplicarlo es barato y quita una clase entera de fallo.
      // La firma de lo que una candidata del marco puede tocar: los rótulos de la
      // barra lateral **en su orden**, lo que dice la barra de herramientas y
      // cuántas filas hay. El texto en orden es lo que hace que un reordenado
      // cuente como cambio, que es justo lo que la primera versión de esto no veía.
      // La firma de lo que una candidata puede tocar. **Es estructural, no de
      // texto**, y las dos mitades de eso costaron una tanda entera.
      //
      // Comparando `innerText` pasaban dos cosas a la vez. Una candidata que **añade
      // un campo** no cambiaba nada —un `placeholder` no es texto—, así que las dos
      // de buscar salían por «no ha hecho nada» con el trabajo hecho. Y al revés:
      // dentro de una ficha hay un **código de un solo uso con su cuenta atrás**, que
      // cambia sola cada segundo, así que cualquier candidata podía pasar **por el
      // tictac** y no por lo suyo. Un verde que depende de si el reloj corrió entre
      // dos líneas no dice nada.
      //
      // Ahora se mira **qué elementos hay, con qué clases y con los atributos que
      // estas candidatas usan**. Nada de lo que cambia solo entra aquí.
      const firma = () =>
        page.evaluate(() => {
          const piezas: string[] = [];
          for (const zona of [".lateral", ".herramientas", ".contenido", ".portada", ".novedad"]) {
            for (const e of Array.from(document.querySelectorAll(`${zona}, ${zona} *`))) {
              const clase = (e.className || "").toString().trim().replace(/\s+/g, ".");
              const marca = [
                e.tagName.toLowerCase(),
                clase && `.${clase}`,
                e.id && `#${e.id}`,
                e.getAttribute("placeholder") && "@buscar",
                e.getAttribute("aria-current") && "@actual",
                e.getAttribute("aria-label") && `@${e.getAttribute("aria-label")}`,
                // **`data-ancho` entra porque una candidata lo usa** (ronda 7): la
                // del ancho del dato no añade ni quita nada, sólo marca qué campo
                // espera poco, así que sin esto su firma es la de hoy y la guarda la
                // daba por no aplicada. Es el contrato de dos líneas más arriba —los
                // atributos que estas candidatas usan—, no una excepción.
                e.getAttribute("data-ancho") && `@ancho-${e.getAttribute("data-ancho")}`,
              ]
                .filter(Boolean)
                .join("");
              piezas.push(marca);
            }
          }
          // Y los rótulos de los botones, que es lo que distingue mover «Borrar» de
          // quitarlo: los dos dejan la misma estructura.
          for (const b of Array.from(document.querySelectorAll(".contenido button, .herramientas button"))) {
            piezas.push(`»${(b.textContent ?? "").trim()}`);
          }
          return piezas.join("|");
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
      // **Lo que cambia una hoja no se ve en el DOM**, así que hace falta una segunda
      // firma: la de los estilos calculados. Sin ella, una candidata de sólo CSS no
      // puede demostrar que enganchó, y «CSS que no engancha» es exactamente el
      // riesgo que esta guarda existe para cubrir. Se miran las propiedades que estas
      // candidatas tocan, no todas: una firma de todo cambia sola con el tictac.
      const firmaEstilo = () =>
        page.evaluate(() => {
          const piezas: string[] = [];
          for (const e of Array.from(document.querySelectorAll(".contenido *, .portada *, .novedad, .novedad *"))) {
            const c = getComputedStyle(e);
            piezas.push(
              [
                c.display,
                c.gridTemplateColumns,
                c.borderTopWidth,
                c.paddingTop,
                c.maxWidth,
                c.backgroundColor,
                c.marginTop,
                c.order,
                c.color,
                // **Lo que toca una candidata de escala** (Windows, ADR 0086): el radio,
                // la letra, el relleno de los lados y el alto que se declara. Ninguna
                // cambia sola; el alto y el ancho *medidos* sí —una cuenta atrás mueve
                // el ancho de su texto—, y por eso no entran.
                c.borderTopLeftRadius,
                c.fontSize,
                c.fontWeight,
                c.paddingLeft,
                c.minHeight,
                c.borderTopColor,
              ].join("|"),
            );
          }
          // **Y el marco, que hasta Windows no lo pintaba ninguna candidata de sólo
          // hoja.** En macOS las del marco traían guion —movían filas—, así que las
          // delataba la firma del DOM; una que ensancha el panel o cambia cómo se
          // pinta la fila elegida no mueve ni un elemento, y sin esto salía por «no ha
          // hecho nada» con el trabajo hecho. Aquí sí entra el tamaño: en el marco no
          // hay nada que cambie solo.
          for (const e of Array.from(
            document.querySelectorAll(".lateral, .lateral *, .barra-titulo, .barra-titulo *, .herramientas, .herramientas *, .zona"),
          )) {
            const c = getComputedStyle(e);
            const antes = getComputedStyle(e, "::before");
            piezas.push(
              [
                c.width,
                c.height,
                c.backgroundColor,
                c.color,
                c.borderTopLeftRadius,
                c.fontSize,
                c.fontWeight,
                c.paddingLeft,
                antes.backgroundColor,
              ].join("|"),
            );
          }
          return piezas.join("\n");
        });
      let hanCambiado = false;
      // **La foto de «antes» se toma con la pantalla quieta.** React sigue pintando
      // un rato después de que el recorrido llegue —la lista carga, el estado de la
      // bóveda llega, la cuenta atrás arranca—, así que comparando sin más la firma
      // cambia **por su cuenta** y el «algo ha cambiado» sale verde con una candidata
      // vacía. Lo dijo mutar una a no hacer nada: pasó. Se espera a que dos lecturas
      // seguidas digan lo mismo, y recién entonces se compara.
      const quieta = async () => {
        let antes = await firma();
        for (let i = 0; i < 12; i++) {
          await page.waitForTimeout(250);
          const ahora = await firma();
          if (ahora === antes) return ahora;
          antes = ahora;
        }
        return antes;
      };

      const aplicar = async () => {
        if (variante === "hoy") return;
        // **El «antes» va sin la hoja de la pantalla anterior.** La interfaz no recarga,
        // así que lo inyectado en la lista seguía puesto al abrir la ficha y las dos
        // firmas salían iguales: una candidata de sólo CSS que no toque la primera
        // pantalla se daba por no aplicada, con su captura bien hecha. Ronda 9.
        await page.evaluate(() => document.querySelectorAll("style[data-candidata]").forEach((e) => e.remove()));
        const antes = await quieta();
        const antesEstilo = await firmaEstilo();
        // La hoja común —las medidas de la cabecera de grupo— y, si la trae, la
        // suya. No todas traen hoja propia, y es correcto: hay candidatas que son
        // sólo marcado.
        for (const hoja of ["comun.css", ...piezasDe(variante).map((p) => `${p}.css`)]) {
          try {
            const puesta = await page.addStyleTag({ content: readFileSync(join(DONDE, hoja), "utf8") });
            await puesta.evaluate((e) => (e as HTMLElement).setAttribute("data-candidata", "si"));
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
        // **Si lo trae**: una candidata de pintura es una hoja y nada más, y
        // `readFileSync` de un fichero que no existe tumbaría la pasada entera.
        const guiones = piezasDe(variante).filter((p) => existsSync(join(DONDE, `${p}.js`)));
        if (guiones.length) {
          // Las ayudas comunes son de cada carpeta: la de Windows no tiene por qué
          // traer las tres de macOS, y leer una que no existe tumbaría la pasada.
          for (const ayuda of ["comun.js", "comun-b.js", "comun-d.js"]) {
            if (existsSync(join(DONDE, ayuda))) await page.addScriptTag({ content: envuelto(ayuda) });
          }
          for (const p of guiones) await page.addScriptTag({ content: envuelto(`${p}.js`) });
        }
        if ((await firma()) !== antes || (await firmaEstilo()) !== antesEstilo) {
          hanCambiado = true;
        }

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

      const queHayaHechoAlgo = () => {
        if (variante === "hoy") return;
        expect(
          hanCambiado,
          `${variante}: ni el DOM ni los estilos calculados cambian en ninguna pantalla, así que sus capturas son las de hoy`,
        ).toBe(true);
      };

      await page.setViewportSize(laVentana());
      await page.goto(raiz());
      await pasarLaBienvenida(page);

      // **Las tarjetas que piden algo** (`.grupo.peligro`): la de un agente, la de un
      // navegador, el permiso que no caduca y la de los iconos. A la ventana se le
      // contesta lo justo para que salgan; la bóveda de debajo es la de verdad.
      const dePeligro = ["pe-agente", "pe-varias", "pe-iconos"].filter((id) => ESCENAS.has(id));
      if (dePeligro.length) {
        await abrirLaBoveda(page);
        await dentro.getByText(/en total/).first().waitFor({ timeout: 20_000 });
        const cambia = (metodo: string, mas: Record<string, unknown>) =>
          page.route(`**/api/${metodo}`, async (r) => {
            const de = await r.fetch();
            await r.fulfill({ json: { ...((await de.json()) as object), ...mas } });
          });
        const agente = {
          encendido: true,
          escuchando: true,
          siempre: false,
          valvula: { abierta: false, quedan: 0, usadas: 0, tope: 20 },
        };
        const pide = (que: string, titulo: string) => ({
          quien: "Claude Code", que, id: "1", titulo, cuando: new Date().toISOString(), boveda: "Personal", ref: "r1", porValvula: que !== "codigo",
        });
        for (const id of dePeligro) {
          await page.unrouteAll({ behavior: "ignoreErrors" });
          if (id === "pe-agente") {
            await cambia("EstadoDelAgente", { ...agente, quiere: pide("copiar-secreto", "GitHub") });
            await page.goto(raiz());
            await page.locator(".espera .grupo.peligro").first().waitFor({ timeout: 20_000 });
            await dentro.getByText(/en total/).first().waitFor({ timeout: 20_000 });
          } else if (id === "pe-varias") {
            await cambia("EstadoDelNavegador", { encendido: true, escuchando: true, pide: "Google Chrome" });
            await cambia("EstadoDelAgente", {
              ...agente,
              siempre: true,
              siempreQuien: "Claude Desktop",
              quiere: pide("codigo", "Cloudflare"),
            });
            await page.goto(raiz());
            await page.locator(".lateral").getByRole("button", { name: "Cifrar o descifrar", exact: true }).click();
            await page.locator(".espera .grupo.peligro").nth(2).waitFor({ timeout: 20_000 });
          } else {
            await cambia("VerPreferencias", { descargarIconos: true, iconosAvisados: false });
            await page.goto(raiz());
            await page.locator(".lateral").getByRole("button", { name: "Ajustes", exact: true }).click();
            await dentro.locator(".panel:visible .grupo.peligro").first().waitFor({ timeout: 20_000 });
          }
          await page.mouse.move(1, 1);
          await aplicar();
          await foto(id);
        }
        return queHayaHechoAlgo();
      }

      // La Tanda F: las puertas, el historial y la banda, con Go contestado de mentira. Van
      // a la ventana de verdad, que es lo que se discute: qué cabe y dónde cae.
      const dePuertas = ESCENAS_DE_PUERTAS.filter((id) => ESCENAS.has(id));
      if (dePuertas.length) {
        for (const id of dePuertas) {
          await irAPuertas(page, id);
          await page.mouse.move(1, 1);
          await aplicar();
          await foto(id);
        }
        return queHayaHechoAlgo();
      }

      // La Tanda D sólo mira Ajustes, así que no recorre la bóveda. Más alta que la de
      // verdad, para que la pestaña entera quepa en la foto.
      const deAjustes = Object.entries(ESCENAS_DE_AJUSTES).filter(([id]) => ESCENAS.has(id));
      if (deAjustes.length) {
        await abrirLaBoveda(page);
        await dentro.getByText(/en total/).first().waitFor({ timeout: 20_000 });
        await conDatosDeEjemplo(page);
        await page.setViewportSize({ width: laVentana().width, height: 1700 });
        for (const [id, pestana] of deAjustes) {
          await irAAjustes(page, pestana);
          await aplicar();
          await foto(id);
        }
        return queHayaHechoAlgo();
      }

      // La Tanda E: proyectos y compartir, con la otra persona y el buzón contestados.
      const deProyectos = ESCENAS_DE_PROYECTOS.filter((id) => ESCENAS.has(id));
      if (deProyectos.length) {
        await abrirLaBoveda(page);
        await dentro.getByText(/en total/).first().waitFor({ timeout: 20_000 });
        await entradasDeEjemplo(page);
        for (const id of deProyectos) {
          // Más alta que la de verdad, para ver la pantalla entera; salvo donde se mira la
          // ventana y no el panel, que va a su tamaño.
          await page.setViewportSize({ width: laVentana().width, height: RECORTES[id] ? 1500 : laVentana().height });
          await irAProyectos(page, id);
          // El puntero se queda donde se pulsó, y una fila resaltada parece elegida.
          await page.mouse.move(1, 1);
          await aplicar();
          await foto(id);
        }
        return queHayaHechoAlgo();
      }

      // 1. El marco, en la pantalla con la que abre la aplicación.
      await aplicar();
      if (ESCENAS.has("marco")) await foto("marco");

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

      // **La tarjeta de Touch ID se contesta antes de retratar nada**, y no es
      // cosmético. Mide 180 px —medido con una sonda: la pantalla entera son 644—,
      // sale **una sola vez en la vida de una bóveda** y aquí aparecía en las
      // dieciséis candidatas empujando por debajo del borde justo lo que se decide:
      // en la ficha dejaba el código de un solo uso **cortado por la mitad**, que es
      // el bloque de la ronda 6. Una galería que corta lo que se compara no se puede
      // mirar, y eso no se vio leyendo: se vio abriendo la captura.
      //
      // Se contesta con «Ahora no», que es lo que hace cualquiera, y queda apuntado
      // en las preferencias de esa bóveda, así que basta una vez por tanda.
      const ahoraNo = dentro.getByRole("button", { name: "Ahora no", exact: true });
      //
      // **Se espera a que salga, no se cuenta**: la tarjeta llega después que la lista,
      // y `count()` contestaba cero. Sólo le pasaba al primero de la tanda —el «hoy»—,
      // así que la galería enfrentaba un hoy con la tarjeta contra candidatas sin ella.
      const salio = await ahoraNo.first().waitFor({ timeout: 3_000 }).then(() => true, () => false);
      if (salio) {
        await ahoraNo.first().click();
        await ahoraNo.first().waitFor({ state: "hidden" });
      }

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
        // **Y una semilla de segundo factor, que es lo que hace aparecer el código de
        // un solo uso en la ficha.** Sin ella ese bloque no existe, así que una
        // candidata que proponga taparlo o darle otro sitio **se retrataría igual que
        // hoy** y la galería diría «no ha hecho nada» estando bien. Es la misma lección
        // que la segunda entrada: una escena sin el dato no puede juzgar la decisión.
        //
        // La semilla es el vector de ejemplo de todo el mundo —`JBSWY3DP…`—, y no una
        // cadena inventada: cualquier ristra de letras es base32 válida, así que una mal
        // puesta no da error, da un código que no es el que espera nadie.
        await page.locator("#boveda-totp").fill("JBSWY3DPEHPK3PXP");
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
      if (ESCENAS.has("lista")) await foto("lista");

      // 3. Y la ficha, que es donde se mira el título.
      await page.getByText(titulo).first().click();
      await dentro.getByRole("button", { name: "Editar", exact: true }).waitFor({ timeout: 20_000 });
      await aplicar();
      if (ESCENAS.has("ficha")) await foto("ficha");

      // La misma entrada con la ventana estrecha: sin lista al lado y con «← Volver».
      if (ESCENAS.has("estrecha")) {
        const ancha = page.viewportSize()!;
        await page.setViewportSize({ width: 760, height: ancha.height });
        // **La señal es la ventana, no el botón de volver.** Una candidata puede
        // proponer justamente otro sitio para volver —las migas del título, el botón
        // de atrás de la barra— y entonces esconde ése: esperarlo a la vista las daba
        // por rotas, dos minutos cada una, por hacer lo que proponen (Windows, ronda 2).
        await page.locator('.ventana[data-ventana="estrecha"]').waitFor();
        await dentro.getByRole("button", { name: "Editar", exact: true }).waitFor();
        await aplicar();
        await foto("estrecha");
        await page.setViewportSize(ancha);
      }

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
      if (ESCENAS.has("editor")) await foto("editor");

      // 5. **Y el formulario largo**, que es el dato personal con sus catorce campos
      // (ADR 0047). Entra en la ronda de pintura porque el editor de una credencial
      // tiene cinco y ahí no se ve el problema: lo que se juzga —cómo se reparten
      // rótulo y control, y si catorce campos seguidos se agrupan o se apilan— sólo
      // existe cuando la lista es larga. Es la pantalla que el cliente nombró.
      //
      // **Se vuelve a la lista antes**, porque desde el editor no se puede crear. Y
      // la fila va por la barra lateral: `boton` mira dentro de `.contenido`.
      //
      // **Y se sale por el botón del editor, no por la barra lateral**: las secciones
      // se esconden y no se desmontan, así que irse a Cifrar y volver deja el editor
      // abierto igual, con su estado dentro. «Nueva» no existe mientras se está
      // dentro de una entrada, y la escena se quedaba esperándola los dos minutos.
      const dejarlo = dentro.getByRole("button", { name: "← Dejarlo", exact: true });
      if (await dejarlo.count()) await dejarlo.first().click();
      // **Y se busca por su clase, no por su papel**: `getByRole` no cuenta lo que no
      // se ve, así que con el botón escondido decía «no hay» y la escena se quedaba
      // dentro de la ficha esperando un «Nueva» que ahí no existe.
      const volver = dentro.locator(".con-ficha .volver");
      // **Se pulsa por el DOM y no con el ratón**, por lo mismo que arriba: si la
      // candidata lo esconde, un clic de verdad esperaría a verlo. Lo que la candidata
      // pone en su lugar pulsa este mismo botón, así que el camino es el suyo.
      if (await volver.count()) await volver.first().evaluate((e) => (e as HTMLElement).click());
      await boton("Nueva").click();
      // **Una entrada nueva, antes de elegir su clase**: es la única pantalla del
      // editor que lleva «Qué es», el selector de la clase, que sólo sale al crear.
      if (ESCENAS.has("nueva")) {
        await page.locator("#boveda-titulo").waitFor({ timeout: 20_000 });
        await aplicar();
        await foto("nueva");
      }
      const personal = dentro.getByRole("tab", { name: "Dato personal", exact: true });
      if (await personal.count()) {
        await personal.first().click();
        await page.locator("#boveda-titulo").waitFor({ timeout: 20_000 });

        // **Y se rellena.** Con los catorce campos vacíos no se puede juzgar nada de
        // lo que esta ronda pregunta: ni si el ancho dice el dato —todos vacíos miden
        // igual—, ni si la dirección se lee junta, ni si un campo sin borde sigue
        // pareciendo un campo. La pantalla vacía es además el mejor caso de la
        // anatomía de hoy, así que retratarla así premiaría a lo que hay.
        for (const [campo, valor] of [
          ["titulo", "Álvaro Cabezas"],
          ["nombre", "Álvaro Cabezas"],
          ["correo", "alvaro@webcafeina.com"],
          ["telefono", "+34 600 00 00 00"],
          ["nacimiento", "1980-01-01"],
          ["titular", "Álvaro Cabezas"],
          ["calle", "Calle Mayor 1"],
          ["edificio", "Portal B"],
          ["piso", "3"],
          ["puerta", "B"],
          ["codigo-postal", "28001"],
          ["ciudad", "Madrid"],
          ["provincia", "Madrid"],
          ["pais", "España"],
        ]) {
          const el = page.locator(`#boveda-${campo}`);
          if (await el.count()) await el.first().fill(valor);
        }
        await aplicar();
      }
      if (ESCENAS.has("formulario")) {
        // Recortada, la foto empieza donde está lo que se discute: las notas.
        if (RECORTES.formulario) {
          await page.locator("#boveda-correo").evaluate((e) => e.parentElement!.scrollIntoView({ block: "start" }));
        }
        await foto("formulario");
      }

      if (ESCENAS.has("ajustes-boveda")) {
        await page.locator(".lateral").getByRole("button", { name: "Ajustes", exact: true }).click();
        await dentro.getByRole("tab", { name: "Bóveda", exact: true }).click();
        const iconos = dentro.getByRole("button", { name: "No, gracias", exact: true });
        await dentro.getByText("Cerrar la bóveda sola").waitFor();
        if (await iconos.count()) await iconos.first().click();
        await aplicar();
        await foto("ajustes-boveda");
      }

      // **La pestaña General, donde hay un interruptor encendido.** La de Bóveda los
      // trae todos apagados de fábrica, así que no enseña lo único que una ronda de
      // color quiere ver ahí: cómo queda el acento dentro de un interruptor.
      if (ESCENAS.has("ajustes-general")) {
        await page.locator(".lateral").getByRole("button", { name: "Ajustes", exact: true }).click();
        await dentro.getByRole("tab", { name: "General", exact: true }).click();
        const iconos = dentro.getByRole("button", { name: "No, gracias", exact: true });
        await dentro.getByText("Aspecto", { exact: true }).waitFor();
        if (await iconos.count()) await iconos.first().click();
        await expect(dentro.locator('.interruptor input[type="checkbox"]:checked').first()).toBeVisible();
        await aplicar();
        await foto("ajustes-general");
      }

      // ---------------------------------------------------------- la Tanda C
      //
      // Cifrar, descifrar y generar. **Sólo si la ronda las pide**: montarlas en una
      // ronda de la bóveda serían tres navegaciones y un cifrado de verdad por cada
      // candidata y cada tema, para columnas que nadie va a mirar.
      const DE_CIFRAR = ["cifrar", "resultado", "soltar", "ficheros", "descifrar-error", "generar"];
      if (DE_CIFRAR.some((id) => ESCENAS.has(id))) {
        const lateral = page.locator(".lateral");
        const clave = () => page.locator("input[type=password]:visible");

        // **Por expresión y no por nombre exacto**: la candidata que junta las dos
        // secciones renombra esta fila a «Cifrar y descifrar», que es parte de lo
        // que propone, y con el nombre a fuego el recorrido se quedaba esperándola
        // los dos minutos. El recorrido cede ante la candidata, no al revés.
        await lateral.getByRole("button", { name: /^Cifrar( [yo] descifrar)?$/ }).click();
        await page.getByLabel("Qué quieres cifrar").fill("postgres://usuario:secreto@host/basededatos");
        await clave().fill("caballo grapa batería correcto");
        await aplicar();
        if (ESCENAS.has("cifrar")) await foto("cifrar");

        // **Se cifra de verdad para tener qué descifrar**, y se afirma que salió la
        // línea: sin eso, un cambio en cómo se pinta el resultado dejaría la pantalla
        // de descifrar vacía y las capturas saldrían en verde de una pantalla en
        // blanco. Es la misma guarda que lleva el recorrido de las capturas.
        let linea = "";
        if (ESCENAS.has("descifrar-error") || ESCENAS.has("resultado")) {
          await boton("Cifrar").click();
          await page.waitForSelector(".resultado", { timeout: 20_000 });
          await aplicar();
          if (ESCENAS.has("resultado")) await foto("resultado");
          const salida = (await page.locator(".resultado").first().innerText()) ?? "";
          linea = /ESF1\.[A-Za-z0-9+/=._-]+/.exec(salida)?.[0] ?? "";
          expect(linea, "no se ha podido recoger la línea ESF1 del resultado").not.toBe("");
        }

        // **Los ficheros, vacíos y con una tanda.** La zona de soltar es media
        // pantalla y hasta la Tanda C de Windows no la retrataba ninguna ronda: ahí
        // vio el cliente, en macOS, la flecha descentrada. El clic en la zona abre el
        // diálogo del sistema, que en desarrollo contesta con ficheros de ejemplo.
        if (ESCENAS.has("soltar") || ESCENAS.has("ficheros")) {
          const panel = page.locator(".contenido .panel:visible");
          await panel.getByRole("tab", { name: "Ficheros", exact: true }).click();
          await page.locator(".soltar:visible").waitFor();
          await aplicar();
          if (ESCENAS.has("soltar")) await foto("soltar");
          if (ESCENAS.has("ficheros")) {
            await page.locator(".soltar:visible").click();
            await page.waitForTimeout(700);
            await aplicar();
            await foto("ficheros");
          }
          await panel.getByRole("tab", { name: "Texto", exact: true }).click();
        }

        // **Tolerante, y eso no es relajar nada**: la candidata que junta cifrar y
        // descifrar **se lleva la fila de Descifrar**, que es justo lo que propone.
        // Exigirla la daría por rota por hacer su trabajo, y la galería dice por qué
        // falta esa columna. Es la misma tolerancia que ya tiene el editor.
        // Desde la Tanda C la fila de «Descifrar» no existe en producción: lo que
        // hay es el conmutador. Esto se queda tolerante porque el arnés tiene que
        // seguir retratando candidatas que muevan esa pieza.
        const filaDescifrar = lateral.getByRole("button", { name: "Descifrar", exact: true });
        // Y el conmutador, que es por donde se llega en producción. Sin esto, la
        // escena de descifrar se quedaría sin retratar en cualquier ronda futura
        // **sin que nada avisara**: la tolerancia de arriba la daría por ausente.
        const pestanaDescifrar = page
          .locator(".contenido .panel:visible")
          .getByRole("tab", { name: "Descifrar", exact: true });
        const hayFila = (await filaDescifrar.count()) > 0;
        if (ESCENAS.has("descifrar-error") && (hayFila || (await pestanaDescifrar.count()) > 0)) {
          await (hayFila ? filaDescifrar : pestanaDescifrar).click();
          await page.getByLabel("El texto cifrado").fill(linea);
          await clave().fill("ésta no es la clave");
          await boton("Descifrar").click();
          await page.locator(".error").waitFor({ timeout: 20_000 });
          await aplicar();
          await foto("descifrar-error");
        }

        if (ESCENAS.has("generar")) {
          await lateral.getByRole("button", { name: "Generar", exact: true }).click();
          await page.waitForSelector(".contenido .panel:visible .resultado", { timeout: 20_000 });
          await page.waitForTimeout(300);
          await aplicar();
          await foto("generar");
        }
      }

      // **Se afirma que la candidata ha hecho algo**, comparando el DOM antes y
      // después de aplicarla. Una hoja que no engancha o un guion que revienta dan
      // una captura idéntica a la de hoy, y entonces se estaría decidiendo sobre
      // algo que no está; es «el buscador no se ve (alto 0)» de la otra galería.
      //
      // **Basta con que cambie en una de las cinco pantallas**: hay candidatas que
      // sólo tocan la ficha, y exigirlo en el marco las daría por rotas. La primera
      // versión de esta guarda contaba filas y buscaba cabeceras, y así un
      // reordenado —que no cambia ni el número ni los rótulos— salía por «no ha
      // hecho nada» estando bien.
      queHayaHechoAlgo();
    });
  }
});
