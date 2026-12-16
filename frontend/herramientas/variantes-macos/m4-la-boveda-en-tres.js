// La pestaña Bóveda junta ajustes, dos trámites que se hacen una vez y borrarlo todo.
if (enAjustes("Bóveda")) {
  const p = panelDeAjustes();
  if (!p.querySelector("[data-m4]")) {
    const bloque = p.querySelector(".bloque");
    const traer = conTexto(p, "label", "Traer de otro gestor")?.closest(".grupo");
    esconder(traer);
    const nota = conTexto(bloque, ".ajuste .nota", "También la clave de recuperación");
    if (nota) nota.textContent = "También la clave de recuperación.";
    const gestor = nodo("select");
    for (const g of ["Dashlane", "Bitwarden", "1Password", "LastPass", "Chrome"]) gestor.append(nodo("option", "", g));
    const llaves = boton("Exportar…"); llaves.disabled = true;
    const t1 = tarjeta(
      filaDeAjuste({ titulo: "Traer de otro gestor", nota: "Si exporta varios ficheros, tráelos uno a uno.", control: [gestor, boton("Elegir…")] }),
      filaDeAjuste({ titulo: "Exportar la bóveda", nota: "Sale sin cifrar: bórrala al terminar.", control: boton("Exportar…") }),
      filaDeAjuste({ titulo: "Exportar las llaves de acceso", nota: "Todavía no tienes ninguna.", control: llaves }),
    );
    const t2 = tarjeta(
      filaDeAjuste({ titulo: "Borrar la bóveda", nota: "No hay vuelta atrás. Pide la contraseña maestra.", control: boton("Borrar…", "rojo") }),
    );
    const h = nodo("h3", "titulo-de-tarjeta", "Traer y exportar");
    h.dataset.m4 = "si";
    bloque.after(h, t1, t2);
  }
}
