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

// Reescribir el título de la barra de herramientas: antetítulo pequeño encima y el
// título debajo, que es la anatomía que ya existe para un proyecto abierto desde el
// 2026-10-02 —antetítulo «Proyecto», nombre en el `<h1>`—. Lo que se decide en esta
// ronda es si esa misma anatomía vale para la bóveda y para una ficha.
globalThis.tituloComo = (antetitulo, titulo) => {
  const caja = document.querySelector(".herramientas .titulo");
  if (!caja) return;
  const h1 = caja.querySelector("h1");
  caja.querySelectorAll(".antetitulo").forEach((e) => e.remove());
  if (antetitulo) {
    const p = document.createElement("span");
    p.className = "antetitulo";
    p.textContent = antetitulo;
    caja.insertBefore(p, h1);
  }
  if (titulo) h1.textContent = titulo;
};

// **Sólo se toca el título cuando se está en la bóveda.** Un guion que lo reescriba
// siempre dejaría «Cifrar» diciendo otra cosa, y entonces la captura del marco
// enseñaría una candidata que nadie ha propuesto. Se mira la fila marcada, no la
// pantalla, porque es lo único que hay en el DOM que diga dónde se está.
globalThis.enLaBoveda = () => {
  const activa = document.querySelector('.lateral nav button[aria-current="page"] .rotulo');
  return !!activa && activa.textContent.trim().startsWith("Personal");
};

// La ficha de una entrada, si es lo que hay delante. La lista y la ficha son la misma
// sección, así que distinguirlas es mirar el contenido.
//
// **No hay ninguna clase `.ficha`**: la caja de una entrada es un `.panel`, como media
// aplicación. Lo que identifica una ficha es su `<h2>`, que es el nombre de la entrada
// —la lista no tiene ninguno—. La primera versión de esto preguntaba por `.ficha` y
// **no encontraba nada sin dar error**, así que la candidata se caía a su caso de
// reserva y la captura salía igual que la de al lado.
globalThis.laFicha = () => document.querySelector(".contenido h2");
