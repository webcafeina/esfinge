import { expect, test } from "@playwright/test";

import { irAPuertas } from "./escenas-de-puertas";

/**
 * La bienvenida y los asistentes: la puerta de Esfinge, antes de que haya bóveda.
 *
 * Sus datos son los de `escenas-de-puertas.ts`, así que nada de esto crea una cuenta ni
 * toca la bóveda que comparten las demás pruebas.
 */

// Lo simulado pide la respuesta de verdad y la retoca: si la prueba acaba en medio, ese
// resto no es un fallo suyo.
test.afterEach(({ page }) => page.unrouteAll({ behavior: "ignoreErrors" }));

// **Sin estos botones no hay con qué cerrar la ventana**: donde el marco lo dibuja Esfinge,
// el sistema no pone ninguno. Faltaron desde la 2.70.0 y nadie lo vio, porque quien ya
// tiene bóveda no vuelve a pasar por aquí.
for (const [nombre, sistema] of [
  ["Windows", "windows"],
  ["GNOME", "linux&escritorio=gnome"],
  ["KDE", "linux&escritorio=kde"],
] as const) {
  for (const escena of ["pu-bienvenida", "pu-crear-correo"] as const) {
    test(`la ventana se puede cerrar y mover en ${nombre}, en ${escena}`, async ({ page }) => {
      await page.setViewportSize({ width: 980, height: 680 });
      await irAPuertas(page, escena, `sistema=${sistema}`);
      for (const boton of ["Minimizar la ventana", "Maximizar la ventana", "Cerrar la ventana"]) {
        // `trial` comprueba que el clic llegaría: a la vista, en su sitio y sin nada encima.
        await page.getByRole("button", { name: boton }).click({ trial: true });
      }
      // Wails mira **el elemento donde se pulsa**, así que se pregunta por el de arriba del todo.
      const agarre = await page.evaluate(() =>
        getComputedStyle(document.elementFromPoint(innerWidth / 3, 14)!)
          .getPropertyValue("--wails-draggable")
          .trim(),
      );
      expect(agarre, "la ventana se queda clavada en la pantalla").toBe("drag");
    });
  }
}

test("en macOS los botones los pone el sistema, y la ventana se agarra de la portada", async ({ page }) => {
  await irAPuertas(page, "pu-bienvenida", "sistema=darwin");
  await expect(page.getByRole("button", { name: "Cerrar la ventana" })).toBeHidden();
  const agarre = await page.evaluate(() =>
    getComputedStyle(document.elementFromPoint(innerWidth / 3, 14)!).getPropertyValue("--wails-draggable").trim(),
  );
  expect(agarre).toBe("drag");
});

test("las condiciones y la privacidad se leen como el resto del texto", async ({ page }) => {
  await irAPuertas(page, "pu-crear-correo", "sistema=darwin");
  const enlaces = page.locator(".portada .nota a");
  await expect(enlaces).toHaveCount(2);
  const tinta = await page.locator(".portada h1").evaluate((e) => getComputedStyle(e).color);
  for (const enlace of await enlaces.all()) await expect(enlace).toHaveCSS("color", tinta);
});
