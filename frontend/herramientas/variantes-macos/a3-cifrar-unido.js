// Cifrar y descifrar son el mismo componente parametrizado: cambia el rótulo del
// campo y el del botón. Esta maqueta los deja en una fila y quita la otra, para
// ver si siete filas se leen mejor que ocho. **Lo que se pierde está en el
// catálogo**, no aquí: el atajo directo a cada una y que el menú las nombre.
const cifrar = globalThis.filaLateral("Cifrar");
const descifrar = globalThis.filaLateral("Descifrar");
if (cifrar && descifrar) {
  cifrar.querySelector(".rotulo").textContent = "Cifrar y descifrar";
  descifrar.remove();
}
