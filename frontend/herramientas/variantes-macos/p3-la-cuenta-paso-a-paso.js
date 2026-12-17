// Crear y recuperar la cuenta: una cosa por pantalla, y en qué paso vas.
const a = document.querySelector(".portada .asistente");
const titulo = a?.querySelector("h1")?.textContent ?? "";
if (a && !a.querySelector(".pasos") && /Crear una cuenta|Recuperar/.test(titulo)) {
  const recupera = titulo.startsWith("Recuperar");
  const correo = !!a.querySelector("#cuenta-correo");
  const nombres = recupera ? ["Correo", "Clave", "Contraseña"] : ["Correo", "Código", "Contraseña"];
  const en = correo ? 0 : 2;
  a.querySelector(".asistente-cabeza").after(
    nodo("ol", "pasos", nombres.map((n, i) => `<li class="${i < en ? "hecho" : i === en ? "actual" : ""}"><b>${i < en ? "✓" : i + 1}</b>${n}</li>`).join("")),
  );
  if (!correo) {
    const codigo = a.querySelector("#cuenta-codigo, #recuperar-codigo");
    esconder(codigo.parentElement, a.querySelector("#recuperar-clave")?.parentElement);
    const h = a.querySelector("h1"), e = a.querySelector(".entradilla");
    h.textContent = recupera ? "Pon una contraseña nueva" : a.querySelector("#cuenta-maestra-nueva") ? "Hace falta una contraseña más fuerte" : "Elige tu contraseña maestra";
    e.textContent = recupera ? "Tus otros equipos la pedirán al volver a entrar." : "Tu bóveda cifrada vive también en el servidor, y esto es lo único que la protege.";
    a.querySelectorAll(":scope > .aviso").forEach((x) => esconder(x));
    const nueva = a.querySelector("#cuenta-maestra-nueva");
    if (nueva) {
      const vieja = a.querySelector("#cuenta-maestra");
      let v = vieja; while (v.parentElement && !v.parentElement.classList.contains("grupo")) v = v.parentElement;
      esconder(v, a.querySelector(".grupo .aviso"));
      e.textContent = "La de ahora no llega a «Buena». Con cuenta, la bóveda cifrada vive también en el servidor y esto es lo único que la protege. La nueva abrirá las dos.";
    } else a.querySelectorAll(".medidor + .nota").forEach((n) => (n.textContent += " · con cuenta hace falta al menos «Buena»"));
  }
}
