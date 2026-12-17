const p = panelDeAjustes();
const e = p?.querySelector(".entradilla strong");
if (e && e.textContent.startsWith("solo")) e.textContent = "Solo" + e.textContent.slice(4);
const b = p && conTexto(p, "button", "Borrarla para siempre");
if (b) b.classList.replace("principal", "peligro");
