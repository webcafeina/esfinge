// Navegador y Agentes, con el canal ya puesto: lo que se usa a la vista y lo que se lee
// una vez, detrás de un botón.
const p = panelDeAjustes();
const bloque = p?.querySelector(".bloque");
if (enAjustes("Agentes") && !p.querySelector("[data-m6]")) {
  esconder(conTexto(bloque, ".nota", "Escucha en"), bloque.querySelector(".conectar"));
  const permiso = conTexto(bloque, "label", "Permiso de este equipo")?.parentElement;
  const registro = conTexto(bloque, "label", "Lo que ha salido de la bóveda")?.parentElement;
  esconder(permiso, registro);
  const f = filaDeAjuste({ titulo: "Conectar un programa", nota: "Claude Desktop, Claude Code, Cursor, VS Code y otros.", control: boton("Cómo se hace…") });
  f.dataset.m6 = "si";
  bloque.append(f, filaDeAjuste({ titulo: "Permiso de este equipo", nota: "Desde el 20 de octubre. Lo han usado Claude Desktop y Claude Code.", control: boton("Retirar") }));
  const apuntes = [
    ["Brevo", "Contraseña copiada · La aprobaste", "Claude Code", "Hace 30 min"],
    ["Cloudflare", "Código enseñado · Lo aprobaste", "Claude Desktop", "Hace 1 h"],
    ["Base de datos", "Contraseña, a un programa · No la aprobó nadie", "Servidor", "Hace 7 h"],
    ["GitHub", "Creada · No la aprobó nadie", "Claude Code", "Ayer"],
    ["Hacienda", "Contraseña copiada · La aprobaste", "Claude Desktop", "Ayer"],
  ];
  const t = tarjeta(...apuntes.map(([que, como, quien, cuando]) => {
    const c = nodo("span", "quien-y-cuando", `${quien}<br>${cuando}`);
    return filaDeAjuste({ titulo: que, nota: como, control: c });
  }));
  bloque.after(
    nodo("h3", "titulo-de-tarjeta", "Lo que ha salido de la bóveda"), t,
    nodo("p", "nota pie-de-tarjeta", "De tu bóveda; cada una tiene su registro. Se guarda noventa días."),
  );
}
if (enAjustes("Navegador") && !p.querySelector("[data-m6]")) {
  esconder(conTexto(bloque, ".nota", "Escucha en"), conTexto(bloque, ".nota", "Avisados:"));
  const llaves = conTexto(bloque, "label", "Usar tus llaves de acceso")?.closest(".ajuste");
  const f = filaDeAjuste({ titulo: "Conexión con Esfinge", nota: "Preparada en Google Chrome, Firefox y Brave.", control: boton("Detalles…") });
  f.dataset.m6 = "si";
  llaves.before(f);
}
