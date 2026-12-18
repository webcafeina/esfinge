import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

import type { Page } from "@playwright/test";

/**
 * La letra con la que se dibuja Windows cuando se simula desde Linux.
 *
 * La hoja de Windows pide «Segoe UI Variable», que aquí no existe, y el navegador
 * caía en DejaVu Sans: **entre un 15 y un 28 % más ancha**, medido contra la
 * aplicación de verdad en un Windows 11 (2026-12-18). Una galería dibujada así
 * miente en lo que más se mira —si un rótulo cabe, dónde parte una línea— y por eso
 * las capturas simuladas de Windows nunca se parecieron del todo a lo que él veía.
 *
 * Selawik es la letra abierta de Microsoft con las medidas de Segoe UI. Sale un 5 %
 * más ancha que la Variable, que es el lado bueno del error: lo que cabe aquí, cabe
 * allí. Se declara con los tres nombres que pide la hoja y **solo en la página de la
 * prueba**: no se instala en la máquina, que es de más proyectos, ni entra en la
 * aplicación, que usa la letra del sistema de cada cual (ADR 0007).
 *
 * **Y el navegador se lanza sin ajuste a la rejilla** (`playwright.config.ts`, sólo
 * con `CAPTURAS_SISTEMA=windows`): con él, esta letra abre huecos dentro de las
 * palabras —«Esf inge», «Herramient as»—. `text-rendering: geometricPrecision` no lo
 * arregla; se probó y la captura salió igual.
 */
const AQUI = join(dirname(fileURLToPath(import.meta.url)), "letras", "selawik");

// **El 500 va con la seminegra.** Segoe UI Variable es una letra variable y dibuja
// el 500 de los rótulos a medio camino; Selawik son tres pesos sueltos, y con el 500
// sin dueño el navegador elige el 400: los rótulos de los campos salían en fina
// cuando en la captura de verdad se leen claramente más gruesos que el cuerpo.
const PESOS: [string, string][] = [
  ["400", "selawk.woff2"],
  ["500 600", "selawksb.woff2"],
  ["700", "selawkb.woff2"],
];
const FAMILIAS = ["Segoe UI Variable Text", "Segoe UI Variable Display", "Segoe UI"];

let hoja = "";
function laHoja(): string {
  if (hoja) return hoja;
  const reglas: string[] = [];
  for (const [peso, fichero] of PESOS) {
    const datos = readFileSync(join(AQUI, fichero)).toString("base64");
    for (const familia of FAMILIAS) {
      reglas.push(
        `@font-face{font-family:"${familia}";font-weight:${peso};font-style:normal;` +
          `src:url(data:font/woff2;base64,${datos}) format("woff2")}`,
      );
    }
  }
  hoja = reglas.join("\n");
  return hoja;
}

/**
 * Deja la letra puesta en cada documento que cargue esta página.
 *
 * Va en un guion de arranque y **espera al documento**: ahí dentro todavía no hay
 * `document.documentElement`, y colgar el estilo en ese momento lanza una excepción
 * que nadie recoge (ya costó una prueba que pasaba en verde sin vigilar nada).
 */
export async function conLaLetraDeWindows(page: Page) {
  await page.addInitScript((css) => {
    const poner = () => {
      const estilo = document.createElement("style");
      estilo.dataset.letra = "selawik";
      estilo.textContent = css;
      document.head.append(estilo);
    };
    if (document.head) poner();
    else document.addEventListener("DOMContentLoaded", poner, { once: true });
  }, laHoja());
}

/**
 * ¿Se está dibujando con ella? Se pregunta antes de retratar o de medir.
 *
 * **No vale `document.fonts.check`**, que contesta que sí también para una familia
 * que nadie ha declarado. Se mira que la cara exista y esté cargada, y antes se le
 * pide que cargue: una cara declarada y sin usar todavía no se ha bajado.
 */
export async function laLetraDeWindowsEstaPuesta(page: Page): Promise<boolean> {
  return page.evaluate(async () => {
    await Promise.all([400, 600].map((peso) => document.fonts.load(`${peso} 14px "Segoe UI Variable Text"`)));
    await document.fonts.ready;
    return [...document.fonts].some((cara) => cara.family.includes("Segoe UI Variable Text") && cara.status === "loaded");
  });
}
