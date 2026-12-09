/**
 * Lo que Vite sabe importar y TypeScript no.
 *
 * La extensión trae los dibujos **en crudo desde `build/`** —el icono con su placa
 * para la cabecera del panel, y la silueta sin ella para el fondo del estado vacío
 * y para las piezas de la página—, igual que la ventana
 * (`frontend/src/componentes.tsx`), para que no haya una segunda copia del dibujo
 * que pueda quedarse atrás. Ese `?raw` lo resuelve Vite al compilar; aquí solo se
 * le dice al comprobador de tipos qué devuelve.
 *
 * **Lo que se importe de `build/` hay que añadirlo a
 * `herramientas/fuente-de-la-extension.sh`**, o Mozilla rechaza la versión de
 * Firefox: compara el fuente byte a byte y ese fichero no estaría.
 */
declare module "*.svg?raw" {
  const contenido: string;
  export default contenido;
}
