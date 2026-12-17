// El nombre entero arriba, el estado debajo, y las acciones detrás de un solo botón.
const p = panelDeAjustes();
const conAlgoAbierto = p?.querySelector(".al-acabar, .el-acceso");
if (p && p.querySelector(".proyectos li") && !conTexto(p, "h2", "Llevar")) {
  p.querySelectorAll(".proyectos li").forEach((li, i) => {
    if (li.dataset.n2) return;
    li.dataset.n2 = "si";
    const doble = (nombre, estado) => {
      const d = nodo("span", "dos-lineas");
      const s = nodo("small", "");
      if (li.querySelector(".punto-activa")) s.append(li.querySelector(".punto-activa").cloneNode());
      s.append(estado);
      d.append(nodo("span", "nombre", nombre), s);
      return d;
    };
    if (li.classList.contains("retirada")) {
      const a = li.querySelector(".aviso");
      const icono = p.querySelector(".abrir-proyecto .icono").cloneNode(true);
      icono.style.cssText = "color: var(--apagado); margin-right: 2px";
      a.before(icono, doble("Gestoría Campos", "Te quitaron el acceso hace 2 días. Su copia se ha borrado de este equipo."));
      esconder(a);
      return;
    }
    const abrir = li.querySelector(".abrir-proyecto");
    const [n, e] = [abrir.querySelector(".nombre"), abrir.querySelector(".aparte")];
    n.before(doble(n.textContent, e.textContent));
    esconder(n, e, abrir.querySelector(".punto-activa"));
    const acciones = li.querySelector(".acciones-proyecto") ?? conTexto(li, "button.discreto", "Dejar de verla");
    if (acciones) {
      acciones.before(boton("•••", "mas-acciones"));
      esconder(acciones);
    }
    if (i === 0 && !conAlgoAbierto) {
      li.append(nodo("div", "menu-de-fila", "<span>Abrir</span><span>Cambiar el nombre…</span><span>Al acabar…</span>"));
    }
  });
}
