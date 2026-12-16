// La contraseña maestra y la clave de recuperación se van a Ajustes → Bóveda, que es
// donde ya están traer y exportar (ADR 0079).
//
// **Se esconde, no se quita**: el nodo es de React, y quitárselo revienta el repintado
// siguiente —pasó en la ronda 8—.
const panel = globalThis.visible(".contenido .panel");
for (const b of document.querySelectorAll(".contenido .botones > button")) {
  if (b.textContent.trim() === "Contraseña maestra y clave de recuperación") {
    b.parentElement.style.display = "none";
  }
}

// Y donde va a parar: una fila más, calcada de la de al lado.
const fila = [...(panel?.querySelectorAll("label, span, p") ?? [])]
  .find((e) => e.textContent.trim() === "Cerrar la bóveda sola")
  ?.closest(".ajuste");
if (fila && !document.querySelector("[data-maqueta-maestra]")) {
  const nueva = fila.cloneNode(true);
  nueva.dataset.maquetaMaestra = "si";
  const textos = [...nueva.querySelectorAll("*")].filter(
    (e) => e.children.length === 0 && e.textContent.trim() && !e.closest("select, button"),
  );
  if (textos[0]) textos[0].textContent = "Contraseña maestra";
  if (textos[1]) textos[1].textContent = "Cambiarla, o hacer una clave de recuperación nueva.";
  const boton = document.createElement("button");
  boton.textContent = "Cambiar…";
  nueva.querySelector("select")?.replaceWith(boton);
  fila.after(nueva);
}
