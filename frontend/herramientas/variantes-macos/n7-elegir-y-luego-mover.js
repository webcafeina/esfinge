// Primero a dónde, y después un solo par de botones.
const p = panelDeAjustes();
if (p && conTexto(p, "h2", "Llevar") && !p.querySelector("[data-n7]")) {
  const filas = [...p.querySelectorAll(".proyectos li")];
  filas.forEach((li, i) => {
    esconder(...li.querySelectorAll("button"));
    if (i === 1) {
      li.classList.add("elegida");
      li.append(nodo("b", "", "✓ &nbsp;"));
    }
  });
  const b = nodo("div", "botones", '<button class="principal">Mover a Clínica Dental Sonría</button><button>Dejar una copia</button>');
  b.dataset.n7 = "si";
  const n = [...p.querySelectorAll(".nota")][0];
  n.textContent = "La contraseña no sale de Esfinge.";
  p.querySelector(".proyectos").after(b, nodo("p", "nota", "Al moverla, aquí queda en la papelera 30 días."));
}
