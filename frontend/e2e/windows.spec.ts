import { expect, test, type Locator, type Page } from "@playwright/test";
import { ICONOS_FLUENT } from "../src/iconos-fluent";
import { abrirLaBoveda, conUnaEntrada, pasarLaBienvenida } from "./ayuda-capturas";
import { conDatosDeEjemplo, irAAjustes } from "./escenas-de-ajustes";
import { irAPuertas } from "./escenas-de-puertas";
import { conLaLetraDeWindows, laLetraDeWindowsEstaPuesta } from "./letra-de-windows";

/**
 * El aspecto de Windows 11 (ADR 0064), medido.
 *
 * # Qué comprueba esto y qué no
 *
 * **Mide**: tamaños, radios, colores calculados y qué trazado lleva cada icono.
 * Eso es lo que se puede contestar sin pantalla, y es lo que impide que una hoja
 * se desalinee sin que nadie se entere.
 *
 * **No dice si está bonito.** Eso se mira en las capturas (`make
 * capturas-windows`) y, al final, en la máquina del cliente. Una prueba que
 * dijera «se ve bien» estaría mintiendo.
 *
 * El aspecto se pide por la URL, que es lo que sustituye a tener un Windows
 * delante; que eso no exista en el binario del cliente lo vigila aparte
 * `frontend/herramientas/sin-simulacion.mjs`.
 */
const WINDOWS = "/?sistema=windows";

// Sin esto, el servidor de desarrollo recién arrancado enseña la bienvenida de la
// cuenta y aquí no hay barra lateral que medir. Es el mismo preámbulo que el
// resto de las pruebas de la interfaz.
test.beforeEach(async ({ request }) => {
  const r = await request.post("/api/ElegirModoLocal", { data: [] });
  expect(r.ok(), await r.text()).toBe(true);
});

/**
 * La sección, acotada a la barra lateral por lo de siempre: «Cifrar» nombra a la
 * vez una sección y el botón que cifra. Está copiada de `esfinge.spec.ts`, que
 * la tiene privada; son dos líneas y compartirlas obligaría a un módulo de
 * ayudantes que hoy no hace falta.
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


const alto = (l: Locator) => l.evaluate((e) => e.getBoundingClientRect().height);
const ancho = (l: Locator) => l.evaluate((e) => e.getBoundingClientRect().width);

/**
 * El valor de una variable CSS, resuelto por el motor.
 *
 * Se compara **contra el token y no contra un hexadecimal escrito aquí**: así,
 * el día que la paleta de Windows cambie de neutros, esto sigue comprobando lo
 * que quería comprobar —«esta fila lleva el acento diluido»— en vez de ponerse
 * rojo por un color que ya no es el de nadie.
 */
async function variable(page: Page, nombre: string): Promise<string> {
  return page.evaluate((n) => {
    const d = document.createElement("i");
    d.style.background = `var(${n})`;
    document.body.append(d);
    const c = getComputedStyle(d).backgroundColor;
    d.remove();
    return c;
  }, nombre);
}

async function enWindows(page: Page) {
  // Sin animaciones: medir a mitad de una transición da números que no son de
  // nadie. Es la misma razón por la que las capturas esperan antes de retratar.
  await page.emulateMedia({ reducedMotion: "reduce" });
  // **Con la letra de las medidas de Segoe** (ADR 0086). Sin ella esto se medía con
  // la de esta máquina, que es hasta un 28 % más ancha: todo lo que aquí dice «cabe»
  // o «no se parte» lo decía de una ventana que no existe. Y se afirma que está
  // puesta, porque una familia sin cargar cae en la de la máquina sin avisar.
  await conLaLetraDeWindows(page);
  await page.goto(WINDOWS);
  await expect(page.locator("html")).toHaveAttribute("data-sistema", "windows");
  await expect(page.locator(".lateral")).toBeVisible();
  expect(await laLetraDeWindowsEstaPuesta(page), "la letra de Windows no se ha cargado").toBe(true);
}

test("la escala de Fluent: cuerpo de 14 con interlineado de 20", async ({ page }) => {
  await enWindows(page);

  const letra = await page.evaluate(() => {
    const s = getComputedStyle(document.body);
    return { tamano: s.fontSize, interlineado: s.lineHeight };
  });
  // Body 14/20 de Fluent. En la base son 13 y 1,45, que es la escala de macOS:
  // con ella la ventana se lee apretada al lado de una aplicación de Windows.
  expect(letra.tamano).toBe("14px");
  expect(letra.interlineado).toBe("20px");
});

test("los controles y los radios son los de WinUI", async ({ page }) => {
  await enWindows(page);
  await aCifrar(page);

  // 32 de alto, contra los 28 de la base. **Se mide el botón de acción y no el
  // primero que haya**: el primero es el del control segmentado, que tiene su
  // propia altura, y medirlo decía 24 — o sea que la prueba habría estado
  // comprobando otra cosa y además fallando por el motivo equivocado.
  const boton = page.locator(".contenido button.principal:visible").first();
  expect(await alto(boton)).toBe(32);
  expect(await boton.evaluate((b) => getComputedStyle(b).borderRadius)).toBe("4px");

  // **La tarjeta redondea a 4** (ADR 0087): es un control y lleva el radio de los
  // controles. Aquí ponía 8, que en WinUI es el radio de lo que flota.
  //
  // **Desde la Tanda C la tarjeta es la mitad entera y no el grupo de campos**
  // (ADR 0089), así que se mide ahí: el grupo de dentro se quedó sin aspecto, y
  // preguntarle a él diría «0» de algo que no es la tarjeta.
  const tarjeta = page.locator(".contenido .panel.herramienta > .mitad:visible");
  expect(await tarjeta.evaluate((g) => getComputedStyle(g).borderRadius)).toBe("4px");

  // **El campo mide lo que el botón de al lado**, 32, y arranca a 10 del borde. En
  // la base son 30 y 12, que es la medida de macOS: se afirma la relación —campo
  // contra botón— y el relleno, que es lo que `TextControlThemePadding` dice.
  const campo = page.locator('.contenido input[type="password"]:visible').first();
  expect(await alto(campo), "el campo no mide lo que el botón").toBe(await alto(boton));
  expect(await campo.evaluate((c) => getComputedStyle(c).paddingLeft)).toBe("10px");
  expect(await boton.evaluate((b) => getComputedStyle(b).paddingLeft)).toBe("11px");

  // El NavigationView abierto: 240 de ancho y **filas de 36**, que es la medida
  // de Fluent. Antes eran 40, de cuando la barra lateral de Windows era la de
  // macOS con otros números.
  expect(await ancho(page.locator(".lateral"))).toBe(240);
  expect(await alto(page.locator(".lateral nav button").first())).toBe(36);
});

test("la fila activa se tiñe del acento y lleva su barra al lado", async ({ page }) => {
  await enWindows(page);

  const activa = page.locator('.lateral nav button[aria-current="page"]');
  await expect(activa).toHaveCount(1);

  // **Teñida, no rellena**: en Fluent la selección es el acento muy diluido y
  // quien dice «estás aquí» es la barra de la izquierda. Esto se comprueba
  // contra el token, no contra un color escrito a mano.
  expect(await activa.evaluate((a) => getComputedStyle(a).backgroundColor)).toBe(
    await variable(page, "--relleno-tenue"),
  );

  // Y la barra: 3 × 16, en el acento. Sin ella la fila activa no se distingue,
  // porque el tinte solo no basta — y el oro a 3 px sobre un fondo claro da
  // 1,37:1, así que aquí manda la piedra.
  const barra = await activa.evaluate((a) => {
    const s = getComputedStyle(a, "::before");
    return { ancho: s.width, alto: s.height, color: s.backgroundColor };
  });
  expect(barra.ancho).toBe("3px");
  expect(barra.alto).toBe("16px");
  expect(barra.color).toBe(await variable(page, "--acento"));

  // **Y no cambia de peso** (ADR 0087): en el `NavigationView` la fila elegida la
  // señalan el fondo y el indicador. Se compara con una fila sin elegir, que es la
  // relación que se vigila, y no con un número.
  const otra = page.locator('.lateral nav button:not([aria-current="page"])').first();
  const peso = (l: Locator) => l.evaluate((e) => getComputedStyle(e).fontWeight);
  expect(await peso(activa), "la fila elegida va en otro peso que las demás").toBe(await peso(otra));
});

test("las cabeceras de grupo son las de un NavigationView, y el icono de fila mide 16", async ({
  page,
}) => {
  await enWindows(page);

  // 14 y seminegra (`NavigationViewItemHeaderTextStyle`), del alto de una fila. En la
  // base van a 11, que es la cabecera de una barra lateral de macOS.
  const cabeceras = page.locator(".lateral .grupo-lateral:visible");
  expect(await cabeceras.count(), "no hay cabeceras de grupo que medir").toBeGreaterThanOrEqual(2);
  const fila = page.locator(".lateral nav button").first();
  for (const c of await cabeceras.all()) {
    const letra = await c.evaluate((e) => {
      const s = getComputedStyle(e);
      return { tamano: s.fontSize, peso: s.fontWeight };
    });
    expect(letra).toEqual({ tamano: "14px", peso: "600" });
    expect(await alto(c), "la cabecera no mide lo que una fila").toBe(await alto(fila));
  }

  // El icono de la fila: 16 (`NavigationViewItemOnLeftIconBoxHeight`). **El primero
  // de cada fila y no todos**: el candado del final de «Personal» es nuestro.
  const iconos = page.locator(".lateral nav button > .icono:first-child:visible");
  expect(await iconos.count()).toBeGreaterThanOrEqual(5);
  for (const i of await iconos.all()) {
    expect(await ancho(i)).toBe(16);
    expect(await alto(i)).toBe(16);
  }

  // **Y hace columna con la hamburguesa de la barra de título**: los dos miden 16 y
  // caen en la misma x, que es el centro del panel plegado —ahí son lo único que se
  // ve—. Con el icono de 18 quedaba un píxel a la derecha. Se compara una pieza con
  // la otra, no con un número: ya se cayó una vez por esperar 24 sin medirlo.
  const centroDe = (l: Locator) => l.evaluate((e) => {
    const c = e.getBoundingClientRect();
    return c.left + c.width / 2;
  });
  const hamburguesa = page.locator(".barra-titulo .boton-menu svg");
  expect(
    await centroDe(iconos.first()),
    "el icono de la fila no hace columna con el botón de plegar",
  ).toBe(await centroDe(hamburguesa));
});

test("los iconos son los de Fluent, no los dibujados de la casa", async ({ page }) => {
  await enWindows(page);

  // Se compara el trazado pintado contra el del módulo cosechado: así, si
  // alguien vuelve a cosechar y un icono cambia de forma, esto lo dice. Y si el
  // componente deja de mirar el sistema, también.
  // **El primero**, y no «el svg de esa fila»: cuando la bóveda está cerrada la
  // fila lleva además el candado, así que sin esto la prueba pasa sola y cae en
  // la tanda completa —donde alguna prueba de antes ha dejado la bóveda abierta o
  // cerrada—. Es la fuga de estado de siempre, vista desde el otro lado.
  const boveda = page
    .locator(".lateral nav button", { hasText: "Personal" })
    .locator("svg")
    .first()
    .locator("path");
  const esperado = ICONOS_FLUENT.boveda["16"] ?? ICONOS_FLUENT.boveda["20"];
  await expect(boveda.first()).toHaveAttribute("d", esperado[0]);

  // Los de Fluent son de relleno; los nuestros, de trazo. Si esto se invirtiera,
  // el icono se vería como una mancha o no se vería.
  const svg = page.locator(".lateral nav button", { hasText: "Personal" }).locator("svg").first();
  expect(await svg.evaluate((s) => s.getAttribute("fill"))).toBe("currentColor");

  // Y la reserva de tamaño sigue en pie: lo que esto impide es el icono de
  // 200 px que una vez se comió una fila entera.
  expect(await ancho(page.locator(".contenido .icono").first())).toBeLessThanOrEqual(24);
});

test("la marca sigue siendo nuestra: el botón de acción es oro con piedra encima", async ({
  page,
}) => {
  await enWindows(page);
  await aCifrar(page);

  // El acento **no es el de Windows** (ADR 0021): el azul del sistema se
  // descartó a propósito, y eso no cambia porque la ventana se vista de Fluent.
  const accion = page.locator(".contenido button.principal:visible").first();
  const colores = await accion.evaluate((b) => {
    const s = getComputedStyle(b);
    return { fondo: s.backgroundColor, letra: s.color };
  });
  expect(colores.fondo).toBe(await variable(page, "--relleno"));
  expect(colores.letra).toBe(await variable(page, "--sobre-acento"));
});

// **Aquí vivía una prueba que comparaba el árbol del DOM entre dos cargas**, para
// afirmar que el marcado es el mismo en todos los sistemas. Pasaba sola y caía en
// la tanda completa, y el motivo merece quedarse: comparar dos cargas es comparar
// **dos momentos**. Entre una y otra había aparecido la banda de aviso de versión
// nueva y el candado de la bóveda, que son estado, no sistema.
//
// Esa afirmación se hace ahora donde es estable: leyendo el fuente, en
// `TestElAspectoNoSeDecideEnElMarcado` (internal/app/puente_test.go). Lo que hay
// que impedir es un `{esWindows() && <div/>}` en el marcado, y eso se ve mejor en
// el código que en una pantalla.

test("un ajuste es una tarjeta: el texto a la izquierda y el control a la derecha", async ({
  page,
}) => {
  await enWindows(page);
  await seccion(page, "Ajustes").click();
  await page.getByRole("tab", { name: "Bóveda" }).click();

  const tarjeta = page.locator(".ajuste:visible").first();
  const rotulo = tarjeta.locator("label");
  const control = tarjeta.locator(".interruptor, select").first();

  // La SettingsCard de WinUI: 68 de alto mínimo, radio 4 y su borde de 1 px.
  const caja = await tarjeta.evaluate((t) => {
    const s = getComputedStyle(t);
    return { alto: t.getBoundingClientRect().height, radio: s.borderRadius, borde: s.borderTopWidth };
  });
  expect(caja.alto).toBeGreaterThanOrEqual(68);
  expect(caja.radio).toBe("4px");
  expect(caja.borde).toBe("1px");

  // **Y la anatomía, que es lo que se estaba cambiando**: en la base el control
  // va delante del rótulo —es la casilla de macOS— y aquí va al otro extremo. Se
  // compara dónde acaba uno y dónde empieza el otro, que es lo único que
  // distingue las dos gramáticas: el marcado es el mismo en los dos sistemas.
  const dondeElRotulo = (await rotulo.boundingBox())!;
  const dondeElControl = (await control.boundingBox())!;
  expect(dondeElControl.x).toBeGreaterThan(dondeElRotulo.x + dondeElRotulo.width);
});

test("el interruptor es la píldora de Fluent, y lo que se mueve es el pomo", async ({ page }) => {
  await enWindows(page);
  await seccion(page, "Ajustes").click();
  await page.getByRole("tab", { name: "Navegador" }).click();

  const casilla = page.getByRole("checkbox", { name: /llaves de acceso en el navegador/ });
  const pomo = page.locator(".ajuste:visible .pomo").first();

  // 40 × 20, que es la del ToggleSwitch. En la base son 18 × 18.
  const caja = await casilla.evaluate((c) => c.getBoundingClientRect());
  expect(caja.width).toBe(40);
  expect(caja.height).toBe(20);

  // **El pomo existe y es un hermano**: puesto como `::before` del `<input>`, en
  // la ventana de macOS no se pintaría y aquí sí, que es el fallo que solo se ve
  // en la máquina del cliente.
  await expect(pomo).toBeVisible();

  // Y se mueve de un extremo al otro, que es lo único que dice si está puesto.
  const izquierda = (await pomo.boundingBox())!.x;
  await casilla.click();
  await expect(casilla).not.toBeChecked();
  const derecha = (await pomo.boundingBox())!.x;
  expect(izquierda).not.toBe(derecha);

  // Encendido, el oro con la piedra encima (ADR 0021), no el azul del sistema.
  await casilla.click();
  await expect(casilla).toBeChecked();
  expect(await casilla.evaluate((c) => getComputedStyle(c).backgroundColor)).toBe(
    await variable(page, "--relleno"),
  );
  expect(await pomo.evaluate((p) => getComputedStyle(p).backgroundColor)).toBe(
    await variable(page, "--sobre-acento"),
  );
});

/**
 * Pone un runtime de Wails de mentira **antes de que cargue la página**.
 *
 * Apunta cuántas veces se llama a cada cosa, y eso es lo que se mira: un doble
 * que solo guardara el argumento no distinguiría «no me han llamado» de «me han
 * llamado». Y **no trae `EventsOn`** a propósito, porque el puente elige el canal
 * de eventos por esa propiedad: poniéndola, la ventana se quedaría esperando
 * avisos que nadie manda.
 */
async function conVentanaDeMentira(page: Page, maximizada = false) {
  await page.addInitScript((max) => {
    const llamadas: Record<string, number> = {
      WindowMinimise: 0,
      WindowToggleMaximise: 0,
      Quit: 0,
    };
    (window as unknown as { __llamadas: typeof llamadas }).__llamadas = llamadas;
    window.runtime = {
      WindowMinimise: () => void llamadas.WindowMinimise++,
      WindowToggleMaximise: () => void llamadas.WindowToggleMaximise++,
      WindowIsMaximised: () => Promise.resolve(max),
      Quit: () => void llamadas.Quit++,
    } as Window["runtime"];
  }, maximizada);
}

const llamadas = (page: Page) =>
  page.evaluate(() => (window as unknown as { __llamadas: Record<string, number> }).__llamadas);

test("la ventana lleva su propia barra de título, con los tres botones del sistema", async ({
  page,
}) => {
  await enWindows(page);

  const barra = page.locator(".barra-titulo");
  await expect(barra).toBeVisible();
  // **48: la barra alta de WinUI**, que es la que lleva una ventana con panel de
  // navegación —dentro va la hamburguesa que lo pliega—. Lo dice Go y llega como
  // propiedad de CSS: si alguien lo escribiera también aquí, serían dos.
  expect(await alto(barra)).toBe(48);

  // Los tres, con su nombre y a la derecha del título de la ventana.
  const cerrar = page.getByRole("button", { name: "Cerrar la ventana" });
  for (const nombre of ["Minimizar la ventana", "Maximizar la ventana", "Cerrar la ventana"]) {
    const b = page.getByRole("button", { name: nombre });
    await expect(b).toBeVisible();
    expect(await ancho(b)).toBe(46);
    expect(await alto(b)).toBe(48);
  }
  const titulo = (await barra.locator(".titulo-ventana").boundingBox())!;
  expect((await cerrar.boundingBox())!.x).toBeGreaterThan(titulo.x + titulo.width);

  // **El icono de la aplicación, entre el botón de plegar y el nombre** (ADR 0087),
  // que es donde lo pone el `TitleBar` de Windows 11: 16 de lado y 16 de aire detrás.
  // Se espera a que la imagen haya cargado: sin eso se mediría una caja vacía.
  const icono = barra.locator(".icono-de-ventana");
  await expect(icono).toBeVisible();
  expect(await icono.evaluate((i: HTMLImageElement) => i.complete && i.naturalWidth > 0)).toBe(true);
  const cajaIcono = (await icono.boundingBox())!;
  expect(cajaIcono.width).toBe(16);
  expect(cajaIcono.height).toBe(16);
  const plegar = (await barra.locator(".boton-menu").boundingBox())!;
  expect(cajaIcono.x, "el icono no va detrás del botón de plegar").toBeGreaterThanOrEqual(plegar.x + plegar.width);
  expect(titulo.x - (cajaIcono.x + cajaIcono.width), "el nombre no deja 16 tras el icono").toBe(16);

  // **Y por dónde se agarra la ventana**, que sin esto se queda clavada en la
  // pantalla. La propiedad se hereda, así que lo que hay que comprobar es que los
  // botones estén desmarcados: si no, pulsar «Cerrar» arrastraría.
  const agarre = (l: Locator) =>
    l.evaluate((e) => getComputedStyle(e).getPropertyValue("--wails-draggable").trim());
  expect(await agarre(barra)).toBe("drag");
  expect(await agarre(cerrar)).toBe("no-drag");
});

test("cada botón de la ventana llama a lo suyo, y el doble clic maximiza", async ({ page }) => {
  await conVentanaDeMentira(page);
  await enWindows(page);

  await page.getByRole("button", { name: "Minimizar la ventana" }).click();
  expect((await llamadas(page)).WindowMinimise).toBe(1);

  await page.getByRole("button", { name: "Maximizar la ventana" }).click();
  expect((await llamadas(page)).WindowToggleMaximise).toBe(1);

  // **El doble clic lo ponemos nosotros**: Wails no lo trae —no hay un `dblclick`
  // en todo su runtime— y es la mitad de lo que la gente hace con una barra de
  // título. Se hace sobre el título, que es banda de arrastre y no un botón.
  await page.locator(".barra-titulo .titulo-ventana").dblclick();
  expect((await llamadas(page)).WindowToggleMaximise).toBe(2);

  await page.getByRole("button", { name: "Cerrar la ventana" }).click();
  expect((await llamadas(page)).Quit).toBe(1);
});

test("maximizada, el botón de en medio ofrece restaurar", async ({ page }) => {
  // Lo que dice si está maximizada es la ventana, no una cuenta nuestra: también
  // se maximiza arrastrando arriba y con el teclado, y llevando la cuenta aquí el
  // botón acabaría ofreciendo lo contrario de lo que hace.
  await conVentanaDeMentira(page, true);
  await enWindows(page);

  await expect(page.getByRole("button", { name: "Restaurar la ventana" })).toBeVisible();
  await expect(page.getByRole("button", { name: "Maximizar la ventana" })).toHaveCount(0);
});

test("las pestañas de Ajustes se reparten en filas iguales, con sus iconos de Fluent", async ({
  page,
}) => {
  await enWindows(page);
  await seccion(page, "Ajustes").click();

  // **Windows es el caso que aprieta**: su cuerpo es de 14 y el de la base de 13, así
  // que lo que cabe aquí cabe en los cuatro. La columna está topada en 560 y no crece
  // con la ventana, que es la razón de que estas pestañas estuvieran un tiempo sin
  // iconos.
  //
  // **Hubo una sexta y no cabía**: con «Apariencia» pedían 674 px. Desde la ADR 0082
  // vuelven a ser cinco, pero la regla de la casa es la misma: **antes de tirar un rótulo
  // o un glifo la fila se parte**, y lo que no vale es el reparto que sale solo —una
  // huérfana debajo—, que se lee como
  // un fallo. Lo que se afirma, entonces, no es que quepan en una fila: es que
  // **estén repartidas a partes iguales y que no se haya caído ninguna**.
  const filas = await page
    .locator(".panel:visible .segmentado")
    .first()
    .evaluate((barra) =>
      [...barra.querySelectorAll('[role="tab"]')].map((t) =>
        Math.round(t.getBoundingClientRect().y),
      ),
    );
  expect(filas, "falta alguna pestaña").toHaveLength(5);

  const porFila = new Map<number, number>();
  for (const y of filas) porFila.set(y, (porFila.get(y) ?? 0) + 1);
  const reparto = [...porFila.values()];
  expect(
    Math.max(...reparto) - Math.min(...reparto),
    `el reparto deja una fila coja: ${reparto.join(" + ")}`,
  ).toBeLessThanOrEqual(1);
  expect(porFila.size, `las pestañas caen en ${porFila.size} filas`).toBeLessThanOrEqual(2);

  // Y el glifo es el de Fluent, no el dibujado de la casa: es lo que el cliente
  // pidió —«con los correspondientes de cada sistema, claro»—.
  const boveda = page.getByRole("tab", { name: "Bóveda", exact: true }).locator("svg path");
  const esperado = ICONOS_FLUENT.boveda["16"] ?? ICONOS_FLUENT.boveda["20"];
  await expect(boveda.first()).toHaveAttribute("d", esperado[0]);
});

test("el panel se pliega, se despliega, y con la ventana estrecha sale encima", async ({ page }) => {
  await page.setViewportSize({ width: 1000, height: 720 });
  await enWindows(page);
  const ventana = page.locator(".ventana");
  const panel = page.locator(".lateral");

  // Abierto: el NavigationView al lado del contenido, con los nombres.
  await expect(ventana).toHaveAttribute("data-panel", "abierto");
  expect(await ancho(panel)).toBe(240);
  await expect(panel.getByRole("button", { name: LA_SECCION, exact: true })).toContainText("Cifrar");

  // Plegado: **48 de ancho y solo los iconos**. Que la fila siga midiendo 36 es
  // lo que dice que el icono no se ha movido al plegar: va en una caja de 40
  // centrada, que es para lo que existe esa caja.
  await page.getByRole("button", { name: "Plegar el menú" }).click();
  await expect(ventana).toHaveAttribute("data-panel", "compacto");
  expect(await ancho(panel)).toBe(48);
  expect(await alto(page.locator(".lateral nav button").first())).toBe(36);
  await expect(page.locator(".lateral .rotulo").first()).toBeHidden();

  // Y el nombre no se pierde: pasa al `title`, que es lo único que queda para
  // saber adónde lleva un dibujo.
  await expect(panel.getByRole("button", { name: LA_SECCION, exact: true })).toHaveAttribute(
    "title",
    LA_SECCION,
  );

  // Estrecha: se queda compacto solo, porque abrirlo al lado dejaría al
  // contenido sin sitio.
  await page.setViewportSize({ width: 800, height: 720 });
  await expect(ventana).toHaveAttribute("data-panel", "compacto");

  // Y ahí desplegarlo lo pone **encima** del contenido, no al lado: se comprueba
  // mirando que lo tapa, que es la diferencia entre los dos estados.
  await page.getByRole("button", { name: "Desplegar el menú" }).click();
  await expect(ventana).toHaveAttribute("data-panel", "encima");
  const zona = (await page.locator(".zona").boundingBox())!;
  const flotante = (await panel.boundingBox())!;
  expect(flotante.width).toBe(240);
  expect(flotante.x + flotante.width).toBeGreaterThan(zona.x);

  // Y elegir algo lo cierra: dejarlo abierto escondería lo que se acaba de pedir.
  await panel.getByRole("button", { name: "Generar", exact: true }).click();
  await expect(ventana).toHaveAttribute("data-panel", "compacto");
});

test("el icono de ventana está en el marcado de todos y sólo lo enseña Windows", async ({ page }) => {
  // Es marcado nuevo en `BarraDeTitulo` (ADR 0087) y la regla de la casa es que el
  // marcado sea el mismo en los cuatro: lo esconde la hoja base y lo enciende la de
  // quien lo lleva. **Se afirma que está y que no se ve** —un `toBeHidden` a secas
  // pasa también cuando el elemento no existe, que sería otra cosa—.
  for (const aspecto of ["/?sistema=darwin", "/?sistema=linux&escritorio=gnome", "/?sistema=linux&escritorio=kde", "/?sistema=base"]) {
    await page.goto(aspecto);
    await expect(page.locator(".lateral")).toBeVisible();
    const icono = page.locator(".icono-de-ventana");
    await expect(icono, `${aspecto}: el icono no está en el marcado`).toHaveCount(1);
    await expect(icono, `${aspecto}: el icono de ventana se ve`).toBeHidden();
  }
});

// ════════════════════════════════════════════════════════════════════════════
// Tanda B · la bóveda (2026-12-21)
//
// Lo que eligió el cliente sobre la galería de la ronda 2. Cada prueba **nombra la
// relación que vigila** —una caja contra otra, un valor contra su token— y no una
// coordenada, y fija ella el ancho de la ventana: la de serie de esta tanda mide 820,
// que es estrecha, y media tanda habla de la ancha.
// ════════════════════════════════════════════════════════════════════════════

const ENTRADA = "Brevo Windows";
const OTRA = "Hacienda Windows";

/**
 * Desde qué ancho de ventana caben la lista y la ficha. **Es el número de la hoja**
 * (`sistema-windows.css`, dos media queries), escrito aquí una vez: si allí se mueve
 * uno de los dos y no el otro, lo dice «en cada ancho hay una salida, y sólo una».
 */
const DOS_COLUMNAS = 960;

/**
 * La bóveda abierta en Windows, con una entrada a la vista y otra en la lista.
 *
 * **Se monta con la ventana ancha y después se lleva a su ancho**, que es además el
 * gesto de quien la estrecha: con el panel plegado sus filas no dicen su nombre, y
 * abrir la bóveda desde ahí es otro camino.
 */
async function conUnaFicha(page: Page, anchoDeVentana: number) {
  await page.setViewportSize({ width: 1200, height: 720 });
  await enWindows(page);
  await pasarLaBienvenida(page);
  await abrirLaBoveda(page);
  // La segunda primero: `conUnaEntrada` deja abierta la que crea, y la que se quiere
  // a la vista es la otra. Con la lista al lado, salir de una es pulsar la otra.
  await conUnaEntrada(page, OTRA);
  const dentro = await conUnaEntrada(page, ENTRADA);
  await expect(dentro.locator(".con-ficha > .panel h2")).toHaveText(ENTRADA);
  await page.setViewportSize({ width: anchoDeVentana, height: 720 });
  await expect(page.locator(".ventana")).toHaveAttribute(
    "data-ventana",
    anchoDeVentana >= 860 ? "ancha" : "estrecha",
  );
  return dentro;
}

test("con la ventana ancha, la lista se queda al lado de la entrada abierta", async ({ page }) => {
  const dentro = await conUnaFicha(page, 1000);
  const columna = dentro.locator(".columna-lista");
  const ficha = dentro.locator(".con-ficha > .panel");

  // 1. La lista sigue ahí y **acaba antes de donde empieza la ficha**.
  await expect(columna).toBeVisible();
  const lista = (await columna.boundingBox())!;
  const laFicha = (await ficha.boundingBox())!;
  expect(lista.x + lista.width, "la lista se mete en la ficha").toBeLessThanOrEqual(laFicha.x + 4);

  // 2. Es **la columna estrecha de las dos**, y con sitio para un nombre: un tercio,
  // con su suelo. Se compara una con otra; el número exacto sale de `--columna-lista`.
  expect(lista.width, "la lista no es la columna estrecha").toBeLessThan(laFicha.width);
  expect(lista.width, "la lista se queda sin sitio para un nombre").toBeGreaterThanOrEqual(232);

  // 3. La abierta va marcada **como la fila elegida del panel**: el mismo relleno y
  // su indicador, que es la misma pregunta —«¿dónde estoy?»— una columna más allá.
  const marcada = columna.locator('button[aria-current="true"]');
  await expect(marcada).toHaveCount(1);
  await expect(marcada).toContainText(ENTRADA);
  const delPanel = page.locator('.lateral nav button[aria-current="page"]');
  expect(
    await marcada.evaluate((e) => getComputedStyle(e).backgroundColor),
    "la fila abierta no se tiñe como la del panel",
  ).toBe(await delPanel.evaluate((e) => getComputedStyle(e).backgroundColor));
  const indicador = await marcada.evaluate((e) => {
    const c = getComputedStyle(e, "::before");
    return { ancho: c.width, alto: c.height, color: c.backgroundColor };
  });
  expect(indicador.ancho, "la fila abierta no lleva indicador").toBe("3px");
  expect(indicador.alto).toBe("16px");
  expect(indicador.color).toBe(await variable(page, "--acento"));

  // 4. **Desde aquí se sigue trabajando**: buscar, «Nueva» y las clases no se van. Es
  // lo que macOS perdió en su primera versión de esto, sin que cayera ninguna prueba.
  await expect(dentro.getByRole("button", { name: "Nueva", exact: true })).toBeVisible();
  await expect(page.locator("#boveda-buscar")).toBeVisible();

  // 5. Salir es pulsar otra fila: ni «← Volver» ni botón de atrás, que no hay adónde.
  await expect(dentro.locator(".con-ficha .volver")).toBeHidden();
  await expect(page.locator(".barra-titulo .boton-atras")).toHaveCount(1);
  await expect(page.locator(".barra-titulo .boton-atras")).toBeHidden();
  await columna.locator("button", { hasText: OTRA }).click();
  await expect(ficha.locator("h2")).toHaveText(OTRA);
  await expect(columna.locator('button[aria-current="true"]')).toContainText(OTRA);
});

test("con la lista al lado, la fila de acciones no se parte ni se sale, tampoco con «Borrar» armado", async ({
  page,
}) => {
  // **En los anchos más justos en que hay dos columnas**, que es donde se rompe: el
  // panel se lleva 240 y a la ficha le queda lo que deje la lista. Con sitio de sobra
  // la prueba no diría nada. Y 980 es como abre la ventana.
  //
  // **Con los datos del caso malo**, que no son los de la galería: con cuenta hay un
  // cuarto botón, «Compartir», y «Borrar» armado dice «Sí, a la papelera», 58 más
  // ancho. Con tres y sin armar cabe todo desde 860 y esto pasaría con el fallo
  // dentro: a 980, el botón que hay que confirmar caía a una segunda fila, fuera de
  // debajo del puntero.
  const dentro = await conUnaFicha(page, DOS_COLUMNAS);
  const ficha = dentro.locator(".con-ficha > .panel");
  await expect(dentro.locator(".columna-lista"), "a este ancho ya no hay dos columnas").toBeVisible();

  // «Compartir» sólo sale con cuenta, y aquí no la hay: un botón de usar y tirar, en
  // su sitio y con su rótulo, que es lo único suyo que ocupa.
  await ficha.locator(".boveda-barra").evaluate((barra) => {
    const editar = [...barra.querySelectorAll("button")].find((b) => b.textContent === "Editar")!;
    const compartir = editar.cloneNode(true) as HTMLElement;
    compartir.textContent = "Compartir";
    editar.before(compartir);
  });

  const medir = () =>
    ficha.evaluate((f) => {
      const tope = f.getBoundingClientRect().right;
      const botones = [...f.querySelectorAll(".boveda-barra button")].filter((b) => b.getBoundingClientRect().width > 0);
      const ultimo = botones[botones.length - 1].getBoundingClientRect();
      return {
        filas: [...new Set(botones.map((b) => Math.round(b.getBoundingClientRect().top)))],
        fuera: botones
          .filter((b) => b.getBoundingClientRect().right > tope + 0.5)
          .map((b) => (b.textContent ?? "").trim()),
        // El que cede es el primero; los demás dicen su rótulo entero.
        cortados: botones
          .slice(1)
          .filter((b) => b.scrollWidth > b.clientWidth + 1)
          .map((b) => (b.textContent ?? "").trim()),
        derecha: Math.round(ultimo.right),
        arriba: Math.round(ultimo.top),
      };
    });

  for (const ancho of [DOS_COLUMNAS, 980]) {
    await page.setViewportSize({ width: ancho, height: 720 });
    const antes = await medir();
    expect(antes.filas, `a ${ancho}: las acciones se parten en filas`).toHaveLength(1);
    expect(antes.fuera, `a ${ancho}: se salen de la ficha`).toEqual([]);

    // Armado: **el botón se queda donde estaba**, en su fila y con su canto derecho.
    await dentro.getByRole("button", { name: "Borrar", exact: true }).click();
    await expect(dentro.getByRole("button", { name: "Sí, a la papelera", exact: true })).toBeVisible();
    const armado = await medir();
    expect(armado.filas, `a ${ancho}, armado: las acciones se parten en filas`).toHaveLength(1);
    expect(armado.fuera, `a ${ancho}, armado: se salen de la ficha`).toEqual([]);
    expect(armado.cortados, `a ${ancho}, armado: se corta un rótulo que no es el primero`).toEqual([]);
    expect(armado.arriba, `a ${ancho}: el botón armado cambia de fila`).toBe(antes.arriba);
    expect(armado.derecha, `a ${ancho}: el botón armado se mueve`).toBe(antes.derecha);

    // Y se desarma, que el paso siguiente parte de «Borrar»: abrir la otra entrada y
    // volver monta la ficha de nuevo, que es lo que hace quien se arrepiente.
    await dentro.locator(".columna-lista button", { hasText: OTRA }).click();
    await dentro.locator(".columna-lista button", { hasText: ENTRADA }).click();
    await expect(dentro.getByRole("button", { name: "Borrar", exact: true })).toBeVisible();
    await ficha.locator(".boveda-barra").evaluate((barra) => {
      if ([...barra.querySelectorAll("button")].some((b) => b.textContent === "Compartir")) return;
      const editar = [...barra.querySelectorAll("button")].find((b) => b.textContent === "Editar")!;
      const compartir = editar.cloneNode(true) as HTMLElement;
      compartir.textContent = "Compartir";
      editar.before(compartir);
    });
  }
});

test("en cada ancho hay una salida, y sólo una: la lista al lado o el botón de atrás", async ({ page }) => {
  // Las dos cuelgan del mismo umbral, escrito en dos media queries. Desalineadas, en
  // una franja de anchos saldrían las dos —dos formas de salir— o **ninguna**, que
  // es una entrada de la que no se puede volver: «← Volver» aquí va escondido.
  const dentro = await conUnaFicha(page, 1200);
  const lista = dentro.locator(".columna-lista");
  const atras = page.locator(".barra-titulo .boton-atras");
  for (const ancho of [760, 859, 860, DOS_COLUMNAS - 1, DOS_COLUMNAS, 1200]) {
    await page.setViewportSize({ width: ancho, height: 720 });
    const dos = ancho >= DOS_COLUMNAS;
    await expect(lista, `a ${ancho}: la lista`).toBeVisible({ visible: dos });
    await expect(atras, `a ${ancho}: el botón de atrás`).toBeVisible({ visible: !dos });
    // Y lo que acompaña a la lista va con ella: sin columna, la entrada ocupa la pantalla.
    await expect(dentro.getByRole("button", { name: "Nueva", exact: true }), `a ${ancho}: «Nueva»`).toBeVisible({
      visible: dos,
    });
  }
});

test("con la ventana estrecha, una entrada ocupa la pantalla y se vuelve desde la barra de título", async ({
  page,
}) => {
  const dentro = await conUnaFicha(page, 760);

  // Una columna: ni lista al lado ni la barra de la lista.
  await expect(dentro.locator(".columna-lista")).toHaveCount(1);
  await expect(dentro.locator(".columna-lista")).toBeHidden();
  await expect(dentro.getByRole("button", { name: "Nueva", exact: true })).toBeHidden();

  // **El botón de atrás, antes del de plegar** y de su mismo tamaño: es su vecino en
  // el `TitleBar` de Windows 11 (`TitleBarBackButtonWidth`: 40).
  const atras = page.locator(".barra-titulo .boton-atras");
  await expect(atras).toBeVisible();
  await expect(atras).toHaveAccessibleName("Volver");
  const a = (await atras.boundingBox())!;
  const plegar = (await page.locator(".barra-titulo .boton-menu").boundingBox())!;
  expect(a.width).toBe(40);
  expect(a.height, "no mide lo que el de plegar").toBe(plegar.height);
  expect(a.x + a.width, "no va antes del de plegar").toBeLessThanOrEqual(plegar.x);
  expect(plegar.x - (a.x + a.width), "queda un hueco entre los dos").toBeLessThanOrEqual(1);

  // Y es **la única salida que se ve**: el del contenido se esconde, que dos botones
  // para lo mismo es decirlo dos veces.
  await expect(dentro.locator(".con-ficha .volver")).toBeHidden();

  // Pulsarlo vuelve a la lista, y se va con ella: ya no hay adónde volver.
  await atras.click();
  await expect(dentro.getByRole("button", { name: "Nueva", exact: true })).toBeVisible();
  await expect(dentro.locator(".con-ficha")).toHaveCount(0);
  await expect(page.locator(".barra-titulo .boton-atras")).toHaveCount(0);
});

test("el botón de atrás sólo está mientras la ficha es lo que se ve", async ({ page }) => {
  // Las secciones se esconden y no se desmontan, así que la ficha sigue montada
  // mientras se mira otra cosa: con una salida que no supiera de quién es, el botón
  // saldría en Ajustes y cerraría una entrada que no se ve.
  const dentro = await conUnaFicha(page, 760);
  const atras = page.locator(".barra-titulo .boton-atras");
  await expect(atras).toBeVisible();

  await seccion(page, "Ajustes").click();
  await expect(page.locator(".herramientas h1")).toHaveText("Ajustes");
  await expect(atras, "sale en Ajustes").toHaveCount(0);

  // De vuelta, la entrada sigue abierta y el botón con ella.
  await page.locator(".lateral nav button").first().click();
  await expect(dentro.locator(".con-ficha > .panel h2")).toHaveText(ENTRADA);
  await expect(atras).toBeVisible();

  // Y el editor trae su propia salida —«← Dejarlo»—: ahí tampoco.
  await dentro.getByRole("button", { name: "Editar", exact: true }).click();
  await expect(page.locator("#boveda-titulo")).toBeVisible();
  await expect(atras, "sale en el editor").toHaveCount(0);
  await dentro.getByRole("button", { name: "← Dejarlo", exact: true }).click();
  await expect(atras).toBeVisible();
});

test("el nombre de la entrada es lo que más se lee de su ficha", async ({ page }) => {
  const dentro = await conUnaFicha(page, 1000);
  const ficha = dentro.locator(".con-ficha > .panel");
  const nombre = ficha.locator("h2");
  const medida = (l: Locator) =>
    l.evaluate((e) => {
      const c = getComputedStyle(e);
      return { letra: parseFloat(c.fontSize), peso: c.fontWeight };
    });

  // `SubtitleTextBlockFontSize`: 20, seminegra. Iba a 14, como el rótulo de un campo.
  const delNombre = await medida(nombre);
  const delRotulo = await medida(ficha.locator(".grupo label").first());
  expect(delNombre.letra).toBe(20);
  expect(delNombre.peso).toBe("600");
  expect(delNombre.letra, "el nombre no destaca sobre los rótulos").toBeGreaterThan(delRotulo.letra);

  // Y su clase es **su leyenda, no otro bloque**: pegada debajo y más pequeña.
  const clase = ficha.locator("h2 + .nota");
  await expect(clase).toHaveText("Credencial");
  const n = (await nombre.boundingBox())!;
  const c = (await clase.boundingBox())!;
  const tarjeta = (await ficha.locator(".grupo").first().boundingBox())!;
  const pegada = c.y - (n.y + n.height);
  expect(pegada, "la clase se separa del nombre").toBeLessThanOrEqual(8);
  expect(pegada, "la clase pisa al nombre").toBeGreaterThanOrEqual(0);
  expect(tarjeta.y - (c.y + c.height), "la clase queda más cerca de la tarjeta que del nombre").toBeGreaterThan(pegada);
  expect((await medida(clase)).letra).toBeLessThan(delNombre.letra);
});

test("en la bóveda personal el título va sin antetítulo", async ({ page }) => {
  await page.setViewportSize({ width: 1000, height: 720 });
  await enWindows(page);
  await pasarLaBienvenida(page);
  await abrirLaBoveda(page);
  // Está en el marcado —es de los cuatro, y macOS lo enseña— y aquí no se ve.
  const antetitulo = page.locator(".herramientas .antetitulo");
  await expect(antetitulo).toHaveCount(1);
  await expect(antetitulo).toBeHidden();
  await expect(page.locator(".herramientas h1")).toHaveText("Personal");
  // Y sigue siendo de macOS: la misma pantalla, allí, lo lleva.
  await page.goto("/?sistema=darwin");
  await expect(page.locator(".herramientas .antetitulo")).toBeVisible();
});


// ------------------------------------------------------------------------------
// La Tanda C: «Cifrar o descifrar» y «Generar» (ADR 0089).
//
// Cada prueba **nombra la relación que vigila** —esta pieza dentro de aquélla, ésta
// más ancha que la otra— y compara los colores con su token, no con un hexadecimal.

/** La caja de un elemento, para comparar una con otra. */
const caja = (l: Locator) =>
  l.evaluate((e) => {
    const r = e.getBoundingClientRect();
    return { izq: r.left, der: r.right, arriba: r.top, abajo: r.bottom, ancho: r.width, alto: r.height };
  });

type Caja = Awaited<ReturnType<typeof caja>>;

/** ¿La primera está entera dentro de la segunda? Con medio píxel de holgura por el redondeo. */
const dentroDe = (a: Caja, b: Caja) =>
  a.izq >= b.izq - 0.5 && a.der <= b.der + 0.5 && a.arriba >= b.arriba - 0.5 && a.abajo <= b.abajo + 0.5;

/** Cifra un texto de verdad y espera a lo que sale. */
async function conUnResultado(page: Page) {
  await aCifrar(page);
  await page.getByLabel("Qué quieres cifrar").fill("postgres://usuario:secreto@host/basededatos");
  await page.locator("#clave-cifrar").fill("una-clave-de-pruebas-bien-larga-0123456789");
  await page.locator(".contenido .panel:visible .mitad:visible button.principal", { hasText: "Cifrar" }).click();
  await expect(page.locator(".contenido .panel:visible .resultado:visible"), "no ha salido el resultado").toBeVisible({
    timeout: 20_000,
  });
}

test("la tarjeta contiene la pantalla: los campos, el aviso y el botón; las pestañas de la página, fuera", async ({
  page,
}) => {
  await enWindows(page);
  await aCifrar(page);

  const panel = page.locator(".contenido .panel.herramienta:visible");
  const tarjeta = panel.locator("> .mitad:visible");
  const laTarjeta = await caja(tarjeta);

  // Es una tarjeta: el fondo y el trazo de las de aquí.
  const pinta = await tarjeta.evaluate((e) => {
    const s = getComputedStyle(e);
    return { fondo: s.backgroundColor, borde: s.borderTopWidth, relleno: s.paddingLeft };
  });
  expect(pinta.fondo, "la mitad no lleva el fondo de una tarjeta").toBe(await variable(page, "--tarjeta"));
  expect(pinta.borde).toBe("1px");
  expect(pinta.relleno, "`SettingsCardPadding` es 16").toBe("16px");

  // **Y el grupo de campos deja de serlo**, o habría una tarjeta dentro de otra.
  const grupo = await tarjeta.locator("> .grupo").evaluate((e) => {
    const s = getComputedStyle(e);
    return { fondo: s.backgroundColor, borde: s.borderTopWidth, relleno: s.paddingLeft };
  });
  expect(grupo, "el grupo de campos sigue dibujándose como tarjeta").toEqual({
    fondo: "rgba(0, 0, 0, 0)",
    borde: "0px",
    relleno: "0px",
  });

  // El aviso y el botón de la acción, **dentro**: es lo que antes quedaba suelto.
  const aviso = await caja(tarjeta.locator("> p.aviso"));
  const boton = await caja(tarjeta.locator("> .botones > button.principal"));
  expect(dentroDe(aviso, laTarjeta), "el aviso queda fuera de la tarjeta").toBe(true);
  expect(dentroDe(boton, laTarjeta), "el botón de la acción queda fuera de la tarjeta").toBe(true);

  // **A la derecha, y debajo de todo lo demás**: es el pie de la tarjeta.
  expect(boton.izq, "el botón de la acción no va a la derecha").toBeGreaterThan((laTarjeta.izq + laTarjeta.der) / 2);
  expect(boton.arriba, "el botón de la acción no va debajo del aviso").toBeGreaterThanOrEqual(aviso.abajo);

  // Y su fila lleva el filete de canto a canto: mide lo que la tarjeta por dentro.
  const pie = await caja(tarjeta.locator("> .botones"));
  expect(Math.round(pie.ancho), "el filete del pie no llega de canto a canto").toBe(Math.round(laTarjeta.ancho) - 2);

  // **«Cifrar | Descifrar» se queda fuera y encima**: es de la página, no del formulario.
  const pestanas = await caja(panel.locator("> .segmentado"));
  expect(pestanas.abajo, "las pestañas de la página han entrado en la tarjeta").toBeLessThanOrEqual(laTarjeta.arriba);

  // En «Generar» no hay pestañas, y la tarjeta es el panel.
  await seccion(page, "Generar").click();
  const generar = page.locator(".contenido .panel.herramienta:visible");
  await expect(generar.locator("#largo")).toBeVisible();
  expect(await generar.evaluate((e) => getComputedStyle(e).backgroundColor)).toBe(await variable(page, "--tarjeta"));
  expect(dentroDe(await caja(generar.locator("#largo")), await caja(generar))).toBe(true);
});

test("lo que se elige dentro del formulario va en un carril, y lo que cambia la página no", async ({ page }) => {
  await enWindows(page);
  await aCifrar(page);

  const panel = page.locator(".contenido .panel.herramienta:visible");
  const dePagina = panel.locator("> .segmentado");
  const deDentro = panel.locator(".grupo .segmentado:visible");

  const carril = await deDentro.evaluate((e) => {
    const s = getComputedStyle(e);
    return { fondo: s.backgroundColor, borde: s.borderTopWidth, hueco: s.columnGap };
  });
  expect(carril.fondo, "las opciones de dentro no llevan carril").toBe(await variable(page, "--suave"));
  expect(carril.borde).toBe("1px");
  expect(carril.hueco, "`SegmentedItemSpacing` es 1").toBe("1px");

  // La elegida, en el color de un control; y **las dos en peso normal**.
  const elegida = deDentro.locator('button[aria-selected="true"]');
  const laOtra = deDentro.locator('button[aria-selected="false"]').first();
  expect(await elegida.evaluate((e) => getComputedStyle(e).backgroundColor)).toBe(await variable(page, "--boton"));
  for (const [cual, boton] of [["la elegida", elegida], ["la otra", laOtra]] as const) {
    expect(await boton.evaluate((e) => getComputedStyle(e).fontWeight), `${cual} no va en peso normal`).toBe("400");
    expect(await alto(boton), `${cual} no mide 32`).toBe(32);
  }

  // La marca de acento, al ras del canto de abajo y **sin tocar el rótulo**.
  expect(await elegida.evaluate((e) => getComputedStyle(e, "::after").bottom)).toBe("0px");

  // El carril mide lo que sus opciones, no la tarjeta entera.
  expect(await ancho(deDentro), "el carril se estira a todo lo ancho").toBeLessThan((await ancho(panel)) / 2);

  // **Y las pestañas de la página siguen sin carril**: es lo que las distingue.
  expect(await dePagina.evaluate((e) => getComputedStyle(e).backgroundColor), "las pestañas de la página llevan carril").toBe(
    "rgba(0, 0, 0, 0)",
  );
  expect(await dePagina.evaluate((e) => getComputedStyle(e).borderTopWidth)).toBe("0px");

  // «Qué caracteres», en «Generar», es lo mismo.
  await seccion(page, "Generar").click();
  const caracteres = page.locator(".contenido .panel.herramienta:visible .grupo .segmentado");
  await expect(caracteres).toBeVisible();
  expect(await caracteres.evaluate((e) => getComputedStyle(e).backgroundColor)).toBe(await variable(page, "--suave"));
  // Sus tres rótulos caben en una línea cada uno.
  for (const b of await caracteres.locator("button").all()) expect(await alto(b)).toBe(32);
});

test("el deslizador mide 32 sin margen de más, y los rótulos de los campos van en peso normal", async ({ page }) => {
  await enWindows(page);
  await seccion(page, "Generar").click();

  const deslizador = page.locator(".contenido .panel:visible #largo");
  await expect(deslizador).toBeVisible();
  // `SliderHorizontalHeight`. El aire es el del control: con el margen que llevaba
  // antes además, serían los 14 de abajo dos veces.
  expect(await alto(deslizador)).toBe(32);
  expect(await deslizador.evaluate((e) => getComputedStyle(e).marginBottom), "el deslizador conserva el margen puesto a mano").toBe(
    "0px",
  );

  // **El pulgar, de 18** (`SliderHorizontalThumbWidth`). No se le puede preguntar al
  // elemento —el pulgar vive en la sombra del control—, así que se le pregunta a la
  // regla que lo viste, buscándola por lo que dice y no por dónde está.
  const pulgar = await page.evaluate(() => {
    for (const hoja of Array.from(document.styleSheets)) {
      for (const regla of Array.from(hoja.cssRules)) {
        if (!(regla instanceof CSSStyleRule)) continue;
        if (regla.selectorText === ':root[data-sistema="windows"] input[type="range"]::-webkit-slider-thumb') {
          return { ancho: regla.style.width, alto: regla.style.height, sube: regla.style.marginTop };
        }
      }
    }
    return null;
  });
  // Con el carril de 4, un pulgar de 18 se centra subiendo 7.
  expect(pulgar, "no encuentro la regla del pulgar del deslizador").toEqual({ ancho: "18px", alto: "18px", sube: "-7px" });

  // Los rótulos: en WinUI la negrita es de los títulos.
  const pesoDe = (l: Locator) => l.evaluate((e) => getComputedStyle(e).fontWeight);
  expect(await pesoDe(page.locator('.contenido .panel:visible label[for="largo"]')), "«Longitud» va en negrita").toBe("400");
  await aCifrar(page);
  expect(await pesoDe(page.locator('.contenido .panel:visible label[for="clave-cifrar"]')), "«Clave» va en negrita").toBe(
    "400",
  );
});

test("un aviso es una barra con su fondo y el mensaje en la tinta; el error de un campo sigue siendo texto", async ({
  page,
}) => {
  await enWindows(page);
  await aCifrar(page);

  const tarjeta = page.locator(".contenido .panel.herramienta > .mitad:visible");
  const aviso = tarjeta.locator("> p.aviso");
  await expect(aviso).toBeVisible();

  // **Tres de usar y tirar**, al lado del aviso de verdad: los estados que esta
  // pantalla sólo enseña después de hacer algo, y el error pegado a un campo, que
  // es el que **no** tiene que convertirse en barra.
  await aviso.evaluate((e) => {
    for (const [clase, texto] of [
      ["exito", "Copiado al portapapeles"],
      ["error", "No he podido usar el portapapeles"],
      ["error pegado", "Esa clave no abre este contenido"],
    ]) {
      const p = document.createElement("p");
      p.className = clase;
      p.dataset.deMentira = clase;
      p.textContent = texto;
      e.after(p);
    }
  });

  const tinta = await variable(page, "--tinta");
  for (const [cual, selector, fondo, icono] of [
    ["el aviso", "> p.aviso", "--fondo-aviso", "--aviso"],
    ["el éxito", '> p[data-de-mentira="exito"]', "--fondo-exito", "--exito"],
    ["el error", '> p[data-de-mentira="error"]', "--fondo-error", "--error"],
  ] as const) {
    const barra = tarjeta.locator(selector);
    const s = await barra.evaluate((e) => {
      const c = getComputedStyle(e);
      const g = getComputedStyle(e, "::before");
      return { fondo: c.backgroundColor, color: c.color, radio: c.borderRadius, borde: c.borderTopWidth, glifo: g.color };
    });
    expect(s.fondo, `${cual} no lleva su fondo`).toBe(await variable(page, fondo));
    // **El mensaje, en el color del texto**: el del estado se queda en el icono.
    expect(s.color, `${cual} escribe el mensaje en el color del estado`).toBe(tinta);
    expect(s.glifo, `el icono de ${cual} no lleva el color de su estado`).toBe(await variable(page, icono));
    expect(s.radio).toBe("4px");
    expect(s.borde).toBe("1px");
    expect(await alto(barra), `${cual} mide menos que una InfoBar`).toBeGreaterThanOrEqual(48);
  }

  // El error pegado a su campo: texto del color del error, sin fondo ni caja.
  const pegado = await tarjeta.locator('> p[data-de-mentira="error pegado"]').evaluate((e) => {
    const c = getComputedStyle(e);
    return { fondo: c.backgroundColor, color: c.color, borde: c.borderTopWidth };
  });
  expect(pegado.fondo, "el error de un campo se ha convertido en barra").toBe("rgba(0, 0, 0, 0)");
  expect(pegado.color).toBe(await variable(page, "--error"));
  expect(pegado.borde).toBe("0px");
});

/**
 * Lo que hace de un segmentado un carril, medido de una vez: el fondo y el borde del
 * carril, la elegida en el color de un control, el peso, y **que quepa en una fila
 * sin salirse**, que es lo que un `Segmented` no puede dejar de hacer.
 */
async function esUnCarril(page: Page, carril: Locator, donde: string) {
  await expect(carril, `${donde}: no hay segmentado`).toBeVisible();
  const s = await carril.evaluate((e) => {
    const c = getComputedStyle(e);
    const botones = [...e.querySelectorAll("button")].map((b) => {
      const r = b.getBoundingClientRect();
      return { arriba: Math.round(r.top), alto: r.height, peso: getComputedStyle(b).fontWeight, cortado: b.scrollWidth > b.clientWidth };
    });
    const madre = e.parentElement!.getBoundingClientRect();
    const yo = e.getBoundingClientRect();
    return {
      fondo: c.backgroundColor,
      borde: c.borderTopWidth,
      hueco: c.columnGap,
      botones,
      seSale: e.scrollWidth > e.clientWidth || yo.right > madre.right + 0.5,
      ancho: yo.width,
      anchoDeLaMadre: madre.width,
    };
  });
  expect(s.fondo, `${donde}: sigue vestido de pestaña, sin carril`).toBe(await variable(page, "--suave"));
  expect(s.borde, `${donde}: el carril no lleva borde`).toBe("1px");
  expect(s.hueco).toBe("1px");
  expect(new Set(s.botones.map((b) => b.arriba)).size, `${donde}: las opciones se parten en filas`).toBe(1);
  expect(s.seSale, `${donde}: el carril se sale de su sitio`).toBe(false);
  for (const b of s.botones) {
    expect(b.peso, `${donde}: una opción va en negrita`).toBe("400");
    expect(b.alto, `${donde}: una opción no mide 32`).toBe(32);
    expect(b.cortado, `${donde}: un rótulo sale cortado`).toBe(false);
  }
  const elegida = carril.locator('button[aria-selected="true"]');
  expect(await elegida.evaluate((e) => getComputedStyle(e).backgroundColor), `${donde}: la elegida no se distingue`).toBe(
    await variable(page, "--boton"),
  );
  return s;
}

/**
 * Cambia el ancho de la ventana **y espera a que la ventana se entere**.
 *
 * Que el panel vaya abierto o plegado lo decide React, que oye la media query y
 * vuelve a pintar: eso no pasa en la misma vuelta que `setViewportSize`. Midiendo
 * justo después se mide **la ventana a 760 con el panel de 980** —240 de panel
 * donde van 48—, que es un estado que no existe: aquí llega a tiempo siempre y en
 * la máquina de «Compilar» no llegó (2026-12-22, dos pruebas, las dos a 760 y con
 * 192 de diferencia, que son esos 240 menos 48).
 *
 * La señal es `data-ventana`, que es lo que React escribe al enterarse.
 */
async function conLaVentanaA(page: Page, ancho: number, alto: number) {
  await page.setViewportSize({ width: ancho, height: alto });
  await expect(page.locator(".ventana"), `a ${ancho}: la ventana no se ha enterado del ancho`).toHaveAttribute(
    "data-ventana",
    ancho >= 860 ? "ancha" : "estrecha",
  );
}

test("los otros dos segmentados que eligen un valor van también en carril: la clase de una entrada y qué hacer con dos bóvedas", async ({
  page,
}) => {
  // 1. «Qué es», al crear una entrada. Son seis opciones con rótulo, así que es el
  //    carril más ancho de la aplicación: se mide **también a la ventana mínima**.
  await enWindows(page);
  await abrirLaBoveda(page);
  const dentro = page.locator(".contenido");
  await dentro.getByRole("button", { name: "Nueva", exact: true }).click();
  await page.locator("#boveda-titulo").waitFor();
  const queEs = dentro.locator(".panel:visible .grupo .segmentado");
  for (const anchoDeVentana of [980, 760]) {
    await conLaVentanaA(page, anchoDeVentana, 720);
    const s = await esUnCarril(page, queEs, `«Qué es» a ${anchoDeVentana}`);
    expect(s.botones, "«Qué es» no enseña las seis clases").toHaveLength(6);
    // Mide lo que sus opciones, no el formulario entero.
    expect(s.ancho, "el carril se estira a todo lo ancho").toBeLessThan(s.anchoDeLaMadre);
  }
  // Y sigue eligiendo: pulsar otra clase cambia el formulario de debajo.
  await queEs.getByRole("tab", { name: "Nota", exact: true }).click();
  await expect(queEs.locator('button[aria-selected="true"]')).toHaveText("Nota");
  await dentro.getByRole("button", { name: "← Dejarlo", exact: true }).click();

  // 2. «Juntarlas | Solo la de la cuenta», en el asistente de la cuenta. No vive en
  //    un `.panel`, y por eso la regla cuelga del grupo y no de la pantalla.
  await page.setViewportSize({ width: 980, height: 720 });
  await irAPuertas(page, "pu-otra", "sistema=windows");
  expect(await laLetraDeWindowsEstaPuesta(page), "la letra de Windows no está cargada").toBe(true);
  const asistente = page.locator(".grupo").filter({ has: page.getByRole("tab", { name: "Juntarlas", exact: true }) });
  const s = await esUnCarril(page, asistente.locator(".segmentado"), "«Juntarlas»");
  expect(s.botones).toHaveLength(2);
  // **Y su rótulo, en el mismo peso que los demás**: fuera de un panel se quedaba en
  // negrita, al lado de un carril en peso normal.
  const rotulo = asistente.locator("label").first();
  await expect(rotulo).toBeVisible();
  expect(await rotulo.evaluate((e) => getComputedStyle(e).fontWeight), "el rótulo del asistente va en negrita").toBe("400");
});

test("la tarjeta que pide algo es una barra entera: un solo icono, el mensaje en la tinta, con su relleno y en la columna de la página", async ({
  page,
}) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await conLaLetraDeWindows(page);
  // A la ventana se le contesta lo justo para que salgan las tres clases de tarjeta
  // a la vez: un navegador que pide permiso, un agente que pide una contraseña y la
  // válvula abierta, que es la que lleva una nota y no un aviso. Y la de los iconos.
  const cambia = (metodo: string, mas: Record<string, unknown>) =>
    page.route(`**/api/${metodo}`, async (ruta) => {
      const de = await ruta.fetch();
      await ruta.fulfill({ json: { ...((await de.json()) as object), ...mas } });
    });
  await cambia("EstadoDelNavegador", { encendido: true, escuchando: true, pide: "Google Chrome" });
  await cambia("EstadoDelAgente", {
    encendido: true,
    escuchando: true,
    siempre: false,
    valvula: { abierta: true, quedan: 240, usadas: 3, tope: 20, ultimos: ["Brevo"] },
    quiere: {
      quien: "Claude Code", que: "copiar-secreto", id: "1", titulo: "GitHub", cuando: new Date().toISOString(), boveda: "Personal", ref: "r1", porValvula: true,
    },
  });
  await cambia("VerPreferencias", { descargarIconos: true, iconosAvisados: false });
  await page.setViewportSize({ width: 980, height: 1000 });
  await page.goto(WINDOWS);
  expect(await laLetraDeWindowsEstaPuesta(page), "la letra de Windows no está cargada").toBe(true);
  await aCifrar(page);

  const fondo = await variable(page, "--fondo-aviso");
  const tinta = await variable(page, "--tinta");
  const esLaBarra = async (tarjeta: Locator, cual: string) => {
    const s = await tarjeta.evaluate((e) => {
      const c = getComputedStyle(e);
      const icono = getComputedStyle(e, "::before");
      const yo = e.getBoundingClientRect();
      const titulo = e.querySelector(":scope > label")!;
      const frase = e.querySelector(":scope > p.aviso");
      const nota = e.querySelector(":scope > p.nota");
      const botones = e.querySelector(":scope > .botones")!.getBoundingClientRect();
      return {
        fondo: c.backgroundColor,
        filete: c.borderLeftWidth,
        radio: c.borderRadius,
        icono: { que: icono.content, color: icono.color, izq: icono.left },
        titulo: { peso: getComputedStyle(titulo).fontWeight, color: getComputedStyle(titulo).color },
        frase: frase && { color: getComputedStyle(frase).color, suIcono: getComputedStyle(frase, "::before").display },
        nota: nota && getComputedStyle(nota).color,
        trasElTitulo: titulo.nextElementSibling!.getBoundingClientRect().top - titulo.getBoundingClientRect().bottom,
        aireArriba: titulo.getBoundingClientRect().top - yo.top,
        aireAbajo: yo.bottom - botones.bottom,
        izq: yo.left,
        arriba: yo.top,
        abajo: yo.bottom,
      };
    });
    expect(s.fondo, `${cual}: no lleva el fondo de aviso`).toBe(fondo);
    expect(s.filete, `${cual}: conserva el filete de la izquierda`).toBe("1px");
    expect(s.radio).toBe("4px");
    expect(s.icono.que, `${cual}: la barra no lleva su icono`).toContain("⚠");
    expect(s.icono.color).toBe(await variable(page, "--aviso"));
    expect(s.icono.izq, `${cual}: el icono no está a 16 del canto`).toBe("16px");
    expect(s.titulo.peso, `${cual}: el título no va en seminegra`).toBe("600");
    expect(s.titulo.color).toBe(tinta);
    // Del título a lo de debajo, los 4 de una `InfoBar`: **igual en la banda que en
    // Ajustes**, donde la regla de los rótulos le devolvía 8 de margen.
    expect(s.trasElTitulo, `${cual}: el título va más suelto de lo que toca`).toBeLessThanOrEqual(5);
    // **Un solo icono**: el de la frase diría lo mismo dos veces.
    if (s.frase) {
      expect(s.frase.color, `${cual}: la frase sigue escrita en ámbar`).toBe(tinta);
      expect(s.frase.suIcono, `${cual}: hay dos iconos, el de la barra y el de la frase`).toBe("none");
    }
    // **Con su relleno**, que es lo que no tenía: el título tocaba el borde de arriba
    // y los botones el de abajo.
    expect(s.aireArriba, `${cual}: el título toca el borde de arriba`).toBeGreaterThanOrEqual(12);
    expect(s.aireAbajo, `${cual}: los botones tocan el borde de abajo`).toBeGreaterThanOrEqual(12);
    return s;
  };

  const banda = page.locator(".espera");
  const tarjetas = banda.locator(".grupo.peligro");
  await expect(tarjetas).toHaveCount(3);
  const columna = page.locator(".contenido .panel.herramienta:visible");
  for (const anchoDeVentana of [980, 760]) {
    await conLaVentanaA(page, anchoDeVentana, 1000);
    const medidas = [];
    for (const [i, cual] of ["la del navegador", "la del agente", "la de la válvula"].entries()) {
      medidas.push(await esLaBarra(tarjetas.nth(i), `${cual}, a ${anchoDeVentana}`));
    }
    // La de la válvula lleva una nota y no una frase de aviso: en el color medido
    // sobre ese fondo, que es el del cuerpo.
    expect(medidas[2].nota, "la nota de la válvula no va en el color del cuerpo").toBe(await variable(page, "--cuerpo"));
    // **En la columna de la página**: empieza donde empieza lo de debajo.
    const izqDeLaColumna = (await caja(columna)).izq;
    for (const m of medidas) {
      expect(Math.abs(m.izq - izqDeLaColumna), `a ${anchoDeVentana}: la tarjeta no cae en la columna de la página`).toBeLessThanOrEqual(1);
    }
    // Y se separan por su caja: ninguna toca a la siguiente.
    for (let i = 1; i < medidas.length; i++) {
      expect(medidas[i].arriba - medidas[i - 1].abajo, `a ${anchoDeVentana}: dos tarjetas se tocan`).toBeGreaterThanOrEqual(8);
    }
  }

  // **La banda ya no es una banda**: una barra teñida dentro de una franja gris
  // serían dos contenedores para una cosa.
  const laBanda = await banda.evaluate((e) => {
    const c = getComputedStyle(e);
    return { fondo: c.backgroundColor, raya: c.borderBottomWidth };
  });
  expect(laBanda.fondo, "la banda conserva su fondo gris").toBe("rgba(0, 0, 0, 0)");
  expect(laBanda.raya, "la banda conserva su raya").toBe("0px");

  // Y la de los iconos, en Ajustes, es la misma barra.
  await conLaVentanaA(page, 980, 1000);
  await seccion(page, "Ajustes").click();
  const deLosIconos = page.locator(".contenido .panel.ajustes:visible > .grupo.peligro");
  await expect(deLosIconos).toBeVisible();
  const s = await esLaBarra(deLosIconos, "la de los iconos");
  expect(s.nota, "la nota de los iconos no va en el color del cuerpo").toBe(await variable(page, "--cuerpo"));
});

test("en Ajustes un aviso es una barra, y el que describe una tarjeta sigue siendo texto", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await conLaLetraDeWindows(page);
  await conDatosDeEjemplo(page);
  // Con biometría, para que salga la tarjeta de Touch ID con su frase en ámbar.
  await page.route("**/api/EstadoBoveda", async (ruta) => {
    const de = await ruta.fetch();
    await ruta.fulfill({ json: { ...(await de.json()), existe: true, abierta: true, llaves: 2 } });
  });
  await page.route("**/api/EstadoDelDesbloqueo", (ruta) =>
    ruta.fulfill({ json: { hay: true, nombre: "Touch ID", puesto: false, sugerir: false } }),
  );

  const panel = page.locator(".contenido .panel.ajustes:visible");
  const tinta = async () => variable(page, "--tinta");
  const esBarra = async (barra: Locator, cual: string, fondo: string, icono: string) => {
    await expect(barra, `${cual}: no está`).toBeVisible();
    const s = await barra.evaluate((e) => {
      const c = getComputedStyle(e);
      const g = getComputedStyle(e, "::before");
      return { fondo: c.backgroundColor, color: c.color, radio: c.borderRadius, borde: c.borderTopWidth, glifo: g.color, glifoIzq: g.left };
    });
    expect(s.fondo, `${cual} sigue siendo una línea de texto`).toBe(await variable(page, fondo));
    expect(s.color, `${cual} escribe el mensaje en el color del estado`).toBe(await tinta());
    expect(s.glifo, `el icono de ${cual} no lleva el color de su estado`).toBe(await variable(page, icono));
    expect(s.glifoIzq, `el icono de ${cual} no está a 16 del canto`).toBe("16px");
    expect(s.radio).toBe("4px");
    expect(s.borde).toBe("1px");
    expect(await alto(barra), `${cual} mide menos que una InfoBar`).toBeGreaterThanOrEqual(48);
    // **Y no se monta sobre lo de al lado**, que es lo que le pasa a una caja puesta
    // donde antes había una línea: se mide contra el hermano de arriba y el de abajo.
    const huecos = await barra.evaluate((e) => {
      const yo = e.getBoundingClientRect();
      const antes = e.previousElementSibling?.getBoundingClientRect();
      const despues = e.nextElementSibling?.getBoundingClientRect();
      return {
        arriba: antes && antes.height ? yo.top - antes.bottom : 99,
        abajo: despues && despues.height ? despues.top - yo.bottom : 99,
      };
    });
    expect(huecos.arriba, `${cual} va pegada a lo de encima`).toBeGreaterThanOrEqual(8);
    expect(huecos.abajo, `${cual} va pegada a lo de debajo`).toBeGreaterThanOrEqual(8);
  };

  // Agentes: el aviso suelto entre tarjetas.
  await irAAjustes(page, "Agentes", "sistema=windows");
  expect(await laLetraDeWindowsEstaPuesta(page), "la letra de Windows no está cargada").toBe(true);
  const deAgentes = panel.locator("p.aviso").filter({ hasText: "acaba en la conversación de su modelo" });
  await esBarra(deAgentes, "el aviso de los agentes", "--fondo-aviso", "--aviso");

  // **Y «Conectar un programa»**, que lleva las dos cosas dentro: el programa se
  // elige en un carril —vive en un grupo, como los otros cuatro— y su receta avisa
  // con una barra, aunque cuelgue tres niveles por debajo del bloque.
  await panel.locator("button", { hasText: "Cómo se hace" }).click();
  const programas = await esUnCarril(page, panel.locator(".conectar > .segmentado"), "«Conectar un programa»");
  expect(programas.botones).toHaveLength(4);
  await esBarra(
    panel.locator(".conectar p.aviso").filter({ hasText: "vuelve a guardarlo y a abrirlo" }),
    "el aviso del paquete",
    "--fondo-aviso",
    "--aviso",
  );

  // Con dos de usar y tirar al lado, que son los estados que Ajustes sólo enseña
  // después de hacer algo: lo que contesta «Buscar ahora» y un error.
  await deAgentes.evaluate((e) => {
    for (const [clase, texto] of [
      ["exito", "Tienes la última versión"],
      ["error", "No he podido preguntar"],
    ]) {
      const p = document.createElement("p");
      p.className = clase;
      p.dataset.deMentira = clase;
      p.textContent = texto;
      e.after(p);
    }
  });
  await esBarra(panel.locator('p[data-de-mentira="exito"]'), "el éxito", "--fondo-exito", "--exito");
  await esBarra(panel.locator('p[data-de-mentira="error"]'), "el error", "--fondo-error", "--error");

  // Cuenta: los dos que no son hijos directos de ningún bloque —el de debajo del
  // campo del servidor y el de su huella, que sólo sale con un correo puesto y sin
  // comparar—. Son los que, hechos caja, se montaban sobre la línea de encima.
  await page.route("**/api/VerPreferencias", async (ruta) => {
    const de = await ruta.fetch();
    await ruta.fulfill({
      json: { ...(await de.json()), correoDelServidor: "servidor@ejemplo.com", huellaDelServidor: "" },
    });
  });
  await irAAjustes(page, "Cuenta", "sistema=windows");
  await esBarra(
    panel.locator("p.aviso").filter({ hasText: "quien entre en él abre las bóvedas" }),
    "lo que cuesta el servidor",
    "--fondo-aviso",
    "--aviso",
  );
  await esBarra(
    panel.locator("p.aviso").filter({ hasText: "Falta comparar su huella" }),
    "el de la huella del servidor",
    "--fondo-aviso",
    "--aviso",
  );

  // Bóveda: **el de Touch ID no**. Es la descripción de su tarjeta dicha en ámbar, y
  // una barra ahí sería una caja dentro de otra.
  await irAAjustes(page, "Bóveda", "sistema=windows");
  const deLaTarjeta = panel.locator(".ajuste > .aviso").filter({ hasText: "Protege de quien se siente delante" });
  await expect(deLaTarjeta).toBeVisible();
  const s = await deLaTarjeta.evaluate((e) => {
    const c = getComputedStyle(e);
    return { fondo: c.backgroundColor, color: c.color, borde: c.borderTopWidth };
  });
  expect(s.fondo, "la descripción de una tarjeta se ha convertido en barra").toBe("rgba(0, 0, 0, 0)");
  expect(s.color).toBe(await variable(page, "--aviso"));
  expect(s.borde).toBe("0px");
});

test("la clave mide 320 con su medidor, y el campo grande se queda entero", async ({ page }) => {
  await enWindows(page);
  await aCifrar(page);
  await page.locator("#clave-cifrar").fill("una-clave-de-pruebas-bien-larga-0123456789");

  const panel = page.locator(".contenido .panel.herramienta:visible");
  const clave = await caja(panel.locator(".campo-con-ojo"));
  const medidor = await caja(panel.locator(".medidor"));
  const grande = await caja(page.getByLabel("Qué quieres cifrar"));

  expect(clave.ancho, "la clave no mide el ancho de un campo de Ajustes").toBe(320);
  // El medidor es de la clave: empieza y acaba donde ella.
  expect(medidor.ancho, "el medidor no mide lo que su campo").toBe(clave.ancho);
  expect(medidor.izq).toBe(clave.izq);
  // Y el campo grande no se ha encogido con ella.
  expect(grande.ancho, "el campo grande se ha quedado en el ancho de la clave").toBeGreaterThan(clave.ancho * 1.5);
});

/**
 * Los cinco aspectos, por su nombre. **Una prueba que afirma algo sobre cómo se ve
 * nombra el sistema**: sin nombrarlo mide el de esta máquina, que es GNOME.
 */
const LOS_CINCO = [
  ["la base", "/?sistema=base"],
  ["macOS", "/?sistema=darwin"],
  ["GNOME", "/?sistema=linux&escritorio=gnome"],
  ["KDE", "/?sistema=linux&escritorio=kde"],
  ["Windows", WINDOWS],
] as const;

test("los ficheros: la zona lleva su dibujo centrado y cada fila un aspa, y cada pieza dobla a una sola", async ({
  page,
}) => {
  await enWindows(page);
  await aCifrar(page);

  const panel = page.locator(".contenido .panel.herramienta:visible");
  await panel.locator(".grupo .segmentado").getByRole("tab", { name: "Ficheros" }).click();
  const zona = panel.locator(".soltar");
  await expect(zona).toBeVisible();

  // El dibujo, y no el carácter que cada letra pinta a su manera.
  const dibujo = zona.locator("> .dibujo svg");
  await expect(dibujo).toBeVisible();
  await expect(zona.locator("> .icono")).toBeHidden();
  const elDibujo = await caja(dibujo);
  const laZona = await caja(zona);
  expect([elDibujo.ancho, elDibujo.alto], "un `<svg>` sin medidas se estira hasta llenar la fila").toEqual([28, 28]);
  // **Centrado en su zona**: es lo que el cliente corrigió en macOS, con el carácter.
  expect(
    Math.abs((elDibujo.izq + elDibujo.der) / 2 - (laZona.izq + laZona.der) / 2),
    "el dibujo no está centrado en la zona de soltar",
  ).toBeLessThanOrEqual(1);
  // Es el de Fluent: de relleno y con su caja, no el trazado de la casa.
  expect(await dibujo.getAttribute("fill")).toBe("currentColor");

  // **El diálogo de desarrollo devuelve lo que haya en su carpeta**, y no un número
  // fijo: nace con dos ficheros y las pruebas que cifran le van dejando sus `.esf`.
  // Esto decía «dos» y pasaba suelta; en la tanda entera se encontraba seis.
  await zona.click();
  const filas = panel.locator(".lista-ficheros li");
  await expect(filas.nth(1), "el diálogo de desarrollo no ha devuelto al menos dos ficheros").toBeVisible();
  const cuantas = await filas.count();
  for (const fila of await filas.all()) {
    expect(await alto(fila), "la fila no mide lo que una de lista (`ListViewItemMinHeight`)").toBeGreaterThanOrEqual(40);
    await expect(fila.locator(".quitar-verbo")).toBeHidden();
    const aspa = fila.locator(".quitar-aspa");
    await expect(aspa).toBeVisible();
    expect([await ancho(aspa), await alto(aspa)]).toEqual([32, 32]);
    // A la derecha de su nombre, y dentro de su fila.
    expect(dentroDe(await caja(aspa), await caja(fila)), "el aspa se sale de su fila").toBe(true);
    expect((await caja(aspa)).izq).toBeGreaterThanOrEqual((await caja(fila.locator(".nombre"))).der);
  }

  // **Un dibujo solo no dice qué hace**: el nombre es el verbo, y dice de qué fichero.
  const primero = (await filas.first().locator(".nombre").textContent())!.trim();
  await page.getByRole("button", { name: `Quitar ${primero}`, exact: true }).click();
  await expect(filas, "el aspa no quita su fichero").toHaveCount(cuantas - 1);
  await expect(filas.first().locator(".nombre")).not.toHaveText(primero);

  // **Y en cada aspecto se ve una de cada pareja: nunca las dos ni ninguna.** Las
  // piezas están en el marcado de los cuatro; quien enseñe una esconde a la otra.
  for (const [nombre, url] of LOS_CINCO) {
    await page.goto(url);
    await aCifrar(page);
    const aqui = page.locator(".contenido .panel.herramienta:visible");
    await aqui.locator(".grupo .segmentado").getByRole("tab", { name: "Ficheros" }).click();
    await expect(aqui.locator(".soltar")).toBeVisible();
    const seVen = async (s: string) => aqui.locator(s).first().isVisible();
    expect(
      [await seVen(".soltar > .icono"), await seVen(".soltar > .dibujo")].filter(Boolean).length,
      `en ${nombre}, la zona de soltar no enseña exactamente un icono`,
    ).toBe(1);
    await aqui.locator(".soltar").click();
    await expect(aqui.locator(".lista-ficheros li").first()).toBeVisible();
    expect(
      [await seVen(".lista-ficheros .quitar-verbo"), await seVen(".lista-ficheros .quitar-aspa")].filter(Boolean).length,
      `en ${nombre}, una fila no enseña exactamente una forma de quitarla`,
    ).toBe(1);
  }
});

test("copiar va dentro del resultado, es el único «Copiar» y deja un solo botón de oro", async ({ page, context }) => {
  await context.grantPermissions(["clipboard-read", "clipboard-write"]);
  await enWindows(page);
  await conUnResultado(page);

  const panel = page.locator(".contenido .panel.herramienta:visible");
  const resultado = panel.locator(".bloque-resultado > .resultado");
  const copiar = panel.locator(".bloque-resultado > .copiar-dentro");
  await expect(copiar).toBeVisible();
  await expect(panel.locator(".copiar-fuera"), "siguen los dos «Copiar» a la vez").toBeHidden();
  await expect(panel.getByRole("button", { name: "Copiar", exact: true })).toHaveCount(1);

  // **Dentro de lo que copia, arriba a la derecha**, y sin pisar el texto: el
  // relleno del campo le deja su sitio entero.
  //
  // **Las dos cajas se miden en la misma vuelta.** Al salir el resultado la vista se
  // desplaza hasta él, y medidas en dos llamadas cada una cae en un punto distinto
  // del desplazamiento: decía «no está dentro» de un botón que lo estaba.
  const [elCampo, elBoton] = await panel.locator(".bloque-resultado").evaluate((b) =>
    [".resultado", ".copiar-dentro"].map((s) => {
      const r = b.querySelector(`:scope > ${s}`)!.getBoundingClientRect();
      return { izq: r.left, der: r.right, arriba: r.top, abajo: r.bottom, ancho: r.width, alto: r.height };
    }),
  );
  expect(dentroDe(elBoton, elCampo), "«Copiar» no está dentro del resultado").toBe(true);
  expect(elBoton.izq, "«Copiar» no va a la derecha").toBeGreaterThan((elCampo.izq + elCampo.der) / 2);
  expect(elBoton.arriba - elCampo.arriba, "«Copiar» no va arriba").toBeLessThanOrEqual(8);
  const relleno = await resultado.evaluate((e) => parseFloat(getComputedStyle(e).paddingRight));
  expect(relleno, "el texto del resultado pasa por debajo del botón").toBeGreaterThanOrEqual(elCampo.der - elBoton.izq);

  // Lo que sale es un campo: su fondo, no la caja gris.
  expect(await resultado.evaluate((e) => getComputedStyle(e).backgroundColor)).toBe(await variable(page, "--campo"));

  // **Un solo botón de oro a la vista**: el de la acción.
  await expect(panel.locator("button.principal:visible")).toHaveCount(1);

  // Y copia de verdad, **y lo dice él, en el sitio**: la marca de «hecho» y su nombre.
  // Sin otra barra verde: al cifrar ya hay una que dice que se copió solo, y una
  // segunda que aparece y se va empuja lo de abajo dos veces.
  const barras = panel.locator(".bloque-resultado > p:visible");
  const antes = await barras.count();
  expect(antes, "con el portapapeles funcionando, cifrar dice que ha copiado").toBeGreaterThanOrEqual(1);
  await copiar.click();
  await expect(panel.getByRole("button", { name: "Copiado", exact: true }), "el botón no dice que ha copiado").toBeVisible();
  expect(await copiar.evaluate((e) => getComputedStyle(e).color), "la marca de «hecho» no va en verde").toBe(
    await variable(page, "--exito"),
  );
  expect(await barras.count(), "copiar añade otra barra a las que ya había").toBe(antes);
  expect(await page.evaluate(() => navigator.clipboard.readText())).toBe(((await resultado.textContent()) ?? "").trim());
  // Y vuelve a ser «Copiar» al rato.
  await expect(panel.getByRole("button", { name: "Copiar", exact: true })).toBeVisible({ timeout: 6000 });

  // En los otros cuatro, el botón de siempre y sólo él.
  for (const [nombre, url] of LOS_CINCO) {
    await page.goto(url);
    await conUnResultado(page);
    const aqui = page.locator(".contenido .panel.herramienta:visible");
    const elSuyo = aqui.getByRole("button", { name: "Copiar", exact: true });
    await expect(elSuyo, `en ${nombre} no hay exactamente un «Copiar»`).toHaveCount(1);
    // **Y donde el botón no contesta él, sigue contestando la frase**: esconderla es
    // cosa de quien enseña el de dentro, no de todos.
    if (url !== WINDOWS) {
      await elSuyo.click();
      await expect(
        aqui.locator(".bloque-resultado p.de-copiar"),
        `en ${nombre}, copiar no dice que ha copiado`,
      ).toBeVisible();
    }
  }
});

// ════════════════════════════════════════════════════════════════════════════
// Tanda D · Ajustes (2026-12-22, ADR 0090)
//
// Ajustes contra la página de Configuración de Windows 11. Lo que eligió el cliente
// sobre la galería de la ronda 5: las siete. Como en las tandas anteriores, cada prueba
// **nombra la relación que vigila** —una tarjeta contra otra, un texto contra el de al
// lado— y los números que cita son los de `SettingsCard`, cosechados en
// `internal/tema/testdata/winui/ajustes.tsv`.
// ════════════════════════════════════════════════════════════════════════════

/**
 * Una pestaña de Ajustes de Windows, con datos de ejemplo y la bóveda abierta.
 *
 * **Con datos**, porque media tanda son listas: sin equipos, sin navegadores permitidos
 * y sin apuntes en el registro, lo que se mediría es una pestaña vacía —y una prueba que
 * recorre «todas las filas» de una lista que no hay pasa sin mirar nada—.
 */
async function enAjustes(page: Page, pestana: string) {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await conLaLetraDeWindows(page);
  await conDatosDeEjemplo(page);
  await page.route("**/api/EstadoBoveda", async (ruta) => {
    const de = await ruta.fetch();
    await ruta.fulfill({ json: { ...(await de.json()), existe: true, abierta: true, llaves: 2 } });
  });
  await page.setViewportSize({ width: 980, height: 900 });
  await irAAjustes(page, pestana, "sistema=windows");
  expect(await laLetraDeWindowsEstaPuesta(page), "la letra de Windows no está cargada").toBe(true);
  return page.locator(".contenido .panel.ajustes:visible");
}

test("una tarjeta de ajuste mide lo mismo con descripción que sin ella: relleno de 16 y las dos líneas pegadas", async ({
  page,
}) => {
  const panel = await enAjustes(page, "General");
  const sola = panel.locator(".ajuste", { has: page.locator("#aspecto") });
  const conNota = panel.locator(".ajuste", { has: page.locator("#buscar-actualizaciones") });
  await expect(sola).toHaveClass(/sola/);
  await expect(conNota.locator(".nota")).toBeVisible();

  // **La relación y no el número**: lo que se veía era la pestaña bailando, con la
  // tarjeta de una línea a 68 y la de dos a 76.
  expect((await caja(conNota)).alto, "la tarjeta con descripción es más alta que la que no la lleva").toBe(
    (await caja(sola)).alto,
  );
  expect((await caja(sola)).alto, "la tarjeta no mide el mínimo de una SettingsCard").toBe(68);

  // **Del canto al texto, 16 por los tres lados que no llevan dibujo**
  // (`SettingsCardPadding`). Se mide la distancia y no la propiedad: arriba y abajo el
  // relleno es 15 porque el borde cuenta, y lo que se ve son 16.
  const fuera = await caja(conNota);
  const rotulo = await caja(conNota.locator("label"));
  const nota = conNota.locator(".nota");
  expect(rotulo.arriba - fuera.arriba, "el nombre no está a 16 del canto de arriba").toBe(16);
  expect(fuera.abajo - (await caja(nota)).abajo, "la descripción no está a 16 del canto de abajo").toBe(16);
  const control = await caja(conNota.locator(".interruptor"));
  expect(fuera.der - control.der, "el control no está a 16 del canto").toBeLessThanOrEqual(17);
  expect(fuera.der - control.der).toBeGreaterThanOrEqual(16);

  expect((await caja(nota)).arriba - rotulo.abajo, "entre el nombre y su descripción hay hueco").toBeLessThanOrEqual(1);
  const letra = await nota.evaluate((e) => {
    const s = getComputedStyle(e);
    return `${s.fontSize}/${s.lineHeight}`;
  });
  expect(letra, "la descripción no va en Caption").toBe("12px/16px");

  // **La cabecera de una sección: 30 por encima y 6 por debajo.** Se mide contra la
  // tarjeta de arriba y la de abajo, que es lo que se ve.
  const cabecera = panel.locator("#acerca-de h3");
  const titulo = await caja(cabecera);
  expect(titulo.arriba - (await caja(conNota)).abajo, "la cabecera de sección va pegada a lo de encima").toBe(30);
  const primera = await caja(panel.locator("#acerca-de .ajuste").first());
  expect(primera.arriba - titulo.abajo, "la cabecera de sección va lejos de su lista").toBe(6);
});

test("la tarjeta del interruptor de una sección es una tarjeta más, y lo que la explica va debajo en letra pequeña", async ({
  page,
}) => {
  const panel = await enAjustes(page, "Navegador");
  const cabecera = panel.locator(".bloque-cabecera", { has: page.locator(".interruptor") });
  const otra = panel.locator(".ajuste", { has: page.locator("#llaves-en-el-navegador") });

  // Misma anatomía que la tarjeta de un ajuste: se compara con una de debajo.
  const letraDe = (l: Locator) =>
    l.evaluate((e) => {
      const s = getComputedStyle(e);
      return `${s.fontSize}/${s.lineHeight}/${s.fontWeight}`;
    });
  expect(await letraDe(cabecera.locator("h3")), "el nombre de la sección no va como el de un ajuste").toBe(
    await letraDe(otra.locator("label")),
  );
  expect(await letraDe(cabecera.locator(".nota")), "su descripción no va como la de un ajuste").toBe(
    await letraDe(otra.locator(".nota")),
  );
  expect((await caja(cabecera)).alto, "no mide lo que una tarjeta").toBe((await caja(otra)).alto);

  // El dibujo y el texto caen en la misma vertical que los de las demás tarjetas.
  const suIcono = await caja(cabecera.locator("svg.icono"));
  const elOtro = await caja(otra.locator(".icono-de-ajuste"));
  expect(suIcono.izq, "el dibujo de la sección no cae en el carril de los demás").toBe(elOtro.izq);
  expect((await caja(cabecera.locator("h3"))).izq, "el nombre de la sección no empieza donde los demás").toBe(
    (await caja(otra.locator("label"))).izq,
  );

  // **Lo que va suelto es texto secundario**: Caption, apagado, pegado a la tarjeta que
  // explica — y entero, que es una frase que la ADR 0027 obliga a decir aquí.
  const frase = panel.locator(".bloque > p.nota").first();
  await expect(frase).toContainText("Nunca la maestra");
  const f = await frase.evaluate((e) => {
    const s = getComputedStyle(e);
    const fuerte = e.querySelector("strong");
    return { letra: `${s.fontSize}/${s.lineHeight}`, color: s.color, fuerte: fuerte ? getComputedStyle(fuerte).color : "" };
  });
  expect(f.letra, "la explicación suelta sigue al tamaño del cuerpo").toBe("12px/16px");
  expect(f.color, "la explicación suelta no va apagada").toBe(await variable(page, "--apagado"));
  expect(f.fuerte, "lo que la frase destaca no sube de tinta").toBe(await variable(page, "--cuerpo"));
  expect((await caja(frase)).arriba - (await caja(cabecera)).abajo, "la explicación va lejos de su tarjeta").toBeLessThanOrEqual(8);
});

test("una lista es una tarjeta con filas: los equipos, el registro y las dos de Navegador", async ({ page }) => {
  // --- Los equipos de la cuenta: tres tarjetas de ajuste que se leen como una.
  let panel = await enAjustes(page, "Cuenta");
  const equipos = panel.locator(".ajuste.elemento");
  await expect(equipos, "sin equipos no hay lista que medir").toHaveCount(3);
  const filas = [await caja(equipos.nth(0)), await caja(equipos.nth(1)), await caja(equipos.nth(2))];
  for (const i of [1, 2]) {
    // Comparten el borde: la de abajo empieza un píxel antes de que acabe la de arriba.
    expect(filas[i].arriba - filas[i - 1].abajo, `entre la fila ${i} y la ${i + 1} hay hueco: son tarjetas sueltas`).toBe(-1);
  }
  for (const [i, f] of filas.entries()) {
    expect(f.alto, `la fila ${i + 1} no mide lo que un renglón de expansor`).toBe(52);
  }
  const radios = (l: Locator) =>
    l.evaluate((e) => {
      const s = getComputedStyle(e);
      return `${s.borderTopLeftRadius} ${s.borderBottomLeftRadius}`;
    });
  expect(await radios(equipos.nth(0)), "la primera no redondea sólo por arriba").toBe("4px 0px");
  expect(await radios(equipos.nth(1)), "la de en medio redondea").toBe("0px 0px");
  expect(await radios(equipos.nth(2)), "la última no redondea sólo por abajo").toBe("0px 4px");
  // Y la nota de debajo, pegada: es de la lista.
  const nota = panel.locator(".bloque > p.nota", { hasText: "Al olvidar uno" });
  expect((await caja(nota)).arriba - filas[2].abajo, "la nota de la lista va lejos de ella").toBeLessThanOrEqual(8);

  // --- Las de Navegador, que eran otra cosa: fondo de página y la acción como texto.
  panel = await enAjustes(page, "Navegador");
  const listas = panel.locator("ul.lista-papelera");
  await expect(listas).toHaveCount(2);
  const tarjeta = await variable(page, "--tarjeta");
  const filete = await variable(page, "--filete");
  for (const i of [0, 1]) {
    const lista = listas.nth(i);
    expect(await lista.evaluate((e) => getComputedStyle(e).backgroundColor), "la lista no va sobre tarjeta").toBe(tarjeta);
    const fila = lista.locator("li").first();
    expect((await caja(fila)).alto, "la fila no mide lo que un renglón de expansor").toBeGreaterThanOrEqual(52);
    expect(await fila.locator(".nombre").evaluate((e) => getComputedStyle(e).fontWeight), "el nombre sigue en negrita").toBe("400");
    // **Un botón de verdad**, como «Olvidar» en la de equipos: con su borde.
    const boton = fila.locator(".acciones button");
    expect(await boton.evaluate((e) => getComputedStyle(e).borderTopColor), "la acción de la fila es texto pelado").toBe(filete);
    // Y su rótulo hace de cabecera de sección.
    const rotulo = lista.locator("xpath=preceding-sibling::label");
    expect(await rotulo.evaluate((e) => getComputedStyle(e).fontWeight), "el rótulo de la lista no es una cabecera").toBe("600");
    expect((await caja(lista)).arriba - (await caja(rotulo)).abajo, "la cabecera va lejos de su lista").toBe(6);
  }

  // --- Y el registro.
  panel = await enAjustes(page, "Agentes");
  const apuntes = panel.locator(".registro .ajuste.elemento");
  await expect(apuntes).toHaveCount(5);
  const a = [await caja(apuntes.nth(0)), await caja(apuntes.nth(1))];
  expect(a[1].arriba - a[0].abajo, "los apuntes del registro son tarjetas sueltas").toBe(-1);
  expect(a[0].alto, "un apunte con quién y cuándo no cabe en su fila").toBe(52);
});

test("«Tu servidor» va en su tarjeta: la cabecera, una línea y lo que se rellena, alineado con su texto", async ({
  page,
}) => {
  const panel = await enAjustes(page, "Cuenta");
  const bloque = panel.locator(".bloque.de-una-pieza");
  await expect(bloque.locator("h3")).toHaveText("Tu servidor");

  const s = await bloque.evaluate((e) => {
    const c = getComputedStyle(e);
    const cab = getComputedStyle(e.querySelector(".bloque-cabecera")!);
    return { fondo: c.backgroundColor, borde: c.borderTopWidth, radio: c.borderRadius, raya: cab.borderBottomWidth };
  });
  expect(s.fondo, "el bloque sigue suelto sobre el fondo").toBe(await variable(page, "--tarjeta"));
  expect(s.borde).toBe("1px");
  expect(s.radio).toBe("4px");
  expect(s.raya, "entre la cabecera y lo de dentro no hay línea").toBe("1px");

  // Lo de dentro empieza donde el texto de la cabecera, y no toca el canto de la tarjeta.
  const titulo = await caja(bloque.locator("h3"));
  const campo = await caja(bloque.locator("#correo-del-servidor"));
  const fuera = await caja(bloque);
  expect(campo.izq, "el campo no se alinea con el texto de la cabecera").toBe(titulo.izq);
  expect(fuera.der - campo.der, "el campo toca el canto de la tarjeta").toBeGreaterThanOrEqual(16);
  const aviso = await caja(bloque.locator("p.aviso"));
  expect(fuera.abajo - aviso.abajo, "el aviso toca el canto de abajo").toBeGreaterThanOrEqual(16);
});

test("cada ajuste lleva su dibujo de Fluent de 20, uno distinto por pestaña, y el texto de todos empieza en la misma vertical", async ({
  page,
}) => {
  const deVeinte = new Set(Object.values(ICONOS_FLUENT).map((i) => (i["20"] ?? []).join("|")).filter(Boolean));
  let vistas = 0;
  for (const pestana of ["General", "Cuenta", "Bóveda", "Navegador", "Agentes"]) {
    const panel = await enAjustes(page, pestana);
    // Las de una lista no llevan: son renglones, no ajustes.
    const tarjetas = panel.locator(".ajuste:not(.elemento)");
    const cuantas = await tarjetas.count();
    expect(cuantas, `${pestana}: no hay ninguna tarjeta que mirar`).toBeGreaterThan(0);
    const dibujos: string[] = [];
    const textos: number[] = [];
    for (let i = 0; i < cuantas; i++) {
      const t = tarjetas.nth(i);
      const nombre = (await t.locator("label").first().innerText()).trim();
      const icono = t.locator(".icono-de-ajuste svg");
      await expect(icono, `${pestana} · «${nombre}» no lleva dibujo`).toBeVisible();
      const d = await icono.evaluate((e) => ({
        caja: e.getAttribute("viewBox"),
        trazos: [...e.querySelectorAll("path")].map((p) => p.getAttribute("d")).join("|"),
        ancho: e.getBoundingClientRect().width,
        alto: e.getBoundingClientRect().height,
      }));
      expect(d.caja, `${pestana} · «${nombre}»: no es el dibujo de 20`).toBe("0 0 20 20");
      expect(deVeinte.has(d.trazos), `${pestana} · «${nombre}»: el dibujo no es de Fluent`).toBe(true);
      expect([d.ancho, d.alto], `${pestana} · «${nombre}»: el dibujo no mide 20`).toEqual([20, 20]);
      // A 20 del texto, que es `SettingsCardHeaderIconMargin`.
      const hasta = (await caja(t.locator("label").first())).izq - (await caja(icono)).der;
      expect(hasta, `${pestana} · «${nombre}»: el dibujo no está a 20 del texto`).toBe(20);
      dibujos.push(d.trazos);
      textos.push((await caja(t.locator("label").first())).izq);
      vistas++;
    }
    expect(new Set(dibujos).size, `${pestana}: dos ajustes llevan el mismo dibujo`).toBe(dibujos.length);
    expect(new Set(textos).size, `${pestana}: el texto de las tarjetas no empieza en la misma vertical`).toBe(1);
  }
  // Para que el día que el selector deje de casar esto no pase sin haber mirado nada.
  expect(vistas, "se han mirado menos tarjetas de las que hay en Ajustes").toBeGreaterThanOrEqual(18);
});

test("«Acerca de» es la ficha de la aplicación: su icono, de quién es, la versión, y debajo actualizaciones y licencias", async ({
  page,
}) => {
  const panel = await enAjustes(page, "General");
  const acerca = panel.locator("#acerca-de");
  const filas = acerca.locator(".ajuste.elemento");
  await expect(filas).toHaveCount(3);
  await expect(filas.nth(0)).toContainText("Esfinge");
  await expect(filas.nth(0)).toContainText("De Webcafeína");
  await expect(filas.nth(0).locator(".version-de-acerca")).toHaveText(/^Versión \d+\.\d+\.\d+$/);
  await expect(filas.nth(1).getByRole("button", { name: "Buscar ahora" })).toBeVisible();
  await expect(filas.nth(2)).toContainText("Canonical (CC BY-SA 4.0)");

  // El icono de la aplicación: cargado de verdad, a 28 y en el carril de los dibujos.
  const icono = filas.nth(0).locator(".icono-de-ajuste img");
  await expect(icono).toBeVisible();
  const i = await icono.evaluate((e: HTMLImageElement) => ({
    cargado: e.complete && e.naturalWidth > 0,
    ancho: e.getBoundingClientRect().width,
    centro: e.getBoundingClientRect().left + e.getBoundingClientRect().width / 2,
  }));
  expect(i.cargado, "el icono de la aplicación no ha cargado").toBe(true);
  expect(i.ancho).toBe(28);
  const dibujo = await caja(panel.locator(".ajuste", { has: page.locator("#aspecto") }).locator(".icono-de-ajuste"));
  expect(i.centro, "el icono de la aplicación no cae en el carril de los dibujos").toBe(dibujo.izq + dibujo.ancho / 2);

  // Es una sola ficha: las tres comparten borde y su texto empieza en la misma vertical.
  const c = [await caja(filas.nth(0)), await caja(filas.nth(1)), await caja(filas.nth(2))];
  expect(c[1].arriba - c[0].abajo, "la versión y las actualizaciones son tarjetas sueltas").toBe(-1);
  expect(c[2].arriba - c[1].abajo, "las licencias van en tarjeta aparte").toBe(-1);
  const x = [];
  for (const n of [0, 1, 2]) x.push((await caja(filas.nth(n).locator("label"))).izq);
  expect(new Set(x).size, `el texto de la ficha no empieza en la misma vertical: ${x.join(", ")}`).toBe(1);
  // La versión, a la derecha y centrada en su fila.
  const version = await caja(filas.nth(0).locator(".version-de-acerca"));
  expect(Math.abs(version.arriba + version.alto / 2 - (c[0].arriba + c[0].alto / 2)), "la versión no va centrada en su fila").toBeLessThanOrEqual(1);
  expect(c[0].der - version.der, "la versión no va a la derecha").toBeLessThanOrEqual(18);
});

test("el dibujo de un ajuste está en el marcado de todos y sólo lo enseña Windows", async ({ page }) => {
  // Es marcado nuevo en `TarjetaAjuste` (ADR 0090) y la regla de la casa es que sea el
  // mismo en los cuatro. **Se afirma que está y que no se ve**, que un `toBeHidden` a
  // secas pasa también cuando el elemento no existe. Y con él el icono de la aplicación,
  // que la ADR 0082 sacó de Ajustes y sólo vuelve en Windows.
  for (const aspecto of ["sistema=darwin", "sistema=linux&escritorio=gnome", "sistema=linux&escritorio=kde", "sistema=base"]) {
    await page.goto("/?" + aspecto);
    await seccion(page, "Ajustes").click();
    const panel = page.locator(".contenido .panel.ajustes:visible");
    await expect(panel.locator("#aspecto")).toBeVisible();
    const dibujos = panel.locator(".icono-de-ajuste");
    expect(await dibujos.count(), `${aspecto}: los dibujos no están en el marcado`).toBeGreaterThanOrEqual(3);
    for (let i = 0; i < (await dibujos.count()); i++) {
      await expect(dibujos.nth(i), `${aspecto}: se ve el dibujo de un ajuste`).toBeHidden();
    }
    await expect(panel.locator("#acerca-de .icono-de-ajuste img"), `${aspecto}: el icono no está`).toHaveCount(1);
    await expect(panel.locator("#acerca-de")).toContainText("De Webcafeína");
  }
});
