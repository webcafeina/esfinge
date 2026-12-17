// La bóveda cerrada, como una puerta: en el centro y con lo justo para abrirla.
const llave = visible("#boveda-llave");
const p = llave?.closest(".panel");
if (p && !p.querySelector(".puerta")) {
  const huella = p.querySelector(".dactilar-boton");
  const casilla = p.querySelector(".fila-ajuste");
  const aviso = [...p.querySelectorAll(".nota")].find((n) => n.textContent.includes("Permitir siempre"));
  const olvidada = p.querySelector('[aria-expanded="true"]');
  const ayuda = [...p.querySelectorAll(".nota")].find((n) => n.textContent.startsWith("Escribe arriba"));
  const cuenta = [...p.querySelectorAll("button.discreto")].some((b) => b.textContent.includes("otro equipo"));
  const c = nodo("div", "puerta");
  if (huella) c.append(huella.cloneNode(true), nodo("p", "o-bien", "<span>o</span>"));
  else {
    const m = nodo("div", "puerta-marca");
    m.innerHTML = "<svg xmlns=\"http://www.w3.org/2000/svg\" viewBox=\"60 101 905 905\" fill=\"currentColor\"\n     role=\"img\" aria-hidden=\"true\" focusable=\"false\">\n  <!-- Tocado y rostro, a trazo. El tocado, en dos trazos abiertos: ver arriba. -->\n  <g fill=\"none\" stroke=\"currentColor\" stroke-width=\"58\" stroke-linejoin=\"round\"\n     stroke-linecap=\"round\">\n    <path d=\"M512 150c-140 0-236 94-236 218v74l-62 228c-6 22 10 44 33 44h104l38-236M635 478l38 236h104c23 0 39-22 33-44l-62-228v-74c0-124-96-218-236-218\"/>\n    <path d=\"M512 232c-86 0-156 62-156 142v90c0 62 38 116 92 138v76c0 35 29 64 64 64s64-29 64-64v-76c54-22 92-76 92-138v-90c0-80-70-142-156-142z\"/>\n  </g>\n\n  <!-- Los ojos, macizos: dentro del rostro hueco son lo único que se lee en\n       pequeño, y son los que impiden que la cabeza parezca una capucha. -->\n  <path d=\"M424 386h48a16 16 0 0 1 0 32h-48a16 16 0 0 1 0-32z\"/>\n  <path d=\"M552 386h48a16 16 0 0 1 0 32h-48a16 16 0 0 1 0-32z\"/>\n\n  <!-- El ojal de la llave: lo que hace la herramienta, sin escribirlo. -->\n  <g transform=\"translate(0 40)\">\n    <path d=\"M512 754a54 54 0 1 0 0 108 54 54 0 1 0 0-108z\"/>\n    <path d=\"M484 840h56l14 106H470z\"/>\n  </g>\n</svg>\n";
    c.append(m, nodo("h2", "", "Tu bóveda está cerrada"));
  }
  const campo = nodo("div", "puerta-campo");
  campo.append(Object.assign(nodo("input"), { type: "password", placeholder: "Contraseña maestra" }), boton("Abrir", "principal"));
  c.append(campo);
  if (casilla) c.append(casilla.cloneNode(true));
  if (aviso) c.append(aviso.cloneNode(true));
  const pie = nodo("div", "puerta-pie");
  if (cuenta) pie.append(boton("La cambié en otro equipo", "discreto"));
  pie.append(boton("¿La has olvidado?", "discreto"));
  c.append(pie);
  if (olvidada && ayuda) c.append(ayuda.cloneNode(true));
  esconder([...p.children]);
  p.append(c);
  if (!huella) campo.querySelector("input").focus();
}
// Y la tarjeta que ofrece Touch ID, en dos frases.
const s = visible(".sugerencia");
if (s && !s.classList.contains("breve")) {
  s.classList.add("breve");
  const ps = [...s.querySelectorAll(".sugerencia-texto > p")];
  ps[0].innerHTML = "<strong>Abre esta bóveda con Touch ID</strong>";
  ps[1].innerHTML = "Protege de quien se siente delante de tu ordenador desbloqueado, no de un programa que corra en él. Al activarlo, macOS pide la contraseña del Mac: elige «Permitir siempre».";
  esconder(ps[2]);
}
