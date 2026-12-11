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
// **Cada ronda en un sitio, no en tres ternarios paralelos.** Hasta la sexta esto
// eran tres cadenas de `?:` —título, entradilla y pantallas— que había que ampliar a
// la vez: la forma exacta en la que una regla escrita en tres listas se desalinea, que
// en este proyecto ya ha costado nueve veces. Lo que no declare una ronda cae en
// `RESERVA`, que es la ronda 1.
const RESERVA = {
  titulo: "Tanda A · el marco: las candidatas",
  entradilla:
    "El «hoy» —marcado en oro— contra las propuestas, en tres pantallas y los dos temas. " +
    "<strong>Cada una contesta una pregunta distinta</strong>, no son variaciones del mismo gesto.",
  pantallas: [
    // **La primera ya no es «Cifrar».** Desde el 2026-12-10 la aplicación abre en la
    // bóveda, así que esta captura enseña lo que de verdad se ve al arrancar: con
    // bóveda creada, la pantalla que pide la contraseña maestra.
    ["marco", "Al arrancar", "Lo primero que se ve al abrir Esfinge. Aquí se mira la barra lateral entera."],
    ["lista", "La bóveda", "Con una entrada dentro, que es la pantalla de todos los días."],
    ["ficha", "Una ficha", "Dentro de una credencial: es donde se mira qué dice el título de la ventana."],
    // **El editor sólo se enseña en la tanda de la bóveda.** En las del marco no
    // aportaba nada —ninguna candidata lo tocaba— y una columna que repite la de al
    // lado se deja de mirar.
  ],
};

const RONDAS = {
  2: {
    titulo: "Tanda A · cómo se llama el primer grupo",
    entradilla:
      "La anatomía ya está elegida —la barra lateral con cabeceras de grupo—, así que aquí sólo se " +
      "decide <strong>cómo se llama el primero</strong>. Y de paso va corregido un error de la " +
      "primera maqueta que se vio en su captura: <strong>Historial estaba en el grupo que no era</strong>. " +
      "Esa pantalla registra lo que hacen Cifrar y Descifrar, y la bóveda no escribe en ella nunca, " +
      "así que va con las herramientas. El grupo de arriba se queda con las dos bóvedas: la tuya y " +
      "las de proyecto.",
  },
  3: {
    titulo: "Tanda A · qué dice el título de la ventana",
    entradilla:
      "La barra lateral dice «Personal» y el título de la ventana sigue diciendo «Bóveda»: la " +
      "izquierda y el centro llaman a la misma pantalla de dos formas. Y hay un hallazgo anterior " +
      "del mismo asunto —<strong>el título dice en qué sección estás, nunca qué estás " +
      "mirando</strong>—, así que las dos cosas se deciden aquí, juntas. Las tres candidatas usan " +
      "<strong>la anatomía que ya está aprobada</strong> para un proyecto abierto: antetítulo " +
      "pequeño encima, nombre en el título. Lo que se elige es hasta dónde llega.",
  },
  4: {
    titulo: "Tanda B · dónde vive una entrada",
    entradilla:
      "La bóveda es la pantalla donde se vive, y hoy <strong>ver una entrada y cambiarla son dos " +
      "pantallas con el mismo contenido</strong>: cambiar una letra son cuatro pasos. En la cabecera " +
      "de la ficha, <strong>«Borrar» pesa lo mismo que «Editar»</strong>, los dos con marco y en la " +
      "misma fila. Las tres candidatas contestan a preguntas distintas y <strong>no se excluyen del " +
      "todo</strong>: la de las acciones se puede quedar encima de cualquiera de las otras dos. La " +
      "columna del editor enseña la segunda pantalla de hoy; donde una candidata la quita, sale la " +
      "ficha otra vez, que es la respuesta.",
    pantallas: [
      ["ficha", "Una entrada", "Lo que se ve al abrir una credencial. Es la pantalla de esta ronda."],
      ["editor", "Y al editarla", "La segunda pantalla de una entrada. Donde una candidata la quita, aquí sale la ficha otra vez: eso es que no hay editor."],
    ],
  },
  5: {
    titulo: "Tanda B · buscar, y qué hacer con «Borrar»",
    entradilla:
      "La lista ya se queda al lado al abrir una entrada (<strong>ADR 0078</strong>, escrito y en la " +
      "aplicación), y eso dejó dos cosas abiertas. <strong>Son dos preguntas independientes</strong>: " +
      "las dos primeras candidatas discuten dónde se busca y las dos últimas qué se hace con «Borrar», " +
      "así que se puede elegir una de cada, o ninguna. El «hoy» de esta ronda <strong>ya lleva las dos " +
      "columnas</strong>: lo que se compara es sobre lo que hay ahora.",
    pantallas: [["ficha", "Una entrada abierta", "Las cuatro se ven aquí: es la única pantalla que tocan."]],
  },
  6: {
    titulo: "Tanda B · lo que no es la bóveda, y el código de un solo uso",
    entradilla:
      "<strong>Son dos preguntas independientes</strong> y se puede elegir una de cada, o ninguna. La " +
      "primera sale de medir: con una entrada dentro, la pantalla de la bóveda mide 644 px y el bloque " +
      "de <strong>traer de otro gestor y exportar se lleva 216</strong> —cinco filas y media de " +
      "lista— siempre desplegado, en la pantalla donde se vive. Al lado, «Seguridad» hace lo mismo en " +
      "24, porque es una fila que abre lo suyo. La segunda es la asimetría de la ficha: la contraseña " +
      "va tapada y <strong>el código de un solo uso sale a la vista</strong>, con el tiempo dicho tres " +
      "veces.",
    pantallas: [
      ["lista", "La bóveda", "Donde se ven las tres primeras: lo que hay debajo del recuento de entradas."],
      ["ficha", "Una entrada", "Donde se ven las dos últimas: el bloque del código, con su semilla sembrada."],
    ],
  },
  7: {
    titulo: "Tanda B · la pintura del formulario de una entrada",
    entradilla:
      "Es lo único de la bóveda que sigue con la anatomía de la base, y se ve con el <strong>dato " +
      "personal y sus catorce campos</strong> (ADR 0047): rótulo encima y campo debajo catorce " +
      "veces, con <strong>el mismo hueco entre un control y el rótulo siguiente que entre un rótulo " +
      "y su control</strong>, nada que separe un dato del otro, todos los campos midiendo 690 px " +
      "—también «Piso», «Puerta» y el código postal— y <strong>la dirección leyéndose como ocho " +
      "cosas sueltas</strong> cuando es un dato en nueve trozos. El kit de macOS 27 contesta otra " +
      "cosa: rótulo a la izquierda, control a la derecha, fila de 42. " +
      "<strong>Estas cinco no son excluyentes</strong>, al revés que las de las rondas anteriores: " +
      "se pueden tomar dos, o las cuatro, y por eso la quinta es la combinación.",
    pantallas: [
      ["formulario", "El dato personal", "Los catorce campos, rellenos. Es la pantalla de esta ronda y donde se ve todo."],
      ["editor", "Y una credencial", "Cinco campos: donde el problema casi no existe. Sirve para ver que la solución no estorba en el caso fácil."],
    ],
  },
};

const TITULO = RONDAS[RONDA]?.titulo ?? RESERVA.titulo;
const ENTRADILLA = RONDAS[RONDA]?.entradilla ?? RESERVA.entradilla;
// **Una ronda sin declarar no se cae a las pantallas de la Tanda A en silencio.**
// Pasó con la 7: la galería se montó con marco, lista y ficha —las tres donde esa
// ronda no cambia nada— y salió en verde diciendo «6 candidatas × 3 pantallas»,
// enseñando justo lo que no era. Un recuento que cuadra no dice que sean las buenas.
if (!RONDAS[RONDA]?.pantallas) {
  console.error(
    `La ronda ${RONDA} no declara sus pantallas en RONDAS.\n` +
      "Decláralas: con la reserva se montaría la galería con las de la Tanda A y las capturas " +
      "serían de pantallas que esta ronda no toca.",
  );
  process.exit(1);
}
const PANTALLAS = RONDAS[RONDA].pantallas;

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

// **En parejas, no en un carril.** La primera versión de esto ponía las cuatro
// candidatas en una tira que se desplaza, así que para comparar dos había que
// moverse y ninguna se veía al lado de otra: el cliente lo dijo con esas palabras
// —«no distingo muy bien las diferentes opciones»—. Ahora cada candidata se enfrenta
// **a la de hoy**, que es la comparación que se quiere hacer, y las dos caben juntas.
//
// Y **recortadas**: la ventana mide 680 de alto y en casi todas las pantallas la
// mitad de abajo está vacía, así que enseñarla entera gasta la mitad del sitio en
// nada. Se recorta por CSS —el PNG sigue completo y se abre pulsando—, que es lo
// único que se puede hacer aquí sin meter una dependencia para tocar imágenes.
const ALTO = { marco: 300, lista: 540, ficha: 400, editor: 540 };

const pareja = (v, pantalla, tema) => {
  const foto = (id, titulo) => `<figure>
          <figcaption>${esc(titulo)}</figcaption>
          <a class="recorte" style="--alto:${ALTO[pantalla] ?? 460}px" href="img/${id}-${pantalla}-${tema}.png" target="_blank" rel="noopener">
            <img loading="lazy" src="img/${id}-${pantalla}-${tema}.png" alt="${esc(titulo)} · ${esc(pantalla)} · tema ${tema}">
          </a>
        </figure>`;
  return `<div class="pareja">
        <h4>${esc(v.titulo)}</h4>
        ${v.mirar?.[pantalla] ? `<p class="mirar">${marcas(v.mirar[pantalla])}</p>` : ""}
        <div class="dos">
          ${foto("hoy", "Hoy")}
          ${foto(v.id, v.titulo)}
        </div>
      </div>`;
};

// **Sólo se enfrenta lo que cambia.** Una candidata que no toca una pantalla daba
// una pareja de gemelas, y eso no es neutro: obliga a buscar una diferencia que no
// existe y resta a las parejas que sí la tienen. Lo declara el propio catálogo,
// diciendo qué mirar en cada pantalla; donde no dice nada, no hay nada que mirar.
const carril = (pantalla, tema) =>
  VARIANTES.filter((v) => v.id !== "hoy" && v.mirar?.[pantalla])
    .map((v) => pareja(v, pantalla, tema))
    .join("\n      ");

const secciones = PANTALLAS.map(
  ([id, titulo, entradilla]) => `
    <section>
      <h2>${esc(titulo)}</h2>
      <p class="entradilla">${marcas(entradilla)}</p>
      ${TEMAS.map((t) => `<div class="tema tema-${t}">${carril(id, t)}</div>`).join("\n      ")}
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
  .pareja{margin:0 0 26px}
  .pareja h4{font-size:17px;margin:0 0 4px}
  .mirar{margin:0 0 10px;color:var(--apagado);font-size:15px;max-width:80ch}
  .dos{display:grid;grid-template-columns:1fr 1fr;gap:14px}
  .dos figure{margin:0;min-width:0}
  .dos figcaption{font-size:13px;color:var(--apagado);margin:0 0 5px}
  /* El recorte: la ventana entera se queda detrás y se abre pulsando. */
  .recorte{display:block;height:var(--alto);overflow:hidden;border:1px solid var(--filete);border-radius:10px;background:var(--tarjeta)}
  .recorte img{display:block;width:100%;height:auto}
  .tema-oscuro{display:none}
  body.ver-oscuro .tema-claro{display:none}
  body.ver-oscuro .tema-oscuro{display:block}
  .interruptor{position:sticky;top:0;z-index:2;background:var(--lienzo);border-bottom:1px solid var(--filete);padding:10px 0;margin-bottom:18px}
  .interruptor button{font:inherit;font-size:14px;padding:5px 12px;border:1px solid var(--filete);background:var(--tarjeta);border-radius:7px;cursor:pointer}
  .interruptor button[aria-pressed=true]{background:var(--oro);border-color:var(--oro);color:var(--piedra);font-weight:600}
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
  <div class="interruptor">
    <button type="button" data-tema="claro" aria-pressed="true">Tema claro</button>
    <button type="button" data-tema="oscuro" aria-pressed="false">Tema oscuro</button>
  </div>
${secciones}
  <footer>
    Generado por <code>frontend/herramientas/galeria-variantes.mjs</code>. Las candidatas viven en
    <code>frontend/herramientas/variantes-macos/</code>, una por fichero, y el recorrido afirma que
    cada una ha cambiado el DOM: una hoja que no engancha daría una captura idéntica a la de hoy.
  </footer>
</div>
<script>
  // Los dos temas estaban apilados, así que la página medía el doble y la misma
  // comparación salía dos veces seguidas. Ahora se conmuta, y el tema elegido se
  // queda: volver a la galería tras mirar una captura no devuelve al claro.
  const guardado = localStorage.getItem("tema-galeria");
  if (guardado === "oscuro") document.body.classList.add("ver-oscuro");
  for (const b of document.querySelectorAll(".interruptor button")) {
    b.addEventListener("click", () => {
      const oscuro = b.dataset.tema === "oscuro";
      document.body.classList.toggle("ver-oscuro", oscuro);
      localStorage.setItem("tema-galeria", b.dataset.tema);
      for (const o of document.querySelectorAll(".interruptor button")) {
        o.setAttribute("aria-pressed", String(o === b));
      }
    });
  }
  const puesto = document.body.classList.contains("ver-oscuro") ? "oscuro" : "claro";
  for (const o of document.querySelectorAll(".interruptor button")) {
    o.setAttribute("aria-pressed", String(o.dataset.tema === puesto));
  }
</script>
</body>
</html>
`;

writeFileSync(join(salida, "index.html"), pagina);
console.log(`Galería de candidatas en ${join(salida, "index.html")}`);
console.log(`${VARIANTES.length} candidatas × ${PANTALLAS.length} pantallas × ${TEMAS.length} temas`);
