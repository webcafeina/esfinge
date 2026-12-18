import { defineConfig, devices } from "@playwright/test";

/**
 * Estas pruebas mueven la interfaz de verdad contra el Go de verdad: el servidor
 * de desarrollo levanta el mismo código que llevará la ventana, y solo cambia el
 * transporte. Es lo que permite comprobar el camino entero en una máquina sin
 * entorno gráfico.
 *
 * PLAYWRIGHT_CHROMIUM permite apuntar a un navegador ya descargado, que es lo
 * que hay en la máquina de desarrollo; en integración continua se deja vacío y
 * Playwright usa el suyo.
 */
const ejecutable = process.env.PLAYWRIGHT_CHROMIUM;

/**
 * **Al retratar Windows, las letras no se encajan en la rejilla de píxeles.** El
 * Chromium sin pantalla de Linux ajusta cada glifo a píxeles enteros, y con la letra
 * de la simulación (`e2e/letra-de-windows.ts`) eso abre huecos dentro de las palabras
 * —«Esf inge», «Herramient as»— que en Windows no existen: allí las letras se colocan
 * con fracciones de píxel. Sólo cuando se pide ese sistema: en la puerta no se toca
 * nada, que sus medidas están tomadas con el ajuste puesto.
 */
const argumentos = process.env.CAPTURAS_SISTEMA === "windows" ? ["--font-render-hinting=none"] : [];
const lanzamiento = {
  ...(ejecutable ? { executablePath: ejecutable } : {}),
  ...(argumentos.length ? { args: argumentos } : {}),
};

export default defineConfig({
  testDir: "./e2e",
  timeout: 30_000,
  fullyParallel: false,
  workers: 1,
  // **En la máquina de GitHub, un fallo tiene que dejar algo que mirar.** Hasta la
  // 2.25.4 el informe no se generaba allí, así que el artefacto que la puerta sube
  // cuando falla venía vacío —«no valid artifacts found»— y lo único que quedaba
  // del fallo eran tres líneas de texto. La traza y la captura dicen en qué estaba
  // la ventana; sin ellas hay que adivinar, que es lo que este proyecto no hace.
  reporter: process.env.CI ? [["list"], ["html", { open: "never" }]] : [["list"]],
  use: {
    baseURL: "http://127.0.0.1:5173",
    viewport: { width: 820, height: 620 },
    trace: process.env.CI ? "retain-on-failure" : "off",
    screenshot: process.env.CI ? "only-on-failure" : "off",
    ...(Object.keys(lanzamiento).length ? { launchOptions: lanzamiento } : {}),
  },
  projects: [
    { name: "claro", use: { ...devices["Desktop Chrome"], colorScheme: "light" } },
    { name: "oscuro", use: { ...devices["Desktop Chrome"], colorScheme: "dark" } },
  ],

  // Las pruebas levantan lo que necesitan: el Go de verdad y Vite. Así «pnpm
  // e2e» funciona de una sola orden, aquí y en integración continua, sin que
  // nadie tenga que acordarse de arrancar dos servidores en el orden correcto.
  webServer: [
    {
      command: "node e2e/api-falsa.mjs",
      url: "http://127.0.0.1:34444/salud",
      reuseExistingServer: !process.env.CI,
      timeout: 30_000,
    },
    {
      // La versión tiene que poder compararse para que el aviso de actualización
      // sea comprobable: con «dev» el propio Go se calla a propósito, que es lo
      // que se quiere en una compilación de trabajo.
      command:
        `go run -tags dev ../cmd/dev` +
        ` -version ${process.env.VERSION_CAPTURAS ?? "2.0.3"}` +
        ` -api http://127.0.0.1:34444`,
      url: "http://127.0.0.1:34443/api/salud",
      reuseExistingServer: !process.env.CI,
      timeout: 120_000,
      env: { PATH: `${process.env.HOME}/.local/go/bin:${process.env.PATH}` },
    },
    {
      command: "vite --port 5173 --host 127.0.0.1",
      url: "http://127.0.0.1:5173",
      reuseExistingServer: !process.env.CI,
      timeout: 120_000,
    },

    // **Y una ventana suya para las pruebas de la clave de recuperación**
    // (e2e/recuperacion.spec.ts). No es capricho: esas pruebas exigen la consola
    // limpia y comparten bóveda con todas las demás del fichero grande, así que
    // cualquier ruido de fondo de otra prueba —el goteo de iconos de unas entradas
    // que creó la de al lado, una llamada al puente cortada por una navegación— las
    // ponía rojas. **Tres veces en quince días**, siempre en verde al repetirlas
    // solas. Con su propio Go y su propia carpeta de configuración, en esa bóveda no
    // hay nada más que lo que ellas ponen (docs/deuda.md, 2026-09-29).
    {
      command: "go run -tags dev ../cmd/dev -direccion 127.0.0.1:34473 -api http://127.0.0.1:34444",
      url: "http://127.0.0.1:34473/api/salud",
      reuseExistingServer: !process.env.CI,
      timeout: 120_000,
      env: { PATH: `${process.env.HOME}/.local/go/bin:${process.env.PATH}` },
    },
    {
      command: "vite --port 5176 --host 127.0.0.1",
      url: "http://127.0.0.1:5176",
      reuseExistingServer: !process.env.CI,
      timeout: 120_000,
      env: { ESFINGE_GO: "http://127.0.0.1:34473" },
    },

    // **Y dos equipos con cuenta** (e2e/cuentas.spec.ts): el servidor de cuentas
    // de verdad en local, y dos ventanas, cada una con su Go y su carpeta de
    // configuración recién hecha. Es la tubería entera de la cuenta, de la ventana
    // de un equipo a la de otro, que es la prueba que faltó con los iconos.
    {
      command: "bash ../herramientas/servidor-para-e2e.sh 8792",
      url: "http://127.0.0.1:8792/v1/salud",
      reuseExistingServer: !process.env.CI,
      timeout: 120_000,
    },
    ...[
      { go: 34453, vite: 5174 },
      { go: 34463, vite: 5175 },
    ].flatMap(({ go, vite }) => [
      {
        command:
          `go run -tags dev ../cmd/dev -direccion 127.0.0.1:${go}` +
          ` -version 2.23.0 -cuentas http://127.0.0.1:8792`,
        url: `http://127.0.0.1:${go}/api/salud`,
        reuseExistingServer: !process.env.CI,
        timeout: 120_000,
        env: { PATH: `${process.env.HOME}/.local/go/bin:${process.env.PATH}` },
      },
      {
        command: `vite --port ${vite} --host 127.0.0.1`,
        url: `http://127.0.0.1:${vite}`,
        reuseExistingServer: !process.env.CI,
        timeout: 120_000,
        env: { ESFINGE_GO: `http://127.0.0.1:${go}` },
      },
    ]),
  ],
});
