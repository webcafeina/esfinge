import { expect, test, type Page } from "@playwright/test";

import { ESCENAS_DE_AJUSTES, conDatosDeEjemplo, irAAjustes } from "./escenas-de-ajustes";

/**
 * Ajustes, por filas (ADR 0082).
 *
 * Todo lo de aquí **se mide**, y en los cuatro sistemas: lo que se torció en esta pantalla
 * —un botón que se quedaba a la izquierda, la prosa y las filas arrancando en dos sitios—
 * estaba en el DOM y `toContainText` lo daba por bueno.
 *
 * **Y ninguna abre una bóveda.** El Go es uno para toda la tanda y este fichero corre el
 * primero: creándola aquí, las demás se encontrarían la contraseña de otro. El estado se
 * le contesta a la ventana por el puente, que es lo que hace `conDatosDeEjemplo`.
 */
const SISTEMAS = {
  macOS: "sistema=darwin",
  Windows: "sistema=windows",
  GNOME: "sistema=linux&escritorio=gnome",
  KDE: "sistema=linux&escritorio=kde",
};
const PESTANAS = Object.values(ESCENAS_DE_AJUSTES);

test.beforeEach(async ({ page, request }) => {
  const r = await request.post("/api/ElegirModoLocal", { data: [] });
  expect(r.ok(), await r.text()).toBe(true);
  await conDatosDeEjemplo(page);
  await page.route("**/api/EstadoBoveda", async (ruta) => {
    const de = await ruta.fetch();
    await ruta.fulfill({ json: { ...(await de.json()), existe: true, abierta: true, llaves: 2 } });
  });
  await page.route("**/api/EstadoDelDesbloqueo", (ruta) =>
    ruta.fulfill({ json: { hay: true, nombre: "Touch ID", puesto: false, sugerir: false } }),
  );
});

/** Las filas que se ven, con la caja de su rótulo y la de lo que llevan al lado. */
const lasFilas = (page: Page) =>
  page.locator(".panel:visible .ajuste").evaluateAll((es) =>
    es.map((e) => {
      const caja = (x: Element) => {
        const { left, right, top, bottom } = x.getBoundingClientRect();
        return { left, right, top, bottom, centro: (top + bottom) / 2 };
      };
      // El dibujo de delante no es el control: va en el marcado de los cuatro y sólo lo
      // enseña Windows (ADR 0090), así que en los otros tres mide cero.
      const control = [...e.children].find((h) => !h.matches("label, .nota, .aviso, .notas, .icono-de-ajuste"));
      const anterior = e.previousElementSibling;
      return {
        que: e.querySelector("label")!.textContent,
        fila: caja(e),
        rotulo: caja(e.querySelector("label")!),
        control: control ? caja(control) : null,
        pegada: anterior?.matches(".ajuste") ? anterior.getBoundingClientRect().bottom : null,
      };
    }),
  );

for (const [nombre, sistema] of Object.entries(SISTEMAS)) {
  test(`en ${nombre}, cada fila de Ajustes lleva su control al lado y dentro`, async ({ page }) => {
    test.setTimeout(90_000);
    for (const pestana of PESTANAS) {
      // Se llega con la ventana ancha: en la estrecha la barra lateral está plegada.
      await page.setViewportSize({ width: 1180, height: 900 });
      await irAAjustes(page, pestana, sistema);
      for (const ancho of [1180, 760]) {
        await page.setViewportSize({ width: ancho, height: 900 });
        const filas = await lasFilas(page);
        expect(filas.length, `${pestana} no tiene ninguna fila`).toBeGreaterThan(0);
        for (const f of filas) {
          if (!f.control) continue;
          const donde = `«${f.que}», en ${pestana} a ${ancho}`;
          expect(f.control.left, `${donde}: el control pisa su rótulo`).toBeGreaterThanOrEqual(f.rotulo.right);
          expect(f.control.right, `${donde}: el control se sale de la fila`).toBeLessThanOrEqual(f.fila.right + 0.5);
          // En KDE es un formulario: el control va junto a su etiqueta y no al otro canto.
          if (nombre === "KDE") continue;
          expect(f.fila.right - f.control.right, `${donde}: el control no llega a la derecha`).toBeLessThanOrEqual(20);
          expect(Math.abs(f.control.centro - f.fila.centro), `${donde}: el control no va centrado`).toBeLessThanOrEqual(2);
        }
      }
    }
  });

  test(`en ${nombre}, lo que se quita de una lista se quita por la derecha`, async ({ page }) => {
    await irAAjustes(page, "Navegador", sistema);
    const huecos = await page.locator(".panel:visible .lista-papelera li").evaluateAll((es) =>
      es.map((e) => ({
        que: e.querySelector(".nombre")!.textContent,
        hueco: e.getBoundingClientRect().right - e.querySelector("button")!.getBoundingClientRect().right,
      })),
    );
    // Dos navegadores, que llevan su fecha en medio, y dos sitios, que no llevan nada.
    expect(huecos.length).toBe(4);
    for (const h of huecos) {
      expect(h.hueco, `«${h.que}»: su botón se queda a la izquierda`).toBeLessThanOrEqual(20);
    }
  });
}

/** La prosa, las filas y los títulos de fuera arrancan en la misma vertical. */
test("en macOS, todo el texto de Ajustes arranca en el mismo sitio", async ({ page }) => {
  for (const pestana of PESTANAS) {
    await irAAjustes(page, pestana, SISTEMAS.macOS);
    const arranques = await page
      .locator(".panel:visible .bloque")
      .locator("> .nota, > .ajuste > label, > .ajuste > .nota, > .bloque-cabecera > div:first-child > h3")
      .evaluateAll((es) =>
        es.map((e) => ({ que: e.textContent!.slice(0, 30), x: Math.round(e.getBoundingClientRect().left) })),
      );
    expect(arranques.length).toBeGreaterThan(1);
    for (const a of arranques) {
      expect(a.x, `${pestana}: «${a.que}» no arranca donde «${arranques[0].que}»`).toBe(arranques[0].x);
    }
  }
});

for (const nombre of ["macOS", "GNOME"] as const) {
  test(`en ${nombre}, las filas seguidas se tocan en todas las pestañas`, async ({ page }) => {
    let seguidas = 0;
    for (const pestana of PESTANAS) {
      await irAAjustes(page, pestana, SISTEMAS[nombre]);
      for (const f of await lasFilas(page)) {
        if (f.pegada === null) continue;
        seguidas++;
        expect(Math.abs(f.fila.top - f.pegada), `${pestana}: hay hueco encima de «${f.que}»`).toBeLessThan(1);
      }
    }
    expect(seguidas).toBeGreaterThan(8);
  });
}

/**
 * **La bóveda son tres tarjetas**: lo que se ajusta, lo que se hace una vez y lo que lo
 * borra todo. Y lo que Touch ID protege y lo que no va **dentro de su fila** (ADR 0044).
 */
test("la pestaña de la bóveda son tres tarjetas, y borrar es la suya", async ({ page }) => {
  await irAAjustes(page, "Bóveda");
  const tarjetas = page.locator(".panel:visible .bloque");
  await expect(tarjetas).toHaveCount(3);
  await expect(tarjetas.nth(0)).toContainText("Contraseña maestra");
  await expect(tarjetas.nth(1).getByRole("heading")).toHaveText("Traer y exportar");
  await expect(tarjetas.nth(1).locator(".ajuste")).toHaveCount(3);
  await expect(tarjetas.nth(2).locator(".ajuste > label")).toHaveText("Borrar la bóveda");
  await expect(tarjetas.nth(2).locator(".ajuste")).toHaveCount(1);

  const touchId = page.locator(".ajuste", { has: page.locator("#desbloqueo-del-sistema") });
  await expect(touchId.locator(".aviso")).toContainText("no de un programa que corra en él");

  // El nombre de la pestaña no se repite debajo de ella.
  await expect(page.locator(".panel:visible").getByRole("heading", { name: "La bóveda" })).toHaveCount(0);
});

/** Lo que se lee una vez va detrás de su botón; **lo que está pasando, no**. */
test("lo que va mal en un canal se ve sin pulsar nada", async ({ page }) => {
  await page.route("**/api/EstadoDelNavegador", async (ruta) => {
    const de = await (await ruta.fetch()).json();
    await ruta.fulfill({ json: { ...de, encendido: true, escuchando: true, donde: "/tmp/n.sock", avisados: [] } });
  });
  await page.route("**/api/EstadoDelAgente", async (ruta) => {
    const de = await (await ruta.fetch()).json();
    await ruta.fulfill({
      json: { ...de, encendido: true, escuchando: true, donde: "/tmp/a.sock", rutaProblema: "La ruta no es fija." },
    });
  });
  await page.goto("/?sistema=darwin");
  await page.locator(".lateral").getByRole("button", { name: "Ajustes", exact: true }).click();
  const panel = page.locator(".panel:visible");

  await panel.getByRole("tab", { name: "Navegador" }).click();
  await expect(panel.getByText("ningún navegador lo sabe todavía")).toBeVisible();
  await expect(panel.getByText("/tmp/n.sock")).toHaveCount(0);

  await panel.getByRole("tab", { name: "Agentes" }).click();
  await expect(panel.getByText("La ruta no es fija.")).toBeVisible();
  await expect(panel.locator(".conectar")).toHaveCount(0);
});
