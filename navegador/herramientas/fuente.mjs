/**
 * Comprueba que **el paquete de fuente lleva todo lo que la extensión importa de
 * fuera de `navegador/`**.
 *
 * **Por qué.** Mozilla no revisa los tres ficheros que escupe Vite: pide el código
 * de verdad, lo compila y comprueba que sale **lo mismo byte a byte** (ADR 0033).
 * `herramientas/fuente-de-la-extension.sh` arma ese paquete, y lo que la extensión
 * importa de fuera —hoy dos dibujos de `build/` y el monograma— va en **una lista
 * escrita a mano**. Un `import` nuevo que no se añada ahí no rompe nada aquí: rompe
 * **la compilación de Mozilla**, o sea que se descubre con la etiqueta ya empujada y
 * cuesta la versión de Firefox.
 *
 * **Y hasta hoy esto no lo paraba nada.** La cabecera de aquel guion decía que un
 * import nuevo «lo detecta `comprobar-fuente-de-la-extension.sh`», y ese fichero
 * **no existía**: lo único que lo detectaba era el paso byte a byte de
 * `publicar.yml`, al publicar. Es la familia de «un aviso que no para nada», con el
 * agravante de que el aviso prometía una puerta que no había.
 *
 * **Qué afirma**, en los dos sentidos, porque una regla en dos listas se desalinea
 * sola y aquí ya ha costado ocho veces:
 *
 * 1. Todo lo que se importa de fuera de `navegador/` **está en la lista**.
 * 2. Todo lo que la lista nombra **existe** y **lo importa alguien**. Lo segundo no
 *    es tiquismiquis: `frontend/src/tokens.css` llevaba ahí desde que el panel dejó
 *    de usarlo, así que la lista decía que era necesario y no lo era. Si algún día
 *    hace falta mandar un fichero que nadie importa, esto se pondrá rojo y habrá que
 *    decidirlo a la vista, que es justo lo que se quiere.
 */

import { readFileSync, readdirSync, statSync } from "node:fs";
import { dirname, join, relative, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const AQUI = dirname(fileURLToPath(import.meta.url));
const NAVEGADOR = resolve(AQUI, "..");
const RAIZ = resolve(NAVEGADOR, "..");
const GUION = join(RAIZ, "herramientas", "fuente-de-la-extension.sh");

/** laLista saca del guion las rutas que se le pasan a `git ls-files`. */
function laLista() {
  const guion = readFileSync(GUION, "utf8");
  // Desde `git ls-files` hasta la tubería: es el único sitio donde se nombran.
  const bloque = /git ls-files\b([\s\S]*?)\|/.exec(guion);
  if (!bloque) {
    throw new Error(
      `No encuentro la llamada a 'git ls-files' en ${relative(RAIZ, GUION)}.\n` +
        "Si el guion ha cambiado de forma, esta comprobación hay que rehacerla: " +
        "sin eso daría verde sin mirar nada.",
    );
  }
  const rutas = bloque[1]
    .split(/\s+/)
    .filter((t) => t && t !== "\\" && t !== "--" && !t.startsWith("-"));
  // Un verde con la lista vacía no diría nada: es la trampa de la comprobación
  // que no comprueba.
  if (rutas.length < 2 || !rutas.includes("navegador")) {
    throw new Error(
      `He leído el guion y la lista no tiene sentido: [${rutas.join(", ")}].\n` +
        "Tiene que nombrar 'navegador' y al menos un fichero de fuera.",
    );
  }
  return rutas;
}

/** ficheros recorre una carpeta y devuelve los ficheros que puede importar Vite. */
function ficheros(carpeta) {
  const salida = [];
  for (const entrada of readdirSync(carpeta, { withFileTypes: true })) {
    const ruta = join(carpeta, entrada.name);
    if (entrada.isDirectory()) {
      if (entrada.name === "node_modules" || entrada.name === "dist") continue;
      salida.push(...ficheros(ruta));
    } else if (/\.(ts|tsx|js|mjs|css|html)$/.test(entrada.name)) {
      salida.push(ruta);
    }
  }
  return salida;
}

/** resolver convierte lo que dice un `import` en una ruta del repositorio. */
function resolver(desde, especificador) {
  const sinConsulta = especificador.split("?")[0];
  const crudo = resolve(dirname(desde), sinConsulta);
  // Sin extensión, Vite prueba las suyas; aquí basta con encontrar la que hay.
  const candidatos = [crudo, `${crudo}.ts`, `${crudo}.tsx`, `${crudo}.js`, join(crudo, "index.ts")];
  for (const c of candidatos) {
    try {
      if (statSync(c).isFile()) return c;
    } catch {
      /* no está, se prueba el siguiente */
    }
  }
  return null;
}

const lista = laLista();
const deFuera = lista.filter((r) => r !== "navegador");

const importados = new Map(); // ruta del repositorio → quién la importa
let mirados = 0;
for (const fichero of ficheros(NAVEGADOR)) {
  mirados++;
  const texto = readFileSync(fichero, "utf8");
  // Sólo lo que de verdad es un `import`: una ruta suelta dentro de un comentario
  // o de una cadena no viaja en el paquete, así que exigirla sería ruido.
  const IMPORTS = /\b(?:from|import)\s*\(?\s*["']((?:\.\.\/)+[^"']+)["']/g;
  for (const [, especificador] of texto.matchAll(IMPORTS)) {
    const destino = resolver(fichero, especificador);
    if (!destino) continue;
    const rel = relative(RAIZ, destino);
    if (rel.startsWith("navegador/") || rel.startsWith("..")) continue;
    if (!importados.has(rel)) importados.set(rel, []);
    importados.get(rel).push(relative(RAIZ, fichero));
  }
}

// La misma trampa por el otro lado: si no he mirado ningún fichero, no sé nada.
if (mirados === 0) {
  console.error("✗ No he encontrado ni un fichero que mirar en navegador/.");
  process.exit(1);
}

const problemas = [];

for (const [ruta, quienes] of importados) {
  if (!deFuera.includes(ruta)) {
    problemas.push(
      `  · ${ruta} lo importa ${quienes.join(", ")} y NO está en el guion.\n` +
        "    Añádelo a la lista de herramientas/fuente-de-la-extension.sh, o Mozilla\n" +
        "    rechazará la versión de Firefox: compila el fuente y compara byte a byte.",
    );
  }
}

for (const ruta of deFuera) {
  let existe = false;
  try {
    existe = statSync(join(RAIZ, ruta)).isFile();
  } catch {
    existe = false;
  }
  if (!existe) {
    problemas.push(`  · ${ruta} está en el guion y no existe.`);
  } else if (!importados.has(ruta)) {
    problemas.push(
      `  · ${ruta} está en el guion y no lo importa nadie.\n` +
        "    Quítalo: la lista dice qué hace falta, y un fichero de más dice que hace\n" +
        "    falta algo que no. Si de verdad tiene que viajar sin que nadie lo importe,\n" +
        "    esta comprobación es el sitio donde decirlo.",
    );
  }
}

if (problemas.length > 0) {
  console.error("✗ El paquete de fuente de la extensión no cuadra:\n" + problemas.join("\n"));
  process.exit(1);
}

console.log(
  `✓ El paquete de fuente cuadra: ${deFuera.length} ficheros de fuera, ` +
    `importados desde ${mirados} ficheros de navegador/.`,
);
