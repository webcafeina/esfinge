// **Traer y exportar se van de la bóveda, a Ajustes → Bóveda.**
//
// La pregunta que contesta es la de arriba de todo: ¿esto es parte de la bóveda, o es
// una tarea de administración que está aquí por costumbre? Lo que vive en esta
// pantalla se usa a diario; traer de otro gestor se hace **una vez en la vida del
// programa**, y exportar en claro, casi nunca y con un aviso de por medio.
//
// Y ya hay precedente dentro de la casa: la contraseña maestra, la clave de
// recuperación, el borrado de la bóveda y el permiso de los agentes **ya están en
// Ajustes**, y nadie los echa de menos aquí.
//
// Deja un rastro en la pantalla a propósito: una línea que dice dónde está. Quitarlo
// sin decir nada haría que quien lo busque no lo encuentre, que es el fallo de «la
// pantalla existe y está donde no se mira».
if (globalThis.enLaBoveda && globalThis.enLaBoveda()) {
  const grupo = globalThis.grupoDeTraer();
  if (grupo) {
    const nota = document.createElement("p");
    nota.className = "nota";
    nota.textContent = "Traer de otro gestor y exportar están en Ajustes → Bóveda.";
    grupo.parentNode.insertBefore(nota, grupo);
    grupo.remove();
  }
}
