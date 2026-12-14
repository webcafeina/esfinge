// **Cifrar y descifrar, una sola sección con un conmutador arriba.**
//
// Son el mismo componente parametrizado: cambia el rótulo del campo y el del botón.
// Maqueta de lo que sería mover eso a `App.tsx`: una fila menos en la barra lateral
// y un segmentado de dos encima de la tarjeta.
//
// **Las dos mitades van por separado, y eso no es estilo.** El guion se aplica en
// cada pantalla del recorrido, y la primera vez se lleva la fila de «Descifrar»; con
// las dos cosas dentro del mismo `if (cifrar && descifrar)`, a partir de la segunda
// pasada la condición ya no se cumple y **el conmutador no se montaba nunca más** —
// quedó puesto en el panel de la pantalla anterior, invisible aquí, y la captura
// enseñaba la barra lateral bien y la tarjeta sin conmutador. Lo dijo mirar la
// captura; la guarda del arnés pasó en verde porque sí lo encontró con alto, en el
// panel que no era.

// 1. La barra lateral: una fila con el nombre del gesto, no de una de sus mitades.
const lateral = document.querySelector(".lateral");
if (lateral) {
  const filas = [...lateral.querySelectorAll("nav button")];
  const cifrar = filas.find((b) => b.textContent.trim() === "Cifrar");
  const descifrar = filas.find((b) => b.textContent.trim() === "Descifrar");
  if (cifrar && descifrar) {
    for (const hijo of [...cifrar.childNodes]) {
      if (hijo.nodeType === 1 && !hijo.classList.contains("icono")) hijo.remove();
      if (hijo.nodeType === 3) hijo.remove();
    }
    const rotulo = document.createElement("span");
    rotulo.textContent = "Cifrar y descifrar";
    cifrar.append(rotulo);
    // **El botón, no su `li`**: las filas son botones sueltos dentro del `nav`.
    descifrar.remove();
  }
}

// 2. Y el conmutador, encima de la tarjeta de la pantalla que se esté mirando.
const panel = globalThis.elPanel();
if (panel && !panel.querySelector(".conmutador-cifrado")) {
  const activa = /Descifrar/.test(document.querySelector(".herramientas")?.textContent ?? "")
    ? "Descifrar"
    : "Cifrar";
  const barra = document.createElement("div");
  barra.className = "segmentado conmutador-cifrado";
  barra.setAttribute("role", "tablist");
  for (const nombre of ["Cifrar", "Descifrar"]) {
    const b = document.createElement("button");
    b.setAttribute("role", "tab");
    b.setAttribute("aria-selected", nombre === activa ? "true" : "false");
    b.textContent = nombre;
    barra.append(b);
  }
  panel.prepend(barra);
}
