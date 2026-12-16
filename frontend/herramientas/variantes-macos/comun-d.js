// Lo que comparten las maquetas de Ajustes: una fila como las de la casa, hecha a mano.
// Lo que hay es de React, así que **se esconde, no se quita**.
globalThis.enAjustes = (pestana) =>
  !!globalThis.pestanaDeAjustes && globalThis.pestanaDeAjustes() === pestana;
globalThis.pestanaDeAjustes = () => {
  const t = [...document.querySelectorAll('.contenido .segmentado [role="tab"][aria-selected="true"]')]
    .find((e) => e.getBoundingClientRect().height > 0 && !e.closest(".bloque, .grupo"));
  return t?.dataset.antes ?? t?.textContent.trim();
};
globalThis.panelDeAjustes = () =>
  [...document.querySelectorAll(".contenido .panel")].find((e) => e.getBoundingClientRect().height > 0);
globalThis.esconder = (...es) => es.flat().forEach((e) => e && (e.style.display = "none"));
globalThis.nodo = (etiqueta, clase, texto) => {
  const e = document.createElement(etiqueta);
  if (clase) e.className = clase;
  if (texto) e.innerHTML = texto;
  return e;
};
globalThis.boton = (texto, clase) => nodo("button", clase, texto);
globalThis.filaDeAjuste = ({ titulo, nota, aviso, control }) => {
  const f = nodo("div", "ajuste con-control maqueta");
  f.append(nodo("label", "", titulo));
  if (control) {
    const c = nodo("div", "control-de-fila");
    c.append(...[control].flat());
    f.append(c);
  }
  const n = nodo("div", "notas-de-fila");
  if (nota) n.append(nodo("p", "nota", nota));
  if (aviso) n.append(nodo("p", "aviso", aviso));
  if (n.children.length) f.append(n);
  return f;
};
globalThis.tarjeta = (...filas) => {
  const t = nodo("section", "bloque");
  t.append(...filas);
  return t;
};
globalThis.conTexto = (raiz, sel, texto) =>
  [...raiz.querySelectorAll(sel)].find((e) => e.textContent.trim().startsWith(texto));
