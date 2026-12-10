// Igual que la anterior, pero **el antetítulo es la clase** —«Credencial», «Nota
// segura»— en vez de la bóveda. Gana que la clase deja de estar huérfana en el
// cuerpo, debajo de la fila de acciones, donde hoy se lee como un rótulo suelto.
if (globalThis.enLaBoveda()) {
  const h2 = globalThis.laFicha();
  // La clase va en el párrafo **justo debajo** del nombre. Se coge por ahí y no por
  // `.nota`, que es una clase de media aplicación y en esta pantalla hay más de una.
  const h2Nota = h2 && h2.nextElementSibling;
  const nota = h2Nota && h2Nota.classList.contains("nota") ? h2Nota : null;
  if (h2) {
    globalThis.tituloComo(nota ? nota.textContent.trim() : "", h2.textContent.trim());
    h2.remove();
    if (nota) nota.remove();
  } else {
    globalThis.tituloComo("Bóveda", "Personal");
  }
}
