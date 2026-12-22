import { expect, test, type APIRequestContext, type Page } from "@playwright/test";
import { enElMenu } from "./escenas-de-proyectos";

/**
 * La cuenta, de la ventana de un equipo a la de otro (ADR 0035).
 *
 * Dos ventanas a la vez —5174 y 5175—, cada una con su Go y su carpeta de
 * configuración recién hecha, y **el servidor de cuentas de verdad** levantado en
 * local (8792): es la tubería entera, de la bienvenida del primer equipo a la
 * lista de la bóveda del segundo. Las capturas de las pantallas nuevas salen con
 * CAPTURAS=1, en los dos temas, para poder mirarlas.
 *
 * Solo en el proyecto «claro»: los dos equipos se estrenan una vez por tanda, y el
 * tema oscuro de estas pantallas se mira en las capturas.
 */

const SERVIDOR = "http://127.0.0.1:8792";
const A = "http://127.0.0.1:5174";
const B = "http://127.0.0.1:5175";
const MAESTRA = "una maestra larga para probar la cuenta en la ventana";

/**
 * Apunta los errores de la página y **las respuestas fallidas con su dirección**:
 * el «Failed to load resource» de la consola no dice cuál ha sido, y aquí hay una
 * que falla a propósito —la contraseña débil—. Se aceptan solo las esperadas.
 */
function vigilarConsola(page: Page): string[] {
  const errores: string[] = [];
  page.on("console", (m) => {
    if (m.type() === "error" && !m.text().startsWith("Failed to load resource")) errores.push(m.text());
  });
  page.on("pageerror", (e) => errores.push(String(e)));
  page.on("response", (r) => {
    if (r.status() >= 400) errores.push(`${r.status()} ${new URL(r.url()).pathname}`);
  });
  return errores;
}

async function codigo(request: APIRequestContext, correo: string): Promise<string> {
  const r = await request.get(`${SERVIDOR}/_pruebas/buzon?correo=${encodeURIComponent(correo)}`);
  const { mensajes } = (await r.json()) as { mensajes: { cuerpo: string }[] };
  const m = /^\s+(\d{6})$/m.exec(mensajes[0]?.cuerpo ?? "");
  if (!m) throw new Error(`No ha llegado ningún código a ${correo}`);
  return m[1];
}

/** Captura en los dos temas, solo si se piden. */
async function retratar(page: Page, nombre: string) {
  if (!process.env.CAPTURAS) return;
  const donde = process.env.CAPTURAS_EN ?? "capturas";
  for (const tema of ["light", "dark"] as const) {
    await page.emulateMedia({ colorScheme: tema });
    // Los botones cambian de color con una transición: sin esperar, la captura
    // salía a mitad y los botones de oscuro parecían blancos con letra blanca.
    await page.waitForTimeout(300);
    await page.screenshot({ path: `${donde}/${nombre}-${tema === "light" ? "claro" : "oscuro"}.png` });
  }
  await page.emulateMedia({ colorScheme: "light" });
}

const accion = (page: Page, nombre: string) =>
  page.getByRole("button", { name: nombre, exact: true }).and(page.locator("button:visible"));

/**
 * Espera a que la línea de sincronización diga «Sincronizada», y **si no llega, dice en
 * qué tramo se quedó**: lo que ve la ventana y lo que cree Go.
 *
 * Hace falta porque sin eso el fallo no deja ir a ninguna parte. Pasó el 2026-10-06: la
 * puerta de la 2.41.0 cayó aquí en GitHub con «Sincronizando…» y los 20 s agotados, y
 * desde el registro **no hay forma de saber si la pasada no terminó o si terminó y la
 * ventana no se enteró**, que son dos fallos distintos y se arreglan en sitios
 * distintos. Aquí pasa siempre, así que la diferencia solo la puede contar la propia
 * prueba cuando falla.
 *
 * **No alarga el plazo a propósito.** Esto no es para que deje de caerse: es para que,
 * cuando se caiga, diga por qué.
 */
async function sincronizada(page: Page, request: APIRequestContext, raiz: string) {
  try {
    await expect(page.locator(".linea-sincro")).toContainText("Sincronizada", { timeout: 20_000 });
  } catch (e) {
    let deGo = "no se ha podido preguntar";
    try {
      const r = await request.post(`${raiz}/api/EstadoDeCuenta`, { data: [] });
      deGo = JSON.stringify(((await r.json()) as { sincro?: unknown }).sincro);
    } catch (otro) {
      deGo = `${deGo}: ${String(otro)}`;
    }
    const enLaVentana = await page.locator(".linea-sincro").textContent().catch(() => "(no está)");
    throw new Error(
      `la sincronización no llegó a «Sincronizada».\n` +
        `  la ventana dice: ${enLaVentana}\n` +
        `  Go dice:         ${deGo}\n` +
        `Si Go dice «al-dia» y la ventana no, lo que falla es el aviso a la ventana, no la ` +
        `sincronización.\n${String(e)}`,
    );
  }
}

test("de la bienvenida de un equipo a la bóveda del otro", async ({ browser, request }) => {
  test.skip(test.info().project.name !== "claro", "Los dos equipos se estrenan una vez por tanda");
  test.setTimeout(180_000);
  const correo = `ventana-${Date.now()}@ejemplo.com`;

  // ---------------------------------------------------------------- equipo A
  const a = await (await browser.newContext({ viewport: { width: 980, height: 680 } })).newPage();
  const erroresA = vigilarConsola(a);
  await a.goto(A);

  // Sin nada en el equipo, la bienvenida: las dos opciones con lo bueno y lo malo.
  await expect(a.getByRole("heading", { name: "Te damos la bienvenida a Esfinge" })).toBeVisible();
  await expect(a.getByRole("heading", { name: "En este ordenador" })).toBeVisible();
  await expect(a.getByRole("heading", { name: "Con cuenta" })).toBeVisible();
  await expect(a.getByText("que no puede leerla")).toBeVisible();
  // Y la ventana no tiene todavía barra lateral: se elige antes de entrar.
  await expect(a.locator(".lateral")).toHaveCount(0);
  await retratar(a, "bienvenida");

  await accion(a, "Crear una cuenta").click();
  await a.locator("#cuenta-correo").fill(correo);
  await retratar(a, "cuenta-correo");
  await accion(a, "Mandarme el código").click();

  await expect(a.locator("#cuenta-codigo")).toBeVisible({ timeout: 20_000 });
  await a.locator("#cuenta-codigo").fill(await codigo(request, correo));
  await retratar(a, "cuenta-codigo");
  await accion(a, "Seguir").click();
  // Con cuenta, una contraseña débil no vale.
  await a.locator("#cuenta-maestra").fill("corta");
  await a.locator("#cuenta-maestra-2").fill("corta");
  // El botón no se deja pulsar: el medidor dice que no llega. Go lo comprueba
  // también (internal/app), por si algo llegara sin pasar por aquí.
  await expect(accion(a, "Crear la cuenta")).toBeDisabled();
  await a.locator("#cuenta-maestra").fill(MAESTRA);
  await a.locator("#cuenta-maestra-2").fill(MAESTRA);
  await retratar(a, "cuenta-maestra");
  await accion(a, "Crear la cuenta").click();

  // La clave de recuperación de la bóveda nueva, una sola vez.
  const clave = a.locator(".clave-recuperacion");
  await expect(clave).toBeVisible({ timeout: 20_000 });
  await a.getByText("La he apuntado en un sitio seguro").click();
  await accion(a, "Abrir mi bóveda").click();

  // Dentro: la bóveda abierta, en la sección de la bóveda, y sincronizada.
  await expect(a.locator("#boveda-buscar")).toBeVisible({ timeout: 20_000 });
  // **El estado lo pone Go y la línea solo lo pinta**, así que se mira primero lo
  // que dice Go: cuando esto falló en la máquina de GitHub —y aquí nunca—, lo
  // único que quedaba era «Sincronizando…», que no dice si la pasada falló, se
  // canceló o sigue en marcha (2.25.4).
  await expect
    .poll(
      async () => {
        const r = await request.post(`${A}/api/EstadoDeCuenta`, { data: [] });
        return ((await r.json()) as { sincro: unknown }).sincro;
      },
      // **Más de lo que tarda la red en rendirse** (el cliente de la cuenta espera
      // como mucho un minuto). Así, si esto vuelve a fallar, el estado que salga
      // dice de qué se trata: «al-dia» tarde es lentitud de la máquina; «sin
      // conexión» o «error» es una petición que se colgó y lo cuenta; y seguir en
      // «sincronizando» es una pasada que se canceló sin decir nada.
      { timeout: 70_000 },
    )
    .toMatchObject({ estado: "al-dia" });
  await sincronizada(a, request, A);

  await accion(a, "Nueva").click();
  await a.locator("#boveda-titulo").fill("Banco de la cuenta");
  await a.locator("#boveda-secreto").fill("s3cr3t0");
  await accion(a, "Guardar").click();
  await expect(a.locator(".lista-boveda").getByRole("button", { name: "Banco de la cuenta" })).toBeVisible();
  // Se cierra enseguida: lo pendiente sube al cerrar, sin esperar a nadie.
  await accion(a, "Cerrar la bóveda").click();
  await expect(accion(a, "Abrir la bóveda")).toBeVisible();
  expect(erroresA, erroresA.join(" | ")).toEqual([]);

  // ---------------------------------------------------------------- equipo B
  const b = await (await browser.newContext({ viewport: { width: 980, height: 680 } })).newPage();
  const erroresB = vigilarConsola(b);
  await b.goto(B);
  await accion(b, "Ya tengo cuenta").click();
  await b.locator("#entrar-correo").fill(correo);
  await b.locator("#entrar-maestra").fill(MAESTRA);
  await retratar(b, "entrar");
  await accion(b, "Entrar").click();
  // Primero que salga el campo —es cuando el código ya se ha mandado— y después
  // el buzón. Leyéndolo antes, se cogía el código del alta, que era el último.
  await expect(b.locator("#entrar-codigo")).toBeVisible({ timeout: 20_000 });
  await b.locator("#entrar-codigo").fill(await codigo(request, correo));
  await retratar(b, "entrar-codigo");
  await accion(b, "Confirmar").click();

  // La bóveda de la cuenta, abierta en el otro equipo con lo que guardó el primero.
  await expect(b.locator(".lista-boveda").getByRole("button", { name: "Banco de la cuenta" })).toBeVisible({
    timeout: 20_000,
  });
  await sincronizada(b, request, B);
  await retratar(b, "boveda-sincronizada");

  // **Con las dos bóvedas abiertas**, lo que guarda un equipo aparece en el otro
  // sin cerrar ni volver a abrir nada: la lista se refresca sola al llegar.
  await accion(a, "Abrir la bóveda").isVisible();
  await a.locator("#boveda-llave").fill(MAESTRA);
  await accion(a, "Abrir la bóveda").click();
  await expect(a.locator("#boveda-buscar")).toBeVisible({ timeout: 20_000 });
  await accion(a, "Nueva").click();
  // La hora de guardar, sin milisegundos: la de la sincronización va al segundo.
  const guardadoEn = new Date(Math.floor(Date.now() / 1000) * 1000 + 1000).toISOString().replace(".000Z", "Z");
  await a.locator("#boveda-titulo").fill("Llega sin reabrir");
  await accion(a, "Guardar").click();
  await expect(a.locator(".lista-boveda").getByRole("button", { name: "Llega sin reabrir" })).toBeVisible();
  // Primero que A lo haya subido: guarda y espera tres segundos para juntar los
  // guardados seguidos. Sin esperar, B preguntaba antes de que hubiera nada y la
  // siguiente pasada tocaba al minuto (lo vio la máquina de GitHub, no ésta).
  await expect
    .poll(async () => {
      const r = await request.post(`${A}/api/EstadoDeCuenta`, { data: [] });
      const e = (await r.json()) as { sincro: { estado: string; ultima?: string } };
      return e.sincro.estado === "al-dia" && (e.sincro.ultima ?? "") >= guardadoEn;
    }, { timeout: 20_000 })
    .toBe(true);
  // Y volver a la ventana de B basta: pide una pasada sola.
  await b.bringToFront();
  await b.evaluate(() => window.dispatchEvent(new Event("focus")));
  await expect(b.locator(".lista-boveda").getByRole("button", { name: "Llega sin reabrir" })).toBeVisible({
    timeout: 30_000,
  });

  // Y con el botón, sin esperar a la pasada de cada minuto ni volver a la ventana
  // (2.25.2). Primero que A lo haya subido, como arriba.
  const conElBoton = new Date(Math.floor(Date.now() / 1000) * 1000 + 1000).toISOString().replace(".000Z", "Z");
  await accion(a, "Nueva").click();
  await a.locator("#boveda-titulo").fill("Llega con el botón");
  await accion(a, "Guardar").click();
  await expect
    .poll(async () => {
      const r = await request.post(`${A}/api/EstadoDeCuenta`, { data: [] });
      const e = (await r.json()) as { sincro: { estado: string; ultima?: string } };
      return e.sincro.estado === "al-dia" && (e.sincro.ultima ?? "") >= conElBoton;
    }, { timeout: 20_000 })
    .toBe(true);
  const botonSincro = b.locator(".linea-sincro").getByRole("button", { name: "Sincronizar ahora" });
  await botonSincro.click();
  // Las flechas giran hasta que llega el resultado, y paran (2.25.2).
  await expect(botonSincro).toHaveClass(/girando/);
  await expect(b.locator(".lista-boveda").getByRole("button", { name: "Llega con el botón" })).toBeVisible({
    timeout: 8_000,
  });
  await expect(botonSincro).not.toHaveClass(/girando/, { timeout: 8_000 });
  await retratar(b, "boveda-con-sincronizar");
  // Y el candado de la barra lateral dice que está abierta.
  await expect(b.locator(".lateral .estado-boveda")).toHaveAttribute("data-abierta", "si");

  // Con cuenta y la bóveda cerrada, la pantalla ofrece entrar con una contraseña
  // cambiada en otro equipo y recuperar la cuenta.
  await accion(a, "Cerrar la bóveda").click();
  await expect(accion(a, "La cambié en otro equipo")).toBeVisible();
  await accion(a, "¿La has olvidado?").click();
  await expect(a.getByRole("heading", { name: "Recuperar tu cuenta" })).toBeVisible();
  await expect(a.locator("#recuperar-correo")).toHaveValue(correo);
  await retratar(a, "recuperar");
  await accion(a, "Volver").click();
  await expect(accion(a, "Abrir la bóveda")).toBeVisible();

  // B cambia la contraseña, y en A, cerrado, **basta escribir la nueva** en «Abrir
  // la bóveda»: entra en la cuenta sin código y se pone al día (2.24.1).
  const NUEVA = MAESTRA + " cambiada en B";
  const cambiada = await request.post(`${B}/api/CambiarMaestraDeBoveda`, { data: [MAESTRA, NUEVA] });
  expect(cambiada.ok(), await cambiada.text()).toBe(true);
  await a.locator("#boveda-llave").fill(NUEVA);
  await accion(a, "Abrir la bóveda").click();
  // **Y pide el código una vez**: cambiar la contraseña se lleva los testigos de
  // confianza de los demás equipos (revisión del 2026-09-23).
  await expect(a.getByText("Es la contraseña nueva de tu cuenta.")).toBeVisible({ timeout: 20_000 });
  expect(erroresA.splice(erroresA.indexOf("400 /api/AbrirBoveda"), 1)).toEqual(["400 /api/AbrirBoveda"]);
  await a.locator("#abrir-codigo").fill(await codigo(request, correo));
  await accion(a, "Abrir la bóveda").click();
  await expect(a.locator(".lista-boveda").getByRole("button", { name: "Llega sin reabrir" })).toBeVisible({
    timeout: 20_000,
  });
  await sincronizada(a, request, A);

  // Y si A ya no es de confianza —aquí porque B lo olvida; en la vida, porque
  // caducó a los 90 días—, la nueva no se toma por mala: pide el código del correo
  // en la misma pantalla, y con él abre.
  await accion(a, "Cerrar la bóveda").click();
  const equipos = (await (await request.post(`${B}/api/DispositivosDeCuenta`, { data: [] })).json()) as {
    id: string;
    actual: boolean;
  }[];
  const deA = equipos.find((e) => !e.actual);
  expect(deA).toBeTruthy();
  expect((await request.post(`${B}/api/OlvidarDispositivo`, { data: [deA!.id] })).ok()).toBe(true);
  const OTRA = NUEVA + " y otra vez";
  const otraVez = await request.post(`${B}/api/CambiarMaestraDeBoveda`, { data: [NUEVA, OTRA] });
  expect(otraVez.ok(), await otraVez.text()).toBe(true);
  await a.locator("#boveda-llave").fill(OTRA);
  await accion(a, "Abrir la bóveda").click();
  await expect(a.getByText("Es la contraseña nueva de tu cuenta.")).toBeVisible({ timeout: 20_000 });
  await retratar(a, "abrir-con-codigo");
  // Esa respuesta es un error a propósito —«falta el código»—, y es la única.
  expect(erroresA.splice(erroresA.indexOf("400 /api/AbrirBoveda"), 1)).toEqual(["400 /api/AbrirBoveda"]);
  await a.locator("#abrir-codigo").fill(await codigo(request, correo));
  await accion(a, "Abrir la bóveda").click();
  await expect(a.locator(".lista-boveda").getByRole("button", { name: "Llega sin reabrir" })).toBeVisible({
    timeout: 20_000,
  });
  expect(erroresA, erroresA.join(" | ")).toEqual([]);

  // Y si B olvida a A con la bóveda abierta, a A se le cierra sola y dice por qué
  // (2.24.5): olvidar es sobre todo para un equipo perdido.
  const deNuevo = (await (await request.post(`${B}/api/DispositivosDeCuenta`, { data: [] })).json()) as {
    id: string;
    actual: boolean;
  }[];
  const aOtraVez = deNuevo.find((e) => !e.actual);
  expect((await request.post(`${B}/api/OlvidarDispositivo`, { data: [aOtraVez!.id] })).ok()).toBe(true);
  await request.post(`${A}/api/SincronizarAhora`, { data: [] });
  await expect(accion(a, "Abrir la bóveda")).toBeVisible({ timeout: 20_000 });
  await expect(a.getByText("tu cuenta ya no reconoce este equipo", { exact: false })).toBeVisible();
  await expect(a.locator(".lateral .estado-boveda")).toHaveAttribute("data-abierta", "no");
  await retratar(a, "cerrada-por-olvido");
  expect(erroresA, erroresA.join(" | ")).toEqual([]);

  // Y Ajustes cuenta en qué cuenta está este equipo.
  await b.locator(".lateral").getByRole("button", { name: "Ajustes", exact: true }).click();
  await b.getByRole("tab", { name: "Cuenta" }).click();
  await expect(b.getByText(correo)).toBeVisible();
  // El equipo de ahora, marcado; y exportar lo que hay de la cuenta.
  // Y el canal con el navegador, que con cuenta sobra: sigue estando —en local es
  // la única forma— y lo dice donde se ve (2.25.4). **En su pestaña**: Ajustes se
  // recorre por secciones desde la 2.46.0.
  await b.getByRole("tab", { name: "Navegador" }).click();
  await expect(b.getByLabel("Dejar que la extensión del navegador consulte la bóveda")).not.toBeChecked();
  await expect(b.getByText("Con cuenta no hace falta.")).toBeVisible();
  await b.getByText("Con cuenta no hace falta.").scrollIntoViewIfNeeded();
  await retratar(b, "ajustes-canal-con-cuenta");

  // Y de vuelta a la pestaña de la cuenta, que es donde viven los equipos.
  await b.getByRole("tab", { name: "Cuenta" }).click();
  await expect(b.getByRole("heading", { name: "Equipos con tu cuenta" })).toBeVisible();
  // Dos: B, y el A que volvió a entrar con su código después de que B lo olvidara.
  const susEquipos = b.locator(".bloque", { has: b.getByRole("heading", { name: "Equipos con tu cuenta" }) });
  await expect(susEquipos.locator(".ajuste")).toHaveCount(2);
  await expect(susEquipos).toContainText("Este equipo");
  // El de ahora no se puede olvidar desde él mismo.
  await expect(susEquipos.getByRole("button", { name: /^Olvidar / })).toHaveCount(1);
  await retratar(b, "ajustes-cuenta");
  await b.getByRole("heading", { name: "Equipos con tu cuenta" }).scrollIntoViewIfNeeded();
  await retratar(b, "ajustes-equipos");
  await accion(b, "Exportar los datos de la cuenta…").click();
  await expect(b.getByText(/^Guardado en /)).toBeVisible();
  await b.getByRole("heading", { name: "Tus datos en el servidor" }).scrollIntoViewIfNeeded();
  await retratar(b, "ajustes-cuenta-datos");

  // Y se puede cambiar de idea: dejar la cuenta en este equipo, con la contraseña.
  await accion(b, "Dejar la cuenta en este equipo…").click();
  await b.locator("#salir-maestra").fill(OTRA);
  await retratar(b, "ajustes-salir");
  await accion(b, "Dejar la cuenta en este equipo").click();
  await expect(accion(b, "Crear una cuenta")).toBeVisible();
  await expect(b.getByText("Con cuenta estaría en todos", { exact: false })).toBeVisible();
  expect(erroresB, erroresB.join(" | ")).toEqual([]);

  // ---------------------------------------------------------------- una maestra floja
  // B vuelve a estar en local. Con una contraseña que no llega a «Buena», crear una
  // cuenta nueva la pide nueva en el mismo paso, sin salir del asistente.
  const FLOJA = "contrasena1";
  const cambio = await request.post(`${B}/api/CambiarMaestraDeBoveda`, { data: [OTRA, FLOJA] });
  expect(cambio.ok(), await cambio.text()).toBe(true);
  const otroCorreo = `floja-${Date.now()}@ejemplo.com`;
  await accion(b, "Crear una cuenta").click();
  await b.locator("#cuenta-correo").fill(otroCorreo);
  await accion(b, "Mandarme el código").click();
  await expect(b.locator("#cuenta-codigo")).toBeVisible({ timeout: 20_000 });
  await b.locator("#cuenta-codigo").fill(await codigo(request, otroCorreo));
  await accion(b, "Seguir").click();
  await b.locator("#cuenta-maestra").fill(FLOJA);
  await accion(b, "Seguir").click();
  // Lo que importa es que nombre el listón, no cómo lo diga.
  await expect(b.getByText("no llega a «Buena»", { exact: false })).toBeVisible();
  await expect(accion(b, "Crear la cuenta")).toBeDisabled();
  await b.locator("#cuenta-maestra-nueva").fill(MAESTRA + " nueva");
  await b.locator("#cuenta-maestra-nueva-2").fill(MAESTRA + " nueva");
  await retratar(b, "cuenta-maestra-floja");
  await accion(b, "Crear la cuenta").click();
  // Al terminar, a la bóveda, sincronizada; y abre con la nueva.
  await sincronizada(b, request, B);
  // Se cierra con el botón, como lo haría una persona: cerrarla por detrás justo
  // al montarse la lista dejaba su primera búsqueda en el aire (lo vio la máquina
  // de GitHub con la 2.24.4).
  await accion(b, "Cerrar la bóveda").click();
  await expect(accion(b, "Abrir la bóveda")).toBeVisible();
  const conLaNueva = await request.post(`${B}/api/AbrirBoveda`, { data: [MAESTRA + " nueva"] });
  expect(conLaNueva.ok(), await conLaNueva.text()).toBe(true);
  expect(erroresB, erroresB.join(" | ")).toEqual([]);
});

/**
 * Compartir una copia desde la ventana, y el buzón (B2, ADR 0043).
 *
 * **Se manda a la propia cuenta**, y no es pereza: las dos ventanas de esta tanda
 * ya están en la misma cuenta cuando llega aquí —la prueba de antes las dejó
 * así—, y montar dos cuentas nuevas exigiría otro par de servidores. Lo que esta
 * prueba tiene que cubrir es **la interfaz**: que la huella se enseñe con su
 * aviso antes de mandar, que lo que llega **espere en el buzón** en vez de entrar
 * solo, y que al guardarlo aparezca. Que dos cuentas distintas se entiendan de
 * verdad lo prueba Go de punta a punta (`TestCompartirUnaCopiaEntreDosCuentas`).
 */
/**
 * Deja la ventana B con su cuenta y la bóveda abierta, la haya creado ya otra prueba o
 * no. Es el arranque que compartían las pruebas de compartir, sacado aquí para que la
 * del acceso no lo duplique.
 *
 * **Vale sola y vale detrás de la otra**, que es lo que de verdad cuesta: en una tanda
 * entera la prueba de más arriba ya dejó este equipo en una cuenta —con la maestra
 * cambiada a propósito—, y ejecutando una sola, el equipo se estrena.
 */
async function bovedaDeB(page: Page, request: APIRequestContext): Promise<string> {
  const CLAVE_DE_B = MAESTRA + " nueva";
  await page.goto(B);

  // **Vale sola y vale detrás de la otra.** En una tanda entera, la prueba de
  // arriba ya dejó este equipo en una cuenta; ejecutando solo ésta, el equipo se
  // estrena y hay que crearla. Mirar cuál de las dos cosas es sale más barato que
  // depender del orden de las pruebas.
  //
  // **Y se le pregunta a Go, no a la pantalla** (2026-11-06). Esto miraba si la
  // bienvenida estaba visible, y ahí hay una carrera que solo se ve ejecutando esta
  // prueba sola: la ventana **monta con su barra lateral** y solo al llegar el estado
  // descubre que no hay bóveda ni modo elegido y la bienvenida la tapa entera. Así que
  // la espera se cumplía por la barra, `isVisible()` contestaba «no» a la bienvenida y
  // se iba por el camino de abrir la bóveda — a pulsar un botón que desaparecía un
  // instante después, y a esperarlo los tres minutos del plazo. El estado de la cuenta
  // no tiene esa carrera: es lo que Go sabe, no lo que ha dado tiempo a pintar.
  //
  // **Y se mira `modo`, que es lo que la pantalla mira**, no `correo`. Ese campo lleva
  // `omitempty`, así que en un equipo recién estrenado **no viene** y en TypeScript es
  // `undefined`: compararlo con `""` da falso y manda por el camino contrario sin que
  // nada dé error. `modo` vale `""` hasta que alguien elige, y ése es exactamente el
  // caso de la bienvenida.
  const antes = (await (
    await request.post(`${B}/api/EstadoDeCuenta`, { data: [] })
  ).json()) as { modo: string };

  if (antes.modo === "") {
    await expect(
      page.getByRole("heading", { name: "Te damos la bienvenida a Esfinge" }),
    ).toBeVisible({ timeout: 30_000 });
    const correo = `comparte-${Date.now()}@ejemplo.com`;
    await accion(page, "Crear una cuenta").click();
    await page.locator("#cuenta-correo").fill(correo);
    await accion(page, "Mandarme el código").click();
    await expect(page.locator("#cuenta-codigo")).toBeVisible({ timeout: 20_000 });
    await page.locator("#cuenta-codigo").fill(await codigo(request, correo));
    await accion(page, "Seguir").click();
    await page.locator("#cuenta-maestra").fill(MAESTRA);
    await page.locator("#cuenta-maestra-2").fill(MAESTRA);
    await accion(page, "Crear la cuenta").click();
    await expect(page.locator(".clave-recuperacion")).toBeVisible({ timeout: 20_000 });
    await page.getByText("La he apuntado en un sitio seguro").click();
    await accion(page, "Abrir mi bóveda").click();
  } else {
    // La ventana arranca en Cifrar: a la bóveda se va por la barra lateral, y el
    // selector se acota ahí porque «Bóveda» también es el título de la pantalla.
    const aLaBoveda = page.locator(".lateral").getByRole("button", { name: "Personal" });
    await expect(aLaBoveda).toBeVisible({ timeout: 30_000 });
    await aLaBoveda.click();
    // Y otra vez: se espera a que la pantalla esté, y solo entonces se mira si
    // está cerrada. Preguntar antes contesta «no» y deja la bóveda sin abrir.
    const cerrada = page.locator("#boveda-llave");
    await expect(cerrada.or(page.locator("#boveda-buscar")).first()).toBeVisible({ timeout: 30_000 });
    if (await cerrada.isVisible()) {
      await cerrada.fill(CLAVE_DE_B);
      await accion(page, "Abrir la bóveda").click();
    }
  }
  await expect(page.locator("#boveda-buscar")).toBeVisible({ timeout: 30_000 });
  const estado = (await (await request.post(`${B}/api/EstadoDeCuenta`, { data: [] })).json()) as { correo: string };
  expect(estado.correo, "esta prueba necesita la ventana en una cuenta").toBeTruthy();
  return estado.correo;
}

test("compartir una copia y recogerla del buzón", async ({ page, request }) => {
  test.skip(test.info().project.name !== "claro", "Usa la cuenta que deja la prueba anterior");
  test.setTimeout(180_000);

  // **Se usa el equipo B y no el A**, y con la contraseña que la prueba de arriba
  // le deja: allí se cambia la maestra a propósito y se sale de la cuenta para
  // crear otra. Esto es una dependencia entre pruebas, así que va escrita: el
  // fichero comparte dos ventanas para toda la tanda porque levantar otra pareja
  // de servidores por prueba costaría más de lo que arregla.
  const correoDeB = await bovedaDeB(page, request);
  const estado = { correo: correoDeB };

  const titulo = `Wifi compartido ${Date.now()}`;
  await accion(page, "Nueva").click();
  await page.locator("#boveda-titulo").fill(titulo);
  await page.locator("#boveda-secreto").fill("la-de-siempre");
  await accion(page, "Guardar").click();
  await page.getByRole("button", { name: new RegExp(titulo) }).click();
  await accion(page, "Compartir").click();

  await page.locator("#compartir-correo").fill(estado.correo);
  await accion(page, "Ver su huella").click();
  // **La huella con su aviso**: es lo único que protege del servidor aquí, y si
  // no se enseña, no protege nada.
  await expect(page.locator(".huella-grande")).toBeVisible({ timeout: 20_000 });
  await expect(page.locator(".huella-grande span"), "la huella no va partida en grupos").toHaveCount(7);
  await expect(page.getByText("Compárala con quien va a recibirla")).toBeVisible();
  await retratar(page, "compartir");
  await accion(page, "Mandar la copia").click();
  await expect(page.getByText(/Copia de «/)).toBeVisible({ timeout: 20_000 });

  // **Lo que llega espera**: aparece el botón del buzón, y la copia todavía no
  // está en la lista (sigue habiendo una sola entrada con ese título).
  await expect(page.locator("#boveda-buscar")).toBeVisible({ timeout: 30_000 });
  await expect(accion(page, "Te han mandado (1)")).toBeVisible({ timeout: 30_000 });
  await page.locator("#boveda-buscar").fill(titulo);
  await expect(page.getByRole("button", { name: new RegExp(titulo) })).toHaveCount(1);

  // **Y la copia queda apuntada como esperando** (B3). Aquí quien la recibe ya
  // tenía cuenta y la copia está en su buzón, pero desde la ventana **no se puede
  // saber** —el servidor contesta lo mismo a propósito—, así que la nota se queda
  // hasta caducar y se enseña tal cual. Es lo que hace que una copia mandada a
  // quien todavía no tiene cuenta salga sola el día que la cree.
  await page.getByRole("button", { name: new RegExp(titulo) }).click();
  await accion(page, "Compartir").click();
  await expect(page.getByRole("heading", { name: "Esperando" })).toBeVisible({ timeout: 20_000 });
  await expect(page.locator(".lista-papelera")).toContainText(estado.correo);
  await retratar(page, "compartir-esperando");
  // Un solo «Volver»: al entrar en Compartir se deja de mirar la entrada, así que
  // se vuelve a la lista y no al detalle.
  await accion(page, "← Volver").click();
  await expect(page.locator("#boveda-buscar")).toBeVisible({ timeout: 20_000 });

  await accion(page, "Te han mandado (1)").click();
  await expect(page.getByRole("heading", { name: "Te han mandado" })).toBeVisible();
  await expect(page.locator(".lista-papelera")).toContainText(titulo);
  // **Y el botón cabe en la fila.**
  //
  // La nota del buzón es «De <huella>», treinta y pico caracteres que la papelera no
  // tiene —ahí pone «hace 3 días»—, y con `nowrap` empujan las acciones fuera. Se mide,
  // porque un botón que se sale sigue estando en el DOM y ninguna aserción de texto lo
  // nota.
  //
  // **Lo que esto NO cubre, y hay que decirlo**: el caso que vio el cliente, que es un
  // **acceso** —nota más larga («· Podrás editarla») y botón más largo («Aceptar el
  // acceso»)—. Con una copia no se sale ni con `nowrap`: comprobado mutándolo, esta
  // prueba sigue verde. Para cubrirlo hacen falta **dos cuentas en las dos ventanas**,
  // porque el servidor rechaza darse acceso a uno mismo. Está en `deuda.md`.
  const laLista = await page.locator(".lista-papelera.buzon").boundingBox();
  const elBoton = await accion(page, "Guardar").boundingBox();
  expect(
    (elBoton?.x ?? 0) + (elBoton?.width ?? 0),
    "el botón del buzón se sale de la lista por la derecha",
  ).toBeLessThanOrEqual((laLista?.x ?? 0) + (laLista?.width ?? 0));
  await retratar(page, "buzon");

  await accion(page, "Guardar").click();
  await expect(page.getByText("Copia guardada en tu bóveda")).toBeVisible({ timeout: 20_000 });
  await accion(page, "← Volver").click();
  // Y ahora son dos: la original y la copia, con identificadores distintos.
  await page.locator("#boveda-buscar").fill(titulo);
  await expect(page.getByRole("button", { name: new RegExp(titulo) })).toHaveCount(2, { timeout: 20_000 });

  // **Y el buzón se entera de lo que llega sin cerrar la bóveda** (2026-09-28).
  //
  // Hasta aquí esta prueba solo demostraba el camino fácil: manda a **su propia
  // cuenta**, y para ese caso el código refresca el buzón a mano nada más mandar.
  // Por eso estuvo en verde mientras recibir de otra cuenta **no se veía nunca**
  // con la bóveda abierta: la lista solo se pedía al montar la pantalla. Lo
  // encontró el cliente en la primera prueba de compartir de verdad, preguntando
  // «¿dónde está el buzón?».
  //
  // Para comprobar lo que dice, la copia se manda **por el puente y no por la
  // interfaz**: así esta ventana no se entera de nada —ni refresco a mano, ni
  // pantalla que se vuelva a montar— y lo único que puede hacer aparecer el botón
  // es la pasada de sincronización. Se dispara con el botón de sincronizar, que
  // emite el mismo evento que la de cada cinco minutos.
  const lista = (await (
    await request.post(`${B}/api/BuscarEnBoveda`, { data: [titulo] })
  ).json()) as { id: string }[];
  expect(lista.length, "hacen falta las dos para poder mandar una").toBeGreaterThan(0);
  await expect(accion(page, "Te han mandado (1)")).toHaveCount(0);

  const mandada = await request.post(`${B}/api/MandarCopia`, { data: [lista[0].id, estado.correo] });
  expect(mandada.ok(), await mandada.text()).toBeTruthy();

  // Sin tocar nada, el botón no está: es exactamente el fallo que se arregló.
  await expect(accion(page, "Te han mandado (1)")).toHaveCount(0);
  await page.getByRole("button", { name: "Sincronizar ahora" }).first().click();
  await expect(accion(page, "Te han mandado (1)")).toBeVisible({ timeout: 30_000 });
});

/**
 * **El servidor de un proyecto: la huella, el acceso, y que además pueda escribir**
 * (ADR 0057 y [0058](../../docs/adr/0058-que-el-servidor-escriba.md)).
 *
 * La otra mitad de «el selector del servidor» de `esfinge.spec.ts`. Aquella vigila la
 * **puerta** —sin servidor puesto no se menciona, y con la huella sin comparar el
 * interruptor no sale— y **ahí se para**, porque confirmar la huella exige preguntarle
 * al servidor de cuentas quién es esa dirección y allí se trabaja en local. Lo que
 * falta es todo lo de después, y es donde vive la decisión de la 0058: que marcando el
 * primero aparezca **el segundo**, que diga lo que cuesta y que cambie el permiso de
 * verdad.
 *
 * **El «servidor» es una dirección sin cuenta, y es correcto que lo sea.** El servidor
 * de cuentas contesta a `LlavesDe` con unas llaves **inventadas pero fijas** cuando esa
 * dirección no tiene cuenta —es como no delata quién la tiene—, así que la huella sale
 * y es estable, y `DarAcceso` escribe la ranura y el titular **en el fichero, antes** de
 * hablar con el servidor. O sea que la pantalla ve exactamente lo que vería con un VPS
 * de verdad.
 *
 * Lo que esto **no** cubre, y hay que decirlo para que nadie lo dé por cubierto: que el
 * otro equipo se entere del permiso y pueda escribir. Eso es la cadena entera y la
 * recorre `TestPaseoDeUnProyectoHastaUnServidor` en Go, contra el Worker de verdad.
 * Aquí se prueba **la pantalla**.
 */
test("el servidor de un proyecto: la huella, el acceso y que además escriba", async ({ page, request }) => {
  test.skip(test.info().project.name !== "claro", "Usa la cuenta que deja la prueba anterior");
  test.setTimeout(180_000);

  const errores = vigilarConsola(page);
  await bovedaDeB(page, request);

  const seccion = (nombre: string) =>
    page.locator(".lateral").getByRole("button", { name: nombre, exact: true });

  // 1 · Un proyecto nuevo, que es donde sale el selector.
  await seccion("Proyectos").click();
  const nombre = `Servidor ${Date.now()}`;
  await accion(page, "Nuevo proyecto").click();
  await page.locator("#proyecto-nombre").fill(nombre);
  await accion(page, "Crear").click();
  const fila = page.locator(".panel:visible .proyectos").getByRole("button", { name: new RegExp(`^${nombre}`) });
  await expect(fila).toBeVisible({ timeout: 20_000 });
  await fila.click();
  await expect(page.locator("#boveda-buscar")).toBeVisible({ timeout: 30_000 });

  const bloque = page.locator(".panel:visible.el-acceso");
  const abrirElAcceso = async () => {
    await seccion("Proyectos").click();
    await enElMenu(page, nombre, "Quién tiene acceso…");
    await expect(bloque.locator(".personas")).toBeVisible({ timeout: 20_000 });
  };
  const elPrimero = bloque.getByRole("checkbox", { name: "Trabajar con esta bóveda en el servidor" });
  const elSegundo = bloque.getByRole("checkbox", { name: "Y puede escribir en ella" });

  // 2 · El servidor en Ajustes, y **su huella comparada**, que es lo que la 0058 hizo
  // obligatorio. Hasta aquí llegaba la otra prueba.
  const delServidor = `servidor-${Date.now()}@ejemplo.com`;
  await seccion("Ajustes").click();
  await page.getByRole("tab", { name: "Cuenta" }).click();
  const campo = page.locator("#correo-del-servidor");
  await expect(campo).toBeVisible({ timeout: 20_000 });
  // **Se teclea y se pulsa Intro, que es lo que hace una persona.** Esto era `fill` y
  // un `blur()` a mano —el gesto que no existe fuera de una prueba—, y con él pasaba
  // en verde mientras **Intro no guardaba nada**: el campo se quedaba con el correo
  // escrito y en Go no había ninguno, o sea la apariencia de haberlo hecho. Aquí no hay
  // botón de guardar, así que Intro es justo lo que alguien pulsa. Lo vio el cliente al
  // poner su servidor por primera vez (2026-11-06).
  await campo.click();
  await campo.pressSequentially(delServidor);
  await campo.press("Enter");
  // **Y se comprueba en Go, no en la pantalla**, que es lo que el fallo enseñó: la
  // pantalla seguía enseñando lo escrito, así que mirarla no distingue «guardado» de
  // «escrito y perdido».
  await expect
    .poll(
      async () =>
        (
          (await (await request.post(`${B}/api/VerPreferencias`, { data: [] })).json()) as {
            correoDelServidor?: string;
          }
        ).correoDelServidor ?? "",
      { timeout: 20_000, message: "el correo del servidor no llegó a Go al pulsar Intro" },
    )
    .toEqual(delServidor);
  await accion(page, "Ver su huella").click();
  const laHuella = page.locator(".la-huella-del-servidor .huella");
  await expect(laHuella).toBeVisible({ timeout: 20_000 });
  // **Se enseña antes de dejar confirmar**: es lo único que protege del servidor de
  // cuentas, y una huella que no se ve no protege nada.
  await expect(page.getByText("Compárala con la que diga ese equipo", { exact: false })).toBeVisible();
  const huella = ((await laHuella.textContent()) ?? "").trim();
  expect(huella, "la huella del servidor sale vacía").not.toEqual("");
  await accion(page, "Coincide, es mi servidor").click();
  // **Se espera al hecho y no al clic.** Confirmar es una ida y vuelta a Go, y leer las
  // preferencias en el acto las trae sin la huella: la pantalla deja de ofrecer
  // compararla y dice que ya está, y ésa es la señal de que el guardado volvió.
  await expect(
    page.locator(".la-huella-del-servidor").getByText("Su huella está comparada", { exact: false }),
  ).toBeVisible({ timeout: 20_000 });
  // **Y dice qué toca después, con su camino** (2026-11-09): lo siguiente —marcarle una
  // bóveda— vive dentro de cada proyecto, así que una confirmación que no lleva a
  // ninguna parte deja a quien la lee donde estaba.
  const aProyectos = page.locator(".contenido").getByRole("button", { name: "Ir a Proyectos" });
  await expect(aProyectos, "tras comparar la huella no dice qué hacer ahora").toBeVisible();
  await aProyectos.click();
  await expect(page.locator(".panel:visible .proyectos")).toBeVisible({ timeout: 20_000 });

  // **Y se guarda cuál es, no un sí/no** (la lección de la ADR 0044): con un sí/no,
  // cambiar de servidor dejaría la confirmación del anterior puesta.
  const prefs = (await (
    await request.post(`${B}/api/VerPreferencias`, { data: [] })
  ).json()) as { huellaDelServidor: string; correoDelServidor: string };
  expect(prefs.huellaDelServidor, "se guardó un sí/no en vez de la huella").toEqual(huella);
  expect(prefs.correoDelServidor).toEqual(delServidor);

  // 3 · Ahora **sí** sale el primero, que es la puerta que la otra prueba deja cerrada.
  await abrirElAcceso();
  await expect(elPrimero, "el interruptor no sale con la huella ya comparada").toBeVisible({
    timeout: 20_000,
  });
  await expect(elPrimero).not.toBeChecked();
  // **Sin el acceso dado no se habla de aceptar nada**: no hay nada en el buzón.
  await expect(
    bloque.getByText("esfinge boveda servidor recibir", { exact: false }),
    "habla de aceptar la bóveda en el servidor antes de haberla marcado",
  ).toHaveCount(0);
  await expect(
    bloque.getByText("su huella sin comparar", { exact: false }),
    "sigue diciendo que falta comparar la huella después de comparada",
  ).toHaveCount(0);

  // **Y el segundo no está todavía**: es una cosa más sobre un acceso que aún no existe.
  await expect(
    elSegundo,
    "el interruptor de escribir sale sin haber dado el acceso",
  ).toHaveCount(0);

  // 4 · Se da el acceso. **Con `click` y no con `check`**: la casilla se desactiva, le
  // pide el cambio a Go y se vuelve a dibujar con lo que Go conteste, así que no cambia
  // de estado en el mismo clic y `check` falla con un mensaje que no se parece a nada.
  await elPrimero.click();
  await expect(elPrimero).toBeChecked({ timeout: 30_000 });
  await expect(bloque.getByText("quien entre en él abre esto", { exact: false })).toBeVisible();
  // **Y dice el paso que falta, que no ocurre aquí** (2026-12-21): el acceso se queda en
  // el buzón del servidor hasta que allí se lanza `recibir`. Sin esa frase, quien marca
  // el interruptor y mira el servidor cree que no ha funcionado — le pasó al cliente.
  // Se busca **la orden entera**, que es lo que se va a pegar en una terminal.
  const elPaso = bloque.getByText("esfinge boveda servidor recibir", { exact: true });
  await expect(elPaso, "con el acceso dado no dice que el servidor tiene que aceptarlo").toBeVisible();
  // Y se puede seleccionar: toda la ventana lleva `user-select: none`, y una orden que
  // no se puede copiar hay que teclearla mirando.
  expect(
    await elPaso.evaluate((e) => getComputedStyle(e).userSelect),
    "la orden no se puede seleccionar para copiarla",
  ).toEqual("text");

  // Los titulares tal y como quedan al dar el acceso. **El identificador de éste es lo
  // que después dice si el permiso se cambió en el sitio o quitando y volviendo a dar.**
  const titulares = async () =>
    ((await (await request.post(`${B}/api/QuienTiene`, { data: [] })).json()) ??
      []) as { correo: string; permiso: string; titular: string }[];
  const alDarlo = (await titulares()).filter((t) => t.correo === delServidor);
  expect(alDarlo.length, "el servidor no figura entre quienes tienen acceso").toEqual(1);
  const suTitular = alDarlo[0].titular;
  expect(alDarlo[0].permiso, "el acceso se dio con algo que no es «ver»").toEqual("ver");

  // 5 · Y **ahora** aparece el segundo, apagado y diciendo lo que daría.
  await expect(elSegundo, "no sale el interruptor de escribir con el acceso dado").toBeVisible({
    timeout: 20_000,
  });
  await expect(elSegundo).not.toBeChecked();
  await expect(bloque.getByText("Hoy solo lee", { exact: false })).toBeVisible();
  await expect(bloque.getByText("guardar y rotar", { exact: false })).toBeVisible();

  // 6 · Se marca, y **la pantalla dice lo que se gana y lo que cuesta**, que es la
  // condición con la que el cliente lo pidió. Se comprueban las dos mitades: sin la
  // segunda, esto sería un interruptor que regala permisos sin decirlo.
  await elSegundo.click();

  // **Y lo primero que se mira es lo que Go guardó, no la casilla.** Puestas al revés,
  // cualquier forma de romper esto se ve antes en la casilla y las aserciones de abajo
  // no llegan a ejecutarse nunca — o sea que no vigilan nada propio. Comprobado
  // mutando `CambiarPermiso` para que acuñe un titular nuevo: así colocadas, lo dicen
  // ellas y con su nombre.
  // El poll pregunta **si alguno puede editar ya**, no por el primero de la lista: con
  // `find` sobre el primero, una mutación que acuñe un titular nuevo se cae aquí y las
  // dos aserciones de debajo —las que dicen *en el sitio*— no llegan a ejecutarse nunca.
  await expect
    .poll(async () => (await titulares()).some((t) => t.correo === delServidor && t.permiso === "editar"), {
      timeout: 30_000,
      message: "la casilla dice «puede escribir» y el permiso guardado no cambió",
    })
    .toEqual(true);

  // **Que el permiso se mueve en el sitio**, que es la decisión de la 0058: ni rota la
  // clave, ni añade ranura, ni le hace borrar su copia como haría quitar el acceso y
  // volver a darlo — en medio de un despliegue, eso es el despliegue caído. Lo que lo
  // distingue es que **el titular sigue siendo el mismo y sigue habiendo uno solo**:
  // `DarAcceso` acuña uno nuevo y deja el anterior como ranura huérfana.
  const alMarcarlo = (await titulares()).filter((t) => t.correo === delServidor);
  expect(
    alMarcarlo.length,
    "cambiar el permiso dejó más de un titular para el mismo servidor",
  ).toEqual(1);
  expect(
    alMarcarlo[0].titular,
    "cambiar el permiso acuñó un titular nuevo en vez de cambiarlo en el sitio",
  ).toEqual(suTitular);

  await expect(elSegundo).toBeChecked({ timeout: 30_000 });
  await expect(bloque.getByText("crear y cambiar", { exact: false })).toBeVisible();
  await expect(bloque.getByText("sin que nadie lo apruebe", { exact: false })).toBeVisible();
  await expect(bloque.getByText("cambiar lo que usan tus clientes", { exact: false })).toBeVisible();
  // Y **no dice que pueda dar acceso a otras cuentas**: eso es de quien creó el proyecto
  // (2026-12-17). Lo estuvo diciendo mes y medio sin ser verdad.
  await expect(bloque.getByText("acceso a otras", { exact: false })).toHaveCount(0);
  await bloque.screenshot({ path: `test-results/servidor-puede-escribir-${test.info().project.name}.png` });

  // **Y la fila dice que el servidor no le deja entrar, que aquí es la verdad.** La
  // ranura está en la bóveda y el miembro no está en el servidor, porque esta dirección
  // no tiene cuenta: se le invitó. Con un VPS de verdad esa frase no sale. Se comprueba
  // por dos razones: para que quien mire la captura no crea que algo falla, y porque es
  // justo el caso que la pantalla decidió **enseñar en vez de disimular** — así se
  // arregla antes, y no el día que esa máquina no entra.
  await expect(bloque.getByText("El servidor no le deja entrar", { exact: false })).toBeVisible();
  // Y **no sale también entre las personas**: tiene su tarjeta.
  await expect(bloque.locator(".personas")).not.toContainText(delServidor);

  // 8 · Y se quita **en el sitio**: ni rota la clave, ni añade ranura, ni le hace borrar
  // su copia como haría quitar el acceso y volver a darlo. Lo que prueba que es en el
  // sitio es que **el titular sigue siendo el mismo**: con `DarAcceso` otra vez se
  // acuñaría uno nuevo y quedaría una ranura huérfana.
  await elSegundo.click();
  await expect
    .poll(async () => (await titulares()).find((t) => t.correo === delServidor)?.permiso, {
      timeout: 30_000,
      message: "quitar la escritura no devolvió el permiso a «ver»",
    })
    .toEqual("ver");
  const alQuitarlo = (await titulares()).filter((t) => t.correo === delServidor);
  expect(alQuitarlo.length, "quitar la escritura dejó más de un titular").toEqual(1);
  expect(alQuitarlo[0].titular, "quitar la escritura acuñó un titular nuevo").toEqual(suTitular);
  await expect(elSegundo).not.toBeChecked({ timeout: 30_000 });

  // **Y se sale del proyecto**, que una prueba que conmuta de bóveda tiene que dejar
  // abierta la de siempre (ADR 0050).
  await seccion("Proyectos").click();
  const salir = page.locator(".herramientas .salir-proyecto");
  if ((await salir.count()) > 0) {
    await expect(salir).toHaveText("Salir del proyecto");
    await salir.click();
    // Entre los dos clics se espera **al rótulo nuevo**: sin eso caen en el mismo
    // render y el segundo vuelve a armar en vez de confirmar.
    await expect(salir).toHaveText("Sí, salir y cerrar");
    await salir.click();
    await expect(salir).toHaveCount(0, { timeout: 20_000 });
  }

  expect(errores, errores.join(" | ")).toEqual([]);
});

/**
 * **Cambiar la clave de una bóveda de proyecto** (ADR 0059).
 *
 * El botón existe porque rotar es lo que hace que quitar un acceso signifique algo, y esta
 * prueba está por lo que esta casa ya pagó con la tarjeta de los agentes: **una pantalla
 * que existe y está donde nadie mira**. Lo que comprueba es que se encuentra, que hace
 * falta pulsar dos veces, que **dice que lo ha hecho** —por dentro no cambia nada que se
 * vea, así que sin esa línea parecería no haber hecho nada— y que después la bóveda se
 * sigue usando.
 */
test("cambiar la clave de una bóveda de proyecto", async ({ page, request }) => {
  test.skip(test.info().project.name !== "claro", "Usa la cuenta que deja la prueba anterior");
  test.setTimeout(120_000);

  const errores = vigilarConsola(page);
  await bovedaDeB(page, request);

  const seccion = (nombre: string) =>
    page.locator(".lateral").getByRole("button", { name: nombre, exact: true });

  await seccion("Proyectos").click();
  const nombre = `Clave ${Date.now()}`;
  await accion(page, "Nuevo proyecto").click();
  await page.locator("#proyecto-nombre").fill(nombre);
  await accion(page, "Crear").click();
  const fila = page.locator(".panel:visible .proyectos").getByRole("button", { name: new RegExp(`^${nombre}`) });
  await expect(fila).toBeVisible({ timeout: 20_000 });
  await fila.click();
  await expect(page.locator("#boveda-buscar")).toBeVisible({ timeout: 30_000 });

  // Algo dentro, para poder comprobar después que se sigue leyendo.
  await accion(page, "Nueva").click();
  await page.locator("#boveda-titulo").fill("Antes de cambiar la clave");
  await page.locator("#boveda-secreto").fill("s3cr3t0");
  await accion(page, "Guardar").click();
  await expect(page.locator(".lista-boveda")).toContainText("Antes de cambiar la clave", { timeout: 20_000 });

  // La pantalla de quién tiene acceso, que es donde vive el botón.
  const bloque = page.locator(".panel:visible.el-acceso");
  await seccion("Proyectos").click();
  await enElMenu(page, nombre, "Quién tiene acceso…");
  await expect(bloque.locator(".personas")).toBeVisible({ timeout: 20_000 });

  const cambiar = bloque.locator(".cambiar-la-clave");
  const boton = cambiar.getByRole("button");
  await expect(boton, "no se encuentra el botón de cambiar la clave").toHaveText("Cambiarla…");
  await expect(cambiar).toContainText("solo para quien tiene acceso ahora");

  await boton.click();
  // Entre los dos clics se espera **al rótulo nuevo**: sin eso caen en el mismo render y
  // el segundo vuelve a armar en vez de confirmar.
  await expect(boton).toHaveText("Sí, cambiarla");
  await boton.click();

  await expect(cambiar, "cambiar la clave no dice que lo haya hecho").toContainText(
    "Clave cambiada",
    { timeout: 30_000 },
  );
  await expect(boton).toHaveText("Cambiarla…");

  // Y la bóveda se sigue usando con la clave nueva, que es la mitad que de verdad importa.
  await page.locator(".lateral .proyecto-abierto").click();
  await expect(page.locator(".lista-boveda")).toContainText("Antes de cambiar la clave", { timeout: 20_000 });
  await accion(page, "Nueva").click();
  await page.locator("#boveda-titulo").fill("Después de cambiar la clave");
  await page.locator("#boveda-secreto").fill("otro");
  await accion(page, "Guardar").click();
  await expect(page.locator(".lista-boveda")).toContainText("Después de cambiar la clave", { timeout: 20_000 });

  // **Y se sale del proyecto**, que una prueba que conmuta de bóveda tiene que dejar
  // abierta la de siempre (ADR 0050).
  await seccion("Proyectos").click();
  const salir = page.locator(".herramientas .salir-proyecto");
  if ((await salir.count()) > 0) {
    await expect(salir).toHaveText("Salir del proyecto");
    await salir.click();
    await expect(salir).toHaveText("Sí, salir y cerrar");
    await salir.click();
    await expect(salir).toHaveCount(0, { timeout: 20_000 });
  }

  expect(errores, errores.join(" | ")).toEqual([]);
});

/**
 * **Archivar un proyecto y recuperarlo** (ADR 0051).
 *
 * La vuelta no tenía botón: Go sabía desarchivar y la ventana no lo pedía nunca, así que
 * lo archivado se quedaba en una fila que no se podía pulsar. Y lo que se comprueba al
 * volver es **lo que hay dentro**, no que la fila haya cambiado de sitio: se puede
 * recuperar una fila de una bóveda que ya no existe.
 */
test("archivar una bóveda de proyecto y recuperarla con lo que tenía", async ({ page, request }) => {
  test.skip(test.info().project.name !== "claro", "Usa la cuenta que deja la prueba anterior");
  test.setTimeout(120_000);

  const errores = vigilarConsola(page);
  await bovedaDeB(page, request);
  const seccion = (nombre: string) =>
    page.locator(".lateral").getByRole("button", { name: nombre, exact: true });

  await seccion("Proyectos").click();
  const nombre = `Archivo ${Date.now()}`;
  await accion(page, "Nuevo proyecto").click();
  await page.locator("#proyecto-nombre").fill(nombre);
  await accion(page, "Crear").click();
  const filas = page.locator(".panel:visible .proyectos li").filter({ hasText: nombre });
  await filas.locator(".abrir-proyecto").click();
  await expect(page.locator("#boveda-buscar")).toBeVisible({ timeout: 30_000 });
  await accion(page, "Nueva").click();
  await page.locator("#boveda-titulo").fill("Lo que no se puede perder");
  await page.locator("#boveda-secreto").fill("s3cr3t0");
  await accion(page, "Guardar").click();
  await expect(page.locator(".lista-boveda")).toContainText("Lo que no se puede perder", { timeout: 20_000 });

  const salirDelProyecto = async () => {
    const salir = page.locator(".herramientas .salir-proyecto");
    await salir.click();
    await expect(salir).toHaveText("Sí, salir y cerrar");
    await salir.click();
    await expect(salir).toHaveCount(0, { timeout: 20_000 });
  };
  await salirDelProyecto();

  await enElMenu(page, nombre, "Al acabar…");
  await accion(page, "Archivarla").click();
  await expect(filas).toHaveCount(0, { timeout: 40_000 });

  await page.locator(".panel:visible").getByRole("button", { name: /^Archivados/ }).click();
  await expect(filas).toContainText("Dormido en este equipo");
  await filas.getByRole("button", { name: "Recuperar" }).click();

  // Vuelve a la lista de arriba y se abre con lo de dentro.
  await expect(filas.getByRole("button", { name: /^Más acciones/ })).toBeVisible({ timeout: 40_000 });
  await filas.locator(".abrir-proyecto").click();
  await expect(page.locator(".lista-boveda")).toContainText("Lo que no se puede perder", { timeout: 30_000 });

  // Y se deja abierta la de siempre (ADR 0050).
  await salirDelProyecto();
  expect(errores, errores.join(" | ")).toEqual([]);
});
