/**
 * Monta la galería de las candidatas de una tanda, para elegir.
 *
 * Hermana de `galeria.mjs`, que monta el inventario. Ésta enfrenta **el «hoy» con
 * las propuestas**, pantalla por pantalla y en los dos temas, con la pregunta que
 * contesta cada una escrita encima: una galería sin la pregunta delante se mira
 * como un catálogo de gustos.
 *
 * No dispara: eso lo hace `variantes.spec.ts`, sobre la aplicación de verdad.
 *
 * Uso:
 *   VARIANTES=1 CAPTURAS_SISTEMA=darwin pnpm exec playwright test variantes
 *   node --experimental-strip-types herramientas/galeria-variantes.mjs
 */
import { copyFileSync, existsSync, mkdirSync, rmSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

import { VARIANTES as TODAS } from "./variantes-macos/catalogo.mjs";

// **Una ronda por galería.** Enseñar las nueve juntas sería pedirle a alguien que
// decida otra vez lo que ya decidió: la ronda 1 eligió la anatomía y la 2 sólo
// discute cómo se llama una cabecera. La ronda 0 es el «hoy», que sale siempre.
const RONDA = Number(process.env.GALERIA_RONDA ?? 1);
const VARIANTES = TODAS.filter((v) => v.ronda === 0 || v.ronda === RONDA);

const aqui = dirname(fileURLToPath(import.meta.url));
const raiz = join(aqui, "..");
const sistema = process.env.GALERIA_SISTEMA ?? "darwin";
const desde = join(raiz, "capturas", `variantes-${sistema}`);
const salida = join(raiz, "capturas", `galeria-variantes-${sistema}${RONDA === 1 ? "" : `-${RONDA}`}`);
const TEMAS = ["claro", "oscuro"];
const TITULO =
  RONDA === 2
    ? "Tanda A · cómo se llama el primer grupo"
    : RONDA === 3
      ? "Tanda A · qué dice el título de la ventana"
      : "Tanda A · el marco: las candidatas";
const ENTRADILLA =
  RONDA === 2
    ? "La anatomía ya está elegida —la barra lateral con cabeceras de grupo—, así que aquí sólo se " +
      "decide <strong>cómo se llama el primero</strong>. Y de paso va corregido un error de la " +
      "primera maqueta que se vio en su captura: <strong>Historial estaba en el grupo que no era</strong>. " +
      "Esa pantalla registra lo que hacen Cifrar y Descifrar, y la bóveda no escribe en ella nunca, " +
      "así que va con las herramientas. El grupo de arriba se queda con las dos bóvedas: la tuya y " +
      "las de proyecto."
    : RONDA === 3
      ? "La barra lateral dice «Personal» y el título de la ventana sigue diciendo «Bóveda»: la " +
        "izquierda y el centro llaman a la misma pantalla de dos formas. Y hay un hallazgo anterior " +
        "del mismo asunto —<strong>el título dice en qué sección estás, nunca qué estás " +
        "mirando</strong>—, así que las dos cosas se deciden aquí, juntas. Las tres candidatas usan " +
        "<strong>la anatomía que ya está aprobada</strong> para un proyecto abierto: antetítulo " +
        "pequeño encima, nombre en el título. Lo que se elige es hasta dónde llega."
      : "El «hoy» —marcado en oro— contra las propuestas, en tres pantallas y los dos temas. " +
        "<strong>Cada una contesta una pregunta distinta</strong>, no son variaciones del mismo gesto.";
const PANTALLAS = [
  // **La primera ya no es «Cifrar».** Desde el 2026-12-10 la aplicación abre en la
  // bóveda, así que esta captura enseña lo que de verdad se ve al arrancar: con bóveda
  // creada, la pantalla que pide la contraseña maestra.
  ["marco", "Al arrancar", "Lo primero que se ve al abrir Esfinge. Aquí se mira la barra lateral entera."],
  ["lista", "La bóveda", "Con una entrada dentro, que es la pantalla de todos los días."],
  ["ficha", "Una ficha", "Dentro de una credencial: es donde se mira qué dice el título de la ventana."],
];

if (!existsSync(desde)) {
  console.error(`No hay capturas de candidatas en ${desde}.\nSácalas primero: VARIANTES=1 CAPTURAS_SISTEMA=${sistema} pnpm exec playwright test variantes`);
  process.exit(1);
}

// **Las dos listas se comparan entre sí.** Una candidata declarada y sin captura
// sale de la galería sin que nadie la eche en falta; una captura de una candidata
// que nadie declaró se enseñaría sin su pregunta, que es lo único que la hace
// decidible.
const faltan = [];
rmSync(salida, { recursive: true, force: true });
mkdirSync(join(salida, "img"), { recursive: true });
for (const v of VARIANTES) {
  for (const [p] of PANTALLAS) {
    for (const t of TEMAS) {
      const f = `${v.id}-${p}-${t}.png`;
      if (!existsSync(join(desde, f))) {
        faltan.push(f);
        continue;
      }
      copyFileSync(join(desde, f), join(salida, "img", f));
    }
  }
}
if (faltan.length) {
  console.error(`Faltan ${faltan.length} capturas:\n  ${faltan.join("\n  ")}`);
  process.exit(1);
}

const esc = (t) =>
  String(t).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
const marcas = (t) =>
  esc(t).replace(/\*\*([^*]+)\*\*/g, "<strong>$1</strong>").replace(/`([^`]+)`/g, "<code>$1</code>");

const preguntas = VARIANTES.filter((v) => v.id !== "hoy")
  .map(
    (v) =>
      `<tr><th scope="row">${esc(v.titulo)}</th><td>${marcas(v.pregunta)}</td><td>${marcas(v.porque)}` +
      `${v.pega ? `<br><br><em>Lo que tiene de malo:</em> ${marcas(v.pega)}` : ""}</td></tr>`,
  )
  .join("\n      ");

const carril = (pantalla, tema) => `
      <div class="carril" role="group" aria-label="${esc(pantalla)} en tema ${tema}">
        ${VARIANTES.map(
          (v) => `<figure${v.id === "hoy" ? ' class="hoy"' : ""}>
          <figcaption><strong>${esc(v.titulo)}</strong>${v.id === "hoy" ? " · el punto de partida" : ""}</figcaption>
          <img loading="lazy" src="img/${v.id}-${pantalla}-${tema}.png" alt="${esc(v.titulo)} · ${esc(pantalla)} · tema ${tema}">
        </figure>`,
        ).join("\n        ")}
      </div>`;

const secciones = PANTALLAS.map(
  ([id, titulo, entradilla]) => `
    <section>
      <h2>${esc(titulo)}</h2>
      <p class="entradilla">${marcas(entradilla)}</p>
      ${TEMAS.map((t) => `<h3>Tema ${t}</h3>${carril(id, t)}`).join("\n      ")}
    </section>`,
).join("\n");

const pagina = `<!DOCTYPE html>
<html lang="es">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${TITULO}</title>
<meta name="claude:search" content="Galería comparativa del rediseño de la ventana de Esfinge: enfrenta el marco actual con cuatro propuestas de barra lateral y título, en tres pantallas y dos temas, con la pregunta que contesta cada una. Las capturas salen de la aplicación real, no de maquetas.">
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
  .entradilla{font-size:17px;color:var(--apagado);margin:0 0 20px;max-width:70ch}
  h2{font-size:22px;margin:52px 0 4px;padding-top:16px;border-top:1px solid var(--filete)}
  h3{font-size:14px;color:var(--apagado);font-weight:600;margin:22px 0 6px}
  table{border-collapse:collapse;width:100%;margin:8px 0 24px;font-size:15px}
  th,td{text-align:left;vertical-align:top;padding:10px 12px;border-bottom:1px solid var(--filete)}
  th[scope=row]{width:16em;font-weight:600}
  td:last-child{color:var(--apagado)}
  .carril{display:flex;gap:16px;overflow-x:auto;scroll-snap-type:x mandatory;padding-bottom:10px}
  .carril figure{margin:0;flex:0 0 min(620px,86vw);min-width:0;scroll-snap-align:start}
  .carril figure.hoy{outline:2px solid var(--oro);outline-offset:4px;border-radius:12px}
  .carril img{display:block;width:100%;height:auto;border:1px solid var(--filete);border-radius:10px;background:var(--tarjeta)}
  figcaption{font-size:14px;color:var(--apagado);padding:0 0 6px}
  code{font-family:ui-monospace,SFMono-Regular,Menlo,monospace;font-size:0.9em;background:var(--tarjeta);padding:1px 4px;border-radius:4px}
  footer{margin:64px 0 48px;padding-top:16px;border-top:1px solid var(--filete);color:var(--apagado);font-size:14px}
  @media (prefers-color-scheme: dark){
    :root{--lienzo:#1c1c1f;--tarjeta:#242428;--filete:#34343a;--cuerpo:#ececef;--apagado:#9a9aa4}
  }
</style>
</head>
<body>
<div class="ancho">
  <header class="cabeza">
    <h1>${TITULO}</h1>
    <p class="entradilla">${ENTRADILLA}</p>
    <p class="entradilla">
      Las capturas salen de la aplicación de verdad, con su Go detrás: la hoja se inyecta después de
      cargar y el guion corre sobre el DOM ya pintado, así que <strong>nada de esto está todavía en
      <code>sistema-macos.css</code></strong>. El «hoy» va marcado en oro.
    </p>
    <table>
      <thead><tr><th scope="col">Candidata</th><th scope="col">Qué pregunta</th><th scope="col">Por qué, y qué tiene de malo</th></tr></thead>
      <tbody>
      ${preguntas}
      </tbody>
    </table>
  </header>
${secciones}
  <footer>
    Generado por <code>frontend/herramientas/galeria-variantes.mjs</code>. Las candidatas viven en
    <code>frontend/herramientas/variantes-macos/</code>, una por fichero, y el recorrido afirma que
    cada una ha cambiado el DOM: una hoja que no engancha daría una captura idéntica a la de hoy.
  </footer>
</div>
</body>
</html>
`;

writeFileSync(join(salida, "index.html"), pagina);
console.log(`Galería de candidatas en ${join(salida, "index.html")}`);
console.log(`${VARIANTES.length} candidatas × ${PANTALLAS.length} pantallas × ${TEMAS.length} temas`);
