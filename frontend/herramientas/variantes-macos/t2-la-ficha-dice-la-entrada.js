// Como la anterior en la lista, y **en una ficha el título es la entrada**, con la
// bóveda de antetítulo. Es lo que hace macOS 27 y lo que ya se decidió para los
// proyectos: lo que más se lee dice qué estás mirando, no en qué sección estás.
if (globalThis.enLaBoveda()) {
  const h2 = globalThis.laFicha();
  if (h2) {
    globalThis.tituloComo("Personal", h2.textContent.trim());
    h2.remove();
  } else {
    globalThis.tituloComo("Bóveda", "Personal");
  }
}
