// Las tres cosas que se hacen al acabar, cada una con lo que hace al lado de su botón.
const p = panelDeAjustes();
const a = p?.querySelector(".al-acabar");
if (a && !a.querySelector(".maqueta") && conTexto(a, "button", "Archivarla")) {
  const antes = [...a.children];
  a.append(
    filaDeAjuste({ titulo: "Entregársela al cliente", nota: "Un fichero con la contraseña que le pongas. La tuya se queda.", control: boton("Entregar…") }),
    filaDeAjuste({ titulo: "Archivarla", nota: "Sale de la lista y se borra de este ordenador. Sigue en tu cuenta y se recupera cuando quieras.", control: boton("Archivar") }),
    filaDeAjuste({ titulo: "Borrarla", nota: "Se borra de todas partes y no se puede deshacer.", control: boton("Borrar…", "rojo") }),
  );
  esconder(antes);
}
