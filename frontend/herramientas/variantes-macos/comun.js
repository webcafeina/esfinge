// Lo que comparten las maquetas: encontrar una fila de la barra lateral por su
// rótulo. **Por el rótulo y no por su posición**, porque media galería consiste
// precisamente en cambiar el orden.
globalThis.filaLateral = (texto) =>
  [...document.querySelectorAll(".lateral nav button")].find(
    (b) => (b.querySelector(".rotulo")?.textContent ?? "").trim() === texto,
  );

// Agrupar la barra lateral con cabeceras, que es la anatomía que el cliente eligió
// el 2026-12-10. Lo que queda por decidir es **cómo se llama el primer grupo**, así
// que eso entra por parámetro y lo demás es igual en todas las candidatas.
//
// **Y el Historial va con las herramientas, no con las bóvedas.** Registra lo que
// hacen Cifrar y Descifrar; la bóveda no escribe en él nunca, que es regla absoluta
// del proyecto —`credenciales-dashlane.csv` ahí sería una señal de tráfico—. En la
// primera maqueta estaba arriba y era un error que se vio mirando la captura.
globalThis.agrupar = (nombrePrimero, renombrarBoveda) => {
  const arriba = document.querySelector('.lateral nav[aria-label="Secciones"]');
  const cabecera = (texto) => {
    const p = document.createElement("p");
    p.className = "grupo-lateral";
    p.textContent = texto;
    return p;
  };
  const grupos = [
    [nombrePrimero, ["Bóveda", "Proyectos"]],
    ["Herramientas", ["Cifrar", "Descifrar", "Generar", "Historial"]],
  ];
  for (const [nombre, filas] of grupos) {
    arriba.appendChild(cabecera(nombre));
    for (const f of filas) {
      const b = globalThis.filaLateral(f);
      if (b) arriba.appendChild(b);
    }
  }
  if (renombrarBoveda) {
    const b = globalThis.filaLateral("Bóveda");
    if (b) b.querySelector(".rotulo").textContent = renombrarBoveda;
  }
};
