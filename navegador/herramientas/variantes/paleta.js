// B · «Paleta de comandos». El panel ES el buscador.
//
// La idea: esto se abre, se elige y se cierra en tres segundos. Entonces lo que
// sobra es todo lo que no ayuda a elegir — la cabecera que dice dónde estás
// cuando acabas de pulsar ahí, el segundo renglón de cada fila y los tres botones
// que compiten con el nombre por el ancho. La acción es la fila.
document.querySelector("header")?.classList.add("solo-estado");

const buscador = document.querySelector(".buscador");
const main = document.querySelector("main");
if (buscador && main) main.prepend(buscador);

for (const fila of document.querySelectorAll("#lista li")) {
  fila.classList.add("renglon");
  // El usuario deja de ser un segundo renglón y pasa a ir detrás del nombre, en
  // gris: es lo que distingue dos cuentas del mismo sitio, no un dato aparte.
  const nombre = fila.querySelector(".nombre");
  const usuario = fila.querySelector(".usuario");
  if (nombre && usuario) {
    const cola = document.createElement("span");
    cola.className = "cola";
    cola.textContent = usuario.textContent;
    nombre.after(cola);
    usuario.remove();
  }
  // Y la tecla que lo haría, que es lo que sustituye al bloque de oro.
  const tecla = document.createElement("span");
  tecla.className = "tecla";
  tecla.textContent = "↵";
  fila.querySelector(".acciones")?.prepend(tecla);
}
