// A · «Una cuenta, no una lista». Rehace el DOM del panel ya cargado.
//
// La idea: el panel casi siempre contesta una sola pregunta —«entra con ésta»—, y
// hoy la contesta con una lista de iguales donde la primera no pesa más que la
// sexta. Aquí la primera es la pantalla, y las demás son un renglón que se abre.
const lista = document.querySelector("#lista");
const filas = lista ? [...lista.querySelectorAll("li")] : [];

// La cabecera deja de gastar un renglón en decir dónde estás y otro en la marca:
// se queda en una línea con el sitio y el estado.
const cab = document.querySelector("header");
if (cab) cab.classList.add("tira");

if (filas.length) {
  const principal = filas[0];
  principal.classList.add("principal");

  // La acción deja de competir por el ancho de la fila: se la queda entera.
  const acciones = principal.querySelector(".acciones");
  const rellenar = principal.querySelector(".rellenar");
  if (acciones && rellenar) {
    const pie = document.createElement("div");
    pie.className = "pie-principal";
    pie.append(rellenar, acciones);
    principal.append(pie);
  }

  // Y las demás se recogen detrás de un renglón que dice cuántas son.
  const resto = filas.slice(1);
  if (resto.length) {
    const caja = document.createElement("div");
    caja.className = "resto";
    const abrir = document.createElement("button");
    abrir.className = "abrir-resto";
    abrir.type = "button";
    abrir.textContent = `Otras ${resto.length} cuentas de este sitio`;
    const dentro = document.createElement("div");
    dentro.className = "dentro-resto";
    // **Recogido con pocas, abierto con muchas**, y eso no es una excepción para la
    // captura: las dos caras de esta anatomía son la pantalla corta y lo que hay
    // detrás del renglón, y con una sola captura por estado no se ven las dos. Con
    // tres cuentas se ve lo primero; con siete, lo segundo.
    dentro.hidden = resto.length < 4;
    // El buscador vive aquí: lo que se busca es «todo lo demás», no la que ya está.
    const buscador = document.querySelector(".buscador");
    if (buscador) dentro.append(buscador);
    for (const f of resto) {
      f.classList.add("compacta");
      dentro.append(f);
    }
    abrir.addEventListener("click", () => {
      dentro.hidden = !dentro.hidden;
      abrir.setAttribute("aria-expanded", String(!dentro.hidden));
    });
    caja.append(abrir, dentro);
    lista.after(caja);
  }
} else {
  // Sin cuentas de este sitio, el estado vacío **es** el buscador: hoy ahí hay una
  // lupa dibujada que no busca nada, que es prometer algo que no está.
  const estado = document.querySelector(".estado");
  const buscador = document.querySelector(".buscador");
  if (estado && buscador) estado.prepend(buscador);
}
