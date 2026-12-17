// Las dos opciones contestando a las mismas preguntas, en la misma línea.
const e = document.querySelector(".portada .eleccion");
if (e && !document.querySelector(".comparar")) {
  const filas = [
    ["Dónde está", "Solo aquí. Nada sale de este ordenador.", "Aquí y, cifrada, en un servidor de Webcafeína en la UE que no puede leerla."],
    ["En tus otros equipos", "No.", "La misma, al momento."],
    ["Si pierdes este equipo", "Te queda la copia que hayas hecho tú.", "Entras desde otro."],
    ["Qué te pide", "Una contraseña maestra.", "Una fuerte, y un código por correo en cada equipo nuevo."],
  ];
  const t = nodo("div", "comparar");
  t.append(nodo("span"), nodo("h2", "", "En este ordenador"), nodo("h2", "", "Con cuenta"));
  for (const [q, l, c] of filas) t.append(nodo("span", "pregunta", q), nodo("p", "", l), nodo("p", "", c));
  const cu = nodo("div", "botones", '<button class="principal">Crear una cuenta</button><button class="discreto">Ya tengo cuenta</button>');
  t.append(nodo("span"), nodo("div", "botones", '<button class="principal">Usar en este ordenador</button>'), cu);
  e.after(t);
  esconder(e);
}
