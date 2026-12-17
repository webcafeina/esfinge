import { expect, test, type Locator, type Page } from "@playwright/test";
import { abrirLaBoveda, pasarLaBienvenida } from "./ayuda-capturas";

/**
 * El aspecto de macOS 27 Golden Gate (ADR 0068), medido.
 *
 * # Qué comprueba esto y qué no
 *
 * **Mide**: tamaños, radios y colores calculados. Eso es lo que se puede
 * contestar sin un Mac delante, y es lo que impide que la hoja se desalinee sin
 * que nadie se entere.
 *
 * **No dice si está bonito**, y en macOS hay más de lo normal que no puede decir:
 * el material de la ventana no existe fuera de un Mac, y si el pomo del
 * interruptor sale píldora o elipse tampoco se juzga en Chromium. Eso se mira en
 * las capturas (`make capturas-macos`) y, al final, en su máquina.
 *
 * # Y por qué el sistema se llama «darwin»
 *
 * Porque es `runtime.GOOS`. Escribir «macos» aquí no da ningún error: es un
 * selector de atributo válido que no casa con nada, así que **la hoja entera deja
 * de aplicarse y las capturas salen del sistema real**, que es lo que pasó el
 * 2026-11-20 y pasó por macOS hasta que alguien midió. Lo vigila
 * `TestLosSistemasDeLasHojasExisten`, en `internal/tema`.
 */
const MACOS = "/?sistema=darwin";

// Sin esto, el servidor de desarrollo recién arrancado enseña la bienvenida de la
// cuenta y aquí no hay barra lateral que medir.
test.beforeEach(async ({ request }) => {
  const r = await request.post("/api/ElegirModoLocal", { data: [] });
  expect(r.ok(), await r.text()).toBe(true);
});

/** La sección, acotada a la barra lateral: «Cifrar» nombra dos cosas. */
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


const alto = (l: Locator) => l.evaluate((e) => e.getBoundingClientRect().height);
const ancho = (l: Locator) => l.evaluate((e) => e.getBoundingClientRect().width);

async function enMacos(page: Page) {
  // Sin animaciones: medir a mitad de una transición da números que no son de
  // nadie.
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto(MACOS);
  await expect(page.locator("html")).toHaveAttribute("data-sistema", "darwin");
  await expect(page.locator(".lateral")).toBeVisible();
}

test("la escala de macOS 27: cuerpo de 13 con interlineado de 16", async ({ page }) => {
  await enMacos(page);

  const letra = await page.evaluate(() => {
    const s = getComputedStyle(document.body);
    return { tamano: s.fontSize, interlineado: s.lineHeight };
  });
  expect(letra.tamano).toBe("13px");
  expect(letra.interlineado).toBe("16px");
});

test("los controles y los radios son los del kit", async ({ page }) => {
  await enMacos(page);
  await aCifrar(page);

  // 24 de alto —el «medium» del kit— contra los 28 de la base, que son macOS 26.
  // **Se mide el botón de acción y no el primero que haya**: el primero es el del
  // control segmentado, que tiene su propia altura.
  const boton = page.locator(".contenido button.principal:visible").first();
  expect(await alto(boton)).toBe(24);
  expect(await boton.evaluate((b) => getComputedStyle(b).borderRadius)).toBe("6px");

  // La tarjeta redondea a 10, no a los 14 de la base ni a los 8 de Fluent.
  //
  // **Se pregunta por la tarjeta, no por `.grupo`** (Tanda C, 2026-12-14). En las
  // pantallas de herramienta la tarjeta pasó a ser el panel —contiene la pantalla
  // entera y no sólo los campos— y el grupo va aplanado dentro, así que medir el
  // grupo aquí daba radio 0 y no decía nada de lo que esta prueba vigila. Lo que se
  // nombra es la relación: lo que pinta la tarjeta en esta pantalla.
  const grupo = page.locator(".contenido .panel.herramienta:visible").first();
  expect(await grupo.evaluate((g) => getComputedStyle(g).borderRadius)).toBe("10px");
  // Y **sin borde**: en macOS un grupo se separa por su superficie, no por una
  // línea. La base le pone medio píxel.
  expect(await grupo.evaluate((g) => getComputedStyle(g).borderTopWidth)).toBe("0px");

  // La barra lateral de borde a borde: 240 de ancho y filas de 36, el «large»
  // del kit. En la base son 225 y 38.
  expect(await ancho(page.locator(".lateral"))).toBe(240);
  expect(await alto(page.locator(".lateral nav button").first())).toBe(36);
});

test("la barra de herramientas unificada mide 52 y el título va a la izquierda", async ({
  page,
}) => {
  await enMacos(page);

  const barra = page.locator(".herramientas");
  expect(await alto(barra)).toBe(52);

  // **A la izquierda, no centrado**: centrado es la cabecera de GNOME, y así es como
  // se vio que la hoja no se estaba aplicando. Lo que se mide es **el hueco desde el
  // canto de la barra**, que es exactamente lo que pone `--hueco-barra`.
  //
  // Van tres formulaciones y las dos anteriores fallaron por lo mismo: **medían algo
  // que dependía de lo que hubiera al lado**. La primera daba por hecho que el título
  // era lo primero dentro de la barra, y se puso roja sola al entrar el botón de
  // plegar; la segunda comprobaba que quedara a la izquierda del centro, y **al
  // mutarla siguió en verde**, porque con un título corto como «Cifrar» el centro de
  // la barra queda igualmente a su derecha. La tercera —ésta— volvió a ser posible en
  // cuanto el botón de plegar salió de la barra: ahora **nada le precede**, así que su
  // hueco es el del kit y nada más.
  const hueco = await page.locator(".herramientas").evaluate((e) => {
    const b = e.getBoundingClientRect();
    return e.querySelector("h1")!.getBoundingClientRect().x - b.x;
  });
  // El hueco del kit son 18; se deja margen por el redondeo y por si el `h1` trae lo
  // suyo. Centrado pasa de los doscientos, así que la frontera no es delicada.
  expect(hueco, `el título está a ${Math.round(hueco)} px del canto de la barra`).toBeLessThan(40);
  expect(hueco).toBeGreaterThan(8);
});

test("la fila elegida de la barra lateral no se resalta al pasar por encima", async ({ page }) => {
  await enMacos(page);

  // En macOS lo que marca el estado es la selección. Un gris al pasar por encima
  // compite con ella, y la base lo pone porque allí sí se hunde.
  // **Una fila que no sea la activa**, que es lo único que esta prueba necesita de
  // ella. Era «Descifrar» hasta que la Tanda C la juntó con «Cifrar»; el nombre no
  // es lo que se vigila, así que vale cualquier otra.
  const otra = seccion(page, "Generar");
  const antes = await otra.evaluate((e) => getComputedStyle(e).backgroundColor);
  await otra.hover();
  const despues = await otra.evaluate((e) => getComputedStyle(e).backgroundColor);
  expect(despues).toBe(antes);
});

test("el interruptor es la píldora del kit, más ancha que alta", async ({ page }) => {
  await enMacos(page);
  await seccion(page, "Ajustes").click();
  // **Y la pestaña, que es donde vive el control.** Ajustes se recorre por pestañas
  // y no todas tienen un interruptor: esperarlo en la que no es dice «no existe», que es
  // el síntoma y no la causa.
  await page.getByRole("tab", { name: "General" }).click();

  // **Por su envoltorio y no por un `role`**: el interruptor de Esfinge es una
  // casilla a propósito, para no renombrar el control a los lectores de pantalla.
  // Buscarlo por `[role="switch"]` no encuentra nada — y eso es lo que destapó que
  // la hoja también lo estaba vistiendo con ese selector, o sea con ninguno.
  const interruptor = page.locator(".contenido .interruptor input:visible").first();
  await expect(interruptor).toBeVisible();
  // 44 × 20, el tamaño «small» del kit, el de Ajustes del Sistema. En Fluent son
  // 40 × 20, que es lo bastante parecido como para que sólo lo diga una medida.
  expect(await ancho(interruptor)).toBe(44);
  expect(await alto(interruptor)).toBe(20);

  // **El pomo es una píldora, no un círculo**, y eso es lo que lo distingue del de
  // Fluent. Va como hermano del `<input>` porque en WebKit un `<input>` no pinta
  // `::before` — y WebKit es justo el motor donde esto se va a ver.
  const pomo = page.locator(".contenido .interruptor > .pomo").first();
  expect(await ancho(pomo)).toBe(26);
  expect(await alto(pomo)).toBe(16);
  expect(await ancho(pomo)).toBeGreaterThan(await alto(pomo));
});

test("los ajustes son filas agrupadas, no tarjetas sueltas", async ({ page }) => {
  await enMacos(page);
  await seccion(page, "Ajustes").click();
  await page.getByRole("tab", { name: "Bóveda" }).click();

  const filas = page.locator(".contenido .ajuste:visible");
  await expect(filas.first()).toBeVisible();

  // Fila de 42 con 14 de relleno —el de la prosa de su bloque, ADR 0082—. En Windows son
  // 68 con 16, que es la SettingsCard.
  const caja = await filas.first().evaluate((e) => {
    const s = getComputedStyle(e);
    return {
      alto: e.getBoundingClientRect().height,
      relleno: s.paddingLeft,
      borde: s.borderTopWidth,
    };
  });
  expect(caja.alto).toBeGreaterThanOrEqual(42);
  expect(caja.relleno).toBe("14px");
  // **Sin borde**: lo que agrupa es que se tocan y el filete sangrado entre
  // ellas, no un marco por fila.
  expect(caja.borde).toBe("0px");

  // Y **se tocan**: entre una fila y la siguiente no hay hueco. Es lo que las
  // convierte en un grupo en vez de en una lista de tarjetas.
  if ((await filas.count()) >= 2) {
    const [a, b] = await Promise.all([
      filas.nth(0).evaluate((e) => e.getBoundingClientRect().bottom),
      filas.nth(1).evaluate((e) => e.getBoundingClientRect().top),
    ]);
    expect(Math.abs(b - a)).toBeLessThan(1);
  }
});

test("el control segmentado es la cápsula de macOS, con carril", async ({ page }) => {
  await enMacos(page);
  // **Abre la bóveda ella misma** (2026-12-11): el segmentado que mide son las
  // pestañas de clase, y hasta hoy esta prueba daba por hecho que otro fichero
  // había dejado la bóveda abierta —el Go es uno y el estado sobrevive entre
  // ficheros—. Corriendo sola se encontraba la pantalla de la contraseña maestra y
  // no había ningún segmentado que medir, así que su rojo no decía nada. Es la
  // misma línea que «una prueba que depende de otra no es una prueba, es media».
  await pasarLaBienvenida(page);
  await abrirLaBoveda(page);

  // **El carril es lo que lo hace de macOS.** En Windows esto es la SelectorBar de
  // Fluent, que no lo lleva: si alguien iguala los dos «por consistencia», esto
  // se pone rojo.
  const segmentado = page.locator(".contenido .segmentado:visible").first();
  await expect(segmentado).toBeVisible();
  const fondo = await segmentado.evaluate((e) => getComputedStyle(e).backgroundColor);
  expect(fondo).not.toBe("rgba(0, 0, 0, 0)");
  expect(await segmentado.evaluate((e) => getComputedStyle(e).borderRadius)).toBe("12px");
});

test("en macOS la barra de título la dibuja el sistema", async ({ page }) => {
  await enMacos(page);

  // La barra que Esfinge dibuja en Windows (ADR 0066) está en el marcado de los
  // cuatro sistemas **y aquí la esconde el CSS**: montarla sólo donde se usa
  // rompería que el marcado sea el mismo y la simulación por URL.
  await expect(page.locator(".barra-titulo")).toBeHidden();
});

// **La selección del segmentado se desliza hasta la opción elegida.**
//
// Lo pidió el cliente comparando con Apolo: «cuando se cambia entre elementos de un
// menú horizontal debe haber animaciones». El fondo de la elegida es un `::before`
// del contenedor cuya posición escribe `segmentados.ts`, así que lo que se comprueba
// es **que esas medidas sigan a la opción elegida** — que es lo que el CSS anima—.
// Mirar la animación no se puede desde aquí; mirar que el fondo se muda, sí.
test("la selección del segmentado se desliza hasta la opción elegida", async ({ page }) => {
  await enMacos(page);
  await page.locator(".lateral").getByRole("button", { name: "Ajustes", exact: true }).click();

  const barra = page.locator(".panel:visible .segmentado").first();
  await expect(barra).toBeVisible();

  // Sin medir no hay fondo que deslizar, y entonces todo lo demás pasaría solo.
  await expect(barra).toHaveAttribute("data-medido", "si");

  const donde = () =>
    barra.evaluate((s) => {
      const b = s.querySelector<HTMLElement>('[aria-selected="true"]')!;
      const e = getComputedStyle(s);
      return {
        fondoX: e.getPropertyValue("--sel-x").trim(),
        fondoY: e.getPropertyValue("--sel-y").trim(),
        fondoAncho: e.getPropertyValue("--sel-w").trim(),
        botonX: `${b.offsetLeft}px`,
        botonY: `${b.offsetTop}px`,
        botonAncho: `${b.offsetWidth}px`,
        rotulo: (b.textContent || "").trim(),
      };
    });

  const antes = await donde();
  expect(antes.fondoX, "el fondo no está sobre la opción elegida").toBe(antes.botonX);
  expect(antes.fondoAncho).toBe(antes.botonAncho);

  // Y a otra pestaña: el fondo tiene que haberse mudado con ella.
  //
  // **Se mira dónde cae en los dos ejes, no sólo a lo ancho.** Estas pestañas se
  // parten en dos filas cuando no caben, así que la última puede quedar **debajo de
  // la primera y en su misma x**: comparando sólo la horizontal, el fondo parecería no
  // haberse movido. Pasó en cuanto entró la sexta pestaña.
  const otras = barra.getByRole("tab");
  const cuantas = await otras.count();
  expect(cuantas, "hace falta más de una pestaña para que haya nada que deslizar").toBeGreaterThan(1);
  await otras.nth(cuantas - 1).click();

  const despues = await donde();
  expect(despues.rotulo, "no se ha cambiado de pestaña").not.toBe(antes.rotulo);
  expect(despues.fondoX, "el fondo se ha quedado en la pestaña de antes").toBe(despues.botonX);
  expect(despues.fondoY).toBe(despues.botonY);
  expect(
    `${despues.fondoX},${despues.fondoY}`,
    "el fondo no se ha movido de donde estaba",
  ).not.toBe(`${antes.fondoX},${antes.fondoY}`);
});

// **La cápsula de plegar vive sobre la cabeza de la barra lateral, y viaja.**
//
// En macOS 27 ese botón no es un hijo de la barra de herramientas: flota pegado al
// canto derecho de la barra lateral y, al plegarla, **se muda junto a los
// semáforos**. El cliente lo dijo comparándolo con Apolo —«el botón de colapso no
// está en el mismo sitio»—, y metido en la fila se parecía sin serlo.
//
// Se mide **dónde acaba**, no dónde empieza: lo que lo define es que esté pegado al
// canto de la barra, y eso no cambia aunque un día la cápsula mida otra cosa.
test("la cápsula de plegar va al canto de la barra lateral y se muda al plegarla", async ({
  page,
}) => {
  await enMacos(page);

  const capsula = page.locator(".boton-lateral");
  const caja = () => capsula.evaluate((e) => e.getBoundingClientRect());
  const anchoLateral = await page
    .locator(".lateral")
    .evaluate((e) => e.getBoundingClientRect().width);

  const abierta = await caja();
  expect(abierta.width, "la cápsula no mide los 36 del kit").toBe(36);
  expect(abierta.height).toBe(36);
  // Pegada al canto: su final queda a 8 px del borde de la barra lateral.
  expect(
    anchoLateral - abierta.right,
    `la cápsula está a ${Math.round(anchoLateral - abierta.right)} px del canto de la barra`,
  ).toBeLessThan(12);

  // Y al plegar, se muda junto a los semáforos y el título le deja sitio.
  //
  // **El hueco se mide dentro de la barra, no en la pantalla.** Al plegar, la columna
  // de la barra lateral se queda en cero y **la barra de herramientas entera se corre
  // a la izquierda**, así que comparar posiciones absolutas dice lo contrario de lo
  // que pasa: el título «retrocede» de 258 a 136 estando más adentro de su barra que
  // antes. Lo descubrió esta misma prueba fallando por el motivo equivocado.
  const hueco = async () =>
    page.locator(".herramientas").evaluate((e) => {
      const b = e.getBoundingClientRect();
      return e.querySelector("h1")!.getBoundingClientRect().x - b.x;
    });

  const huecoAntes = await hueco();
  await capsula.click();
  await expect(page.locator(".ventana")).toHaveAttribute("data-panel", "compacto");
  // La transición son 250 ms; se espera a que llegue en vez de dormir un rato.
  await expect.poll(async () => Math.round((await caja()).x)).toBe(88);
  await expect.poll(hueco).toBeGreaterThan(huecoAntes);

  // Y lo que de verdad importa: que no se pisen. Los semáforos los dibuja el sistema
  // encima de todo, así que el título tiene que empezar después de la cápsula.
  const finCapsula = (await caja()).right;
  const tituloX = await page.locator(".herramientas h1").evaluate((e) => e.getBoundingClientRect().x);
  expect(tituloX, "el título se ha quedado encima de la cápsula").toBeGreaterThan(finCapsula);
});

// **Con vidrio, elegir un tema distinto del que tiene el Mac le devuelve el fondo a
// la barra lateral.**
//
// Bajo vidrio la barra lateral no lleva fondo propio: el material del sistema **es**
// el fondo (ADR 0017). Pero ese material lo elige macOS por la apariencia de la
// ventana, que sigue a la del equipo, y Wails sólo deja elegirla **al arrancar**. Así
// que al elegir aquí un tema distinto del que tiene el Mac, el contenido se pinta del
// elegido y la barra lateral se queda del otro. Lo vio el cliente con la 2.76.0: «el
// modo oscuro no coge la parte de la barra lateral izquierda».
//
// Se ejercita **por la pantalla**, eligiendo en Ajustes como se elige de verdad: la
// regla de cuándo el material no cuadra vive en `tema.ts`, y una prueba que la
// repitiera aquí estaría comprobándose a sí misma.
test("con vidrio, un tema distinto del equipo le devuelve el fondo a la barra lateral", async ({
  page,
}, info) => {
  await page.goto("/?sistema=darwin&vidrio=si");
  await expect(page.locator(".lateral")).toBeVisible();

  const delEquipo = info.project.name === "oscuro" ? "Oscuro" : "Claro";
  const elOtro = info.project.name === "oscuro" ? "Claro" : "Oscuro";
  const fondo = () =>
    page.locator(".lateral").evaluate((e) => getComputedStyle(e).backgroundColor);
  const elegir = (n: string) => page.locator("#aspecto").selectOption({ label: n });

  await page.locator(".lateral").getByRole("button", { name: "Ajustes", exact: true }).click();
  await page.locator(".panel:visible").getByRole("tab", { name: "General" }).click();

  // El del equipo: el material sí cuadra, así que la barra sigue siendo vidrio.
  await elegir(delEquipo);
  await expect(page.locator("html")).not.toHaveAttribute("data-material", /.*/);
  expect(await fondo(), "con el tema del equipo la barra lateral tapa el material").toBe(
    "rgba(0, 0, 0, 0)",
  );

  // Y el otro: el material se queda del revés, así que la barra recupera su fondo.
  await elegir(elOtro);
  await expect(page.locator("html")).toHaveAttribute("data-material", "ajeno");
  expect(
    await fondo(),
    "con un tema distinto del equipo la barra lateral se queda enseñando el material",
  ).not.toBe("rgba(0, 0, 0, 0)");

  // Y se deja como estaba: lo elegido dura entre pruebas, y las de debajo estaban
  // corriendo con el tema del revés sin que ninguna lo dijera.
  await elegir("El del sistema");
  await expect(page.locator("html")).not.toHaveAttribute("data-tema", /.*/);
});

/**
 * Deja una credencial en la bóveda y devuelve su título, abriéndola si hace falta.
 *
 * **Vive aquí y no dentro de una prueba porque dos la necesitan**, y la primera
 * versión de esto la creaba en una y la daba por puesta en la otra: corriendo la
 * segunda sola —que es lo que se hace al mutar— se quedaba esperando veinte segundos
 * una entrada que nadie había creado, y entonces el rojo **no dice si la mutación se
 * ha cazado**. Una prueba que depende de otra no es una prueba, es media.
 */
async function conUnaEntrada(page: Page, titulo: string) {
  const dentro = page.locator(".contenido");
  // **Se espera a que la bóveda conteste antes de preguntar nada**: su recuento se
  // pinta con las entradas ya cargadas, el buscador antes. Y «¿está ya?» se pregunta
  // esperando y no contando, que `count()` es una foto instantánea y contesta cero
  // con las entradas en camino — así se crean copias de lo que ya estaba.
  await dentro.getByText(/en total/).first().waitFor({ timeout: 20_000 });
  const yaEsta = await page
    .getByText(titulo)
    .first()
    .waitFor({ state: "visible", timeout: 4_000 })
    .then(() => true)
    .catch(() => false);
  if (!yaEsta) {
    await dentro.getByRole("button", { name: "Nueva", exact: true }).click();
    await dentro.getByRole("tab", { name: "Credencial", exact: true }).click();
    await page.locator("#boveda-titulo").fill(titulo);
    await page.locator("#boveda-usuario").fill("alvaro@webcafeina.com");
    await page.locator("#boveda-secreto").fill("una-contraseña-de-ejemplo");
    await dentro.getByRole("button", { name: "Guardar", exact: true }).click();
  }
  await dentro.getByText(titulo).first().waitFor({ timeout: 20_000 });
  await page.getByText(titulo).first().click();
  await dentro.getByRole("button", { name: "Editar", exact: true }).waitFor({ timeout: 20_000 });
  return dentro;
}

/**
 * La lista no se va al abrir una entrada (ADR 0078).
 *
 * **Esta guarda nació porque no se cayó ninguna.** Al escribir las dos columnas, las
 * 312 pruebas de interfaz pasaron en verde — y eso no era que el cambio fuera
 * inofensivo: era que **la bóveda no tenía ni una aserción de aspecto**, que es
 * exactamente lo que la auditoría de la tanda decía de ella. Un verde que no se
 * mueve al cambiar una pantalla entera dice que nadie la estaba mirando.
 *
 * Y la mitad que más protege es la segunda: **que en los otros tres sistemas esto no
 * pase**. El marcado es el mismo en los cuatro y la columna la enciende cada hoja, así
 * que un selector escrito sin su sistema —la trampa que ya costó catorce reglas en la
 * hoja de Windows— les estrenaría una anatomía que su cliente no ha visto.
 */
test("al abrir una entrada, la lista se queda al lado y la abierta va marcada", async ({
  page,
}) => {
  await enMacos(page);
  await pasarLaBienvenida(page);
  await abrirLaBoveda(page);

  const titulo = "Brevo macOS";
  const dentro = await conUnaEntrada(page, titulo);

  // 1. La lista sigue ahí, y **a la izquierda de la ficha**: se compara una caja con
  // otra y no una coordenada, que es lo que se aprendió con «el título va a la
  // izquierda» —tres formulaciones, dos de ellas falsas—.
  const columna = dentro.locator(".columna-lista");
  await expect(columna).toBeVisible();
  const cajaLista = await columna.boundingBox();
  const cajaFicha = await dentro.locator(".con-ficha > .panel").boundingBox();
  expect(cajaLista, "la columna de la lista no tiene caja").not.toBeNull();
  expect(cajaFicha, "la ficha no tiene caja").not.toBeNull();
  expect(
    cajaLista!.x + cajaLista!.width,
    "la lista tiene que acabar antes de donde empieza la ficha",
  ).toBeLessThanOrEqual(cajaFicha!.x);

  // Y se reparten **un tercio y dos tercios** (2026-12-16). La ficha lleva 4 px de margen
  // por lado para el halo del foco, que no son reparto.
  const ancha = page.viewportSize()!;
  for (const ancho of [1180, 1600]) {
    await page.setViewportSize({ width: ancho, height: ancha.height });
    await expect(page.locator(".ventana")).toHaveAttribute("data-ventana", "ancha");
    const lista = (await columna.boundingBox())!.width;
    const ficha = (await dentro.locator(".con-ficha > .panel").boundingBox())!.width - 8;
    expect(lista / (lista + ficha), `a ${ancho}: lista ${lista}, ficha ${ficha}`).toBeCloseTo(1 / 3, 2);
  }
  await page.setViewportSize(ancha);

  // 2. La abierta va marcada, y con el oro: es la misma pregunta que resuelve la fila
  // elegida de la barra lateral, y contestarla de dos formas en la misma ventana se
  // nota.
  const marcada = columna.locator('button[aria-current="true"]');
  await expect(marcada).toHaveCount(1);
  await expect(marcada).toContainText(titulo);
  const relleno = await marcada.evaluate((e) => getComputedStyle(e).backgroundColor);
  expect(relleno, "la fila abierta no lleva relleno").not.toBe("rgba(0, 0, 0, 0)");

  // 3. Y «Volver» sobra teniendo la lista: se esconde, no se quita del marcado.
  await expect(dentro.locator(".con-ficha .volver")).toBeHidden();
});

test("y en los otros tres sistemas la entrada sigue ocupando la ventana", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto("/?sistema=windows");
  await pasarLaBienvenida(page);
  await abrirLaBoveda(page);

  const dentro = await conUnaEntrada(page, "Brevo macOS");

  // El marcado es el mismo —la columna **está** en el DOM— y lo que decide es la
  // hoja. Por eso se pregunta por lo que se ve, no por lo que hay.
  await expect(dentro.locator(".columna-lista")).toHaveCount(1);
  await expect(dentro.locator(".columna-lista")).toBeHidden();
  await expect(dentro.locator(".con-ficha .volver")).toBeVisible();
});

/**
 * Con una entrada abierta no se pierde nada de la bóveda (2026-12-11).
 *
 * **Esta guarda existe por un fallo que escribí y que no vio ninguna prueba.** La
 * primera versión de las dos columnas devolvía una pantalla distinta, así que al
 * abrir una entrada desaparecían «Nueva», las ocho clases, el orden, «Cerrar la
 * bóveda», traer de otro gestor y exportar — y como en macOS «← Volver» va
 * escondido, **no quedaba ninguna salida**, tampoco pulsando la bóveda en la barra
 * lateral. Las 316 pruebas en verde y la maqueta de la galería también: una maqueta
 * enseña una pantalla, y lo que faltaba era poder salir de ella.
 *
 * Por eso esto no mide aspecto: **pregunta si desde aquí se puede seguir
 * trabajando**, que es lo que ninguna aserción de geometría contesta.
 */
test("con una entrada abierta se sigue pudiendo crear, filtrar, buscar y cerrar", async ({
  page,
}) => {
  await enMacos(page);
  await pasarLaBienvenida(page);
  await abrirLaBoveda(page);
  const dentro = await conUnaEntrada(page, "Brevo macOS");

  await expect(dentro.locator(".con-ficha"), "no se ha abierto la ficha").toBeVisible();
  for (const quien of ["Nueva", "Cerrar la bóveda"]) {
    await expect(
      dentro.getByRole("button", { name: quien, exact: true }),
      `«${quien}» desaparece al abrir una entrada, y entonces no hay forma de llegar`,
    ).toBeVisible();
  }
  await expect(
    dentro.getByRole("tab", { name: "Credenciales" }),
    "las pestañas de clase desaparecen al abrir una entrada",
  ).toBeVisible();
  await expect(
    dentro.locator("#boveda-buscar"),
    "con una entrada abierta no hay dónde buscar",
  ).toBeVisible();
});

/**
 * Buscar queda encima de la columna, y filtra (ADR 0078, segunda ronda).
 *
 * **Teclea y comprueba que la lista cambia**, no sólo que el campo esté: un campo
 * desconectado del estado se ve igual en una captura y no sirve de nada. Y comprueba
 * que mide lo que la columna, que es lo que lo hace su cabecera y no un control
 * suelto: elástico medía 490 contra 232 y se leían como dos cosas distintas.
 */
test("buscar mide lo que la columna de la lista y filtra lo que hay en ella", async ({
  page,
}) => {
  await enMacos(page);
  await pasarLaBienvenida(page);
  await abrirLaBoveda(page);
  const dentro = await conUnaEntrada(page, "Brevo macOS");

  const campo = dentro.locator("#boveda-buscar");
  const columna = dentro.locator(".columna-lista");
  const cajaCampo = await campo.boundingBox();
  const cajaColumna = await columna.boundingBox();
  expect(cajaCampo, "el campo de buscar no tiene caja").not.toBeNull();
  expect(cajaColumna, "la columna no tiene caja").not.toBeNull();
  // Se comparan las dos cajas entre sí y no contra un número: el ancho de la columna
  // sale de `--columna-lista` y puede cambiar sin que esto deje de ser cierto.
  expect(
    Math.abs(cajaCampo!.width - cajaColumna!.width),
    "buscar tiene que medir lo que la columna, para leerse como su cabecera",
  ).toBeLessThanOrEqual(2);

  const filas = dentro.locator(".columna-lista .lista-boveda li");
  const cuantas = await filas.count();
  await campo.fill("zzzz-no-existe");
  await expect(
    filas,
    "el campo está puesto pero no filtra la lista: es un adorno",
  ).toHaveCount(0);
  await campo.fill("");
  await expect(filas).toHaveCount(cuantas);
});

/**
 * «Borrar» deja de ser la cuarta de una fila de cuatro (ADR 0078, segunda ronda).
 *
 * Lo decide `order` en la hoja de macOS y **no el marcado**, porque moverlo allí lo
 * movería en los cuatro sistemas. Así que son dos aserciones y la segunda es la que
 * protege: en Windows sigue donde estaba.
 *
 * Se comparan dos cajas entre sí —«Borrar» contra «Editar»— y no una coordenada: una
 * aserción que mide píxeles hasta un canto se cae sola en cuanto algo al lado se
 * mueve, que en este fichero ya ha pasado tres veces.
 */
test("en macOS «Borrar» va al otro extremo de la fila, y en Windows sigue al final", async ({
  page,
}) => {
  const donde = async (sistema: string) => {
    await page.goto(`/?sistema=${sistema}`);
    await pasarLaBienvenida(page);
    await abrirLaBoveda(page);
    const dentro = await conUnaEntrada(page, "Brevo macOS");
    const caja = async (nombre: string) => {
      const c = await dentro.getByRole("button", { name: nombre, exact: true }).boundingBox();
      expect(c, `${sistema}: «${nombre}» no tiene caja`).not.toBeNull();
      return c!;
    };
    return { borrar: await caja("Borrar"), editar: await caja("Editar") };
  };

  const mac = await donde("darwin");
  expect(
    mac.borrar.x + mac.borrar.width,
    "en macOS «Borrar» tiene que quedar a la izquierda de «Editar», separada de las que se usan a diario",
  ).toBeLessThan(mac.editar.x);

  const win = await donde("windows");
  expect(
    win.borrar.x,
    "en Windows «Borrar» tiene que seguir al final de la fila: ese sistema tiene su propia fase",
  ).toBeGreaterThan(win.editar.x);
});

/**
 * Lo que se eligió en la ronda 9 (2026-12-16), comparando cada pieza con su vecina.
 */
test("en la ficha, el rótulo pesa menos que el dato y la clase es el subtítulo", async ({ page }) => {
  await enMacos(page);
  await pasarLaBienvenida(page);
  await abrirLaBoveda(page);
  const dentro = await conUnaEntrada(page, "Brevo macOS");
  const ficha = dentro.locator(".con-ficha > .panel");

  const filas = await ficha.locator(".grupo > .dato-fila").evaluateAll((todas) =>
    todas.map((f) => {
      const de = (e: Element) => {
        const s = getComputedStyle(e);
        return { letra: parseFloat(s.fontSize), color: s.color };
      };
      return { rotulo: de(f.querySelector("label")!), dato: de(f.querySelector(".dato")!) };
    }),
  );
  expect(filas.length).toBeGreaterThan(1);
  for (const f of filas) {
    expect(f.rotulo.letra, "el rótulo tiene que ir más pequeño que el dato").toBeLessThan(f.dato.letra);
    expect(f.rotulo.color, "y de otro color").not.toBe(f.dato.color);
  }

  const nombre = await cajaDe(ficha.locator("h2").first());
  const clase = await cajaDe(ficha.locator("h2 + .nota"));
  const tarjeta = await cajaDe(ficha.locator(".grupo").first());
  expect(clase.arriba, "la clase no puede montarse sobre el nombre").toBeGreaterThanOrEqual(nombre.abajo);
  expect(
    (clase.arriba - nombre.abajo) * 3,
    "la clase tiene que quedar mucho más cerca de su nombre que de la tarjeta",
  ).toBeLessThan(tarjeta.arriba - clase.abajo);
});

test("la nota de un campo ni va pegada a él ni pesa lo que lo escrito", async ({ page }) => {
  await enMacos(page);
  await pasarLaBienvenida(page);
  await abrirLaBoveda(page);
  const dentro = page.locator(".contenido");
  await dentro.getByRole("button", { name: "Nueva", exact: true }).click();
  await dentro.getByRole("tab", { name: "Dato personal", exact: true }).click();
  const campo = page.locator("#boveda-nacimiento");
  const nota = dentro.locator("#boveda-nacimiento + .nota");
  await expect(nota).toHaveText("AAAA-MM-DD");

  const hueco = (await cajaDe(nota)).arriba - (await cajaDe(campo)).abajo;
  expect(hueco, "la nota va pegada al borde del campo").toBeGreaterThanOrEqual(4);
  const letra = (l: Locator) => l.evaluate((e) => parseFloat(getComputedStyle(e).fontSize));
  expect(await letra(nota)).toBeLessThan(await letra(campo));
});

test("con la ventana estrecha, «Borrar» se aparta de «Volver» y no se mueve al armarse", async ({
  page,
}) => {
  await enMacos(page);
  await pasarLaBienvenida(page);
  await abrirLaBoveda(page);
  const dentro = await conUnaEntrada(page, "Brevo macOS");
  await page.setViewportSize({ width: 760, height: 680 });
  await expect(page.locator(".ventana")).toHaveAttribute("data-ventana", "estrecha");

  const caja = (nombre: string) => cajaDe(dentro.getByRole("button", { name: nombre, exact: true }));
  const volver = await caja("← Volver");
  const editar = await caja("Editar");
  const borrar = await caja("Borrar");
  expect(borrar.x, "«Borrar» tiene que ir detrás de «Editar»").toBeGreaterThan(editar.derecha);
  expect(volver.derecha, "y «Volver» sigue siendo lo primero").toBeLessThan(editar.x);
  expect(borrar.x - editar.derecha, "y separado de «Editar»").toBeGreaterThanOrEqual(16);

  await dentro.getByRole("button", { name: "Borrar", exact: true }).click();
  const armado = await caja("Sí, a la papelera");
  expect(Math.abs(armado.derecha - borrar.derecha), "armado se va a otro sitio").toBeLessThan(1);
  expect(armado.x - (await caja("Editar")).derecha, "armado se pega a «Editar»").toBeGreaterThanOrEqual(16);
});

// ------------------------------------------------------------------ la Tanda C
//
// Cifrar, descifrar y generar (ADR 0081, 2026-12-14). Lo que es marcado —una sola
// sección, el error pegado al campo, sin medidor al descifrar— se vigila en
// `esfinge.spec.ts`, porque vale en los cuatro sistemas. Aquí va lo que es de la
// hoja de macOS.

/** La caja de un elemento, para comparar una pieza contra otra. */
function cajaDe(l: Locator) {
  return l.evaluate((e) => {
    const r = e.getBoundingClientRect();
    return { x: r.left, ancho: r.width, derecha: r.right, arriba: r.top, abajo: r.bottom };
  });
}

test("al cifrar, la tarjeta contiene la pantalla y cada control mide lo suyo", async ({ page }) => {
  await enMacos(page);
  await seccion(page, LA_SECCION).click();

  const tarjeta = page.locator(".contenido .panel.herramienta:visible");
  await expect(tarjeta).toHaveCount(1);
  const area = page.getByLabel("Qué quieres cifrar");
  await area.fill("un secreto cualquiera");
  await page.locator("#clave-cifrar").fill("caballo grapa batería correcto");
  await expect(tarjeta.locator(".medidor:visible")).toHaveCount(1);

  // **La tarjeta la pinta el panel y el grupo de dentro va aplanado.** Antes la
  // tarjeta eran sólo los campos, y fuera quedaban la entradilla, el aviso y el
  // botón de la acción.
  const fondo = (l: Locator) => l.evaluate((e) => getComputedStyle(e).backgroundColor);
  expect(await fondo(tarjeta), "el panel no pinta la tarjeta").not.toBe("rgba(0, 0, 0, 0)");
  expect(await fondo(tarjeta.locator(".grupo:visible").first()), "el grupo sigue pintando la suya").toBe(
    "rgba(0, 0, 0, 0)",
  );

  // El botón de la acción es el pie del formulario: a la derecha, alineado con el
  // canto del campo grande, que es lo que marca el ancho del contenido.
  const t = await cajaDe(tarjeta);
  const a = await cajaDe(area);
  const boton = await cajaDe(tarjeta.getByRole("button", { name: "Cifrar", exact: true }));
  expect(Math.abs(boton.derecha - a.derecha), "el botón no va al canto derecho").toBeLessThanOrEqual(1);
  expect(boton.abajo).toBeLessThan(t.abajo);

  // **Cada control mide lo que pide su contenido.** Medían todos los 692 px del
  // grupo: una clave de veinte caracteres en un campo de setenta. El campo grande
  // se queda entero a propósito, que ahí sí entra una línea ESF1.
  const clave = await cajaDe(tarjeta.locator(".campo-con-ojo:visible"));
  const medidor = await cajaDe(tarjeta.locator(".medidor:visible"));
  const modo = await cajaDe(tarjeta.locator(".grupo .segmentado:visible").first());
  expect(clave.ancho, "la clave vuelve a medir lo que el campo grande").toBeLessThanOrEqual(320);
  expect(medidor.ancho, "el medidor no mide lo que su campo").toBeLessThanOrEqual(clave.ancho);
  expect(modo.ancho, "«Texto | Ficheros» vuelve a estirarse").toBeLessThan(a.ancho / 2);
  expect(a.ancho, "el campo grande se ha estrechado").toBeGreaterThan(clave.ancho * 2);

  // Y el conmutador de arriba: centrado en la tarjeta y a la medida de sus rótulos.
  const conmutadorDeArriba = await cajaDe(tarjeta.locator("> .segmentado"));
  expect(
    Math.abs(conmutadorDeArriba.x + conmutadorDeArriba.ancho / 2 - (t.x + t.ancho / 2)),
    "el conmutador no va centrado en la tarjeta",
  ).toBeLessThanOrEqual(1);
  expect(conmutadorDeArriba.ancho).toBeLessThan(t.ancho / 2);
});

test("el conmutador de cifrar y descifrar es uno solo, y su selección se desliza", async ({ page }) => {
  await enMacos(page);
  await seccion(page, LA_SECCION).click();

  const barra = page.locator(".contenido .panel.herramienta:visible > .segmentado");
  await expect(barra).toHaveCount(1);
  // Sin medir no hay fondo que deslizar, y entonces todo lo demás pasaría solo.
  await expect(barra).toHaveAttribute("data-medido", "si");

  const donde = () =>
    barra.evaluate((s) => {
      const b = s.querySelector<HTMLElement>('[aria-selected="true"]')!;
      return {
        fondo: getComputedStyle(s).getPropertyValue("--sel-x").trim(),
        boton: `${b.offsetLeft}px`,
        rotulo: (b.textContent || "").trim(),
      };
    });
  const antes = await donde();
  expect(antes.rotulo).toBe("Cifrar");
  expect(antes.fondo).toBe(antes.boton);

  // **Se marca el elemento antes de pulsar.** Lo que hace que la selección se
  // deslice es que el conmutador sea **el mismo** antes y después: la primera
  // versión pintaba uno dentro de cada mitad, y al pulsar se escondía ése y salía
  // el otro ya puesto, que es un salto. Si esta marca se pierde, es que ha vuelto.
  await barra.evaluate((s) => ((s as HTMLElement).dataset.elMismo = "si"));
  await conmutador(page, "Descifrar").click();
  await expect(page.getByLabel("El texto cifrado")).toBeVisible();
  await expect(barra).toHaveAttribute("data-el-mismo", "si");

  await expect.poll(async () => (await donde()).rotulo).toBe("Descifrar");
  const despues = await donde();
  expect(despues.fondo, "el fondo no ha seguido a la opción elegida").toBe(despues.boton);
  expect(despues.fondo).not.toBe(antes.fondo);
});

test("al generar, ningún rótulo del alfabeto se parte en dos líneas", async ({ page }) => {
  await enMacos(page);
  await seccion(page, "Generar").click();

  const pestanas = page.locator(".contenido .panel.herramienta:visible .segmentado [role='tab']");
  await expect(pestanas).toHaveCount(3);

  // **Se cuentan las líneas del texto, no el alto del botón**: «Letras y números»
  // salía en dos líneas y **saliéndose de su píldora**, así que el botón medía lo
  // mismo que sus vecinos y el alto no lo decía. Es el tercer sitio donde el
  // segmentado rompía un rótulo.
  const lineas = await pestanas.evaluateAll((botones) =>
    botones.map((b) => {
      const rango = document.createRange();
      rango.selectNodeContents(b);
      const tops = new Set([...rango.getClientRects()].map((r) => Math.round(r.top)));
      const texto = rango.getBoundingClientRect();
      const caja = b.getBoundingClientRect();
      return {
        rotulo: (b.textContent || "").trim(),
        lineas: tops.size,
        aireIzquierda: texto.left - caja.left,
        aireDerecha: caja.right - texto.right,
        ancho: caja.width,
      };
    }),
  );
  for (const p of lineas) {
    expect(p.lineas, `«${p.rotulo}» se parte en ${p.lineas} líneas`).toBe(1);
    // **Y cabe en su segmento, con aire a los dos lados.** Sin partirse, el rótulo
    // más largo se salía cinco píxeles de su celda por la derecha: el carril se
    // repartía a partes iguales y a él le tocaba menos de lo que mide. Contar
    // líneas no lo dice; lo dice comparar el texto con la caja de su botón.
    expect(p.aireIzquierda, `«${p.rotulo}» se sale por la izquierda`).toBeGreaterThanOrEqual(4);
    expect(p.aireDerecha, `«${p.rotulo}» se sale por la derecha`).toBeGreaterThanOrEqual(4);
  }
  // Y los segmentos siguen siendo iguales, que es como los reparte macOS.
  const anchos = lineas.map((p) => Math.round(p.ancho));
  expect(Math.max(...anchos) - Math.min(...anchos), `segmentos desiguales: ${anchos}`).toBeLessThanOrEqual(1);
});

/**
 * Con una bóveda de las de verdad, abrir una entrada de abajo la enseña (ADR 0078).
 *
 * **La 2.88.0 salió sin esto**: la lista entera iba en la página, así que pulsando la
 * sesenta la ficha se dibujaba miles de píxeles por encima y a la derecha no aparecía
 * nada. Todas las pruebas de las dos columnas usaban una o dos entradas.
 */
test("con muchas entradas, la que se abre desde abajo queda a la vista", async ({ page }) => {
  test.setTimeout(120_000);
  await page.setViewportSize({ width: 1180, height: 680 });
  await enMacos(page);
  await pasarLaBienvenida(page);
  await abrirLaBoveda(page);

  const marca = `Muchas ${Date.now()}`;
  const llamar = async (metodo: string, ...data: unknown[]) => {
    const r = await page.request.post(`/api/${metodo}`, { data });
    expect(r.ok(), `${metodo}: ${await r.text()}`).toBe(true);
    return r;
  };
  for (let i = 10; i < 50; i++) {
    await llamar("GuardarEnBoveda", {
      tipo: "credencial",
      titulo: `${marca} ${i}`,
      usuario: "alvaro@webcafeina.com",
      secreto: `una-clave-larga-${i}`,
    });
  }

  try {
    await page.reload();
    await abrirLaBoveda(page);
    const dentro = page.locator(".contenido");
    const una = page.locator(".lista-boveda:visible button", { hasText: `${marca} 45` });
    await una.click();
    await dentro.getByRole("button", { name: "Editar", exact: true }).waitFor();

    const medir = () =>
      page.evaluate(() => {
        const caja = (s: string) => document.querySelector(s)!.getBoundingClientRect();
        const hueco = caja(".contenido");
        const ficha = caja(".con-ficha > .panel");
        const columna = caja(".columna-lista");
        const abierta = caja('.columna-lista [aria-current="true"]');
        const nota = document.querySelector('.columna-lista [aria-current="true"] .nota')!;
        return {
          fichaDentro: ficha.top >= hueco.top && ficha.top < hueco.bottom - 100,
          filaDentro: abierta.top >= columna.top - 1 && abierta.bottom <= columna.bottom + 1,
          columnaDentro: columna.bottom <= hueco.bottom,
          usuarioCortado: nota.scrollWidth > nota.clientWidth,
        };
      });
    const bien = { fichaDentro: true, filaDentro: true, columnaDentro: true, usuarioCortado: false };
    expect(await medir(), "la entrada abierta no se ve").toEqual(bien);

    // Y con el menú plegado a mano la lista sigue ahí: hay más sitio, no menos.
    await page.getByRole("button", { name: "Ocultar la barra lateral" }).click();
    await expect(page.locator(".ventana")).toHaveAttribute("data-panel", "compacto");
    await expect(dentro.locator(".columna-lista")).toBeVisible();
    expect(await medir(), "con el menú plegado la entrada no se ve").toEqual(bien);
  } finally {
    // La bóveda sobrevive entre pruebas y entre temas: cuarenta de más se las
    // encontrarían todas las que vengan detrás.
    const lista = await (await llamar("BuscarEnBoveda", marca)).json();
    for (const e of lista as { id: string }[]) await llamar("BorrarDeBoveda", e.id);
  }
});

/**
 * Lo que se arma o se destapa en una entrada no pasa a la siguiente.
 *
 * Mientras la ficha sustituía a la lista, cambiar de entrada la desmontaba y esto no
 * podía ocurrir. Con la lista al lado se cambia sin salir, y en la 2.88.0 la ficha era
 * la misma pieza con otros datos: **«Borrar» seguía armado sobre otra cuenta y la
 * contraseña de la siguiente salía ya a la vista**.
 */
test("al cambiar de entrada, ni el borrado sigue armado ni la contraseña a la vista", async ({
  page,
}) => {
  await page.setViewportSize({ width: 1180, height: 680 });
  await enMacos(page);
  await pasarLaBienvenida(page);
  await abrirLaBoveda(page);

  const marca = `Cambio ${Date.now()}`;
  for (const cual of ["una", "otra"]) {
    const r = await page.request.post("/api/GuardarEnBoveda", {
      data: [{ tipo: "credencial", titulo: `${marca} ${cual}`, usuario: cual, secreto: `clave-de-${cual}` }],
    });
    expect(r.ok(), await r.text()).toBe(true);
  }
  await page.reload();
  await abrirLaBoveda(page);

  const dentro = page.locator(".contenido");
  const ficha = dentro.locator(".con-ficha > .panel");
  await page.locator(".lista-boveda:visible button", { hasText: `${marca} una` }).click();
  await ficha.getByRole("button", { name: "Ver", exact: true }).click();
  await expect(ficha).toContainText("clave-de-una");
  await ficha.getByRole("button", { name: "Borrar", exact: true }).click();
  await expect(ficha.getByRole("button", { name: "Sí, a la papelera" })).toBeVisible();

  await dentro.locator(".columna-lista button", { hasText: `${marca} otra` }).click();
  await expect(ficha.locator("h2")).toHaveText(`${marca} otra`);
  await expect(ficha, "la contraseña de la otra sale ya destapada").not.toContainText("clave-de-otra");
  await expect(
    ficha.getByRole("button", { name: "Sí, a la papelera" }),
    "el borrado ha quedado armado sobre otra entrada",
  ).toHaveCount(0);
});

// **El vidrio de verdad, y la imitación como reserva** (ADR 0085).
//
// Chromium no conoce `-apple-visual-effect`, que es justo el caso del que hay que
// estar seguros: Go dice que sí, la hoja entra y el webview no la entiende. Lo que
// tiene que pasar es **nada**: las cápsulas siguen con su relleno. Sin el
// `@supports` se quedarían transparentes, o sea sin cápsula.
test("si el webview no entiende el vidrio del sistema, se queda la imitación", async ({ page }) => {
  await page.goto("/?sistema=darwin&vidrio=si");
  const capsula = page.locator(".boton-lateral");
  await expect(capsula).toBeVisible();
  await expect(page.locator("#vidrio-de-los-controles")).toHaveCount(0);
  const relleno = () => capsula.evaluate((e) => getComputedStyle(e).backgroundColor);
  const imitado = await relleno();
  expect(imitado, "la imitación no tiene relleno").not.toBe("rgba(0, 0, 0, 0)");

  await page.goto("/?sistema=darwin&vidrio=controles");
  await expect(capsula).toBeVisible();
  await expect(page.locator("#vidrio-de-los-controles")).toHaveCount(1);
  expect(await relleno(), "la cápsula se ha quedado sin fondo y sin vidrio").toBe(imitado);
});

test("la hoja del vidrio de los controles es solo de macOS", async ({ page }) => {
  await page.goto("/?sistema=windows&vidrio=controles");
  await expect(page.locator(".lateral")).toBeVisible();
  await expect(page.locator("html")).toHaveAttribute("data-vidrio", "si");
  await expect(page.locator("#vidrio-de-los-controles")).toHaveCount(0);
});

// Y lo que pasa en un Mac que sí la entiende, con la condición abierta a mano: es lo
// único que aquí se puede mirar de esa hoja. El material no se ve; lo que se
// comprueba es que **se aparta todo lo que lo taparía**, también al pulsar.
test("con vidrio del sistema, nada se pinta por delante del material", async ({ page }, info) => {
  await page.goto("/?sistema=darwin&vidrio=controles");
  const capsula = page.locator(".boton-lateral");
  await expect(capsula).toBeVisible();
  await page.evaluate(() => {
    const hoja = document.getElementById("vidrio-de-los-controles")!;
    const abierta = hoja.textContent!.replace(/@supports\s*\([^)]*\)/, "@media all");
    if (abierta === hoja.textContent) throw new Error("la hoja no lleva su @supports");
    hoja.textContent = abierta;
    // Con el tema del equipo: el elegido en Ajustes dura entre pruebas.
    delete document.documentElement.dataset.tema;
    delete document.documentElement.dataset.material;
  });
  const pintado = () =>
    capsula.evaluate((e) => {
      const s = getComputedStyle(e);
      return [s.backgroundColor, s.boxShadow, s.backdropFilter, s.borderTopColor];
    });
  const nada = ["rgba(0, 0, 0, 0)", "none", "none", "rgba(0, 0, 0, 0)"];
  // Con `poll` porque la cápsula cambia de fondo con una transición.
  await expect.poll(pintado).toEqual(nada);

  // Pulsada, que es cuando la imitación le pone un relleno opaco.
  const caja = (await capsula.boundingBox())!;
  await page.mouse.move(caja.x + caja.width / 2, caja.y + caja.height / 2);
  await page.mouse.down();
  await page.waitForTimeout(250);
  expect(await capsula.evaluate((e) => e.matches(":active")), "no se está pulsando").toBe(true);
  expect(await pintado(), "al pulsarla, la cápsula tapa el vidrio").toEqual(nada);
  await page.mouse.move(700, 400);
  await page.mouse.up();

  // Y con un tema distinto del que tiene el Mac, la imitación: el material saldría
  // del color del equipo.
  await page.evaluate((t) => {
    document.documentElement.dataset.tema = t;
    document.documentElement.dataset.material = "ajeno";
  }, info.project.name === "oscuro" ? "claro" : "oscuro");
  await expect.poll(async () => (await pintado())[0]).not.toBe("rgba(0, 0, 0, 0)");
});

// El Mac en «Automático» cambia de tema por la tarde con la ventana abierta. Con un
// tema elegido a mano, en ese momento el material deja de cuadrar —o vuelve a
// hacerlo— sin que nadie toque Ajustes.
test("si el Mac cambia de tema con la ventana abierta, se vuelve a mirar el material", async ({
  page,
}, info) => {
  const aqui = info.project.name === "oscuro" ? "dark" : "light";
  const elOtro = aqui === "dark" ? "light" : "dark";
  await page.goto("/?sistema=darwin&vidrio=si");
  await expect(page.locator(".lateral")).toBeVisible();
  await page.evaluate((t) => {
    document.documentElement.dataset.tema = t;
  }, aqui === "dark" ? "oscuro" : "claro");

  await page.emulateMedia({ colorScheme: elOtro });
  await expect(page.locator("html")).toHaveAttribute("data-material", "ajeno");
  await page.emulateMedia({ colorScheme: aqui });
  await expect(page.locator("html")).not.toHaveAttribute("data-material", /.*/);
});
