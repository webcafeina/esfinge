// **Quita la regla que hoy esconde lo que acompaña a la lista** cuando hay una entrada
// abierta (`sistema-windows.css`: «Aquí una entrada sigue ocupando la pantalla entera»).
// Una hoja no puede deshacer un `display: none` sin saber qué había debajo, y al
// escribirlo de verdad esa regla se borra: esto es borrarla. La hoja de la candidata
// la repone sólo para la ventana estrecha, que se queda como hoy.
const esLaQueEsconde = (r) =>
  r.selectorText &&
  r.selectorText.includes('data-sistema="windows"') &&
  r.selectorText.includes(".panel:has(> .con-ficha)") &&
  r.selectorText.includes(":not(.con-ficha)") &&
  !r.selectorText.includes("data-ventana") &&
  r.style.display === "none";
const barrer = (hoja) => {
  let reglas;
  try {
    reglas = hoja.cssRules;
  } catch {
    return;
  }
  for (let i = reglas.length - 1; i >= 0; i--) {
    const r = reglas[i];
    if (r.styleSheet) barrer(r.styleSheet);
    else if (r.cssRules && !r.selectorText) barrer(r);
    else if (esLaQueEsconde(r)) hoja.deleteRule(i);
  }
};
for (const hoja of document.styleSheets) barrer(hoja);
document.documentElement.dataset.alLado = "si";
