// Quién tiene acceso, como pantalla propia y no dentro de una fila de la lista.
const p = panelDeAjustes();
const viejo = p?.querySelector(".el-acceso");
if (viejo && !p.querySelector(".acceso-aparte")) {
  const dando = !!viejo.querySelector("#acceso-permiso");
  const c = nodo("div", "acceso-aparte");
  const persona = (correo, permiso) =>
    filaDeAjuste({ titulo: correo, control: [nodo("span", "permiso", permiso), boton("Quitar…")] });
  c.append(nodo("div", "boveda-barra", "<button>← Proyectos</button>"), nodo("h2", "", "Quién tiene acceso"));
  const nota = (t) => nodo("p", "nota", t);
  if (dando) {
    const f = nodo("section", "bloque formulario");
    f.append(
      nodo("label", "", "Dar acceso a"),
      Object.assign(nodo("input"), { type: "email", value: "nuria@ejemplo.com" }),
      nota("Su huella:"),
      nodo("code", "huella", "7F3K-9QXM-2B8D-HT4W-5NRC-J6VP"),
      nodo("p", "aviso", "<strong>Compárala con esa persona por otro camino</strong> antes de darle acceso: es lo único que prueba a quién van las contraseñas."),
      nodo("label", "", "Qué puede hacer"),
      nodo("select", "", "<option>Ver y editar</option>"),
      nota("Puede <strong>cambiar y borrar</strong> lo de aquí, y <strong>dar acceso a más gente</strong>. Verá también el correo de las demás personas."),
      nodo("div", "botones", '<button class="principal">Dar acceso</button><button>Cancelar</button>'),
    );
    c.append(f);
  } else {
    c.append(
      tarjeta(
        persona("marta@ejemplo.com", "Puede editar"),
        persona("contabilidad@ejemplo.com", "Solo puede ver"),
        filaDeAjuste({ titulo: "Dar acceso a otra persona", nota: "Verá los cambios en cuanto los hagas.", control: boton("Añadir…") }),
      ),
    );
  }
  const interruptores = [...viejo.querySelectorAll(".ajuste")].map((a) => a.cloneNode(true));
  const servidor = tarjeta(...interruptores);
  c.append(
    nodo("h3", "titulo-de-tarjeta", "Servidor"), servidor,
    tarjeta(filaDeAjuste({ titulo: "Cambiar la clave", nota: "Vuelve a cifrarla y la deja abierta solo para quien tiene acceso ahora.", control: boton("Cambiarla…") })),
  );
  const fuera = [...p.children];
  p.append(c);
  esconder(fuera);
  const h1 = document.querySelector(".herramientas h1");
  if (h1) h1.textContent = "Panadería Horno Viejo";
}
