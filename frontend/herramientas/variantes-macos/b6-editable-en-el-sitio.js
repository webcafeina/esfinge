// **No hay editor: la ficha es el editor.** Los valores son campos desde el primer
// momento y lo que se escribe se guarda al salir del campo, como hace Contactos.
//
// La pega va dicha en el catálogo y no es pequeña: en un gestor de contraseñas,
// tocar sin querer el campo equivocado cambia un secreto, y el historial de
// contraseñas anteriores existe justamente porque eso pasa.
if (globalThis.enLaBoveda && globalThis.enLaBoveda()) {
  const esFicha = globalThis.esLaFicha();
  if (esFicha) {
    for (const { fila } of globalThis.camposDeLaFicha()) {
      // El valor es el último nodo de texto con contenido de la fila. Los secretos
      // salen con puntos y se dejan como están: lo que se edita es lo que se ve.
      const textos = [...fila.querySelectorAll("p, span, div")].filter(
        (e) => e.children.length === 0 && e.textContent.trim(),
      );
      const valor = textos[textos.length - 1];
      if (!valor || valor.closest("button")) continue;
      const campo = document.createElement("input");
      campo.type = "text";
      campo.value = valor.textContent.trim();
      campo.className = "campo-en-el-sitio";
      valor.replaceWith(campo);
    }
    // Y se va «Editar», que es lo que esta candidata propone: un solo estado.
    const a = globalThis.accionesDeLaFicha();
    a?.editar?.remove();
  }
}
