import { useEffect, useSyncExternalStore } from "react";

/**
 * **Adónde vuelve el botón de atrás de la barra de título** (Windows, Tanda B).
 *
 * En Windows 11 volver no es un botón del contenido: vive en la barra de título,
 * antes del de plegar el panel, y sólo está cuando hay adónde volver. La barra la
 * dibuja `BarraDeTitulo`, que cuelga de la ventana; quien sabe si hay adónde volver
 * es la pantalla, varios componentes más abajo. Esto es lo que las une sin pasar una
 * propiedad por cada piso.
 *
 * **Va por sección** y no es una sola salida: las secciones se esconden y no se
 * desmontan, así que una ficha abierta en la bóveda sigue montada mientras se mira
 * Ajustes. Con una sola, el botón saldría en Ajustes y cerraría una ficha que no se ve.
 *
 * Quien decide si el botón **se enseña** es la hoja de cada sistema: el marcado es el
 * mismo en los cuatro (ADR 0064).
 */
const salidas = new Map<string, () => void>();
const oyentes = new Set<() => void>();

function avisar() {
  for (const o of oyentes) o();
}

function suscribir(oyente: () => void) {
  oyentes.add(oyente);
  return () => void oyentes.delete(oyente);
}

/**
 * Lo llama la pantalla: mientras `volver` no sea nulo, esa sección tiene adónde
 * volver. Se retira sola al desmontarse.
 *
 * `volver` se lee en cada render y no entra en las dependencias: lo que cuenta para
 * poner y quitar el botón es **si hay** salida, y una función nueva en cada pintado
 * lo haría parpadear.
 */
export function usaOfrecerAtras(seccion: string, volver: (() => void) | null) {
  const hay = volver !== null;
  useEffect(() => {
    if (volver) salidas.set(seccion, volver);
    else salidas.delete(seccion);
    avisar();
    return () => {
      salidas.delete(seccion);
      avisar();
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [seccion, hay]);
}

/** Lo llama la ventana: la salida de la sección que se está viendo, si la tiene. */
export function usaAtras(seccion: string): (() => void) | undefined {
  return useSyncExternalStore(suscribir, () => salidas.get(seccion));
}
