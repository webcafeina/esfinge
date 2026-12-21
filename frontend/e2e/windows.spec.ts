import { expect, test, type Locator, type Page } from "@playwright/test";
import { ICONOS_FLUENT } from "../src/iconos-fluent";
import { abrirLaBoveda, conUnaEntrada, pasarLaBienvenida } from "./ayuda-capturas";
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
  const grupo = page.locator(".contenido .grupo:visible").first();
  expect(await grupo.evaluate((g) => getComputedStyle(g).borderRadius)).toBe("4px");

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
