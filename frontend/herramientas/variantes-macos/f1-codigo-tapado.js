// **El código de un solo uso, tapado como todo lo demás, con su «Ver».**
//
// La pregunta es la asimetría: en esta ficha la contraseña, el número de una tarjeta y
// el de un documento van bajo puntos suspensivos, y el segundo factor sale **a la
// vista** sin que nadie lo pida. Quien pase por detrás lee el código; y una bóveda
// abierta ya entrega la contraseña y el segundo factor a la vez, que es lo que la
// ADR 0025 dijo en voz alta.
//
// **Y entra con un argumento escrito en contra**, que está en el fuente de ese mismo
// componente: se enseña destapado a propósito porque caduca en treinta segundos y hay
// que poder teclearlo mirando la pantalla, que es lo que hace cualquier autenticador.
// Tapado, cada uso son dos gestos y el plazo corre mientras se pulsa.
const c = globalThis.bloqueDelCodigo && globalThis.bloqueDelCodigo();
if (c) {
  const cifras = c.cifras.textContent;
  c.cifras.dataset.verdadero = cifras;
  c.cifras.textContent = "••• •••";
  c.cifras.classList.add("secreto");
  const ver = document.createElement("button");
  ver.className = "discreto";
  ver.textContent = "Ver";
  // Delante de «Copiar», que es el orden que ya tiene una fila de secreto.
  if (c.copiar) c.copiar.parentNode.insertBefore(ver, c.copiar);
  else c.fila.appendChild(ver);
}
