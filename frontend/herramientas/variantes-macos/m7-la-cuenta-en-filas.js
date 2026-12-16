// La cuenta con la misma forma que el resto de Ajustes: qué es a la izquierda, qué se
// puede hacer a la derecha.
if (enAjustes("Cuenta")) {
  const p = panelDeAjustes();
  if (!p.querySelector("[data-m7]")) {
    const g = [...p.querySelectorAll(".grupo")];
    const cuenta = g.find((e) => e.textContent.startsWith("Cuenta y sincronización"));
    const equipos = g.find((e) => e.textContent.startsWith("Equipos con tu cuenta"));
    const datos = g.find((e) => e.textContent.startsWith("Tus datos en el servidor"));
    if (cuenta && equipos && datos) {
      const t1 = tarjeta(
        filaDeAjuste({ titulo: "nombre@ejemplo.com", nota: "Sincronizada hace 2 minutos. Sube cifrada: el servidor, en la UE, no puede leerla.", control: boton("Sincronizar ahora") }),
        filaDeAjuste({ titulo: "Dejar la cuenta en este equipo", nota: "Tu bóveda se queda aquí y deja de sincronizarse.", control: boton("Dejarla…") }),
      );
      t1.dataset.m7 = "si";
      const t2 = tarjeta(
        filaDeAjuste({ titulo: "MacBook Air", nota: "Este equipo" }),
        filaDeAjuste({ titulo: "Mac mini", nota: "Usado hace 5 horas", control: boton("Olvidar") }),
        filaDeAjuste({ titulo: "Chrome en el Mac mini", nota: "Usado hace 9 horas", control: boton("Olvidar") }),
      );
      const t3 = tarjeta(
        filaDeAjuste({ titulo: "Exportar los datos de la cuenta", nota: "Lo que tenemos de ti en el servidor.", control: boton("Exportar…") }),
        filaDeAjuste({ titulo: "Borrar la cuenta", nota: "Se borra del servidor. La bóveda de tus equipos se queda.", control: boton("Borrar…", "rojo") }),
      );
      cuenta.before(
        t1, nodo("h3", "titulo-de-tarjeta", "Equipos con tu cuenta"), t2,
        nodo("p", "nota pie-de-tarjeta", "Al olvidar uno tendrá que volver a entrar. Lo que ya tenga en su disco se queda allí, cifrado."),
        nodo("h3", "titulo-de-tarjeta", "Tus datos en el servidor"), t3,
      );
      esconder(cuenta, equipos, datos);
    }
  }
}
