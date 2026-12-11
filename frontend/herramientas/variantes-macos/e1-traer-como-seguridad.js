// **Traer y exportar, plegado en una fila, como ya está «Seguridad».**
//
// Medido con una sonda: con una entrada dentro, la pantalla de la bóveda mide 644 px
// y ese bloque se lleva **216**, el equivalente a cinco filas y media de lista,
// siempre desplegado. «Seguridad» —que es igual de peligrosa y se usa igual de poco—
// resuelve lo mismo en **24**, porque es una fila de botones que abre lo suyo.
//
// Así que esta candidata no inventa un patrón: **usa el que la pantalla ya tiene dos
// veces**, el de «Exportar las llaves de acceso…» y el de «Seguridad».
if (globalThis.enLaBoveda && globalThis.enLaBoveda()) {
  const grupo = globalThis.grupoDeTraer();
  if (grupo) {
    const tirador = globalThis.tiradorDiscreto("Traer de otro gestor, o exportar…");
    grupo.parentNode.insertBefore(tirador, grupo);
    grupo.remove();
  }
}
