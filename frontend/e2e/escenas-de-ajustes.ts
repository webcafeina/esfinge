import type { Page } from "@playwright/test";

import { raiz } from "./ayuda-capturas";

/**
 * Las escenas de la Tanda D: Ajustes **con datos dentro**.
 *
 * Con la aplicación recién estrenada, media pantalla no existe —los equipos, los
 * permisos, el registro, las recetas—, así que se le contesta por Go lo que hace falta.
 * Son datos de ejemplo y sólo viven aquí: el resto de la ventana es la de verdad. Las usan
 * la galería y `ajustes.spec.ts`.
 */
export const ESCENAS_DE_AJUSTES: Record<string, string> = {
  "aj-general": "General",
  "aj-cuenta": "Cuenta",
  "aj-boveda": "Bóveda",
  "aj-navegador": "Navegador",
  "aj-agentes": "Agentes",
};

const HACE = (minutos: number) => new Date(Date.now() - minutos * 60_000).toISOString();

export async function conDatosDeEjemplo(page: Page) {
  const cambia = (metodo: string, como: (o: Record<string, unknown>) => unknown) =>
    page.route(`**/api/${metodo}`, async (r) => {
      const de = await r.fetch();
      await r.fulfill({ json: como((await de.json()) as Record<string, unknown>) });
    });
  const fijo = (metodo: string, json: unknown) =>
    page.route(`**/api/${metodo}`, (r) => r.fulfill({ json }));

  await cambia("VerPreferencias", (p) => ({
    ...p,
    puenteDelNavegador: true,
    canalDeAgentes: true,
    descargarIconos: true,
    iconosAvisados: true,
    buscarActualizaciones: true,
    ultimaComprobacion: HACE(90),
    // El tema lo pone el proyecto de Playwright, no las preferencias.
    tema: "sistema",
  }));
  await cambia("EstadoDeCuenta", (c) => ({
    ...c,
    modo: "cuenta",
    correo: "nombre@ejemplo.com",
    equipo: "MacBook Air",
    servidor: "https://esfinge-cuentas.webcafeina.com",
    sincro: { estado: "al-dia", ultima: HACE(2) },
  }));
  await fijo("DispositivosDeCuenta", [
    { id: "1", nombre: "MacBook Air", visto: HACE(2), actual: true },
    { id: "2", nombre: "Mac mini", visto: HACE(60 * 5), actual: false },
    { id: "3", nombre: "Chrome en el Mac mini", visto: HACE(60 * 9), actual: false },
  ]);
  await cambia("EstadoDelNavegador", (n) => ({
    ...n,
    encendido: true,
    escuchando: true,
    donde: "~/Library/Application Support/Esfinge/navegador.sock",
    avisados: ["Google Chrome", "Firefox", "Brave"],
    permitidos: [
      { quien: "Google Chrome", desde: "2026-09-20T10:00:00Z" },
      { quien: "Firefox", desde: "2026-09-22T10:00:00Z" },
    ],
  }));
  await fijo("SitiosExcluidos", ["banco.ejemplo.es", "intranet.ejemplo.com"]);
  const apunte = (id: number, titulo: string, que: string, quien: string, como: string, hace: number) => ({
    id: String(id), titulo, que, quien, como, resultado: "hecho", cuando: HACE(hace),
  });
  await cambia("EstadoDelAgente", (a) => ({
    ...a,
    encendido: true,
    escuchando: true,
    donde: "~/Library/Application Support/Esfinge/agentes.sock",
    permitidos: [
      {
        quien: "Claude Desktop",
        desde: "2026-10-20T10:00:00Z",
        clientes: [
          { quien: "Claude Desktop", ultima: HACE(30) },
          { quien: "Claude Code", ultima: HACE(90) },
        ],
      },
    ],
    dado: [
      apunte(1, "Brevo", "copiar-secreto", "Claude Code", "preguntado", 30),
      apunte(2, "Cloudflare", "codigo", "Claude Desktop", "preguntado", 95),
      apunte(3, "Base de datos", "ejecutar", "Servidor", "directo", 60 * 7),
      apunte(4, "GitHub", "crear", "Claude Code", "directo", 60 * 26),
      apunte(5, "Hacienda", "copiar-secreto", "Claude Desktop", "preguntado", 60 * 30),
    ],
  }));
}

/**
 * Llega a una pestaña de Ajustes **recargando antes**: las maquetas cuelgan nodos que no
 * son de React, y al cambiar de pestaña se quedarían en la siguiente.
 */
export async function irAAjustes(page: Page, pestana: string, extra = "") {
  await page.goto(raiz(extra));
  await page.locator(".lateral").getByRole("button", { name: "Ajustes", exact: true }).click();
  const dentro = page.locator(".contenido");
  await dentro.getByRole("tab", { name: pestana, exact: true }).click();
  // La señal de que ha pintado, que es de cada pestaña y no común.
  const senal: Record<string, string> = {
    General: "Se miró por última vez",
    Cuenta: "Chrome en el Mac mini",
    "Bóveda": "Traer de otro gestor",
    Navegador: "intranet.ejemplo.com",
    Agentes: "Se guarda noventa días.",
  };
  // En el panel que se ve: las demás secciones siguen montadas, y la de la bóveda tiene
  // su propio «Traer de otro gestor» escondido.
  await dentro.locator(".panel:visible").getByText(senal[pestana]).first().waitFor({ timeout: 20_000 });
}
