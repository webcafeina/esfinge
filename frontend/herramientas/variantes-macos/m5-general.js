// Apariencia (un control) y Actualizaciones (un interruptor y un botón) en «General», y
// con ellas la ficha del programa, que hoy está en Cuenta.
const arriba = [...document.querySelectorAll('.contenido .segmentado [role="tab"]')].filter((e) => e.getBoundingClientRect().height > 0 && !e.closest(".bloque, .grupo"));
const de = (n) => arriba.find((e) => (e.dataset.antes ?? e.textContent.trim()) === n);
const p = panelDeAjustes();
if (de("Cuenta") && !p.querySelector("[data-m5]")) {
  const enGeneral = enAjustes("Actualizaciones");
  const general = de("Actualizaciones");
  general.dataset.antes = "Actualizaciones";
  const icono = document.querySelector('.lateral button:has(.rotulo)') && [...document.querySelectorAll(".lateral button")].find((b) => b.textContent.trim() === "Ajustes")?.querySelector("svg");
  for (const n of [...general.childNodes].reverse()) if (n.nodeType === 3) { n.textContent = "General"; break; }
  const texto = [...general.querySelectorAll("*")].find((e) => e.children.length === 0 && e.textContent.trim() === "Actualizaciones");
  if (texto) texto.textContent = "General";
  if (icono) general.querySelector("svg")?.replaceWith(icono.cloneNode(true));
  general.style.order = "-1";
  esconder(de("Apariencia"));
  const ficha = p.querySelector(".ficha");
  esconder(ficha);
  const marca = nodo("span"); marca.dataset.m5 = "si"; marca.style.display = "none"; p.append(marca);
  if (enGeneral) {
    const carril = general.parentElement;
    esconder([...p.children].filter((e) => e !== carril && !e.contains(carril)));
    const tema = nodo("select");
    for (const t of ["El del sistema", "Claro", "Oscuro"]) tema.append(nodo("option", "", t));
    const interruptor = p.querySelector(".ajuste .interruptor").cloneNode(true);
    const t1 = tarjeta(
      filaDeAjuste({ titulo: "Aspecto", control: tema }),
      filaDeAjuste({ titulo: "Avisarme cuando haya una versión nueva", nota: "Mira una vez al día. No sale nada de tu bóveda.", control: interruptor }),
      filaDeAjuste({ titulo: `Esfinge ${document.querySelector(".lateral .version")?.textContent ?? ""}`, nota: "Se miró por última vez hace una hora.", control: boton("Buscar ahora") }),
    );
    const h = nodo("h3", "titulo-de-tarjeta", "Acerca de");
    const t2 = tarjeta(
      filaDeAjuste({ titulo: "Esfinge, de Webcafeína", nota: "Iconos sin modificar: Fluent System Icons, de Microsoft (MIT); Yaru, de Canonical (CC BY-SA 4.0); Breeze, de KDE (LGPL-3.0)." }),
    );
    p.append(t1, h, t2);
  }
}
