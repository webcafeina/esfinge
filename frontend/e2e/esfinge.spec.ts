import { expect, test, type Page } from "@playwright/test";
import { enElMenu, entradasDeEjemplo, irAProyectos } from "./escenas-de-proyectos";

const SECRETO = "postgres://usuario:secreto@host/db";
const CLAVE = "una clave larga de prueba";

/**
 * La sección, que desde la estructura de macOS es una fila de la barra lateral y
 * ya no una pestaña.
 *
 * Se acota a la barra lateral a propósito: «Cifrar» es a la vez el nombre de una
 * sección y el del botón que cifra, y sin acotar el selector encuentra los dos.
 */
function seccion(page: Page, nombre: string) {
  return page.locator(".lateral").getByRole("button", { name: nombre, exact: true });
}

/**
 * **La sección que cifra y descifra** (Tanda C, 2026-12-14).
 *
 * Eran dos filas y son una con un conmutador dentro, así que el nombre de la fila
 * va en una constante: las pruebas que sólo quieren llegar ahí no tienen por qué
 * saber cómo se llama hoy, y las que hablan de **modo** piden el conmutador, que es
 * otra cosa y tiene su propio ayudante.
 */
const LA_SECCION = "Cifrar o descifrar";

/** El conmutador de dentro de la tarjeta, que es lo que elige qué se hace. */
function conmutador(page: Page, cual: "Cifrar" | "Descifrar") {
  return page.locator(".contenido .panel:visible").getByRole("tab", { name: cual, exact: true });
}

/** Lleva a la mitad de descifrar: la sección, y dentro el conmutador. */
async function aDescifrar(page: Page) {
  await seccion(page, LA_SECCION).click();
  await conmutador(page, "Descifrar").click();
  await expect(page.getByLabel("El texto cifrado"), "no se ha llegado a descifrar").toBeVisible();
}

/**
 * Lleva a «Cifrar», que es donde trabaja esta prueba.
 *
 * **Desde el 2026-12-10 la aplicación abre en la bóveda** (ADR 0077), así que la
 * pantalla de cifrar ya no es la primera. Y las secciones **se esconden, no se
 * desmontan**, de modo que una prueba que vaya directa a sus campos los encuentra en
 * el DOM pero invisibles: el síntoma es un `fill` agotando su plazo sobre un elemento
 * que el registro enseña resuelto, que no se parece a la causa.
 *
 * **Afirma que ha llegado**, porque si el clic no hiciera nada lo que vendría detrás
 * sería el mismo plazo agotado y el mismo desconcierto.
 */
async function aCifrar(page: Page) {
  await seccion(page, LA_SECCION).click();
  await expect(page.getByLabel("Qué quieres cifrar"), "no se ha llegado a «Cifrar»").toBeVisible();
}


/**
 * El botón de acción de la pantalla, acotado al contenido por la misma razón:
 * «Cifrar» nombra la sección y el botón que cifra.
 */
function accion(page: Page, nombre: string) {
  return page.locator(".contenido").getByRole("button", { name: nombre, exact: true }).and(
    page.locator("button:visible"),
  );
}

/**
 * El campo de la clave de la pantalla que se está viendo.
 *
 * Cifrar y descifrar están montadas a la vez —para que cambiar de sección no
 * borre lo escrito— así que cada una tiene su propio campo y hay que quedarse
 * con el visible. Buscarlo por identificador fijo encontraría los dos.
 */
function clave(page: Page) {
  return page.locator("input[type=password]:visible");
}

/** Ningún error de la consola pasa desapercibido. */
/**
 * **Estas pruebas trabajan en local**, y lo eligen antes de empezar: el servidor
 * de desarrollo arranca sin nada, y sin elegir, la bienvenida de la cuenta taparía
 * la ventana. La bienvenida tiene sus propias pruebas, en cuentas.spec.ts.
 */
test.beforeEach(async ({ request }) => {
  const r = await request.post("/api/ElegirModoLocal", { data: [] });
  expect(r.ok(), await r.text()).toBe(true);
});

/**
 * Deja el equipo como si nunca se hubiera ofrecido el desbloqueo a esta bóveda.
 *
 * Va **por el mismo puente que usa la ventana** —`POST /api/<Método>` con los
 * argumentos en una lista—, no tocando el fichero: así la prueba no depende de
 * dónde vive ni de cómo se serializa.
 *
 * Desde la 2.28.3 lo que se guarda no es un sí/no sino **de qué bóveda se trata**,
 * así que para volver a ofrecerlo basta con dejarlo en vacío, que es lo que
 * significa «a ninguna».
 */
async function volverAOfrecerElDesbloqueo(page: Page) {
  const antes = await (await page.request.post("/api/VerPreferencias", { data: [] })).json();
  await page.request.post("/api/GuardarPreferencias", {
    data: [{ ...antes, desbloqueoSugeridoPara: "" }],
  });
}

function vigilarConsola(page: Page): string[] {
  const errores: string[] = [];
  page.on("console", (m) => m.type() === "error" && errores.push(m.text()));
  page.on("pageerror", (e) => errores.push(String(e)));
  // **Y qué petición falló, que el navegador no lo dice.** «Failed to load
  // resource: 400» es todo lo que sale por consola, y con eso no se puede ir a
  // ninguna parte: ni qué se pidió ni qué contestó Go. Apuntarlo aquí convierte
  // una prueba que falla sin explicación en una que dice dónde mirar.
  page.on("response", (r) => {
    const camino = new URL(r.url()).pathname;
    // **Menos los que son una respuesta y no un fallo.** Pedir el desbloqueo con el
    // sistema es una pregunta que puede decir que no —aquí el llavero de mentira no
    // tiene nada guardado—, y la pantalla lo trata como lo que es: se vuelve a la
    // contraseña maestra. Contarlo como error haría que la prueba fallara por que
    // algo funciona.
    if (r.status() >= 400 && !camino.endsWith("/AbrirBovedaConElSistema")) {
      errores.push(`HTTP ${r.status()} en ${r.request().method()} ${camino}`);
    }
  });
  return errores;
}

/**
 * Quita de la lista los errores que **la prueba ha provocado a propósito**, como
 * pedir algo con una contraseña que no es.
 *
 * El vigilante se queda estricto para todo lo demás, que es su trabajo: lo que no
 * se descuenta aquí tiene que no ocurrir. Y se exige que el error **esté**, porque
 * una prueba que descuenta algo que no ha pasado deja de comprobar lo que dice.
 */
function olvidarEsperado(errores: string[], patron: RegExp) {
  const antes = errores.length;
  for (let i = errores.length - 1; i >= 0; i--) {
    if (patron.test(errores[i])) errores.splice(i, 1);
  }
  expect(antes, `no ha ocurrido el error que la prueba esperaba (${patron})`).toBeGreaterThan(errores.length);
}

test("cifra un texto y lo vuelve a abrir", async ({ page }) => {
  const errores = vigilarConsola(page);
  await page.goto("/");
  await aCifrar(page);

  await page.getByLabel("Qué quieres cifrar").fill(SECRETO);
  await clave(page).fill(CLAVE);
  await accion(page, "Cifrar").click();

  const resultado = page.locator(".resultado:visible");
  await expect(resultado).toBeVisible({ timeout: 20_000 });
  const cifrado = (await resultado.innerText()).trim();
  expect(cifrado.startsWith("ESF1.")).toBe(true);

  // Cifrar avisa de que sin la clave no hay vuelta atrás. Es lo único que hay
  // que entender de esta herramienta, y tiene que estar delante cuando toca
  // decidir si se guarda o se cierra. Uno solo: el del formulario se retira al
  // aparecer el resultado, para no decir dos veces lo mismo en la misma pantalla.
  await expect(page.locator(".aviso:visible")).toHaveCount(1);
  await expect(page.locator(".aviso:visible")).toContainText("no lo abre nadie");

  await aDescifrar(page);
  await page.getByLabel("El texto cifrado").fill(cifrado);
  await clave(page).fill(CLAVE);
  await accion(page, "Descifrar").click();

  await expect(page.locator(".resultado:visible")).toHaveText(SECRETO, { timeout: 20_000 });
  expect(errores, errores.join(' | ')).toEqual([]);
});

test("con la clave equivocada lo dice, y no revienta", async ({ page }) => {
  await page.goto("/");

  await aDescifrar(page);
  await page.getByLabel("El texto cifrado").fill("ESF1.esto-no-es-un-contenedor");
  await clave(page).fill("cualquiera");
  await accion(page, "Descifrar").click();

  await expect(page.locator(".error:visible")).toBeVisible({ timeout: 20_000 });
  await expect(page.locator(".error:visible")).toContainText("Esfinge");

  // **El error sale pegado al campo de la clave, no debajo del botón** (Tanda C,
  // 2026-12-14). Vivía a cinco filas del campo que falló, y es la pantalla donde un
  // mensaje impreciso ya costó una tarde. Se nombran las dos relaciones —contra el
  // campo y contra el botón— y no una coordenada, y vale en los cuatro sistemas
  // porque es marcado y no una hoja.
  const caja = (sel: string) =>
    page.locator(sel).evaluate((e) => {
      const r = e.getBoundingClientRect();
      return { arriba: r.top, abajo: r.bottom };
    });
  const campo = await caja(".contenido .campo-con-ojo:visible");
  const error = await caja(".contenido .error:visible");
  const boton = await caja(".contenido .botones:visible button.principal");
  expect(error.arriba, "el error no va justo debajo del campo").toBeGreaterThanOrEqual(campo.abajo);
  expect(error.arriba - campo.abajo, "el error se ha despegado del campo").toBeLessThanOrEqual(12);
  expect(error.abajo, "el error ha vuelto a caer debajo del botón").toBeLessThanOrEqual(boton.arriba);

  // Y el campo lo lleva como descripción, que es lo que oye quien no lo ve.
  const id = await page.locator(".contenido .error:visible").getAttribute("id");
  expect(id, "el error no tiene con qué nombrarlo").toBeTruthy();
  await expect(clave(page)).toHaveAttribute("aria-describedby", id!);

  // **Y al descifrar no se mide la clave**: aquí no se elige, se recuerda, y el
  // medidor decía «Excelente» justo encima del error que dice que no es ésa.
  await expect(page.locator(".contenido .medidor:visible")).toHaveCount(0);
  await expect(page.locator(".contenido .panel:visible")).not.toContainText("Excelente");
});

test("cifrar y descifrar comparten sección, y cada mitad guarda lo suyo", async ({ page }) => {
  const errores = vigilarConsola(page);
  await page.goto("/");
  await aCifrar(page);

  // La fila y el título dicen lo mismo (ADR 0077), y es el nombre que eligió el
  // cliente: «Cifrar o descifrar».
  await expect(page.locator(".contenido, .ventana").getByRole("heading", { level: 1 })).toHaveText(
    LA_SECCION,
  );

  await page.getByLabel("Qué quieres cifrar").fill(SECRETO);
  await clave(page).fill(CLAVE);

  // **Lo escrito para cifrar no aparece en la otra mitad.** Es la razón de que
  // sean dos mitades montadas y no un componente al que se le cambia la acción:
  // con uno solo, React conserva el estado y el secreto en claro saldría dentro de
  // «El texto cifrado», con su clave puesta.
  await conmutador(page, "Descifrar").click();
  await expect(page.getByLabel("El texto cifrado")).toBeVisible();
  await expect(page.getByLabel("El texto cifrado")).toHaveValue("");
  await expect(clave(page)).toHaveValue("");
  await page.getByLabel("El texto cifrado").fill("ESF1.a-medias");

  // Y al volver sigue todo donde estaba, en las dos.
  await conmutador(page, "Cifrar").click();
  await expect(page.getByLabel("Qué quieres cifrar")).toHaveValue(SECRETO);
  await expect(clave(page)).toHaveValue(CLAVE);
  await conmutador(page, "Descifrar").click();
  await expect(page.getByLabel("El texto cifrado")).toHaveValue("ESF1.a-medias");

  // **Un solo conmutador en el documento, no uno por mitad.** Con dos, la
  // selección no puede deslizarse nunca: se pulsa uno y aparece el otro ya puesto.
  await expect(page.locator('[role="tablist"][aria-label="Qué hacer"]')).toHaveCount(1);

  expect(errores, errores.join(" | ")).toEqual([]);
});

test("el botón de cifrar no se puede pulsar sin lo que hace falta", async ({ page }) => {
  await page.goto("/");
  await aCifrar(page);
  const boton = accion(page, "Cifrar");

  await expect(boton).toBeDisabled();

  await page.getByLabel("Qué quieres cifrar").fill("algo");
  await expect(boton).toBeDisabled(); // todavía falta la clave

  await clave(page).fill("una clave");
  await expect(boton).toBeEnabled();
});

test("el medidor valora la clave mientras se teclea", async ({ page }) => {
  await page.goto("/");
  await aCifrar(page);

  await clave(page).fill("1234");
  await expect(page.locator(".medidor:visible")).toHaveAttribute("data-nivel", "0", { timeout: 10_000 });
  await expect(page.getByText("Muy débil")).toBeVisible();

  await clave(page).fill("caballo grapa batería correcto");
  await expect(page.locator(".medidor:visible")).not.toHaveAttribute("data-nivel", "0");
});

test("genera contraseñas y avisa de las que rompen una URL", async ({ page }) => {
  await page.goto("/");
  await seccion(page, "Generar").click();

  const resultado = page.locator(".resultado:visible");
  await expect(resultado).toBeVisible({ timeout: 20_000 });

  const hex = (await resultado.innerText()).trim();
  expect(hex).toMatch(/^[0-9a-f]+$/);
  // La longitud se pide en caracteres, y sale la que se pide.
  expect(hex.length).toBe(32);
  await expect(page.locator(".nota", { hasText: "Segura dentro de una URL" })).toBeVisible();

  // Otra distinta.
  await page.getByRole("button", { name: "Generar otra" }).click();
  await expect(resultado).not.toHaveText(hex);

  // Y el alfabeto con símbolos avisa, que es el que rompe cadenas de conexión.
  await page.getByRole("tab", { name: "Con símbolos" }).click();
  await expect(page.locator(".aviso:visible")).toContainText("URL");
});

test("cifra una tanda de ficheros", async ({ page }) => {
  await page.goto("/");
  await aCifrar(page);

  await page.getByRole("tab", { name: "Ficheros" }).click();
  await page.locator(".soltar:visible").click(); // el diálogo del sistema

  await expect(page.locator(".lista-ficheros li:visible").first()).toBeVisible({ timeout: 10_000 });
  const cuantos = await page.locator(".lista-ficheros li:visible").count();
  expect(cuantos).toBeGreaterThan(0);

  await clave(page).fill(CLAVE);
  await accion(page, "Cifrar").click();

  await expect(page.locator(".exito:visible")).toBeVisible({ timeout: 30_000 });
  await expect(page.locator(".exito:visible")).toContainText("listo");
});

test("el historial enseña lo hecho y se puede vaciar", async ({ page }) => {
  await page.goto("/");
  await aCifrar(page);

  await page.getByLabel("Qué quieres cifrar").fill("algo que dejará rastro");
  await clave(page).fill(CLAVE);
  await accion(page, "Cifrar").click();
  await expect(page.locator(".resultado:visible")).toBeVisible({ timeout: 20_000 });

  await seccion(page, "Historial").click();
  await expect(page.locator(".historial li:visible").first()).toBeVisible();

  // Y dice dónde vive, para que no haya que fiarse de la palabra de nadie.
  // **Se pide la nota del historial, no un texto suelto.** Desde que la aplicación
  // abre en la bóveda, esa sección está montada —se esconden, no se desmontan— y
  // dentro dice «…no se guarda en ninguna parte», que casa con lo mismo: el síntoma
  // es un «strict mode violation» que no se parece a la causa.
  await expect(page.locator(".contenido .nota.seleccionable:visible")).toContainText("Se guarda en");

  await vaciarElHistorial(page);
  await expect(page.getByText("Todavía no has hecho nada.")).toBeVisible();
});

/** Dos clics, y **entre los dos se espera al rótulo nuevo**: seguidos caen en el mismo render. */
async function vaciarElHistorial(page: Page) {
  await accion(page, "Vaciar el historial…").click();
  // Con el primero no se ha borrado nada, que es de lo que se trata.
  await expect(accion(page, "Sí, vaciar el historial")).toBeVisible();
  await expect(page.locator(".historial li:visible").first()).toBeVisible();
  await accion(page, "Sí, vaciar el historial").click();
}

test("avisa de la versión nueva, y se puede quitar de en medio", async ({ page }) => {
  const errores = vigilarConsola(page);
  await page.goto("/");

  // Se pide desde Ajustes, que recorre el mismo camino que la comprobación del
  // arranque en la aplicación de verdad. Aquí no se comprueba sola al abrir: en
  // desarrollo eso saldría a la red en cada recarga.
  //
  // Y no se afirma que la banda no esté antes de pedirlo: el servidor de
  // desarrollo es uno solo para todas las pruebas y se acuerda de la novedad que
  // encontró la anterior, así que al recargar puede salir sola. Eso es correcto
  // en la aplicación; aquí solo haría la prueba dependiente del orden.
  await seccion(page, "Ajustes").click();
  await page.getByRole("tab", { name: "General" }).click();
  await page.getByRole("button", { name: "Buscar ahora" }).click();

  const banda = page.locator(".novedad");
  await expect(banda).toBeVisible({ timeout: 20_000 });
  await expect(banda).toContainText("9.9.9");

  // El aviso no puede confundirse con los avisos del propio trabajo, que llevan
  // la clase «aviso» y hablan de lo que se está cifrando.
  //
  // Acotado a la banda: desde la 2.14.0, Ajustes tiene su propio aviso —el de que
  // los iconos salen a la red— y es legítimo que esté ahí. Lo que esta prueba
  // vigila es que **la banda de versión** no sea uno de ésos.
  await expect(banda.locator(".aviso")).toHaveCount(0);

  await banda.getByRole("button", { name: "Ahora no" }).click();
  await expect(banda).toHaveCount(0);

  // **Y lo que se ha quitado de en medio no vuelve solo.**
  //
  // La novedad entra por tres caminos y dos son pasivos: el aviso que manda la comprobación
  // de fondo y la pregunta de «¿hay algo pendiente?» al montar. Una respuesta pedida
  // **antes** del clic puede llegar **después**, y entonces la banda se reabre sola: la
  // persona la cierra y reaparece sin que haya tocado nada.
  //
  // Esto no era teórico. Pasaba **solo en la máquina de la publicación** —aquí todo llega
  // antes del clic— y tiró dos intentos de publicar la 2.65 con el resto en verde. Así que
  // la prueba **provoca el aviso tardío** en vez de esperar a tener suerte: `_novedad` lo
  // manda cuando se le pide, y solo existe tras la etiqueta `dev`.
  const avisado = await page.request.post("/api/_novedad");
  expect(avisado.ok(), await avisado.text()).toBe(true);
  // Un momento para que el aviso cruce el flujo de eventos: si la guarda no estuviera, la
  // banda ya estaría abierta otra vez.
  await page.waitForTimeout(500);
  await expect(banda).toHaveCount(0);

  // Pero pedirlo a mano **sí** la vuelve a enseñar: un gesto de la persona no es un aviso
  // que llega tarde, y lo contrario sería esconderle lo que acaba de pedir.
  await page.getByRole("button", { name: "Buscar ahora" }).click();
  await expect(banda).toBeVisible({ timeout: 20_000 });

  expect(errores, errores.join(' | ')).toEqual([]);
});

// **Y en Linux, la banda avisa del diálogo de la contraseña antes de que salga** (ADR 0062).
//
// Desde que una copia instalada con un paquete se actualiza sola, instalar saca el diálogo de
// `pkexec`. Decirlo después no sirve de nada: lo sensato al ver un diálogo de contraseña que
// nadie ha anunciado es cancelarlo, y cancelarlo deja la actualización sin hacer — es la misma
// regla que el aviso del llavero en macOS.
//
// Esta máquina no tiene `pkexec` ni viene de ningún paquete, así que el estado lo monta
// `_novedad?autorizacion=si`, que solo existe tras la etiqueta `dev`. Sin esa costura esta
// frase no la miraría nadie hasta verla —o no verla— en una máquina de verdad, que es como
// estaba apuntado en deuda.md.
test("en Linux la banda avisa de que pedirá la contraseña", async ({ page }) => {
  const errores = vigilarConsola(page);
  await page.goto("/");

  // **Esta prueba ya no pasa por la red**, y conviene saber por qué estaba así.
  // Antes montaba la novedad con «Buscar ahora» —o sea api.github.com— y descargaba
  // **el adjunto de verdad de la última publicación**, unos cuantos megas por tema y
  // por tanda. Pasaba casi siempre; falló el 2026-11-20 en el tema oscuro con la
  // puerta de una publicación detrás, y un fallo de red no se arregla volviendo a
  // correrlo. Con `?local=si` la novedad apunta a este mismo servidor, que sirve unos
  // bytes con **su resumen de verdad**: `Descargar` lo comprueba mientras baja, así
  // que lo que se ejercita sigue siendo el camino entero —pedir, contar el avance,
  // comprobar la suma y renombrar—, sin un segundo de red.
  // **Qué le pasa a la llamada que baja**, para el día que esto vuelva a caer.
  // Saber que la banda se quedó en «Descargando… 0 %» dice que la promesa no
  // volvió, pero no si Go llegó a arrancar: entre el navegador y Go está el
  // proxy de Vite, y ahí se puede quedar una petición sin que nadie se entere.
  const laBajada: string[] = [];
  page.on("request", (p) => {
    if (p.url().includes("DescargarActualizacion")) laBajada.push("pedida");
  });
  page.on("response", (r) => {
    if (r.url().includes("DescargarActualizacion")) laBajada.push(`contestó ${r.status()}`);
  });
  page.on("requestfailed", (p) => {
    if (p.url().includes("DescargarActualizacion"))
      laBajada.push(`falló: ${p.failure()?.errorText ?? "sin motivo"}`);
  });

  const avisado = await page.request.post("/api/_novedad?local=si&autorizacion=si");
  expect(avisado.ok(), await avisado.text()).toBe(true);
  const banda = page.locator(".novedad");
  await expect(banda).toBeVisible();

  // El botón promete instalar y reiniciar...
  await expect(banda.getByRole("button", { name: "Descargar" })).toBeVisible();
  await banda.getByRole("button", { name: "Descargar" }).click();

  // **Y si no llega, que diga en qué tramo se quedó** (2026-12-01). Esta prueba
  // cayó dos veces —una en una tanda de aquí y otra en la puerta de la
  // publicación, que se llevó la 2.85.0 por delante— y las dos veces lo único
  // que decía era «element(s) not found» tras veinte segundos: eso no distingue
  // «la descarga no arrancó» de «arrancó y no terminó», que son dos fallos
  // distintos. Suelta siempre pasa; sólo cae dentro de la tanda completa, y el
  // tramo ciego está dentro de Go, que es lo único que sabe por dónde va.
  //
  // **Una sola espera, y el reparto se cuenta al fallar.** La primera versión de
  // esto esperaba antes a la barra de progreso, y mutarla enseñó que aquí la
  // descarga termina tan deprisa que esa barra puede no llegar a verse: habría
  // sido cambiar un intermitente por otro.
  try {
    await expect(banda.getByRole("button", { name: "Instalar y reiniciar" })).toBeVisible({
      timeout: 20_000,
    });
  } catch {
    const texto = (await banda.innerText().catch(() => "(no se pudo leer)")).replace(/\n/g, " · ");
    const botones = await banda.getByRole("button").allInnerTexts().catch(() => []);
    const bajando = await banda.locator(".barra-progreso").isVisible().catch(() => false);
    throw new Error(
      `la banda no llegó a ofrecer «Instalar y reiniciar». ` +
        `${bajando ? "La descarga había empezado y no terminó" : "La descarga no se veía empezada"} · ` +
        `banda: «${texto}» · botones: [${botones.join(", ")}] · ` +
        `la llamada que baja: [${laBajada.join(" → ") || "ni se pidió"}]`,
    );
  }

  // ...y el texto dice lo que va a pasar antes de que pase.
  await expect(banda.locator(".dice")).toContainText("te pedirá la contraseña");

  expect(errores, errores.join(" | ")).toEqual([]);
});

// **La banda sale de «Descargando…» aunque el último aviso no llegue** (2026-12-16).
//
// Es el intermitente que tiró la 2.85.0 y que sólo caía con la máquina cargada. Que la
// descarga ha terminado lo dicen dos canales —el evento `descarga` con `hecho` y la vuelta
// de la llamada— **sin orden entre sí**, y la banda sólo hacía caso al primero: si la
// llamada volvía antes, ya nadie escuchaba y se quedaba en «0 %» para siempre. Esperar a
// que la carga lo provoque es lo que lo dejó abierto dos semanas, así que aquí **se fuerza**:
// ese evento no llega nunca.
test("la banda ofrece instalar aunque el aviso de que ha terminado no llegue", async ({ page }) => {
  await page.addInitScript(() => {
    const deVerdad = EventSource.prototype.addEventListener;
    (window as unknown as { sordos: number }).sordos = 0;
    EventSource.prototype.addEventListener = function (this: EventSource, ...args: unknown[]) {
      if (args[0] === "descarga") {
        (window as unknown as { sordos: number }).sordos++;
        return;
      }
      return (deVerdad as (...a: unknown[]) => void).apply(this, args);
    } as typeof deVerdad;
  });
  const errores = vigilarConsola(page);
  await page.goto("/");
  const avisado = await page.request.post("/api/_novedad?local=si&autorizacion=si");
  expect(avisado.ok(), await avisado.text()).toBe(true);

  const banda = page.locator(".novedad");
  await banda.getByRole("button", { name: "Descargar" }).click();
  await expect(banda.getByRole("button", { name: "Instalar y reiniciar" })).toBeVisible();

  // Y que el corte estaba puesto donde se escucha: sin esto, el día que la ventana oiga la
  // descarga por otro camino, esta prueba pasaría sin haber cortado nada.
  expect(await page.evaluate(() => (window as unknown as { sordos: number }).sordos)).toBe(1);
  expect(errores, errores.join(" | ")).toEqual([]);
});

test("el interruptor de Ajustes se queda como se deja", async ({ page }) => {
  const errores = vigilarConsola(page);
  await page.goto("/");

  // El fichero de preferencias del servidor de desarrollo es de verdad y dura
  // entre tandas, así que la prueba **se prepara su propio punto de partida** en
  // vez de darlo por hecho: una tanda interrumpida a mitad lo deja apagado y a
  // partir de ahí fallaría siempre.
  await page.evaluate(() =>
    fetch("/api/GuardarPreferencias", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify([{ buscarActualizaciones: true }]),
    }),
  );
  await page.reload();

  await seccion(page, "Ajustes").click();
  await page.getByRole("tab", { name: "General" }).click();
  const interruptor = page.getByRole("checkbox", { name: /versión nueva/ });
  await expect(interruptor).toBeChecked();

  // Apagarlo es lo que corta la única salida a la red del programa, así que
  // tiene que sobrevivir a cerrar y abrir la ventana.
  await interruptor.uncheck();
  await page.reload();
  await seccion(page, "Ajustes").click();
  await page.getByRole("tab", { name: "General" }).click();
  await expect(page.getByRole("checkbox", { name: /versión nueva/ })).not.toBeChecked();

  // Y se deja como estaba, que el fichero de preferencias es de verdad y lo
  // comparten las demás pruebas.
  await page.getByRole("checkbox", { name: /versión nueva/ }).check();

  expect(errores, errores.join(' | ')).toEqual([]);
});

/**
 * **El freno de las llaves de acceso está en Ajustes y viene encendido** (ADR 0048).
 *
 * Es la única pieza de toda la fase que se puede usar cuando algo se rompe, así que
 * lo que hay que comprobar no es que la casilla exista: es que **viene puesta de
 * fábrica** —que es como se decidió publicarla— y que **apagarla sobrevive a cerrar
 * la ventana**, porque un freno que se suelta al reiniciar no sirve para lo que está.
 */
test("las llaves de acceso se pueden apagar en Ajustes, y se quedan apagadas", async ({ page }) => {
  const errores = vigilarConsola(page);
  await page.goto("/");

  // **Se prepara su punto de partida, y aquí no es una precaución: es la regla del
  // cero mordiendo.** La prueba de arriba guarda las preferencias **a medias** —solo
  // `buscarActualizaciones`, a propósito, para ejercitar esa trampa— y eso llega con
  // todos los demás campos a `false`, así que **apaga las llaves de acceso**. Es el
  // lado seguro de equivocarse y está decidido así, pero significa que este valor de
  // fábrica no se puede dar por hecho.
  //
  // **Y por qué pasaba aquí y caía en GitHub**, que es la parte que no se adivina:
  // la prueba de arriba, después del guardado a medias, hace `check()` y React manda
  // las preferencias **enteras con lo que tenga en memoria**. Si las había leído antes
  // del guardado a medias, las restaura sin querer; si las lee después, las manda ya
  // apagadas. O sea, **depende de qué lectura gana la carrera** —la misma de
  // `cambiosHechos`—, y eso lo decide lo rápida que sea la máquina. Reproducido aquí
  // forzando el guardado a medias: Go contesta `false` y el síntoma es idéntico al de
  // GitHub, un `<input checked>` en el HTML con el estado real en `unchecked`, porque
  // React deja el atributo del primer render y cambia solo la propiedad.
  //
  // Se leen y se vuelven a guardar **enteras**, que es lo que hace la ventana: un
  // objeto a medias aquí volvería a apagar media pantalla.
  await page.evaluate(async () => {
    const leer = await fetch("/api/VerPreferencias", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: "[]",
    });
    const prefs = (await leer.json()) as Record<string, unknown>;
    await fetch("/api/GuardarPreferencias", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify([{ ...prefs, llavesDeAccesoEnElNavegador: true }]),
    });
  });
  await page.reload();
  await seccion(page, "Ajustes").click();
  await page.getByRole("tab", { name: "Navegador" }).click();

  const llaves = page.getByRole("checkbox", { name: /llaves de acceso/ });
  await expect(llaves).toBeChecked();

  await llaves.uncheck();
  await page.reload();
  await seccion(page, "Ajustes").click();
  await page.getByRole("tab", { name: "Navegador" }).click();
  await expect(page.getByRole("checkbox", { name: /llaves de acceso/ })).not.toBeChecked();

  // Como el de arriba: el fichero de preferencias lo comparten las demás pruebas.
  await page.getByRole("checkbox", { name: /llaves de acceso/ }).check();
  await expect(page.getByRole("checkbox", { name: /llaves de acceso/ })).toBeChecked();

  expect(errores, errores.join(' | ')).toEqual([]);
});

/**
 * ordenar manda una orden como la mandaría el menú del sistema.
 *
 * Se reintenta porque el flujo de eventos del servidor de desarrollo solo llega
 * a quien ya está conectado: una orden emitida en el instante entre cargar la
 * página y engancharse se pierde. En la aplicación de verdad no puede pasar
 * —para pulsar un menú la ventana ya tiene que estar abierta—, así que esto es
 * una cautela de la prueba, no un remiendo del programa.
 */
async function ordenar(page: Page, que: string) {
  await page.evaluate(
    (q) =>
      fetch("/api/Ordenar", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify([q]),
      }),
    que,
  );
}

/**
 * pegarDesdeElMenu es lo mismo para «Pegar», que va por su propia puerta porque
 * el texto lo lee Go: el navegador no puede mirar el portapapeles del sistema.
 */
async function pegarDesdeElMenu(page: Page, texto: string) {
  await page.evaluate(
    (t) =>
      fetch("/api/OrdenarPegar", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify([t]),
      }),
    texto,
  );
}

test("el menú del sistema cambia de pantalla y edita el campo con el foco", async ({ page }) => {
  const errores = vigilarConsola(page);
  await page.goto("/");

  // El menú no se puede pulsar desde un navegador: lo dibuja el sistema. Lo que
  // sí se puede recorrer es el camino entero desde que Go manda la orden, que es
  // exactamente lo que hace el menú al pulsarlo.
  await expect
    .poll(async () => {
      await ordenar(page, "ir:generar");
      return seccion(page, "Generar").getAttribute("aria-current");
    }, { timeout: 15_000 })
    .toBe("page");

  await expect
    .poll(async () => {
      await ordenar(page, "ir:cifrar");
      return seccion(page, LA_SECCION).getAttribute("aria-current");
    }, { timeout: 15_000 })
    .toBe("page");

  // **Y «ir:descifrar» pone el conmutador** (Tanda C, 2026-12-14). Desde que las
  // dos son una sección, esa orden ya no cambia de pantalla: lo único que hace es
  // elegir la mitad. El menú del sistema la sigue mandando en su ⌘2, así que sin
  // esto el camino entero de ese atajo se quedaba sin nadie que lo mirara.
  await ordenar(page, "ir:descifrar");
  await expect(conmutador(page, "Descifrar")).toHaveAttribute("aria-selected", "true");
  await expect(page.getByLabel("El texto cifrado")).toBeVisible();
  await ordenar(page, "ir:cifrar");
  await expect(conmutador(page, "Cifrar")).toHaveAttribute("aria-selected", "true");

  // Seleccionar todo tiene que actuar sobre el campo que tiene el foco, que es
  // lo que Go no puede saber y por eso la orden se resuelve en la interfaz.
  const campo = page.getByLabel("Qué quieres cifrar");
  await campo.fill("un secreto cualquiera");
  await campo.focus();

  await expect
    .poll(async () => {
      await ordenar(page, "editar:seleccionar-todo");
      return page.evaluate(() => {
        const e = document.activeElement as HTMLTextAreaElement | null;
        return e && e.selectionEnd !== null && e.selectionStart !== null
          ? e.selectionEnd - e.selectionStart
          : 0;
      });
    }, { timeout: 15_000 })
    .toBe("un secreto cualquiera".length);

  expect(errores, errores.join(' | ')).toEqual([]);
});

test("un .esf de fichero abre descifrar en modo ficheros", async ({ page }) => {
  const errores = vigilarConsola(page);
  await page.goto("/");

  // Es lo que hace macOS al hacer doble clic en un .esf con Esfinge ya abierta:
  // no llega como argumento, llega por un evento. Antes se emitía y nadie lo
  // escuchaba, así que la ventana se quedaba como estaba.
  await expect
    .poll(async () => {
      await page.evaluate(() =>
        fetch("/api/AlAbrirCon", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(["/tmp/credenciales.env.esf"]),
        }),
      );
      // **Se mira el conmutador y no la fila** (Tanda C): desde que cifrar y
      // descifrar son una sola sección, que la fila esté activa no dice en cuál de
      // las dos mitades se ha abierto el fichero, que es justo lo que esta prueba
      // existe para comprobar. Es más estricta que antes, no menos.
      //
      // **Y se pregunta con `allTextContents`, que no espera.** El sondeo existe
      // para volver a mandar el evento, porque el primero se pierde si sale antes
      // de que la ventana escuche. Con `getAttribute` sobre el conmutador —que no
      // existe hasta que el evento llega— la primera vuelta **se quedaba esperando
      // dentro** y no había segunda: el bucle gastaba sus quince segundos en una
      // sola pasada. Antes no se veía porque lo que miraba era la fila de la barra
      // lateral, que está desde el principio y contesta `null` al instante.
      const elegidos = await page
        .locator('.contenido .panel:visible [role="tab"][aria-selected="true"]')
        .allTextContents();
      return elegidos.join(" ");
    }, { timeout: 15_000 })
    .toContain("Descifrar");

  await expect(page.locator(".lista-ficheros li:visible")).toContainText("credenciales.env.esf");

  expect(errores, errores.join(' | ')).toEqual([]);
});

test("un .esf que lleva un texto abre descifrar en modo texto, con la línea puesta", async ({ page }) => {
  const errores = vigilarConsola(page);
  await page.goto("/");
  await aCifrar(page);

  // Primero se fabrica uno de verdad: se cifra un texto y se guarda, que es
  // exactamente como aparece un .esf de esta clase en el disco de alguien.
  await page.getByLabel("Qué quieres cifrar").fill(SECRETO);
  await clave(page).fill(CLAVE);
  await accion(page, "Cifrar").click();

  const resultado = page.locator(".resultado:visible");
  await expect(resultado).toBeVisible({ timeout: 20_000 });
  const cifrado = (await resultado.innerText()).trim();

  const donde = await page.evaluate(async (contenido) => {
    const r = await fetch("/api/GuardarTexto", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(["secreto.esf", contenido]),
    });
    return (await r.json()) as string;
  }, cifrado);
  expect(donde).toBeTruthy();

  // Y ahora se abre como lo abriría el Finder. Lo que tiene que salir no es la
  // pantalla de ficheros con otro fichero al lado: es el texto, para poder verlo.
  await expect
    .poll(async () => {
      await page.evaluate(async (ruta) => {
        await fetch("/api/AlAbrirCon", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify([ruta]),
        });
      }, donde);
      return page.getByRole("tab", { name: "Texto" }).getAttribute("aria-selected");
    }, { timeout: 15_000 })
    .toBe("true");

  await expect(page.getByLabel("El texto cifrado")).toHaveValue(cifrado);

  // Y se descifra desde ahí, que es lo que se quería hacer al abrirlo.
  await clave(page).fill(CLAVE);
  await accion(page, "Descifrar").click();
  await expect(page.locator(".resultado:visible")).toHaveText(SECRETO, { timeout: 20_000 });

  expect(errores, errores.join(' | ')).toEqual([]);
});

/**
 * El fondo que pinta la ventana.
 *
 * Normalmente lo pinta el `body`. **Donde el marco lo dibuja Esfinge va
 * transparente a propósito** —es lo que permite que el CSS redondee las
 * esquinas, ADR 0073— y quien pinta es `.ventana`. La regla que se vigila no
 * cambia: **la ventana pinta su fondo y por debajo del contenido no se ve nunca
 * el escritorio**; lo que cambia es qué pieza lo hace.
 */
async function fondoDeLaVentana(page: Page): Promise<string> {
  return page.evaluate(() => {
    const opaco = (c: string | undefined) =>
      !!c && c !== "transparent" && !c.endsWith(", 0)");
    const v = document.querySelector(".ventana");
    const deLaVentana = v ? getComputedStyle(v).backgroundColor : undefined;
    return opaco(deLaVentana) ? deLaVentana! : getComputedStyle(document.body).backgroundColor;
  });
}

test("sin el vidrio del sistema la ventana se pinta como siempre", async ({ page }) => {
  const errores = vigilarConsola(page);
  await page.goto("/");

  // El servidor de desarrollo no da vidrio, igual que Linux o un Windows sin
  // Mica. Ahí el fondo lo tiene que seguir pintando el CSS de siempre: un body
  // transparente sin nada detrás no enseña el escritorio, enseña un agujero.
  await expect(page.locator(".lateral")).toBeVisible();
  await expect(page.locator("html")).not.toHaveAttribute("data-vidrio", "si");

  const fondo = await fondoDeLaVentana(page);
  expect(fondo).not.toBe("rgba(0, 0, 0, 0)");
  expect(fondo).not.toBe("transparent");

  expect(errores, errores.join(' | ')).toEqual([]);
});

test("con vidrio, nada se pinta por delante del material del sistema", async ({ page }) => {
  const errores = vigilarConsola(page);
  await page.goto("/");
  await expect(page.locator(".lateral")).toBeVisible();

  // El servidor de desarrollo nunca da vidrio, así que se pone el atributo a
  // mano: lo que se prueba es el CSS que cuelga de él, no quién lo pone.
  await page.evaluate(() => document.documentElement.setAttribute("data-vidrio", "si"));

  // **La barra lateral no lleva fondo propio.** En macOS el material *es* el
  // fondo de la barra, y cualquier capa por delante lo apaga: ése fue el fallo
  // que se arrastró tres versiones, con un tinte que se bajó dos veces sin que
  // se notara nunca. Si alguien vuelve a poner un color aquí, que falle esto.
  const barra = await page.evaluate(
    () => getComputedStyle(document.querySelector(".lateral")!).backgroundColor,
  );
  expect(barra).toBe("rgba(0, 0, 0, 0)");

  // La columna de trabajo, al revés: opaca siempre. Ahí se lee y se teclea, y un
  // fondo que cambia con lo que haya detrás de la ventana no sirve.
  const zona = await page.evaluate(
    () => getComputedStyle(document.querySelector(".zona")!).backgroundColor,
  );
  expect(zona).not.toBe("rgba(0, 0, 0, 0)");
  expect(zona).not.toBe("transparent");

  expect(errores, errores.join(' | ')).toEqual([]);
});

test("la fila activa de la barra lateral no cambia al pasar el ratón", async ({ page }) => {
  const errores = vigilarConsola(page);
  await page.goto("/");
  await aCifrar(page);

  // La fila activa ya dice lo que tiene que decir con su color de selección;
  // pintarle otro encima al pasar por encima es decir dos cosas a la vez.
  //
  // Esto tiene prueba porque la causa era un empate de especificidad con la
  // regla general de «button:hover», y esos empates vuelven solos en cuanto
  // alguien añade una regla más abajo en el fichero.
  const activa = seccion(page, LA_SECCION);

  // **Se aparta el ratón y se espera antes de medir el reposo.** `aCifrar` llega aquí
  // pulsando esa misma fila, así que el puntero se queda encima y el fondo a medio
  // transicionar: medido ahí, «antes» es un color intermedio —un `oklab` con alfa— y
  // la prueba se cae comparándolo con el de después, que ya ha llegado.
  await page.mouse.move(600, 400);
  await page.waitForTimeout(300);

  const antes = await activa.evaluate((e) => getComputedStyle(e).backgroundColor);

  await activa.hover();
  await page.waitForTimeout(250);
  const despues = await activa.evaluate((e) => getComputedStyle(e).backgroundColor);
  expect(despues).toBe(antes);

  // Y en una que no está activa sí tiene que notarse, o el resaltado no existe.
  const otra = seccion(page, "Generar");
  const otraAntes = await otra.evaluate((e) => getComputedStyle(e).backgroundColor);
  await otra.hover();
  await page.waitForTimeout(250);
  const otraDespues = await otra.evaluate((e) => getComputedStyle(e).backgroundColor);
  expect(otraDespues).not.toBe(otraAntes);

  expect(errores, errores.join(' | ')).toEqual([]);
});

test("la contraseña generada se puede usar como clave, avisando de que no está guardada", async ({
  page,
}) => {
  const errores = vigilarConsola(page);
  await page.goto("/");

  await seccion(page, "Generar").click();

  // Se espera a que la contraseña deje de cambiar antes de leerla. En desarrollo
  // React monta los efectos dos veces —StrictMode—, así que el generador puede
  // producir una y sustituirla un instante después; leer sin más pilla a veces
  // la primera y compara contra la segunda. En la aplicación empaquetada esto no
  // pasa, pero la prueba corre en desarrollo.
  let generada = "";
  await expect
    .poll(async () => {
      const ahora = (await page.locator(".resultado:visible").innerText()).trim();
      const estable = ahora !== "" && ahora === generada;
      generada = ahora;
      return estable;
    }, { timeout: 15_000 })
    .toBe(true);
  expect(generada.length).toBeGreaterThan(16);

  await accion(page, "Usar como clave").click();

  await expect(seccion(page, LA_SECCION)).toHaveAttribute("aria-current", "page");
  await expect(clave(page)).toHaveValue(generada);

  // Una clave recién generada no está en ningún sitio, y eso se dice con todas
  // las letras. Pero **sigue habiendo un solo aviso**: sustituye al de siempre
  // en vez de sumarse, que dos avisos diciendo lo mismo se leen menos que uno.
  await expect(page.locator(".aviso:visible")).toHaveCount(1);
  await expect(page.locator(".aviso:visible")).toContainText("no está guardada");

  // Y al teclear encima ya es otra clave, así que vuelve el aviso de siempre.
  await clave(page).fill("una clave que me sé");
  await expect(page.locator(".aviso:visible")).toHaveCount(1);
  await expect(page.locator(".aviso:visible")).toContainText("Si pierdes la clave");

  expect(errores, errores.join(' | ')).toEqual([]);
});

test("se puede generar una clave desde la propia pantalla de cifrar", async ({ page }) => {
  const errores = vigilarConsola(page);
  await page.goto("/");
  await aCifrar(page);

  // Se escribe primero lo que se va a cifrar: sacar una clave **no puede
  // llevarse por delante el texto**. Es lo que pasaría si esto se resolviera
  // rehaciendo la pantalla en vez de aplicando la clave sobre la que hay.
  await page.getByLabel("Qué quieres cifrar").fill(SECRETO);

  await page.locator(".contenido div:not([hidden])").getByRole("button", { name: "Generar una" }).click();

  await expect(page.getByLabel("Qué quieres cifrar")).toHaveValue(SECRETO);

  await expect(clave(page)).not.toHaveValue("", { timeout: 20_000 });
  await expect(page.locator(".aviso:visible")).toContainText("no está guardada");

  // En descifrar la clave no se elige, se recuerda: ahí el botón no pinta nada.
  await aDescifrar(page);
  await expect(
    page.locator(".contenido div:not([hidden])").getByRole("button", { name: "Generar una" }),
  ).toHaveCount(0);

  expect(errores, errores.join(' | ')).toEqual([]);
});

test("cambiar de sección ya no borra lo escrito", async ({ page }) => {
  const errores = vigilarConsola(page);
  await page.goto("/");
  await aCifrar(page);

  // Era la deuda: se tecleaba el secreto, se iba uno a Generar a por una clave
  // —el camino que la propia aplicación propone con «Usar como clave»— y al
  // volver el campo estaba vacío, porque cada sección se desmontaba al salir.
  await page.getByLabel("Qué quieres cifrar").fill(SECRETO);
  await clave(page).fill(CLAVE);

  await seccion(page, "Generar").click();
  await seccion(page, "Historial").click();
  await seccion(page, LA_SECCION).click();

  await expect(page.getByLabel("Qué quieres cifrar")).toHaveValue(SECRETO);
  await expect(clave(page)).toHaveValue(CLAVE);

  // Y lo de cada pantalla se queda en la suya: el texto cifrado de descifrar no
  // aparece en cifrar ni al revés.
  await aDescifrar(page);
  await expect(page.getByLabel("El texto cifrado")).toHaveValue("");

  expect(errores, errores.join(' | ')).toEqual([]);
});

test("el historial se refresca al volver a entrar, no solo la primera vez", async ({ page }) => {
  const errores = vigilarConsola(page);
  await page.goto("/");

  // Desde que las secciones se quedan montadas, montarse pasa una sola vez. Sin
  // recargar al entrar, el historial enseñaría lo que había la primera vez que se
  // miró y no lo que se acaba de cifrar.
  //
  // La prueba **no da por buena la lista que encuentre**: el historial del
  // servidor de desarrollo es de verdad y lo comparten las demás pruebas, y
  // contar antes de que cargue da cero y engaña. Así que primero se cifra —para
  // asegurar que hay algo—, luego se vacía, y solo entonces las cuentas son
  // exactas.
  const cifrarUnaVez = async () => {
    await seccion(page, LA_SECCION).click();
    await page.getByLabel("Qué quieres cifrar").fill(SECRETO);
    await clave(page).fill(CLAVE);
    await accion(page, "Cifrar").click();
    await expect(page.locator(".resultado:visible")).toBeVisible({ timeout: 20_000 });
  };

  await cifrarUnaVez();

  await seccion(page, "Historial").click();
  await expect(page.locator(".historial li:visible").first()).toBeVisible({ timeout: 10_000 });
  await vaciarElHistorial(page);
  await expect(page.locator(".historial li:visible")).toHaveCount(0, { timeout: 10_000 });

  await cifrarUnaVez();

  await seccion(page, "Historial").click();
  await expect(page.locator(".historial li:visible")).toHaveCount(1, { timeout: 10_000 });

  expect(errores, errores.join(' | ')).toEqual([]);
});

// ------------------------------------------------- la marca (0021, y 0065)

test("la barra lateral lleva la versión al pie y nada más", async ({ page }) => {
  const errores = vigilarConsola(page);
  await page.goto("/");

  // **Arriba no hay nada** (ADR 0065): aquí vivían el lockup de Esfinge y la
  // firma «Webcafeína ▍ versión», y el cliente los quitó de los cuatro sistemas
  // el 2026-11-19. Se comprueba que no han vuelto, porque lo que se quita de una
  // pantalla vuelve solo en cuanto alguien echa de menos la marca.
  await expect(page.locator(".lateral .marca")).toHaveCount(0);
  await expect(page.locator(".lateral .firma")).toHaveCount(0);
  await expect(page.locator(".lateral")).not.toContainText("Webcafeína");

  // Y al pie, el número y nada más. Que esté aquí y no solo en Ajustes es lo
  // que evita tener que ir a buscarlo cuando algo va raro: es lo único de aquel
  // pie que servía para algo, y es la razón de que se eligiera esto y no
  // quitarlo todo.
  const version = page.locator(".lateral .version");
  await expect(version).toHaveText(/^\d+\.\d+\.\d+$/);

  // **Y son siete botones** —cinco hasta la bóveda, seis hasta las bóvedas de
  // proyecto (ADR 0050), ocho hasta «MCP» (ADR 0054) y **siete desde la Tanda C**,
  // que juntó cifrar y descifrar en una sola fila—. Todo el fichero de pruebas
  // localiza las secciones con «.lateral + getByRole("button")»: si la versión
  // fuera interactiva entraría en ese localizador y rompería de golpe media
  // suite. Por eso es texto, y por eso esto se cuenta.
  await expect(page.locator(".lateral").getByRole("button")).toHaveCount(7);

  expect(errores, errores.join(" | ")).toEqual([]);
});

test("donde la barra de título la dibuja el sistema, la nuestra no existe", async ({ page }) => {
  const errores = vigilarConsola(page);

  // **Se pide macOS por su nombre**, que desde la ADR 0073 es el único sistema
  // donde la barra la sigue dibujando el sistema. Esta prueba hacía `goto("/")`
  // y decía en su comentario «aquí el aspecto es el de esta máquina —Linux—,
  // donde la cabecera la pone el escritorio»: era cierto hasta que GNOME pasó a
  // dibujar la suya, y entonces se cayó. Es la regla de siempre —si una prueba
  // afirma algo sobre cómo se ve, nombra el sistema—, que esta se saltaba.
  await page.goto("/?sistema=darwin");

  // La barra está **en el marcado** de los cuatro sistemas a
  // propósito (ADR 0066), y lo que hay que comprobar es que escondida no está
  // por ninguna parte: un botón de cerrar la ventana que no cierra nada sería
  // peor que no tenerlo, y con `display: none` no entra ni en el árbol de
  // accesibilidad ni en la tabulación.
  await expect(page.locator(".barra-titulo")).toBeHidden();
  await expect(page.getByRole("button", { name: /la ventana$/ })).toHaveCount(0);

  expect(errores, errores.join(" | ")).toEqual([]);
});

test("la versión va al fondo, debajo de Ajustes", async ({ page }) => {
  const errores = vigilarConsola(page);
  await page.goto("/");

  // Lo sostiene el «margin-top: auto» del grupo de abajo. Comparar las
  // posiciones es la única forma de comprobar que sigue haciendo su trabajo:
  // el orden en el DOM no dice dónde acaba pintado.
  const ajustes = await seccion(page, "Ajustes").boundingBox();
  const version = await page.locator(".lateral .version").boundingBox();
  expect(version!.y).toBeGreaterThan(ajustes!.y);

  expect(errores, errores.join(" | ")).toEqual([]);
});

test("sobre el oro de la fila activa escribe la piedra, no el blanco", async ({ page }) => {
  const errores = vigilarConsola(page);
  // **La base, por su nombre.** Lo que se mide es la regla de la ADR 0021 —oro
  // de relleno y piedra encima—, y eso es de la base y de Windows; en macOS y en
  // GNOME la fila es gris y el oro va en el icono. Sin pedirla, esto medía lo
  // que contestara Go, que en esta máquina es GNOME.
  await page.goto("/?sistema=base");

  // El instinto de cualquiera que toque esto es poner texto blanco encima, que
  // es lo que hacía cuando el acento era el azul del sistema. Sobre el oro, el
  // blanco da 1,68:1. El test de Go mide los tokens; esto mide lo que se pinta.
  const activa = page.locator('.lateral nav button[aria-current="page"]');
  const estilo = await activa.evaluate((el) => {
    const c = getComputedStyle(el);
    return { fondo: c.backgroundColor, texto: c.color };
  });

  const claro = (c: string) => {
    const [r, g, b] = c.match(/\d+/g)!.map(Number);
    return (0.2126 * r + 0.7152 * g + 0.0722 * b) / 255;
  };
  // El fondo tiene que ser claro —el oro lo es— y el texto oscuro encima.
  expect(claro(estilo.fondo)).toBeGreaterThan(0.5);
  expect(claro(estilo.texto)).toBeLessThan(0.35);

  expect(errores, errores.join(" | ")).toEqual([]);
});

// **«La base» se pide por su nombre** (`?sistema=base`), y eso es nuevo.
//
// Antes era la cadena vacía, o sea «no pidas nada» — y en esta máquina
// `Plataforma()` contesta `linux`, así que **ese caso llevaba midiendo GNOME** y
// nadie lo sabía. Sólo se vio el día que GNOME dejó de parecerse a la base: falló
// «la base» enseñando un gris de Yaru. La base es un aspecto de verdad —es lo que
// se ve si Go no contesta, y lo que importa el panel de la extensión—, así que lo
// que faltaba era poder pedirla.
//
// **Ningún botón cambia de tamaño al pasar el puntero.**
//
// Es una familia entera, no un caso: una hoja de sistema viste un botón por su clase
// y otra regla de la misma hoja —la del estado -hover— repite una medida que ya
// estaba puesta, con un peso mayor. Entonces el botón **se encoge al acercar el
// ratón**, que es justo lo que el cliente vio en su Mac con «Salir del proyecto»:
// 36 px en reposo y 24 al pasar por encima, porque ese botón es a la vez una cápsula
// de la barra y un `.discreto`, y la regla de `:hover` del discreto pesa más.
//
// Se mide **cada botón visible de la pantalla**, no uno elegido a mano: lo que falla
// aquí es siempre el que nadie estaba mirando. Y se mira el alto **y el ancho**,
// porque un relleno repetido en el estado hace lo mismo a lo ancho.
for (const sistema of ["base", "windows", "darwin", "linux"]) {
  const nombre = sistema === "base" ? "la base" : sistema;
  test(`ningún botón cambia de tamaño al pasar el puntero en ${nombre}`, async ({ page }) => {
    const errores = vigilarConsola(page);
    await page.goto(`/?sistema=${sistema}`);
    await expect(page.locator(".lateral")).toBeVisible();

    // **Y uno de prueba en la barra**, con las dos clases que se dan a la vez en la
    // barra de un proyecto: ahí es donde apareció, y montar un proyecto entero para
    // comprobarlo costaría medio minuto por sistema. Es un elemento de usar y tirar,
    // como el que se usa para preguntarle al motor por el valor de un token.
    await page.evaluate(() => {
      const barra = document.querySelector(".zona .herramientas");
      if (!barra) return;
      const b = document.createElement("button");
      b.className = "discreto salir-proyecto";
      b.textContent = "Salir del proyecto";
      b.dataset.desechable = "si";
      barra.append(b);
    });

    const botones = page.locator("button:visible");
    const cuantos = await botones.count();
    const malos: string[] = [];
    for (let i = 0; i < cuantos; i++) {
      const b = botones.nth(i);
      const antes = await b.evaluate((e) => {
        const r = e.getBoundingClientRect();
        return { alto: r.height, ancho: r.width };
      });
      await b.hover({ force: true }).catch(() => {});
      const despues = await b.evaluate((e) => {
        const r = e.getBoundingClientRect();
        return { alto: r.height, ancho: r.width };
      });
      if (Math.abs(antes.alto - despues.alto) > 0.5 || Math.abs(antes.ancho - despues.ancho) > 0.5) {
        const quien = await b.evaluate(
          (e) => `${e.className || e.tagName}«${(e.textContent || "").trim().slice(0, 20)}»`,
        );
        malos.push(
          `${quien}: ${Math.round(antes.ancho)}×${Math.round(antes.alto)} → ` +
            `${Math.round(despues.ancho)}×${Math.round(despues.alto)}`,
        );
      }
    }
    expect(malos, `en ${nombre} cambian de tamaño al pasar: ${malos.join(" | ")}`).toEqual([]);

    await page.evaluate(() => document.querySelector("[data-desechable]")?.remove());
    expect(errores, errores.join(" | ")).toEqual([]);
  });
}

// **La ventana llega al fondo en los cuatro sistemas.**
//
// Esto no es cosmético y costó tres versiones publicadas. `.barra-titulo` va con
// `display: none` donde la dibuja el sistema, y **un elemento con `display: none` sale
// del grid**: la barra lateral y el contenido dejaban de ser los hijos segundo y
// tercero y caían en la fila `auto`, o sea **de la altura de su contenido**, con la
// fila `1fr` llevándose el resto de la ventana vacía. En la base y en GNOME la barra
// lateral llegaba a 513 de 680; en macOS, a 460.
//
// **En Windows no pasaba**, porque su hoja ya les ponía `grid-row: 2` a mano — y eso
// es lo que lo escondió: estaba mal justo donde nadie estaba mirando, y bien donde sí.
// Salió al medir macOS el 2026-11-20, con la 2.70.0, la 2.71.0 y la 2.72.0 ya
// publicadas.
//
// Se mide **el fondo de la barra lateral contra el de la ventana**, que es la pregunta
// de verdad; mirar la altura de `.ventana` habría pasado en verde, porque ésa siempre
// medía 680.
for (const sistema of ["base", "windows", "darwin", "linux"]) {
  const nombre = sistema === "base" ? "la base" : sistema;
  test(`la ventana llega al fondo en ${nombre}`, async ({ page }) => {
    const errores = vigilarConsola(page);
    await page.setViewportSize({ width: 980, height: 680 });
    await page.goto(`/?sistema=${sistema}`);
    await expect(page.locator(".lateral")).toBeVisible();

    const medidas = await page.evaluate(() => {
      const lateral = document.querySelector(".lateral")!.getBoundingClientRect();
      const zona = document.querySelector(".zona")!.getBoundingClientRect();
      const ventana = document.querySelector(".ventana")!.getBoundingClientRect();
      return { lateral: lateral.bottom, zona: zona.bottom, ventana: ventana.bottom };
    });
    expect(
      Math.round(medidas.lateral),
      `en ${nombre} la barra lateral acaba en ${medidas.lateral} y la ventana en ${medidas.ventana}`,
    ).toBe(Math.round(medidas.ventana));
    expect(Math.round(medidas.zona)).toBe(Math.round(medidas.ventana));

    expect(errores, errores.join(" | ")).toEqual([]);
  });
}

// **Y la marca en la barra lateral, en los cuatro sistemas.**
//
// La de arriba mide **la base**, y por eso no vio lo que pasó el 2026-11-20: la hoja
// de macOS le quitaba el relleno a las filas con una regla que pesa más que la de la
// base que pinta la elegida, así que **la barra lateral salía entera gris y sin decir
// dónde estabas**. Es el mismo fallo que en Windows con `button.principal`: una regla
// general de un sistema pisa a las variantes de la base. Lo vio una captura; esto lo
// mide, y vale para las dos hojas que quedan.
//
// **Dónde va el oro no es igual en todas partes** (ADR 0068). En tres sistemas lo
// lleva la fila elegida, rellena; en macOS la fila es gris y **lo llevan los iconos**,
// que es la gramática de macOS 27 y lo que el cliente eligió sobre capturas. Así que
// lo que se afirma es «la marca está en la barra lateral», mirando en cada sistema
// donde le toca — y en macOS se comprueba además que la fila **no** es de oro, que es
// la mitad que se podría perder sin que nadie se enterara.
for (const sistema of ["base", "windows", "darwin", "linux"]) {
  const nombre = sistema === "base" ? "la base" : sistema;
  // **En macOS y en GNOME el oro va en los iconos y la fila es gris**: en macOS
  // es la gramática de macOS 27 (ADR 0068) y en GNOME, que una barra lateral de
  // libadwaita no se colorea (ADR 0070). En Windows y en la base, la fila.
  const enLosIconos = sistema === "darwin" || sistema === "linux";

  test(`la marca está en la barra lateral en ${nombre}`, async ({ page }) => {
    const errores = vigilarConsola(page);
    await page.goto(`/?sistema=${sistema}`);

    const activa = page.locator('.lateral nav button[aria-current="page"]');
    await expect(activa).toBeVisible();

    // **Contra el token y no contra un color escrito aquí**: el oro cambia de paleta
    // en paleta y lo que se afirma es que ahí se pinta la marca, no un hexadecimal.
    // Con un elemento de usar y tirar, que es la única forma de preguntarle al motor
    // por el valor resuelto de una variable.
    const token = (n: string) =>
      page.evaluate((v) => {
        const d = document.createElement("i");
        d.style.backgroundColor = `var(${v})`;
        document.body.append(d);
        const c = getComputedStyle(d).backgroundColor;
        d.remove();
        return c;
      }, n);

    // **Se compara el color y no la opacidad**, porque cada sistema elige cuánto oro
    // pone: en Fluent la fila elegida es el oro **al 18 %** con su barra de acento al
    // lado, y en la base es el oro entero.
    const rgb = (c: string) => c.match(/\d+/g)!.slice(0, 3).join(",");

    if (enLosIconos) {
      // **El icono de la fila, que es hijo directo.** La fila elegida es la de la
      // bóveda desde que la aplicación abre ahí, y ésa lleva **dos**: el suyo y el
      // candado que dice si está abierta, dentro de `.estado-boveda`.
      const icono = await activa
        .locator("> .icono")
        .evaluate((el) => getComputedStyle(el).color);
      const oroLateral = await token("--oro-lateral");
      expect(rgb(icono), `en ${nombre} el icono de la fila elegida es ${icono}`).toBe(
        rgb(oroLateral),
      );

      // Y la otra mitad: la fila **no** lleva el relleno. Sin esto, devolver macOS al
      // oro de la fila dejaría esta prueba en verde con el aspecto cambiado.
      const fondo = await activa.evaluate((el) => getComputedStyle(el).backgroundColor);
      const relleno = await token("--relleno");
      expect(rgb(fondo), `en ${nombre} la fila elegida es ${fondo}`).not.toBe(rgb(relleno));
    } else {
      const fondo = await activa.evaluate((el) => getComputedStyle(el).backgroundColor);
      const relleno = await token("--relleno");
      expect(
        rgb(fondo),
        `en ${nombre} la fila elegida es ${fondo} y el relleno de la marca es ${relleno}`,
      ).toBe(rgb(relleno));
    }

    expect(errores, errores.join(" | ")).toEqual([]);
  });
}

test("el foco de un campo se sigue viendo con el acento dorado", async ({ page }) => {
  const errores = vigilarConsola(page);
  // **La base, pedida por su nombre.** Lo que se mide aquí es el filete con halo
  // de la base (ADR 0021); cada sistema marca el foco a su manera —en GNOME es un
  // contorno de 2 px—, y sin pedirla esto medía lo que contestara Go, que en esta
  // máquina es GNOME.
  await page.goto("/?sistema=base");
  await aCifrar(page);

  // **Esta prueba existe por un fallo que casi se cuela.** «make contraste» mide
  // parejas de tokens, no sitios: con el filete de foco pintado del oro habría
  // pasado en verde y el foco habría sido invisible en tema claro, porque el oro
  // sobre blanco da 1,68:1. El filete lo pinta el acento y esto lo vigila.
  const campo = clave(page);
  const borde = () => campo.evaluate((el) => getComputedStyle(el).borderColor);
  const antes = await borde();

  // Con «click» y no con «focus»: la regla es «:focus-visible» y el foco puesto
  // por código no la dispara.
  await campo.click();

  // Y con «poll», porque el borde va con transición: leerlo justo después del
  // clic lo pilla en el fotograma cero y parece que no ha cambiado nada.
  await expect.poll(borde, { timeout: 2000 }).not.toBe(antes);

  // El halo es lo que pone el oro en el foco: el filete se ve y la marca
  // asoma. Si alguien lo cambia por un gris, esto lo dice.
  const halo = await campo.evaluate((el) => getComputedStyle(el).boxShadow);
  expect(halo).toContain("242, 193, 78");

  expect(errores, errores.join(" | ")).toEqual([]);
});

test("el historial vacío enseña la esfinge, y desaparece al haber algo", async ({ page }) => {
  const errores = vigilarConsola(page);
  await page.goto("/");
  await aCifrar(page);

  // **Se cifra primero a propósito.** Entrar en Historial y preguntar en el acto
  // si «Vaciar» está activo es la trampa que este fichero ya ha pisado dos
  // veces: la lista se carga al entrar, así que en ese instante todavía está
  // vacía y el botón sale desactivado aunque haya entradas. Cifrando antes y
  // esperando a que aparezca la primera fila, el estado deja de ser una
  // suposición.
  await page.getByLabel("Qué quieres cifrar").fill(SECRETO);
  await clave(page).fill(CLAVE);
  await accion(page, "Cifrar").click();
  await expect(page.locator(".resultado:visible")).toContainText("ESF1", { timeout: 20_000 });

  await seccion(page, "Historial").click();
  await expect(page.locator(".historial li:visible").first()).toBeVisible();
  // Con una entrada dentro, la marca no está.
  await expect(page.locator(".contenido .vacio:visible")).toHaveCount(0);

  await vaciarElHistorial(page);

  // Y al quedarse vacío aparece. Con «:visible», que las secciones se esconden
  // con «hidden» y el bloque existiría igual en las que no se están viendo.
  await expect(page.locator(".contenido .vacio:visible")).toBeVisible();
  await expect(page.locator(".contenido .vacio:visible svg")).toBeVisible();
  await expect(page.getByText("Todavía no has hecho nada.")).toBeVisible();

  expect(errores, errores.join(" | ")).toEqual([]);
});

/**
 * **Ajustes abre en General**, y ahí está lo que antes eran Apariencia, Actualizaciones y
 * la ficha de marca de Cuenta (ADR 0082). La atribución de los iconos no es un adorno:
 * Yaru es CC BY-SA y pide decir de quién es dentro del programa (ADR 0070).
 */
test("Ajustes abre en General, y dice qué es esto, de qué versión y de quién", async ({ page }) => {
  const errores = vigilarConsola(page);
  await page.goto("/");
  await seccion(page, "Ajustes").click();

  const panel = page.locator(".panel:visible");
  await expect(panel.getByRole("tab", { name: "General" })).toHaveAttribute("aria-selected", "true");
  for (const fuera of ["Apariencia", "Actualizaciones"]) {
    await expect(panel.getByRole("tab", { name: fuera })).toHaveCount(0);
  }
  await expect(panel.locator("#aspecto")).toBeVisible();
  await expect(panel.locator("#buscar-actualizaciones")).toBeVisible();

  // **Qué es, de quién y de qué versión, en una ficha** (ADR 0090): la versión vivía en
  // una tarjeta de arriba que se llamaba «Esfinge 2.0.3», y buscar actualizaciones con ella.
  const acerca = panel.locator("#acerca-de");
  const ficha = acerca.locator(".ajuste").first();
  await expect(ficha.locator("label")).toHaveText("Esfinge");
  await expect(ficha).toContainText("De Webcafeína");
  await expect(ficha).toContainText(/Versión \d+\.\d+\.\d+/);
  await expect(acerca.getByRole("button", { name: "Buscar ahora" })).toBeVisible();
  for (const juego of ["Microsoft (MIT)", "Canonical (CC BY-SA 4.0)", "KDE (LGPL-3.0)"]) {
    await expect(acerca, `no se atribuyen los iconos de ${juego}`).toContainText(juego);
  }

  expect(errores, errores.join(" | ")).toEqual([]);
});

// ------------------------------------------------------------- la bóveda (0023)

const MAESTRA = "una maestra de prueba";

/**
 * Deja la bóveda abierta, venga de donde venga.
 *
 * **El estado sobrevive a las pruebas, y eso no se puede fingir.** El servidor
 * de desarrollo guarda la bóveda en una carpeta de configuración aislada —de ahí
 * el `-config` de `cmd/dev`, que evita que estas pruebas escriban una bóveda con
 * una contraseña pública en la carpeta de verdad de quien desarrolla— pero esa
 * carpeta la comparten los dos temas y todas las pruebas del fichero. Así que la
 * primera que llega la crea y las demás la abren, y hay que saber estar en los
 * dos casos.
 */
async function conLaBovedaAbierta(page: Page) {
  await seccion(page, "Personal").click();

  const crear = accion(page, "Seguir");
  const abrir = accion(page, "Abrir la bóveda");
  await expect(crear.or(abrir).or(page.locator("#boveda-buscar"))).toBeVisible({
    timeout: 20_000,
  });

  if (await crear.isVisible()) {
    await page.locator("#boveda-maestra").fill(MAESTRA);
    await page.locator("#boveda-maestra-2").fill(MAESTRA);
    await crear.click();

    // La ceremonia: la clave se enseña una vez y hay que decir que se ha
    // apuntado para poder seguir.
    const clave = page.locator(".clave-recuperacion");
    await expect(clave).toBeVisible({ timeout: 20_000 });
    await expect(clave).toHaveText(/^ESF(-[0-9A-HJKMNP-TV-Z]{4})+$/);

    const seguir = accion(page, "Abrir mi bóveda");
    await expect(seguir).toBeDisabled();
    await page.getByText("La he apuntado en un sitio seguro").click();
    await seguir.click();
  } else if (await abrir.isVisible()) {
    await page.locator("#boveda-llave").fill(MAESTRA);
    await abrir.click();
  }

  await expect(page.locator("#boveda-buscar")).toBeVisible({ timeout: 20_000 });
}

/**
 * La flecha de la zona de soltar va en el centro, en los cuatro sistemas.
 *
 * Es un carácter, así que se mide **lo que se pinta** y no su caja: la caja estaba a la
 * izquierda y el carácter se salía de ella.
 *
 * **Y se mide la pieza que se ve**: desde la ADR 0089 la zona lleva dos en el marcado —el
 * carácter y un dibujo— y cada hoja enseña una. En Windows es el dibujo, y preguntarle al
 * carácter escondido daba un desvío de 637 de una caja que mide cero.
 */
test("en la zona de soltar, la flecha va centrada", async ({ page }) => {
  for (const sistema of ["base", "darwin", "windows", "linux", "linux&escritorio=kde"]) {
    await page.goto(`/?sistema=${sistema}`);
    await aCifrar(page);
    await page.getByRole("tab", { name: "Ficheros" }).click();
    const zona = page.locator(".soltar:visible");
    await expect(zona).toBeVisible();
    const desvio = await zona.evaluate((z) => {
      const piezas = [...z.querySelectorAll(":scope > .icono, :scope > .dibujo")].filter((e) => e.getClientRects().length > 0);
      // Ni dos ni ninguna: con cualquiera de las dos cosas no hay nada que medir.
      if (piezas.length !== 1) return Number.NaN;
      const r = document.createRange();
      r.selectNodeContents(piezas[0]);
      const glifo = r.getBoundingClientRect();
      const caja = z.getBoundingClientRect();
      return Math.abs((glifo.left + glifo.right) / 2 - (caja.left + caja.right) / 2);
    });
    expect(Number.isNaN(desvio), `en ${sistema} la zona no enseña exactamente una flecha`).toBe(false);
    expect(desvio, `en ${sistema} la flecha se va del centro`).toBeLessThan(1);
  }
});

/** La contraseña maestra, que desde el 2026-12-16 está en Ajustes → Bóveda. */
async function irALaMaestra(page: Page) {
  await seccion(page, "Ajustes").click();
  await page.locator(".contenido").getByRole("tab", { name: "Bóveda", exact: true }).click();
  await accion(page, "Cambiar la contraseña maestra").click();
}

/**
 * **La contraseña maestra vive en Ajustes, y es la de la bóveda personal** (2026-12-16).
 *
 * Tres cosas que se perderían sin que nada se quejara: que al pie de la bóveda ya no
 * está; que la clave de recuperación recién hecha **tapa Ajustes entero** —se ve una sola
 * vez, y dentro de la pestaña se iría al pulsar la de al lado—; y que con un proyecto
 * abierto no se ofrece, que hasta ese día se la cambiaba al proyecto.
 */
test("la contraseña maestra se cambia en Ajustes, y no con un proyecto abierto", async ({ page }) => {
  const errores = vigilarConsola(page);
  await page.goto("/");
  await conLaBovedaAbierta(page);
  const dentro = page.locator(".contenido");
  await expect(dentro.getByText(/en total/).first()).toBeVisible();
  await expect(dentro.getByRole("button", { name: /maestra/i })).toHaveCount(0);

  await irALaMaestra(page);
  await expect(page.locator("#boveda-vieja")).toBeVisible();
  await accion(page, "Generar otra…").click();
  await expect(page.locator(".clave-recuperacion:visible")).toHaveText(/^ESF(-[0-9A-HJKMNP-TV-Z]{4})+$/);
  await expect(
    dentro.getByRole("tab", { name: "Cuenta", exact: true }),
    "con la clave a la vista se puede pulsar otra pestaña y perderla",
  ).toHaveCount(0);
  // Ni yéndose a otra sección: se esconde, no se tira.
  await seccion(page, "Generar").click();
  await seccion(page, "Ajustes").click();
  await expect(page.locator(".clave-recuperacion:visible")).toHaveCount(1);
  await page.getByText("La he apuntado en un sitio seguro").click();
  await accion(page, "Continuar").click();
  await expect(accion(page, "Cambiar la contraseña maestra")).toBeEnabled();

  const crear = await page.request.post("/api/CrearProyecto", { data: [`Maestra ${Date.now()}`] });
  expect(crear.ok(), await crear.text()).toBe(true);
  const abrir = await page.request.post("/api/AbrirProyecto", { data: [await crear.json()] });
  expect(abrir.ok(), await abrir.text()).toBe(true);
  try {
    await expect(accion(page, "Cambiar la contraseña maestra")).toBeDisabled();
    await expect(dentro).toContainText("sal del proyecto para cambiarla");
  } finally {
    await page.request.post("/api/VolverALaBovedaPersonal", { data: [] });
  }
  await expect(accion(page, "Cambiar la contraseña maestra")).toBeEnabled();

  expect(errores, errores.join(" | ")).toEqual([]);
});

/**
 * **Ver y copiar son iconos dentro de la línea del dato** (2026-12-16), en los cuatro
 * sistemas. Se mide que el icono se pinta —un `svg` sin ancho sale de cero o de
 * doscientos—, que va en la línea del dato y no en la del rótulo, y que su nombre sigue
 * siendo el verbo, colgado del rótulo: en una tarjeta hay varios «Copiar».
 */
for (const sistema of ["base", "darwin", "windows", "linux", "kde"]) {
  test(`ver y copiar van con el dato y son iconos en ${sistema}`, async ({ page }) => {
    await page.goto(sistema === "kde" ? "/?sistema=linux&escritorio=kde" : `/?sistema=${sistema}`);
    await conLaBovedaAbierta(page);
    const titulo = `Iconos ${sistema} ${Date.now()}`;
    const r = await page.request.post("/api/GuardarEnBoveda", {
      data: [{ tipo: "credencial", titulo, usuario: "yo", secreto: "la-clave", totp: "JBSWY3DPEHPK3PXP" }],
    });
    expect(r.ok(), await r.text()).toBe(true);
    await page.reload();
    await conLaBovedaAbierta(page);
    await page.locator(".lista-boveda:visible").getByRole("button", { name: titulo }).click();

    const filas = page.locator(".dato-fila:visible", { has: page.locator(".dato-linea") });
    await expect(page.locator(".codigo-unico:visible")).toBeVisible();
    await expect(filas).toHaveCount(2);
    for (const fila of await filas.all()) {
      const medidas = await fila.evaluate((f) => {
        const caja = (e: Element) => e.getBoundingClientRect();
        const dato = caja(f.querySelector(".dato")!);
        const rotulo = caja(f.querySelector("label")!);
        return [...f.querySelectorAll("button")].map((b) => {
          const c = caja(b);
          const centro = (c.top + c.bottom) / 2;
          return {
            nombre: b.getAttribute("aria-label"),
            texto: b.textContent,
            de: document.getElementById(b.getAttribute("aria-describedby") ?? "")?.textContent,
            boton: [c.width, c.height],
            icono: caja(b.querySelector("svg")!).width,
            enSuLinea: Math.abs(centro - (dato.top + dato.bottom) / 2) <= 1 && centro > rotulo.bottom,
            aLaDerecha: c.left >= dato.right - 1,
            fondo: getComputedStyle(b).backgroundColor,
          };
        });
      });
      const de = await fila.locator("label").innerText();
      expect(medidas.length).toBeGreaterThan(0);
      for (const m of medidas) {
        expect(m, JSON.stringify(m)).toMatchObject({
          texto: "",
          de,
          boton: [24, 24],
          icono: 17,
          enSuLinea: true,
          aLaDerecha: true,
          fondo: "rgba(0, 0, 0, 0)",
        });
      }
    }

    const clave = filas.first();
    await clave.getByRole("button", { name: "Ver", exact: true }).click();
    await expect(clave.locator(".dato")).toHaveText("la-clave");
    await clave.getByRole("button", { name: "Ocultar", exact: true }).click();
    await expect(clave.locator(".dato")).toHaveText("••••••••••••");
    await clave.getByRole("button", { name: "Copiar", exact: true }).click();
    await expect(clave.locator(".exito")).toContainText("Copiado");
  });
}

test("guarda una entrada y no enseña la contraseña hasta que se pide", async ({ page }) => {
  const errores = vigilarConsola(page);
  await page.goto("/");
  await conLaBovedaAbierta(page);

  // Título distinto en cada pasada: la bóveda sobrevive a la prueba, y dos
  // entradas iguales dejarían el localizador ambiguo.
  const titulo = `Banco ${Date.now()}`;
  await accion(page, "Nueva").click();
  await page.locator("#boveda-titulo").fill(titulo);
  await page.locator("#boveda-usuario").fill("yo@ejemplo.com");
  await page.locator("#boveda-secreto").fill("s3cr3t0");
  await accion(page, "Guardar").click();

  // **La lista viaja sin contraseñas.** Que el secreto no esté en el HTML de la
  // lista no es un detalle de presentación: es la regla del puente.
  const fila = page.locator(".lista-boveda").getByRole("button", { name: titulo });
  await expect(fila).toBeVisible({ timeout: 20_000 });
  expect(await page.locator(".lista-boveda").innerText()).not.toContain("s3cr3t0");

  await fila.click();
  const dato = page.locator(".dato.secreto").first();
  await expect(dato).toHaveText("••••••••••••");
  // Acotado a lo visible: el campo de la clave de cifrar tiene ahora su propio
  // «Ver», y ese panel sigue montado aunque esté escondido.
  await accion(page, "Ver").first().click();
  await expect(dato).toHaveText("s3cr3t0");

  expect(errores, errores.join(" | ")).toEqual([]);
});

test("copiar un secreto dice cuándo va a borrarse solo", async ({ page }) => {
  const errores = vigilarConsola(page);
  await page.goto("/");
  await conLaBovedaAbierta(page);

  const titulo = `Correo ${Date.now()}`;
  await accion(page, "Nueva").click();
  await page.locator("#boveda-titulo").fill(titulo);
  await page.locator("#boveda-secreto").fill("otra clave");
  await accion(page, "Guardar").click();

  await page.locator(".lista-boveda").getByRole("button", { name: titulo }).click();
  await accion(page, "Copiar").first().click();

  // El plazo lo dice Go por un evento, no un temporizador de la pantalla: el de
  // un webview se pausa y muere al recargar, y un borrado que a veces no ocurre
  // no es un borrado.
  await expect(page.locator(".exito:visible").first()).toContainText(
    /se borra del portapapeles en \d+ s/,
    // El plazo llega por el flujo de eventos, que puede tardar más que la
    // respuesta de la llamada: son dos caminos distintos.
    { timeout: 15_000 },
  );

  expect(errores, errores.join(" | ")).toEqual([]);
});

// El código de un solo uso, que es lo que ata a un gestor de contraseñas cuando
// todo lo demás ya se puede llevar uno.
//
// La semilla es la de los vectores del RFC, así que el código que sale de aquí
// lo puede comprobar cualquiera con cualquier autenticador.
test("el código de un solo uso sale calculado y contando atrás", async ({ page }) => {
  const errores = vigilarConsola(page);
  await page.goto("/");
  await conLaBovedaAbierta(page);

  const semilla = "GEZDGNBVGY3TQOJQGEZDGNBVGY3TQOJQ";
  const titulo = `Segundo factor ${Date.now()}`;
  await accion(page, "Nueva").click();
  await page.locator("#boveda-titulo").fill(titulo);
  await page.locator("#boveda-secreto").fill("s3cr3t0");
  await page.locator("#boveda-totp").fill(semilla);
  await accion(page, "Guardar").click();

  await page.locator(".lista-boveda").getByRole("button", { name: titulo }).click();

  const codigo = page.locator(".codigo-unico");
  await expect(codigo).toBeVisible({ timeout: 20_000 });

  // **Seis cifras seguidas en el texto**, aunque en pantalla se vean en dos
  // grupos: el hueco lo pone el CSS, y quien las seleccione con el ratón se
  // lleva lo que el servicio espera, no «123 456».
  expect(await codigo.evaluate((n) => n.textContent ?? "")).toMatch(/^\d{6}$/);

  // Y la semilla **no está en la pantalla**. Es el segundo factor entero: se
  // enseña el código, que caduca en treinta segundos, no lo que lo genera.
  expect(await page.locator(".contenido").innerText()).not.toContain("GEZDGNBV");

  // La cuenta atrás corre de verdad. Se mira que cambie, no que baje: entre las
  // dos lecturas puede haber saltado de intervalo y volver a treinta.
  const cuanto = page.getByText(/^Vale \d+ s más$/);
  const antes = await cuanto.innerText();
  await expect(cuanto).not.toHaveText(antes, { timeout: 5_000 });

  expect(errores, errores.join(" | ")).toEqual([]);
});

// La papelera, que es lo que hace que borrar deje de ser irreversible.
//
// Se comprueba **con la contraseña**, y ahí está la gracia: una papelera que
// devuelve el título y no el secreto no sirve para nada, y es justo lo que hacía
// esto antes de la 2.16.0.
test("lo borrado va a la papelera y vuelve entero", async ({ page }) => {
  const errores = vigilarConsola(page);
  await page.goto("/");
  await conLaBovedaAbierta(page);

  const titulo = `Se borra ${Date.now()}`;
  await accion(page, "Nueva").click();
  await page.locator("#boveda-titulo").fill(titulo);
  await page.locator("#boveda-secreto").fill("vuelve entera");
  await accion(page, "Guardar").click();

  await page.locator(".lista-boveda").getByRole("button", { name: titulo }).click();
  await accion(page, "Borrar").click();
  // La segunda pulsación dice adónde va: es el único momento en que alguien que
  // duda se entera de que esto se puede deshacer.
  await accion(page, "Sí, a la papelera").click();

  await expect(page.locator(".exito:visible").first()).toContainText(
    "está en la papelera",
  );
  await expect(page.locator(".lista-boveda").getByRole("button", { name: titulo })).toHaveCount(0);

  // El botón de la papelera aparece solo cuando hay algo dentro, y la cuenta la
  // comparten todas las pruebas de este fichero: por eso no se afirma cuál es.
  const papelera = page.locator(".contenido").getByRole("button", { name: /^Papelera \(\d+\)$/ });
  await papelera.click();

  const fila = page.locator(".lista-papelera li").filter({ hasText: titulo });
  await expect(fila).toHaveCount(1);
  await expect(fila).toContainText("Borrada hoy");
  await fila.getByRole("button", { name: "Restaurar" }).click();
  await expect(fila).toHaveCount(0);

  await accion(page, "← Volver").click();
  await page.locator(".lista-boveda").getByRole("button", { name: titulo }).click();
  await accion(page, "Ver").first().click();
  await expect(page.locator(".dato.secreto").first()).toHaveText("vuelve entera");

  expect(errores, errores.join(" | ")).toEqual([]);
});

test("vaciar la papelera se lo lleva, y pide una segunda pulsación", async ({ page }) => {
  const errores = vigilarConsola(page);
  await page.goto("/");
  await conLaBovedaAbierta(page);

  const titulo = `Se va del todo ${Date.now()}`;
  await accion(page, "Nueva").click();
  await page.locator("#boveda-titulo").fill(titulo);
  await page.locator("#boveda-secreto").fill("s3cr3t0");
  await accion(page, "Guardar").click();

  await page.locator(".lista-boveda").getByRole("button", { name: titulo }).click();
  await accion(page, "Borrar").click();
  await accion(page, "Sí, a la papelera").click();

  await page.locator(".contenido").getByRole("button", { name: /^Papelera \(\d+\)$/ }).click();
  await expect(page.locator(".lista-papelera li").filter({ hasText: titulo })).toHaveCount(1);

  // Dos pulsaciones, como todo lo que no tiene vuelta atrás en esta pantalla.
  await accion(page, "Vaciar la papelera").click();
  await page.locator(".contenido").getByRole("button", { name: /^Sí, vaciar las \d+$/ }).click();

  await expect(page.locator(".lista-papelera")).toHaveCount(0);
  await expect(page.getByText("La papelera está vacía.")).toBeVisible();

  // Y de vuelta en la lista ya no hay botón de papelera, porque no hay papelera.
  await accion(page, "← Volver").click();
  await expect(
    page.locator(".contenido").getByRole("button", { name: /^Papelera \(\d+\)$/ }),
  ).toHaveCount(0);

  expect(errores, errores.join(" | ")).toEqual([]);
});

// El canal con el navegador (fase 2).
//
// **Viene apagado**, al revés que las otras dos cosas que Esfinge hace fuera de
// sí misma, y la diferencia importa: aquéllas salen a la red y ésta abre una
// puerta a este ordenador. Encenderlo y apagarlo tiene que valer desde ya.
//
// Lo que esta prueba **no** cubre es el aviso de «un navegador quiere consultar tu
// bóveda»: para provocarlo de verdad hace falta conectarse al socket, y desde un
// navegador no se abre uno. Ese camino está probado en Go
// (`TestElEmparejamientoSePideYSeConcedeUnaVez`).
//
// **Pero eso no era excusa para no probar la ventana**, y durante mucho tiempo lo fue:
// aquí decía que el aviso no se podía ver, y lo que no se podía recorrer era el camino
// entero. Para comprobar **dónde se dibuja** basta con contestar el estado, que es lo
// que hacen las del agente — y cuando por fin se hizo, el aviso llevaba desde siempre
// saliendo solo en Ajustes. Está en «la tarjeta de un navegador sale en cualquier
// pantalla».
test("el canal con el navegador viene apagado y se enciende en Ajustes", async ({ page }) => {
  const errores = vigilarConsola(page);
  await page.goto("/");
  await seccion(page, "Ajustes").click();
  await page.getByRole("tab", { name: "Navegador" }).click();

  const casilla = page.getByLabel("Dejar que la extensión del navegador consulte la bóveda");
  await expect(casilla).toBeVisible({ timeout: 20_000 });
  // Sin cuenta, el canal es la única forma de que la extensión pregunte: la nota
  // que dice que sobra no puede salir aquí.
  await expect(page.getByText("Con cuenta no hace falta.")).toHaveCount(0);
  // Punto de partida propio: el fichero de preferencias dura entre tandas.
  if (await casilla.isChecked()) {
    await casilla.uncheck();
  }
  await expect(page.getByText(/^Escucha en /)).toHaveCount(0);

  await casilla.check();
  // **Que diga dónde escucha no es un adorno**: en un programa que guarda
  // contraseñas, una puerta abierta se dice dónde está. Detrás de su botón.
  await accion(page, "Detalles de la conexión…").click({ timeout: 20_000 });
  await expect(page.getByText(/^Escucha en /)).toBeVisible();

  await casilla.uncheck();
  await expect(page.getByText(/^Escucha en /)).toHaveCount(0);

  expect(errores, errores.join(" | ")).toEqual([]);
});

/**
 * La lista de sitios donde no se ofrece guardar, en Ajustes.
 *
 * **El estado se siembra por `/api/_excluir`**, un extremo del servidor de desarrollo
 * que no existe fuera de la etiqueta `dev`. Y no es un atajo: «Nunca en este sitio» se
 * decide en la tarjeta de la página y llega por el canal de la extensión (ADR 0032),
 * así que **desde la ventana solo se puede quitar, nunca poner**. La alternativa era
 * exportar un método en `App` para comodidad de esta prueba, que es exactamente lo que
 * la lista blanca del puente existe para impedir.
 *
 * Estaba en `docs/deuda.md` desde que se escribió la lista: «Go está probado; la lista
 * de la ventana no la ejercita `make e2e`».
 */
test("la lista de sitios excluidos se ve y se puede quitar", async ({ page }) => {
  const errores = vigilarConsola(page);
  await page.goto("/");
  await conLaBovedaAbierta(page);

  const sitio = `no-ofrecer-${Date.now()}.ejemplo.com`;
  const puesto = await page.request.post(`/api/_excluir?dominio=${sitio}`);
  expect(puesto.ok(), await puesto.text()).toBe(true);

  await seccion(page, "Ajustes").click();
  await page.getByRole("tab", { name: "Navegador" }).click();
  const fila = page.locator(".lista-papelera li", { hasText: sitio });
  await expect(fila).toBeVisible({ timeout: 20_000 });

  await fila.getByRole("button", { name: "Quitar" }).click();
  await expect(fila).toHaveCount(0);

  // Y no vuelve al recargar: se quitó de la bóveda, no de la pantalla.
  await page.reload();
  await conLaBovedaAbierta(page);
  await seccion(page, "Ajustes").click();
  await page.getByRole("tab", { name: "Navegador" }).click();
  await expect(page.locator(".lista-papelera li", { hasText: sitio })).toHaveCount(0);

  expect(errores, errores.join(" | ")).toEqual([]);
});

/** Hace algo y espera a que el guardado de preferencias haya ido y vuelto. */
async function guardandoPreferencias(page: Page, hacer: () => Promise<unknown>) {
  const ida = page.waitForResponse((r) => r.url().endsWith("/api/GuardarPreferencias"));
  await hacer();
  await ida;
}

test("Ajustes manda sobre los dos relojes de la bóveda", async ({ page }) => {
  const errores = vigilarConsola(page);
  await page.goto("/");
  await seccion(page, "Ajustes").click();
  await page.getByRole("tab", { name: "Bóveda" }).click();

  // **Esperando a que cada guardado llegue de vuelta**, y no por cortesía: la
  // llamada es asíncrona y recargar la aborta a media petición, con lo que la
  // prueba acaba comprobando lo que había antes. En una tanda pasaba en un tema y
  // no en el otro, que es la forma que tiene una prueba de decir que hay una
  // carrera.
  await guardandoPreferencias(page, () => page.locator("#bloqueo").selectOption("5"));
  await guardandoPreferencias(page, () => page.locator("#portapapeles").selectOption("10"));

  // Que se guarde de verdad, no solo en la pantalla: se recarga y se mira.
  //
  // **Y se espera a que las preferencias lleguen antes de mirar**, que es de
  // donde venía una prueba que fallaba unas veces sí y otras no: mientras la
  // llamada está en vuelo la lista enseña su valor por defecto —quince minutos—,
  // y la aserción competía con esa llamada. Con la máquina cargada por las
  // derivaciones de la bóveda, unas veces ganaba una y otras la otra.
  await page.reload();
  const leidas = page.waitForResponse((r) => r.url().endsWith("/api/VerPreferencias"));
  await seccion(page, "Ajustes").click();
  await page.getByRole("tab", { name: "Bóveda" }).click();
  await leidas;

  await expect(page.locator("#bloqueo")).toHaveValue("5");
  await expect(page.locator("#portapapeles")).toHaveValue("10");

  // Y la bóveda lo cuenta donde toca, que es donde se decide si dejarla abierta.
  await conLaBovedaAbierta(page);
  await expect(page.locator(".contenido")).toContainText(/5 minutos/);

  // Se deja como estaba, que las pruebas de después comparten servidor.
  await seccion(page, "Ajustes").click();
  await page.getByRole("tab", { name: "Bóveda" }).click();
  await guardandoPreferencias(page, () => page.locator("#bloqueo").selectOption("15"));
  await guardandoPreferencias(page, () => page.locator("#portapapeles").selectOption("30"));

  expect(errores, errores.join(" | ")).toEqual([]);
});

// ---------------------------------------------------- el campo de la clave

test("pegar una clave con el menú activa el botón de cifrar", async ({ page }) => {
  const errores = vigilarConsola(page);
  await page.goto("/");
  await aCifrar(page);

  // **Esto estuvo roto desde que existen los menús propios y no lo vio nadie.**
  // La prueba del menú ejercitaba «seleccionar todo», que es lo fácil de mirar, y
  // no pegar. En la ventana no hay pegar del sistema —los menús se construyen a
  // mano— así que ⌘V pasa por aquí: si el estado de React no se entera, la clave
  // se ve en pantalla y el botón sigue apagado, que es lo que contó el cliente.
  await page.getByLabel("Qué quieres cifrar").fill("un secreto cualquiera");

  const boton = accion(page, "Cifrar");
  await expect(boton).toBeDisabled();

  // El reintento **no puede comparar por igualdad**: cada intento pega otra vez
  // donde está el cursor, así que dos que lleguen dejan el texto duplicado y la
  // comparación no se cumpliría nunca. Lo que importa es que el texto entre, no
  // cuántas veces.
  await clave(page).focus();
  await expect
    .poll(async () => {
      await pegarDesdeElMenu(page, "una clave pegada de fuera");
      return clave(page).inputValue();
    }, { timeout: 15_000 })
    .toContain("una clave pegada de fuera");

  // Lo que importa no es lo que se ve, es que la aplicación lo sepa.
  await expect(boton).toBeEnabled();

  expect(errores, errores.join(" | ")).toEqual([]);
});

test("la clave se puede destapar para leerla y volver a tapar", async ({ page }) => {
  const errores = vigilarConsola(page);
  await page.goto("/");
  await aCifrar(page);

  const campo = page.locator("#clave-cifrar");
  await page.getByRole("button", { name: "Generar una clave" }).click();
  await expect(campo).toHaveAttribute("type", "password");
  await expect(campo).not.toHaveValue("");

  // Sin esto, la contraseña que acaba de fabricarse no se puede sacar de aquí: de
  // un campo de contraseña el navegador se niega a copiar, y ésta no está
  // apuntada en ningún otro sitio.
  //
  // El interruptor es un ojo dentro del campo, así que solo se puede localizar
  // por su nombre accesible: si alguien deja el icono sin nombre, esto se pone
  // rojo, que es exactamente lo que tiene que pasar.
  await accion(page, "Ver la clave").click();
  await expect(campo).toHaveAttribute("type", "text");

  await accion(page, "Ocultar la clave").click();
  await expect(campo).toHaveAttribute("type", "password");

  expect(errores, errores.join(" | ")).toEqual([]);
});

test("copiar la clave con el menú sale por Go, que es el único camino que funciona", async ({
  page,
}) => {
  const errores = vigilarConsola(page);

  // Se mira la petición y no el portapapeles porque el del servidor de desarrollo
  // no se puede leer desde aquí. Lo que hay que comprobar es justo esto: que la
  // orden **sale**. Antes no salía por ninguna parte —`execCommand("copy")` sobre
  // un campo de contraseña devuelve que sí y no copia nada— y el síntoma era que
  // pulsar ⌘C no hacía absolutamente nada.
  const copiadas: string[] = [];
  page.on("request", (r) => {
    if (r.url().endsWith("/api/Copiar")) copiadas.push(r.postData() ?? "");
  });

  await page.goto("/");
  await aCifrar(page);
  await page.getByRole("button", { name: "Generar una clave" }).click();
  await expect(page.locator("#clave-cifrar")).not.toHaveValue("");
  const generada = await page.locator("#clave-cifrar").inputValue();

  await clave(page).focus();
  await ordenar(page, "editar:seleccionar-todo");
  await expect
    .poll(async () => {
      await ordenar(page, "editar:copiar");
      return copiadas.length;
    }, { timeout: 15_000 })
    .toBeGreaterThan(0);

  expect(copiadas[0]).toContain(generada);
  expect(errores, errores.join(" | ")).toEqual([]);
});

test("la lista se separa por clases, y «Todo» las junta", async ({ page }) => {
  const errores = vigilarConsola(page);
  await page.goto("/");
  await conLaBovedaAbierta(page);

  // Una credencial y una tarjeta, con títulos distintos en cada pasada: la
  // bóveda sobrevive a la prueba y dos entradas iguales dejarían el localizador
  // ambiguo.
  const sello = Date.now();
  const credencial = `Banco ${sello}`;
  const tarjeta = `Visa ${sello}`;

  await accion(page, "Nueva").click();
  await page.locator("#boveda-titulo").fill(credencial);
  await page.locator("#boveda-secreto").fill("s3cr3t0");
  await accion(page, "Guardar").click();

  await accion(page, "Nueva").click();
  await page.getByRole("tab", { name: "Tarjeta", exact: true }).click();
  await page.locator("#boveda-titulo").fill(tarjeta);
  await page.locator("#boveda-numero").fill("4111111111111111");
  await accion(page, "Guardar").click();

  const lista = page.locator(".lista-boveda");
  await expect(lista.getByRole("button", { name: credencial })).toBeVisible({ timeout: 20_000 });
  await expect(lista.getByRole("button", { name: tarjeta })).toBeVisible();

  // Cada pestaña enseña lo suyo **y esconde lo demás**, que es la mitad que se
  // olvida al comprobar un filtro.
  await page.getByRole("tab", { name: "Tarjetas", exact: true }).click();
  await expect(lista.getByRole("button", { name: tarjeta })).toBeVisible();
  await expect(lista.getByRole("button", { name: credencial })).toHaveCount(0);

  await page.getByRole("tab", { name: "Credenciales", exact: true }).click();
  await expect(lista.getByRole("button", { name: credencial })).toBeVisible();
  await expect(lista.getByRole("button", { name: tarjeta })).toHaveCount(0);

  // Y «Nueva» crea de la clase que se esté mirando, que es lo que se espera
  // estando en Tarjetas.
  await page.getByRole("tab", { name: "Identidades", exact: true }).click();
  await accion(page, "Nueva").click();
  await expect(page.getByRole("tab", { name: "Identidad", exact: true })).toHaveAttribute(
    "aria-selected",
    "true",
  );
  await accion(page, "← Dejarlo").click();

  await page.getByRole("tab", { name: "Todo", exact: true }).click();
  await expect(lista.getByRole("button", { name: credencial })).toBeVisible();
  await expect(lista.getByRole("button", { name: tarjeta })).toBeVisible();

  expect(errores, errores.join(" | ")).toEqual([]);
});

test("cada entrada lleva su cuadro, y la clase solo aparece en «Todo»", async ({ page }) => {
  const errores = vigilarConsola(page);
  await page.goto("/");
  await conLaBovedaAbierta(page);

  const sello = Date.now();
  const banco = `Zzz Banco ${sello}`;
  const nota = `Zzz Nota ${sello}`;

  // Una credencial con sitio y una nota sin él: el cuadro tiene que salir en las
  // dos, porque una fila sin cuadro rompe la columna y se nota más que el cuadro.
  await accion(page, "Nueva").click();
  await page.locator("#boveda-titulo").fill(banco);
  await page.locator("#boveda-sitios").fill("https://www.santander.es/particulares");
  await accion(page, "Guardar").click();

  await accion(page, "Nueva").click();
  await page.getByRole("tab", { name: "Nota", exact: true }).click();
  await page.locator("#boveda-titulo").fill(nota);
  await page.locator("#boveda-notas").fill("algo que guardar");
  await accion(page, "Guardar").click();

  const lista = page.locator(".lista-boveda");
  const filaBanco = lista.locator("li", { has: page.getByText(banco, { exact: true }) });
  const filaNota = lista.locator("li", { has: page.getByText(nota, { exact: true }) });

  // **La letra sale del nombre, no del dominio.** Sacándola del dominio,
  // «Hacienda» salía con la «A» de agenciatributaria.gob.es y parecía un fallo.
  await expect(filaBanco.locator(".monograma")).toHaveText("Z");
  await expect(filaNota.locator(".monograma")).toHaveText("Z");

  // Y el color sale del sitio, así que la credencial y la nota —que no tiene
  // sitio— no tienen por qué coincidir; lo que sí tiene que pasar es que el
  // cuadro lleve uno de los ocho tintes y no se quede sin ninguno.
  await expect(filaBanco.locator(".monograma")).toHaveAttribute("data-tinte", /^[1-8]$/);

  // La clase, solo en «Todo».
  await expect(filaBanco.locator(".clase")).toBeVisible();
  await page.getByRole("tab", { name: "Credenciales", exact: true }).click();
  await expect(lista.locator("li", { has: page.getByText(banco, { exact: true }) })).toBeVisible();
  await expect(
    lista.locator("li", { has: page.getByText(banco, { exact: true }) }).locator(".clase"),
  ).toHaveCount(0);

  expect(errores, errores.join(" | ")).toEqual([]);
});

test("la lista sale ordenada por nombre, y el orden se puede cambiar", async ({ page }) => {
  const errores = vigilarConsola(page);
  await page.goto("/");
  await conLaBovedaAbierta(page);

  // Tres títulos que se ordenan al revés de como se meten, con un acento por
  // medio: comparar cadenas a pelo pone «Ángel» detrás de «Zulo», y en castellano
  // va delante.
  const sello = Date.now();
  for (const t of [`Yyy ${sello}`, `Áaa ${sello}`, `Mmm ${sello}`]) {
    await accion(page, "Nueva").click();
    await page.locator("#boveda-titulo").fill(t);
    await page.locator("#boveda-secreto").fill("s3cr3t0");
    await accion(page, "Guardar").click();
  }

  // **Se afirma con `expect` sobre el localizador y no leyendo los textos a
  // mano**, y no es una preferencia de estilo: leerlos devuelve lo que hubiera
  // en pantalla en ese instante, y guardar una entrada vuelve a pedir la lista,
  // así que la lectura puede llegar antes que la lista nueva. Contar tres
  // tampoco salva —ya eran tres antes de guardar—. Esta forma reintenta hasta
  // que el orden es el que se espera, que es lo que hay que comprobar.
  const nombres = page.locator(".lista-boveda .nombre").filter({ hasText: String(sello) });
  await expect(nombres).toHaveText([`Áaa ${sello}`, `Mmm ${sello}`, `Yyy ${sello}`]);

  // Por lo último cambiado: lo que se acaba de tocar sube arriba.
  //
  // **No se afirma en qué orden quedan las otras dos**, y es a propósito: la fecha
  // se guarda con precisión de segundo, así que según lo rápida que vaya la
  // máquina las tres caen en el mismo segundo —y manda el desempate por nombre— o
  // en segundos distintos —y manda la fecha—. Afirmar una de las dos cosas es
  // escribir una prueba que falla una de cada cinco veces por el reloj.
  await page.locator("#boveda-orden").selectOption("cambiada");

  // **Un segundo de espera, y hace falta**: tocar una entrada dentro del mismo
  // segundo en que se creó no la mueve. Para una persona eso da igual —«lo último
  // que toqué» se mide en días—; para una prueba que hace tres cosas en 200 ms, no.
  await page.waitForTimeout(1100);
  await page.locator(".lista-boveda").getByRole("button", { name: `Yyy ${sello}` }).click();
  await accion(page, "Editar").click();
  await page.locator("#boveda-notas").fill("tocada la última");
  await accion(page, "Guardar").click();
  // Guardar vuelve a la lista y **la vuelve a pedir**: hay que esperar a que la
  // de después esté puesta, o se lee la de antes.
  await expect(nombres.first()).toHaveText(`Yyy ${sello}`);

  await page.locator("#boveda-orden").selectOption("nombre");
  await expect(nombres).toHaveText([`Áaa ${sello}`, `Mmm ${sello}`, `Yyy ${sello}`]);

  expect(errores, errores.join(" | ")).toEqual([]);
});

test("las clases de la bóveda van sin rótulo, y las pestañas de Ajustes con él", async ({
  page,
}) => {
  const errores = vigilarConsola(page);
  await page.goto("/");
  await conLaBovedaAbierta(page);

  // **Y no es lo mismo, aunque los dos controles lleven glifo.** Una llave o una
  // tarjeta se adivinan; «Agentes» o «Cuenta» no. Por eso sólo las clases se encogen.
  //
  // La comparación era con los gestores de «Traer», que desde la ADR 0082 son un
  // desplegable: no llevan glifo, así que no hay rótulo que perder.
  //
  // Los dos controles viven en pantallas distintas, y cada uno se mide **en la suya**:
  // con la otra escondida, lo que devuelve la caja de un elemento es cero.
  await page.setViewportSize({ width: 700, height: 620 });

  const clase = page.getByRole("tab", { name: "Tarjetas", exact: true });
  const deAjustes = page.getByRole("tab", { name: "Agentes", exact: true });
  const anchoDe = (l: typeof clase) => l.evaluate((el) => el.getBoundingClientRect().width);

  // El rótulo sigue estando para quien lee la pantalla en voz alta —y para estos
  // localizadores— aunque no se vea.
  await expect(clase).toBeVisible();
  const claseEstrecha = await anchoDe(clase);

  // **Se ensancha antes de navegar, no después.** A 700 la barra lateral va plegada:
  // sus botones existen —y los localizadores los encuentran— pero el contenido se
  // pone por delante y el clic no llega, con un «intercepts pointer events» que no
  // se parece a la causa. Y el ancho no cambia lo que se mide: la columna está
  // topada en 560 en las dos pantallas, que es justo lo que esta prueba afirma.
  await page.setViewportSize({ width: 1400, height: 620 });

  await seccion(page, "Ajustes").click();
  await expect(deAjustes).toBeVisible();
  expect(claseEstrecha).toBeLessThan(await anchoDe(deAjustes));

  await seccion(page, "Personal").click();
  await expect(clase).toBeVisible();
  await expect.poll(() => anchoDe(clase)).toBe(claseEstrecha);

  expect(errores, errores.join(" | ")).toEqual([]);
});

// **La dirección se guarda en nueve campos y se lee compuesta, en el orden del
// sobre.**
//
// La composición está escrita dos veces —`Entrada.Direccion()` en Go y `direccionDe`
// en la ventana— porque es una frase para leer y no un formato que tenga que dar los
// mismos bytes. Esto es lo que ata la de la ventana a lo que se espera: el orden de
// los campos no es el del sobre, y por orden de campo saldría «Calle Mayor 1,
// España, Madrid, 28001», que es una lista y no una dirección.
test("un dato personal guarda la dirección por trozos y la enseña compuesta", async ({ page }) => {
  const errores = vigilarConsola(page);
  await page.goto("/");
  await conLaBovedaAbierta(page);

  const sello = Date.now();
  await accion(page, "Nueva").click();
  await page.getByRole("tab", { name: "Dato personal", exact: true }).click();
  await page.locator("#boveda-titulo").fill(`Casa ${sello}`);
  for (const [id, valor] of [
    ["destinatario", "Álvaro Cabezas"],
    ["calle", "Calle Mayor 1"],
    ["edificio", "Portal B"],
    ["piso", "3"],
    ["puerta", "B"],
    ["codigo-postal", "28001"],
    ["ciudad", "Madrid"],
    // **La misma que la ciudad a propósito**: así no se repite.
    ["provincia", "Madrid"],
    ["pais", "España"],
  ]) {
    await page.locator(`#boveda-${id}`).fill(valor);
  }
  await accion(page, "Guardar").click();

  await page.getByRole("button", { name: `Casa ${sello}`, exact: false }).first().click();
  const direccion = page.locator(".grupo > div", { hasText: "Dirección" }).first();
  await direccion.getByRole("button", { name: "Ver", exact: true }).click();
  // La provincia no sale: se llama igual que la ciudad.
  await expect(direccion.locator(".dato")).toHaveText(
    ["Álvaro Cabezas", "Calle Mayor 1, Portal B", "3, B", "28001 Madrid", "España"].join("\n"),
  );

  expect(errores, errores.join(" | ")).toEqual([]);
});

// **Las siete clases caben en su barra**, que es lo que ninguna aserción miraba.
//
// Se añadió la de datos personales, todo siguió en verde y en la captura el
// rótulo de la última salía cortado por el borde del panel. Comparar lo que la
// barra necesita con lo que mide es la pregunta que el CSS no contesta solo, y
// vale para cualquier clase que se añada después de ésta.
/**
 * **Y las pestañas de Ajustes también caben**, que es lo mismo una pantalla más allá.
 *
 * La columna de contenido está topada en 560 px y **no crece con la ventana**, así que
 * una barra de cinco pestañas con icono y rótulo va justa por definición. Cuando
 * «Versión» pasó a llamarse «Actualizaciones» —lo pidió el cliente, y el rótulo corto
 * se había elegido por sitio y no por claridad— eran ocho caracteres más, y eso es
 * exactamente donde ya se rompió la barra de las clases de la bóveda.
 *
 * Se mide a varios anchos **y con cada pestaña activa**, por lo mismo que allí.
 */
test("las pestañas de Ajustes caben en su barra", async ({ page }) => {
  const errores = vigilarConsola(page);
  await page.goto("/");
  await conLaBovedaAbierta(page);
  await seccion(page, "Ajustes").click();

  const pestanas = ["General", "Cuenta", "Bóveda", "Navegador", "Agentes"];
  for (const ancho of [700, 980, 1400]) {
    await page.setViewportSize({ width: ancho, height: 620 });
    for (const nombre of pestanas) {
      await page.getByRole("tab", { name: nombre, exact: true }).click();
      const m = await page
        .locator(".panel:visible .segmentado")
        .first()
        .evaluate((el) => ({
          necesita: el.scrollWidth,
          mide: el.clientWidth,
          cabe: el.parentElement ? el.parentElement.clientWidth : 0,
        }));
      expect(m.necesita, `«${nombre}» con la ventana de ${ancho}: ${JSON.stringify(m)}`)
        .toBeLessThanOrEqual(m.mide);
      expect(m.mide, `«${nombre}» con la ventana de ${ancho}: ${JSON.stringify(m)}`)
        .toBeLessThanOrEqual(m.cabe);
    }

    // **Y los cinco rótulos se leen**, que es lo que de verdad se está protegiendo.
    //
    // Sin esto la prueba pasa sola desde que la fila se parte en dos: no desbordar
    // es gratis cuando el contenido puede bajar de línea. Lo que no es gratis es
    // que las cinco sigan diciendo su nombre, porque la salida barata —esconder el
    // rótulo de las no activas— es justo la que aquí no vale: «Cuenta» y «Bóveda»
    // son una silueta y una caja fuerte.
    for (const nombre of pestanas) {
      const caja = await page
        .getByRole("tab", { name: nombre, exact: true })
        .evaluate((el) => {
          const r = el.getBoundingClientRect();
          const rotulo = el.querySelector(".rotulo") ?? el;
          const rr = rotulo.getBoundingClientRect();
          return { ancho: Math.round(r.width), rotulo: Math.round(rr.width) };
        });
      expect(caja.ancho, `«${nombre}» a ${ancho}: ${JSON.stringify(caja)}`).toBeGreaterThan(40);
      expect(caja.rotulo, `el rótulo de «${nombre}» a ${ancho}: ${JSON.stringify(caja)}`)
        .toBeGreaterThan(20);
    }
  }

  await page.setViewportSize({ width: 980, height: 620 });
  await page.locator(".panel:visible .segmentado").first().screenshot({
    path: `test-results/ajustes-pestanas-${test.info().project.name}.png`,
  });
  expect(errores, errores.join(" | ")).toEqual([]);
});

test("las clases de la bóveda caben en su barra", async ({ page }) => {
  const errores = vigilarConsola(page);
  await page.goto("/");
  await conLaBovedaAbierta(page);

  // **Con cada una activa, no solo con la primera.** La activa es la única que
  // lleva rótulo, así que el caso peor es la de nombre más largo —«Datos
  // personales», 160 px— y mirando solo la que viene puesta se comprueba el mejor.
  const clases = ["Todo", "Credenciales", "Notas", "Tarjetas", "Identidades", "Datos personales", "Llaves de acceso", "Wi-Fi"];
  for (const ancho of [700, 980, 1400]) {
    await page.setViewportSize({ width: ancho, height: 620 });
    for (const nombre of clases) {
      await page.getByRole("tab", { name: nombre, exact: true }).click();
      // Se mide sin esperar. **Eso no caza el parpadeo de la transición**, y se
      // comprobó: alargándola a 0,6 s sigue en verde. Está en `deuda.md` con los
      // números de la única vez que se vio.
      const m = await page
        .locator(".segmentado.compacto")
        .evaluate((el) => ({
          necesita: el.scrollWidth,
          mide: el.clientWidth,
          cabe: el.parentElement ? el.parentElement.clientWidth : 0,
        }));
      expect(m.necesita, `«${nombre}» activa con la ventana de ${ancho}: ${JSON.stringify(m)}`)
        .toBeLessThanOrEqual(m.mide);
      expect(m.mide, `«${nombre}» activa con la ventana de ${ancho}: ${JSON.stringify(m)}`)
        .toBeLessThanOrEqual(m.cabe);
    }
    const medidas = await page
      .locator(".segmentado.compacto")
      .evaluate((el) => ({
        necesita: el.scrollWidth,
        mide: el.clientWidth,
        cabe: el.parentElement ? el.parentElement.clientWidth : 0,
      }));
    expect(medidas.necesita, `con la ventana de ${ancho}: ${JSON.stringify(medidas)}`)
      .toBeLessThanOrEqual(medidas.mide);
    expect(medidas.mide, `con la ventana de ${ancho}: ${JSON.stringify(medidas)}`)
      .toBeLessThanOrEqual(medidas.cabe);
  }

  expect(errores, errores.join(" | ")).toEqual([]);
});

// **Lo que la de arriba no mide: que el nombre de la elegida se lea.**
//
// En macOS estuvo una semana recortado —el glifo y, como mucho, la primera letra—
// con la prueba de arriba en verde: la barra cabía, y el rótulo recorta lo que no le
// cabe (`overflow: hidden`), así que nada se salía de ninguna caja. Y `toContainText`
// pasa igual con el texto a la vista que con once píxeles de él. Aquí se mide el
// rótulo, **en cada aspecto por su nombre** —la de arriba va a `/`, que es el de esta
// máquina— y con cada clase elegida, que la que falla es siempre la del nombre largo.
for (const [aspecto, direccion] of [
  ["macOS", "/?sistema=darwin"],
  ["Windows", "/?sistema=windows"],
  ["GNOME", "/?sistema=linux&escritorio=gnome"],
  ["KDE", "/?sistema=linux&escritorio=kde"],
  ["la base", "/?sistema=base"],
] as const) {
  test(`en ${aspecto}, la clase elegida dice su nombre entero`, async ({ page }) => {
    await page.goto(direccion);
    await conLaBovedaAbierta(page);
    const barra = page.locator(".contenido .segmentado.compacto");
    const clases = ["Todo", "Credenciales", "Notas", "Tarjetas", "Identidades", "Datos personales", "Llaves de acceso", "Wi-Fi"];
    for (const ancho of [760, 980, 1400]) {
      await page.setViewportSize({ width: ancho, height: 620 });
      for (const nombre of clases) {
        const pestana = barra.getByRole("tab", { name: nombre, exact: true });
        await pestana.click();
        const rotulo = pestana.locator(".rotulo");
        // El rótulo se abre en 280 ms, así que se espera — y lo que se espera es
        // **que el texto quepa**, no que la caja haya terminado de moverse.
        await expect
          .poll(() => rotulo.evaluate((r) => (r as HTMLElement).scrollWidth - (r as HTMLElement).clientWidth), {
            message: `«${nombre}» a ${ancho}: al nombre le faltan píxeles para leerse entero`,
            timeout: 3000,
          })
          .toBeLessThanOrEqual(1);
        // Y que haya texto que leer: un rótulo vacío o a ancho cero también «cabe».
        const m = await rotulo.evaluate((r) => ({ ancho: (r as HTMLElement).clientWidth }));
        expect(m.ancho, `«${nombre}» a ${ancho}: el nombre no mide nada`).toBeGreaterThan(15);
        // La opacidad llega en 200 ms por su cuenta: se espera, que medirla a mitad
        // de camino dice 0,3 y no dice nada.
        await expect(rotulo, `«${nombre}» a ${ancho}: el nombre no se ve`).toHaveCSS("opacity", "1");
        // Y la barra sigue cabiendo donde va: darle a la elegida lo que pide no
        // puede ser a costa de sacar el carril de su columna.
        const b = await barra.evaluate((el) => ({
          mide: Math.round(el.getBoundingClientRect().width),
          cabe: el.parentElement ? el.parentElement.clientWidth : 0,
        }));
        expect(b.mide, `«${nombre}» a ${ancho}: la barra no cabe: ${JSON.stringify(b)}`).toBeLessThanOrEqual(b.cabe);
      }
    }
    await barra.getByRole("tab", { name: "Todo", exact: true }).click();
  });
}

// **Va la última del fichero a propósito**: deja la bóveda borrada, y quien venga
// detrás —el otro tema— la crea otra vez con `conLaBovedaAbierta`. Ponerla antes
// obligaría a todas las demás a saber si les toca crear o abrir, que es
// exactamente lo que ese ayudante existe para que no haya que pensar.
test("borrar la bóveda pide la contraseña maestra y no perdona", async ({ page }) => {
  const errores = vigilarConsola(page);
  await page.goto("/");
  await conLaBovedaAbierta(page);

  // En su tarjeta, sin pasar por la de la contraseña maestra (ADR 0082).
  await seccion(page, "Ajustes").click();
  await page.locator(".contenido").getByRole("tab", { name: "Bóveda", exact: true }).click();
  await expect(page.locator("#boveda-borrar")).toHaveCount(0);
  await accion(page, "Borrar la bóveda").click();

  const borrar = accion(page, "Borrar la bóveda…");
  await expect(borrar).toBeDisabled(); // sin contraseña no se puede ni empezar

  // **Un aviso no puede ser un contenedor flexible**, y esto lo vigila. Con
  // «display: flex» cada trozo del párrafo se convierte en un elemento por su
  // cuenta: una palabra en negrita en medio de una frase se sale a una columna
  // aparte y la frase se lee en vertical, partida en pedazos. Lo era desde el
  // principio y no se notó mientras todos los avisos fueron texto pelado; se vio
  // mirando una captura, no en una prueba en verde.
  const comoSePinta = await page
    .locator(".grupo:has(#boveda-borrar) .aviso")
    .evaluate((el) => getComputedStyle(el).display);
  expect(comoSePinta).not.toBe("flex");

  // Con la contraseña equivocada no se borra nada, y hay que decirlo antes de
  // que alguien se quede sin bóveda creyendo que se la ha llevado un fallo.
  await page.locator("#boveda-borrar").fill("ésta no es");
  await borrar.click();
  await accion(page, "Sí, borrarla para siempre").click();
  await expect(page.locator(".error:visible")).toContainText("no es la contraseña");
  const hayBoveda = async () =>
    (await (await page.request.post("/api/EstadoBoveda", { data: [] })).json()).existe;
  expect(await hayBoveda()).toBe(true);

  // Y con la buena hacen falta dos pulsaciones: la primera solo cambia el rótulo.
  await page.locator("#boveda-borrar").fill(MAESTRA);
  await accion(page, "Borrar la bóveda…").click();
  await expect(accion(page, "Sí, borrarla para siempre")).toBeVisible();
  expect(await hayBoveda()).toBe(true);
  await accion(page, "Sí, borrarla para siempre").click();

  // Sin bóveda, Ajustes deja de ofrecer su contraseña.
  await expect(page.locator("#maestra")).toHaveCount(0, { timeout: 20_000 });
  await expect(page.locator("#borrar-la-boveda")).toHaveCount(0);
  expect(await hayBoveda()).toBe(false);

  // Y se vuelve al principio de todo, que es lo que significa haberla borrado.
  await seccion(page, "Personal").click();
  await expect(page.getByRole("heading", { name: "Elige tu contraseña maestra" })).toBeVisible({ timeout: 20_000 });

  expect(errores.filter((e) => !e.includes("400")), errores.join(" | ")).toEqual([]);
});

// Juntar dos bóvedas importadas del mismo gestor dejó cada cuenta dos veces en los
// Macs del cliente (2.24.1). La bóveda lo dice y las limpia de un clic, a la
// papelera: se queda una de cada.
test("las entradas repetidas se ven y se quitan de un clic", async ({ page }) => {
  const errores = vigilarConsola(page);
  await page.goto("/");
  await conLaBovedaAbierta(page);

  const titulo = `Repetida ${Date.now()}`;
  // Iguales a la vista, distintas en lo que la ventana no enseña: así estaban las
  // del cliente, y la 2.24.2 —que pedía iguales en todo— no las encontró.
  for (const carpeta of ["", "Dashlane", "Email"]) {
    await page.evaluate(
      ([t, c]) =>
        fetch("/api/GuardarEnBoveda", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify([{ tipo: "credencial", titulo: t, usuario: "yo", secreto: "igual", carpeta: c }]),
        }),
      [titulo, carpeta],
    );
  }
  await page.reload();
  await conLaBovedaAbierta(page);
  await page.locator("#boveda-buscar").fill(titulo);
  await expect(page.locator(".panel:visible").getByText(titulo)).toHaveCount(3);

  await expect(page.getByText("Hay 2 cuentas repetidas: mismo título, usuario y contraseña que otra.", { exact: false })).toBeVisible();
  await page.screenshot({ path: `test-results/repetidas-${test.info().project.name}.png` });
  await accion(page, "Quitar las repetidas").click();

  await expect(page.getByText("2 cuentas repetidas están en la papelera", { exact: false })).toBeVisible();
  await expect(page.locator(".panel:visible").getByText(titulo)).toHaveCount(1);
  await expect(accion(page, "Quitar las repetidas")).toHaveCount(0);
  expect(errores).toEqual([]);
});

// La fila de la bóveda dice si está abierta o cerrada, con un candado que avisa Go
// —no la pantalla de la bóveda—, así que también cambia cuando se cierra desde
// fuera. Y el nombre de la sección sigue siendo «Bóveda».
test("la barra lateral dice si la bóveda está abierta o cerrada", async ({ page, request }) => {
  const errores = vigilarConsola(page);
  await page.goto("/");
  await conLaBovedaAbierta(page);
  const candado = page.locator(".lateral .estado-boveda");
  await expect(candado).toHaveAttribute("data-abierta", "si");
  // **Y esta línea es además el detector de fugas entre pruebas**: desde que el
  // `title` dice *cuál* es la bóveda (ADR 0050), una prueba que se deje un proyecto
  // abierto cae **aquí**, con un «La bóveda de «Beta …» está abierta» que señala a la
  // prueba culpable por su nombre. Antes la fuga no la veía nadie hasta que algo
  // caía en el segundo tema sin relación aparente. Si vuelve a salir, lo que hay que
  // arreglar no es esta aserción.
  await expect(seccion(page, "Personal")).toHaveAttribute("title", "La bóveda está abierta");
  await seccion(page, LA_SECCION).click();
  await page.locator(".lateral").screenshot({ path: `test-results/candado-abierta-${test.info().project.name}.png` });
  await seccion(page, "Personal").click();

  // Cerrada desde fuera de la ventana —como la cierra el reloj de inactividad—.
  expect((await request.post("/api/CerrarBoveda", { data: [] })).ok()).toBe(true);
  await expect(candado).toHaveAttribute("data-abierta", "no");
  await expect(seccion(page, "Personal")).toHaveAttribute("title", "La bóveda está cerrada");
  await page.locator(".lateral").screenshot({ path: `test-results/candado-cerrada-${test.info().project.name}.png` });
  expect(errores).toEqual([]);
});

/**
 * Desbloquear con el sistema, de punta a punta (fase C).
 *
 * Aquí no hay Touch ID ni Windows Hello, así que el servidor de desarrollo lleva
 * un **llavero de mentira** en memoria (`-sin-llavero` simula el equipo que no
 * tiene ninguno). Lo que esta prueba comprueba no es la biometría —eso solo lo
 * dice un Mac— sino **todo lo demás**: que se activa con la bóveda abierta, que
 * entonces la pantalla de desbloquear lo ofrece, que abre, que la maestra sigue
 * abriendo, y que al quitarlo desaparece.
 */
test("la bóveda se abre con el sistema, y la maestra sigue abriendo", async ({ page }) => {
  const errores = vigilarConsola(page);

  // **Primero se olvida que ya se ofreció, y antes de cargar la página.**
  //
  // Esta prueba **contesta** a la tarjeta —pulsa «Ahora no»— y esa respuesta va por
  // bóveda; como los dos temas comparten este Go y esta bóveda, en cuanto `claro` la
  // ejecuta, `oscuro` no puede volver a verla. Estuvo pasando igual **por
  // accidente**: cualquier guardado a medias de preferencias borra esa marca, y
  // alguna prueba de más arriba lo hacía. O sea que el verde no decía lo que parecía
  // decir, y el día que el orden cambiara se caería sin que nadie entendiera por qué
  // — que es lo que pasó el 2026-11-23.
  //
  // Y va **antes del `goto`** porque la pantalla lee ese estado una sola vez, al
  // montarse: reponerlo con la ventana ya pintada no cambiaría nada.
  await page.request.get("/api/_sugerencia");

  await page.goto("/");
  await conLaBovedaAbierta(page);

  // **La bóveda lo ofrece sola la primera vez** (2.27.2), que es lo que impide
  // que esto sea una función que solo encuentra quien ya la buscaba: el
  // interruptor vive en Ajustes y ahí no entra quien no sabe que existe.
  await seccion(page, "Personal").click();
  const ofrecer = page.locator("#sugerencia-activar");
  await expect(ofrecer).toBeVisible({ timeout: 20_000 });
  await expect(ofrecer).toHaveText(/Touch ID/);

  // Y «Ahora no» la quita **para siempre**, no hasta la próxima vez: una tarjeta
  // que reaparece cada vez que abres la bóveda deja de ser una sugerencia.
  await page.locator("#sugerencia-ahora-no").click();
  await expect(ofrecer).toHaveCount(0);
  await accion(page, "Cerrar la bóveda").click();
  await expect(page.locator("#boveda-activar-al-abrir")).toHaveCount(0);
  await page.locator("#boveda-llave").fill(MAESTRA);
  await accion(page, "Abrir la bóveda").click();
  await expect(page.locator("#boveda-buscar")).toBeVisible({ timeout: 20_000 });
  await expect(ofrecer).toHaveCount(0);

  // **Y la otra forma de ofrecerlo: la casilla de la pantalla de desbloquear**
  // (2.27.3). Activarlo exige la bóveda abierta, así que ahí no puede haber un
  // botón que lo haga; lo que hay es una casilla que lo deja activado **al
  // abrir**, con la maestra recién escrita.
  //
  // Se vuelve a poner como si no se hubiera ofrecido, por el mismo puente que usa
  // la ventana: en una tanda la bóveda es la misma, y la tarjeta de arriba ya ha
  // gastado su turno.
  await volverAOfrecerElDesbloqueo(page);
  await accion(page, "Cerrar la bóveda").click();
  const casilla = page.locator("#boveda-activar-al-abrir");
  await expect(casilla).toBeVisible({ timeout: 20_000 });
  await expect(page.locator("label", { has: casilla })).toContainText("Touch ID");
  await casilla.click();
  await expect(casilla).toBeChecked();
  await page.locator("#boveda-llave").fill(MAESTRA);
  await accion(page, "Abrir la bóveda").click();
  await expect(page.locator("#boveda-buscar")).toBeVisible({ timeout: 20_000 });

  // **Y dentro no se vuelve a ofrecer lo que se acaba de pedir**, se confirma.
  // Faltaba esta línea, y por eso la prueba estaba en verde mientras el cliente
  // veía la tarjeta ofreciéndoselo otra vez después de marcar la casilla.
  await expect(page.getByText("Touch ID activado")).toBeVisible({ timeout: 20_000 });
  await expect(page.locator("#sugerencia-activar")).toHaveCount(0);

  // En Ajustes aparece ya marcado —lo activó abrir, no un botón de allí—, y ahí
  // es donde se dice lo que protege y lo que no.
  await seccion(page, "Ajustes").click();
  await page.getByRole("tab", { name: "Bóveda" }).click();
  const interruptor = page.locator("#desbloqueo-del-sistema");
  await expect(interruptor).toBeVisible({ timeout: 20_000 });
  await expect(interruptor).toBeChecked({ timeout: 20_000 });
  await expect(page.getByText("no de un programa que corra en él")).toBeVisible();

  // **El llavero diciendo que no**, que es la única forma de llegar al campo de la
  // maestra desde que la huella se pide sola: en un Mac se cancela el diálogo, y
  // aquí no hay diálogo que cancelar. Con esto la prueba ejercita además **el
  // camino de cancelar**, que hasta ahora no miraba nadie.
  //
  // Va **antes** de cerrar la bóveda a propósito: puesto después, entre el cierre
  // y la orden cabe la huella automática, y lo que se mira depende de quién llegue
  // primero. Así no hay carrera que valga.
  await page.request.get("/api/_llavero?dice=no");
  await seccion(page, "Personal").click();
  await accion(page, "Cerrar la bóveda").click();
  const conElSistema = page.locator("#boveda-con-el-sistema");
  await expect(conElSistema).toBeVisible({ timeout: 20_000 });
  await expect(conElSistema).toHaveText(/Touch ID/);
  // Cancelar **no se pinta en rojo**: es una decisión, no un fallo.
  await expect(page.locator(".panel .error")).toHaveCount(0);

  // **Y la maestra sigue abriendo** con la ranura del sistema puesta: es la regla
  // que no se puede romper, y por eso se comprueba sin quitarla antes.
  await page.locator("#boveda-llave").fill(MAESTRA);
  await accion(page, "Abrir la bóveda").click();
  await expect(page.locator("#boveda-buscar")).toBeVisible({ timeout: 20_000 });

  // **Y ahora que se pide sola al llegar** (2.27.1), sin pulsar nada.
  //
  // Se comprueba **recargando** con la bóveda cerrada, y no mirando si se vuelve a
  // abrir al cerrarla: eso último no distingue «la huella la abrió» de «no llegó a
  // cerrarse», porque las dos cosas dejan la misma pantalla. Tras recargar, la
  // bóveda está cerrada sin lugar a dudas y nadie ha tocado nada.
  await page.request.get("/api/_llavero?dice=no");
  await accion(page, "Cerrar la bóveda").click();
  await expect(conElSistema).toBeVisible({ timeout: 20_000 });
  await page.request.get("/api/_llavero?dice=si");
  await page.reload();
  await seccion(page, "Personal").click();
  await expect(page.locator("#boveda-buscar")).toBeVisible({ timeout: 20_000 });

  // Y al quitarlo, la pantalla de desbloquear deja de ofrecerlo.
  await seccion(page, "Ajustes").click();
  await page.getByRole("tab", { name: "Bóveda" }).click();
  await page.locator("#desbloqueo-del-sistema").click();
  await expect(page.locator("#desbloqueo-del-sistema")).not.toBeChecked({ timeout: 20_000 });
  await seccion(page, "Personal").click();
  await accion(page, "Cerrar la bóveda").click();
  await expect(page.locator("#boveda-con-el-sistema")).toHaveCount(0);

  // Se deja como estaba, que la bóveda sobrevive entre pruebas.
  await page.locator("#boveda-llave").fill(MAESTRA);
  await accion(page, "Abrir la bóveda").click();
  await expect(page.locator("#boveda-buscar")).toBeVisible({ timeout: 20_000 });

  // **Y la sugerencia no vuelve**, aunque el desbloqueo se haya quitado: se
  // ofreció y se contestó. Una tarjeta que reaparece cada vez que abres la bóveda
  // deja de ser una sugerencia y pasa a ser una insistencia.
  await expect(page.locator("#sugerencia-activar")).toHaveCount(0);

  // **Los 400 esperados se descuentan, y solo aquí.** En el servidor de
  // desarrollo *cualquier* error de Go vuelve como 400, así que cancelar la huella
  // —que es un final legítimo y la razón de ser de esta prueba— deja su línea en
  // la consola. En la ventana no pasa: allí no hay HTTP. Lo que no se descuenta es
  // ningún otro error.
  const inesperados = errores.filter((e) => !/status of 400/.test(e));
  expect(inesperados, inesperados.join(" | ")).toEqual([]);
});

/**
 * **Dos llaves de acceso del mismo sitio se distinguen** (ADR 0048, P3).
 *
 * Lo encontró el cliente en la primera prueba de verdad: creó una llave en GitHub,
 * abrió la bóveda y **había cuatro**, todas de GitHub y todas con la misma cuenta —las
 * tres primeras eran de los intentos que fallaron después de guardarse—. Y en pantalla
 * eran **cuatro filas idénticas**: el título es el nombre del sitio y la segunda línea,
 * la cuenta. No había ningún dato que dijera cuál era cuál.
 *
 * Eso en una contraseña es molesto; en una llave de acceso es otra cosa, porque **no se
 * puede recrear ni corregir**: borrar la que no es cuesta perder la forma de entrar.
 *
 * Lo único que las separa es cuándo se crearon, así que la hora tiene que estar. Se
 * comprueban **los dos sitios** —la lista y la ficha—, porque tener que abrir cuatro
 * entradas para compararlas no es distinguirlas.
 */
test("dos llaves del mismo sitio y la misma cuenta se distinguen por cuándo se crearon", async ({ page }) => {
  const errores = vigilarConsola(page);
  await page.goto("/");
  await conLaBovedaAbierta(page);

  const sitio = `llaves-${Date.now()}.prueba`;
  for (const cual of ["una", "otra"]) {
    await page.evaluate(
      ([s, c]) =>
        fetch("/api/GuardarEnBoveda", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify([
            {
              tipo: "llave",
              titulo: s,
              rpId: s,
              idCredencial: `cred-${c}`,
              nombreVisible: "yo@ejemplo.com",
              usuario: "yo@ejemplo.com",
              algoritmo: -7,
              clavePrivada: `privada-${c}`,
            },
          ]),
        }),
      [sitio, cual],
    );
    // Un segundo entre las dos: las fechas de la bóveda tienen resolución de un
    // segundo, así que sin esperar saldrían **con la misma hora** y la prueba diría
    // que no se distinguen cuando lo que pasa es que se crearon a la vez.
    //
    // Y esta espera es la que destapó que la primera versión llegaba **solo hasta el
    // minuto**: las dos llaves caían en el mismo y salían idénticas, que es justo lo
    // que le pasó al cliente con cuatro intentos seguidos.
    await page.waitForTimeout(1100);
  }
  await page.reload();
  await conLaBovedaAbierta(page);
  await page.locator("#boveda-buscar").fill(sitio);

  const filas = page.locator(".panel:visible .lista-boveda li");
  await expect(filas).toHaveCount(2);
  // **Lo que de verdad se comprueba**: que las dos segundas líneas no dicen lo mismo.
  // Mirar solo que aparece una hora pasaría en verde con las dos idénticas.
  const notas = await filas.locator(".nota").allTextContents();
  expect(notas[0], "las dos filas dicen lo mismo: no hay forma de saber cuál es cuál").not.toBe(notas[1]);
  expect(notas[0]).toContain("yo@ejemplo.com");

  // Y en la ficha —la que se abre al pulsar la fila, no el editor— su propia línea.
  // La primera versión miraba el campo del editor y fallaba por eso: **el dato que
  // distingue tiene que estar donde se mira primero**, no detrás de otro clic.
  await filas.first().locator("button").click();
  const ficha = page.locator(".panel:visible");
  await expect(ficha.getByText("Creada", { exact: true })).toBeVisible();

  expect(errores, errores.join(" | ")).toEqual([]);
});

/**
 * **La ficha de una llave dice si el sitio la reconoce** (ADR 0048), que es lo que
 * distingue una huérfana de una que sirve.
 *
 * Se comprueban los dos estados, y el de «todavía no» es el que importa: una llave
 * recién creada está sin reconocer y eso es **lo normal**, así que el texto tiene que
 * decirlo como un hecho y no como una alarma. Enseñar solo la fecha cuando la hay, y
 * nada cuando no, dejaría la pregunta sin contestar justo en el caso que preocupa.
 */
test("la ficha de una llave dice si se ha usado y si el sitio la reconoce", async ({ page }) => {
  const errores = vigilarConsola(page);
  await page.goto("/");

  /**
   * **Se comprueba que el guardado ha funcionado**, y no es celo: la primera versión
   * de esta prueba tiraba el `fetch` sin mirar la respuesta, pasaba sola y **fallaba en
   * la tanda** — otra prueba baja el reloj de bloqueo de la bóveda, así que para cuando
   * llegaba la segunda escritura la bóveda podía estar cerrada y `GuardarEnBoveda`
   * fallaba en silencio. El síntoma era «no encuentro este texto en la ficha», que no
   * se parece en nada a «no se guardó la entrada».
   */
  const guardar = async (entrada: Record<string, unknown>) => {
    // **Se recarga antes**, y eso tampoco es celo: `conLaBovedaAbierta` espera el
    // buscador o el botón de abrir, y **con una ficha abierta no hay ninguno de los
    // dos** — la ficha sustituye la lista—. El segundo guardado llegaba justo así y se
    // quedaba esperando veinte segundos a un buscador que no podía estar.
    await page.reload();
    await conLaBovedaAbierta(page);
    const r = await page.evaluate(
      (e) =>
        fetch("/api/GuardarEnBoveda", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify([e]),
        }).then((x) => x.status),
      entrada,
    );
    expect(r, "no se ha podido guardar la entrada de la prueba").toBe(200);
  };
  const abrirLaFicha = async (titulo: string) => {
    await page.reload();
    await conLaBovedaAbierta(page);
    await page.locator("#boveda-buscar").fill(titulo);
    const filas = page.locator(".panel:visible .lista-boveda li");
    await expect(filas, `la entrada «${titulo}» no está en la lista`).toHaveCount(1);
    await filas.first().locator("button").click();
    // Y que la ficha abierta es la suya, no la que hubiera antes.
    //
    // **Se pregunta por su título y no por un texto cualquiera** (2026-12-11): desde
    // la ADR 0078 la ficha vive dentro de la pantalla de la bóveda, así que el
    // marcado lleva también las filas de la lista —escondidas donde no se usan— y
    // un `getByText(...).first()` se quedaba con el nombre de la fila, que no se ve.
    // El título de la ficha es su `h2`, y eso no es ambiguo.
    await expect(page.getByRole("heading", { level: 2, name: titulo })).toBeVisible();
  };

  const sitio = `reconocida-${Date.now()}.prueba`;
  const base = {
    tipo: "llave", rpId: sitio, nombreVisible: "yo@ejemplo.com", algoritmo: -7, clavePrivada: "privada",
  };
  await guardar({ ...base, titulo: sitio, idCredencial: "cred-sin" });
  await abrirLaFicha(sitio);

  const ficha = page.locator(".panel:visible");
  // Sin ninguna de las dos señales: el aviso, y ninguno de los dos datos.
  await expect(ficha.getByText("Esfinge no ha apuntado ningún uso de esta llave", { exact: false })).toBeVisible();
  await expect(ficha.getByText("Reconocida por el sitio", { exact: true })).toHaveCount(0);
  await expect(ficha.getByText("Usada", { exact: true })).toHaveCount(0);

  // **Usada pero sin reconocer**, que es el caso corriente y la razón de que haya dos
  // datos: en el «entrar con llave de acceso» de un sitio que no nombra ninguna, esto es
  // lo único que se sabe. El aviso tiene que irse, porque ya se ha entrado con ella.
  const soloUsada = `${sitio}-usada`;
  await guardar({
    ...base, titulo: soloUsada, rpId: soloUsada, idCredencial: "cred-usada",
    usada: "2026-10-01T11:05:00Z",
  });
  await abrirLaFicha(soloUsada);
  await expect(ficha.getByText("Usada", { exact: true })).toBeVisible();
  await expect(ficha.getByText("Reconocida por el sitio", { exact: true })).toHaveCount(0);
  await expect(ficha.getByText("Esfinge no ha apuntado ningún uso de esta llave", { exact: false })).toHaveCount(0);

  // Y con las dos, las dos: no se sustituyen, dicen cosas distintas.
  const conFecha = `${sitio}-ok`;
  await guardar({
    ...base, titulo: conFecha, rpId: conFecha, idCredencial: "cred-con",
    confirmada: "2026-10-01T09:30:00Z", usada: "2026-10-01T11:06:00Z",
  });
  await abrirLaFicha(conFecha);
  await expect(ficha.getByText("Reconocida por el sitio", { exact: true })).toBeVisible();
  await expect(ficha.getByText("Usada", { exact: true })).toBeVisible();
  await expect(ficha.getByText("Esfinge no ha apuntado ningún uso de esta llave", { exact: false })).toHaveCount(0);

  expect(errores, errores.join(" | ")).toEqual([]);
});

/**
 * **Una red wifi guarda sus campos y la ficha dibuja su código** (ADR 0049).
 *
 * Lo que de verdad se comprueba aquí es que el código **llega y se dibuja**: que tenga
 * tantos módulos como dice su lado y que no sea un cuadro vacío. Si lo que dibuja se
 * puede escanear no lo dice ninguna prueba de aquí —eso lo cerró un móvil—, pero que la
 * matriz cruce el puente entera y la ficha la pinte, sí.
 */
test("una red wifi guarda su nombre y la ficha dibuja su código", async ({ page }) => {
  const errores: string[] = [];
  page.on("pageerror", (e) => errores.push(String(e)));
  // El modo local lo elige el beforeEach de arriba, como en todas las demás.
  await page.goto("/");
  await conLaBovedaAbierta(page);

  const dentro = page.locator(".contenido");
  await dentro.getByRole("button", { name: "Nueva", exact: true }).click();
  await dentro.getByRole("tab", { name: "Wi-Fi", exact: true }).click();
  await page.locator("#boveda-titulo").fill("La oficina");
  await page.locator("#boveda-ssid").fill("WEBCAFEINA");
  await page.locator("#boveda-clave-wifi").fill("una-clave-de-prueba");
  await page.locator("#boveda-oculta").check();
  await dentro.getByRole("button", { name: "Guardar", exact: true }).click();

  // Por su nombre y no «la primera»: buscando esto sale también cualquier cuenta de
  // `@webcafeina.com` que haya dejado otra prueba.
  await page.locator("#boveda-buscar").fill("WEBCAFEINA");
  await page.locator(".panel:visible .lista-boveda button", { hasText: "La oficina" }).first().click();

  const ficha = page.locator(".panel:visible");
  await expect(ficha.getByText("Nombre de la red", { exact: true })).toBeVisible();
  await expect(ficha.getByText("WEBCAFEINA", { exact: true })).toBeVisible();
  await expect(ficha.getByText("WPA / WPA2 / WPA3", { exact: true })).toBeVisible();
  await expect(ficha.getByText("Sí, no anuncia su nombre", { exact: true })).toBeVisible();

  // El código: un SVG con sus módulos dentro, y el aviso de lo que es.
  const codigo = ficha.locator(".codigo-wifi svg");
  await expect(codigo).toBeVisible();
  const cuantos = await codigo.locator("rect").count();
  // Uno es el fondo blanco; los demás son módulos oscuros. Un código de red tiene
  // cientos, así que con exigir más de cien se distingue de un cuadro vacío sin atarse
  // a una matriz concreta.
  expect(cuantos, "el código ha salido sin módulos").toBeGreaterThan(100);
  await expect(ficha.getByText("Este dibujo es la contraseña", { exact: false })).toBeVisible();

  expect(errores, errores.join(" | ")).toEqual([]);
});

/**
 * **El apartado «Proyectos»: crear una bóveda de cliente, entrar y volver** (ADR 0050).
 *
 * Lo que de verdad se comprueba aquí, y no es que los botones existan:
 *
 *   - que al entrar en un proyecto **lo que se ve dentro es lo suyo** y no lo de la
 *     bóveda personal, que es lo único que separa de verdad una bóveda de otra;
 *   - que **el título es el nombre del proyecto** y la barra lateral lo repite, porque con
 *     varias bóvedas «Bóveda» a secas ya no identifica nada — y porque dicho solo en un
 *     rótulo pequeño al lado **no bastó**: el cliente lo leyó como su bóveda personal;
 *   - que **se puede salir desde donde se trabaja**, que es lo que antes no existía en
 *     ninguna parte: `VolverALaBovedaPersonal` estaba en Go y no la llamaba nadie, así que
 *     la única forma era bloquear la bóveda y desbloquear;
 *   - y que la pantalla dice lo que no se ve mirándola: que **no hay clave de recuperación
 *     propia**.
 */
test("una bóveda de proyecto: se crea, se entra y lo de dentro es lo suyo", async ({ page }) => {
  const errores = vigilarConsola(page);
  await page.goto("/");
  await conLaBovedaAbierta(page);

  // Una entrada en la bóveda personal, para poder comprobar después que no se ve
  // desde el proyecto.
  const mia = `Mi banco ${Date.now()}`;
  await accion(page, "Nueva").click();
  await page.locator("#boveda-titulo").fill(mia);
  await page.locator("#boveda-secreto").fill("la mia");
  await accion(page, "Guardar").click();
  await expect(page.locator(".lista-boveda").getByRole("button", { name: mia })).toBeVisible({
    timeout: 20_000,
  });

  await seccion(page, "Proyectos").click();
  const panel = page.locator(".panel:visible");

  // **Y lo que ya no se dice**, porque dejó de ser verdad el 2026-10-02: aquí había un
  // aviso de que los proyectos no se sincronizaban. Un texto que miente en la pantalla
  // donde se decide guardar algo es peor que no decir nada, y lo leyó el cliente.
  await expect(panel.getByText("no se sincronizan", { exact: false })).toHaveCount(0);

  const nombre = `Acme ${Date.now()}`;
  await accion(page, "Nuevo proyecto").click();

  // **La ausencia de la ceremonia, explicada antes de crear.** Quien ha creado una
  // bóveda antes espera la clave de recuperación a pantalla entera.
  await expect(panel.getByText("no tiene clave de recuperación propia", { exact: false })).toBeVisible();

  await page.locator("#proyecto-nombre").fill(nombre);
  await accion(page, "Crear").click();

  const fila = panel.locator(".proyectos").getByRole("button", { name: new RegExp(`^${nombre}`) });
  await expect(fila).toBeVisible({ timeout: 20_000 });
  // Recién creada no se ha abierto nunca, y la lista lo dice en vez de dejar el hueco.
  await expect(fila).toContainText("Sin abrir todavía");

  // Se entra: conmuta y lleva a la bóveda.
  await fila.click();
  await expect(page.locator("#boveda-buscar")).toBeVisible({ timeout: 20_000 });

  // **Y el título es el proyecto, con «Proyecto» encima.** No vale que el nombre esté
  // en la barra: estaba, en un rótulo pequeño al lado de un título que seguía diciendo
  // «Bóveda», y así es como se lee la pantalla como si fuera la personal.
  await expect(page.locator(".herramientas h1")).toHaveText(nombre, { timeout: 20_000 });
  await expect(page.locator(".herramientas .antetitulo")).toHaveText("Proyecto");

  // Y en la barra lateral tiene **su fila**, debajo de «Proyectos» y marcada (ADR 0083).
  // «Personal» deja de estarlo: marcarla decía que lo que se mira es tu bóveda.
  const suFila = page.locator(".lateral .proyecto-abierto");
  await expect(suFila).toContainText(nombre);
  await expect(suFila).toHaveAttribute("aria-current", "page");
  await expect(suFila.locator('.estado-boveda[data-abierta="si"]')).toHaveCount(1);
  await expect(seccion(page, "Personal")).not.toHaveAttribute("aria-current", "page");
  await expect(seccion(page, "Personal").locator(".estado-boveda")).toHaveCount(0);

  // **Lo de la bóveda personal no está aquí.** Es la comprobación que importa: sin
  // ella, «se ha abierto otra bóveda» podría ser la misma con otro rótulo.
  await page.locator("#boveda-buscar").fill(mia);
  await expect(page.locator(".panel:visible").getByRole("button", { name: mia })).toHaveCount(0);

  // Se guarda algo que es de este proyecto.
  await page.locator("#boveda-buscar").fill("");
  const deAcme = `Hosting de Acme ${Date.now()}`;
  await accion(page, "Nueva").click();
  await page.locator("#boveda-titulo").fill(deAcme);
  await page.locator("#boveda-secreto").fill("la de acme");
  await accion(page, "Guardar").click();
  await expect(page.locator(".lista-boveda").getByRole("button", { name: deAcme })).toBeVisible({
    timeout: 20_000,
  });

  await seccion(page, "Proyectos").click();
  await expect(panel.locator(".proyectos").getByRole("button", { name: new RegExp(`^${nombre}`) })).toContainText(
    "La estás usando",
  );

  // **Se sale desde donde se trabaja, y el segundo clic dice lo que va a pasar.**
  await suFila.click();
  const salir = page.locator(".herramientas .salir-proyecto");
  await expect(salir).toHaveText("Salir del proyecto");
  await salir.click();
  await expect(salir).toHaveText("Sí, salir y cerrar");
  await salir.click();

  // **Salir deja en la lista de proyectos**, que es lo que dice el botón, y el botón
  // desaparece porque ya no hay ninguno abierto.
  await expect(page.locator(".herramientas h1")).toHaveText("Proyectos", { timeout: 20_000 });
  await expect(page.locator(".herramientas .salir-proyecto")).toHaveCount(0);
  await expect(suFila).toHaveCount(0);

  // Y lo que de verdad lo separa de «Cerrar todo», que es lo que preguntó el cliente:
  // **la bóveda personal vuelve abierta**. Se va a ella sin teclear nada y lo suyo
  // está ahí. Si esto pidiera la maestra, los dos botones volverían a ser lo mismo.
  await seccion(page, "Personal").click();
  await expect(page.locator(".lista-boveda").getByRole("button", { name: mia })).toBeVisible({
    timeout: 20_000,
  });

  expect(errores, errores.join(" | ")).toEqual([]);
});

/**
 * **Una prueba que conmuta de bóveda tiene que dejar abierta la de siempre.**
 *
 * El Go es uno y la bóveda sigue abierta entre pruebas y **entre temas**: una que
 * acabe dentro de un proyecto deja a las siguientes mirando otra bóveda, y lo que
 * se ve entonces son cuatrocientos en la consola y dos pruebas de la lista cayendo
 * sin relación aparente. Es la misma trampa que ya costó una publicación con el
 * `test.skip` de las capturas.
 */
async function volverALaPersonal(page: Page) {
  await seccion(page, "Proyectos").click();
  const salir = page.locator(".herramientas .salir-proyecto");
  // **Si hay un proyecto abierto se le pregunta al botón, no a la lista.** Aquí se
  // miraba `.proyectos li[data-activo="si"]`, y esa lista **se vuelve a pedir al
  // entrar en la sección**: preguntando en el acto todavía no ha llegado, sale cero,
  // el ayudante da por hecho que ya estamos en la personal y **se va dejando el
  // proyecto abierto**. El botón no tiene esa carrera: sale del estado que la ventana
  // ya tenía desde que se entró. La fuga es **anterior** a este botón —el retorno
  // temprano estaba igual cuando esto bloqueaba y desbloqueaba— y lo que la destapó
  // fue que el `title` de la barra lateral diga ahora **cuál** es la bóveda abierta.
  if ((await salir.count()) === 0) return;
  // Por el botón de la barra, que es el camino de verdad desde el 2026-10-02. Antes
  // esto bloqueaba la bóveda y la volvía a abrir, porque salir no estaba en ninguna
  // parte: ésa era la queja del cliente, y un ayudante que hiciera el rodeo dejaría la
  // prueba pasando sin que el camino bueno exista.
  await expect(salir).toHaveText("Salir del proyecto");
  await salir.click();
  // **Se espera a que cambie el rótulo entre los dos clics.** Sin esto los dos caen
  // en el mismo render: el segundo sigue viendo el botón sin armar, lo arma otra vez
  // y **no se sale**. Y la comprobación que había aquí —que el título volviera a
  // «Bóveda» o «Proyectos»— pasaba igual, porque estábamos en «Proyectos» y ése es su
  // título pase lo que pase. El proyecto se quedaba abierto para el tema siguiente.
  await expect(salir).toHaveText("Sí, salir y cerrar");
  await salir.click();
  // Lo que de verdad dice que se ha salido: el botón solo existe con un proyecto
  // abierto, así que su ausencia es la prueba.
  await expect(salir).toHaveCount(0, { timeout: 20_000 });
  await conLaBovedaAbierta(page);
}

/**
 * **Quién tiene acceso a un proyecto** (ADR 0052).
 *
 * Desde la ADR 0083 la fila dice el nombre entero y su estado debajo, y lo que se le
 * puede hacer va detrás de «•••». Lo que se vigila:
 *
 *   - que **el nombre y el punto de la abierta midan**, también con la ventana estrecha:
 *     el nombre llegó a desaparecer del todo con tres botones al lado, y encogido a cero
 *     sigue estando en el DOM;
 *   - que **se llega por los dos caminos** —la fila y la barra de dentro del proyecto, que
 *     es donde el cliente lo buscó— y que «Proyectos» vuelve a la lista;
 *   - y que **la huella va antes** de poder dar el acceso, que es lo único que protege del
 *     servidor en el primer envío (ADR 0043).
 */
test("quién tiene acceso: la fila no pierde el nombre y la huella va antes", async ({ page }) => {
  const errores = vigilarConsola(page);
  await page.goto("/");
  await conLaBovedaAbierta(page);

  const nombre = `Delta con un nombre largo de verdad ${Date.now()}`;
  await seccion(page, "Proyectos").click();
  await accion(page, "Nuevo proyecto").click();
  await page.locator("#proyecto-nombre").fill(nombre);
  await accion(page, "Crear").click();
  const fila = page.locator(".panel:visible .proyectos").getByRole("button", { name: new RegExp(`^${nombre}`) });
  await expect(fila).toBeVisible({ timeout: 20_000 });
  await fila.click();
  await expect(page.locator("#boveda-buscar")).toBeVisible({ timeout: 20_000 });

  await seccion(page, "Proyectos").click();
  const activa = page.locator('.panel:visible .proyectos li[data-activo="si"]');
  await expect(activa).toBeVisible({ timeout: 20_000 });
  // El rótulo es la señal y el punto, el refuerzo: quien no distinga el verde tiene que
  // poder saberlo igual.
  await expect(activa.locator(".estado")).toHaveText("La estás usando");
  const elNombre = activa.locator(".nombre");
  await expect(elNombre).toHaveText(nombre);
  const anchoDeAntes = page.viewportSize();
  for (const ancho of [anchoDeAntes?.width ?? 980, 420]) {
    await page.setViewportSize({ width: ancho, height: anchoDeAntes?.height ?? 680 });
    const cajas = await activa.evaluate((li) => {
      const caja = (s: string) => li.querySelector(s)!.getBoundingClientRect();
      return { nombre: caja(".nombre").width, punto: caja(".punto-activa").width, mas: caja(".mas-acciones").width };
    });
    expect(cajas.nombre, `a ${ancho}, el nombre del proyecto se ha encogido`).toBeGreaterThan(80);
    expect(cajas.punto, `a ${ancho}, el punto de la abierta se ha encogido`).toBeGreaterThan(4);
    expect(cajas.mas, `a ${ancho}, el «•••» se ha encogido`).toBeGreaterThan(18);
  }
  if (anchoDeAntes) await page.setViewportSize(anchoDeAntes);

  // Por la fila.
  const pantalla = page.locator(".panel:visible.el-acceso");
  await enElMenu(page, nombre, "Quién tiene acceso…");
  await expect(pantalla.getByRole("heading", { name: `Quién tiene acceso a «${nombre}»` })).toBeVisible();

  // «Proyectos» de la izquierda es la lista, y no se queda en la pantalla del acceso.
  await seccion(page, "Proyectos").click();
  await expect(pantalla).toHaveCount(0);
  await expect(activa).toBeVisible();

  // Y por la barra, desde dentro.
  await page.locator(".lateral .proyecto-abierto").click();
  await page.locator(".herramientas").getByRole("button", { name: "Quién tiene acceso…" }).click();
  await expect(pantalla).toBeVisible({ timeout: 20_000 });

  // **No se puede dar acceso sin haber mirado la huella.**
  await accion(page, "Dar acceso a otra persona…").click();
  await page.locator("#acceso-correo").fill("alguien@ejemplo.com");
  await expect(accion(page, "Ver su huella")).toBeEnabled();
  await expect(accion(page, "Dar acceso")).toHaveCount(0);

  // **Y al salir del proyecto, esto se cierra solo**: se quedaba desplegado y sin forma de
  // cerrarlo. Lo vio el cliente (2026-10-06).
  await volverALaPersonal(page);
  await seccion(page, "Proyectos").click();
  await expect(page.locator(".panel:visible .proyectos li").first()).toBeVisible({ timeout: 20_000 });
  await expect(pantalla, "«Quién tiene acceso» sigue ahí tras salir del proyecto").toHaveCount(0);

  expect(errores, errores.join(" | ")).toEqual([]);
});

/**
 * **El «•••» de una fila** (ADR 0083): solo ofrece lo que se puede hacer con ésa, se maneja
 * con el teclado y **cae en la pantalla**. Lo último se mide con la fila de abajo del todo,
 * que es donde un menú que siempre abre hacia abajo se sale.
 */
test("el menú de un proyecto se maneja con el teclado y no se sale de la ventana", async ({ page }) => {
  const errores = vigilarConsola(page);
  await page.route("**/api/Proyectos", (ruta) =>
    ruta.fulfill({
      json: Array.from({ length: 5 }, (_, i) => ({
        ref: `p${i}`,
        nombre: `Cliente ${i}`,
        creado: "2026-01-01T10:00:00Z",
        usado: "",
        archivado: false,
        activo: false,
        enEsteEquipo: i !== 1,
      })),
    }),
  );
  await page.goto("/");
  await conLaBovedaAbierta(page);
  await seccion(page, "Proyectos").click();
  const filas = page.locator(".panel:visible .proyectos li");
  await expect(filas).toHaveCount(5, { timeout: 20_000 });

  // Uno que no está en este equipo solo se puede bajar.
  await expect(filas.nth(1).getByRole("button", { name: "Bajar a este equipo" })).toBeVisible();
  await expect(filas.nth(1).getByRole("button", { name: /^Más acciones/ })).toHaveCount(0);

  // La ventana se deja justo por debajo de la última fila.
  const ultima = filas.nth(4);
  const abajo = await ultima.evaluate((li) => li.getBoundingClientRect().bottom);
  const tamano = page.viewportSize()!;
  await page.setViewportSize({ width: tamano.width, height: Math.ceil(abajo) + 20 });
  const mas = ultima.getByRole("button", { name: "Más acciones de «Cliente 4»" });
  await mas.focus();
  await page.keyboard.press("Enter");
  const menu = ultima.getByRole("menu");
  await expect(menu.getByRole("menuitem")).toHaveText(["Abrir", "Cambiar el nombre…", "Al acabar…"]);
  await expect(menu.getByRole("menuitem").first()).toBeFocused();
  const caja = (await menu.boundingBox())!;
  expect(caja.y, "el menú se sale por arriba").toBeGreaterThanOrEqual(0);
  expect(caja.y + caja.height, "el menú se sale por abajo").toBeLessThanOrEqual(Math.ceil(abajo) + 20);

  await page.keyboard.press("ArrowUp");
  await expect(menu.getByRole("menuitem").last()).toBeFocused();
  await page.keyboard.press("Escape");
  await expect(menu).toHaveCount(0);
  await expect(mas, "al cerrar con Escape se pierde el foco").toBeFocused();
  await page.setViewportSize(tamano);

  // El buscador filtra por el nombre, y dice cuándo no hay ninguno.
  await page.locator("#proyecto-buscar").fill("cliente 3");
  await expect(filas).toHaveCount(1);
  await page.locator("#proyecto-buscar").fill("nadie");
  await expect(filas).toHaveCount(0);
  await expect(page.locator(".panel:visible")).toContainText("Ningún proyecto se llama así");

  expect(errores, errores.join(" | ")).toEqual([]);
});

/**
 * Lo que cada hoja de sistema puede pisar de estas pantallas, medido en los cinco aspectos
 * (ADR 0083). Las tres se vieron en una captura: la regla general de botón de GNOME apagaba
 * el proyecto dormido y ponía en negrita su segunda línea, y en oscuro la bóveda elegida
 * para llevar una entrada no se distinguía de las demás.
 */
for (const sistema of ["base", "darwin", "windows", "linux", "linux&escritorio=kde"]) {
  test(`las filas de proyectos se leen en ${sistema}`, async ({ page }) => {
    await page.goto("/");
    await conLaBovedaAbierta(page);
    await entradasDeEjemplo(page);

    await irAProyectos(page, "pr-lista", `sistema=${sistema}`);
    const fila = page.locator(".panel:visible .proyectos li").filter({ hasText: "Dormido en este equipo" }).first();
    const leida = await fila.evaluate((li) => ({
      opacidad: getComputedStyle(li.querySelector(".abrir-proyecto")!).opacity,
      nombre: li.querySelector(".nombre")!.getBoundingClientRect(),
      estado: li.querySelector(".estado")!.getBoundingClientRect(),
      peso: getComputedStyle(li.querySelector(".estado")!).fontWeight,
    }));
    expect(leida.opacidad, "un proyecto dormido sale apagado").toBe("1");
    expect(leida.estado.top, "el estado no va debajo del nombre").toBeGreaterThanOrEqual(leida.nombre.bottom - 1);
    expect(leida.peso, "la segunda línea pesa como un botón").toBe("400");

    await irAProyectos(page, "co-llevar", `sistema=${sistema}`);
    const opciones = page.locator(".panel:visible .proyectos li");
    const fondo = (i: number) => opciones.nth(i).evaluate((e) => getComputedStyle(e).backgroundColor);
    const elegida = await opciones.evaluateAll((ls) => ls.findIndex((l) => l.getAttribute("data-elegida") === "si"));
    expect(elegida, "no hay ninguna elegida").toBeGreaterThanOrEqual(0);
    expect(await fondo(elegida), "la elegida no se distingue").not.toBe(await fondo(elegida === 0 ? 1 : 0));
    await page.unrouteAll({ behavior: "ignoreErrors" });
  });
}

/**
 * **«Personal» con un proyecto abierto es salir de él** (ADR 0083), y por eso son dos
 * clics: cierra la bóveda de un cliente. El primero lo dice en la propia fila y en el botón
 * de la barra, que son el mismo gesto.
 */
test("«Personal» sale del proyecto en dos clics y lleva a tu bóveda", async ({ page }) => {
  const errores = vigilarConsola(page);
  await page.goto("/");
  await conLaBovedaAbierta(page);

  const nombre = `Salida ${Date.now()}`;
  await seccion(page, "Proyectos").click();
  await accion(page, "Nuevo proyecto").click();
  await page.locator("#proyecto-nombre").fill(nombre);
  await accion(page, "Crear").click();
  await page.locator(".panel:visible .proyectos").getByRole("button", { name: new RegExp(`^${nombre}`) }).click();
  await expect(page.locator(".herramientas h1")).toHaveText(nombre, { timeout: 20_000 });

  const personal = seccion(page, "Personal");
  await personal.click();
  // Con uno no se ha ido a ninguna parte.
  await expect(personal).toContainText("Otra vez para salir");
  await expect(page.locator(".herramientas .salir-proyecto")).toHaveText("Sí, salir y cerrar");
  await expect(page.locator(".herramientas h1")).toHaveText(nombre);
  // El aviso cabe en la fila: no se lee otra cosa al pulsar por segunda vez.
  const pie = await personal.locator(".pie-de-fila").evaluate((e) => e.scrollWidth - e.clientWidth);
  expect(pie, "el aviso de la fila sale recortado").toBeLessThanOrEqual(0);

  await personal.click();
  await expect(page.locator(".herramientas h1")).toHaveText("Personal", { timeout: 20_000 });
  await expect(page.locator(".lateral .proyecto-abierto")).toHaveCount(0);
  await expect(personal).toHaveAttribute("aria-current", "page");
  await expect(page.locator("#boveda-buscar")).toBeVisible({ timeout: 20_000 });

  expect(errores, errores.join(" | ")).toEqual([]);
});

/**
 * **El selector del servidor** (ADR 0057): sale dentro de un proyecto, dice lo que
 * cuesta, y **sin servidor puesto no se menciona en ninguna parte**.
 *
 * Lo que de verdad vigila es lo segundo. Un interruptor que da acceso a una máquina
 * cuya llave está en un fichero no puede aparecer porque sí: aparece porque alguien
 * ha dicho en Ajustes cuál es su servidor. Y la frase que dice qué no protege es la
 * regla de Touch ID —se dice en la pantalla donde se activa, no solo en la
 * documentación—, así que se comprueba que está, no que exista el interruptor.
 *
 * **Y desde la ADR 0058, que no sale hasta que su huella se ha comparado.** Eso es lo
 * que esta prueba vigila ahora: con el correo puesto y la huella sin comparar el
 * interruptor **no está**, y en su sitio hay una frase que dice qué falta. Antes
 * aparecía, y pulsarlo sellaba la clave de la bóveda hacia unas llaves que nadie había
 * mirado — justo lo que con una persona esta misma pantalla te obliga a hacer.
 *
 * Lo que esta prueba **no** hace es confirmar la huella ni pulsarlo: las dos cosas
 * exigen una cuenta, y aquí se trabaja en local. Eso lo recorre entero
 * `TestPaseoDeUnProyectoHastaUnServidor`, contra el servidor de verdad.
 */
test("el selector del servidor: sin su huella comparada no sale, y dice qué falta", async ({ page }) => {
  const errores = vigilarConsola(page);
  await page.goto("/");
  await conLaBovedaAbierta(page);

  // Primero: sin servidor puesto, **no se menciona**.
  await seccion(page, "Proyectos").click();
  const nombre = `Servidor ${Date.now()}`;
  await accion(page, "Nuevo proyecto").click();
  await page.locator("#proyecto-nombre").fill(nombre);
  await accion(page, "Crear").click();
  const fila = page.locator(".panel:visible .proyectos").getByRole("button", { name: new RegExp(`^${nombre}`) });
  await expect(fila).toBeVisible({ timeout: 20_000 });
  await fila.click();
  await expect(page.locator("#boveda-buscar")).toBeVisible({ timeout: 20_000 });

  const abrirElAcceso = async () => {
    await seccion(page, "Proyectos").click();
    await enElMenu(page, nombre, "Quién tiene acceso…");
    await expect(page.locator(".panel:visible.el-acceso .personas")).toBeVisible({ timeout: 20_000 });
  };
  const elInterruptor = page
    .locator(".panel:visible.el-acceso")
    .getByRole("checkbox", { name: "Trabajar con esta bóveda en el servidor" });

  await abrirElAcceso();
  await expect(
    elInterruptor,
    "sale el selector del servidor sin que nadie haya dicho cuál es su servidor",
  ).toHaveCount(0);

  // Ahora se dice cuál es, en Ajustes → Cuenta.
  await seccion(page, "Ajustes").click();
  await page.getByRole("tab", { name: "Cuenta" }).click();
  const campo = page.locator("#correo-del-servidor");
  await expect(campo).toBeVisible({ timeout: 20_000 });
  await campo.fill("servidor@ejemplo.com");
  await campo.blur();
  // Lo que cuesta se dice **aquí también**, donde se configura.
  await expect(
    page.locator(".contenido").getByText("quien entre en él abre las bóvedas que le marques", { exact: false }),
  ).toBeVisible();
  // Y se retrata, porque el glifo del servidor es nuevo y **un icono se mira**: un
  // `<svg>` mal dibujado pasa todas las aserciones del mundo.
  await page.locator(".contenido .bloque", { has: page.locator("#correo-del-servidor") }).screenshot({
    path: `test-results/servidor-en-ajustes-${test.info().project.name}.png`,
  });
  // **Y se deja Ajustes en otra pestaña a propósito.** Esta pantalla no se desmonta, así
  // que si se queda en «Cuenta» volver desde el proyecto la encuentra ya puesta y la
  // aserción de más abajo pasaría **con el camino roto**: comprobaría que se ve algo que
  // no se ha movido. Dejándola en «Agentes», llegar a la huella exige que el botón haga
  // su trabajo.
  await page.getByRole("tab", { name: "Agentes" }).click();

  // **Y con el correo puesto todavía no sale: falta comparar su huella** (ADR 0058).
  //
  // Hasta esa ficha, aquí el interruptor ya aparecía — y pulsarlo sellaba la clave de
  // esta bóveda hacia las llaves públicas que el servidor de cuentas diera para esa
  // dirección, **sin que nadie las hubiera comparado nunca**. Con una persona esta misma
  // pantalla te obliga a mirar la huella antes de dejarte dar el acceso; el interruptor
  // se lo saltaba. Esta aserción es la que dice que ya no.
  await abrirElAcceso();
  const bloque = page.locator(".panel:visible.el-acceso");
  await expect(
    elInterruptor,
    "el interruptor sale con la huella del servidor sin comparar",
  ).toHaveCount(0);
  // Y no se queda callado: dice qué falta y dónde se arregla, que si no esto parece que
  // el correo no se ha guardado.
  await expect(bloque.getByText("su huella sin comparar", { exact: false })).toBeVisible();
  // **Y lleva allí en vez de dictar la ruta** (2026-11-09). Antes decía «compárala en
  // Ajustes → Cuenta», que es darle indicaciones a quien está en otra pantalla; el
  // cliente recorrió esto entero y dijo que no era nada intuitivo. Es el camino inverso
  // del de «Quién tiene acceso…», que existe por esta misma razón.
  const irALaCuenta = bloque.getByRole("button", { name: "Comparar su huella" });
  await expect(irALaCuenta).toBeVisible();
  await bloque.screenshot({ path: `test-results/selector-sin-huella-${test.info().project.name}.png` });

  // **Y el botón abre Ajustes en la pestaña Cuenta**, sin que nadie toque el segmentado:
  // eso es lo que se comprueba, no que el aviso nombre un sitio.
  //
  // Lo que no hace esta prueba es **confirmar la huella**: comparar exige preguntarle al
  // servidor de cuentas quién es esa dirección, y aquí se trabaja en local. Así que el
  // interruptor no llega a salir nunca en este fichero — lo que se vigila es la puerta.
  // El camino entero con una cuenta de verdad lo recorre `TestPaseoDeUnProyectoHastaUnServidor`.
  await irALaCuenta.click();
  await expect(
    page.locator(".contenido").getByText("Falta comparar su huella", { exact: false }),
  ).toBeVisible({ timeout: 20_000 });
  await expect(page.locator(".contenido").getByRole("button", { name: "Ver su huella" })).toBeVisible();

  // Y se quita diciendo que no hay servidor, que es el camino de vuelta: lo que no
  // existe no se menciona.
  await page.locator("#correo-del-servidor").fill("");
  await page.locator("#correo-del-servidor").blur();
  await abrirElAcceso();
  await expect(
    elInterruptor,
    "el selector sigue ahí después de quitar el servidor de Ajustes",
  ).toHaveCount(0);
  await expect(
    bloque.getByText("su huella sin comparar", { exact: false }),
    "el aviso de la huella sigue ahí sin ningún servidor puesto",
  ).toHaveCount(0);

  // **Y se sale del proyecto**, que una prueba que conmuta de bóveda tiene que dejar
  // abierta la de siempre (ADR 0050).
  await volverALaPersonal(page);

  expect(errores, errores.join(" | ")).toEqual([]);
});

/**
 * Y lo que la lista tiene que decir cuando **no se puede hacer nada**: con la bóveda
 * cerrada no hay nombres que enseñar, porque viven dentro de ella.
 */
test("con la bóveda cerrada, Proyectos dice qué hacer y no enseña ningún nombre", async ({ page }) => {
  const errores = vigilarConsola(page);
  await page.goto("/");
  await conLaBovedaAbierta(page);

  // Se cierra a mano, que es lo que hace el botón de la bóveda.
  await accion(page, "Cerrar la bóveda").click();

  await seccion(page, "Proyectos").click();
  const panel = page.locator(".panel:visible");
  // Se cita **el trozo que lleva el significado**, no la frase entera: lo que esta
  // prueba vigila es que se diga qué hacer, y pinchando toda la frase se cae con
  // cada retoque de los textos — pasó con la auditoría del 2026-11-23.
  await expect(panel.getByText("Abre tu bóveda", { exact: false })).toBeVisible({
    timeout: 20_000,
  });
  // Y no hay lista: no es que esté vacía, es que no se puede leer.
  await expect(panel.locator(".proyectos")).toHaveCount(0);

  expect(errores, errores.join(" | ")).toEqual([]);
});

/**
 * **Llevar una entrada a otra bóveda** (ADR 0050, E3).
 *
 * Lo que se comprueba es el camino entero y por los dos lados: que sale de donde
 * estaba, que **aparece en la otra con su contraseña**, y que aquí queda en la
 * papelera en vez de borrarse. Sin lo del medio, «se movió» podría ser «se perdió».
 */
test("una entrada se lleva a la bóveda de un proyecto, con su contraseña", async ({ page }) => {
  const errores = vigilarConsola(page);
  await page.goto("/");
  await conLaBovedaAbierta(page);

  const proyecto = `Beta ${Date.now()}`;
  await seccion(page, "Proyectos").click();
  await accion(page, "Nuevo proyecto").click();
  await page.locator("#proyecto-nombre").fill(proyecto);
  await accion(page, "Crear").click();
  await expect(
    page.locator(".panel:visible .proyectos").getByRole("button", { name: new RegExp(`^${proyecto}`) }),
  ).toBeVisible({ timeout: 20_000 });

  // Una entrada en la bóveda personal.
  await seccion(page, "Personal").click();
  const titulo = `Servidor de Beta ${Date.now()}`;
  await accion(page, "Nueva").click();
  await page.locator("#boveda-titulo").fill(titulo);
  await page.locator("#boveda-usuario").fill("root");
  await page.locator("#boveda-secreto").fill("la-del-servidor");
  await accion(page, "Guardar").click();

  const fila = page.locator(".lista-boveda").getByRole("button", { name: titulo });
  await expect(fila).toBeVisible({ timeout: 20_000 });
  await fila.click();

  await accion(page, "Llevar a otra bóveda").click();
  // Se elige a cuál y **el botón dice adónde va**.
  await page.locator(".panel:visible .elegible").filter({ hasText: proyecto }).click();
  await expect(page.getByRole("radio", { name: proyecto })).toBeChecked();
  await accion(page, `Mover a ${proyecto}`).click();

  // Ya no está aquí viva, **y lo que se dice es adónde ha ido y qué queda**.
  await expect(page.locator(".contenido")).toContainText("papelera", { timeout: 20_000 });
  await page.locator("#boveda-buscar").fill(titulo);
  await expect(page.locator(".lista-boveda").getByRole("button", { name: titulo })).toHaveCount(0);

  // Y en el proyecto está, **con su contraseña**: eso es lo que separa moverla de
  // perderla.
  await seccion(page, "Proyectos").click();
  await page
    .locator(".panel:visible .proyectos")
    .getByRole("button", { name: new RegExp(`^${proyecto}`) })
    .click();
  await expect(page.locator("#boveda-buscar")).toBeVisible({ timeout: 20_000 });
  const llegada = page.locator(".lista-boveda").getByRole("button", { name: titulo });
  await expect(llegada).toBeVisible({ timeout: 20_000 });
  await llegada.click();
  await accion(page, "Ver").first().click();
  await expect(page.locator(".contenido")).toContainText("la-del-servidor", { timeout: 20_000 });

  await volverALaPersonal(page);
  expect(errores, errores.join(" | ")).toEqual([]);
});

/**
 * **Entregar un proyecto, archivarlo y borrarlo** (ADR 0050 E6, ADR 0051).
 *
 * Las tres van detrás de «Al acabar…» porque se usan una vez en la vida de un
 * proyecto. Lo que se comprueba de cada una es lo que la distingue: entregar
 * **enseña la clave de recuperación una vez**, archivar **no se ofrece sin cuenta** y
 * borrar **pide la contraseña maestra**.
 */
test("al acabar un proyecto: entregarlo, archivarlo y borrarlo", async ({ page }) => {
  const errores = vigilarConsola(page);
  await page.goto("/");
  await conLaBovedaAbierta(page);

  const nombre = `Gamma ${Date.now()}`;
  await seccion(page, "Proyectos").click();
  await accion(page, "Nuevo proyecto").click();
  await page.locator("#proyecto-nombre").fill(nombre);
  await accion(page, "Crear").click();

  const panel = page.locator(".panel:visible");
  const fila = panel.locator(".proyectos li").filter({ hasText: nombre });
  await expect(fila).toBeVisible({ timeout: 20_000 });

  // --- Entregar: la ceremonia de la clave de recuperación, una vez ---
  await enElMenu(page, nombre, "Al acabar…");
  await panel.getByRole("button", { name: "Entregársela al cliente…" }).click();
  // **Se dice que la contraseña va por otro camino**, que es lo que convierte
  // entregar un fichero en entregarlo bien.
  await expect(panel.getByText("Dísela por otro camino", { exact: false })).toBeVisible();
  await panel.locator(`input[type="password"]`).first().fill("la contraseña del cliente");
  await accion(page, "Elegir dónde guardarla").click();

  const clave = page.locator(".clave-recuperacion");
  await expect(clave).toBeVisible({ timeout: 20_000 });
  await expect(clave).toHaveText(/^ESF(-[0-9A-HJKMNP-TV-Z]{4})+$/);
  const seguir = accion(page, "Continuar");
  await expect(seguir).toBeDisabled();
  await page.getByText("La he apuntado en un sitio seguro").click();
  await seguir.click();

  // Y el proyecto sigue aquí: entregar es dar una copia.
  await expect(panel.locator(".proyectos li").filter({ hasText: nombre })).toBeVisible({ timeout: 20_000 });

  // --- Archivar: aquí no hay cuenta, así que no se ofrece ---
  //
  // Hasta el 2026-12-17 esta prueba archivaba y comprobaba que la fila dijera «Dormido en
  // este equipo». Pasaba en verde **habiendo borrado la única copia de la bóveda**: sin
  // cuenta no hay otra. El camino entero, ida y vuelta, está en `cuentas.spec.ts`.
  await enElMenu(page, nombre, "Al acabar…");
  await expect(panel.getByRole("button", { name: "Archivarla" })).toBeDisabled();
  await expect(panel.locator(".al-acabar .ajuste").filter({ hasText: "Archivarla" })).toContainText("la única copia");

  expect(errores, errores.join(" | ")).toEqual([]);
});

/** Y borrar **pide la contraseña maestra**: es lo único irreversible que hay aquí. */
test("borrar una bóveda de proyecto pide la contraseña maestra", async ({ page }) => {
  const errores = vigilarConsola(page);
  await page.goto("/");
  await conLaBovedaAbierta(page);

  const nombre = `Delta ${Date.now()}`;
  await seccion(page, "Proyectos").click();
  await accion(page, "Nuevo proyecto").click();
  await page.locator("#proyecto-nombre").fill(nombre);
  await accion(page, "Crear").click();

  const panel = page.locator(".panel:visible");
  const fila = panel.locator(".proyectos li").filter({ hasText: nombre });
  await expect(fila).toBeVisible({ timeout: 20_000 });
  await enElMenu(page, nombre, "Al acabar…");
  await panel.getByRole("button", { name: "Borrarla…" }).click();

  // **Se dice que no se puede deshacer antes de pedir nada.**
  await expect(panel.getByText("Esto no se puede deshacer", { exact: false })).toBeVisible();

  // Con una contraseña que no es, no se borra y se dice.
  await panel.locator(`input[type="password"]`).first().fill("esa no es la maestra");
  await accion(page, "Borrarla para siempre").click();
  await expect(panel.locator(".error")).toBeVisible({ timeout: 20_000 });
  await expect(panel.locator(".proyectos li").filter({ hasText: nombre })).toBeVisible();
  // Ese rechazo es lo que la prueba venía a provocar: el 400 que deja en la consola
  // es la respuesta correcta, no un fallo.
  olvidarEsperado(errores, /BorrarProyecto|Failed to load resource/);

  // Con la buena, se va de la lista.
  await panel.locator(`input[type="password"]`).first().fill(MAESTRA);
  await accion(page, "Borrarla para siempre").click();
  await expect(panel.locator(".proyectos li").filter({ hasText: nombre })).toHaveCount(0, { timeout: 20_000 });

  expect(errores, errores.join(" | ")).toEqual([]);
});

/**
 * **La fila de una bóveda compartida a la que te han quitado el acceso** (ADR 0053).
 *
 * Con fecha de retirada, esa fila ya **no es una bóveda**: el fichero se borró de este
 * equipo al enterarse, así que no se puede abrir y lo que tiene que hacer es contar qué
 * pasó. La fila se queda tachada porque sin ella no hay forma de decir cuál era — y el
 * nombre no puede guardarse fuera de la bóveda, que es lo que descartó apuntarlo al
 * lado de las preferencias.
 *
 * **La lista se inyecta por el puente**, y es a propósito: montar el estado de verdad
 * pide dos cuentas y revocar entre ellas, que es lo que ya bloquea otras dos filas de
 * `deuda.md`. Lo que esta prueba tiene que cubrir es **la pantalla** —que no se pueda
 * pulsar, que diga por qué y que el botón cambie de nombre—; que Go tache la fila y
 * borre el fichero se prueba en Go, y que el servidor lo diga, en el servidor.
 */
test("una bóveda compartida retirada se enseña como aviso y no se puede abrir", async ({ page }) => {
  const errores = vigilarConsola(page);
  await page.route("**/api/Compartidas", async (route) => {
    await route.fulfill({
      status: 200,
      contentType: "application/json",
      body: JSON.stringify([
        {
          dueno: "0123456789abcdef",
          ref: "aaaabbbbccccdddd",
          nombre: "Beta Industrial",
          permiso: "editar",
          huella: "RB9J-JDRB-P6NP-R51B",
          usado: "2026-10-05T10:00:00Z",
          enEsteEquipo: false,
          retirada: "2026-10-07T09:00:00Z",
        },
        {
          dueno: "0123456789abcdef",
          ref: "1111222233334444",
          nombre: "Gamma Viva",
          permiso: "ver",
          huella: "RB9J-JDRB-P6NP-R51B",
          usado: "2026-10-06T10:00:00Z",
          enEsteEquipo: true,
          retirada: "",
        },
      ]),
    });
  });
  await page.goto("/");
  await conLaBovedaAbierta(page);
  await seccion(page, "Proyectos").click();

  const retirada = page.locator(".panel:visible .compartidas li.retirada");
  await expect(retirada).toBeVisible({ timeout: 20_000 });

  // **Lo que dice**, con el nombre dentro: sin él, el aviso no sirve de nada.
  await expect(retirada).toContainText("Beta Industrial");
  await expect(retirada).toContainText("Te quitaron el acceso");
  await expect(retirada).toContainText("se ha borrado de este equipo");

  // **Y no se puede abrir.** No hay botón de abrir, que es lo que evita que alguien
  // pulse y se encuentre un error de un fichero que ya no está.
  await expect(retirada.locator("button.abrir-proyecto")).toHaveCount(0);
  await expect(retirada.getByRole("button", { name: "Quitarla de la lista" })).toBeVisible();

  // **Y el aviso ocupa el sitio del botón que no está**, medido y no supuesto: encogido
  // contra el botón de quitarla, la única explicación que hay se parte por donde caiga.
  // Es la lección del nombre del proyecto que desaparecía con tres botones al lado.
  const caja = await retirada.locator(".estado").boundingBox();
  expect(caja?.width ?? 0, "el aviso de la bóveda retirada se ha encogido").toBeGreaterThan(200);

  // Y la que sigue viva se abre como siempre: la retirada no contagia a las demás.
  const viva = page.locator(".panel:visible .compartidas li").filter({ hasText: "Gamma Viva" });
  await expect(viva.locator(".abrir-proyecto")).toBeVisible();
  await viva.getByRole("button", { name: "Más acciones de «Gamma Viva»" }).click();
  await expect(viva.getByRole("menuitem")).toHaveText(["Abrir", "Dejar de verla"]);
  await page.keyboard.press("Escape");

  await page.locator(".panel:visible .compartidas").screenshot({
    path: `test-results/compartida-retirada-${test.info().project.name}.png`,
  });
  expect(errores, errores.join(" | ")).toEqual([]);
});

/**
 * **El canal con los agentes de IA en Ajustes** (ADR 0054): viene apagado, se enciende,
 * y lo que la pantalla dice es lo que hay que decir.
 *
 * Lo del aviso no es decoración. La ADR obliga a que **esta pantalla** diga que contra
 * un agente que puede ejecutar órdenes en el equipo lo que protege no es el
 * portapapeles, sino que cada uso se apruebe y quede apuntado — igual que la de Touch
 * ID dice que es un cerrojo y no una llave. Una frase así se borra en un refactor sin
 * que nadie lo note, y por eso hay una aserción que la vigila.
 */
/**
 * **El permiso de los agentes es del equipo, y la pantalla tiene que decir eso**
 * (2026-10-20).
 *
 * Era una lista de «agentes permitidos» con un nombre y un «Retirar» por fila, o sea la
 * forma de un permiso por programa. Y no lo es: el testigo que guarda el cliente MCP vive
 * en un fichero por usuario, así que lo crea el primero que llega y lo reutilizan todos.
 * El cliente instaló Claude Code, entró con el permiso que le había dado a Claude Desktop
 * **y aquí seguía saliendo un solo agente, con el nombre del otro**.
 *
 * Y lo grave de por qué nadie lo vio: **esta lista no tenía ninguna prueba de interfaz**.
 * Lo que no se mira no se mira.
 */
test("el permiso de los agentes es del equipo y dice quién ha hablado", async ({ page }) => {
  const errores = vigilarConsola(page);
  await page.route("**/api/EstadoDelAgente", async (route) => {
    await route.fulfill({
      status: 200,
      contentType: "application/json",
      body: JSON.stringify({
        encendido: true,
        escuchando: true,
        donde: "/tmp/agentes.sock",
        // **Una fila**, con quién lo pidió y quién ha hablado de verdad.
        permitidos: [
          {
            quien: "Claude (claude-ai)",
            desde: "2026-10-08T14:07:00Z",
            clientes: [
              { quien: "Claude Code", ultima: "2026-10-20T09:30:00Z" },
              { quien: "Claude (claude-ai)", ultima: "2026-10-19T12:00:00Z" },
            ],
          },
        ],
        configuracion: "{}",
        valvula: { abierta: false, quedan: 0, usadas: 0, tope: 20 },
      }),
    });
  });
  await page.goto("/");
  await conLaBovedaAbierta(page);
  await seccion(page, "Ajustes").click();
  await page.getByRole("tab", { name: "Agentes" }).click();

  const panel = page.locator(".panel:visible");
  // **Lo que es**: el permiso de este equipo, no una lista de programas.
  await expect(panel).toContainText("Permiso de este equipo");
  await expect(panel).toContainText("Desde el");
  // **Y quién ha hablado de verdad**, que es lo que contesta «¿quién usa esto?».
  await expect(panel).toContainText("Claude Code");
  await expect(panel).toContainText("Claude (claude-ai)");

  // Y **no** vuelve a decir «Agentes permitidos», que es el rótulo que hacía creer que
  // el permiso era por programa.
  await expect(panel).not.toContainText("Agentes permitidos");

  await panel.screenshot({ path: `test-results/permiso-equipo-${test.info().project.name}.png` });
  expect(errores, errores.join(" | ")).toEqual([]);
});

test("el canal con los agentes viene apagado, se enciende y dice lo que es", async ({ page }) => {
  const errores = vigilarConsola(page);
  await page.goto("/");
  await conLaBovedaAbierta(page);
  await seccion(page, "Ajustes").click();

  // **Ajustes va por pestañas desde la 2.46.0**: cada sección se abre, no se baja.
  await page.getByRole("tab", { name: "Agentes" }).click();

  const casilla = page.getByRole("checkbox", { name: "Dejar que un agente de IA consulte la bóveda" });
  await expect(casilla).toBeVisible({ timeout: 20_000 });
  // **Apagado de fábrica**, que es el lado seguro de equivocarse.
  await expect(casilla).not.toBeChecked();

  // Y el aviso que la ficha exige, con sus dos mitades.
  const panel = page.locator(".panel:visible");
  await expect(panel).toContainText("acaba en la conversación de su modelo");
  await expect(panel).toContainText("que cada uso te lo pregunte y quede apuntado");

  // Se enciende con `click`, no con `check`: el estado lo decide Go y vuelve después,
  // y `check` exige que cambie en el mismo clic.
  await casilla.click();
  await expect(casilla).toBeChecked({ timeout: 20_000 });

  // Y entonces dice por dónde escucha y **cómo se conecta cada cliente**, que no es
  // lo mismo con otro nombre: Claude Code necesita `--scope user` o queda registrado
  // solo en una carpeta, y VS Code lee `servers` donde los demás leen `mcpServers`.
  // Con el bloque equivocado **ninguno de los dos da error**, así que la pantalla
  // tiene que enseñar los cuatro caminos por separado.
  // **Detrás de su botón** (ADR 0082): son dos pantallas de texto que se leen una vez.
  await expect(panel.locator(".conectar")).toHaveCount(0);
  await accion(page, "Cómo se conecta un programa…").click();
  await expect(panel).toContainText("agentes.sock");

  // Claude Desktop es lo primero y es un botón, no una descarga.
  await expect(panel.getByRole("button", { name: "Guardar el paquete…" })).toBeVisible();

  // Claude Code: la orden, con la ruta entera y con el ámbito.
  await panel.getByRole("tab", { name: "Claude Code" }).click();
  const orden = page.locator("#config-mcp-orden");
  await expect(orden).toBeVisible();
  await expect(orden).toHaveValue(/^claude mcp add --scope user esfinge \//);
  // **Y que esa misma orden vale dentro del editor.** Es la distinción que el cliente
  // tuvo que señalar: en un IDE hay dos agentes —el del propio editor y Claude con su
  // extensión— y cada uno lee su configuración. Sin esta frase, quien usa Claude
  // dentro de Cursor se va a la pestaña de Cursor y configura el agente que no es.
  await expect(panel).toContainText("Vale también dentro de tu editor");

  // Y las otras dos lo dicen por su lado, que es donde se equivoca uno.
  await panel.getByRole("tab", { name: "Cursor" }).click();
  await expect(panel).toContainText("el agente propio de Cursor");

  // Cursor: el bloque de siempre, con la ruta absoluta.
  await panel.getByRole("tab", { name: "Cursor" }).click();
  const config = page.locator("#config-mcp");
  await expect(config).toBeVisible();
  await expect(config).toHaveValue(/"mcpServers"/);
  await expect(config).toHaveValue(/"command": "\//);

  // Y VS Code: **otra clave**. Es la aserción que impide que alguien los unifique
  // «porque son iguales», que es justo lo que falla sin decir nada.
  await panel.getByRole("tab", { name: "VS Code" }).click();
  const vsc = page.locator("#config-mcp-vscode");
  await expect(vsc).toBeVisible();
  await expect(vsc).toHaveValue(/"servers"/);
  await expect(vsc).not.toHaveValue(/"mcpServers"/);

  // La captura del bloque entero, que es lo que de verdad dice si se lee: ninguna
  // aserción de arriba mira la jerarquía. En la pestaña de Claude Code, que es la que
  // más se va a usar.
  await panel.getByRole("tab", { name: "Claude Code" }).click();
  await expect(page.locator("#config-mcp-orden")).toBeVisible();
  await page.locator("#ajustes-mcp").screenshot({
    path: `test-results/ajustes-agentes-${test.info().project.name}.png`,
  });
  // Y la pantalla entera, para juzgar los pesos de las secciones unas contra otras.
  //
  // **Con `fullPage` y después de subir arriba**, que no es un detalle: capturar un
  // elemento más alto que la ventana con la página desplazada deja en blanco lo que
  // no está pintado, y lo que se ve entonces es una pantalla medio vacía que no
  // existe. Costó un diagnóstico creerlo: las nueve secciones estaban ahí, visibles
  // y con su alto, y la captura decía otra cosa.
  // **El que se desplaza no es la ventana**, es la columna de contenido: `window.scrollTo`
  // aquí no hace nada y la captura sale por donde se quedó.
  await page.evaluate(() => {
    for (const e of Array.from(document.querySelectorAll("*"))) {
      if (e.scrollTop > 0) e.scrollTop = 0;
    }
  });
  for (const [n, hasta] of [[1, 0], [2, 700], [3, 1400], [4, 2100]] as const) {
    await page.evaluate((y) => {
      for (const e of Array.from(document.querySelectorAll("*"))) {
        if (e.scrollHeight > e.clientHeight + 10) e.scrollTop = y;
      }
    }, hasta);
    await page.screenshot({
      path: `test-results/ajustes-entero-${n}-${test.info().project.name}.png`,
    });
  }

  // Y apagarlo lo apaga de verdad.
  await casilla.click();
  await expect(casilla).not.toBeChecked({ timeout: 20_000 });
  await expect(panel).not.toContainText("agentes.sock");
  expect(errores, errores.join(" | ")).toEqual([]);
});

/**
 * **La fila «MCP» de la barra lateral** (ADR 0054, 2026-10-08).
 *
 * No es una pantalla: abre Ajustes **por el bloque de los agentes**, que es lo que el
 * cliente pidió —«para no hacer una pantalla nueva»— y lo que resuelve el problema de
 * verdad, que es que ahí no llega quien no sabe que existe. Lo pidió después de que
 * instalar el conector en Claude Code fallara el primer día.
 *
 * Dos cosas que esta prueba vigila y que se pierden solas en un refactor: que **lleve
 * al bloque** —no al principio de Ajustes, donde lo que se buscaba queda a una
 * pantalla hacia abajo— y que **quede marcada ella**, porque si se marcara «Ajustes»
 * el clic parecería no haber hecho nada.
 */
test("la fila MCP lleva al bloque de los agentes y se queda marcada", async ({ page }) => {
  const errores = vigilarConsola(page);
  await page.goto("/");
  await conLaBovedaAbierta(page);

  const filaMCP = seccion(page, "MCP");
  await expect(filaMCP).toBeVisible();
  await filaMCP.click();

  // La pantalla es Ajustes, y lo dice la barra de herramientas.
  await expect(page.locator(".titulo h1")).toHaveText("Ajustes");
  // Pero la fila marcada es la de MCP, no la de Ajustes.
  await expect(filaMCP).toHaveAttribute("aria-current", "page");
  await expect(seccion(page, "Ajustes")).not.toHaveAttribute("aria-current", "page");

  // Y lo que se ve es la sección de los agentes, abierta: no hay desplazamiento que
  // esperar ni altura que acertar, que es lo que nunca terminaba de funcionar.
  const bloque = page.locator("#ajustes-mcp");
  await expect(bloque).toBeVisible();
  await expect(bloque).toBeInViewport();
  await expect(page.getByRole("tab", { name: "Agentes" })).toHaveAttribute("aria-selected", "true");

  // Y entrar por «Ajustes» marca Ajustes, que es la otra mitad.
  await seccion(page, "Ajustes").click();
  await expect(seccion(page, "Ajustes")).toHaveAttribute("aria-current", "page");
  await expect(filaMCP).not.toHaveAttribute("aria-current", "page");

  expect(errores, errores.join(" | ")).toEqual([]);
});

/**
 * **El permiso que no caduca se ve siempre, y se puede quitar** (2026-10-08).
 *
 * Lo pidió el cliente al usar el canal de verdad: aprobar una por una cansa, y **lo
 * que cansa se aprueba sin mirar**, que es peor que no preguntar porque da la
 * apariencia de control sin el control. La condición con la que se dio es ésta: que
 * quede señalado con prioridad visual y con cómo revertirlo.
 *
 * Por eso el aviso va **fuera de las pestañas**, encima del selector: en la sección de
 * agentes solo lo vería quien ya está mirando ahí, y un permiso permanente que no se
 * ve es un permiso que se olvida.
 */
test("el permiso que no caduca se anuncia en cualquier pantalla y se puede quitar", async ({ page }) => {
  const errores = vigilarConsola(page);
  await page.route("**/api/EstadoDelAgente", async (route) => {
    await route.fulfill({
      status: 200,
      contentType: "application/json",
      body: JSON.stringify({
        encendido: true,
        escuchando: true,
        donde: "/tmp/agentes.sock",
        configuracion: "{}",
        orden: "claude mcp add --scope user esfinge /tmp/esfinge-mcp",
        vscode: "{}",
        ruta: "/tmp/esfinge-mcp",
        siempre: true,
        siempreQuien: "Claude (claude-ai)",
      }),
    });
  });
  await page.goto("/");
  await conLaBovedaAbierta(page);

  // **Sin pasar por Ajustes**, que es lo que esta prueba daba por bueno antes: la
  // buscaba después de entrar ahí, y por eso no vio que fuera de Ajustes no salía.
  const aviso = page.locator(".espera .grupo.peligro").filter({ hasText: "sin preguntarte" });
  await expect(aviso).toBeVisible({ timeout: 20_000 });
  await expect(aviso).toContainText("Claude (claude-ai)");
  // **Y dice qué sigue preguntando**, que es lo que hace que darlo sea razonable.
  await expect(aviso).toContainText("código de un solo uso");
  // Con su forma de deshacerlo al lado: un permiso que no se puede quitar no se da.
  await expect(aviso.getByRole("button", { name: "Volver a preguntarme" })).toBeVisible();

  // **En cualquier pantalla**, que es la condición con la que se dio. Antes esto
  // recorría las pestañas de Ajustes, o sea el sitio donde ya se sabía que salía.
  for (const pantalla of [LA_SECCION, "Historial", "Personal"]) {
    await seccion(page, pantalla).click();
    await expect(aviso, `el aviso desaparece en «${pantalla}»`).toBeVisible();
  }

  // Y en las pestañas de Ajustes también, que ahora sale gratis: está por encima.
  await seccion(page, "Ajustes").click();
  for (const pestana of ["Bóveda", "Navegador", "Cuenta"]) {
    await page.getByRole("tab", { name: pestana }).click();
    await expect(aviso, `el aviso desaparece en «${pestana}»`).toBeVisible();
  }

  expect(errores, errores.join(" | ")).toEqual([]);
});

/**
 * **El registro dice qué se le dio, y la contraseña y el código no se leen igual.**
 *
 * Un registro que pone el sitio, quién y «copiada» no contesta la pregunta para la
 * que existe: con eso no se sabe si lo que salió fue la contraseña, el código o si la
 * entrada se borró. Lo vio el cliente con la 2.46.0, mirando su primer apunte de
 * verdad.
 *
 * Y la distinción que esta prueba vigila es la que decide cuánto importa cada línea:
 * **la contraseña se copia y el agente no la ve; el código se le enseña**, y entonces
 * está en la conversación de su modelo para siempre. En el registro no pueden parecer
 * lo mismo.
 *
 * **Y desde la ADR 0058, dos cosas más.** Que ningún verbo salga con su nombre en crudo
 * —`mover`, `mover:sin-secreto` y `ejecutar` lo hacían, porque no tenían caso en el
 * `switch` y nadie mira ese `default`—, y que la línea diga **si lo aprobó alguien**:
 * `Como` llegaba entero a la ventana y la pantalla no lo pintaba, así que un apunte que
 * nadie aprobó se leía igual que uno aprobado de uno en uno. Eso es exactamente lo que
 * ese campo existe para impedir, y desde que la línea de comandos también escribe en un
 * servidor **tapa una distinción nueva**: allí no hay ventana donde aprobar nada.
 */
test("el registro dice qué se dio, con qué verbo y si lo aprobó alguien", async ({ page }) => {
  const errores = vigilarConsola(page);
  await page.route("**/api/EstadoDelAgente", async (route) => {
    await route.fulfill({
      status: 200,
      contentType: "application/json",
      body: JSON.stringify({
        encendido: true,
        escuchando: true,
        donde: "/tmp/agentes.sock",
        configuracion: '{\n  "mcpServers": {}\n}',
        orden: "claude mcp add --scope user esfinge /tmp/esfinge-mcp",
        vscode: '{\n  "servers": {}\n}',
        ruta: "/tmp/esfinge-mcp",
        dado: [
          { id: "1", cuando: "2026-10-08T12:39:00Z", quien: "Claude (claude-ai)",
            que: "copiar-secreto", sobre: "a1", titulo: "asana.com", resultado: "hecho" },
          { id: "2", cuando: "2026-10-08T12:40:00Z", quien: "Claude (claude-ai)",
            que: "codigo", sobre: "a2", titulo: "github.com", resultado: "hecho" },
          { id: "3", cuando: "2026-10-08T12:41:00Z", quien: "Claude (claude-ai)",
            que: "borrar", sobre: "a3", titulo: "una nota", resultado: "negado" },
          // Los tres verbos que salían **con el nombre en crudo** porque no tenían caso
          // en el `switch`: dos los trajo la ADR 0056 y el otro la 0057.
          { id: "4", cuando: "2026-10-08T12:42:00Z", quien: "Claude (claude-ai)",
            que: "mover", sobre: "Personal → Tempero", titulo: "brevo.com",
            resultado: "hecho", como: "preguntado" },
          { id: "5", cuando: "2026-10-08T12:43:00Z", quien: "Claude (claude-ai)",
            que: "mover:sin-secreto", sobre: "Personal → Tempero", titulo: "una tarjeta",
            resultado: "hecho", como: "preguntado" },
          { id: "6", cuando: "2026-10-08T12:44:00Z", quien: "wrangler deploy",
            que: "ejecutar", sobre: "a6", titulo: "Cloudflare API",
            resultado: "hecho", como: "llave-del-equipo" },
          // Y los dos que **nadie aprobó** por los otros dos caminos.
          { id: "7", cuando: "2026-10-08T12:45:00Z", quien: "Claude (claude-ai)",
            que: "copiar-secreto", sobre: "a7", titulo: "neon.tech",
            resultado: "hecho", como: "siempre" },
          { id: "8", cuando: "2026-10-08T12:46:00Z", quien: "Claude (claude-ai)",
            que: "crear", sobre: "a8", titulo: "resend.com",
            resultado: "hecho", como: "directo" },
          // Y uno de antes de que el campo existiera, que no sabe cómo se autorizó.
          { id: "9", cuando: "2026-10-08T12:47:00Z", quien: "Claude (claude-ai)",
            que: "codigo", sobre: "a9", titulo: "stripe.com", resultado: "hecho" },
        ],
      }),
    });
  });
  await page.goto("/");
  await conLaBovedaAbierta(page);
  await seccion(page, "Ajustes").click();
  await page.getByRole("tab", { name: "Agentes" }).click();

  const lista = page.locator(".panel:visible .registro");
  await expect(lista).toBeVisible({ timeout: 20_000 });

  // **Qué se dio, no solo que se dio algo.**
  await expect(lista).toContainText("Contraseña copiada");
  // **Y el código se dice distinto**, porque ése sí lo ve el agente.
  await expect(lista).toContainText("Código enseñado");
  // Lo negado también deja rastro: saber qué no se dio vale tanto como lo otro.
  await expect(lista).toContainText("Dijiste que no");

  // **Y los tres verbos que salían con el nombre en crudo** (`mover`, `mover:sin-secreto`
  // y `ejecutar`). Lo que se comprueba es que **no** salga el verbo pelado: una frase
  // nueva se puede discutir, un identificador en la pantalla no.
  await expect(lista).toContainText("Movida a otra bóveda, con su secreto");
  await expect(lista).toContainText("Movida a otra bóveda");
  await expect(lista).toContainText("Contraseña, a un programa");
  for (const crudo of ["mover:sin-secreto", "ejecutar"]) {
    await expect(lista, `el verbo «${crudo}» sale en crudo en la pantalla`).not.toContainText(crudo);
  }

  // **Y si lo aprobó alguien, que es la mitad para la que el registro existe** (ADR
  // 0058). Llegaba entero a la ventana y la pantalla no lo pintaba, así que un apunte
  // que nadie aprobó se leía **igual** que uno aprobado de uno en uno.
  const apunte = (de: string) => lista.locator(".ajuste").filter({ hasText: de });
  await expect(apunte("brevo.com")).toContainText("La aprobaste");
  await expect(apunte("neon.tech")).toContainText("No la aprobó nadie");
  await expect(apunte("resend.com")).toContainText("No la aprobó nadie");
  await expect(apunte("Cloudflare API")).toContainText("No la aprobó nadie");
  // El de la línea de comandos **dice por qué** al dejar el puntero encima, que es lo que
  // la 0058 añade: allí no hay ventana donde aprobar nada.
  await expect(apunte("Cloudflare API").getByText("No la aprobó nadie")).toHaveAttribute(
    "title",
    /sin ventana donde preguntar/,
  );

  // **Y lo que no se sabe no se inventa**: un apunte de antes de que el campo existiera
  // no dice ni que sí ni que no. Decir «no lo aprobó nadie» de una línea que no lo sabe
  // sería peor que callar.
  const viejo = apunte("stripe.com");
  await expect(viejo).toContainText("Código enseñado");
  await expect(viejo, "un apunte sin `como` se inventa cómo se autorizó").not.toContainText(
    "aprob",
  );

  // **Y se lee, que es lo que ninguna aserción de texto mira.** Salió de sacar la captura
  // y mirarla, con la prueba en verde: el nombre se recortaba a casi nada —`github.com`
  // salía como «g»— y lo último se salía de la fila. Así que se **mide**: nada recortado,
  // y quién y cuándo a la derecha de lo que se dio, dentro de la fila.
  const filas = await lista.locator(".ajuste").evaluateAll((es) =>
    es.map((e) => {
      const caja = (sel: string) => e.querySelector(sel)!.getBoundingClientRect();
      const rotulo = e.querySelector("label")!;
      return {
        que: rotulo.textContent,
        recortado: rotulo.scrollWidth > rotulo.clientWidth + 1,
        acabaLaNota: caja(".nota").right,
        empiezaQuien: caja(".quien-y-cuando").left,
        acabaQuien: caja(".quien-y-cuando").right,
        acabaLaFila: e.getBoundingClientRect().right,
      };
    }),
  );
  expect(filas.length).toBe(9);
  for (const f of filas) {
    expect(f.recortado, `«${f.que}» sale recortado`).toBe(false);
    expect(f.empiezaQuien, `en «${f.que}», quién la usó pisa lo que se dio`).toBeGreaterThanOrEqual(f.acabaLaNota);
    expect(f.acabaQuien, `en «${f.que}», quién la usó se sale de la fila`).toBeLessThanOrEqual(f.acabaLaFila);
  }

  await lista.screenshot({ path: `test-results/registro-del-agente-${test.info().project.name}.png` });

  expect(errores, errores.join(" | ")).toEqual([]);
});

/**
 * **La tarjeta de lo que un agente pide** (ADR 0054).
 *
 * Es la única pantalla de Esfinge donde se aprueba que **otro programa** use una
 * contraseña concreta, así que tiene que decir tres cosas: **quién** la pide, **cuál**
 * es, y que **el agente no la ve**. Lo tercero no es un adorno: es lo que hace que decir
 * que sí sea razonable, y es lo primero que desaparece en un refactor de textos.
 *
 * El estado se inyecta por el puente: montarlo de verdad pide un agente hablando por el
 * socket, y lo que esta prueba cubre es **la pantalla**. Que el permiso valga una vez y
 * solo para esa entrada se prueba en Go, con sus tres mutaciones.
 */
test("la tarjeta de lo que pide un agente dice quién, cuál y que no la ve", async ({ page }) => {
  const errores = vigilarConsola(page);
  await page.route("**/api/EstadoDelAgente", async (route) => {
    await route.fulfill({
      status: 200,
      contentType: "application/json",
      body: JSON.stringify({
        encendido: true,
        escuchando: true,
        donde: "/tmp/agentes.sock",
        permitidos: [{ quien: "Claude Code", desde: "2026-10-07T10:00:00Z" }],
        configuracion: '{\n  "mcpServers": {}\n}',
        quiere: {
          quien: "Claude Code",
          que: "copiar-secreto",
          id: "a1",
          titulo: "Hacienda",
          cuando: "2026-10-07T12:00:00Z",
          boveda: "Zeri's Coffee",
          // **Lo dice Go** (`PasaPorLaValvula`): copiar una contraseña entra en la
          // válvula, así que los dos botones anchos salen. Para los verbos que no
          // entran llega `false` y no salen, que es lo de abajo.
          porValvula: true,
          ref: "r1",
        },
        valvula: { abierta: false, quedan: 0, usadas: 0, tope: 20 },
      }),
    });
  });
  await page.goto("/");
  await conLaBovedaAbierta(page);

  // **Aquí, con la bóveda abierta y sin entrar en Ajustes.** Esta prueba iba antes a
  // Ajustes a buscar la tarjeta, así que estaba en verde con la tarjeta viviendo donde
  // nadie la veía trabajando.
  const tarjeta = page.locator(".espera .grupo.peligro").filter({ hasText: "Claude Code" });
  await expect(tarjeta).toBeVisible({ timeout: 20_000 });
  // **Quién y cuál**, los dos: sin el nombre de la entrada no se puede contestar.
  await expect(tarjeta).toContainText("Claude Code");
  await expect(tarjeta).toContainText("Hacienda");
  // **Y que el agente no la ve**, que es lo que hace razonable decir que sí.
  await expect(tarjeta).toContainText("el agente no la ve");
  // **Y en qué bóveda está pasando** (ADR 0055). Desde que un agente puede nombrarla,
  // esto puede estar ocurriendo en una que no estás mirando, y «la contraseña de
  // GitHub» no es la misma pregunta en la tuya que en la de un cliente: aprobar sin
  // saber dónde es aprobar a ciegas.
  await expect(tarjeta).toContainText("Zeri's Coffee");
  // Los tres botones. **El «un rato» no puede ser el principal**: es lo único de esta
  // pantalla que quita una pregunta, así que no puede ser lo que se pulsa sin mirar.
  const soloEsta = tarjeta.getByRole("button", { name: "Solo ésta" });
  const unRato = tarjeta.getByRole("button", { name: "Todo lo suyo, 5 minutos" });
  await expect(soloEsta).toBeVisible();
  await expect(unRato).toBeVisible();
  await expect(tarjeta.getByRole("button", { name: "No", exact: true })).toBeVisible();
  await expect(soloEsta).toHaveClass(/principal/);
  await expect(unRato).not.toHaveClass(/principal/);

  await tarjeta.screenshot({ path: `test-results/agente-pide-${test.info().project.name}.png` });
  expect(errores, errores.join(" | ")).toEqual([]);
});

/**
 * **Y la tarjeta de un verbo que no entra en la válvula no ofrece los botones anchos**
 * (2026-10-19).
 *
 * Ofrecer un botón que no va a hacer lo que dice es peor que no ofrecerlo, y eso estaba
 * escrito en el propio componente — aplicado solo al código, con un `que !== "codigo"` a
 * mano. El día que `mover` entró en el grupo de los que no pasan, la tarjeta siguió
 * enseñando «Todo lo suyo, 5 minutos» y «No volver a preguntar»: el cliente pulsó el
 * segundo, **no se movió nada** y se le encendió el permiso permanente de copiar
 * contraseñas, que no era lo que estaba mirando.
 *
 * Ahora la condición la manda Go en la propia petición (`porValvula`). Esta prueba mira
 * la pantalla; la que mira que nadie vuelva a escribir la lista a mano está en Go.
 */
test("un movimiento se aprueba solo para esta vez, sin los botones que no le valen", async ({
  page,
}) => {
  const errores = vigilarConsola(page);
  await page.route("**/api/EstadoDelAgente", async (route) => {
    await route.fulfill({
      status: 200,
      contentType: "application/json",
      body: JSON.stringify({
        encendido: true,
        escuchando: true,
        donde: "/tmp/agentes.sock",
        permitidos: [{ quien: "Claude Code", desde: "2026-10-07T10:00:00Z" }],
        configuracion: "{}",
        quiere: {
          quien: "Claude Code",
          que: "mover",
          id: "a1",
          titulo: "baristologia.com",
          cuando: "2026-10-19T10:00:00Z",
          boveda: "Personal",
          destino: "Zeri's Coffee",
          // **Mover no entra en la válvula**: no va a la papelera, así que no se deshace.
          porValvula: false,
          ref: "r1",
        },
        valvula: { abierta: false, quedan: 0, usadas: 0, tope: 20 },
      }),
    });
  });
  await page.goto("/");
  await conLaBovedaAbierta(page);

  const tarjeta = page.locator(".espera .grupo.peligro").filter({ hasText: "Claude Code" });
  await expect(tarjeta).toBeVisible({ timeout: 20_000 });
  // Dice de dónde a dónde, que es lo que hace falta para contestar.
  await expect(tarjeta).toContainText("baristologia.com");
  await expect(tarjeta).toContainText("Zeri's Coffee");

  // **Y solo hay un sí.** Si salieran los otros dos, prometerían un alcance que este
  // verbo no puede tener.
  await expect(tarjeta.getByRole("button", { name: "Solo ésta" })).toBeVisible();
  await expect(
    tarjeta.getByRole("button", { name: "Todo lo suyo, 5 minutos" }),
  ).toHaveCount(0);
  await expect(tarjeta.getByRole("button", { name: /No volver a preguntar/ })).toHaveCount(0);
  // El «No» sí, que no es un permiso.
  await expect(tarjeta.getByRole("button", { name: "No", exact: true })).toBeVisible();

  await tarjeta.screenshot({ path: `test-results/agente-mover-${test.info().project.name}.png` });
  expect(errores, errores.join(" | ")).toEqual([]);
});

/**
 * **El contador de la válvula** (ADR 0054), que es lo que hace soportable haber dicho
 * «durante cinco minutos»: se ve lo que se le va dando y se puede cortar sin esperar a
 * que caduque. Un permiso abierto que no se ve es un permiso que nadie retira.
 */
test("mientras la válvula está abierta, la ventana dice cuánto y deja cortar", async ({ page }) => {
  const errores = vigilarConsola(page);
  await page.route("**/api/EstadoDelAgente", async (route) => {
    await route.fulfill({
      status: 200,
      contentType: "application/json",
      body: JSON.stringify({
        encendido: true,
        escuchando: true,
        donde: "/tmp/agentes.sock",
        permitidos: [{ quien: "Claude Code", desde: "2026-10-07T10:00:00Z" }],
        configuracion: "{}",
        valvula: { abierta: true, quedan: 184, usadas: 7, tope: 20, ultimos: ["GitHub", "Brevo", "Hacienda"] },
      }),
    });
  });
  await page.goto("/");
  await conLaBovedaAbierta(page);

  // **Donde se está trabajando**, no en Ajustes: el contador y su botón de cortar son
  // la forma de retirar lo que se concedió, y escondidos en otra pantalla no la son.
  const aviso = page.locator(".espera .grupo.peligro").filter({ hasText: "Dándole lo que pida" });
  await expect(aviso).toBeVisible({ timeout: 20_000 });
  // **Cuánto queda y cuánto lleva**: sin el segundo, «cinco minutos» no dice nada de lo
  // que está pasando ahora mismo.
  await expect(aviso).toContainText("4 min");
  await expect(aviso).toContainText("Van 7 de 20");
  // Y qué se le ha dado, que es lo que deja ver si va por donde debe.
  await expect(aviso).toContainText("Hacienda");
  await expect(aviso.getByRole("button", { name: "Cortar" })).toBeVisible();

  await aviso.screenshot({ path: `test-results/valvula-${test.info().project.name}.png` });
  expect(errores, errores.join(" | ")).toEqual([]);
});

/**
 * **Pedir el código no se dice igual que pedir la contraseña**, y no es un matiz de
 * estilo: una se copia y el agente no la ve, y la otra **se le enseña** y se queda en la
 * conversación de su modelo. Con el mismo texto, lo que se esconde es justo la
 * diferencia que hace falta para poder contestar.
 *
 * Y el botón de «todo lo suyo durante cinco minutos» **no sale aquí**, porque la válvula
 * no cubre lo que se enseña: ofrecer un botón que no va a hacer lo que dice es peor que
 * no ofrecerlo.
 */
test("pedir el código se dice distinto, y ahí no se ofrece la válvula", async ({ page }) => {
  const errores = vigilarConsola(page);
  await page.route("**/api/EstadoDelAgente", async (route) => {
    await route.fulfill({
      status: 200,
      contentType: "application/json",
      body: JSON.stringify({
        encendido: true,
        escuchando: true,
        donde: "/tmp/agentes.sock",
        permitidos: [],
        configuracion: "{}",
        quiere: { quien: "Claude Code", que: "codigo", id: "a1", titulo: "Hacienda", cuando: "2026-10-07T12:00:00Z" },
        valvula: { abierta: false, quedan: 0, usadas: 0, tope: 20 },
      }),
    });
  });
  await page.goto("/");
  await conLaBovedaAbierta(page);

  const tarjeta = page.locator(".espera .grupo.peligro").filter({ hasText: "Claude Code" });
  await expect(tarjeta).toBeVisible({ timeout: 20_000 });
  await expect(tarjeta).toContainText("código de un solo uso");
  // **Lo que la distingue**: aquí sí lo ve, y se queda donde se queda.
  await expect(tarjeta).toContainText("sí las verá");
  await expect(tarjeta).toContainText("conversación de su modelo");
  // Y **la válvula no se ofrece**.
  await expect(tarjeta.getByRole("button", { name: "Todo lo suyo, 5 minutos" })).toHaveCount(0);
  await expect(tarjeta.getByRole("button", { name: "Darle el código" })).toBeVisible();

  await tarjeta.screenshot({ path: `test-results/agente-pide-codigo-${test.info().project.name}.png` });
  expect(errores, errores.join(" | ")).toEqual([]);
});

/**
 * **Y lo que pide un agente se ve y se contesta desde cualquier pantalla** (2026-10-13).
 *
 * Esto es la prueba que faltaba, y faltaba de una forma concreta: las cuatro que ya
 * había iban a Ajustes y buscaban la tarjeta ahí, así que estaban en verde con la
 * tarjeta viviendo **dentro de Ajustes** —encima de sus pestañas, lo que cumplía la
 * letra de «no vive en ninguna pestaña» y no lo que hacía falta—. Desde cualquier otra
 * pantalla, el agente decía «apruébalo en la ventana de Esfinge» y en la ventana no
 * había nada que aprobar: la petición caducaba a los dos minutos sin que nadie se
 * enterara, y con ella se caía el centro de la ADR 0054 —cada secreto se aprueba en la
 * ventana—.
 *
 * Lo encontró el cliente usándolo, y funcionó en su Mac por casualidad: venía de
 * Ajustes → Agentes de instalar el paquete, así que la ventana estaba aparcada en la
 * única pantalla donde eso se veía.
 *
 * Por eso aquí se recorren las pantallas de trabajo **y se contesta en una de ellas**:
 * que se vea sin poder decir que sí sería la mitad del arreglo.
 */
test("la tarjeta de un agente sale en cualquier pantalla, no solo en Ajustes", async ({ page }) => {
  const errores = vigilarConsola(page);

  // El falso tiene memoria: en cuanto se aprueba deja de pedir, que es lo que permite
  // comprobar el gesto entero y no solo que el dibujo esté.
  let aprobado = false;
  await page.route("**/api/AprobarLoQuePideElAgente", async (route) => {
    aprobado = true;
    await route.fulfill({ status: 200, contentType: "application/json", body: "null" });
  });
  await page.route("**/api/EstadoDelAgente", async (route) => {
    await route.fulfill({
      status: 200,
      contentType: "application/json",
      body: JSON.stringify({
        encendido: true,
        escuchando: true,
        donde: "/tmp/agentes.sock",
        configuracion: "{}",
        orden: "claude mcp add --scope user esfinge /tmp/esfinge-mcp",
        vscode: "{}",
        ruta: "/tmp/esfinge-mcp",
        quiere: aprobado
          ? undefined
          : {
              quien: "Claude Code",
              que: "copiar-secreto",
              id: "a1",
              titulo: "Hacienda",
              cuando: "2026-10-13T16:00:00Z",
              porValvula: true,
          ref: "r1",
            },
        valvula: { abierta: false, quedan: 0, usadas: 0, tope: 20 },
      }),
    });
  });

  await page.goto("/");
  await conLaBovedaAbierta(page);

  const tarjeta = page.locator(".espera .grupo.peligro").filter({ hasText: "Claude Code" });
  await expect(tarjeta).toBeVisible({ timeout: 20_000 });

  // **Y no está dentro del panel de la pantalla**, que es exactamente lo que estaba
  // mal: ahí la tapaba cualquier sección que no fuera Ajustes.
  await expect(page.locator(".panel .grupo.peligro").filter({ hasText: "Claude Code" })).toHaveCount(0);

  // En las pantallas de trabajo, una por una. La bóveda va primera porque es donde se
  // está cuando se le pide algo a un agente, y es la que no salía.
  for (const pantalla of ["Personal", "Cifrar o descifrar", "Historial"]) {
    await seccion(page, pantalla).click();
    await expect(tarjeta, `no sale en «${pantalla}»`).toBeVisible();
    await expect(tarjeta).toContainText("Hacienda");
  }

  // La ventana entera, para mirarla: lo que esta banda tiene que parecer es la propia
  // ventana hablando —como la de versión nueva— y no una tarjeta del trabajo. Eso no
  // lo dice ninguna aserción.
  await seccion(page, "Personal").click();
  await page.screenshot({
    path: `test-results/agente-pide-en-la-boveda-${test.info().project.name}.png`,
  });

  // Y se contesta desde donde se está, sin ir a buscarla a ninguna parte.
  await tarjeta.getByRole("button", { name: "Solo ésta" }).click();
  await expect(tarjeta).toHaveCount(0, { timeout: 20_000 });

  expect(errores, errores.join(" | ")).toEqual([]);
});

/**
 * **Y lo que pide un navegador, igual: en cualquier pantalla** (2026-10-14).
 *
 * Es el mismo fallo que el del agente y en el mismo fichero, y se quedó fuera de la
 * 2.53.0 a propósito para no meter el camino del navegador en la publicación que
 * arreglaba el otro. Quien pulsa «Conectar» en el panel de la extensión lee «apruébalo
 * en Esfinge», y si Esfinge estaba en la bóveda —que es donde se está— no había nada
 * que aprobar a la vista.
 *
 * Dolía menos **por casualidad**: emparejar el navegador se hace una vez y justo
 * después de haber entrado en Ajustes a encender el canal, que es exactamente la
 * casualidad que tapó el del agente.
 *
 * Y esta tarjeta **no tenía ninguna prueba de interfaz**. El comentario de «el canal
 * con el navegador viene apagado» decía que no se podía, porque para provocarla hay que
 * conectarse al socket y desde un navegador no se abre uno. Es verdad para el camino
 * entero —y ése está probado en Go—, pero lo que aquí se comprueba es **la ventana**:
 * para eso basta con contestar el estado, igual que hacen las cuatro del agente.
 */
test("la tarjeta de un navegador sale en cualquier pantalla, no solo en Ajustes", async ({ page }) => {
  const errores = vigilarConsola(page);

  let permitido = false;
  await page.route("**/api/PermitirNavegador", async (route) => {
    permitido = true;
    await route.fulfill({ status: 200, contentType: "application/json", body: "null" });
  });
  await page.route("**/api/EstadoDelNavegador", async (route) => {
    await route.fulfill({
      status: 200,
      contentType: "application/json",
      body: JSON.stringify({
        encendido: true,
        escuchando: true,
        donde: "/tmp/navegador.sock",
        avisados: [],
        pide: permitido ? undefined : "Firefox",
      }),
    });
  });

  await page.goto("/");
  await conLaBovedaAbierta(page);

  const tarjeta = page.locator(".espera .grupo.peligro").filter({ hasText: "Firefox" });
  await expect(tarjeta).toBeVisible({ timeout: 20_000 });
  // **Quién lo pide**, que es lo único con lo que se puede contestar: si no has sido tú
  // al abrir ese navegador, la respuesta es que no.
  await expect(tarjeta).toContainText("quiere consultar tu bóveda");
  await expect(tarjeta).toContainText("di que no");

  // Y no dentro del panel de la pantalla, que es donde estaba.
  await expect(page.locator(".panel .grupo.peligro").filter({ hasText: "Firefox" })).toHaveCount(0);

  for (const pantalla of ["Personal", LA_SECCION, "Historial"]) {
    await seccion(page, pantalla).click();
    await expect(tarjeta, `no sale en «${pantalla}»`).toBeVisible();
  }

  // Y se contesta desde donde se está.
  await seccion(page, "Personal").click();
  await tarjeta.getByRole("button", { name: "Permitirlo" }).click();
  await expect(tarjeta).toHaveCount(0, { timeout: 20_000 });

  expect(errores, errores.join(" | ")).toEqual([]);
});

/**
 * **La lista se entera de que ha cambiado la bóveda** (2026-10-14).
 *
 * Lo vio el cliente a los diez minutos de publicar la ADR 0055: su bóveda enseñaba dos
 * entradas de un proyecto, el contador decía «80 entradas en total» —que era verdad, y de
 * su personal— y al pulsar cualquiera de las dos salía «Esa entrada ya no está en la
 * bóveda», porque esos identificadores eran de la otra. No se había perdido nada: lo que
 * estaba mal era lo que se pintaba.
 *
 * El mecanismo, que costó dos hipótesis equivocadas antes de verlo: **la lista se vuelve a
 * pedir cuando alguien escribe** (`boveda-cambiada`) **y no cuando cambia la bóveda**, que
 * es otro aviso. Así que un agente conmuta a un proyecto, escribe —y la lista se repinta
 * ahí dentro, con lo suyo, correctamente—, vuelve a la personal, y **ese aviso la lista no
 * lo escuchaba**: se quedaba con las del proyecto para siempre.
 *
 * Hasta entonces no hacía falta porque **conmutar rehace esta sección**, y eso solo pasa
 * cuando conmuta una persona con el ratón. Por eso aquí se vuelve **por la API** y no por
 * el botón: con el botón esto pasa en verde con el fallo dentro, comprobado.
 */
test("la lista se entera de que ha cambiado la bóveda, no solo de que alguien ha escrito", async ({
  page,
}) => {
  const errores = vigilarConsola(page);
  await page.goto("/");
  await conLaBovedaAbierta(page);

  const enLaPersonal = `SoloEnLaPersonal ${Date.now()}`;
  const enElProyecto = `SoloEnElProyecto ${Date.now()}`;

  await accion(page, "Nueva").click();
  await page.locator("#boveda-titulo").fill(enLaPersonal);
  await page.locator("#boveda-secreto").fill("x");
  await accion(page, "Guardar").click();
  await expect(page.locator(".lista-boveda").getByRole("button", { name: enLaPersonal })).toBeVisible({
    timeout: 20_000,
  });

  // Un proyecto con su entrada. Guardarla **avisa**, así que al salir de aquí la lista
  // está enseñando la del proyecto: ése es el punto de partida del fallo.
  const nombre = `Tardia ${Date.now()}`;
  await seccion(page, "Proyectos").click();
  await accion(page, "Nuevo proyecto").click();
  await page.locator("#proyecto-nombre").fill(nombre);
  await accion(page, "Crear").click();
  const fila = page.locator(".panel:visible .proyectos").getByRole("button", { name: new RegExp(`^${nombre}`) });
  await expect(fila).toBeVisible({ timeout: 20_000 });
  await fila.click();
  await expect(page.locator("#boveda-buscar")).toBeVisible({ timeout: 20_000 });
  await accion(page, "Nueva").click();
  await page.locator("#boveda-titulo").fill(enElProyecto);
  await page.locator("#boveda-secreto").fill("x");
  await accion(page, "Guardar").click();
  await expect(page.locator(".lista-boveda").getByRole("button", { name: enElProyecto })).toBeVisible({
    timeout: 20_000,
  });

  // **Y se vuelve como vuelve un agente**: Go cambia la bóveda y la ventana solo recibe
  // el aviso, sin rehacer la sección. Con el botón de salir, `selloBoveda` la rehace y el
  // fallo no se puede ver.
  await page.evaluate(() =>
    fetch("/api/VolverALaBovedaPersonal", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: "[]",
    }).then(() => undefined),
  );

  const lista = page.locator(".lista-boveda");
  await expect(lista.getByRole("button", { name: enLaPersonal })).toBeVisible({ timeout: 20_000 });
  await expect(
    lista.getByRole("button", { name: enElProyecto }),
    "la lista se ha quedado con las entradas del proyecto: al pulsarlas dicen que ya no están",
  ).toHaveCount(0);

  await volverALaPersonal(page);
  expect(errores, errores.join(" | ")).toEqual([]);
});

/**
 * Un fallo de Ajustes se lee **en la pestaña donde ocurre**.
 *
 * El `<p className="error">` del panel vivía dentro de la sección de
 * «Actualizaciones», que es donde se escribió, así que cualquier fallo de las otras
 * cuatro se apuntaba en un estado que **no dibujaba nadie**: el cliente pulsó «Ver su
 * huella» en Cuenta y no pasó nada, ni bien ni mal, y por eso no pudo seguir ni decirme
 * por qué. Es la misma regla que ya vigila la tarjeta de los agentes —lo que espera
 * respuesta no vive en ninguna pestaña—, aquí con un error, que también es estado.
 *
 * **Se provoca de verdad y no se simula**: en local no hay cuenta, así que pedirle al
 * servidor la huella de una dirección falla sola. Y se comprueba **desde la pestaña
 * Cuenta**, sin tocar el control segmentado: navegar hasta donde está el mensaje es la
 * afirmación que el fallo convertía en falsa.
 */
test("un fallo de Ajustes se lee en la pestaña donde pasa", async ({ page, request }) => {
  const errores = vigilarConsola(page);

  // **Las preferencias se leen y se reponen enteras** (la regla del guardado a
  // medias): este correo hace aparecer el interruptor del servidor en los proyectos,
  // así que dejarlo puesto cambiaría lo que ven otras pruebas.
  const verPrefs = async () =>
    (await (await request.post("/api/VerPreferencias", { data: [] })).json()) as Record<
      string,
      unknown
    >;
  const antes = await verPrefs();

  try {
    await page.goto("/");
    await seccion(page, "Ajustes").click();
    await page.getByRole("tab", { name: "Cuenta" }).click();

    const campo = page.locator("#correo-del-servidor");
    await expect(campo).toBeVisible({ timeout: 20_000 });
    // Se teclea y se pulsa Intro, que es lo que hace una persona: ese campo no tiene
    // botón de guardar.
    await campo.click();
    await campo.pressSequentially("servidor@ejemplo.com");
    await campo.press("Enter");
    await expect
      .poll(async () => (await verPrefs()).correoDelServidor ?? "", {
        timeout: 20_000,
        message: "el correo del servidor no llegó a Go al pulsar Intro",
      })
      .toEqual("servidor@ejemplo.com");

    await accion(page, "Ver su huella").click();

    const elError = page.locator(".contenido .error:visible");
    await expect(
      elError,
      "«Ver su huella» ha fallado y la pestaña Cuenta no dice nada: el error se pinta en otra",
    ).toBeVisible({ timeout: 20_000 });
    expect(((await elError.textContent()) ?? "").trim(), "el error sale en blanco").not.toEqual("");
  } finally {
    await request.post("/api/GuardarPreferencias", {
      data: [{ ...antes, correoDelServidor: "" }],
    });
  }

  // El fallo es a propósito: sin cuenta no hay a quién preguntarle la huella. Son dos
  // apuntes —la petición que falló y la línea genérica del navegador— y los dos se
  // descuentan por separado, que es lo que exige que hayan ocurrido de verdad.
  olvidarEsperado(errores, /HuellaDe/);
  olvidarEsperado(errores, /status of 400/);
  expect(errores, errores.join(" | ")).toEqual([]);
});

/**
 * Con la bóveda cerrada, comparar la huella **no se ofrece: se dice qué hacer**.
 *
 * Es la otra mitad del fallo de arriba, y la que de verdad lo evita. Pedirle al
 * servidor de cuentas quién es una dirección necesita la sesión de la cuenta, que vive
 * mientras la bóveda está abierta; el botón se ofrecía igual y fallaba. Es la regla que
 * ya costó `ExportarLlaves` —pedía clave y sitio para un fichero que no iba a existir—:
 * **lo que hace falta para decidir se mira antes de pedirle a alguien que decida.**
 *
 * **Y se comprueban los dos lados**, porque esconder un botón que funciona sería el
 * fallo contrario: con la bóveda abierta tiene que seguir ahí.
 */
test("con la bóveda cerrada no se ofrece comparar la huella del servidor", async ({
  page,
  request,
}) => {
  const errores = vigilarConsola(page);

  const verPrefs = async () =>
    (await (await request.post("/api/VerPreferencias", { data: [] })).json()) as Record<
      string,
      unknown
    >;
  const antes = await verPrefs();

  try {
    await page.goto("/");
    await conLaBovedaAbierta(page);

    await seccion(page, "Ajustes").click();
    await page.getByRole("tab", { name: "Cuenta" }).click();
    const campo = page.locator("#correo-del-servidor");
    await expect(campo).toBeVisible({ timeout: 20_000 });
    await campo.click();
    await campo.pressSequentially("servidor@ejemplo.com");
    await campo.press("Enter");

    const elBoton = page.locator(".contenido").getByRole("button", { name: "Ver su huella" });
    const laFrase = page.locator(".contenido").getByText("Abre tu bóveda para comparar su huella");
    // Con la bóveda abierta, el botón está.
    await expect(elBoton).toBeVisible({ timeout: 20_000 });

    // Se cierra a mano, que es lo que hace el botón de la bóveda, y **se vuelve a
    // Ajustes**: lo que se comprueba es lo que ve quien estaba aquí.
    await seccion(page, "Personal").click();
    await accion(page, "Cerrar la bóveda").click();
    await seccion(page, "Ajustes").click();

    await expect(
      laFrase,
      "con la bóveda cerrada no dice que haya que abrirla para comparar la huella",
    ).toBeVisible({ timeout: 20_000 });
    await expect(
      elBoton,
      "con la bóveda cerrada se sigue ofreciendo «Ver su huella», que no puede funcionar",
    ).toHaveCount(0);

    // Y al abrirla vuelve a ofrecerse: esto no es esconderlo, es no prometerlo.
    await conLaBovedaAbierta(page);
    await seccion(page, "Ajustes").click();
    await expect(elBoton).toBeVisible({ timeout: 20_000 });
    await expect(laFrase).toHaveCount(0);
  } finally {
    // La bóveda se deja abierta, que es como la esperan las demás, y el correo del
    // servidor se repone: puesto, haría salir su interruptor en los proyectos.
    await conLaBovedaAbierta(page);
    await request.post("/api/GuardarPreferencias", {
      data: [{ ...antes, correoDelServidor: "" }],
    });
  }

  expect(errores, errores.join(" | ")).toEqual([]);
});

/**
 * El registro **se vuelve a leer cuando cambia la bóveda**, porque vive dentro de ella.
 *
 * Lo que había solo escuchaba los tres eventos del canal de los agentes, así que
 * `EstadoDelAgente` se preguntaba una vez y no se volvía a pedir hasta que hablara un
 * agente: abrir la bóveda, cerrarla o entrar en un proyecto dejaba en pantalla **el
 * registro de otra bóveda, o ninguno**. Lo vio el cliente con la ADR 0058 recién
 * montada: escribió desde el VPS, **la entrada apareció en la lista del proyecto y el
 * registro no**, que es justo la mitad que esa ADR dice que se gana.
 *
 * **El estado se dobla a propósito**: lo que se comprueba es que la ventana vuelve a
 * preguntar, no lo que Go contesta —eso ya lo vigila la prueba de al lado, que pinta los
 * nueve apuntes—. Y el doble **imita a Go en lo que importa aquí**: con la bóveda cerrada
 * no hay registro, porque está dentro del cuerpo cifrado. Así que el bloque solo puede
 * salir si alguien ha vuelto a preguntar después de abrirla.
 */
test("el registro se vuelve a leer al abrir la bóveda, no solo cuando habla un agente", async ({
  page,
}) => {
  const errores = vigilarConsola(page);

  // Lo que el doble contesta, que lo decide la prueba: es el equivalente de que la
  // bóveda esté abierta.
  let conRegistro = false;
  await page.route("**/api/EstadoDelAgente", async (route) => {
    await route.fulfill({
      status: 200,
      contentType: "application/json",
      body: JSON.stringify({
        encendido: true,
        escuchando: true,
        donde: "/tmp/agentes.sock",
        configuracion: '{\n  "mcpServers": {}\n}',
        orden: "claude mcp add --scope user esfinge /tmp/esfinge-mcp",
        vscode: '{\n  "servers": {}\n}',
        ruta: "/tmp/esfinge-mcp",
        dado: conRegistro
          ? [
              {
                id: "1",
                cuando: "2026-11-09T09:25:44Z",
                quien: "Serafín (el servidor)",
                que: "crear",
                sobre: "a1",
                titulo: "prueba-escritura-vps.ejemplo.com",
                resultado: "hecho",
                como: "llave-del-equipo",
              },
            ]
          : [],
      }),
    });
  });

  await page.goto("/");
  await conLaBovedaAbierta(page);
  await accion(page, "Cerrar la bóveda").click();

  await seccion(page, "Ajustes").click();
  await page.getByRole("tab", { name: "Agentes" }).click();
  const elRegistro = page.locator(".contenido").getByText("Lo que ha salido de la bóveda", { exact: false });
  await expect(elRegistro).toHaveCount(0);

  // Y ahora hay registro que enseñar, como cuando se abre la bóveda de verdad. **Se
  // vuelve a Ajustes**: lo que se mira es lo que ve quien ya estaba ahí.
  conRegistro = true;
  await conLaBovedaAbierta(page);
  await seccion(page, "Ajustes").click();

  await expect(
    elRegistro,
    "el registro no se ha vuelto a pedir al abrir la bóveda: la pantalla se queda con lo de antes",
  ).toBeVisible({ timeout: 20_000 });
  await expect(
    page.locator(".contenido").getByText("prueba-escritura-vps.ejemplo.com"),
  ).toBeVisible();
  // **Y dice de qué bóveda es**, que es lo que faltaba para poder leerlo: aquí la
  // personal, porque no hay ningún proyecto abierto.
  await expect(
    page.locator(".contenido").getByText("De tu bóveda; cada una tiene su registro.", { exact: false }),
    "el registro no dice de qué bóveda es",
  ).toBeVisible();

  expect(errores, errores.join(" | ")).toEqual([]);
});

/**
 * **El sistema está escrito en la raíz antes del primer pintado**, no después.
 *
 * De `data-sistema` y `data-escritorio` cuelga todo el CSS de cada escritorio.
 * Hasta la 2.69.0 los ponía un efecto de `App.tsx`, o sea después de montar: eso
 * es un parpadeo —se ve un instante la base y luego el sistema— y es la carrera
 * que obligó a escribir que una prueba que fuerce ese atributo tiene que esperar
 * a que la aplicación fije el suyo.
 *
 * Lo que se vigila es **un invariante y no un instante**: nunca puede haber nada
 * dibujado dentro de `#raiz` mientras la raíz del documento no diga dónde
 * estamos. Escrito así, el fallo se caza siempre; comprobando el atributo
 * después de cargar, se cazaría sólo cuando la promesa pierda la carrera —y en
 * esta máquina no la pierde nunca, que es exactamente cómo este fallo lleva
 * meses sin que nadie lo vea.
 */
test("el sistema está puesto antes de pintar nada", async ({ page }) => {
  type Vigilante = { __vigilado?: string; __pintadoSinSistema?: string | null };
  await page.addInitScript(() => {
    const w = window as unknown as Vigilante;
    w.__pintadoSinSistema = null;
    const mirar = () => {
      const raiz = document.getElementById("raiz");
      if (!raiz || raiz.childElementCount === 0) return;
      if (!document.documentElement.dataset.sistema) {
        w.__pintadoSinSistema = raiz.innerHTML.slice(0, 120);
        observador.disconnect();
      }
    };
    const observador = new MutationObserver(mirar);
    // **Se observa `document` y no `document.documentElement`**: cuando este
    // guion corre, la raíz todavía no existe —se comprobó, y `observe()` lanza
    // «parameter 1 is not of type 'Node'»—, así que el vigilante se quedaba sin
    // instalar **en silencio** y la prueba pasaba en verde con el fallo dentro.
    // Por eso debajo se le pregunta además si se instaló: un doble que no puede
    // decir que le han llamado no prueba nada.
    observador.observe(document, { childList: true, subtree: true, attributes: true });
    w.__vigilado = "si";
  });

  await page.goto("/");
  await expect(page.locator(".lateral")).toBeVisible();

  const vigilado = await page.evaluate(
    () => (window as unknown as Vigilante).__vigilado ?? "no",
  );
  expect(vigilado, "el vigilante no se ha instalado, así que esta prueba no comprueba nada").toBe(
    "si",
  );

  const pintado = await page.evaluate(
    () => (window as unknown as Vigilante).__pintadoSinSistema ?? null,
  );
  expect(
    pintado,
    "se ha pintado interfaz antes de saber el sistema, así que lo primero que se ve lleva el aspecto equivocado",
  ).toBeNull();

  // Y lo que tiene que haber: en esta máquina, Linux y un escritorio de los tres.
  await expect(page.locator("html")).toHaveAttribute("data-sistema", "linux");
  await expect(page.locator("html")).toHaveAttribute("data-escritorio", /^(gnome|kde|otro)$/);
});

/**
 * El aspecto de otro sistema se puede pedir en la URL, y **eso es lo que
 * sustituye a tener las cuatro máquinas**: es lo único que permite mirar y
 * retratar Windows, GNOME y KDE desde un servidor sin pantalla.
 *
 * Que no exista en la ventana de nadie lo vigila aparte
 * `frontend/herramientas/sin-simulacion.mjs`, leyendo lo construido.
 */
test("en desarrollo se puede pedir el aspecto de otro sistema por la URL", async ({ page }) => {
  await page.goto("/?sistema=windows");
  await expect(page.locator("html")).toHaveAttribute("data-sistema", "windows");
  await expect(page.locator("html")).toHaveAttribute(
    "data-simulado",
    "esfinge:plataforma-simulada",
  );

  await page.goto("/?sistema=linux&escritorio=kde&vidrio=si");
  await expect(page.locator("html")).toHaveAttribute("data-escritorio", "kde");
  await expect(page.locator("html")).toHaveAttribute("data-vidrio", "si");

  // **Y lo que no se pide no se toca**: sin parámetros, lo que contesta Go. Si
  // la simulación partiera de valores inventados en vez de la respuesta de
  // verdad, el servidor de desarrollo dejaría de enseñar lo de esta máquina.
  await page.goto("/");
  await expect(page.locator("html")).toHaveAttribute("data-sistema", "linux");
  expect(await page.locator("html").getAttribute("data-simulado")).toBeNull();
});

// **El aspecto se elige, y manda sobre el del sistema.**
//
// Hasta la 2.74.0 los tokens traían sus tres bloques de color y **nadie escribía
// `data-tema`**: el oscuro forzado no lo veía nadie y la ventana seguía al sistema sin
// remedio. Lo pidió el cliente el 2026-11-21 para los cuatro sistemas.
//
// Lo que se comprueba es que el fondo cambia de verdad, no que el atributo esté
// puesto: mirando sólo el atributo, la prueba pasaría en verde con los bloques de
// color borrados.
//
// **Y los dos temas se comparan entre sí, no contra el del sistema.** La primera
// versión exigía que «Oscuro» oscureciera lo que había, y eso sólo vale cuando el
// equipo está en claro: en el proyecto `[oscuro]` el sistema ya es oscuro y elegir
// oscuro no oscurece nada. Falló ahí, y lo que estaba mal era la aserción.
test("el aspecto elegido manda sobre el del sistema", async ({ page }) => {
  await page.goto("/");
  await expect(page.locator(".lateral")).toBeVisible();

  const fondo = () => fondoDeLaVentana(page);
  const claridad = (c: string) => {
    const [r, v, a] = c.match(/\d+/g)!.map(Number);
    return 0.2126 * r + 0.7152 * v + 0.0722 * a;
  };

  await page.locator(".lateral").getByRole("button", { name: "Ajustes", exact: true }).click();
  await page.locator(".panel:visible").getByRole("tab", { name: "General" }).click();

  const delSistema = await fondo();

  const elegir = (n: string) => page.locator("#aspecto").selectOption({ label: n });

  await elegir("Oscuro");
  await expect(page.locator("html")).toHaveAttribute("data-tema", "oscuro");
  const oscuro = await fondo();

  await elegir("Claro");
  await expect(page.locator("html")).toHaveAttribute("data-tema", "claro");
  const claro = await fondo();

  expect(
    claridad(claro),
    `el tema elegido no cambia el color: claro ${claro} y oscuro ${oscuro}`,
  ).toBeGreaterThan(claridad(oscuro));

  // Y «el del sistema» **quita el atributo**, que es lo que deja mandar a la consulta
  // del sistema: escribiendo uno, la ventana se quedaría clavada en ese aspecto
  // aunque el equipo cambiara al suyo a mediodía.
  await elegir("El del sistema");
  await expect(page.locator("html")).not.toHaveAttribute("data-tema", /.*/);
  expect(await fondo(), "volver al del sistema no ha devuelto su color").toBe(delSistema);
});

// **La ventana se pinta aunque las preferencias no contesten nunca.**
//
// Desde que el aspecto se elige, el primer pintado espera **dos** respuestas y no
// una: la plataforma —de la que cuelga todo el CSS— y el tema. Encadenarlas sería
// peor, pero esperar las dos abre un final que antes no existía: si una se queda
// colgada, lo que ve alguien no es un tema equivocado, es **una ventana que no
// aparece**. En un gestor de contraseñas eso es lo peor que puede pasar.
//
// Aquí no se espera a tener suerte: **se provoca**. La petición del tema se deja sin
// contestar con `route`, que es la forma de montar un caso que en esta máquina no
// ocurre jamás — las dos contestan siempre en milisegundos.
test("la ventana se pinta aunque las preferencias no contesten", async ({ page }) => {
  // Ni contesta ni falla: se queda. Un error lo recogería el `catch` y no probaría
  // nada; lo que hay que ejercitar es el plazo.
  await page.route("**/VerPreferencias", () => {});

  await page.goto("/?sistema=darwin");

  // El plazo es de 1,2 s; se le da margen de sobra y aun así muy por debajo de lo
  // que tardaría si no hubiera ninguno, que es no aparecer nunca.
  await expect(page.locator(".lateral")).toBeVisible({ timeout: 8000 });
  await expect(page.locator(".herramientas h1")).toBeVisible();

  // Y sin tema forzado, que es lo correcto: nadie ha podido decir cuál quería.
  await expect(page.locator("html")).not.toHaveAttribute("data-tema", /.*/);
});

/**
 * **Con entradas dentro, traer de otro gestor no está en la bóveda; en Ajustes sí**
 * (ADR 0079).
 *
 * Son los dos lados de la misma regla, y hacen falta los dos: si el bloque volviera
 * a salir siempre debajo de la lista, la pantalla donde se vive recupera los 216 px
 * que se le quitaron y nadie se entera.
 *
 * **Se crea una entrada aquí mismo** en vez de dar por hecho el estado: la bóveda de
 * las pruebas sobrevive entre pruebas **y entre temas**, así que «tiene entradas» no
 * se puede suponer — y el caso que importa es justo ése. Es la trampa que ya tiró una
 * publicación.
 *
 * **Lo que no prueba es el otro extremo**, la bóveda vacía enseñando el módulo
 * entero: para eso haría falta una bóveda con **cero** entradas, y aquí no hay forma
 * de dejarla así sin pisar lo que usan las demás. Está en `deuda.md`, con lo que se
 * comprobó a mano.
 */
test("con entradas dentro, traer de otro gestor sólo está en Ajustes", async ({ page }) => {
  const errores = vigilarConsola(page);
  await page.goto("/");
  await conLaBovedaAbierta(page);

  // El estado no se da por hecho: se fabrica. Título distinto en cada pasada, que
  // la bóveda sobrevive a la prueba.
  const titulo = `Traer ${Date.now()}`;
  await accion(page, "Nueva").click();
  await page.locator("#boveda-titulo").fill(titulo);
  await page.locator("#boveda-usuario").fill("yo@ejemplo.com");
  await page.locator("#boveda-secreto").fill("s3cr3t0");
  await accion(page, "Guardar").click();
  await expect(page.locator(".lista-boveda").getByRole("button", { name: titulo }))
    .toBeVisible({ timeout: 20_000 });

  // **`:visible` y no `:not([hidden])`**: el `hidden` lo lleva el envoltorio de la
  // sección, no el `.panel` de dentro, así que con el atributo se cazaba el de
  // Ajustes —escondido por su antepasado— y la prueba decía que el bloque seguía en
  // la bóveda.
  const panelBoveda = page.locator(".contenido .panel:visible");
  await expect(panelBoveda.locator("label", { hasText: "Traer de otro gestor" })).toHaveCount(0);
  await expect(
    panelBoveda.getByRole("button", { name: /Elegir la exportación de/ }),
  ).toHaveCount(0);
  await expect(panelBoveda.getByRole("button", { name: "Exportar la bóveda…" })).toHaveCount(0);

  await seccion(page, "Ajustes").click();
  await page.getByRole("tab", { name: "Bóveda" }).click();

  const bloque = page.locator(".contenido .panel:visible");
  await expect(bloque.locator("label", { hasText: "Traer de otro gestor" })).toHaveCount(1);
  await expect(
    bloque.getByRole("button", { name: /Elegir la exportación de/ }),
  ).toBeVisible();
  await expect(bloque.getByRole("button", { name: "Exportar la bóveda…" })).toBeVisible();

  expect(errores, errores.join(" | ")).toEqual([]);
});

/**
 * La barra lateral va por grupos, y se abre en Personal (ADR 0077).
 *
 * La lista se lee del marcado entera y en orden, así que una fila que cambie de grupo
 * se ve. **Y Historial va con las herramientas**: registra lo que hacen ellas, y la
 * bóveda no escribe ahí nunca.
 */
test("la barra lateral va por grupos y se abre en Personal", async ({ page }) => {
  const errores = vigilarConsola(page);
  await page.goto("/");
  await seccion(page, "Personal").waitFor();

  const barra = await page.locator(".lateral nav").evaluateAll((navs) =>
    navs.flatMap((n) =>
      [...n.children].map((e) =>
        e.matches(".grupo-lateral") ? `# ${e.textContent}` : e.textContent!.trim(),
      ),
    ),
  );
  expect(barra).toEqual([
    "# Bóvedas",
    "Personal",
    "Proyectos",
    "# Herramientas",
    "Cifrar o descifrar",
    "Generar",
    "Historial",
    "MCP",
    "Ajustes",
  ]);

  // Sin haber pulsado nada.
  await expect(seccion(page, "Personal")).toHaveAttribute("aria-current", "page");
  const cabecera = page.locator(".herramientas");
  await expect(cabecera.locator("h1")).toHaveText("Personal");
  await expect(cabecera.locator(".antetitulo")).toHaveText("Bóveda");

  expect(errores, errores.join(" | ")).toEqual([]);
});

/**
 * **La dirección va en un grupo con su nombre, y los tres cortos comparten fila**
 * (ADR 0080).
 *
 * Mide **la relación entre las cajas y no coordenadas**: que los tres empiecen a la
 * misma altura y en sitios distintos es lo que significa «van en una fila», y eso
 * sigue siendo verdad si mañana el formulario se mueve entero. Una aserción con
 * píxeles hasta un canto se cae sola en cuanto algo al lado cambia, que en este
 * proyecto ya ha pasado tres veces.
 *
 * **Y se compara contra «Calle»**, que es la que sí usa el ancho: sin eso, tres
 * campos en una fila y tres campos apilados a ancho completo pasarían igual de
 * verdes mientras empezaran a la misma altura — que no pueden, pero la aserción no
 * lo diría.
 */
test("la dirección va junta y los campos cortos comparten fila", async ({ page }) => {
  const errores = vigilarConsola(page);
  await page.goto("/");
  await conLaBovedaAbierta(page);

  await accion(page, "Nueva").click();
  await page
    .locator(".contenido")
    .getByRole("tab", { name: "Dato personal", exact: true })
    .click();

  const grupo = page.getByRole("group", { name: "Dirección" });
  await expect(grupo).toBeVisible();
  // Los ocho trozos están dentro, no sueltos entre el teléfono y la fecha.
  for (const campo of ["calle", "edificio", "piso", "puerta", "codigo-postal", "ciudad", "provincia", "pais"]) {
    await expect(grupo.locator(`#boveda-${campo}`)).toBeVisible();
  }

  const caja = (id: string) =>
    page.locator(`#boveda-${id}`).evaluate((e) => {
      const r = e.getBoundingClientRect();
      return { arriba: Math.round(r.top), izquierda: Math.round(r.left), ancho: Math.round(r.width) };
    });

  const [piso, puerta, cp, calle] = await Promise.all([
    caja("piso"),
    caja("puerta"),
    caja("codigo-postal"),
    caja("calle"),
  ]);

  expect(puerta.arriba, "«Puerta» no está a la altura de «Piso»").toBe(piso.arriba);
  expect(cp.arriba, "«Código postal» no está a la altura de «Piso»").toBe(piso.arriba);
  expect(piso.izquierda).toBeLessThan(puerta.izquierda);
  expect(puerta.izquierda).toBeLessThan(cp.izquierda);
  // Y no ocupan el ancho entero, que es la mitad de lo que se pidió.
  expect(piso.ancho, "«Piso» sigue midiendo lo que «Calle»").toBeLessThan(calle.ancho / 2);

  expect(errores, errores.join(" | ")).toEqual([]);
});
