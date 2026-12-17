// Fallos: el ojo que faltaba, el segundo clic de vaciar y la banda que no se cierra.
const llave = document.querySelector("#boveda-llave");
if (llave && visible("#boveda-llave") && !llave.parentElement.querySelector(".ojo")) {
  const c = nodo("div", "campo-con-ojo");
  llave.before(c);
  c.append(llave, nodo("button", "ojo", '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M2.5 12S6 5.5 12 5.5 21.5 12 21.5 12 18 18.5 12 18.5 2.5 12 2.5 12Z"/><circle cx="12" cy="12" r="3"/></svg>'));
  const abriendo = [...document.querySelectorAll("button.principal")].find((b) => b.textContent.trim() === "Abriendo…");
  if (abriendo) abriendo.textContent = "Abrir la bóveda";
  if (!document.querySelector(".dactilar-boton")) llave.focus();
}
const vaciar = [...document.querySelectorAll(".contenido button")].find((b) => b.textContent.trim() === "Vaciar historial" && !b.disabled);
if (vaciar && visible(".historial")) {
  vaciar.textContent = "Sí, vaciarlo";
  vaciar.classList.add("armado");
  vaciar.after(boton("Cancelar", "discreto"));
}
const lista = [...document.querySelectorAll(".novedad button")].find((b) => b.textContent.trim() === "Instalar y reiniciar");
if (lista && !lista.nextElementSibling) lista.after(boton("Luego", "discreto"));
