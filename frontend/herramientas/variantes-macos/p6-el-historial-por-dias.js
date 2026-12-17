// Agrupado por días, con lo que se hizo en un dibujo y vaciar arriba.
const u = visible(".contenido .historial");
const p = u?.closest(".panel");
if (p && !p.querySelector(".por-dias")) {
  const cifrado = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><rect x="5" y="11" width="14" height="9" rx="2"/><path d="M8 11V8a4 4 0 0 1 8 0v3"/></svg>';
  const descifrado = cifrado.replace("a4 4 0 0 1 8 0v3", "a4 4 0 0 1 7.6-1.7");
  const c = nodo("div", "por-dias");
  const barra = nodo("div", "barra-historial");
  barra.append(nodo("p", "nota", "Qué fichero y cuándo. Nunca el contenido ni la clave."), boton("Vaciar…"));
  c.append(barra);
  const hoy = new Date(); const ayer = new Date(Date.now() - 864e5);
  const dm = (d) => `${d.getDate()}/${d.getMonth() + 1}`;
  let grupo = "", lista;
  for (const li of u.children) {
    const [accion, ...resto] = li.children[0].textContent.split(" · ");
    const [dia, hora] = li.querySelector(".cuando").textContent.split(", ");
    const [d, m] = dia.split("/").map(Number);
    const nombre = dia.replace(/^0/, "") === dm(hoy) ? "Hoy" : `${d}/${m}` === dm(ayer) ? "Ayer" : new Date(2026, m - 1, d).toLocaleDateString("es-ES", { day: "numeric", month: "long" });
    if (nombre !== grupo) { grupo = nombre; lista = nodo("ul", "historial"); c.append(nodo("h3", "titulo-de-tarjeta", nombre), lista); }
    lista.append(nodo("li", "", `<span class="que">${accion === "Cifrado" ? cifrado : descifrado}</span><span class="nombre" title="">${resto.join(" · ")}</span><span class="cuando">${accion} · ${hora}</span>`));
  }
  const donde = [...p.querySelectorAll(".nota")].find((n) => n.textContent.startsWith("Se guarda en"));
  if (donde) c.append(donde.cloneNode(true));
  esconder([...p.children]);
  p.append(c);
}
