// **Una sola señal de tiempo, y el código en la misma fila que su rótulo.**
//
// Hoy ese bloque dice el tiempo **tres veces**: una barra de progreso, la frase «Vale
// 23 s más» y el propio código cambiando. Son cuatro líneas apiladas para un dato que
// se teclea en dos segundos, y en una ficha donde cada dato ocupa dos.
//
// Esta candidata lo deja en una fila: rótulo a la izquierda, las cifras grandes a la
// derecha con los segundos pegados, y el paso del tiempo contado **sólo por el anillo
// de al lado**. La barra y la nota se van. No cambia nada de lo que se dijo sobre
// enseñarlo destapado: cambia cuánto sitio ocupa decirlo.
const c = globalThis.bloqueDelCodigo && globalThis.bloqueDelCodigo();
if (c) {
  c.caja.classList.add("codigo-en-fila");
  const segundos = (c.nota?.textContent ?? "").replace(/\D+/g, "") || "30";
  if (c.nota) c.nota.remove();
  if (c.barra) c.barra.remove();
  const reloj = document.createElement("span");
  reloj.className = "codigo-reloj";
  reloj.textContent = `${segundos} s`;
  // Las cifras suben a la fila del rótulo, con el reloj detrás.
  c.fila.insertBefore(c.cifras, c.copiar ?? null);
  c.fila.insertBefore(reloj, c.copiar ?? null);
}
