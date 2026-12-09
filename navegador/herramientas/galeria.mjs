/**
 * Dibuja el panel con cada **esqueleto candidato** del rediseño, para elegir.
 *
 * # Esto ya se decidió, y la respuesta fue «ninguno»
 *
 * Se escribió para la ADR 0075 y el cliente, viendo la galería, eligió **dejar el
 * panel como está y quedarse sólo con el buscador**. Se queda porque medir otra vez
 * cuesta una tarde, y con dos advertencias: **no lo corre ninguna puerta**, así que
 * puede estar roto sin que nadie lo sepa (está en `deuda.md`); y **lo que hay que
 * conservar de todo esto no está aquí**, está en la tabla de medidas de la propia
 * ADR 0075. Si da error, borrarlo es más barato que arreglarlo.
 *
 * # Cómo, y por qué así
 *
 * Reusa el arnés de `capturas.mjs`: abre el `panel.html` **compilado** —el mismo
 * que se publica— con una `chrome` de mentira. Lo único que añade es que, al
 * servir `/panel.css`, lo **concatena con la hoja de la variante**. Así nada
 * experimental entra en un fichero publicado y la captura sigue siendo del panel
 * de verdad y no de una maqueta: es la misma regla que `imagenes-de-tienda.mjs`
 * impone para la tienda —lo que se enseña es lo que se instala—.
 *
 * Y el buscador **se dibuja de verdad y filtra de verdad**, inyectado aquí: una
 * captura de un campo que no hace nada es una maqueta, y lo que hay que decidir es
 * precisamente si ese campo cabe y dónde.
 *
 * Uso: `vite build && node herramientas/galeria.mjs`
 */
import { chromium } from "@playwright/test";
import { mkdirSync, readFileSync, readdirSync, rmSync } from "node:fs";
import { extname, join } from "node:path";

const raiz = new URL("..", import.meta.url).pathname;
const compilado = join(raiz, "dist", "chrome");
const variantes = join(raiz, "herramientas", "variantes");
const salida = join(raiz, "capturas", "galeria");
const ORIGEN = "http://panel.esfinge.test";
const TIPOS = { ".html": "text/html", ".css": "text/css", ".js": "text/javascript" };

const VERSION_DEL_AVISO = Number(
  /VERSION_DEL_AVISO = (\d+)/.exec(readFileSync(join(raiz, "src", "consentimiento.ts"), "utf8"))?.[1],
);
const panelCss = readFileSync(join(raiz, "src", "tokens.css"), "utf8");

/**
 * **Una variante que lee una variable que nadie escribe pinta la reserva y nadie
 * se entera**, porque un `var()` con reserva no falla nunca. Pasó al escribir la
 * primera hoja de aquí: decía `--borde`, que es como se llama en Vercel y en
 * Apolo, y aquí ese token se llama `--filete`. La ventana tiene esta misma guarda
 * en Go (`TestLasHojasNoLeenVariablesQueNadieEscribe`); aquí va en el arnés para
 * que no dependa de que alguien se acuerde de mirarlo.
 */
function comprueboLosTokens(nombre, hoja) {
  const malos = [...new Set([...hoja.matchAll(/var\(\s*(--[a-z0-9-]+)/g)].map((m) => m[1]))].filter(
    (t) => !new RegExp(`^\\s*${t}\\s*:`, "m").test(panelCss) && !hoja.includes(`${t}:`),
  );
  if (malos.length) {
    throw new Error(`${nombre}: lee variables que no escribe nadie: ${malos.join(", ")}. ` +
      `Un var() con reserva pinta la reserva y la captura sale bien por el motivo equivocado.`);
  }
}

/** Los estados que deciden. Más uno largo, que es donde se ve si el buscador hace falta. */
const CUENTAS = [
  { id: "1", titulo: "Cloudflare", usuario: "info@webcafeina.com", tieneCodigo: true },
  { id: "2", titulo: "Cloudflare · clientes de la agencia", usuario: "administracion.clientes.largos@webcafeina.com", tieneCodigo: false },
  { id: "3", titulo: "", usuario: "", tieneCodigo: true },
];
const MUCHAS = [
  ...CUENTAS,
  { id: "4", titulo: "Brevo", usuario: "info@webcafeina.com", tieneCodigo: false },
  { id: "5", titulo: "GitHub", usuario: "webcafeina", tieneCodigo: true },
  { id: "6", titulo: "Hacienda", usuario: "B12345678", tieneCodigo: false },
  { id: "7", titulo: "Hostinger", usuario: "info@webcafeina.com", tieneCodigo: false },
];
const estados = {
  varias: { ok: true, cuentas: CUENTAS },
  muchas: { ok: true, cuentas: MUCHAS },
  ninguna: { ok: true, cuentas: [] },
  cerrada: { ok: false, motivo: "cerrada", error: "La bóveda está cerrada" },
};

function falsa([respuesta, versionDelAviso]) {
  const puerto = (alMandar) => {
    const oyentes = [];
    return {
      name: "panel",
      onMessage: { addListener: (f) => oyentes.push(f) },
      onDisconnect: { addListener: () => {} },
      disconnect() {},
      postMessage(m) {
        const r = alMandar(m);
        if (r !== null) setTimeout(() => oyentes.forEach((f) => f(r)), 30);
      },
    };
  };
  globalThis.chrome = {
    runtime: {
      getManifest: () => ({ version: "2.86.0" }),
      connect: () => puerto((m) => (m.que === "cuentas" ? respuesta : { ok: true, copiado: { portapapeles: 30 } })),
    },
    tabs: {
      query: async () => [{ id: 7, url: "https://login.brevo.com/entrar?x=1", favIconUrl: "data:image/svg+xml;utf8,<svg xmlns=%27http://www.w3.org/2000/svg%27 viewBox=%270 0 16 16%27><rect width=%2716%27 height=%2716%27 rx=%274%27 fill=%27%230b996e%27/></svg>" }],
      connect: () => puerto(() => ({ ok: true })),
    },
    storage: {
      local: { get: async () => ({ consentimiento: { version: versionDelAviso, cuando: "2026-09-14" } }), set: async () => {} },
      onChanged: { addListener() {}, removeListener() {} },
    },
  };
}

/** El buscador de mentira: se dibuja donde iría y filtra las filas de verdad. */
function ponerBuscador() {
  const poner = () => {
    const lista = document.querySelector("ul");
    if (!lista || document.querySelector(".buscador")) return;
    const campo = document.createElement("input");
    campo.className = "buscador";
    campo.type = "search";
    campo.placeholder = "Buscar en la bóveda…";
    campo.addEventListener("input", () => {
      const q = campo.value.trim().toLowerCase();
      for (const fila of lista.querySelectorAll("li")) {
        fila.hidden = q !== "" && !fila.textContent.toLowerCase().includes(q);
      }
    });
    lista.parentNode.insertBefore(campo, lista);
  };
  addEventListener("DOMContentLoaded", () => setTimeout(poner, 120));
}

// **Se borran sus PNG, no la carpeta.** Borrándola entera se llevaba por delante
// el `index.html` de la galería, que vive aquí al lado y no lo escribe esto. Y
// borrarlos hace falta: «la captura que se mira tiene que ser la que se acaba de
// sacar», que en este proyecto ya ha costado una vuelta entera.
mkdirSync(salida, { recursive: true });
for (const f of readdirSync(salida)) {
  if (f.endsWith(".png")) rmSync(join(salida, f));
}
const hojas = readdirSync(variantes).filter((f) => f.endsWith(".css"));
if (!hojas.length) throw new Error("no hay ninguna variante en herramientas/variantes/");

const navegador = await chromium.launch();
const costes = {};
let hechas = 0;
for (const fichero of hojas) {
  const nombre = fichero.replace(/\.css$/, "");
  const hoja = readFileSync(join(variantes, fichero), "utf8");
  comprueboLosTokens(nombre, hoja);
  let guion = null;
  try {
    guion = readFileSync(join(variantes, `${nombre}.js`), "utf8");
  } catch {
    /* una variante sin guion sólo repinta, que es lo que son las cuatro primeras */
  }
  for (const tema of ["light", "dark"]) {
    const contexto = await navegador.newContext({
      colorScheme: tema,
      deviceScaleFactor: 2,
      viewport: { width: 420, height: 700 },
    });
    await contexto.route(`${ORIGEN}/**`, (ruta) => {
      const f = new URL(ruta.request().url()).pathname;
      try {
        const cuerpo = readFileSync(join(compilado, f));
        ruta.fulfill({
          body: f === "/panel.css" ? `${cuerpo}\n/* ---- variante ${nombre} ---- */\n${hoja}` : cuerpo,
          contentType: TIPOS[extname(f)] ?? "application/octet-stream",
        });
      } catch {
        ruta.fulfill({ status: 404 });
      }
    });
    for (const [estado, respuesta] of Object.entries(estados)) {
      const pagina = await contexto.newPage();
      const errores = [];
      pagina.on("pageerror", (e) => errores.push(String(e)));
      await pagina.addInitScript(falsa, [respuesta, VERSION_DEL_AVISO]);
      // **La columna «hoy» se captura por el mismo camino que las demás**, o se
      // estaría comparando el panel de hoy con tres cuentas contra las variantes
      // con siete. Su hoja lleva la marca `sin-buscador` porque hoy no hay
      // buscador, y entonces tampoco se le exige que se vea.
      const conBuscador = !hoja.includes("sin-buscador") && estado !== "cerrada";
      if (conBuscador) await pagina.addInitScript(ponerBuscador);
      await pagina.goto(`${ORIGEN}/panel.html`);
      await pagina.waitForTimeout(350);
      // **Y si la variante trae guion, rehace el DOM.** Una hoja de estilo sólo
      // puede repintar lo que ya existe, así que con hojas solas todas las
      // variantes salían con la misma anatomía —misma cabecera, misma fila de
      // monograma con dos renglones y tres botones— y se parecían a hoy por
      // construcción. Lo dijo el cliente mirando la primera galería. El guion
      // corre **después** del render, sobre los datos de verdad: es la maqueta de
      // un marcado que luego habría que escribir en `panel.ts`, no un atajo.
      // Envuelto, porque `evaluate` con una cadena la trata como **una expresión**:
      // sin esto, un guion de más de una sentencia falla con un error de sintaxis
      // que señala al arnés y no al fichero que lo tiene.
      if (guion) await pagina.evaluate(`(() => {\n${guion}\n})()`);
      if (process.env.MIRAR === nombre && estado === "muchas" && tema === "light") {
        console.log("\n--- primera fila de " + nombre + " ---");
        console.log(await pagina.evaluate(() => {
          const li = document.querySelector("#lista li");
          if (!li) return "(no hay filas)";
          const tc = li.querySelector(".texto-cuenta");
          return JSON.stringify({
            clases: li.className,
            html: li.innerHTML.slice(0, 220),
            displayTexto: tc && getComputedStyle(tc).display,
            displayNombre: getComputedStyle(li.querySelector(".nombre")).display,
          }, null, 1);
        }));
      }
      // **Se afirma que el buscador llegó a dibujarse.** Sin esto, una variante
      // cuyo CSS lo escondiera daría una captura idéntica a la de hoy y la
      // decisión se tomaría sobre algo que no está.
      // **Sólo en «muchas»**, que es donde toda anatomía tiene que enseñarlo: una
      // que lo recoja detrás de un renglón —como «una-cuenta»— lo tiene a cero en
      // las demás **a propósito**, y exigirlo allí convertía la guarda en un
      // obstáculo para la única clase de variante que vale la pena mirar.
      if (conBuscador && estado === "muchas") {
        const alto = await pagina.locator(".buscador").evaluate((e) => e.getBoundingClientRect().height).catch(() => 0);
        if (!alto) throw new Error(`${nombre}/${estado}: el buscador no se ve (alto 0)`);
      }
      // **Lo que cada variante cuesta, medido y no razonado.** El plan pide que al
      // lado de cada opción esté lo que rompe: aquí se mide en el panel de verdad,
      // porque leer el CSS dice qué declara y no qué calcula el navegador.
      if (estado === "muchas" && tema === "light") {
        costes[nombre] = await pagina.evaluate(() => {
          const corta = (e) => e.scrollWidth > e.clientWidth + 1;
          const boton = document.querySelector(".rellenar");
          const nom = document.querySelector("#lista li .nombre");
          return {
            botonVsNombre: [getComputedStyle(boton).fontSize, getComputedStyle(nom).fontSize],
            // **Cualquier texto de la fila, se llame como se llame.** La primera
            // versión miraba `.nombre, .usuario`, y una anatomía que renombra el
            // usuario —«paleta» lo llama `.cola`— salía con menos truncamientos de
            // los que tenía: la medición favorecía justo a la variante que más se
            // apartaba. Se mira dentro de la fila y no por una lista de clases.
            truncados: [...document.querySelectorAll("#lista li *")].filter(
              (e) => e.children.length === 0 && e.textContent.trim() && corta(e),
            ).length,
            alto: Math.ceil(document.body.getBoundingClientRect().height),
          };
        });
      }
      const cuerpo = await pagina.locator("body").boundingBox();
      await pagina.screenshot({
        path: join(salida, `${nombre}-${estado}-${tema === "light" ? "claro" : "oscuro"}.png`),
        clip: { x: 0, y: 0, width: cuerpo.width, height: Math.ceil(cuerpo.height) },
      });
      if (errores.length) console.error(`${nombre}/${estado} (${tema}):`, errores.join(" | "));
      hechas++;
      await pagina.close();
    }
    await contexto.close();
  }
}
await navegador.close();
console.log(`${hechas} capturas de ${hojas.length} variante(s) en ${salida}`);
console.log("\nLo que cuesta cada una, con siete cuentas y en claro:");
console.log("variante      botón/nombre   textos cortados   alto del panel   ¿rompe la prueba del botón?");
for (const [v, c] of Object.entries(costes)) {
  const rompe = c.botonVsNombre[0] !== c.botonVsNombre[1];
  console.log(
    `${v.padEnd(13)} ${(c.botonVsNombre[0] + "/" + c.botonVsNombre[1]).padEnd(14)} ${String(c.truncados).padEnd(17)} ${String(c.alto + "px").padEnd(16)} ${rompe ? "SÍ · «el botón lleva la letra del panel»" : "no"}`,
  );
}
