// Ayudas de la Tanda B. Se inyectan con `comun.js`, que es quien las usa.

// **Todo lo que se busque aquí se acota a lo visible, y no es una precaución.** Las
// secciones de Esfinge **se esconden, no se desmontan** (desde la 2.9.0), así que en
// `.contenido` conviven los paneles de Cifrar, de Descifrar y de la bóveda a la vez:
// un `querySelector(".contenido .panel")` devuelve **el primero del documento**, que
// casi nunca es el que se está mirando. La primera versión de la candidata de las dos
// columnas montó la lista dentro de un contenedor con `display: none` — y la captura
// salió enseñando la ficha de hoy, con las acciones movidas y sin lista, o sea una
// candidata a medias que parecía una decisión. Lo dijo medir la caja del padre.
globalThis.visible = (sel) =>
  [...document.querySelectorAll(sel)].find((e) => e.getBoundingClientRect().height > 0) ?? null;

// ¿Lo que hay delante es la ficha de una entrada? Un `h2` visible que no sea el
// editor, que trae su propio campo de título.
globalThis.esLaFicha = () => !!globalThis.visible(".contenido h2") && !globalThis.visible("#boveda-titulo");

// El panel de la ficha, sacado **de su `h2`** y no buscado por su clase: así no hay
// forma de coger el de otra pantalla.
globalThis.panelDeLaFicha = () => globalThis.visible(".contenido h2")?.closest(".panel") ?? null;

// **La lista hay que guardarla al pasar por ella.** Al abrir una entrada, la ficha
// *sustituye* a la lista en `.contenido`: no está escondida, no está en el DOM. Así
// que una candidata que quiera enseñar las dos a la vez tiene que haberse quedado con
// ella antes, y el recorrido pasa por la lista justo antes de la ficha. Sobrevive
// porque entre esos dos pasos no hay recarga; si alguien mete una, esto se queda a
// cero y la candidata sale sin lista, que se ve a la primera.
globalThis.guardarLaLista = () => {
  const lista = globalThis.visible(".lista-boveda");
  if (lista) globalThis.__listaGuardada = lista.outerHTML;
};

// Los botones de una ficha, por su rótulo. Devuelve lo que encuentre: una llave o un
// dato personal no tienen los mismos.
globalThis.accionesDeLaFicha = () => {
  const barra = globalThis.visible(".contenido .boveda-barra");
  if (!barra) return null;
  const de = (t) => [...barra.querySelectorAll("button")].find((b) => b.textContent.trim() === t);
  return { barra, volver: de("← Volver"), editar: de("Editar"), borrar: de("Borrar") };
};

// Un campo de la ficha: su rótulo y su valor. `Dato` y `Secreto` pintan lo mismo por
// fuera, así que se leen igual.
globalThis.camposDeLaFicha = () =>
  [...(globalThis.panelDeLaFicha()?.querySelectorAll(".grupo > *") ?? [])]
    .map((fila) => {
      const rotulo = fila.querySelector("label, .etiqueta, dt, strong, p");
      return { fila, rotulo };
    })
    .filter((c) => c.rotulo);

// --- Ronda 6 -----------------------------------------------------------------

// El bloque de traer y exportar, por **su rótulo** y no por su posición: debajo de la
// lista hay dos `.grupo` y media galería consiste en moverlos.
globalThis.grupoDeTraer = () =>
  [...document.querySelectorAll(".contenido .grupo")].find(
    (g) =>
      g.getBoundingClientRect().height > 0 &&
      (g.querySelector("label")?.textContent ?? "").trim() === "Traer de otro gestor",
  ) ?? null;

// La nota del total de entradas, que es el pie de la lista y el sitio donde dos
// candidatas quieren colgar algo.
globalThis.notaDelTotal = () =>
  [...document.querySelectorAll(".contenido .nota")].find(
    (n) => n.getBoundingClientRect().height > 0 && /en total/.test(n.textContent),
  ) ?? null;

// El bloque del código de un solo uso dentro de una ficha, con sus piezas sueltas:
// la fila del rótulo, las cifras, la barra de progreso y la nota de los segundos.
// **Tres de ellas dicen el tiempo**, que es justo lo que esta ronda pregunta.
globalThis.bloqueDelCodigo = () => {
  const cifras = globalThis.visible(".contenido .dato.codigo-unico");
  if (!cifras) return null;
  const caja = cifras.closest(".dato-fila");
  return {
    caja,
    cifras,
    fila: caja.querySelector(".fila"),
    rotulo: caja.querySelector("label"),
    barra: caja.querySelector(".barra-progreso"),
    nota: [...caja.querySelectorAll(".nota")].find((n) => /\bs más/.test(n.textContent)) ?? null,
    copiar: [...caja.querySelectorAll("button")].find((b) => b.textContent.trim() === "Copiar"),
  };
};

// Un botón discreto que despliega, como el de «Exportar las llaves de acceso…» y el
// de «Seguridad»: **el idioma que la pantalla ya tiene** para algo que ocupa sitio y
// se usa una vez al año. Se monta a mano porque una maqueta no puede llamar a React.
globalThis.tiradorDiscreto = (texto) => {
  const caja = document.createElement("div");
  caja.className = "botones";
  const b = document.createElement("button");
  b.className = "discreto";
  b.textContent = texto;
  caja.appendChild(b);
  return caja;
};

/**
 * **El panel que se está mirando** (ronda 8).
 *
 * `.contenido .panel:not([hidden])` **no vale**: el `hidden` lo lleva el envoltorio
 * de la sección, no el `.panel` de dentro, así que ese selector caza el primero del
 * documento —que suele ser uno escondido— y la candidata hace su trabajo donde no se
 * ve. Las cuatro candidatas de la Tanda C nacieron con ese fallo y lo cazaron las
 * guardas del arnés: «pinta X y mide 0 de alto».
 */
globalThis.elPanel = () => globalThis.visible(".contenido .panel");
