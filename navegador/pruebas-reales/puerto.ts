/**
 * El puerto del servidor de cuentas que levantan estas pruebas, **en un solo sitio**.
 *
 * Estaba escrito tres veces —la configuración, `preparar.ts` y la prueba— y el
 * 2026-12-21 hubo que cambiarlo: otro proyecto del VPS publicó un contenedor en el
 * 8793 y `make comprobar` se caía aquí con «Address already in use», que no dice de
 * quién es el puerto. Los puertos de esta máquina son de todos (`ss -ltn`, y la
 * foto de `~/.dotfiles/MAPA-VPS.md`): si vuelve a chocar, se cambia aquí y nada más.
 */
export const PUERTO = 8794;
export const SERVIDOR = `http://127.0.0.1:${PUERTO}`;
