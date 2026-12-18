# Selawik

La letra abierta de Microsoft con las medidas de Segoe UI. **Solo para las capturas y
las medidas de Windows que se hacen desde Linux**: no entra en la aplicación, que usa
la letra del sistema de cada cual (ADR 0007).

Está aquí porque en esta máquina no hay Segoe UI y el navegador caía en DejaVu Sans,
que es entre un 15 y un 28 % más ancha: una galería de Windows dibujada con ella
miente justo en lo que más se mira, si un rótulo cabe. Medido el 2026-12-18 contra la
aplicación de verdad en un Windows 11: Selawik sale un 5 % más ancha que Segoe UI
Variable, o sea que **lo que cabe aquí, cabe allí**.

- Origen: `github.com/microsoft/Selawik`, publicación 1.01, `Selawik_Release.zip`
  (SHA-256 `3f62c51e05e3b5a1e6241cf92a371f0be2ea1183aa87b30718bbd40832a8d423`).
- De ese fichero salen, sin tocar, `selawk.woff2` (normal), `selawksb.woff2`
  (seminegra) y `selawkb.woff2` (negra).
- Licencia: SIL Open Font License 1.1, en `LICENSE.txt`, tal cual la publica su
  repositorio.

No se regenera ni se edita. Quien la usa es `letra-de-windows.ts`.
