// La huella que hay que comparar, entera y en grupos que se puedan leer por teléfono.
const p = panelDeAjustes();
const grande = (v) => nodo("div", "huella-grande", v.trim().split("-").map((g) => `<span>${g}</span>`).join(""));
if (p && !p.querySelector(".huella-grande")) {
  p.querySelectorAll(".buzon li").forEach((li) => {
    const h = li.querySelector(".huella");
    if (!h) return;
    const acceso = li.textContent.includes("Acceso a");
    const nota = li.querySelector(".nota");
    const dicho = nodo("span", "nota", acceso
      ? "Dice ser <strong>marta@ejemplo.com</strong>. Podrás editarla. Su huella:"
      : "Una copia de una contraseña. La huella de quien la manda:");
    nota.before(dicho, grande(h.textContent));
    esconder(nota);
  });
  const codigos = [...p.querySelectorAll(".huella")].filter((h) => h.getBoundingClientRect().height > 0 && !h.closest(".buzon"));
  for (const h of codigos) {
    const parrafo = h.closest("p");
    if (parrafo?.textContent.startsWith("La tuya")) continue;
    if (parrafo && parrafo.textContent.trim() !== h.textContent.trim()) {
      // Dentro de una frase: la frase se parte en lo que es y lo que hay que hacer.
      parrafo.before(nodo("p", "nota", "Su huella:"), grande(h.textContent),
        nodo("p", "aviso", "<strong>Compárala con esa persona por otro camino</strong> antes de darle acceso: es lo único que prueba a quién van las contraseñas."));
      esconder(parrafo);
    } else {
      (parrafo ?? h).before(grande(h.textContent));
      esconder(parrafo ?? h);
    }
  }
}
