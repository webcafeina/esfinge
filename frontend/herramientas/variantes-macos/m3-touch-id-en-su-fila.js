// Touch ID: cinco líneas sueltas debajo de la fila, cuando las demás llevan la suya dentro.
if (enAjustes("Bóveda")) {
  const p = panelDeAjustes();
  const fila = conTexto(p, "label", "Abrir la bóveda con")?.closest(".ajuste");
  if (fila && !p.querySelector("[data-m3]")) {
    let e = fila.nextElementSibling;
    while (e && e.matches("p")) { esconder(e); e = e.nextElementSibling; }
    const nueva = filaDeAjuste({
      titulo: "Abrir la bóveda con Touch ID",
      nota: "Al activarlo, macOS pide la contraseña del Mac: elige «Permitir siempre».",
      aviso: "Protege de quien se siente delante de tu ordenador desbloqueado, no de un programa que corra en él.",
      control: fila.querySelector(".interruptor").cloneNode(true),
    });
    nueva.dataset.m3 = "si";
    fila.after(nueva);
    esconder(fila);
  }
}
