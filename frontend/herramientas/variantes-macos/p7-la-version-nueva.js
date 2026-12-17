// La banda de versión nueva, al tamaño del resto y con lo que cambia a un clic.
const n = document.querySelector(".novedad");
if (n && !n.classList.contains("clara")) {
  n.classList.add("clara");
  const dice = n.querySelector(".dice > span");
  const t = dice.textContent.trim();
  if (t.startsWith("Hay una versión")) {
    dice.innerHTML = "<strong>Esfinge 2.92.0</strong> ya se puede descargar.";
    const b = n.querySelector("button.discreto");
    b.before(boton("Qué cambia", "discreto"));
  } else if (t.startsWith("Descargando")) dice.innerHTML = "<strong>Descargando Esfinge 2.92.0</strong> · 0 %";
  else dice.innerHTML = "<strong>Esfinge 2.92.0 está lista.</strong> Se cerrará un momento y volverá a abrirse.";
}
