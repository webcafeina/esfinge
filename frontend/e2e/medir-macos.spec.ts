import { expect, test, type Page } from "@playwright/test";

import { MAESTRA, abrirLaBoveda, pasarLaBienvenida } from "./ayuda-capturas";

/**
 * Qué se ve en la ventana de macOS con medidas que no son del kit.
 *
 * **No es una guarda, es un instrumento**: recorre las pantallas, mide cada pieza
 * visible y escribe un informe. Existe porque «macOS hereda 99 clases de la base» es
 * un recuento de ficheros y no dice **qué se ve mal**; lo que hace falta para trabajar
 * es la lista de piezas concretas que miden lo de macOS 26.
 *
 * Corre sólo con `MEDIR=1`, así que no entra en `make e2e`.
 */
const MEDIR = process.env.MEDIR === "1";

/** La tabla de la ADR 0068, que es contra lo que se compara. */
const KIT = {
  control: 24,
  radio: 6,
  radioGrande: 10,
  fila: 36,
  barra: 52,
  ajuste: 42,
  texto: 13,
  textoChico: 11,
};

type Pieza = {
  pantalla: string;
  que: string;
  clase: string;
  alto: number;
  radio: string;
  letra: string;
};

test.describe.configure({ timeout: 120_000 });

test.skip(!MEDIR, "instrumento de medida; se pide con MEDIR=1");

test("mide la ventana de macOS contra la tabla del kit", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.setViewportSize({ width: 980, height: 680 });
  await page.goto("/?sistema=darwin");
  await expect(page.locator("html")).toHaveAttribute("data-sistema", "darwin");
  await pasarLaBienvenida(page);

  const medir = async (pantalla: string): Promise<Pieza[]> =>
    page.evaluate((p) => {
      const visible = (e: Element) => {
        const r = e.getBoundingClientRect();
        return r.width > 0 && r.height > 0;
      };
      const piezas: Pieza[] = [];
      // **Y las superficies, no sólo los controles.** La primera versión de esto medía
      // `button, input, select, textarea` y contestó que la ventana ya está en la tabla
      // —cierto, y respondía a otra pregunta—: lo que la auditoría dice que se hereda es
      // la bóveda entera, que son tarjetas, grupos, filas y fichas. Un recuento de
      // controles no las toca.
      const SUPERFICIES = [
        ".grupo", ".tarjeta", ".panel", ".ficha", ".dato", ".fila", ".lista-boveda li",
        ".resultado", ".aviso", ".nota", ".error", ".exito", ".vacio", ".monograma",
        ".clase", ".boveda-barra", ".segmentado", ".bloque", ".medidor", ".codigo-wifi",
      ];
      for (const e of Array.from(document.querySelectorAll(SUPERFICIES.join(",")))) {
        if (!visible(e)) continue;
        const s = getComputedStyle(e);
        if (s.backgroundColor === "rgba(0, 0, 0, 0)" && s.borderStyle === "none") continue;
        piezas.push({
          pantalla: p,
          que: "sup " + (e.className || "").toString().split(" ")[0],
          clase: `pad ${s.padding} · borde ${s.borderWidth}`,
          alto: Math.round(e.getBoundingClientRect().height * 10) / 10,
          radio: s.borderRadius,
          letra: s.fontSize,
        });
      }
      for (const e of Array.from(document.querySelectorAll("button, input, select, textarea"))) {
        if (!visible(e)) continue;
        const s = getComputedStyle(e);
        piezas.push({
          pantalla: p,
          que: e.tagName.toLowerCase() + (e.getAttribute("type") ? `[${e.getAttribute("type")}]` : ""),
          clase: (e.className || "").toString().slice(0, 40),
          alto: Math.round(e.getBoundingClientRect().height * 10) / 10,
          radio: s.borderRadius,
          letra: s.fontSize,
        });
      }
      return piezas;
    }, pantalla) as Promise<Pieza[]>;

  const todas: Pieza[] = [];
  const ir = async (nombre: string, rotulo: string) => {
    await page.locator(".lateral").getByRole("button", { name: rotulo, exact: true }).click();
    await page.waitForTimeout(150);
    todas.push(...(await medir(nombre)));
  };

  todas.push(...(await medir("al arrancar")));
  await abrirLaBoveda(page);
  todas.push(...(await medir("la bóveda")));

  // **Una ficha de verdad**, que es donde viven `.ficha`, `.dato` y `.secreto`: la
  // lista vacía no las enseña, así que medir sólo la lista daría por buena una
  // pantalla que no se ha mirado.
  const dentro = page.locator(".contenido");
  await dentro.getByRole("button", { name: "Nueva" }).click();
  await dentro.getByLabel("Título").fill("Brevo");
  await dentro.getByLabel("Usuario").fill("alvaro@webcafeina.com");
  await dentro.getByLabel("Contraseña", { exact: true }).fill("una contraseña larga");
  await dentro.getByRole("button", { name: "Guardar" }).click();
  await dentro.getByText("Brevo").first().click();
  await expect(dentro.getByRole("button", { name: "Editar" })).toBeVisible();
  todas.push(...(await medir("una ficha")));
  for (const [n, r] of [
    ["cifrar", "Cifrar o descifrar"],
    ["generar", "Generar"],
    ["historial", "Historial"],
    ["proyectos", "Proyectos"],
    ["ajustes", "Ajustes"],
  ] as const) {
    await ir(n, r);
    // Descifrar ya no es una fila (ADR 0081): es la otra mitad de la sección, y
    // se llega por su conmutador.
    if (n === "cifrar") {
      await page.locator(".contenido .panel:visible").getByRole("tab", { name: "Descifrar", exact: true }).click();
      await page.waitForTimeout(150);
      todas.push(...(await medir("descifrar")));
    }
  }

  // El informe: sólo lo que se sale de la tabla.
  const fuera = todas.filter((p) => {
    if (p.que.startsWith("sup ")) {
      const r = parseFloat(p.radio);
      return r > 0 && Math.abs(r - KIT.radio) > 0.5 && Math.abs(r - KIT.radioGrande) > 0.5 && Math.abs(r - 4) > 0.5 && r < 40;
    }
    const radio = parseFloat(p.radio);
    const alto = p.alto;
    const altoRaro = alto > 10 && alto < 60 && Math.abs(alto - KIT.control) > 1 && Math.abs(alto - KIT.fila) > 1 && Math.abs(alto - KIT.ajuste) > 1;
    const radioRaro = radio > 0 && Math.abs(radio - KIT.radio) > 0.5 && Math.abs(radio - KIT.radioGrande) > 0.5 && Math.abs(radio - 4) > 0.5 && radio < 40;
    const letraRara = ![KIT.texto, KIT.textoChico, 12].includes(parseFloat(p.letra));
    return altoRaro || radioRaro || letraRara;
  });

  const porPantalla = new Map<string, Pieza[]>();
  for (const p of fuera) porPantalla.set(p.pantalla, [...(porPantalla.get(p.pantalla) ?? []), p]);

  const lineas = [`${fuera.length} piezas fuera de la tabla, de ${todas.length} medidas`, ""];
  for (const [pantalla, piezas] of porPantalla) {
    lineas.push(`## ${pantalla}`);
    const vistas = new Set<string>();
    for (const p of piezas) {
      const clave = `${p.que}|${p.clase}|${p.alto}|${p.radio}|${p.letra}`;
      if (vistas.has(clave)) continue;
      vistas.add(clave);
      lineas.push(`  ${p.que.padEnd(18)} alto ${String(p.alto).padStart(5)}  radio ${p.radio.padEnd(8)} letra ${p.letra.padEnd(6)} ${p.clase}`);
    }
    lineas.push("");
  }
  console.log(lineas.join("\n"));
});

/**
 * Qué se dibuja **exactamente igual** en macOS que en la base.
 *
 * Es la pregunta que la otra medición no contesta. Comparar contra la tabla del kit
 * dice que los números cuadran —y cuadran—, pero no si una pieza mide eso **porque
 * macOS lo haya decidido** o porque nadie la ha mirado y la base acertaba. Lo segundo
 * es lo que la auditoría llamó «la herencia», y la única forma de verlo es poner las
 * dos ventanas una al lado de otra y comparar pieza a pieza.
 *
 * Una coincidencia no es un fallo: hay cosas que deben medir lo mismo en los cuatro
 * sistemas. Lo que da es **la lista de lo que hay que mirar**, que es lo que no
 * existía.
 */
test("qué se dibuja igual que en la base", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.setViewportSize({ width: 980, height: 680 });

  const huellas = async (sistema: string) => {
    await page.goto(`/?sistema=${sistema}`);
    await pasarLaBienvenida(page);
    await abrirLaBoveda(page).catch(() => {});
    const porPantalla: Record<string, Record<string, string>> = {};
    for (const rotulo of ["Personal", "Cifrar o descifrar", "Generar", "Ajustes"]) {
      await page.locator(".lateral").getByRole("button", { name: rotulo, exact: true }).click();
      await page.waitForTimeout(200);
      porPantalla[rotulo] = await page.evaluate(() => {
        const out: Record<string, string> = {};
        const cuenta: Record<string, number> = {};
        for (const e of Array.from(document.querySelectorAll(".contenido *, .lateral *, .herramientas *"))) {
          const r = e.getBoundingClientRect();
          if (r.width === 0 || r.height === 0) continue;
          const s = getComputedStyle(e);
          const clase = (e.className || "").toString().split(" ")[0] || e.tagName.toLowerCase();
          const n = (cuenta[clase] = (cuenta[clase] ?? 0) + 1);
          out[`${clase}#${n}`] = [
            Math.round(r.height), s.borderRadius, s.padding, s.borderWidth,
            s.fontSize, s.fontWeight, s.backgroundColor, s.color, s.boxShadow,
          ].join("|");
        }
        return out;
      });
    }
    return porPantalla;
  };

  const base = await huellas("base");
  const mac = await huellas("darwin");

  // **Propiedad a propiedad, no pieza a pieza.** Comparando la huella entera basta con
  // que cambie la letra para dar una pieza por decidida, y entonces sale «1 de 456»,
  // que es demasiado bueno para ser verdad: una pieza puede llevar la letra de macOS y
  // el relleno de macOS 26. Lo que dice algo es **qué propiedad se hereda**.
  const PROPS = ["alto", "radio", "relleno", "borde", "letra", "peso", "fondo", "tinta", "sombra"];
  const igual: number[] = PROPS.map(() => 0);
  const miradas: number[] = PROPS.map(() => 0);
  const culpables: Record<string, Set<string>> = {};
  for (const pantalla of Object.keys(base)) {
    for (const [k, v] of Object.entries(base[pantalla])) {
      const m = mac[pantalla]?.[k];
      if (m === undefined) continue;
      const a = v.split("|");
      const b = m.split("|");
      for (let i = 0; i < PROPS.length; i++) {
        // **Sólo cuenta donde la base dice algo.** Casi todo son `div` y `span` sin
        // radio, sin relleno y sin borde: ésos coinciden por no tener nada, y contarlos
        // dio un 98 % de «borde heredado» que no significaba nada. Es la familia de
        // medir con el montaje sin comprobar: el número sale, y es de otra cosa.
        const vacio = ["0px", "0px 0px 0px 0px", "none", "rgba(0, 0, 0, 0)", "normal", "400"];
        if (vacio.includes(a[i])) continue;
        miradas[i]++;
        if (a[i] === b[i]) {
          igual[i]++;
          (culpables[PROPS[i]] ??= new Set()).add(k.split("#")[0]);
        }
      }
    }
  }
  const lineas = PROPS.map(
    (p, i) => `  ${p.padEnd(9)} ${String(igual[i]).padStart(4)}/${miradas[i]}  (${Math.round((100 * igual[i]) / miradas[i])} %)`,
  );
  console.log("\nQué propiedad se hereda de la base, sin que macOS la decida:\n" + lineas.join("\n"));
  for (const p of ["relleno", "radio", "alto"]) {
    const c = [...(culpables[p] ?? [])].slice(0, 28).join(", ");
    console.log(`\n## ${p} heredado en: ${c}`);
  }
});
