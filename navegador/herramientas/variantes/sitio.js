// C · «Tarjeta de sitio». El sujeto es el sitio, no Esfinge.
//
// La idea: el monograma de cada fila es un apaño —la inicial de una cadena— y
// nosotros ya bajamos el icono de verdad de cada sitio. Si el sitio sube a la
// cabecera como ficha, cada fila se queda sólo con lo que distingue una cuenta
// de otra: el usuario.
const cab = document.querySelector("header");
const main = document.querySelector("main");
const lista = document.querySelector("#lista");
const filas = lista ? [...lista.querySelectorAll("li")] : [];

if (cab && main) {
  cab.classList.add("ficha");
  const cuantas = document.createElement("span");
  cuantas.className = "cuantas";
  cuantas.textContent = filas.length === 1 ? "1 cuenta" : `${filas.length} cuentas`;
  cab.querySelector(".cabecera")?.append(cuantas);
}

for (const fila of filas) {
  fila.classList.add("dentro-ficha");
  // El cuadro con la inicial sobra: el sitio ya está arriba y con su icono.
  fila.querySelector(".monograma")?.remove();
  // Y el nombre de la cuenta también, cuando repite el del sitio: lo que hace
  // falta leer es con qué usuario se entra.
  const nombre = fila.querySelector(".nombre");
  const usuario = fila.querySelector(".usuario");
  if (nombre && usuario && usuario.textContent.trim() && !usuario.classList.contains("sin-usuario")) {
    nombre.classList.add("secundario");
    fila.querySelector(".texto-cuenta")?.prepend(usuario);
  }
}
