import { expect, type Page, test } from "@playwright/test";

import { irAPuertas } from "./escenas-de-puertas";

/**
 * La cuenta, las puertas, el historial y la banda de versión (ADR 0084).
 *
 * Con los datos de `escenas-de-puertas.ts`: nada de esto toca la bóveda que comparten las
 * demás pruebas. La cuenta de verdad la recorre `cuentas.spec.ts`.
 */

// Lo simulado pide la respuesta de verdad y la retoca: si la prueba acaba en medio, ese
// resto no es un fallo suyo.
test.afterEach(({ page }) => page.unrouteAll({ behavior: "ignoreErrors" }));

const SISTEMAS = [
  ["macOS", "darwin"],
  ["Windows", "windows"],
  ["GNOME", "linux&escritorio=gnome"],
  ["KDE", "linux&escritorio=kde"],
] as const;

const lateral = (page: Page, n: string) => page.locator(".lateral").getByRole("button", { name: n, exact: true });

// ---------------------------------------------------------------- la bienvenida

for (const [nombre, sistema] of SISTEMAS) {
  test(`la bienvenida cabe entera y compara en línea, en ${nombre}`, async ({ page }) => {
    await page.setViewportSize({ width: 980, height: 680 });
    await irAPuertas(page, "pu-bienvenida", `sistema=${sistema}`);
    // Cada pregunta con sus dos respuestas a la misma altura: es lo que la hace una tabla.
    const filas = page.locator(".comparar tbody tr");
    await expect(filas).toHaveCount(4);
    for (const fila of await filas.all()) {
      const altos = await fila.locator("> *").evaluateAll((c) => c.map((e) => Math.round(e.getBoundingClientRect().top)));
      expect(new Set(altos).size, altos.join(" ")).toBe(1);
    }
    const sobra = await page.locator(".portada").evaluate((p) => p.scrollHeight - p.clientHeight);
    expect(sobra, "hay que desplazarse para ver el final").toBeLessThanOrEqual(0);
  });

  test(`la bienvenida no se corta en una ventana estrecha, en ${nombre}`, async ({ page }) => {
    await page.setViewportSize({ width: 760, height: 560 });
    await irAPuertas(page, "pu-bienvenida", `sistema=${sistema}`);
    for (const boton of ["Usar en este ordenador", "Crear una cuenta", "Ya tengo cuenta"]) {
      const b = page.getByRole("button", { name: boton });
      await b.scrollIntoViewIfNeeded();
      await b.click({ trial: true });
    }
    const ancho = await page.locator(".portada").evaluate((p) => p.scrollWidth - p.clientWidth);
    expect(ancho).toBeLessThanOrEqual(0);
  });

  test(`la puerta de la bóveda va centrada y a su medida, en ${nombre}`, async ({ page }) => {
    await page.setViewportSize({ width: 980, height: 680 });
    await irAPuertas(page, "pu-cerrada", `sistema=${sistema}`);
    const m = await page.evaluate(() => {
      const caja = (q: string) => document.querySelector(q)!.getBoundingClientRect();
      const [puerta, marca, campo, zona] = [".puerta", ".puerta-cabeza svg", ".puerta-campo", ".contenido"].map(caja);
      const centro = (r: DOMRect) => (r.left + r.right) / 2;
      return { ancho: campo.width, marca: marca.height, deLaMarca: centro(marca) - centro(puerta), deLaZona: centro(puerta) - centro(zona) };
    });
    expect(m.ancho, "el campo se ha estirado a lo ancho del panel").toBeLessThanOrEqual(340);
    expect(m.marca).toBeGreaterThan(60);
    expect(Math.abs(m.deLaMarca)).toBeLessThan(1.5);
    expect(Math.abs(m.deLaZona)).toBeLessThan(12);
  });
}

// ---------------------------------------------------------------- la bóveda cerrada

test("al llegar a la bóveda cerrada ya se puede teclear", async ({ page }) => {
  await irAPuertas(page, "pu-cerrada", "sistema=darwin");
  const campo = page.locator("#boveda-llave");
  // Viniendo de otra sección, que es como se llega. La sección no se desmonta al salir,
  // así que no basta con ponerlo al montarse.
  await lateral(page, "Historial").click();
  await expect(campo).toBeHidden();
  await lateral(page, "Personal").click();
  await expect(campo).toBeFocused();
  await page.keyboard.type("una frase");
  await expect(campo).toHaveValue("una frase");
  // Y tiene su ojo, que era el único campo de contraseña sin él.
  await expect(campo).toHaveAttribute("type", "password");
  await page.locator(".puerta .ojo").click();
  await expect(campo).toHaveAttribute("type", "text");
});

test("mientras se espera la huella, el botón de la contraseña no dice que esté abriendo", async ({ page }) => {
  await irAPuertas(page, "pu-esperando", "sistema=darwin");
  await expect(page.locator(".dactilar-boton.esperando")).toBeVisible();
  await expect(page.locator(".puerta-campo .principal")).toHaveText("Abrir");
});

test("tras cancelar la huella, el cursor está en la contraseña", async ({ page }) => {
  await irAPuertas(page, "pu-huella", "sistema=darwin");
  // **Se vuelve a abrir, sin pulsar nada**: la aplicación abre aquí. La escena pulsa
  // «Personal», y si ese clic cae después de cancelarse la huella se lleva el cursor. En
  // la máquina de la publicación caía así, y se llevó por delante la 2.92.0.
  const cancelada = page.waitForResponse("**/api/AbrirBovedaConElSistema");
  await page.reload();
  await cancelada;
  await expect(page.locator("#boveda-llave")).toBeFocused();
});

test("dónde se guarda la bóveda se mira en Ajustes", async ({ page }) => {
  await irAPuertas(page, "pu-cerrada", "sistema=darwin");
  await expect(page.locator(".puerta")).not.toContainText("boveda.esfinge");
  await lateral(page, "Ajustes").click();
  await page.getByRole("tab", { name: "Bóveda", exact: true }).click();
  const fila = page.locator(".ajuste:visible", { hasText: "Dónde se guarda" });
  await expect(fila).toContainText("Esfinge/boveda.esfinge");
  // Es un dato, no un ajuste: salió con un interruptor apagado que no hacía nada (2.92.1).
  await expect(fila.locator("input, button, select")).toHaveCount(0);
});

test("en KDE, dónde se guarda va en el renglón de su rótulo", async ({ page }) => {
  await irAPuertas(page, "pu-cerrada", "sistema=linux&escritorio=kde");
  await lateral(page, "Ajustes").click();
  await page.getByRole("tab", { name: "Bóveda", exact: true }).click();
  const fila = page.locator(".ajuste:visible", { hasText: "Dónde se guarda" });
  // El rótulo cae a la altura de la ruta, ocupe ésta un renglón o dos.
  const { rotulo, ruta } = await fila.evaluate((e) => {
    const caja = (q: string) => e.querySelector(q)!.getBoundingClientRect();
    return { rotulo: (caja("label").top + caja("label").bottom) / 2, ruta: caja(".nota").toJSON() as DOMRect };
  });
  expect(rotulo).toBeGreaterThan(ruta.top);
  expect(rotulo).toBeLessThan(ruta.bottom);
});

// ---------------------------------------------------------------- la cuenta, paso a paso

test("cada paso de la cuenta pide una cosa, y dice cuál es", async ({ page }) => {
  await irAPuertas(page, "pu-crear-codigo", "sistema=darwin");
  const ahora = page.locator('.pasos [aria-current="step"]');
  await expect(ahora).toContainText("Código");
  await expect(page.locator("#cuenta-maestra")).toHaveCount(0);
  // Con Intro, que es como se sigue con las manos en el teclado.
  await page.locator("#cuenta-codigo").press("Enter");
  await expect(ahora).toContainText("Contraseña");
  await expect(page.locator("#cuenta-maestra")).toBeFocused();
  await expect(page.locator("#cuenta-codigo")).toHaveCount(0);
  // Volver es al paso de antes, y lo escrito sigue ahí.
  await page.getByRole("button", { name: "Volver" }).click();
  await expect(page.locator("#cuenta-codigo")).toHaveValue("482913");
});

test("si el código estaba mal, la cuenta vuelve a donde se corrige", async ({ page }) => {
  await irAPuertas(page, "pu-crear-clave", "sistema=darwin");
  await page.route("**/api/TerminarRegistro", (r) =>
    r.fulfill({ status: 400, json: { error: "El código no es correcto o ha caducado. Pide otro." } }),
  );
  await page.getByRole("button", { name: "Crear la cuenta" }).click();
  await expect(page.locator("#cuenta-codigo")).toBeVisible();
  await expect(page.locator(".error")).toContainText("El código no es correcto");
});

test("al recuperar, una clave que no abre lleva a la clave", async ({ page }) => {
  await irAPuertas(page, "pu-recuperar", "sistema=darwin");
  await page.route("**/api/TerminarRecuperacion", (r) =>
    r.fulfill({ status: 400, json: { error: "La clave de recuperación no abre la bóveda de la cuenta" } }),
  );
  await page.getByRole("button", { name: "Recuperar la cuenta" }).click();
  await expect(page.locator("#recuperar-clave")).toBeVisible();
  await expect(page.locator(".error")).toContainText("no abre la bóveda");
});

// ---------------------------------------------------------------- la clave de recuperación

test("la clave de recuperación seleccionada con el ratón sale entera y en una línea", async ({ page }) => {
  await irAPuertas(page, "pu-ceremonia", "sistema=darwin");
  const clave = page.locator(".clave-recuperacion");
  const copiada = await clave.evaluate((e) => {
    const s = getSelection()!;
    s.selectAllChildren(e);
    return s.toString();
  });
  expect(copiada).toMatch(/^ESF(-[0-9A-HJKMNP-TV-Z]{4}){7}$/);
  // Se copia a mano: cuatro grupos por fila, y ninguno partido entre dos.
  const filas = await clave.locator("span:not(.prefijo)").evaluateAll((g) => {
    const n: Record<number, number> = {};
    for (const e of g) n[Math.round(e.getBoundingClientRect().top)] = (n[Math.round(e.getBoundingClientRect().top)] ?? 0) + 1;
    return Object.values(n);
  });
  expect(filas).toEqual([4, 3]);
});

// ---------------------------------------------------------------- el historial

test("el historial va por días, con el nombre en una línea", async ({ page }) => {
  await irAPuertas(page, "hi-lleno", "sistema=darwin");
  const dias = page.locator(".dia h3:visible");
  await expect(dias.nth(0)).toHaveText("Hoy");
  await expect(dias.nth(1)).toHaveText("Ayer");
  await expect(dias.nth(2)).toHaveText(/^\d+ de [a-z]+( de \d{4})?$/);
  await page.setViewportSize({ width: 760, height: 560 });
  const altos = await page.locator(".historial li:visible").evaluateAll((l) => l.map((e) => Math.round(e.getBoundingClientRect().height)));
  expect(Math.max(...altos) - Math.min(...altos), altos.join(" ")).toBeLessThanOrEqual(1);
  const largo = page.locator(".historial .nombre", { hasText: "Contrato firmado" });
  // **Se espera a que desborde, no se mira una vez**: la medida va justo detrás de un
  // cambio de tamaño de la ventana, y `evaluate` es una foto. Cayó una vez en la tanda
  // completa (2026-12-21, tema claro) y pasa siempre suelta; qué había en ese instante
  // no se llegó a ver. Lo que se afirma es lo mismo: que el nombre largo no cabe.
  await expect
    .poll(() => largo.evaluate((e) => e.scrollWidth > e.clientWidth), { message: "el nombre largo cabe: no prueba nada" })
    .toBe(true);
  await expect(largo).toHaveAttribute("title", /definitivo/);
});

test("vaciar el historial pregunta antes, y salir de la sección lo desarma", async ({ page }) => {
  await irAPuertas(page, "hi-lleno", "sistema=darwin");
  let vaciados = 0;
  await page.route("**/api/VaciarHistorial", (r) => {
    vaciados++;
    return r.fulfill({ json: null });
  });
  const vaciar = page.getByRole("button", { name: "Vaciar el historial…" });
  const seguro = page.getByRole("button", { name: "Sí, vaciar el historial" });
  await vaciar.click();
  await expect(seguro).toBeVisible();
  await lateral(page, "Generar").click();
  await lateral(page, "Historial").click();
  await expect(vaciar).toBeVisible();
  expect(vaciados).toBe(0);
  await vaciar.click();
  await seguro.click();
  await expect.poll(() => vaciados).toBe(1);
});

// ---------------------------------------------------------------- la banda

test("la versión ya descargada se puede dejar para luego", async ({ page }) => {
  await irAPuertas(page, "nv-lista", "sistema=darwin");
  const banda = page.locator(".novedad");
  await expect(banda).toContainText("Esfinge 2.92.0 está lista. Se cerrará un momento y volverá a abrirse.");
  await banda.getByRole("button", { name: "Luego" }).click();
  await expect(banda).toHaveCount(0);
});

test("la banda dice qué cambia antes de bajarla", async ({ page }) => {
  await irAPuertas(page, "nv-hay", "sistema=darwin");
  await expect(page.locator(".novedad")).toContainText("Esfinge 2.92.0 ya se puede descargar.");
  await expect(page.getByRole("link", { name: "Qué cambia" })).toHaveAttribute("href", /releases/);
});
