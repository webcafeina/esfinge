import type { Page } from "@playwright/test";

import { raiz } from "./ayuda-capturas";

/**
 * Las escenas de la Tanda F: la cuenta, las puertas y el historial, **con datos dentro**.
 *
 * Son las pantallas que se ven una vez por instalación, así que con la aplicación en marcha
 * no hay forma de volver a ellas. Se le contesta por Go lo que hace falta, como en
 * `escenas-de-ajustes.ts`: **ninguna crea ni abre una bóveda**. Los datos son de ejemplo.
 */
export const ESCENAS_DE_PUERTAS = [
  "pu-bienvenida",
  "pu-crear-correo",
  "pu-crear-codigo",
  "pu-crear-clave",
  "pu-crear-floja",
  "pu-entrar",
  "pu-codigo",
  "pu-otra",
  "pu-recuperar-clave",
  "pu-recuperar",
  "pu-estrenar",
  "pu-ceremonia",
  "pu-cerrada",
  "pu-olvidada",
  "pu-casilla",
  "pu-huella",
  "pu-esperando",
  "pu-con-cuenta",
  "pu-sugerencia",
  "hi-vacio",
  "hi-lleno",
  "nv-hay",
  "nv-bajando",
  "nv-lista",
] as const;
export type EscenaDePuertas = (typeof ESCENAS_DE_PUERTAS)[number];

const HACE = (minutos: number) => new Date(Date.now() - minutos * 60_000).toISOString();
const CORREO = "nombre@ejemplo.com";
const RECUPERACION = "ESF-7F3K-9QXM-2B8D-HT4W-5NRC-J6VP-0GEK";
const FUERTE = "caballo grapa batería correcto";

const DIA = 60 * 24;
const HISTORIAL = [
  ["cifrar", "Presupuesto 2027.xlsx", 12],
  ["cifrar", "Nóminas de noviembre.pdf", 14],
  ["descifrar", "Contrato firmado — Ayuntamiento de Villanueva del Arzobispo (definitivo).pdf.esf", 60 * 5],
  ["descifrar", "claves-wifi.txt.esf", DIA + 40],
  ["cifrar", "Fotos del local.zip", DIA + 90],
  ["cifrar", "Escritura.pdf", DIA * 9],
  ["descifrar", "Copia de la web.tar.gz.esf", DIA * 31],
].map(([accion, nombre, hace]) => ({
  accion, nombre, destino: `/Users/ejemplo/Documents/${nombre}`, cuando: HACE(hace as number),
}));

/** Deja esa pantalla delante, **recargando antes**. */
export async function irAPuertas(page: Page, escena: EscenaDePuertas, extra = "") {
  await page.unrouteAll({ behavior: "ignoreErrors" });
  const cambia = (metodo: string, mas: Record<string, unknown>) =>
    page.route(`**/api/${metodo}`, async (r) => {
      const de = await r.fetch();
      await r.fulfill({ json: { ...((await de.json()) as object), ...mas } });
    });
  const fijo = (metodo: string, json: unknown) =>
    page.route(`**/api/${metodo}`, (r) => r.fulfill({ json }));
  /** La que no contesta: es como se queda la pantalla mientras espera. */
  const nunca = (metodo: string) => page.route(`**/api/${metodo}`, () => {});

  const es = (...cuales: EscenaDePuertas[]) => cuales.includes(escena);
  const deEstreno = es("pu-bienvenida", "pu-crear-correo", "pu-crear-codigo", "pu-recuperar-clave", "pu-crear-clave", "pu-entrar", "pu-codigo", "pu-otra", "pu-recuperar");
  const conCuenta = es("pu-con-cuenta");
  const cerrada = es("pu-cerrada", "pu-olvidada", "pu-casilla", "pu-huella", "pu-esperando", "pu-con-cuenta");
  const sinBoveda = deEstreno || es("pu-estrenar", "pu-ceremonia");

  await cambia("EstadoDeCuenta", {
    modo: deEstreno ? "" : conCuenta ? "cuenta" : "local",
    correo: conCuenta ? CORREO : "",
    equipo: "MacBook Air",
    codigoPendiente: false,
    sincro: conCuenta ? { estado: "al-dia", ultima: HACE(2) } : { estado: "apagada" },
  });
  await cambia("EstadoBoveda", {
    existe: !sinBoveda,
    abierta: !sinBoveda && !cerrada,
    ruta: "~/Library/Application Support/Esfinge/boveda.esfinge",
    minutosParaBloquear: 15,
    cuantas: 4,
    proyecto: "",
    nombreDelProyecto: "",
  });
  await fijo("EstadoDelDesbloqueo", {
    hay: es("pu-casilla", "pu-huella", "pu-esperando", "pu-sugerencia"),
    nombre: "Touch ID",
    puesto: es("pu-huella", "pu-esperando"),
    sugerir: es("pu-casilla", "pu-sugerencia"),
    trasActualizar: false,
  });
  if (escena === "pu-esperando") await nunca("AbrirBovedaConElSistema");
  else
    await page.route("**/api/AbrirBovedaConElSistema", (r) =>
      r.fulfill({ status: 400, json: { error: "No he podido comprobar quién eres" } }),
    );
  await fijo("CrearBoveda", RECUPERACION);
  // La bóveda abierta también es de mentira: sin esto, Go contesta que está cerrada y la
  // foto sale con un error que no es de la ventana.
  const entrada = (id: string, titulo: string, usuario: string, sitio: string) => ({
    id, tipo: "credencial", titulo, usuario, sitios: [sitio], creada: HACE(9000), cambiada: HACE(9000),
  });
  await fijo("BuscarEnBoveda", [
    entrada("1", "Brevo", CORREO, "brevo.com"),
    entrada("2", "Correos", CORREO, "correos.es"),
    entrada("3", "Hacienda", "12345678Z", "agenciatributaria.gob.es"),
    entrada("4", "Holded", CORREO, "holded.com"),
  ]);
  await fijo("EmpezarRegistro", null);
  await fijo("EmpezarRecuperacion", null);
  await fijo("EntrarEnCuenta", { necesitaCodigo: true, hayOtraBoveda: false, listo: false });
  await fijo("ConfirmarEntrada", { necesitaCodigo: false, hayOtraBoveda: true, listo: false });
  await fijo("VerHistorial", escena === "hi-lleno" ? HISTORIAL : []);
  await fijo("DondeVive", "~/Library/Application Support/Esfinge/historial.json");
  await fijo("NovedadPendiente", {
    hay: escena.startsWith("nv-"),
    version: "2.92.0",
    pagina: "https://github.com/webcafeina/esfinge/releases",
    fichero: "Esfinge.dmg",
    bytes: 12_000_000,
    gestor: "",
    comoSeInstala: "sola",
    pideAutorizacion: false,
    loActualizaSuGestor: false,
  });
  if (escena === "nv-bajando") await nunca("DescargarActualizacion");
  else await fijo("DescargarActualizacion", "/tmp/Esfinge.dmg");

  await page.goto(raiz(extra));
  const boton = (n: string) => page.locator("button:visible").filter({ hasText: n }).first();
  const lateral = (n: string) => page.locator(".lateral").getByRole("button", { name: n, exact: true });

  if (deEstreno) {
    await page.getByRole("heading", { name: "Te damos la bienvenida a Esfinge" }).waitFor({ timeout: 20_000 });
    if (escena === "pu-bienvenida") return;
    if (escena.startsWith("pu-crear")) {
      await boton("Crear una cuenta").click();
      await page.locator("#cuenta-correo").fill(CORREO);
      if (escena === "pu-crear-correo") return;
      await boton("Mandarme el código").click();
      await page.locator("#cuenta-codigo").fill("482913");
      if (escena === "pu-crear-codigo") return;
      await boton("Seguir").click();
      await page.locator("#cuenta-maestra").fill(FUERTE);
      await page.locator("#cuenta-maestra-2").fill(FUERTE);
      await page.locator("button.principal:not([disabled])").first().waitFor();
      return;
    }
    await boton("Ya tengo cuenta").click();
    if (escena.startsWith("pu-recuperar")) {
      await boton("¿Has olvidado la contraseña?").click();
      await page.locator("#recuperar-correo").fill(CORREO);
      await boton("Mandarme el código").click();
      await page.locator("#recuperar-codigo").fill("482913");
      await page.locator("#recuperar-clave").fill(RECUPERACION);
      if (escena === "pu-recuperar-clave") return;
      await boton("Seguir").click();
      await page.locator("#recuperar-nueva").fill(FUERTE);
      await page.locator("#recuperar-nueva-2").fill(FUERTE);
      return;
    }
    await page.locator("#entrar-correo").fill(CORREO);
    await page.locator("#entrar-maestra").fill(FUERTE);
    if (escena === "pu-entrar") return;
    await boton("Entrar").click();
    await page.locator("#entrar-codigo").fill("482913");
    if (escena === "pu-codigo") return;
    await boton("Confirmar").click();
    await page.locator("#cuenta-maestra-local").waitFor();
    return;
  }

  if (escena === "pu-crear-floja") {
    await lateral("Ajustes").click();
    await page.getByRole("tab", { name: "Cuenta", exact: true }).click();
    await boton("Crear una cuenta").click();
    await page.locator("#cuenta-correo").fill(CORREO);
    await boton("Mandarme el código").click();
    await page.locator("#cuenta-codigo").fill("482913");
    await boton("Seguir").click();
    await page.locator("#cuenta-maestra").fill("perro1234567");
    await boton("Seguir").click();
    await page.locator("#cuenta-maestra-nueva").fill(FUERTE);
    return;
  }

  if (escena.startsWith("hi-")) {
    await lateral("Historial").click();
    await page.locator(escena === "hi-vacio" ? ".vacio:visible" : ".historial li").first().waitFor();
    return;
  }
  if (escena.startsWith("nv-")) {
    await page.locator(".novedad").waitFor({ timeout: 20_000 });
    if (escena !== "nv-hay") await boton("Descargar").click();
    if (escena === "nv-lista") await boton("Instalar y reiniciar").waitFor();
    return;
  }

  await lateral("Personal").click();
  if (escena === "pu-estrenar" || escena === "pu-ceremonia") {
    await page.locator("#boveda-maestra").fill(FUERTE);
    await page.locator("#boveda-maestra-2").fill(FUERTE);
    if (escena === "pu-estrenar") return;
    await boton("Seguir").click();
    await page.locator(".clave-recuperacion").waitFor();
    return;
  }
  if (escena === "pu-sugerencia") return void (await page.locator(".sugerencia").waitFor({ timeout: 20_000 }));
  await page.locator("#boveda-llave").waitFor({ timeout: 20_000 });
  if (escena === "pu-olvidada") await boton("¿La has olvidado?").click();
  if (escena === "pu-casilla") await page.locator("#boveda-activar-al-abrir").waitFor();
  if (escena === "pu-huella") await page.locator(".dactilar-boton:not(.esperando)").waitFor();
  if (escena === "pu-esperando") await page.locator(".dactilar-boton.esperando").waitFor();
}
