// La maqueta de «Acerca de». Al escribirlo de verdad es marcado en los cuatro
// sistemas —el icono y la versión— que los otros tres esconden; y **toca la ADR 0082**,
// que quitó la marca de Ajustes: aquí vuelve como el icono de la aplicación en su
// ficha, que es donde lo lleva cualquier programa de Windows.
const panel = document.querySelector(".contenido .panel.ajustes:not([hidden])");
const tarjetas = panel ? [...panel.querySelectorAll(".ajuste")] : [];
const acerca = tarjetas.find((t) => t.querySelector("label")?.textContent?.includes("de Webcafeína"));
const version = tarjetas.find((t) => /^Esfinge \S+$/.test(t.querySelector("label")?.textContent?.trim() ?? ""));
if (acerca && version && !acerca.classList.contains("acerca-de")) {
  const numero = version.querySelector("label").textContent.trim().replace(/^Esfinge /, "");
  const licencias = acerca.querySelector(".nota");

  acerca.classList.add("acerca-de");
  acerca.classList.remove("elemento");
  const icono = document.createElement("img");
  icono.className = "icono-acerca";
  icono.src = "/favicon.png";
  icono.alt = "";
  acerca.prepend(icono);
  acerca.querySelector("label").textContent = "Esfinge";
  const deQuien = document.createElement("p");
  deQuien.className = "nota";
  deQuien.textContent = "De Webcafeína";
  licencias.replaceWith(deQuien);
  const v = document.createElement("span");
  v.className = "version-acerca";
  v.textContent = "Versión " + numero;
  acerca.append(v);

  // Buscar actualizaciones baja a la ficha, como su segundo renglón.
  version.classList.add("de-acerca");
  version.querySelector("label").textContent = "Actualizaciones";
  acerca.after(version);

  // Y las licencias, el tercero.
  const fila = document.createElement("div");
  fila.className = "ajuste con-control solo-informa de-acerca";
  const rotulo = document.createElement("label");
  rotulo.textContent = "Iconos";
  licencias.textContent = licencias.textContent.replace(/^Iconos sin modificar: /, "Sin modificar: ");
  fila.append(rotulo, licencias);
  version.after(fila);
}
