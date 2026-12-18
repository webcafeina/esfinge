/**
 * Monta la galería de la ventana: cada pantalla, en los dos temas, para mirarlas
 * seguidas y decidir.
 *
 * # Por qué no dispara
 *
 * El generador de la extensión hace las dos cosas —disparar y montar— y puede,
 * porque allí el panel es HTML estático. Aquí no: las capturas tienen que salir del
 * Go de verdad, con su bóveda y su recorrido, y eso ya lo hace `capturas.spec.ts`.
 * Así que **la cámara se queda en Playwright y la página se monta aquí**, leyendo
 * los PNG del disco. Esto no abre ningún navegador.
 *
 * # De dónde sale la lista
 *
 * Del **mismo** `catalogo-de-pantallas.ts` que usa el recorrido, importado tal cual
 * —Node 22 sabe leer TypeScript con `--experimental-strip-types`—. Escribirla otra
 * vez aquí sería la tercera copia de la misma lista, que es lo que en este proyecto
 * ya ha costado ocho veces.
 *
 * # La guarda que trae puesta
 *
 * **Si el catálogo declara una pantalla retratada y su PNG no está, para.** Es la
 * mitad que la prueba de Go no puede comprobar: allí se compara el catálogo con el
 * texto del recorrido —o sea con lo que el recorrido *dice* que saca— y aquí con lo
 * que de verdad salió. Una galería a la que le falta la mitad de las pantallas y no
 * lo dice es peor que no tenerla: se decide sobre lo que se ve y nadie echa en falta
 * lo que no está.
 *
 * Uso:
 *   make capturas-macos   (o el recorrido a mano, con CAPTURAS=1)
 *   node --experimental-strip-types herramientas/galeria.mjs
 */
import { copyFileSync, existsSync, mkdirSync, rmSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

import { CATALOGO, PENDIENTES, RETRATADAS } from "../e2e/catalogo-de-pantallas.ts";

const aqui = dirname(fileURLToPath(import.meta.url));
const raiz = join(aqui, "..");
const sistema = process.env.GALERIA_SISTEMA ?? "darwin";
const desde = join(raiz, "capturas", sistema);
const salida = join(raiz, "capturas", `galeria-${sistema}`);
const TEMAS = ["claro", "oscuro"];

// **Cada sistema, con sus tandas y con sus palabras.** La galería nació para macOS y
// llevaba su nombre escrito en el título, en la entradilla y en lo que dice de cada
// tanda; al repetir el método en Windows (ADR 0086) eso se pregunta aquí. Un sistema
// que no esté es un error: con una reserva saldría la galería de Windows contando lo
// que se decidió mirar en macOS.
const SISTEMAS = {
  darwin: {
    nombre: "macOS",
    objetivo: "make capturas-macos",
    apuntes: "docs/rediseno-ventana.md",
    tandas: {
      A: ["El marco, la escala y la herencia", "Sale en el 100 % de las capturas, así que ninguna otra pantalla se puede juzgar hasta que esto esté quieto."],
      B: ["La bóveda", "Donde se vive. 2.909 líneas de componente y **una sola clase redeclarada** en la hoja de macOS —la lista—: la ficha, las filas, los datos, el secreto, el código, los monogramas y la barra de clases los decide la hoja base."],
      C: ["Cifrar, Descifrar y Generar", "Por donde abre la aplicación. Son la misma pantalla parametrizada, así que una decisión vale para las tres."],
      D: ["Ajustes", "Aquí vive la mitad de los textos del producto y es donde peor se ven los espaciados entre rótulo y control."],
      E: ["Proyectos y compartir", "Lo que se usa con un cliente delante."],
      F: ["Cuenta, puertas e historial", "Lo menos usado y lo más visible: es la primera impresión."],
    },
  },
  windows: {
    nombre: "Windows",
    objetivo: "make capturas-windows",
    apuntes: "docs/rediseno-windows.md",
    tandas: {
      A: ["El marco, la escala y el acento", "La barra de título, el panel de navegación y el color. Sale en todas las capturas, así que decide todo lo demás."],
      B: ["La bóveda", "Donde se vive. La lista, la ficha y el editor, que en Windows todavía no tienen la lista junto a la entrada."],
      C: ["Cifrar o descifrar y Generar", "El conmutador, la tarjeta y el resultado: lo que macOS estrenó y aquí sale sin vestir."],
      D: ["Ajustes", "Contra el patrón de Configuración de Windows 11: tarjetas, cabeceras y «Acerca de»."],
      E: ["Proyectos y compartir", "Lo que se usa con un cliente delante."],
      F: ["Cuenta, puertas e historial", "Lo menos usado y lo más visible: es la primera impresión."],
    },
  },
};
const SUYO = SISTEMAS[sistema];
if (!SUYO) {
  console.error(`No hay galería para «${sistema}». Los sistemas con rediseño son: ${Object.keys(SISTEMAS).join(", ")}.`);
  process.exit(1);
}
const TANDAS = SUYO.tandas;

// **Se afirma que hay de dónde leer.** Sin esto, con la carpeta vacía la galería
// saldría entera en blanco y parecería un fallo del HTML.
if (!existsSync(desde)) {
  console.error(`No hay capturas en ${desde}. Saca primero las del sistema: ${SUYO.objetivo}`);
  process.exit(1);
}

const faltan = [];
const aMedias = [];
rmSync(salida, { recursive: true, force: true });
mkdirSync(join(salida, "img"), { recursive: true });
for (const p of RETRATADAS) {
  p.temas = [];
  for (const tema of TEMAS) {
    const fichero = `${p.id}-${tema}.png`;
    if (!existsSync(join(desde, fichero))) continue;
    copyFileSync(join(desde, fichero), join(salida, "img", fichero));
    p.temas.push(tema);
  }
  // **Ninguna captura es un fallo; una sola, un aviso que se ve en la página.**
  // Hay pantallas que **sólo existen una vez**: la bienvenida sale cuando no hay
  // modo elegido, y el Go es uno, así que el segundo tema ya no la ve. Exigir las
  // dos convertía la guarda en un obstáculo para una pantalla que no se puede
  // retratar dos veces; no exigir nada la dejaba sin servir. Así que falta de las
  // dos para, y falta de una sale dicha al lado de la imagen.
  if (!p.temas.length) faltan.push(p.id);
  else if (p.temas.length < TEMAS.length) aMedias.push(`${p.id} (sólo ${p.temas.join(" y ")})`);
}
if (faltan.length) {
  console.error(
    `Faltan ${faltan.length} pantallas que el catálogo da por retratadas, sin ninguna captura:\n  ` +
      faltan.join("\n  ") +
      `\n\nO el recorrido no las sacó, o la tanda se cayó antes de llegar a ellas.`,
  );
  process.exit(1);
}

const escapar = (t) =>
  String(t).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
// Las notas del catálogo llevan **negritas** y `código`, que es como se escribe en
// este repositorio. Se pasan a HTML después de escapar, nunca antes.
const marcas = (t) =>
  escapar(t)
    .replace(/\*\*([^*]+)\*\*/g, "<strong>$1</strong>")
    .replace(/`([^`]+)`/g, "<code>$1</code>");

const fila = (p) => `
      <article class="pantalla${p.detalle ? " detalle" : ""}" id="${p.id}">
        <h3>${escapar(p.pantalla)} <span class="estado">${escapar(p.estado)}</span></h3>
        ${p.nota ? `<p class="nota">${marcas(p.nota)}</p>` : ""}
        ${p.temas.length < TEMAS.length ? `<p class="aviso">Sólo en tema ${p.temas.join(" y ")}: esta pantalla no se puede retratar dos veces.</p>` : ""}
        <div class="par">
          ${p.temas.map(
            (t) => `<figure><img loading="lazy" src="img/${p.id}-${t}.png" alt="${escapar(p.pantalla)} · ${escapar(p.estado)} · tema ${t}"><figcaption>${t}</figcaption></figure>`,
          ).join("\n          ")}
        </div>
      </article>`;

const secciones = Object.entries(TANDAS)
  .map(([letra, [titulo, entradilla]]) => {
    const suyas = RETRATADAS.filter((p) => p.tanda === letra);
    const pendientes = PENDIENTES.filter((p) => p.tanda === letra);
    if (!suyas.length && !pendientes.length) return "";
    return `
    <section>
      <h2><span class="n">Tanda ${letra} ·</span> ${escapar(titulo)}</h2>
      <p class="entradilla">${marcas(entradilla)}</p>
      ${suyas.map(fila).join("\n")}
      ${
        pendientes.length
          ? `<div class="pendientes">
        <h3>Todavía sin retratar <span class="estado">${pendientes.length}</span></h3>
        <ul>${pendientes.map((p) => `<li><strong>${escapar(p.pantalla)}</strong> — ${escapar(p.estado)}${p.nota ? `. ${marcas(p.nota)}` : ""}</li>`).join("")}</ul>
      </div>`
          : ""
      }
    </section>`;
  })
  .join("\n");

const pagina = `<!DOCTYPE html>
<html lang="es">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>Esfinge · la ventana de ${SUYO.nombre}, pantalla por pantalla</title>
<meta name="claude:search" content="Galería de la ventana de Esfinge con el aspecto de ${SUYO.nombre}: ${RETRATADAS.length} pantallas retratadas en tema claro y oscuro, agrupadas por tandas de rediseño, cada una con lo que hay que mirar y la lista de las que todavía no se retratan. Es el punto de partida contra el que se compararán las propuestas, pantalla por pantalla.">
<style>
  :root{
    --oro:#f2c14e; --piedra:#2b2b31; --lienzo:#ffffff; --tarjeta:#f6f6f7;
    --filete:#e4e4e8; --cuerpo:#2b2b31; --apagado:#6b6b76;
    --fuente:-apple-system,BlinkMacSystemFont,"Segoe UI",system-ui,sans-serif;
  }
  *{box-sizing:border-box}
  body{margin:0;background:var(--lienzo);color:var(--cuerpo);font-family:var(--fuente);
       font-size:16px;line-height:1.55;-webkit-font-smoothing:antialiased}
  .ancho{max-width:1180px;margin:0 auto;padding:0 24px}
  header.cabeza{padding:48px 0 8px;border-bottom:1px solid var(--filete);margin-bottom:8px}
  h1{font-size:30px;line-height:1.2;margin:0 0 8px}
  .entradilla{font-size:17px;color:var(--apagado);margin:0 0 20px;max-width:68ch}
  h2{font-size:22px;margin:52px 0 4px;padding-top:16px;border-top:1px solid var(--filete)}
  h2 .n{color:var(--apagado);font-weight:400}
  h3{font-size:17px;margin:28px 0 2px}
  .estado{color:var(--apagado);font-weight:400}
  .aviso{margin:0 0 10px;font-size:14px;color:var(--apagado);border-left:3px solid var(--oro);padding-left:10px}
  .nota{margin:0 0 10px;color:var(--apagado);font-size:15px;max-width:72ch}
  .par{display:grid;grid-template-columns:1fr 1fr;gap:16px}
  .detalle .par{grid-template-columns:repeat(2,minmax(0,360px))}
  figure{margin:0}
  figure img{display:block;width:100%;height:auto;border:1px solid var(--filete);border-radius:10px;background:var(--tarjeta)}
  .detalle figure img{width:auto;max-width:100%;image-rendering:auto}
  figcaption{font-size:13px;color:var(--apagado);padding-top:4px}
  .pendientes{margin-top:28px;background:var(--tarjeta);border:1px solid var(--filete);border-radius:10px;padding:4px 18px 14px}
  .pendientes ul{margin:0;padding-left:20px;font-size:15px;color:var(--apagado)}
  .pendientes li{margin:6px 0}
  code{font-family:ui-monospace,SFMono-Regular,Menlo,monospace;font-size:0.9em;background:var(--tarjeta);padding:1px 4px;border-radius:4px}
  .cuenta{display:inline-block;background:var(--oro);color:var(--piedra);border-radius:999px;padding:2px 10px;font-size:14px;font-weight:600}
  footer{margin:64px 0 48px;padding-top:16px;border-top:1px solid var(--filete);color:var(--apagado);font-size:14px}
  @media (prefers-color-scheme: dark){
    :root{--lienzo:#1c1c1f;--tarjeta:#242428;--filete:#34343a;--cuerpo:#ececef;--apagado:#9a9aa4}
  }
</style>
</head>
<body>
<div class="ancho">
  <header class="cabeza">
    <h1>La ventana de ${SUYO.nombre}, pantalla por pantalla</h1>
    <p class="entradilla">
      Las <strong>${RETRATADAS.length}</strong> pantallas que el recorrido retrata hoy, en los dos temas y
      a 980&times;680, con el aspecto de ${SUYO.nombre} simulado desde Linux. Esto es <strong>el «hoy»</strong>:
      el punto de partida contra el que se van a comparar las propuestas, tanda por tanda.
      Quedan <span class="cuenta">${PENDIENTES.length}</span> sin retratar, declaradas al final de su tanda
      con lo que falta para sacarlas.
    </p>
    <p class="entradilla">
      Lo que hay que mirar en cada una está en <code>${SUYO.apuntes}</code>, que recoge
      <strong>lo que hay que decidir</strong>; lo que está roto va aparte, a <code>docs/deuda.md</code>.
    </p>
  </header>
${secciones}
  <footer>
    Generado por <code>frontend/herramientas/galeria.mjs</code> desde
    <code>frontend/e2e/catalogo-de-pantallas.ts</code>, que es la misma lista que usa el recorrido.
    ${CATALOGO.length} pantallas declaradas · ${RETRATADAS.length} con captura · ${PENDIENTES.length} pendientes.
  </footer>
</div>
</body>
</html>
`;

writeFileSync(join(salida, "index.html"), pagina);
console.log(`Galería en ${join(salida, "index.html")}`);
if (aMedias.length) console.log(`A medias (dicho en la página): ${aMedias.join(", ")}`);
console.log(`${RETRATADAS.length} pantallas × ${TEMAS.length} temas = ${RETRATADAS.length * TEMAS.length} capturas · ${PENDIENTES.length} pendientes`);
