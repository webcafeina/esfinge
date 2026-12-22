import { readFileSync, writeFileSync, mkdirSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

import { expect, test, type Page } from "@playwright/test";

import { abrirLaBoveda, pasarLaBienvenida } from "./ayuda-capturas";
import { conLaLetraDeWindows, laLetraDeWindowsEstaPuesta } from "./letra-de-windows";

/**
 * Qué se ve en la ventana de Windows con medidas que no son las de WinUI.
 *
 * **No es una guarda, es un instrumento**: recorre las pantallas, mide cada pieza y
 * la compara con el recurso de WinUI que le corresponde. Es la auditoría de la que
 * salen las galerías del rediseño de Windows (ADR 0086), y lo que dice si una tanda
 * ha movido lo que decía mover.
 *
 * **Lo esperado no está escrito aquí**: se lee de las tablas cosechadas del fuente de
 * WinUI y del Community Toolkit (`internal/tema/testdata/winui/*.tsv`). Aquí solo se
 * dice **qué pieza se compara con qué recurso**. Escritos los números a mano serían
 * otra lista que se desalinea sola, y además la que menos se mira.
 *
 * Las pocas medidas que no son un recurso —salen de una plantilla o de una
 * propiedad— van con su número y **con el fichero donde se leyó**.
 *
 * Corre solo con `MEDIR=1`, así que no entra en `make e2e`:
 *
 *   MEDIR=1 pnpm exec playwright test medir-windows --project=claro
 */
const MEDIR = process.env.MEDIR === "1";

const AQUI = dirname(fileURLToPath(import.meta.url));
const TABLAS = join(AQUI, "..", "..", "internal", "tema", "testdata", "winui");

/** Los recursos de medida, por clave. Fuera el contraste alto, que es otro sistema. */
function leerTablas(): Map<string, string> {
  const medidas = new Map<string, string>();
  for (const fichero of ["medidas.tsv", "ajustes.tsv"]) {
    for (const linea of readFileSync(join(TABLAS, fichero), "utf8").split("\n")) {
      if (!linea || linea.startsWith("#")) continue;
      const [, tema, tipo, clave, valor] = linea.split("\t");
      if (tema === "contraste" || ["Alias", "Pincel", "Color"].includes(tipo)) continue;
      medidas.set(clave, valor);
    }
  }
  return medidas;
}

// **El relleno se compara por lados, y el vertical casi nunca.** WinUI da el alto de un
// botón con relleno arriba y abajo; aquí se da con un alto fijo y el texto centrado,
// que mide lo mismo. Comparar los cuatro lados decía que todos los botones estaban
// mal por tener cero arriba, y eso tapaba lo que sí difiere: los lados y el alto.
/**
 * Una tarjeta de ajuste, **sin los renglones de una lista** (ADR 0090): los equipos, el
 * registro y la ficha de «Acerca de» son filas de un `SettingsExpander` —52 de alto y sin
 * radio propio, porque el borde lo comparten—, y medirlas contra `SettingsCardMinHeight`
 * decía que estaban mal por ser lo que tienen que ser.
 */
const AJUSTE = ".contenido .ajuste:not(.elemento)";

type Propiedad =
  | "alto" | "ancho" | "alto mínimo" | "radio" | "relleno" | "relleno izquierdo" | "relleno derecho" | "letra" | "borde";

type Regla = {
  pieza: string;
  /** Dónde está. Se miden todas las visibles que casen. */
  selector: string;
  pseudo?: "::before" | "::after";
  propiedad: Propiedad;
  /** La clave de WinUI… */
  recurso?: string;
  /** …y, si WinUI tiene dos tamaños para la misma pieza, la del otro. */
  oTambien?: string;
  /** …o el número y el fichero donde se leyó, si no es un recurso. */
  literal?: { valor: string; fuente: string };
};

// Lo que hay dentro de la zona de trabajo y es un botón «a secas»: ni pestaña, ni
// fila, ni el ojo de un campo, ni un botón de texto.
const BOTON =
  ".contenido button:not(.discreto):not(.ojo):not([role='tab']):not([role='switch'])" +
  ":not(.lista-boveda button):not(.clases button):not(.segmentado button):not(.mas-acciones)";
// Las pestañas de la página: los segmentados que **no** están dentro de un grupo.
/**
 * **Un aviso es el que va suelto**, y no la descripción de una tarjeta de ajuste dicha
 * en ámbar —la de Touch ID—: ésa es texto a propósito (ADR 0089), porque una barra
 * dentro de una tarjeta sería una caja dentro de otra, y en WinUI la descripción de
 * un `SettingsCard` es texto. Sin distinguirlas, el medidor daba por fuera lo que
 * está decidido así.
 *
 * **Y en la tarjeta que pide algo, la barra es la tarjeta** (`.grupo.peligro`), no la
 * frase de dentro: se mide la caja que lleva el fondo.
 */
const AVISO = ".contenido .aviso:not(.ajuste > .aviso, .peligro > .aviso), .contenido .grupo.peligro, .novedad";
const PESTANA = ".contenido .segmentado:not(.grupo .segmentado) button";
// **La tarjeta de una herramienta es la pantalla entera** (ADR 0089): cada mitad de
// «Cifrar o descifrar», o el panel de «Generar», que no tiene mitades. El grupo de
// campos de dentro se quedó sin aspecto, y medirlo a él diría «radio 0» de algo que
// ya no es la tarjeta. En las demás pantallas la tarjeta sigue siendo el grupo.
const TARJETA =
  ".contenido .grupo:not(.panel.herramienta .grupo), " +
  ".contenido .panel.herramienta > .mitad, " +
  ".contenido .panel.herramienta:not(:has(> .mitad))";
const CAMPO =
  ".contenido input:not([type='checkbox']):not([type='range']):not([type='radio']):not([type='file'])";

const REGLAS: Regla[] = [
  // ── El marco ──
  // Dos altos y los dos son de WinUI: 32 la corta y 48 la que lleva algo que se pulsa.
  { pieza: "barra de título", selector: ".barra-titulo", propiedad: "alto", recurso: "TitleBarCompactHeight", oTambien: "TitleBarExpandedHeight" },
  { pieza: "título de la ventana", selector: ".titulo-ventana", propiedad: "letra", recurso: "CaptionTextBlockFontSize" },
  { pieza: "botón de plegar", selector: ".boton-menu", propiedad: "ancho", recurso: "TitleBarPaneToggleButtonWidth" },
  {
    pieza: "panel de navegación",
    selector: ".lateral",
    propiedad: "ancho",
    literal: { valor: "320", fuente: "OpenPaneLength, NavigationView.idl" },
  },
  { pieza: "fila de navegación", selector: ".lateral nav button", propiedad: "alto", recurso: "NavigationViewItemOnLeftMinHeight" },
  { pieza: "fila de navegación", selector: ".lateral nav button", propiedad: "radio", recurso: "ControlCornerRadius" },
  { pieza: "fila de navegación", selector: ".lateral nav button", propiedad: "letra", recurso: "BodyTextBlockFontSize" },
  { pieza: "icono de la fila", selector: ".lateral nav .icono", propiedad: "alto", recurso: "NavigationViewItemOnLeftIconBoxHeight" },
  {
    pieza: "indicador de la fila elegida",
    selector: ".lateral nav button[aria-current='page']",
    pseudo: "::before",
    propiedad: "ancho",
    recurso: "NavigationViewSelectionIndicatorWidth",
  },
  {
    pieza: "indicador de la fila elegida",
    selector: ".lateral nav button[aria-current='page']",
    pseudo: "::before",
    propiedad: "alto",
    recurso: "NavigationViewSelectionIndicatorHeight",
  },
  {
    pieza: "indicador de la fila elegida",
    selector: ".lateral nav button[aria-current='page']",
    pseudo: "::before",
    propiedad: "radio",
    recurso: "NavigationViewSelectionIndicatorRadius",
  },
  {
    pieza: "título de la página",
    selector: ".herramientas h1",
    propiedad: "letra",
    literal: { valor: "28", fuente: "NavigationViewTitleHeaderContentControlTextStyle, NavigationView_themeresources.xaml" },
  },

  // ── Los controles ──
  { pieza: "botón", selector: BOTON, propiedad: "alto", literal: { valor: "32", fuente: "ButtonPadding más una línea de 20 y el borde, Button_themeresources.xaml" } },
  { pieza: "botón", selector: BOTON, propiedad: "relleno izquierdo", recurso: "ButtonPadding" },
  { pieza: "botón", selector: BOTON, propiedad: "radio", recurso: "ControlCornerRadius" },
  { pieza: "botón", selector: BOTON, propiedad: "borde", recurso: "ButtonBorderThemeThickness" },
  { pieza: "botón", selector: BOTON, propiedad: "letra", recurso: "BodyTextBlockFontSize" },
  { pieza: "campo de texto", selector: CAMPO, propiedad: "alto", literal: { valor: "32", fuente: "TextControlThemePadding más una línea de 20 y el borde, Common_themeresources.xaml" } },
  { pieza: "campo de texto", selector: CAMPO, propiedad: "relleno izquierdo", recurso: "TextControlThemePadding" },
  { pieza: "campo de texto", selector: CAMPO, propiedad: "radio", recurso: "ControlCornerRadius" },
  { pieza: "campo de texto", selector: CAMPO, propiedad: "letra", recurso: "BodyTextBlockFontSize" },
  { pieza: "desplegable", selector: ".contenido select", propiedad: "alto", recurso: "ComboBoxMinHeight" },
  { pieza: "desplegable", selector: ".contenido select", propiedad: "relleno izquierdo", recurso: "ComboBoxPadding" },
  { pieza: "casilla", selector: ".contenido input[type='checkbox']:not(.interruptor input)", propiedad: "alto", recurso: "CheckBoxSize" },
  { pieza: "casilla", selector: ".contenido input[type='checkbox']:not(.interruptor input)", propiedad: "radio", recurso: "ControlCornerRadius" },
  {
    pieza: "interruptor",
    selector: ".contenido .interruptor input[type='checkbox']",
    propiedad: "ancho",
    literal: { valor: "40", fuente: "OuterBorder, ToggleSwitch_themeresources.xaml" },
  },
  {
    pieza: "interruptor",
    selector: ".contenido .interruptor input[type='checkbox']",
    propiedad: "alto",
    literal: { valor: "20", fuente: "OuterBorder, ToggleSwitch_themeresources.xaml" },
  },
  {
    pieza: "pomo del interruptor",
    selector: ".contenido .interruptor .pomo",
    propiedad: "alto",
    literal: { valor: "12", fuente: "SwitchKnobOff, ToggleSwitch_themeresources.xaml" },
  },
  { pieza: "deslizador", selector: ".contenido input[type='range']", propiedad: "alto", recurso: "SliderHorizontalHeight" },
  // **Dos controles con el mismo marcado** (ADR 0089): el segmentado que cambia la
  // página es una `SelectorBar`, y el que elige una opción dentro de un formulario
  // —el que vive en un `.grupo`— es el `Segmented` del Community Toolkit, que tiene
  // sus propios recursos. Medidos juntos, el carril salía «fuera» por un píxel de
  // relleno que es exactamente el suyo.
  { pieza: "pestaña", selector: PESTANA, propiedad: "relleno izquierdo", recurso: "SelectorBarItemPadding" },
  { pieza: "pestaña", selector: PESTANA, propiedad: "letra", recurso: "BodyTextBlockFontSize" },
  { pieza: "carril de opciones", selector: ".contenido .grupo .segmentado", propiedad: "borde", recurso: "SegmentedBorderThickness" },
  { pieza: "carril de opciones", selector: ".contenido .grupo .segmentado", propiedad: "radio", recurso: "ControlCornerRadius" },
  { pieza: "opción del carril", selector: ".contenido .grupo .segmentado button", propiedad: "relleno izquierdo", recurso: "ButtonItemPadding" },
  { pieza: "opción del carril", selector: ".contenido .grupo .segmentado button", propiedad: "letra", recurso: "BodyTextBlockFontSize" },
  {
    pieza: "marca de la pestaña elegida",
    selector: ".contenido .segmentado button[aria-selected='true']",
    pseudo: "::after",
    propiedad: "alto",
    recurso: "SelectorBarItemPillHeight",
  },

  // ── Las superficies ──
  { pieza: "tarjeta", selector: TARJETA, propiedad: "radio", recurso: "ControlCornerRadius" },
  { pieza: "tarjeta", selector: TARJETA, propiedad: "borde", recurso: "SettingsCardBorderThickness" },
  { pieza: "tarjeta de ajuste", selector: AJUSTE, propiedad: "alto mínimo", recurso: "SettingsCardMinHeight" },
  // **Sólo el derecho** (ADR 0090): arriba y abajo van 15 porque el borde cuenta en el
  // alto —con 16 la tarjeta de dos líneas mide 70 y deja de ser igual que la de una—, y
  // el izquierdo es 58 en las que llevan su dibujo delante, que son casi todas.
  { pieza: "tarjeta de ajuste", selector: AJUSTE, propiedad: "relleno derecho", recurso: "SettingsCardPadding" },
  { pieza: "tarjeta de ajuste", selector: AJUSTE, propiedad: "radio", recurso: "ControlCornerRadius" },
  { pieza: "descripción del ajuste", selector: ".contenido .ajuste .nota", propiedad: "letra", recurso: "SettingsCardDescriptionFontSize" },
  { pieza: "aviso", selector: AVISO, propiedad: "alto mínimo", recurso: "InfoBarMinHeight" },
  { pieza: "aviso", selector: AVISO, propiedad: "radio", recurso: "ControlCornerRadius" },
  { pieza: "fila de la lista", selector: ".contenido .lista-boveda li", propiedad: "alto", recurso: "ListViewItemMinHeight" },
  { pieza: "fila de la lista", selector: ".contenido .lista-boveda li > button", propiedad: "radio", recurso: "ListViewItemCornerRadius" },
];

/**
 * Un recurso de WinUI, como lo escribiría el CSS.
 *
 * Un `Thickness` va **izquierda, arriba, derecha, abajo** y el CSS va arriba,
 * derecha, abajo, izquierda: es justo lo que se copia mal. Con dos números son
 * horizontal y vertical; con uno, los cuatro.
 */
function enCSS(valor: string, propiedad: Propiedad): string {
  const n = valor.split(",").map((x) => parseFloat(x.trim()));
  if (!propiedad.startsWith("relleno")) return `${n[0]}px`;
  const [izq, arriba, der, abajo] = n.length === 4 ? n : n.length === 2 ? [n[0], n[1], n[0], n[1]] : [n[0], n[0], n[0], n[0]];
  if (propiedad === "relleno izquierdo") return `${izq}px`;
  if (propiedad === "relleno derecho") return `${der}px`;
  return `${arriba}px ${der}px ${abajo}px ${izq}px`;
}

type Medida = { regla: number; mide: string };

async function medir(page: Page): Promise<Medida[]> {
  return page.evaluate((reglas) => {
    const redondo = (x: number) => `${Math.round(x * 10) / 10}px`;
    const salida: { regla: number; mide: string }[] = [];
    reglas.forEach((r, i) => {
      const vistos = new Set<string>();
      for (const e of Array.from(document.querySelectorAll(r.selector))) {
        const caja = e.getBoundingClientRect();
        if (caja.width === 0 || caja.height === 0) continue;
        const s = getComputedStyle(e, r.pseudo ?? null);
        // Un pseudoelemento que no existe contesta con el estilo de nadie: sin
        // `content` no se dibuja, y medirlo sería medir un fantasma.
        if (r.pseudo && (s.content === "none" || s.content === "normal")) {
          vistos.add("no se dibuja");
          continue;
        }
        let mide = "";
        if (r.propiedad === "alto") mide = r.pseudo ? s.height : redondo(caja.height);
        else if (r.propiedad === "ancho") mide = r.pseudo ? s.width : redondo(caja.width);
        else if (r.propiedad === "alto mínimo") mide = redondo(caja.height);
        else if (r.propiedad === "radio") mide = s.borderTopLeftRadius;
        else if (r.propiedad === "relleno") mide = `${s.paddingTop} ${s.paddingRight} ${s.paddingBottom} ${s.paddingLeft}`;
        else if (r.propiedad === "relleno izquierdo") mide = s.paddingLeft;
        else if (r.propiedad === "relleno derecho") mide = s.paddingRight;
        else if (r.propiedad === "letra") mide = s.fontSize;
        else if (r.propiedad === "borde") mide = s.borderTopWidth;
        vistos.add(mide);
      }
      for (const mide of vistos) salida.push({ regla: i, mide });
    });
    return salida;
  }, REGLAS.map(({ selector, pseudo, propiedad }) => ({ selector, pseudo, propiedad })));
}

test.describe.configure({ timeout: 180_000 });

test.skip(!MEDIR, "instrumento de medida; se pide con MEDIR=1");

test("mide la ventana de Windows contra las tablas de WinUI", async ({ page }) => {
  const tablas = leerTablas();
  // Que haya tablas de verdad: con un fichero vacío todo saldría «sin recurso» y el
  // informe parecería decir que la ventana no se parece en nada a Windows.
  expect(tablas.size, "las tablas de WinUI están vacías o han cambiado de forma").toBeGreaterThan(300);
  for (const r of REGLAS) {
    for (const clave of [r.recurso, r.oTambien]) {
      if (clave) expect(tablas.has(clave), `«${clave}» no está en las tablas cosechadas`).toBe(true);
    }
    expect(Boolean(r.recurso) !== Boolean(r.literal), `«${r.pieza}» lleva recurso o literal, uno de los dos`).toBe(true);
  }

  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.setViewportSize({ width: 980, height: 680 });
  await conLaLetraDeWindows(page);
  await page.goto("/?sistema=windows");
  await expect(page.locator("html")).toHaveAttribute("data-sistema", "windows");
  expect(await laLetraDeWindowsEstaPuesta(page), "se está midiendo con la letra de esta máquina, no con la de Windows").toBe(true);
  await pasarLaBienvenida(page);

  // Por cada regla, lo que se ha medido y en qué pantallas.
  const visto = new Map<number, Map<string, string[]>>();
  const apuntar = async (pantalla: string) => {
    for (const m of await medir(page)) {
      const porValor = visto.get(m.regla) ?? new Map<string, string[]>();
      porValor.set(m.mide, [...(porValor.get(m.mide) ?? []), pantalla]);
      visto.set(m.regla, porValor);
    }
  };
  const ir = async (rotulo: string) => {
    await page.locator(".lateral").getByRole("button", { name: rotulo, exact: true }).click();
    await page.waitForTimeout(200);
  };

  await abrirLaBoveda(page);
  await apuntar("la bóveda");

  // Una ficha de verdad, que es donde viven la lista junto a la entrada y los datos.
  const dentro = page.locator(".contenido");
  if (!(await dentro.getByText("Brevo").first().isVisible().catch(() => false))) {
    await dentro.getByRole("button", { name: "Nueva" }).click();
    await dentro.getByLabel("Título").fill("Brevo");
    await dentro.getByLabel("Usuario").fill("alguien@example.com");
    await dentro.getByLabel("Contraseña", { exact: true }).fill("una contraseña larga");
    await apuntar("el editor");
    await dentro.getByRole("button", { name: "Guardar" }).click();
  }
  // La lista con algo dentro: vacía no enseña ni una fila, y en Windows la lista no
  // va junto a la entrada, así que desde la ficha tampoco se ve.
  await expect(dentro.getByText("Brevo").first()).toBeVisible();
  await apuntar("la lista");
  await dentro.getByText("Brevo").first().click();
  await expect(dentro.getByRole("button", { name: "Editar" })).toBeVisible();
  await apuntar("una ficha");

  await ir("Cifrar o descifrar");
  await apuntar("cifrar");
  await page.locator(".contenido .panel:visible").getByRole("tab", { name: "Descifrar", exact: true }).click();
  await page.waitForTimeout(200);
  await apuntar("descifrar");
  for (const [nombre, rotulo] of [["generar", "Generar"], ["historial", "Historial"], ["proyectos", "Proyectos"]] as const) {
    await ir(rotulo);
    await apuntar(nombre);
  }
  await ir("Ajustes");
  const pestanas = page.locator(".contenido .panel:visible .segmentado").first().getByRole("tab");
  await expect(pestanas.first()).toBeVisible();
  const cuantas = await pestanas.count();
  for (let i = 0; i < cuantas; i++) {
    const rotulo = ((await pestanas.nth(i).textContent()) ?? "").trim();
    await pestanas.nth(i).click();
    await page.waitForTimeout(200);
    await apuntar(`ajustes · ${rotulo}`);
  }

  // ── El informe ──
  const filas: { ok: boolean; texto: string }[] = [];
  const sinVer: string[] = [];
  REGLAS.forEach((r, i) => {
    const espera = enCSS(r.recurso ? tablas.get(r.recurso)! : r.literal!.valor, r.propiedad);
    const otra = r.oTambien ? enCSS(tablas.get(r.oTambien)!, r.propiedad) : "";
    const fuente = (r.recurso ?? r.literal!.fuente) + (r.oTambien ? ` o ${r.oTambien}` : "");
    const medidas = visto.get(i);
    if (!medidas) {
      sinVer.push(`${r.pieza} · ${r.propiedad} (${r.selector})`);
      return;
    }
    for (const [mide, pantallas] of medidas) {
      const ok =
        r.propiedad === "alto mínimo" ? parseFloat(mide) >= parseFloat(espera) : mide === espera || (otra !== "" && mide === otra);
      const donde = [...new Set(pantallas)];
      filas.push({
        ok,
        texto: `| ${ok ? "✓" : "✗"} | ${r.pieza} | ${r.propiedad} | ${mide} | ${r.propiedad === "alto mínimo" ? "≥ " : ""}${espera}${otra ? ` o ${otra}` : ""} | ${fuente} | ${donde.slice(0, 4).join(", ")}${donde.length > 4 ? "…" : ""} |`,
      });
    }
  });
  const fuera = filas.filter((f) => !f.ok);
  const informe = [
    `# La ventana de Windows contra WinUI`,
    ``,
    `${fuera.length} medidas fuera de las tablas, de ${filas.length} comparadas, a 980 de ancho.`,
    ``,
    `| | Pieza | Propiedad | Mide | WinUI | De dónde sale | Dónde se ve |`,
    `|---|---|---|---|---|---|---|`,
    ...fuera.map((f) => f.texto),
    ...filas.filter((f) => f.ok).map((f) => f.texto),
    ``,
    // **Lo que no se ha visto se dice**: una regla cuyo selector no casa con nada no
    // sale en la tabla de arriba, y callada parecería que la pieza está bien.
    `## Reglas que no han encontrado su pieza: ${sinVer.length}`,
    ``,
    ...sinVer.map((s) => `- ${s}`),
    ``,
  ].join("\n");

  const destino = join(AQUI, "..", "capturas", "auditoria-windows.md");
  mkdirSync(dirname(destino), { recursive: true });
  writeFileSync(destino, informe);
  console.log(informe);
});
