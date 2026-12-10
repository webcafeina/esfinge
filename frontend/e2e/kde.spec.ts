import { expect, test, type Locator, type Page } from "@playwright/test";

import { ICONOS_BREEZE } from "../src/iconos-breeze";

/**
 * El aspecto de KDE Plasma con Breeze (ADR 0074), medido.
 *
 * # Qué comprueba esto y qué no
 *
 * **Mide**: tamaños, radios, colores calculados y dónde cae cada pieza. Es lo que
 * se puede contestar sin pantalla, y es lo que impide que la hoja se desalinee
 * sin que nadie se entere.
 *
 * **No dice si está bonito.** Eso se mira en las capturas (`make capturas-kde`)
 * y, al final, en una máquina con Plasma.
 *
 * # Y aquí hay una pregunta más que en los otros tres
 *
 * KDE no es un sistema: es **un escritorio sobre Linux**, y su hoja refina a la
 * de GNOME. Así que casi todas estas pruebas contestan en realidad **«¿manda la
 * hoja de KDE o se ha quedado la de al lado?»**, que es el fallo que de verdad
 * puede pasar —una pieza que GNOME declara por su nombre pesa más que una regla
 * general de aquí—.
 */
const KDE = "/?sistema=linux&escritorio=kde";

test.beforeEach(async ({ request }) => {
  const r = await request.post("/api/ElegirModoLocal", { data: [] });
  expect(r.ok(), await r.text()).toBe(true);
});

const avisos = new WeakMap<Page, string[]>();

test.afterEach(async ({ page }) => {
  const quejas = avisos.get(page) ?? [];
  expect(quejas, quejas.join(" | ")).toEqual([]);
});

const caja = (l: Locator) => l.evaluate((e) => e.getBoundingClientRect().toJSON());
const alto = (l: Locator) => l.evaluate((e) => e.getBoundingClientRect().height);
const ancho = (l: Locator) => l.evaluate((e) => e.getBoundingClientRect().width);
const estilo = (l: Locator, p: string) =>
  l.evaluate((e, prop) => getComputedStyle(e).getPropertyValue(prop), p);

/** El valor de una variable CSS resuelto por el motor, para comparar contra el token. */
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

async function enKde(page: Page) {
  const quejas: string[] = [];
  page.on("console", (m) => {
    const texto = m.text();
    if (texto.includes("net::ERR_NETWORK_CHANGED")) return;
    if (m.type() === "error" || m.type() === "warning") quejas.push(texto);
  });
  page.on("pageerror", (e) => quejas.push(e.message));
  avisos.set(page, quejas);

  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto(KDE);
  await expect(page.locator("html")).toHaveAttribute("data-sistema", "linux");
  await expect(page.locator("html")).toHaveAttribute("data-escritorio", "kde");
}

/** Lleva a Ajustes → Bóveda, que es donde viven los controles de un formulario. */
async function enAjustes(page: Page) {
  await page.locator(".lateral").getByRole("button", { name: "Ajustes", exact: true }).click();
  const pestanas = page.locator(".segmentado").last();
  await expect(pestanas).toBeVisible();
  await pestanas.getByRole("tab", { name: "Bóveda" }).click();
  await expect(page.locator(".ajuste select").first()).toBeVisible();
  return pestanas;
}

test("la escala de Breeze va en puntos, y son 10 y no 11", async ({ page }) => {
  await enKde(page);

  // Breeze mide en puntos como GNOME, pero su cuerpo es **10 pt** y el de Ubuntu
  // 11. En un navegador a 96 ppp eso son 13,3333 px, que es el número que delata
  // que la escala es de puntos y no de píxeles redondos.
  expect(await estilo(page.locator("body"), "font-size")).toBe("13.3333px");

  // Y el título de la cabecera, el Heading 2 de Kirigami: 12 pt.
  expect(await estilo(page.locator(".herramientas h1"), "font-size")).toBe("16px");
});

test("los controles son los de Breeze: 32 con borde y radio 5", async ({ page }) => {
  await enKde(page);
  const pestanas = await enAjustes(page);

  // El radio de Breeze es 5; el de libadwaita, 12. Si esto sale 12, la hoja de
  // KDE no manda y lo que se ve es GNOME con otros colores.
  expect(await estilo(pestanas, "border-radius")).toBe("6px");
  expect(await estilo(page.locator(".ajuste select").first(), "border-radius")).toBe("5px");

  // Un control de Breeze lleva **borde**, al contrario que los de libadwaita,
  // que son planos y van sólo con su relleno.
  const select = page.locator(".ajuste select").first();
  expect(await estilo(select, "border-top-width")).toBe("1px");
  expect(Math.round(await alto(select))).toBe(32);

  // Y la fila de la barra lateral, 30 y no los 34 de GNOME.
  const fila = page.locator('.lateral nav button[aria-current="page"]');
  expect(Math.round(await alto(fila))).toBe(30);
  expect(await estilo(fila, "border-radius")).toBe("5px");
});

test("la fila elegida de la barra lateral va rellena del oro", async ({ page }) => {
  await enKde(page);

  const activa = page.locator('.lateral nav button[aria-current="page"]');
  await expect(activa).toHaveCount(1);

  // **En Breeze la fila elegida se rellena del acento**, al contrario que en
  // GNOME, que la deja gris y pone el oro en el icono. Aquí el acento es el oro
  // (ADR 0021), y se compara **contra el token**, no contra un hexadecimal: el
  // día que la paleta cambie, esto sigue comprobando lo que quería.
  expect(await estilo(activa, "background-color")).toBe(await variable(page, "--relleno"));

  // Y encima va la piedra, que es la pareja medida del oro: el blanco da 1,68:1.
  expect(await estilo(activa, "color")).toBe(await variable(page, "--sobre-acento"));
});

test("la barra lateral va en blanco y se separa con un filete, no con un gris", async ({ page }) => {
  await enKde(page);

  const lateral = page.locator(".lateral");
  // El fondo de las vistas, que en Breeze claro es blanco: en Ajustes del
  // sistema la barra lateral no es una banda gris como en GNOME.
  expect(await estilo(lateral, "background-color")).toBe(await variable(page, "--barra"));
  expect(Math.round(await ancho(lateral))).toBe(240);

  // Y lo que la separa del contenido es **un filete**, no el cambio de color.
  expect(await estilo(lateral, "box-shadow")).toContain("inset");
});

test("la cabecera es una barra de Kirigami: 46 y el título al principio", async ({ page }) => {
  await enKde(page);

  const barra = page.locator(".herramientas");
  expect(Math.round(await alto(barra))).toBe(46);
  expect(await estilo(barra, "background-color")).toBe(await variable(page, "--elevada"));

  // **Al principio, no centrado.** GNOME lo centra sacándolo del flujo, así que
  // esto se cayó la primera vez que se miró una captura. Se afirma la relación
  // —el título contra el canto de su barra— y no una coordenada, que es lo que
  // se cae solo en cuanto algo al lado se mueve.
  const t = await caja(page.locator(".herramientas h1"));
  const b = await caja(barra);
  expect(t.x - b.x).toBeLessThan(b.width / 4);
});

test("el interruptor es el de Breeze: pista fina y el pomo por fuera", async ({ page }) => {
  await enKde(page);
  await enAjustes(page);

  const pista = page.locator(".interruptor input").first();
  const pomo = page.locator(".interruptor .pomo").first();

  // La pista de Breeze es **más estrecha que el pomo**: 12 contra 18, así que el
  // botón sobresale por arriba y por abajo. En libadwaita es al revés —una
  // píldora de 26 con el pomo dentro—, y confundirlos es lo que la captura no
  // distingue: aquí lo dice medir.
  expect(Math.round(await alto(pista))).toBe(12);
  expect(Math.round(await ancho(pista))).toBe(36);

  const c = await caja(pomo);
  expect(Math.round(c.height)).toBe(18);
  expect(Math.round(c.width)).toBe(18);
  expect(c.height).toBeGreaterThan(await alto(pista));

  // Y el pomo **se ve**: la base lo deja apagado esperando a que lo encienda
  // quien lo use, y olvidarlo deja una pastilla vacía —pasó en GNOME—.
  expect(await estilo(pomo, "display")).not.toBe("none");
});

test("los ajustes son un FormLayout: la etiqueta a la derecha y el control detrás", async ({
  page,
}) => {
  await enKde(page);
  await enAjustes(page);

  const fila = page.locator(".ajuste.con-control").first();
  const etiqueta = fila.locator("label").first();
  const control = fila.locator("select, .interruptor, button").first();

  // **Dos columnas**: la etiqueta acaba donde empieza el control, no encima de
  // él. Es la relación que define un FormLayout, y se mide como relación.
  const e = await caja(etiqueta);
  const c = await caja(control);
  expect(e.x + e.width).toBeLessThanOrEqual(c.x + 1);

  // La etiqueta va **alineada a la derecha** de su columna y con sus dos puntos,
  // que es como se lee un formulario de Ajustes del sistema.
  expect(await estilo(etiqueta, "text-align")).toBe("right");
  expect(await etiqueta.evaluate((l) => getComputedStyle(l, "::after").content)).toContain(":");

  // Y **no es una lista en tarjeta**: eso es GNOME. Sin fondo y sin sombra, o se
  // vería media tarjeta dibujada debajo del formulario.
  expect(await estilo(fila, "background-color")).toBe("rgba(0, 0, 0, 0)");
  expect(await estilo(fila, "box-shadow")).toBe("none");
});

test("el segmentado es una bandeja y el elegido se levanta como un botón", async ({ page }) => {
  await enKde(page);
  const pestanas = await enAjustes(page);

  // **Se marca con `aria-selected`**, que es lo que lleva un `role="tab"`: la
  // primera versión de la hoja colgó de `aria-checked` y el elegido salía
  // transparente. Lo dijo esta prueba, no la captura.
  const elegida = pestanas.locator('[aria-selected="true"]').first();
  // KDE no tiene control segmentado: lo que se pinta es un grupo de ToolButtons
  // en una bandeja, y el elegido **levantado como un botón de Breeze** —su
  // fondo, su borde y su sombra—, que es lo que lo distingue de las órdenes de
  // al lado. No es la píldora de macOS ni la SelectorBar de Fluent.
  expect(await estilo(elegida, "background-color")).toBe(await variable(page, "--boton"));
  expect(await estilo(elegida, "box-shadow")).not.toBe("none");
  expect(await estilo(elegida, "border-top-width")).toBe("1px");
});

test("la barra de título es una sola, con los chevrones de Breeze al final", async ({ page }) => {
  await enKde(page);

  // **Corrección de la ADR 0074.** La primera versión de esta prueba afirmaba lo
  // contrario —que en KDE la dibuja KWin— y era una decisión mía razonada sobre
  // un escritorio que aquí no se puede ejecutar. La captura del cliente en
  // Kubuntu enseñó **dos barras apiladas**, que es lo que la 0073 arregló en
  // GNOME. Si esto se pone rojo, Esfinge vuelve a enseñar dos en Plasma.
  await expect(page.locator("html")).toHaveAttribute("data-barra", "propia");
  await expect(page.locator(".barra-titulo")).toBeVisible();

  // El nombre va **sobre la barra lateral** y el título de la sección sobre el
  // contenido: es una relación entre los dos, no una coordenada.
  const nombre = await caja(page.locator(".titulo-ventana"));
  const lateral = await caja(page.locator(".lateral"));
  const titulo = await caja(page.locator(".herramientas h1"));
  expect(nombre.x + nombre.width).toBeLessThanOrEqual(lateral.x + lateral.width + 1);
  expect(titulo.x).toBeGreaterThanOrEqual(lateral.x + lateral.width - 1);

  // Y los tres botones, al final y **del tamaño de Breeze**: 20, que es un glifo
  // sin fondo, no el círculo relleno de 34 de Yaru.
  const botones = page.locator(".botones-ventana button");
  await expect(botones).toHaveCount(3);
  expect(Math.round(await ancho(botones.first()))).toBe(20);
  expect(await estilo(botones.first(), "background-color")).toBe("rgba(0, 0, 0, 0)");
});

test("la ventana tiene las esquinas de Breeze y se puede arrastrar", async ({ page }) => {
  await enKde(page);

  // **El radio es el de Apolo**, que es el que el cliente ya ha visto en su
  // máquina: 5. El fuente de la decoración de Breeze daría 10
  // —`Frame_FrameRadius * smallSpacing()`— y eso lo decide verlo, no leerlo.
  //
  // **La sombra ya no se mira aquí**: desde el 2026-12-01 la dibuja GTK, fuera
  // de lo que la página ve (ADR 0074). Lo que sí tiene que seguir haciendo la
  // página es redondear sus esquinas, porque el marco de GTK no recorta el
  // webview. Que este número y el de la hoja de GTK no se separen lo vigila
  // `TestElRadioDelMarcoEsElMismoEnLasDosHojas`, en Go.
  expect(await estilo(page.locator(".ventana"), "border-radius")).toBe("5px");
  expect(await estilo(page.locator("body"), "padding-top")).toBe("0px");

  // Y la ventana se agarra por su cabecera. En GNOME esto estuvo declarado **al
  // revés** y el cliente no podía mover la ventana, así que se mide: lo que
  // decide es qué contesta la pieza donde se pulsa.
  const arrastrables = await page.evaluate(() =>
    [".lateral", ".herramientas", ".barra-titulo"].map((sel) => {
      const e = document.querySelector(sel);
      return e ? getComputedStyle(e).getPropertyValue("--wails-draggable").trim() : "(no está)";
    }),
  );
  expect(arrastrables).toEqual(["drag", "drag", "drag"]);
});

test("la regla general de botón no pisa a los botones compuestos", async ({ page }) => {
  await enKde(page);

  // La tercera vez que esto cuesta algo en este proyecto, y por eso va también
  // aquí: la regla general de la hoja pesa más que las variantes de la base, y
  // lo que lo cierra es el `(0,0,2)` de `:where(...) body button`, no una lista
  // de exclusiones. Con un botón de usar y tirar, que no depende de que la
  // pantalla tenga uno.
  const medido = await page.evaluate(() => {
    const donde = document.querySelector(".contenido") ?? document.body;
    const medir = (clase: string) => {
      const b = document.createElement("button");
      b.className = clase;
      b.textContent = "x";
      donde.append(b);
      const s = getComputedStyle(b);
      const r = { fondo: s.backgroundColor, alto: s.height, borde: s.borderTopWidth };
      b.remove();
      return r;
    };
    return { suelto: medir(""), compuesto: medir("abrir-proyecto") };
  });

  // El botón normal sí lo viste la hoja: 32 con su borde de Breeze…
  expect(medido.suelto.alto).toBe("32px");
  expect(medido.suelto.borde).toBe("1px");
  // …y la fila compuesta se queda con lo suyo.
  expect(medido.compuesto.fondo).toBe("rgba(0, 0, 0, 0)");
  expect(medido.compuesto.alto).not.toBe("32px");
});

test("las pestañas de Ajustes no dejan una fila coja", async ({ page }) => {
  await enKde(page);
  const pestanas = await enAjustes(page);

  // La misma regla que en los otros tres: antes de tirar un rótulo o un glifo la
  // fila se parte, y el reparto **no puede dejar una huérfana**, que se lee como
  // un fallo. Se cuenta por filas, agrupando por la y de cada pestaña.
  const filas = await pestanas.locator('[role="tab"]').evaluateAll((ts) => {
    const porFila = new Map<number, number>();
    for (const t of ts) {
      const y = Math.round(t.getBoundingClientRect().y);
      porFila.set(y, (porFila.get(y) ?? 0) + 1);
    }
    return [...porFila.values()];
  });

  expect(filas.length).toBeGreaterThan(0);
  if (filas.length > 1) {
    expect(Math.min(...filas), `el reparto deja una fila coja: ${filas.join(" + ")}`).toBeGreaterThan(1);
  }
});

test("los iconos son los de Breeze, con su dibujo intacto", async ({ page }) => {
  await enKde(page);

  // Se compara **el árbol que llega al DOM con el del módulo**: dice que lo que
  // se pinta es lo que se cosechó. Importa por la licencia —Breeze es LGPL-3.0,
  // y lo que se puede llevar dentro sin publicar nada es lo **no modificado**—.
  //
  // Lo que esto **no** dice es de dónde salió el dibujo: los dos lados vienen
  // del mismo fichero, así que mutar el módulo las deja a las dos en verde. Eso
  // lo contesta `TestLosIconosNativosNoSeHanAdaptado`, en Go, contra el SVG de
  // origen. Son dos preguntas distintas y hacen falta las dos.
  const esperado = ICONOS_BREEZE["ajustes"];
  const icono = page.locator(".lateral").getByRole("button", { name: "Ajustes", exact: true }).locator("svg.icono");
  await expect(icono).toHaveAttribute("viewBox", esperado.caja);

  const dibujado = await icono.evaluate((s) =>
    [...s.querySelectorAll("path")].map((p) => p.getAttribute("d")),
  );
  const delModulo: string[] = [];
  const recorrer = (n: { t: string; a?: Record<string, string>; h?: unknown[] }) => {
    if (n.t === "path" && n.a?.d) delModulo.push(n.a.d);
    (n.h ?? []).forEach((h) => recorrer(h as never));
  };
  esperado.nodos.forEach(recorrer);
  expect(dibujado).toEqual(delModulo);

  // Y 16 px, que es la reserva de `--icono`: la lección del `<svg>` sin
  // dimensiones que acabó midiendo doscientos.
  expect(await ancho(icono)).toBe(16);
});

test("en KDE no se mezclan los iconos de Breeze con los dibujados a mano", async ({ page }) => {
  await enKde(page);

  // **La fila de la barra lateral es donde se nota**: si unas secciones traen el
  // glifo del escritorio y otras el nuestro, se lee como un fallo. Las seis
  // secciones tienen su icono en Breeze, así que las seis tienen que venir de
  // ahí. Se comprueba por la caja: los nuestros son `0 0 18 18` y los de Breeze
  // declaran la suya.
  // **Se nombran las secciones**, no «todas las filas». La primera versión
  // recorría la barra entera y pasaba suelta y fallaba en la tanda completa: con
  // la bóveda abierta aparecen filas que las demás pruebas han dejado ahí, y una
  // de ellas lleva un icono de la casa. Eso no es un fallo del aspecto, es una
  // prueba que mide lo que haya al lado.
  //
  // Y la fila de **MCP** no entra a propósito: ahí va el símbolo oficial del
  // protocolo, que no es de ningún escritorio y es el mismo en los cuatro —lo
  // pidió así el cliente, porque un glifo inventado para un protocolo no lo
  // reconoce nadie—.
  const secciones = ["Cifrar", "Descifrar", "Generar", "Personal", "Proyectos", "Historial", "Ajustes"];
  const cajas: (string | null)[] = [];
  for (const nombre of secciones) {
    const icono = page.locator(".lateral").getByRole("button", { name: nombre, exact: true }).locator("svg.icono");
    cajas.push(await icono.first().getAttribute("viewBox"));
  }
  expect(cajas.length).toBe(secciones.length);

  const deBreeze = new Set(Object.values(ICONOS_BREEZE).map((i) => i.caja));
  for (const c of cajas) {
    expect(deBreeze.has(c ?? ""), `una fila lleva un icono que no es de Breeze (${c})`).toBe(true);
  }
});

/**
 * El doble clic en la cabecera maximiza, **en los dos escritorios de Linux**.
 *
 * Donde la cabecera hace de barra de título, ese gesto es del escritorio y lo
 * traía GTK; al dibujar nosotros el marco hay que ponerlo. Se escribió para
 * GNOME y al dárselo a KDE **se quedó con la condición de entonces**
 * —`esGnome() ? … : undefined`—, así que en Kubuntu el doble clic no hacía
 * nada. Lo vio el cliente, no una prueba: no había ninguna.
 *
 * Se mira **dónde va el gesto**, no qué pasa después: lo que maximiza es la
 * ventana de verdad, y aquí lo que puede romperse es que el manejador no esté.
 * Por eso se cuenta en un doble de `window.runtime`, que es a quien llama el
 * puente.
 */
for (const escritorio of ["gnome", "kde"] as const) {
  test(`el doble clic en la cabecera maximiza en ${escritorio}`, async ({ page }) => {
    await page.addInitScript(() => {
      const w = window as unknown as { runtime?: Record<string, unknown>; __veces?: number };
      w.__veces = 0;
      w.runtime = {
        ...(w.runtime ?? {}),
        WindowToggleMaximise: () => {
          w.__veces = (w.__veces ?? 0) + 1;
        },
        WindowIsMaximised: async () => false,
      };
    });
    await page.goto(`/?sistema=linux&escritorio=${escritorio}`);

    const cabecera = page.locator("header.herramientas").first();
    await expect(cabecera).toBeVisible();
    await cabecera.dblclick({ position: { x: 300, y: 12 } });

    expect(await page.evaluate(() => (window as unknown as { __veces?: number }).__veces)).toBe(1);
  });
}

/**
 * Las pestañas de Ajustes **se reparten el ancho y no se salen**.
 *
 * Las dos cosas que vio el cliente en Kubuntu con la 2.83.0, y las dos del mismo
 * sitio: la hoja de KDE le ponía `height` fijo a un botón que GNOME declara con
 * `height: auto` para apilar el glifo sobre el rótulo, así que el contenido
 * pedía 33 en una caja de 28 y el rótulo salía por debajo. Es la trampa de
 * redeclarar a medias una pieza que la hoja de debajo declara por su nombre.
 *
 * Se mide **lo que se ve**: que ninguna pestaña desborde su caja, y que entre
 * todas llenen la bandeja. Un `toBeVisible` pasaría con el rótulo fuera.
 */
test("las pestañas de Ajustes se reparten el ancho y ninguna se sale", async ({ page }) => {
  await page.goto("/?sistema=linux&escritorio=kde");
  await page.locator(".lateral nav button", { hasText: "Ajustes" }).click();

  const bandeja = page.locator(".contenido .segmentado:visible").first();
  await expect(bandeja).toBeVisible();
  await expect(bandeja.locator("button").first()).toBeVisible();

  const medido = await bandeja.evaluate((caja) => {
    const botones = [...caja.querySelectorAll("button")];
    return {
      cuantas: botones.length,
      seSalen: botones.filter((b) => b.scrollHeight > b.clientHeight).map((b) => b.textContent),
      filas: new Set(botones.map((b) => Math.round(b.getBoundingClientRect().top))).size,
      sobra:
        caja.getBoundingClientRect().width -
        botones.reduce((t, b) => t + b.getBoundingClientRect().width, 0),
    };
  });

  expect(medido.cuantas).toBeGreaterThan(4);
  expect(medido.seSalen).toEqual([]);
  // Una sola fila: con el glifo al lado del rótulo no caben y se parte en 5 + 1,
  // que es la «fila coja» que ya costó una ronda en Windows.
  expect(medido.filas).toBe(1);
  // Y llenan la bandeja: lo que sobra es sólo su relleno y sus huecos.
  expect(medido.sobra).toBeLessThan(24);
});
