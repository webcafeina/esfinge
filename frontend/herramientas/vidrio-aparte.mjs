// La hoja del vidrio de macOS tiene que llegar a lo construido **entera y aparte**.
//
// `-apple-visual-effect` es una propiedad que el minificador no conoce, y WebKit la
// descarta si la lee antes de que Go encienda su preferencia (ADR 0085). Las dos
// cosas fallan igual de calladas: se ve la imitación y nadie sabe por qué. Así que
// esto lee lo que sale de `vite build`: tiene que estar en el JavaScript, con su
// `@supports`, y no puede estar en el CSS.
import { readdirSync, readFileSync } from "node:fs";
import { join } from "node:path";
import { fileURLToPath } from "node:url";

const carpeta = fileURLToPath(new URL("../dist/assets", import.meta.url));
const leer = (fin) =>
  readdirSync(carpeta)
    .filter((f) => f.endsWith(fin))
    .map((f) => readFileSync(join(carpeta, f), "utf8"))
    .join("\n");

const js = leer(".js");
const css = leer(".css");
const fallos = [];
if (!js || !css) fallos.push(`no encuentro lo construido en ${carpeta}: esto va después de «pnpm run build»`);
const PEDIDO = /-apple-visual-effect:\s*-apple-system-glass-material/;
if (!/@supports\s*\(-apple-visual-effect:\s*-apple-system-glass-material\)/.test(js))
  fallos.push("el JavaScript no lleva la hoja del vidrio con su @supports: el minificador se la ha comido");
// Además de en la condición, en las reglas: quitándola de ahí quedaría un `@supports`
// que se cumple y deja las cápsulas sin fondo.
const reglas = js.split("@supports").slice(1).join("").split(PEDIDO).length - 1;
if (reglas < 4) fallos.push(`la propiedad sale ${reglas} veces y tienen que ser al menos 4: la condición y sus tres reglas`);
if (css.includes("-apple-visual-effect"))
  fallos.push("la propiedad ha entrado en el CSS de siempre, donde WebKit la lee demasiado pronto");

if (fallos.length > 0) {
  for (const f of fallos) console.error(`✕ ${f}`);
  process.exit(1);
}
console.log(`✓ La hoja del vidrio va aparte y entera (${reglas} veces la propiedad)`);
