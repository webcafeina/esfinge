# 0083 · Proyectos y compartir: un «•••» por fila, el acceso en su pantalla y la huella en grande

2026-12-17 · Aceptada · Tanda E (plan del rediseño de la ventana)

## Contexto

Proyectos y compartir se auditaron con datos dentro por primera vez (`docs/rediseno-ventana.md`, Tanda E):
seis fallos y siete preguntas. Se le enseñaron en la galería de la ronda 11 y el cliente contestó el
2026-12-17: **«me quedo con todas»**.

## Decisión

1. **Los seis fallos, arreglados**: renglones partidos, el aviso de una bóveda retirada, las listas en
   blanco entre tarjetas grises, «Borrarla para siempre» en oro y el título de «Esperando».
2. **Cada fila dice el nombre entero y su estado debajo**, y lo que se le puede hacer va en un menú «•••».
   Solo sale lo que se puede hacer con ésa.
3. **Quién tiene acceso es una pantalla**, no un desplegable en medio de la lista. Dar acceso ocupa el sitio
   de las personas mientras dura, y el servidor tiene su tarjeta y no sale también entre ellas.
4. **«Al acabar…» explica las tres salidas**, cada una en su fila.
5. **El proyecto abierto tiene su fila en la barra lateral**, debajo de «Proyectos» y con el candado.
   **«Personal» con un proyecto abierto es salir de él**, y por eso son dos clics: cierra la bóveda de un
   cliente. Es el mismo gesto que el botón de la barra, con un solo estado para los dos.
6. **Buscar y crear, en una línea**, como en la bóveda. La explicación de qué es esto, solo cuando no hay
   ninguno.
7. **Al llevar una entrada se elige la bóveda y un botón dice adónde va.**
8. **La huella, en grande y en grupos de cuatro**, donde hay que compararla: al mandar, al dar acceso y en
   el buzón, que pasa a tarjetas.

**Lo que se decidió al escribirlo, y puede cambiar:**

- **El aviso de salir se desarma solo a los ocho segundos**, y al cambiar de proyecto: si no, un clic días
  después saldría sin que nadie lo hubiera pedido.
- **En una bóveda de otra persona, quién tiene acceso solo se mira.** Antes el botón estaba y no abría nada.
- **El aviso al dar «Ver y editar» ya no dice que esa persona pueda invitar a otras.** No podía, y el
  cliente decidió el mismo día que siga sin poder: solo da acceso quien creó el proyecto (ADR 0052).
- **La barra de herramientas sigue diciendo «Proyectos» en la pantalla del acceso**; de qué proyecto es lo
  dice su título.

## Alternativas descartadas

- **El menú con `absolute`**: las listas recortan lo que se sale —así redondean sus esquinas— y la última
  fila dejaría el suyo cortado. Va con `fixed`, se recoloca al desplazar y abre hacia arriba si no cabe.
- **Cerrar el menú al desplazar**: lo cerraba la inercia de un desplazamiento anterior, antes de verse.
- **Marcar «Personal» con el nombre del proyecto dentro** (lo de la 0050): decía que lo que se mira es tu
  bóveda.

## Consecuencias

- Para volver a lo de un proyecto abierto se pulsa **su fila**; «Personal» ya no lleva ahí.
- Matiza la ADR 0050 —la fila de la barra lateral— y salvo ese aviso no toca la 0052 ni la 0058: lo demás
  que obligan a decir sigue en la pantalla.
- Las maquetas de la ronda 11 se escribieron sobre la pantalla de antes y ya no se pueden rehacer tal cual.

## Verificación

**Comprobado** (2026-12-17): `make comprobar` en verde; `make e2e`, 402 en verde y **una roja**, «la ventana
llega al fondo en darwin», con la página en blanco. Repetida diez veces, las diez en verde. Encaja con los
cambios de red de Docker (`deuda.md`), pero **no se pudo probar que esa vez fuera eso**.

Las pruebas nuevas, **mutadas y rojas con su motivo**: el menú con el teclado y sin salirse de la ventana,
los dos clics de «Personal», las filas en los cinco aspectos y que en la bóveda de otra persona no se reparte
el acceso. Capturas con datos miradas en los cuatro sistemas, en claro y en oscuro.

**No comprobado**: la ventana de verdad, en ningún sistema. Y la fila de **un acceso** en el buzón se ha
mirado con datos inventados, no con dos cuentas.
