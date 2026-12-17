import type { Page } from "@playwright/test";

import { raiz } from "./ayuda-capturas";

/**
 * Las escenas de la Tanda E: proyectos y compartir, **con datos dentro**.
 *
 * Casi nada de esto se ve con la aplicación recién estrenada: hacen falta una cuenta, otra
 * persona al otro lado y algo en el buzón. Se le contesta por Go, como en
 * `escenas-de-ajustes.ts`. Los datos son de ejemplo y sólo viven aquí.
 */
export const ESCENAS_DE_PROYECTOS = [
  "pr-lista",
  "pr-abierto",
  "pr-dar",
  "pr-acabar",
  "pr-entregar",
  "pr-borrar",
  "pr-dentro",
  "co-llevar",
  "co-enviar",
  "co-buzon",
] as const;
export type EscenaDeProyectos = (typeof ESCENAS_DE_PROYECTOS)[number];

const HACE = (dias: number) => new Date(Date.now() - dias * 86_400_000).toISOString();
const HUELLA = "7F3K-9QXM-2B8D-HT4W-5NRC-J6VP-80GE";
const OTRA = "K2WD-84TN-QX7B-3MHF-9CJR-V5PA-1SZ6";

const proyecto = (ref: string, nombre: string, dias: number, mas = {}) => ({
  ref, nombre, creado: HACE(90), usado: dias < 0 ? "" : HACE(dias),
  archivado: false, enEsteEquipo: true, activo: false, ...mas,
});
const compartida = (ref: string, nombre: string, permiso: string, mas = {}) => ({
  dueno: "d1", ref, nombre, permiso, huella: HUELLA, usado: HACE(3), enEsteEquipo: true, retirada: "", ...mas,
});

/** Lo que Go contesta. `abierto` es el nombre del proyecto en el que se está, o vacío. */
export async function conProyectosDeEjemplo(page: Page, abierto = "") {
  const cambia = (metodo: string, como: (o: Record<string, unknown>) => unknown) =>
    page.route(`**/api/${metodo}`, async (r) => {
      const de = await r.fetch();
      await r.fulfill({ json: como((await de.json()) as Record<string, unknown>) });
    });
  const fijo = (metodo: string, json: unknown) =>
    page.route(`**/api/${metodo}`, (r) => r.fulfill({ json }));

  const lista = [
    proyecto("p1", "Panadería Horno Viejo", 0),
    proyecto("p2", "Clínica Dental Sonría", 4),
    proyecto("p3", "Ayuntamiento de Villanueva del Arzobispo", 19),
    proyecto("p4", "Tienda de bicicletas", 60, { enEsteEquipo: false }),
    proyecto("p5", "Campaña de verano", 200, { archivado: true, enEsteEquipo: false }),
  ].map((p) => ({ ...p, activo: p.nombre === abierto }));
  await fijo("Proyectos", lista);
  await fijo("Compartidas", [
    compartida("c1", "Academia de idiomas", "editar"),
    compartida("c2", "Hotel Miramar", "ver"),
    compartida("c3", "Gestoría Campos", "ver", { retirada: HACE(2), enEsteEquipo: false }),
  ]);
  await cambia("EstadoBoveda", (e) => ({
    ...e,
    proyecto: lista.find((p) => p.activo)?.ref ?? "",
    nombreDelProyecto: abierto,
  }));
  await cambia("EstadoDeCuenta", (c) => ({
    ...c,
    modo: "cuenta",
    correo: "nombre@ejemplo.com",
    equipo: "MacBook Air",
    sincro: { estado: "al-dia", ultima: HACE(0) },
  }));
  await cambia("VerPreferencias", (p) => ({
    ...p,
    correoDelServidor: "servidor@ejemplo.com",
    huellaDelServidor: OTRA,
    tema: "sistema",
  }));
  const titular = (id: string, correo: string, permiso: string, enElServidor = true) => ({
    titular: id, correo, permiso, desde: HACE(12), enElServidor,
  });
  await fijo("QuienTiene", [
    titular("t1", "marta@ejemplo.com", "editar"),
    titular("t2", "contabilidad@ejemplo.com", "ver"),
    titular("t3", "servidor@ejemplo.com", "ver"),
  ]);
  await fijo("HuellaDe", { huella: HUELLA });
  await fijo("MiIdentidad", { huella: OTRA });
  await fijo("EnviosPendientes", [
    { id: "e1", entrada: "x", correo: "luis@ejemplo.com", huella: HUELLA, creado: HACE(6) },
  ]);
  const envio = (id: string, titulo: string, mas = {}) => ({
    id, huella: HUELLA, titulo, usuario: "", tipo: "credencial", momento: Date.now(), ...mas,
  });
  await fijo("Buzon", [
    envio("b1", "Panel del hosting"),
    envio("b2", "Academia de idiomas", { acceso: true, permiso: "editar", diceSer: "marta@ejemplo.com", huella: OTRA }),
    envio("b3", "", { error: "Este envío no es para esta bóveda" }),
  ]);
}

/** Algo que compartir y que llevar, y la tarjeta de Touch ID contestada para que no empuje. */
export async function entradasDeEjemplo(page: Page) {
  await page.evaluate(async () => {
    const pide = async (metodo: string, ...args: unknown[]) => {
      const r = await fetch(`/api/${metodo}`, { method: "POST", body: JSON.stringify(args) });
      if (!r.ok) throw new Error(`${metodo}: ${await r.text()}`);
      return r.json().catch(() => null);
    };
    await pide("NoOfrecerElDesbloqueo");
    const hay = ((await pide("BuscarEnBoveda", "")) ?? []) as { titulo: string }[];
    for (const [titulo, usuario, sitio] of [
      ["Brevo", "hola@ejemplo.com", "app.brevo.com"],
      ["Dominio y correo", "administracion@ejemplo.com", "dinahosting.com"],
      ["WordPress", "editor", "ejemplo.com"],
    ]) {
      if (hay.some((e) => e.titulo === titulo)) continue;
      await pide("GuardarEnBoveda", {
        id: "", tipo: "credencial", titulo, usuario, secreto: "una-contraseña-de-ejemplo", sitios: [sitio],
      });
    }
  });
}

/** Pide algo del «•••» de una fila. */
export async function enElMenu(page: Page, nombre: string, orden: string) {
  const fila = page.locator(".contenido .panel:visible .proyectos li").filter({ hasText: nombre }).first();
  await fila.getByRole("button", { name: /^Más acciones/ }).click();
  await fila.getByRole("menuitem", { name: orden, exact: true }).click();
}

const ABIERTO = "Panadería Horno Viejo";

/** Deja esa pantalla delante, **recargando antes**: las maquetas cuelgan nodos que no son de React. */
export async function irAProyectos(page: Page, escena: EscenaDeProyectos, extra = "") {
  await page.unrouteAll({ behavior: "ignoreErrors" });
  const dentroDeUno = escena === "pr-abierto" || escena === "pr-dar" || escena === "pr-dentro";
  await conProyectosDeEjemplo(page, dentroDeUno ? ABIERTO : "");
  await page.goto(raiz(extra));
  const lateral = (n: string) => page.locator(".lateral").getByRole("button", { name: n, exact: true });
  const panel = page.locator(".contenido .panel:visible");
  const boton = (n: string | RegExp) => panel.getByRole("button", { name: n });

  if (escena.startsWith("pr-") && escena !== "pr-dentro") {
    await lateral("Proyectos").click();
    const filas = panel.locator(".proyectos").first().locator("li");
    await filas.nth(3).waitFor({ timeout: 20_000 });
    if (escena === "pr-lista") return;
    if (dentroDeUno) {
      await enElMenu(page, ABIERTO, "Quién tiene acceso…");
      await panel.locator(".personas .ajuste").nth(2).waitFor();
      if (escena === "pr-dar") {
        await boton("Dar acceso a otra persona…").click();
        await page.locator("#acceso-correo").fill("nuria@ejemplo.com");
        await boton("Ver su huella").click();
        await page.locator("#acceso-permiso").waitFor();
      }
      return;
    }
    await enElMenu(page, "Clínica Dental Sonría", "Al acabar…");
    await panel.locator(".al-acabar").waitFor();
    if (escena === "pr-entregar") await boton("Entregársela al cliente…").click();
    if (escena === "pr-borrar") await boton("Borrarla…").click();
    if (escena !== "pr-acabar") await panel.locator(".al-acabar input").waitFor();
    return;
  }

  // Con un proyecto abierto se entra por su fila: «Personal» es salir de él.
  await (dentroDeUno ? page.locator(".lateral .proyecto-abierto") : lateral("Personal")).click();
  await page.locator(".lista-boveda li, .lista-boveda button").first().waitFor({ timeout: 20_000 });
  if (escena === "pr-dentro") return;
  if (escena === "co-buzon") {
    await page.getByRole("button", { name: /^Te han mandado/ }).click();
    await panel.locator(".buzon li").nth(2).waitFor();
    return;
  }
  await page.locator(".lista-boveda").getByText("Brevo").first().click();
  if (escena === "co-llevar") {
    await boton("Llevar a otra bóveda").click();
    await panel.locator(".elegible").filter({ hasText: "Clínica" }).click();
    await boton("Mover a Clínica Dental Sonría").waitFor();
    return;
  }
  await boton("Compartir").click();
  await page.locator("#compartir-correo").fill("nuria@ejemplo.com");
  await boton("Ver su huella").click();
  await boton("Mandar la copia").waitFor();
}
