// Crear la bóveda en dos pasos con nombre, y la clave de recuperación en grande.
const p = visible("#boveda-maestra, .clave-recuperacion")?.closest(".panel");
if (p && !p.querySelector(".cabeza-de-paso")) {
  const clave = p.querySelector(".clave-recuperacion");
  const cabeza = (n, t, d) => nodo("header", "cabeza-de-paso", `<span class="nota">Paso ${n} de 2</span><h2>${t}</h2><p class="entradilla">${d}</p>`);
  p.classList.add("centrada");
  if (!clave) {
    esconder(p.querySelector(".entradilla"), p.querySelector(":scope > .aviso"), p.querySelector(":scope > .nota"));
    p.prepend(cabeza(1, "Elige tu contraseña maestra", "Abre todo lo que guardes aquí. <strong>No se guarda en ninguna parte: nadie puede recuperarla.</strong>"));
    p.querySelector("button.principal").textContent = "Seguir";
  } else {
    esconder(p.querySelector("h2"), p.querySelector(".entradilla"));
    p.prepend(cabeza(2, "Apunta tu clave de recuperación", "Abre la bóveda si olvidas la contraseña maestra. <strong>Se enseña una sola vez</strong> y no se puede volver a pedir."));
    clave.classList.add("en-grande");
    const [esf, ...g] = clave.textContent.trim().split("-");
    clave.innerHTML = `<span class="prefijo">${esf}</span>` + g.map((x) => `<span>${x}</span>`).join("");
    [...p.querySelectorAll("button")].find((b) => b.textContent.trim() === "Copiar").classList.remove("principal");
    [...p.querySelectorAll("button")].find((b) => b.textContent.trim() === "Continuar").textContent = "Abrir mi bóveda";
  }
}
