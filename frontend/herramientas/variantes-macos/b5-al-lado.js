// **Lista y ficha, una al lado de la otra**, que es lo que hace Contraseñas de macOS
// —y Mail, y Contactos—: la lista se queda a la vista y la ficha ocupa el resto.
//
// Maqueta de un marcado que hoy no existe: `.contenido` pasa a ser dos columnas.
if (globalThis.enLaBoveda && globalThis.enLaBoveda()) {
  globalThis.guardarLaLista();
  const panel = globalThis.panelDeLaFicha();
  const esFicha = globalThis.esLaFicha();

  if (esFicha && globalThis.__listaGuardada && panel) {
    const dos = document.createElement("div");
    dos.className = "dos-columnas";

    const izquierda = document.createElement("div");
    izquierda.className = "columna-lista";
    izquierda.innerHTML = globalThis.__listaGuardada;
    // La entrada abierta va marcada: sin eso, la lista de al lado no dice cuál se
    // está mirando y las dos columnas se leen como dos cosas sin relación.
    const abierta = globalThis.visible(".contenido h2")?.textContent?.trim();
    // **Por el nombre exacto y no por `includes`**: en la bóveda de las pruebas
    // conviven «Brevo claro» y «Brevo oscuro», y una comparación por contenido
    // marcaba las dos. Una lista maestra que dice que estás en dos sitios a la vez
    // no es una candidata, es un error de maqueta.
    let yaMarcada = false;
    for (const li of izquierda.querySelectorAll("li")) {
      const nombre = li.querySelector(".nombre")?.textContent?.trim();
      // **Sólo la primera que case.** La bóveda de las pruebas acumula entradas entre
      // tandas, así que puede haber dos con el mismo nombre; marcando las dos, la
      // maqueta dice que estás en dos sitios a la vez y parece un fallo del patrón.
      if (!yaMarcada && abierta && nombre === abierta) {
        li.dataset.elegida = "si";
        yaMarcada = true;
      }
    }

    const derecha = document.createElement("div");
    derecha.className = "columna-ficha";

    panel.parentNode.insertBefore(dos, panel);
    dos.append(izquierda, derecha);
    derecha.append(panel);

    // Y las acciones suben a la barra de herramientas, que es donde macOS las pone
    // cuando hay dos columnas: la ficha ya no es una pantalla, es un panel.
    const a = globalThis.accionesDeLaFicha();
    const herramientas = document.querySelector(".herramientas");
    if (a && herramientas) {
      a.volver?.remove();
      const hueco = document.createElement("div");
      hueco.className = "acciones-arriba";
      hueco.append(...a.barra.querySelectorAll("button"));
      herramientas.append(hueco);
      a.barra.remove();
    }
  }
}
