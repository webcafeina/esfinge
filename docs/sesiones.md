# Sesiones

Bitácora. Una entrada por sesión, la más reciente arriba. Sirve para retomar exactamente donde se
dejó aunque se pierda la conversación.

Plantilla al final.

## 2026-12-22 (tarde) — La Tanda D, publicada: la 2.97.0, al quinto intento

- **Tiendas al abrir**: Chocolatey servía ya la 2.96.0; winget, sólo el #513291 esperando moderador.
- **Las tres puertas, enteras y verdes**: `make comprobar`, la extensión (218) y `make e2e` —572
  pruebas, 541 pasan, 31 se saltan—. Después, capturas nuevas (el relleno a 15 era posterior a las de
  la mañana): las otras cuatro pestañas en oscuro y una bóveda de proyecto. Nada que corregir.
- **Aceptó las tres cosas pendientes**: «Acerca de» en los cuatro sistemas, los diecisiete dibujos y
  que la publicación abriera su PR en winget. Lo último lo entendí así y se lo dije con esas palabras.
- **Comprometida y empujada con su sí** (`12ad8e3`), y **vista en un Windows 11 de GitHub**: «Compilar»
  compiló todo y **se quedó sin Mac**, así que «Arranca» se saltó; con `sonda_de` salió en dos minutos.
  Las diez capturas, miradas y montadas en un artefacto privado. Lo que ese recorrido no enseña son las
  listas, porque esa máquina no tiene cuenta.
- **Publicada con su sí**: fundida en `main` por avance rápido, etiqueta `v2.97.0`. **La imagen de disco
  de macOS se quedó cuatro veces sin máquina** y sin ella no se publica nada: una hora y cuarto de
  relanzar lo caído hasta que el quinto intento cogió un Mac. Descartado antes de insistir: el código,
  los minutos (repositorio público), otra pasada ocupando máquinas y una incidencia declarada.
- **Comprobado canal a canal, preguntando al sitio y no al verde**: 37 adjuntos, el VPS leyendo
  Tempero, la web y APT, Chrome y Firefox, Chocolatey a su moderación, y winget con el #514651 abierto
  —o sea que la cabecera del esquema, arreglada por la mañana sin poder probarla, deja pasar a
  `wingetcreate`—. **El AUR dice «✓» y no sirve nada**: es lo de siempre, no admite cuentas nuevas, y
  Arch se sirve del PKGBUILD de la web, que sí dice 2.97.0.
- **Homebrew se quedó atrás** por lo mismo que la imagen de disco; relanzado suelto, salió a la primera.
  El tap sirve la 2.97.0 — y `raw.githubusercontent.com` decía todavía 2.96.0, por su caché: se le
  pregunta a la API.
- **winget, un solo PR**: cerrado el #513291 con su sí; queda el #514651, con el CLA firmado por el flujo
  y el manifiesto validado por Microsoft.
- **Deuda nueva**: una publicación entera espera a que GitHub dé un Mac.

**Para retomar**: `docs/estado.md`, primer bloque. Mirar que el #514651 de winget acabe de validar;
preguntarle por su Windows; y después, la Tanda E.

## 2026-12-22 (mediodía) — La Tanda D: Ajustes, auditada, elegida y escrita; sin puertas

- **Auditoría** de las cinco pestañas contra la página de Configuración y las medidas de
  `SettingsCard`: la estructura ya era la buena; lo que había eran **tres anatomías de tarjeta, dos de
  lista y un bloque sin tarjeta**. Medido con un volcado de cajas y letras, no a ojo.
- **Galería de la ronda 5**, siete piezas sueltas y una entera. **Eligió las siete**, también las dos que
  se le recomendó pensar: el icono de la aplicación en «Acerca de» (matiza la 0082) y un dibujo en cada
  ajuste.
- **Escrita entera** (ADR 0090): diecisiete iconos de Fluent cosechados —comprobando antes que existían
  en el commit fijado—, `TarjetaAjuste` con `icono`, y la hoja de Windows.
- **La prueba cazó lo que la galería no**: con relleno de 16 y el borde, la tarjeta de dos líneas medía
  70 y no 68. La maqueta también, y nadie lo vio. Arriba y abajo son 15.
- **Una prueba vieja tomó el dibujo nuevo por «el control» de la fila** y cayó en los cuatro sistemas:
  buscaba el primer hijo que no fuera texto.
- **Dieciséis mutaciones, rojas las dieciséis.** Medidor: de 8 fuera a 7.
- **«Acerca de» cambia de contenido en los cuatro sistemas**, porque el marcado es uno. Retratado en
  macOS, GNOME y KDE; la versión iba descolocada en dos de ellos hasta meterla en `.mandos`, que es lo
  que las cuatro hojas ya saben colocar.
- **Las tres puertas se lanzaron y las paró él** a media `make comprobar`, para seguir por la tarde. Sin
  comprometer nada.

**Para retomar**: `docs/estado.md`, primer bloque. Lo siguiente son las tres puertas, enteras.

## 2026-12-22 (mañana) — La Tanda C, con sus puertas; y la tarjeta que pide algo

- **Lo que quedó sin comprobar la víspera, comprobado**: siete mutaciones sobre las dos pruebas
  nuevas, rojas las siete; `make medir-windows`, de 14 medidas fuera a 10; y las tres puertas.
- **`make e2e` trajo dos pruebas en rojo que no eran la ventana**: una medía el carácter de la zona de
  soltar, que en Windows ya no se ve, y otra daba por hecho cuántos ficheros devuelve el diálogo de
  desarrollo —suelta pasaba, en la tanda entera no—. Arregladas y mutadas.
- **Al medir salió que quedaba un aviso con el aspecto de antes**: la tarjeta que pide algo (aprobar
  a un agente, un navegador, los iconos). Se le dijo, **pidió verla en una galería** y aceptó lo
  recomendado: la tarjeta entera como una barra.
- **Retratar «hoy» para esa galería enseñó un defecto**: en la banda de arriba la tarjeta de Windows no
  tenía relleno vertical ni caía en la columna de la página. No tenía ninguna captura.
- **Una mutación corrigió a quien escribió el arreglo**: un prefijo en el selector que se creía
  necesario no hacía nada. Quitado; mutada la línea que de verdad da el relleno.
- **Las tres puertas, otra vez, en verde** con todo dentro: `make e2e`, 527 pruebas.
- **Comprometida y empujada con su sí**, y lanzado «Compilar» sobre la rama. **Cayó en la puerta por
  dos pruebas nuevas** que medían a 760 antes de que React plegara el panel; aquí no había fallado
  nunca. Se arregló esperando a `data-ventana` y se comprobó **provocando la carrera** con React
  retrasado. La regla ya estaba aplicada en una prueba de la Tanda B del mismo fichero, y no se copió.
- **Un inciso suyo**: una bóveda de proyecto compartida que no le salía a la otra persona. Un acceso
  llega al buzón —«Te han mandado (1)», en la barra de Personal— y hay que aceptarlo. Resuelto por
  su lado antes de averiguar más.
- **Vista en el Windows 11 de GitHub** con `sonda_de` —el trabajo de macOS se quedó sin máquina y
  «Arranca» se saltó— y **publicada como la 2.96.0 con su sí**. VPS al día leyendo Tempero; Chrome,
  Firefox y Chocolatey subidas.
- **winget falló por algo nuestro**: las plantillas pasaron ayer al esquema 1.28.0 sin la cabecera
  que ese esquema exige. Se había comprobado contra los esquemas JSON, que no lo dicen. Arreglado
  con su prueba; **la 2.96.0 no se manda**, decidido por él, para no abrir un segundo PR.
- **Homebrew sin máquina de Mac**, dos veces en el día. Relanzado suelto.
- **Queda**: su Windows (ficheros en la zona de soltar, la marca de «hecho», el carril de «Conectar
  un programa», la tarjeta de un agente); Homebrew si no salió; winget (#513291) esperando a un
  moderador, y decidir qué hace la próxima publicación con él.

## 2026-12-21 (noche) — La Tanda C de Windows, escrita; y lo que quedaba «sin tocar», también

- **Eligió las siete de la galería de la ronda 3**, con el carril en la segunda, y se escribieron en la
  rama `windows-c` ([ADR 0089](adr/0089-windows-cifrar-y-generar.md)): la tarjeta contiene la pantalla,
  las opciones de dentro en un carril, el deslizador a 32, los rótulos en peso normal, los avisos en su
  barra —tres colores nuevos en Go, medidos—, los ficheros con dibujo y aspa, «Copiar» dentro del
  resultado y la clave a 320. Siete pruebas nuevas y ocho mutaciones, rojas las ocho.
- **Mientras elegía, la frase del paso del servidor**: con una bóveda marcada para el servidor, la
  ventana dice la orden que hay que dar allí. Deuda saldada; tres mutaciones, rojas.
- **Una cosa que no eligió**: el botón de copiar contesta con una marca de «hecho», porque con el
  portapapeles funcionando salían dos barras verdes diciendo lo mismo. La galería no lo enseñaba.
- **Se le señalaron dos cosas sin tocar y dijo «Haz lo que está sin tocar»**: los otros dos selectores
  de dentro de un grupo pasan a carril, y los avisos de Ajustes a barra. La regla del carril cuelga
  ahora del grupo y **trajo un quinto selector** que no estaba en la lista («Conectar un programa»).
- **La prueba nueva de las barras cayó dos veces por algo verdadero**: un aviso anidado, hecho caja, se
  montaba sobre la línea de encima; y el de la huella del servidor, sobre el botón de debajo.
- **Se paró a petición suya, con todo sin comprometer.** Las tres puertas **no se han pasado**: se
  lanzaron, y se pararon a mitad al llegar el segundo encargo. Las dos pruebas nuevas **no están
  mutadas**. El orden de lo que falta está en `estado.md`, en el bloque de la Tanda C.
- **Queda**: eso; su sí para comprometer y publicar; que vea en su Windows la Tanda B, la actualización
  sola y esta tanda; winget (#513291) esperando al revisor.

## 2026-12-21 (última hora) — La 2.95.1 comprobada, y winget pide cambios por primera vez

- **La 2.95.1 salió en verde a la primera**: 37 ficheros, el paso del guion de actualizar corriendo en
  los dos Windows de la publicación —su estreno—, VPS al día leyendo Tempero, Chocolatey sirviéndola.
- **winget revisó el paquete entero por primera vez** (PR #513124) y pidió esquema 1.28.0, un
  `PrivacyUrl` que cubra a los agentes, y el título «New package: …».
- **La política de privacidad no nombraba a los agentes.** Escrito el apartado, enseñado a él y
  publicado con su sí. Pidió además las dos cosas que se le señalaron: **quitar dos notas viejas** y
  **la política en inglés** (`web/privacy.html`, que dice que manda la española).
- **Guarda nueva**: `TestLaPoliticaEnInglesSigueALaEspanola`, mutada tres veces, roja las tres.
- **Publicado y comprobado preguntando al resultado**: las dos páginas, los repositorios de Linux en
  la 2.95.1 y la política en la API de AMO.
- **En winget**: commit con el esquema y el enlace sobre el PR de la 2.95.1 (#513291), título
  cambiado, respuesta al revisor en inglés y **trece PRs viejos cerrados**. Eran trece y no ocho: la
  lista que se miró al abrir sesión estaba cortada a ocho.
- **El flujo pone ya el título** con `--prtitle`, leído en la documentación de `wingetcreate`.
- **Queda**: esperar al revisor; que él vea la Tanda B en su Windows y en su Mac; la Tanda C.

## 2026-12-21 (tarde) — La actualización sola de Windows no funcionaba, y por qué

- **Lo contó él**: al pasar a la 2.95.0 en su Windows la ventana se cerró, no volvió, y quedó una
  pestaña de terminal vacía titulada `find "3152"`.
- **Reproducido en los dos Windows de GitHub** ejecutando el guion como lo lanza la aplicación: se
  cuelga en su espera. El retrato de procesos al vencer el plazo dijo cuál: `cmd` vivo, `find` vivo
  debajo, `tasklist` muerto. **Sin consola (DETACHED_PROCESS) cada hijo estrena la suya y ese `find` no
  acaba**; con consola oculta (CREATE_NO_WINDOW) el mismo guion funciona. El porqué no se ha averiguado.
- **El arreglo, cuatro piezas**: consola oculta; `ping` en vez de `timeout`, que no esperaba nada;
  la línea de órdenes entrecomillada a mano (`cmd /d /s /c ""ruta""`); y `chcp 65001` antes de las
  rutas. Más el rastro: cada paso queda en `%TEMP%\esfinge-actualizar.log`, y el `.cmd` sale con CRLF.
- **`TestActualizarEnUnWindowsDeVerdad`**: un proceso hace de Esfinge, llama a
  `prepararElCambioEnWindows` y se muere; el guion tiene que esperar, instalar y reabrir solo. Tres
  carpetas. Mutada pieza a pieza en ramas de usar y tirar (`mut-guion-*`, borradas).
- **«Compilar» gana `solo_guion`** y un trabajo suelto de la puerta: dos minutos por vuelta.
- **La carrera del buzón, saldada**: volvió a tirar «Compilar». `cambiarBoveda` se parte en poner y
  avisar, y los tres caminos que conmutan avisan lo último. La prueba pregunta en el instante del aviso.
- **De paso**: otro proyecto del VPS ocupó el 8793 y tiró `make comprobar`; las pruebas de la extensión
  van al 8794 desde un solo sitio. Y «el historial va por días» cayó una vez en la tanda completa.
- **Las cuatro piezas, mutadas en GitHub y rojas las cuatro**; la de las comillas, sólo tras añadir la
  carpeta con coma y sin espacio.
- **Las dos puertas en verde sobre la rama** (`make comprobar`; `make e2e`, 507 pasadas), y con su «Sí,
  publica»: junta en `main` (`814405b`) y **`v2.95.1` empujada** a las 15:25. Pasada **50818541171**.
- **Se cerró sin esperar a la publicación**, a petición suya.

**Siguiente acción**: mirar la pasada 50818541171 y seguir la lista de «Lo primero al volver» de
`estado.md` —ficheros, el paso del guion en Windows, VPS, `git pull`, tiendas—. **En su Windows la
primera vez es con el instalador a mano** —la 2.95.0 lleva el guion viejo—; lo que prueba el arreglo es
la actualización siguiente a ésa. Después, la Tanda C.

## 2026-12-21 — Windows, Tanda B: la galería, eligió, y la bóveda escrita

- **La Tanda A, cerrada**: vio la 2.94.0 en su Windows y no hubo nada que apuntar.
- **La galería de la ronda 2**, con ocho candidatas —seis piezas y dos enteras que las suman—. Dos
  agotaban el plazo y **era el recorrido, no ellas**: la escena estrecha esperaba *ver* «← Volver», que
  esas esconden, y lo buscaba con `getByRole`, que no cuenta lo escondido.
- **Eligió** (ADR 0088): «Lista y ficha», «Volver» en la barra de título, el nombre de la entrada más
  grande, sin «BÓVEDA» encima del título y las filas en su tarjeta.
- **Escrito**: la lista junto a la entrada en `sistema-windows.css`, y el botón de atrás como **marcado
  nuevo** en `BarraDeTitulo`, unido a la pantalla por `frontend/src/atras.ts`, por sección.
- **La prueba del ancho más justo cazó dos fallos que la galería no enseñaba** —se retrató a 980, sin
  cuenta y sin armar «Borrar»—: a 860 la fila de acciones se partía, y de ahí que las dos columnas
  empiecen en **960**; y a 980 «Sí, a la papelera» caía a una segunda fila, así que esa fila ya no se
  parte.
- **Siete pruebas nuevas, doce mutaciones, rojas las doce.** `conUnaEntrada` pasa a `ayuda-capturas.ts`
  y la prueba de macOS de «los otros tres sistemas» mira ya sólo GNOME y KDE.
- **Las dos puertas, en verde**: `make comprobar` y `make e2e` con 497 pasadas y ninguna roja.
- **Dentro de un proyecto la ficha con la lista al lado sale bien**, mirada a 980 y a 900. De paso: la
  cabecera de un proyecto no cabe a 980 —ya estaba— y va a la Tanda E.
- **Un inciso suyo: la bóveda «Webcafeína», marcada para el servidor, no salía en el VPS.** Había
  funcionado: faltaba `esfinge boveda servidor recibir`, que es un paso que **la ventana no menciona**.
  Lanzado; la bóveda se lee, de solo ver. A `deuda.md`.
- **Otro inciso suyo, en su Mac: el selector de clases de la bóveda recortaba el nombre de la elegida**
  —el glifo y, como mucho, una letra—. Era el reparto a partes iguales de la Tanda C aplicado a un
  control donde sólo una pestaña lleva nombre: a «Credenciales» le quedaban 11 px de 88. Arreglado en
  la hoja de macOS, con una prueba que **mide el rótulo** en los cinco aspectos; mutada, roja sólo en
  macOS. La que había medía que la barra cabe, y cabía.
- **Vista en un Windows 11 de GitHub**, compilada de la rama, y enseñada en una página con las capturas.
- **Publicada en la 2.95.0 con su sí, al tercer intento.** El primero cayó en la puerta por un
  intermitente que no era de la tanda: al abrir un proyecto la ventana pidió el buzón antes de que Go
  repusiera la sesión (leído en la traza; abierto en `deuda.md`). El segundo pasó la puerta, compiló
  todo y **«Publicar» se negó**: bajando todos los artefactos se había llevado el informe de pruebas
  del intento caído. Borrado ese informe, el tercero publicó. El flujo ya lo excluye, con su guarda.
- **El VPS, en la 2.95.0**, leyendo Tempero; Chocolatey subido y el PR de winget abierto.
- De paso, las tiendas: Chocolatey sirve la 2.92.1 con la 2.94.0 en moderación; winget, doce PRs
  abiertos y ninguno con `Needs-CLA`.

## 2026-12-18 (tarde) — Windows, Tanda A: eligió, y el oro se queda

- **Eligió sobre la galería** (ADR 0087): **el oro se queda** frente al acento de cada Windows, el panel
  sigue en 240 y la pestaña conserva su relleno. Entran las medidas de WinUI, las cabeceras y la fila
  elegida como en un `NavigationView`, y el icono de la aplicación en la barra de título.
- **Escrito en `sistema-windows.css`**: campos y desplegables a 32, la tarjeta de formulario a radio 4,
  el icono de fila a 16, las cabeceras a 14 en seminegra y la fila elegida sin negrita. El icono de
  ventana es **marcado nuevo** en `BarraDeTitulo`; los otros tres sistemas lo esconden.
- El medidor baja de 18 medidas fuera de WinUI a **11**; las que quedan son de las tandas B, C y D.
- **`windows.spec.ts` mide ya con la letra de las medidas de Segoe** —cierra su ficha de deuda—. Dos
  pruebas nuevas y tres ampliadas; **ocho mutaciones, rojas las ocho**.
- **Una prueba nueva esperaba un 24 que nadie había medido** y se cayó con 25: el icono de fila llevaba
  un píxel a la derecha de la hamburguesa desde siempre. Ahora hacen columna exacta, y la prueba compara
  una pieza con la otra.
- **Vista en un Windows 11 de GitHub**, compilada de la rama y recorrida, y enseñada con el antes al lado.
- **Publicada en la 2.94.0 con su sí**: `windows-0` junta en `main`, los 37 ficheros, el VPS al día leyendo
  la bóveda de Tempero, Chocolatey subido y winget con su PR sin `Needs-CLA`. **Falta su Windows.**
- **Empezada la Tanda B** en `windows-b`: seis candidatas de la bóveda escritas y su ronda en el catálogo.
  **Sin retratar ni revisar**; se paró ahí a petición suya.

## 2026-12-18 (mediodía) — El rediseño de Windows: el plan y la Entrega 0

- **El cliente pidió repetir en Windows el método de macOS, antes del inglés**, y volver a auditarlo contra
  el sistema de hoy. Ocho preguntas contestadas: mismo marcado, todo lo visual se puede replantear **y el
  acento también**, una versión por tanda, lo nativo al final, y después GNOME y KDE. Plan en
  `docs/rediseno-windows.md`, método en la ADR 0086. Rama `windows-0`.
- **Las medidas salen del fuente de WinUI**: 3.752 recursos cosechados con su revisión
  (`herramientas/medidas-winui`), y una guarda que ata cada token de la hoja a su recurso. Mutada tres
  veces, roja las tres.
- **La aplicación de verdad se abre, se recorre y se retrata en un Windows 11 de GitHub.** «Compilar» gana
  `sonda_de`, que baja las aplicaciones de una pasada anterior y no compila. Cinco sondas para llegar: la
  bienvenida de Windows tapaba la pantalla, el menú Inicio después, y `FindWindow` no encontraba nada
  porque PowerShell convierte `$null` en cadena vacía.
- **El puerto de depuración no se puede abrir**: el cargador de WebView2 de Wails lo bloquea a propósito.
  Se recorre por UI Automation, que funciona —y React se entera de lo que se escribe por ahí—.
- **La simulación de Windows llevaba una letra hasta un 28 % más ancha.** Medido contra la captura real.
  Ahora se dibuja con Selawik, sólo en la página de la prueba.
- **La auditoría**: 18 medidas fuera de WinUI de 49, y nueve cosas que sólo enseña la captura real —la
  fila elegida teñida, la pestaña dicha dos veces, los avisos que no son un `InfoBar`—.
- El arnés de galerías sirve ya a los dos sistemas. El recorrido de capturas llevaba escrito el botón de
  plegar de macOS y se caía con Windows.
- **Empezada la Tanda A**: diez candidatas —el acento del sistema con tres muestras y su suelo de
  contraste, el panel, las medidas, las cabeceras, la pestaña y el icono de ventana— y **su galería,
  enseñada**, con seis preguntas y una recomendación en cada una. **Falta que elija.**
- La letra de la simulación abría huecos dentro de las palabras: el navegador se lanza sin ajuste a la
  rejilla cuando retrata Windows. Y la primera galería enfrentaba el «hoy» con otra pantalla: fuera.
- **`make comprobar`, en verde** sobre la rama. **Sin pasar**: `make e2e`. Impeccable, tampoco.

## 2026-12-18 (mañana) — La Tanda G, vista en macOS 26 y publicada en la 2.93.0

- **El vidrio se enciende en macOS 26 y se ve**: la máquina de GitHub contesta `1` y, ampliando el mismo recorte
  de las dos capturas, la cápsula de plegar es translúcida con su canto de luz; en macOS 15, blanca maciza.
- **La salida de emergencia no se había abierto nunca** en macOS 26. «Compilar» abre ahora la aplicación tres
  veces allí: con vidrio, con `ESFINGE_SIN_VIDRIO=1` y otra vez con vidrio.
- **La duda del arranque, medida en vez de razonada**: 3,9 s contra 2,1 s parecía cosa del vidrio y era el primer
  arranque de una máquina recién creada. En caliente, 2,2 s con vidrio y 2,9 s sin él.
- **`make comprobar` cayó en `servidor/`, que la tanda no toca, y eran dos causas.** Una, nuestra: el freno por IP
  de miniflare cuenta por minutos de reloj y dos pruebas caían si la ráfaga cruzaba el cambio de minuto; se
  confirmó forzando el cruce. La otra, plazos vencidos con la máquina cargada, sin causa vista: a `deuda.md`.
- **Las puertas enteras sobre la rama, en verde**: 477 pruebas de interfaz.
- Tiendas: Chrome y Firefox sirven la 2.92.1; Chocolatey aprobó la 2.89.1; winget validado, espera moderador.
- **Se le enseñó la página con las capturas y dijo que adelante: publicada la 2.93.0.** El VPS al día, leyendo
  Tempero. winget cayó por el fork sin sincronizar y salió al relanzar solo su trabajo (PR 510273).
- **Visto en su Mac: «Creo que se ve bien».** Lo siguiente es el inglés.

## 2026-12-17 (última hora) — La Tanda G, escrita; falta verla en macOS 26

- **Escrito el vidrio de verdad** (ADR 0085), en la rama `tanda-g`: Go enciende la preferencia privada de
  WebKit, la interfaz pone la hoja solo con un sí, y la imitación queda entera detrás.
- **Leyendo el fuente de WebKit**: el material sale del tema del Mac y no del elegido en Esfinge. Si no
  coinciden, esas piezas se quedan con la imitación.
- **De paso, un fallo de antes**: con un tema elegido a mano, si el Mac cambiaba de tema con la ventana abierta
  no se volvía a mirar si el material de la barra lateral cuadraba.
- **La comprobación de que la simulación no llega al cliente no corría al publicar**, aunque su comentario
  decía que sí. Va ahora dentro de `pnpm run build`.
- **GitHub tiene máquinas con macOS 26**, así que «Compilar» ahora **abre la aplicación** en macOS 15 y en 26,
  mira si sigue viva y guarda una captura. En la 15 arranca: es la primera vez que se ve abierta sin su Mac.
- **Una prueba dejaba el tema del revés** para las que iban detrás en `macos.spec.ts`. Arreglado.
- Quince mutaciones, las quince rojas.
- **Se deja aquí porque lo pidió él**, sin esperar a la máquina de macOS 26. Nada corriendo en el VPS.

## 2026-12-17 (noche) — La Tanda F: la auditoría, y la puerta que no se podía cerrar

- **Auditadas la cuenta, las puertas y el historial** con veintidós escenas de mentira, sin crear ninguna
  bóveda. Lo visto está en `rediseno-ventana.md`.
- **Eligió las siete de la ronda 12** y están escritas (ADR 0084), en los cuatro sistemas.
- **Lo que solo se vio en las capturas**: en GNOME y KDE la puerta salía estirada a todo el panel, y la
  bienvenida no cabía entera en Windows ni en GNOME. Las dos tienen su prueba.
- **La clave de recuperación en rejilla se copiaba partida en ocho líneas** al seleccionarla con el ratón. Se
  vio pensando en quién la copia, no en la captura, donde se veía perfecta.
- **Publicada la 2.92.1** con la Tanda F, y el VPS al día.
- **La vio en su Mac y encontró un interruptor que no hacía nada** en «Dónde se guarda». `TarjetaAjuste` lo
  ponía a quien no dijera otra cosa; ahora, sin nada que cambiar, no hay. No se vio aquí porque esa pantalla
  no estaba entre las fotografiadas, y la prueba solo miraba que la ruta saliera.
- **La 2.92.0 no salió**: una prueba nueva pulsaba «Personal» justo cuando se cancelaba la huella, y en la
  máquina de GitHub ese clic se llevaba el cursor. Era la prueba y no la aplicación; se vio en la traza. La
  etiqueta queda sin publicación detrás y sale como 2.92.1.
- **Publicada la 2.91.1** con el arreglo de abajo, y el VPS al día.
- **Arreglado un fallo de la 2.70.0**: la bienvenida y los asistentes no tenían botones de ventana en Windows,
  GNOME ni KDE. Y los enlaces legales, que en oscuro no se leían.

## 2026-12-17 (tarde) · La 2.90.1 y la Tanda E escrita

- **Publicada la 2.90.1** y el VPS al día, leyendo Tempero. La primera pasada no salió: GitHub no tenía Mac
  libre para la imagen de disco. Se relanzó solo ese trabajo.
- **Eligió las ocho de la ronda 11** y están escritas (ADR 0083), en los cuatro sistemas.
- **Un fallo lo cazó una prueba nueva**: el menú «•••» no cogía el foco al abrirse, porque se le pedía
  cuando aún estaba escondido. Y otro, la segunda pasada: la inercia del desplazamiento lo cerraba.
- **Lo que solo se vio en las capturas** tiene ahora su prueba en los cinco aspectos: el proyecto dormido
  apagado en GNOME, la segunda línea en negrita y la bóveda elegida que en oscuro no se distinguía.
- **Dos tandas rojas enteras por servidores viejos** de una tanda cortada (`deuda.md`).
- **Publicada la 2.91.0** con la Tanda E, a la primera, y el VPS al día.
- **Se deja aquí porque lo pidió él**, sin nada a medias ni corriendo. Sigue por la tarde con la Tanda F.
- **Quien puede editar no puede dar acceso a otros**, y tres fichas y dos avisos decían que sí. Preguntado:
  «prefiero que siga sin poder hacerlo». Corregido todo.

## 2026-12-17 (mediodía) · Archivar perdía la bóveda, y empieza la Tanda E

- **Visto leyendo las pantallas de proyectos para la auditoría**: `ArchivarProyecto` borraba el fichero sin
  mirar si el servidor lo tenía. Reproducido antes de tocar nada. Sin cuenta se perdía entera; con cuenta, lo
  escrito sin red. Y lo archivado no tenía vuelta en la ventana.
- **La prueba que lo recorría pasaba en verde**: comprobaba que la fila dijera «Dormido en este equipo», que
  es lo que dice también una bóveda que ya no existe.
- Ahora sube antes de borrar o no archiva, y hay «Recuperar». Probado contra el servidor de verdad, mutado, y
  en la ventana de ida y vuelta mirando **lo que hay dentro**.
- **La prueba suelta que cae en `make e2e` ya tiene causa**: los cambios de red de Docker, reproducidos a
  propósito (`deuda.md`). Es lo que la entrada de esta mañana dejaba sin probar.
- **Galería de la Tanda E enseñada** (ronda 11, ocho propuestas): <https://claude.ai/artifact/4HmG81QqL8PHf1zVkSMsu8>, privada. Eligió las ocho.
- **Tanda E**: diez pantallas con datos dentro, auditoría en `rediseno-ventana.md` y ocho propuestas (ronda 11).

## 2026-12-17 · La Tanda D, comprobada

- **Seis mutaciones, las seis rojas**, y `make comprobar` y `make e2e` en verde (388).
- **De las pruebas adaptadas que no se habían ejecutado nunca**, una no compilaba y dos medían algo que ya
  no existe: las pestañas de gestores y la última fila de la lista de la bóveda.
- **La de GNOME que fallaba suelta** dependía de que otra dejara la bóveda abierta. Ahora va a una pantalla
  que siempre tiene conmutador.
- **Una pareja de color sin medir**: el rojo sobre el fondo de un botón.
- **La primera tanda entera dejó cinco rojas.** Tres decían `ERR_NETWORK_CHANGED` y dos no decían nada; se
  repitió apuntando los cambios de red, y salió limpia. Los provoca Docker en este VPS cuando otro proyecto
  recrea contenedores. La causa de esas dos **no está probada**: las pruebas pasan, y su página en blanco
  encaja con una carga cortada.
- Fuera los glifos de los gestores, que ya no usaba nadie.
- **Publicada la 2.90.0**, a la primera, con el VPS al día.

## 2026-12-16 (tarde) · La 2.89.1 y la Tanda D: Ajustes

- **Publicada la 2.89.1** y el VPS al día, leyendo Tempero.
- **Auditoría de Ajustes con datos dentro**, galería de la ronda 10 y **eligió las siete**.
- **Escritas las siete** (ADR 0082): pestaña General, la bóveda en tres tarjetas, Touch ID en su fila,
  los canales sin tripas y la cuenta en filas. Cinco hojas y la base.
- **Tres cosas las dijo la captura**: las filas con título fuera no se tocaban, faltaba el filete tras lo
  desplegado y el desplegable de Aspecto pisaba su flecha.
- **`e2e/ajustes.spec.ts`, nuevo**: mide en los cuatro sistemas y no abre ninguna bóveda, porque corre el
  primero.
- **Se dejó a medias porque lo pidió él**: las mutaciones se pararon al empezar y las puertas no han
  corrido. El orden para seguir está en `estado.md`.

## 2026-12-16 · La relectura de las Tandas A y B

- **La banda de Linux, cerrada.** La causa leída el 14 era la buena: una prueba que corta el evento
  del todo se pone roja sin el arreglo. Y en la ventana de verdad no pasaba, leído en Wails.
- **Dos fallos que salieron en la 2.88.0**, los dos de poner la lista al lado de la entrada: con
  ochenta entradas la ficha se abría 2.500 px por encima de lo visible, y **lo armado o destapado en
  una entrada pasaba a la siguiente**, borrado incluido. Arreglados y con prueba.
- **Cómo salieron.** El primero, de usar una bóveda del tamaño de la suya: la ficha lo tenía escrito
  como «por ver» y ninguna prueba pasaba de dos entradas. El segundo, de preguntarse qué más dejaba
  de ser cierto si la ficha ya no se desmonta al cambiar.
- **Tres cosas menores de la misma pantalla**: el usuario cortado con sitio de sobra, la lista que se
  iba al plegar el menú con la ventana ancha, y «← Volver» descolocado a 760.
- **La Tanda A no tenía ninguna prueba**, y el día 14 le dije a él que sí. Corregido, y escrita.
- **Una mutación salió verde por caer en otra regla** con la misma línea. Mirarlo costó un minuto;
  creérselo habría dejado escrito que la prueba no servía.
- **Puertas**: las tres en verde, `make e2e` con 342. La primera tanda se paró recién lanzada, en
  cuanto se supo que el CSS iba a cambiar.
- **Cinco opiniones de diseño**, que pidió ver **en galería antes de publicar**: ronda 9, con las
  cinco sueltas y juntas. El arnés aprendió a sumar candidatas, a recortar y a retratar a 760 y
  Ajustes → Bóveda.
- **Dos fallos del arnés**: la guarda daba por no aplicada una hoja que ya estaba puesta de la
  pantalla anterior, y el «hoy» salía con la tarjeta de Touch ID que las candidatas no llevaban. El
  segundo lo dijo mirar las capturas, con todo en verde.
- **Eligió 1b, 2, 3, 4 y 5**, y pidió iconos en vez de «Ver» y «Copiar». Escrito en el día.
- **Un tercer fallo publicado, y salió de mover una pieza de sitio.** Al llevar la contraseña maestra
  a Ajustes hubo que preguntarse de qué bóveda es, y con un proyecto abierto cambiaba la del
  proyecto; «Borrar la bóveda» borraba la personal. Cada método se había probado sólo con la
  personal abierta.
- **Publicada la 2.89.0**, entera y a la primera, con el VPS al día. Las tres puertas antes: 360 de
  interfaz y 218 de la extensión.
- **La vio en su Mac y pidió dos correcciones**: la flecha de la zona de soltar, centrada —es un
  carácter metido en la caja de 16 px de los iconos, así que estaba a la izquierda en los cuatro
  sistemas desde que esa caja existe—, y la lista junto a la ficha, a un tercio.
- **La de la flecha salía en las capturas y no la vio nadie al mirarlas.** Ahora se mide lo que se
  pinta, no la caja.

## 2026-12-14 · La Tanda C: «Cifrar o descifrar», y una relectura que encontró dos cosas

- **La galería de la ronda 8** (cifrar, descifrar y generar), con cuatro candidatas y cada una
  contestando una pregunta. **Eligió las cuatro**, y corrigió el nombre de la sección: «Cifrar **o**
  descifrar». Ficha: [ADR 0081](adr/0081-cifrar-o-descifrar.md).
- **Escrito**: una sola fila con su conmutador; la tarjeta contiene la entradilla, el aviso, el
  botón y el resultado; el error va dentro del campo de la clave y el campo lo lleva como
  descripción; al descifrar no se mide la clave; la clave mide 320 y los segmentados lo que piden
  sus rótulos. **El marcado es de los cuatro sistemas y la pintura sólo de macOS.**
- **Renombrar la sección tiró 52 pruebas** de una vez: todas la buscaban por su nombre. Va ahora en
  una constante y a la mitad de descifrar se llega con un ayudante.
- **Una tanda entera de `make e2e` se perdió por un comentario de CSS sin abrir**, y tardé en verlo
  por mirar el recuento de rojas en vez de las primeras líneas del registro, donde PostCSS lo decía
  con fichero y palabra. **Cuando cae todo y no hay ni una verde, es una causa y está arriba.**
- **Él subió el modelo a mitad de la tanda y pidió aprovecharlo.** Lo que salió de releer lo ya
  escrito, con todas las pruebas en verde: **el conmutador era uno por mitad**, así que no se
  deslizaba nunca —se escondía uno y aparecía el otro ya puesto—; y **el error estaba a veinte
  píxeles del campo**, no pegado como en la candidata aprobada. Las dos se vieron comparando con lo
  que él eligió, no leyendo el código.
- **Y nada vigilaba las cuatro decisiones.** Ahora hay cinco pruebas, **mutadas nueve veces y las
  nueve rojas**, con un guion que restaura con copias de fichero y comprueba al final que los
  ficheros son idénticos.
- **Las puertas sobre el árbol final**: `make comprobar` verde, la extensión verde (218), y
  `make e2e` **333 verdes y 1 roja** — el intermitente de la banda de Linux, que no es de la tanda.
  La pasada anterior tuvo 2 rojas por un literal «Cifrar» olvidado en `windows.spec.ts`.
- **Y ese intermitente contestó por fin**, con la sonda que se le dejó puesta el 2026-12-01: la
  banda en «Descargando… 0 %» **y la llamada que baja, contestada con un 200**. Leído el código, la
  causa está a la vista y **sin probar todavía**: la banda sólo sabe que la descarga acabó por un
  evento, y deja de escuchar en cuanto vuelve la llamada. Entero en `deuda.md`.
- **Se cortó aquí**, con las capturas de macOS de la segunda pasada todavía corriendo. Lo siguiente
  está en `estado.md`, en orden.
- **Una captura corrigió a una prueba recién escrita y en verde.** «Letras y números» ya no se
  partía, y la prueba contaba líneas; en la captura se salía cinco píxeles de su segmento, porque
  el carril se repartía a partes iguales. Va en rejilla y la prueba compara el texto con su caja.
- **Dos sitios que seguían buscando la fila vieja y ninguna puerta corre**: `medir-macos.spec.ts`,
  que es un instrumento que se pide con `MEDIR=1`. Arreglado y pasado a mano.
- **Lo que la galería no enseñó**: las cuatro candidatas juntas. Cada una se retrató sola, y dos de
  los ajustes salieron de verlas combinadas. Apuntado para la Tanda D en `rediseno-ventana.md`.
- **Decidido por mí y dicho**: el título de la pantalla repite el de la fila, el conmutador va
  dentro de la tarjeta, y la pintura no se lleva a los otros tres sistemas.
- **Pendiente**: que lo vea en su Mac; los cuatro botones del resultado, que nadie ha elegido; y la
  Tanda D, Ajustes.

## 2026-12-11 · El DMG que decía «dañada», la 2.88.0, y la ronda 6 a medio retratar

- **El Mac mini nuevo no abría el DMG: «Esfinge está dañada».** La causa era nuestra y la nombró
  `codesign --verify` en su máquina: Wails firma el `.app` al compilar y **el flujo le metía dos
  binarios dentro después** —el puente del navegador y el servidor MCP—, rompiendo el sello. Un
  sello roto **no es lo mismo que no tener firma**: sin firma macOS deja abrir desde Ajustes, como
  hace con Apolo; con el sello roto dice «dañada» y no ofrece nada. Se firma ahora en
  `armar-dmg.sh`, de dentro afuera y con `--verify` al lado.
- **Y antes de eso di tres causas por buenas sin medir ninguna** —que si los otros Mac eran Intel,
  que si el macOS del mini era más estricto, que si no firmábamos nada—, **y las tres eran falsas**.
  Lo resolvió una orden que tecleó él. Apuntado en `CLAUDE.md`.
- **La verificación del 19 de noviembre no cubría esto**: se instaló con el cask de Homebrew, que
  quita la cuarentena, así que Gatekeeper no llegó a opinar. El camino de bajar el DMG con el
  navegador **no lo había recorrido nadie**.
- **Publicada la 2.88.0**, en dos intentos. El primero murió en «Windows · instalador · amd64» con
  `unzip: command not found` **y la suma ya comprobada**: `windows-latest` ya no trae NSIS y la
  imagen de ARM sí, así que el camino que lo baja **lo estrenó una publicación** después de existir
  meses. Lo saca ahora `herramientas/desempaquetar`, en Go como el `.mcpb`. Van **cuatro** veces con
  esa regla. La etiqueta se reusó —nada había publicado con ese número— con el visto bueno de él.
- **Verificado**: el DMG en su Mac mini M1 —sale el aviso de siempre, se acepta en Ajustes del
  Sistema y abre—, el VPS a la 2.88.0 leyendo la bóveda de Tempero, y a mano los canales que la
  puerta cancelada no llegó a comprobar: el PKGBUILD de la web, APT y RPM sirven la 2.88.0.
- **El tap de Homebrew se queda en la 2.87.1**: su puerta se canceló **dos veces** por no haber
  corredor de macOS —ni un paso ejecutado, quince minutos y un segundo—. **Lo dejó él para la
  versión siguiente**, y puede: el cask lleva `auto_updates`, así que sólo afecta a una instalación
  nueva; la pega real es la fórmula de la línea de comandos, que no se actualiza sola.
- **Montada la ronda 6 de la Tanda B** —traer/exportar y el código de un solo uso—, con las cinco
  candidatas escritas, el arnés sembrando una semilla de segundo factor, la tarjeta de Touch ID
  contestada antes de retratar y el retrato filtrado por ronda. **Nada de esto se le ha enseñado:**
  el último retrato completo es el de antes del filtro.
- **Dos verdes que no lo eran, los dos míos**: `${PIPESTATUS[0]}` es de bash y el shell de aquí es
  zsh, así que `COMPROBAR=` salía vacío; y leí la cola del retrato en vez de su resultado, con seis
  pruebas en rojo dentro.
- **Queda abierto**: terminar el retrato de la ronda 6 y enseñarle la galería; el tap de Homebrew en
  la siguiente versión; que los dos instaladores de Windows se armen con **NSIS distintos**
  (`deuda.md`); y lo de siempre por detrás —el menú de Snap, maximizar en KDE, el intermitente de la
  banda y el inglés—.

## 2026-12-10 · La Tanda A del rediseño de la ventana, cerrada

- **Lo decidido por el cliente, sobre galerías de capturas de la aplicación de verdad** (ADR 0077):
  la barra lateral **por grupos** —«Bóvedas»: Personal, Proyectos; «Herramientas»: Cifrar,
  Descifrar, Generar, Historial—, la bóveda personal pasa a llamarse **«Personal»**, la aplicación
  **abre ahí**, y el título dice «Personal» con «Bóveda» de antetítulo. Eligió en tres rondas: las
  cuatro candidatas del marco, los cuatro nombres del grupo y las tres del título.
- **Y de mirar su captura con su pega delante salió un error que no era de diseño**: el **Historial
  estaba en el grupo de las bóvedas**, cuando esa pantalla registra lo que hacen Cifrar y Descifrar
  y la bóveda no escribe en ella nunca.
- **El barrido de la herencia no se hizo porque no había nada que barrer**, y es el hallazgo del
  día. Medido por tres caminos: los números a pelo de la base (14 heredados, todos de producto),
  cada pieza contra la tabla del kit (114 «fuera» que deduplican a cinco, las cinco a propósito) y
  qué se dibuja igual que en la base propiedad a propiedad (la sombra la decide macOS entera, 0 de
  37). Las reglas de la base van **con los tokens** que macOS redefine, así que contar clases
  redeclaradas mide cuánto CSS hay escrito y no cuánto desfase se ve. Corregido en la ADR 0076, que
  es donde estaba escrita la premisa.
- **Verificado**: `make comprobar`, `make e2e` (312 pruebas, los cuatro sistemas y los dos temas) y
  `make capturas-macos` (las 50 pantallas, 99 imágenes). `TestLasMedidasDeMacOSSalenDeLaTabla`,
  nueva, **mutada dos veces y roja las dos**. Y la prueba del resaltado de la barra lateral se
  mutó para ver si seguía vigilando algo: **verde tres veces seguidas** porque las tres mutaciones
  perdían la cascada —o sea que no mutaban nada—, y roja a la cuarta.
- **Lo que costó, y conviene no repetir**: abrir en la bóveda **tiró 40 pruebas** que daban por
  hecho por dónde abría la aplicación sin decirlo; y el recorrido de capturas, que `make e2e` **no
  corre**, se cayó por lo mismo **después** de una puerta verde.
- **Queda abierto**: la **Tanda B, la bóveda**, que el cliente dejó para mañana; decidir el
  recorrido corto de capturas dentro de la tanda (ficha en `deuda.md`); y las 14 pantallas del
  catálogo sin retratar, varias de las cuales piden el servidor de cuentas.

## 2026-12-10 · Tres fichas de deuda, y el hueco del código de la fila

- **Antes de nada, las tres puertas de fuera**, que es lo que la sesión anterior dejó pedido:
  Chrome **aprobó la 2.87.0 el mismo día** que se publicó y Firefox la sirve. Chocolatey subió y
  está en su moderación; el PR 501558 de winget sigue abierto, con las validaciones pasadas y sin
  `Needs-CLA`, y `manifests/w/Webcafeina/Esfinge` sigue dando 404. Las dos que faltan esperan
  moderador.
- **El cliente pidió bajar deuda antes de cosas nuevas** y eligió tres, en ese orden.
- **El guion de la fuente de la extensión, con puerta** (`8a61262`): `navegador/herramientas/fuente.mjs`
  compara la lista del guion con los `import` de fuera de `navegador/` **en los dos sentidos**, y
  corre en `pnpm run comprobar`. **Nació roja** sobre `frontend/src/tokens.css`. Tres mutaciones y
  tres rojas, y la tercera es la que suele faltar: romper la forma del guion para que la lista no se
  pueda leer, porque una comprobación que lee un fichero ajeno puede quedarse sin leer nada y dar
  verde.
- **Los canales, en el README y en la web** (`8a61262`). Las órdenes salen de `canales.yml` y las
  cuatro URL se comprobaron una a una. Dos avisos que evitan mandar a alguien contra un muro: Arch
  va con el `PKGBUILD` de la web —el AUR no tiene el paquete— y **winget se nombra y no se ofrece**.
  De mirarlo en una captura salió lo que ninguna aserción diría: **las órdenes largas salían
  cortadas** por la derecha.
- **Repaso de `deuda.md`**: 74 → 53 abiertas. Tres estaban saldadas y seguían diciendo «Abierto»,
  una de ellas **desde el 30 de noviembre** y cerrada por el propio cliente mirando su Ubuntu. La
  nota segura queda decidida: se deja como está, con el porqué escrito.
- **Y lo que preguntó al final: el hueco del código** (`2924b16`). La causa no era el orden —era que
  **el hueco lo decidía cada fila**—. El reloj pasa al final y la reserva la decide la lista, así que
  donde nadie tiene código no hay hueco. Enseñado en la galería antes de aprobarlo, con lo que cuesta
  dicho encima: los dos botones de copiar dejan de ir juntos.
- **Lo que esto deja aprendido**: el arnés de capturas **sólo retrata el modo local**, así que el
  botón de «Mandar una copia» no sale en ninguna captura de la galería y el hueco quedaba al final
  por casualidad. El fallo era **invisible desde aquí** y sólo se veía en su panel. Apuntado en
  [`deuda.md`](deuda.md); lo de hoy se hizo con un montaje de usar y tirar.
- **Las tres puertas en verde** antes de cada commit. Nada quedó corriendo.
- **Y por la tarde, publicada la 2.87.1** con ese arreglo: VPS al día y comprobado leyendo Tempero,
  Firefox pública el mismo día, Chrome subido y en revisión, y los cinco canales preguntados uno a uno.
- **Dos cosas de la publicación que no eran nuestras y costaron rato.** Una: **no había máquina de
  macOS**, así que la puerta que carga las recetas se canceló a los quince minutos clavados —el fallo
  del 2026-12-01— y dejó el tap de Homebrew en la 2.87.0 **con todo lo demás publicado**; lo arregló
  `gh run rerun --failed`, que repite también los saltados que dependían de ella. Y dos: **`gh run
  watch` salió con código 0 tras caerse con un `HTTP 503`**, o sea que dio por terminada una
  publicación que seguía corriendo.

## 2026-12-09 (2) · El icono de verdad en el panel, y la 2.87.0 publicada

- **El buscador comprometido** (`c055f8b`) y enseñado en la galería del artefacto, que es donde el
  cliente decide desde la fase de nativización.
- **Tres cambios suyos sobre esas capturas** (`5842309`): aire bajo el campo —se leía pegado a la
  primera fila, como si fuera parte de la lista—, **el icono de verdad en color en la cabecera** y
  **la silueta sin placa, en gris y al 8 %**, de fondo del estado vacío. Con ello se va de la
  extensión la esfinge a trazo (`build/marca.svg`), que ya no la importa nadie.
- **Los dos dibujos van como imagen con `data:`, no inyectados**, y eso no es estilo: `icono.svg`
  lleva **tres `id` dentro** —los dos degradados y el recorte del tocado— y el panel lo pinta dos
  veces. Es justo la regla que `marca.svg` cumplía **no teniendo ninguno**.
- **El fondo nació mal dos veces, y las dos lo dijo la captura.** Primero con el icono entero: en
  gris, su placa no deja una silueta, deja **un azulejo** —«mucha mancha», dijo él—. Y después, con
  la silueta ya puesta, **la cabeza salía plana**. Medido, el dibujo cabía de sobra dentro del
  aviso: lo recortaba **su propio `viewBox`**, ajustado al trazado porque ese dibujo se hizo para los
  16 px de la barra, donde los 18 que se sale el contorno de piedra son 0,3 px. Se ensancha en el
  panel **y no en el fichero**, porque ensancharlo allí encoge la esfinge en la barra, que es lo que
  ese dibujo existe para no hacer.
- **Tres guardas nuevas, las tres mutadas en rojo**: la tenue **sin color** —el oro es marca y en una
  pantalla de trabajo no entra (ADR 0021), y **no lo diría ninguna otra prueba**, porque no es texto
  y el contraste no lo mide—, **sin placa**, y **el recuadro da para el contorno entero**, con los
  extremos escritos. Una cuarta mutación —el aire a la mitad— **pasó en verde y era correcto**: el
  mínimo real son 18, así que no mutaba la conducta vigilada.
- **`build/icono.svg` entra en `herramientas/fuente-de-la-extension.sh`** y sale `marca.svg`.
  Comprobado abriendo el zip: sin eso Mozilla rechaza la versión de Firefox, que compara byte a byte.
- **La 2.87.0 publicada**, los veinte trabajos en verde. **El paquete de Chrome subió**
  (`PENDING_REVIEW`), así que no hubo revisión que cancelar. **VPS actualizado y comprobado leyendo
  la bóveda de Tempero**, sin el aviso de «esto puede estar viejo».
- **winget: Esfinge no está dentro todavía.** El PR de la 2.86.0 lo cerraron esta mañana porque un
  moderador cazó que el instalador escribía **2.14.3** en el registro — lo que arregló `8473970`. El
  PR 501558 es **el primero que lleva ese arreglo**, abierto y sin `Needs-CLA`: el flujo lo firmó
  cuando el bot lo pidió. Chocolatey servía la 2.86.0, al día.
- **Verificado**: `make comprobar` (cero fallos), `cd navegador && pnpm run comprobar` (216) y
  `make e2e` (312) — las tres antes de comprometer. La puerta de Go tardó más de lo normal y **se
  miró la carga antes de sacar conclusiones**: 6,5 sobre cuatro núcleos.
- **Y `sesiones.md` estaba creciendo por el final**: las entradas de diciembre se apilaban abajo
  mientras la cabecera dice «la más reciente arriba», así que quien lo abría veía lo del 23 de
  noviembre. Movidas las tres arriba, sin tocar una línea de contenido. **Queda la del 30 de
  noviembre al final**, que es del mismo descuido y no se movió por no reordenar el fichero entero
  en un cierre.
- **Queda abierto**: la aprobación de las dos tiendas y la del moderador de winget; las **dos lupas**
  del estado vacío y la galería **sin puerta que la corra** (→ `deuda.md`); y lo de siempre —el
  inglés, el menú de Snap, maximizar en KDE y el intermitente de la banda—.


## 2026-12-09 · La galería decide que no, y entra el buscador

- **Primero, el fallo del instalador de Windows**, que venía de la sesión anterior: `wails.json`
  llevaba `productVersion` escrito a mano y **se dejó de subir el 2026-09-09**, así que setenta y dos
  versiones escribieron **2.14.3** en el registro de todos los Windows donde se instaló Esfinge. Lo
  cazó un moderador de winget, no nosotros. Arreglado con un guion del que preguntan los dos flujos
  (`herramientas/version-del-instalador.sh`), el campo del repositorio a **`0.0.0`** —un valor
  plausible es lo que tapó esto tres meses— y una guarda que recorre **trabajo a trabajo**. Comentado
  y cerrado el PR 496984 de winget. Comprometido en `8473970`.
- **La guarda nació mal dos veces**, las dos de familias ya conocidas aquí: primero preguntaba por
  «wails build» con un `Contains` y encontraba **el comentario que lo nombra**; luego comparaba
  posiciones en el fichero entero, y el primer `wails build` de `publicar.yml` es el de otro trabajo.
- **La galería, y la vuelta que costó.** La primera eran **cuatro repintados en CSS** y el cliente lo
  vio en una frase: *«realmente no hay una redefinición de lo visual no?»*. Tenía razón —una hoja
  superpuesta sólo puede repintar—, así que el arnés pasó a admitir un `.js` por variante y se
  construyeron **tres anatomías** que sí cambian el marcado: paleta de comandos, una cuenta, ficha de
  sitio. Con las ocho medidas delante eligió **dejar el panel como está y quedarse sólo con el
  buscador**, y la tabla le da la razón: hoy corta los mismos dos textos que la mejor y es el más bajo
  de todos.
- **Dos mediciones mías nacieron malas**: una contaba los textos cortados **por nombre de clase** y
  favorecía justo a la variante que los renombraba, y otra daba por hecho que `display:flex` implicaba
  fila cuando `panel.css` ya tenía esa caja en `column`. Las dos salieron de instrumentar el arnés, no
  de leer el CSS.
- **El buscador, entero** (ADR 0075): verbo `buscar` en el canal —Go y el espejo—, en el núcleo con
  cuenta, la valla en el trabajador y el campo en la pantalla. Busca en **toda la bóveda**, es **sólo
  del panel**, y de otro sitio **se copia y nunca se rellena**. Y **no toca ninguna comprobación de
  origen en Go**: el panel vuelve a pedir con el sitio de la propia entrada como origen.
- **Lo que entrega, escrito en `seguridad.md`**: el freno de 60/min existía para que nadie
  reconstruyera la lista de sitios con un diccionario de dominios, y esto lo da directamente. Quedan
  freno propio, mínimo de dos letras, tope de veinte y la valla del panel, **que vive en TypeScript y
  Go no puede comprobar** — la primera de este canal.
- **La regla «esto sólo se pide desde el panel» ya existía para los verbos de la cuenta y no la
  probaba nada.** Sacada a `VERBOS_SOLO_DEL_PANEL`, con una guarda que **lee el fuente del trabajador**
  y exige la comprobación **pidiendo la función y no el nombre** — buscar el nombre encontraría el
  comentario que lo explica, que es como nació mal la del instalador.
- **Tres pruebas mías pasaron en verde con la mutación dentro**, y ninguna por el mismo motivo. El
  tope de resultados comparaba contra la constante **en los dos lados**. La del mínimo **medía antes
  de que corriera el plazo**, porque las filas del sitio ya estaban. Y la de Escape pasaba por una
  razón que no es la mía: en Chromium un `type="search"` **lo vacía el propio navegador**, así que lo
  que mi código impide —que el panel se cierre— no lo veía nadie, porque `window.close()` no cierra
  una página que abrió Playwright. El doble cuenta ahora los intentos de cerrar.
- **Y la captura volvió a ganarle a las pruebas, dos veces.** La primera salió **con la lista de
  antes**, porque esperaba a una tercera fila y ya había tres — la misma trampa que acababa de
  arreglar en la prueba, repetida cinco minutos después. Y con los resultados ya a la vista enseñó lo
  que ninguna aserción dijo: **se cortaba justo el sitio** (`administracion@webcafeina.com · c…`), que
  es el dato por el que esa fila está ahí. El sitio va ahora **delante** del usuario.
- **Verificado**: `make comprobar` (cero fallos), `cd navegador && pnpm run comprobar` (215) y
  `make e2e` (312, 10 saltadas) — las tres en verde. Cada guarda nueva **mutada en rojo**: cuatro en
  Go, cinco en el panel y dos en la lista de verbos. Y la pantalla **mirada en una captura recién
  sacada**, en los dos temas.
- **Queda abierto**: enseñarle `navegador/capturas/buscando-claro.png` y publicar; las **dos lupas**
  del estado vacío, que las creó este cambio y no se tocan sin que lo pida; la galería **sin puerta
  que la corra** (→ `deuda.md`); y lo de siempre —el inglés, el menú de Snap, maximizar en KDE y el
  intermitente de la banda—.


## 2026-12-04 · La 2.85.2 publicada, KDE a deuda, y a Windows se le pone voz

- **La 2.85.2 está publicada**, con el VPS al día y comprobado leyendo la bóveda de Tempero, y
  **Firefox y Chrome subidos**. No había fallado por nuestra culpa: el trabajo de macOS se quedó tres
  veces sin máquina el 1 de diciembre y al relanzarlo entró a la primera, así que era **falta de
  máquinas** y no los minutos agotados. Y **Chocolatey se ha desatascado**: sirve la 2.85.1 cuando
  llevaba desde noviembre en la 2.79.1.
- **KDE se cierra con una deuda, por decisión suya**: lo de maximizar sigue sin funcionar —«como el
  resto es aceptable KDE lo dejamos como deuda»— y **no se toca sin que lo pida**. La ficha queda en
  `deuda.md` con lo único que hay medido: con `ESFINGE_SIN_MARCO=1` **sí maximiza bien**, o sea que
  lo que estorba es lo que hace `marco_linux.go` y no el CSS de la página. La prueba que compara el
  margen con el alcance de la sombra está en verde, así que lo que falla no es el número: es que esa
  regla no la aplica nadie en el estado maximizado de KWin.
- **Y en Windows no se ha deducido nada: se le ha puesto voz al tramo.** Tres arranques con los
  interruptores sólo dicen «cuál de los tres» y cuestan tres idas y vueltas con él; lo que hacía
  falta es que **una pasada diga por dónde se queda**. Lleva cuatro cosas: un **rastro del arranque**
  (`rastro.log`, sólo con `ESFINGE_DIAGNOSTICO`), una **sonda de la ventana** que dice si existe y si
  está visible —la pregunta que parte el problema en dos—, el **menú de Snap contando** cada uno de
  sus seis pasos, y un **guion de PowerShell dentro del artefacto** que hace los cuatro arranques y
  deja un `.zip`.
- **Lo que de verdad cambia el coste está en una línea que ya existía y no se usaba**: `OnDomReady`.
  Wails lo llama **en la primera línea de `navigationCompleted`**, que es la misma función donde
  enseña la ventana — así que si no sale en el rastro, Wails nunca llegó a `ShowWindow`. Dos semanas
  con esa pregunta abierta. Es la regla de leer la biblioteca antes de razonar, otra vez.
- **Verificado**: `make comprobar` y `make e2e` en verde; la compilación cruzada a `windows/arm64`
  —que es donde esto corre y aquí no se puede ejecutar—; y **las tres protecciones nuevas mutadas en
  rojo**: la puerta del rastro al revés, el rastro pisando en vez de añadiendo, y la sonda
  preguntando por el nombre de clase nuestro en vez de por el que recibió Wails. Esa última es la que
  importa: una sonda que miente manda a buscar donde no hay nada.
- **Y un intermitente ya conocido volvió a salir**: la prueba de frenos del servidor, con
  `[200,200,200,200,200]` donde esperaba un `429` y con el `broken.outputGateBroken` de un Durable
  Object justo antes, que es **la misma firma** de la primera vez. En solitario la tanda del servidor
  pasa entera. Apuntado en su ficha con lo que se vio, no dado por bueno.
- **Y lo corrió, y el diagnóstico cerró el asunto en una sola pasada: era el menú de Snap.** Cuatro
  arranques: con Snap montado la ventana **existe y no es visible** —estilo `0x04cf0000` contra el
  `0x14cf0000` del que funciona: lo único que falta es `WS_VISIBLE`—; **sin vidrio sigue sin abrir**,
  o sea que la translucidez nunca tuvo nada que ver; y sin Snap abre. Lo de `ESFINGE_SIN_CLASE`
  «arreglaba» de rebote: sin nombre propio el montaje no encuentra la ventana.
- **La causa, leída en el fuente de Wails**: `OnStartup` se llama **con un `go`**, o sea en una
  gorutina y **no en el hilo de la ventana**. En Windows una ventana **pertenece al hilo que la
  crea**, así que la hija invisible del menú pertenecía a un hilo de Go que no bombea mensajes — y
  al ir a enseñar la madre, Windows le manda mensajes a la hija con `SendMessage`, que espera a que
  su dueño conteste. `ShowWindow` se queda dentro para siempre. Eso explica de golpe todo lo que se
  había medido y no encajaba: proceso vivo, WebView2 sirviendo, `OnDomReady` llegando y nada
  después.
- **Y la señal estaba a la vista desde el primer día**: `SetWindowSubclass` tiene la misma condición
  de hilo y **contestaba que no**. Nadie miraba lo que devolvía.
- **El arreglo es que no se monta** (2.86.0), y para que no vuelva por descuido **`ventana.Montar` se
  niega si no corre en el hilo de la ventana**, con su prueba mutada en rojo de dos formas: la guarda
  informando sin cortar, y la guarda puesta detrás de la creación. El `recover` que ya había **no
  cubría esto**: no es un pánico, es una espera, y de esa diferencia dependieron trece versiones.
- **Y de paso**: el aviso que ese menú emitía para compensar que su ventana le robaba el ratón al
  botón de maximizar —`EventoBotonMaximizar`— **no lo escuchaba nadie**. Incluso funcionando, el
  botón se habría quedado sin iluminarse.
- **Y se publicó la 2.86.0**, entera y a la primera: los seis canales, las dos tiendas, el CLA de
  winget firmado por el flujo con su etiqueta caída, y el VPS al día **comprobado leyendo la bóveda
  de Tempero**.
- **Queda abierto**: que confirme que **la 2.86.0 abre en su Windows**, que es lo único que falta por
  ver; el **menú de Snap**, con su ficha nueva y lo que ahora se sabe que pide; lo de maximizar en
  KDE, aparcado por él; el intermitente de la banda; y la traducción al inglés.

---

- **Y lo confirmó**: la 2.86.0 **abre en su Windows**. Con eso, trece versiones cerradas y ningún
  sistema sin ver.
- **Pidió auditar el aspecto de la extensión** y estudiar uno más moderno —del catálogo de 69
  sistemas del VPS, de lo que haya fuera o de donde haga falta—, y lo dejó en modo plan con cuatro
  decisiones suyas: **el panel y las piezas de la página de una vez**, **la búsqueda entra en el
  mismo trabajo**, y el sistema de referencia y qué se toma de él **los decide sobre una galería**.
  Plan aprobado, en `~/.claude/plans/vamos-a-realizar-un-precious-adleman.md`.
- **Y pidió apuntar como deuda afinar la interfaz de cada sistema**: «afinaremos la interfaz de cada
  sistema en un futuro pero vamos a ir avanzando». Ficha puesta, **y no se toca sobre la marcha**.
- **La auditoría reencuadra el trabajo en cuatro puntos**, y conviene no perderlos: el panel no está
  recargado, está **más apretado que los 69 sistemas** —controles de 28 cuando el que menos pide 36—
  y lo que se lee como viejo es **radio 9 en tarjetas con radio 6 en botones** y la profundidad hecha
  con fondos en vez de con filetes; **el panel no tiene búsqueda**, que es justo donde se movieron
  Bitwarden y 1Password; las tres reglas más fáciles de romper no las vigilaba nada; y esto va
  **antes del inglés**, o se traduce dos veces.
- **Entregas 0 y 1 hechas, comprometidas y empujadas** (`30aad2a`): cuatro fichas en `deuda.md` y
  **tres guardas, cada una mutada en rojo**.
- **La guarda del contraste cambió de diseño a mitad, y eso hay que saberlo antes de retomar.** El
  plan decía leer `panel.css` desde Go y exigir una nota `par:` por declaración; al medirlo son
  **74 declaraciones de color, no doce**, y de las 42 de `color:` **36 heredan el fondo de un
  antepasado**, así que el dato no está en el fichero. Ahora **mide en un Chromium de verdad**: sube
  por los antepasados a por el fondo efectivo y aplica el umbral de la WCAG según el tamaño de la
  letra, en seis escenas y los dos temas, 154 textos cada uno. No necesita convención nueva, cubre lo
  que dibuja `panel.ts` en JavaScript y cubre el `:hover`. **La parte del plan que describe la
  convención `par:` está muerta.**
- **Y la tercera guarda nació roja sobre código publicado**, como estaba previsto: `#d8d8de` se
  pintaba tres veces en `icono-barra-apagado.svg` y tres en `icono-barra-cerrado.svg` sin estar
  medido en ninguno. Es **la cara, el ojo y el ojal de la esfinge apagada** —el mismo papel que la
  crema del icono normal, que sí estaba medida—, y da 9,91:1: una línea de arreglo y ni un píxel.
- **Dos fallos míos que salieron de ejecutar la guarda, no de leerla.** Nació midiendo el panel
  **antes de pintar**, porque esperaba a que `#cargando` se escondiera y `toBeHidden()` pasa al
  instante cuando el elemento nunca se enseñó — lo delató que ningún `h1` apareciera entre las piezas
  medidas. Y **daba verde con el oro puesto como texto**, porque ninguna de las cinco escenas
  primeras enseñaba un botón `.discreto`: los siete nacen `hidden`. Cada escena lleva ahora su señal
  de que ha pintado y hay **una lista de cobertura afirmada**, para que una pieza no salga de la
  vigilancia en silencio.
- **Verificado**: `make comprobar` y `cd navegador && pnpm run comprobar`, los dos en verde con el
  árbol limpio y empujado. `make e2e` **no** se pasó en esta tanda: lo tocado es la extensión y una
  prueba de Go, pero va al volver.
- **Queda abierto, y es lo siguiente**: la **Entrega 2, la galería** —cuatro esqueletos (`vercel` +
  `vercel-dark`, `raycast`, `binance`, `warp`) con capturas de verdad del panel compilado,
  interceptando `/panel.css` en `capturas.mjs`, más los tres niveles de identidad y el buscador
  dibujado y filtrando—. Lo demás sigue como estaba: el inglés, el menú de Snap, maximizar en KDE y
  el intermitente de la banda.


## 2026-12-01 · El marco de Linux, hecho de verdad, y KDE comparado con Apolo

- **Se arregló el marco de Linux, al tercer intento, y la causa estaba en el fuente de GTK**:
  `gtk_window_should_use_csd` pregunta al compositor si prefiere decorar él, y **Mutter no ofrece ese
  protocolo y KWin sí**. Por eso GNOME salió bien a la primera, por eso `Frameless` no servía, y por
  eso el arreglo de la mañana **no hizo nada en KDE** —cambiaba la barra que GTK crea, y en KDE GTK no
  crea ninguna—. Lo que lo cierra es ponerle una de todas formas: `gtk_window_set_titlebar` enciende
  `client_decorated` y KWin se aparta.
- **Y el icono genérico era otra cosa de la misma captura**: no se le pasaba a Wails ni `ProgramName`
  ni `Icon`, así que el `app_id` era `esfinge-gui` y no casaba con ningún `.desktop`.
- **El marco se copia de Apolo y no se vuelve a derivar.** Lo preguntó él —«¿llevará el mismo diseño
  que Apolo?»— y al mirarlo la sombra y el radio me los había derivado yo **inventándome la
  opacidad**, que es lo que costó la vuelta de GNOME. Con los suyos vienen la sombra de segundo plano
  y el mosaico, y el radio de KDE baja de 10 a 5.
- **Cuatro cosas más que vio en Kubuntu**, tres arregladas midiendo aquí: la cabecera de la barra
  lateral no era una banda —y luego **no llegaba a los cantos**, porque la base le pone 10 px de
  relleno a `.lateral`—; el icono de plegar era un glifo de macOS escrito a mano; y las pestañas de
  Ajustes se salían y no se repartían, que es **la trampa de redeclarar a medias** una pieza de GNOME.
  Y el doble clic no maximizaba, porque decía `esGnome()` desde que sólo GNOME dibujaba su marco.
- **Comparación pieza a pieza con Apolo**, que pidió él: las dos hojas partidas en reglas y comparadas
  por nombre, 118 contra 116. Ocho diferencias de valor aplicadas, y **tres elegidas por él sobre
  capturas** —casilla a 16 y pomo a 18 **sabiendo que Breeze dice 20**, el encabezado de grupo y las
  notas del bloque a la columna del control—.
- **Lo verificado**: las tres puertas en cada publicación —la última, Go limpio, 200 de la extensión y
  **312** de interfaz—; dos pruebas nuevas **mutadas** (el doble clic, que **no tenía ninguna ni en
  GNOME**, y las pestañas); el guardián de que el radio del marco es el mismo en la hoja de GTK y en
  la de la página, mutado; y que **el cgo compila en las dos arquitecturas** antes de etiquetar.
- **Publicadas la 2.82.0, la 2.83.0 y la 2.84.0**, con el VPS actualizado en las tres y comprobado
  leyendo la bóveda de Tempero. **La 2.85.0 se quedó corriendo** al cerrar.
- **Y tres cosas de método que costaron caro**: razonar sobre un escritorio que aquí no se puede
  ejecutar salió mal **otra vez** —lo cerró leer el fuente de GTK—; una guarda escrita mirando el caso
  que funciona describe ese caso y no el que falla (la clase `csd`); y **una comparación mecánica
  empareja por nombre**, así que se le escapó lo de las notas, que salió de mirar la captura.
- **Por la tarde, lo que faltaba de su lista.** La 2.85.0 **no llegó a salir**: la tiró el
  intermitente de la banda de actualización, y la puerta es todo o nada, así que no salió nada a
  medias. Se publicó la **2.85.1** en su lugar, y con ella **Firefox y Chrome subieron por primera vez
  desde que Mozilla cambió su acuerdo** — que él aceptó esa misma tarde.
- **Y de la captura de la ventana maximizada salieron tres cosas.** El margen: con decoración de
  cliente GTK reserva un margen invisible para su sombra y al maximizar hay que soltarlo; nuestra hoja
  le quitaba el radio y la sombra **pero no el margen**. Lo acotó él con `ESFINGE_SIN_MARCO=1`, que es
  para lo que existe ese interruptor. **El idioma numérico**: Wails compone el color de fondo con
  `printf("%1.1f")` y se protege cambiando el idioma a `en_US.UTF-8`, **que falla sin decir nada si no
  está generado** —lo normal en un sistema en español—, así que el fondo no se ponía y sólo se veía
  lanzándola desde un terminal. **Y el cliente de bajada**, que nadie buscaba: el descargador usaba el
  de comprobar, con **diez segundos de plazo total**, así que una actualización real con línea lenta
  muere a medias.
- **El registro del marco hizo su trabajo**: `hoja=puesta`, `barra que había=ninguna` y `clase csd
  antes=no` confirmaron el diagnóstico entero y dijeron que tocar esa regla servía de algo. Sin él, el
  arreglo del margen habría sido la cuarta hipótesis a ciegas.
- **Y dos errores míos que conviene no repetir.** Di el intermitente de la banda **por cerrado con una
  causa falsa** —el rodeo por el proxy de Vite, que era cierto y estaba mal, pero no era esto: volvió
  a caer con el arreglo puesto—; la deuda está **reabierta** diciendo eso con todas las letras. Y lo
  que de verdad movió el diagnóstico no fue leer código: fue **darle voz al fallo**, que pasó de
  «element(s) not found» a «la descarga había empezado y no terminó · Descargando… 0 %».
- **La 2.85.2 queda etiquetada y sin publicar**, y no por nosotros: el trabajo de macOS se quedó
  **tres veces sin máquina** —`runner` vacío, cancelado a los quince minutos clavados—. Comprobado que
  no hay `timeout` nuestro, que GitHub da sus servicios por operativos y que **`macos-15` no está
  retirado**. Quedan dos causas y una no se ve desde aquí: falta de máquinas, o **los minutos de macOS
  agotados**. **No se tocó `runs-on`**, que está fijado con su razón escrita.
- **Queda abierto**: relanzar la 2.85.2 (`gh run rerun 46699481668 --failed`); el intermitente de la
  banda, **instrumentado y sin causa**; **Windows, que sigue sin abrir desde la 2.72.0**; y la
  traducción al inglés.


## 2026-11-23 · Windows no abre, y la auditoría de textos

- **La 2.76.0 publicada** con el arreglo de la actualización de Windows —el guion filtraba `tasklist`
  con `find` a secas y en un Windows con Git gana el de GNU, que no filtra: instalaba con Esfinge viva
  y no volvía a abrirse—, las tres cosas de macOS que vio el cliente y la columna a 720.
- **Y entonces salió lo gordo: Esfinge no abre en Windows desde la 2.72.0.** Sin resolver, con ficha
  entera en [deuda.md](deuda.md). Medido: el proceso vive, el WebView2 arranca y sirve la página, la
  interfaz habla con Go, y la ventana no se enseña nunca. Descartados por lectura o por medida el
  pánico, la comprobación de versión, `comctl32` y la translucidez por sí sola.
- **De paso se arreglaron dos defectos reales** que no eran la causa: `comctl32` cargado con
  `NewLazySystemDLL` —que se salta el contexto de activación y trae la 5.82, sin `SetWindowSubclass`
  por nombre— y el guion de NSIS **sin BOM**, que le comía las tildes. Lo de la carpeta con tilde lo
  confirmó el cliente: instalando en `C:\Esfinge` sí instala.
- **La auditoría de textos, aprobada y aplicada**: 69 fichas revisadas, 4 fuera, 47 apretadas, 18
  intactas. La ventana baja de 9.953 a 8.529 caracteres y los textos de más de 70 **de 37 a 14**. Con
  una regla propia para los errores: dicen qué ha pasado y qué hacer, así que se aprieta la
  explicación y la salida no se toca.
- **Tres instrumentos nuevos**, porque el fallo era mudo del todo: redes con `recover` en el menú de
  Snap, en `OnStartup` y en `main`, todas escribiendo en `arranque.log`; el registro de Wails con
  `ESFINGE_DIAGNOSTICO`; y la ventana enseñándose a los tres segundos pase lo que pase.
- **Verificado**: `make comprobar`, el navegador y 236 de interfaz en verde, cada protección nueva
  mutada. Dos caídas fueron de carga de la máquina —load 13, `ERR_NETWORK_CHANGED`— y se comprobaron
  repitiéndolas; una era real y salió de no tragarse la primera explicación.
- **Lo de método que más costó**: **el diagnóstico no diagnosticaba**. En producción Wails no mira
  `LogLevel` sino `LogLevelProduction`, así que el registro quedó mudo y el fichero sin crear — y «no
  se ha creado nada» es también lo que se ve cuando el programa no arranca. Dos cosas distintas con
  la misma cara, y una vuelta entera perdida. Ahora se escribe una línea al abrir el registro, para
  que «no hay fichero» signifique una sola cosa.
- **Queda abierto**: acotar lo de Windows con los tres interruptores ya compilados, publicar los seis
  commits que esperan, y luego GNOME, KDE y el inglés.

---

## 2026-11-21 · macOS probado en su Mac, y lo que faltaba de Apolo

- **Dos versiones.** La **2.74.0** cerró la auditoría visual de macOS que había quedado a medias; el
  cliente la probó en su Mac el mismo día y **dio seis cosas**, y la **2.75.0** las lleva todas.
- **Lo de la 2.74.0**, que salió de mirar las pantallas: el título se iba al centro al meter el botón
  de plegar, las pestañas de Ajustes se estiraban a todo el ancho, el medidor iba pegado al
  deslizador, un hueco colgaba bajo la barra —de la base, para los cuatro—, y **el botón de texto se
  había quedado sin subrayado y sin marco**, o sea sin ninguna señal de que se pulsa. Y las **filas de
  una ficha** pasaron a llevar su separador, con `dato-fila`, clase nueva en los cuatro sistemas.
- **Lo que el cliente dio al probarlo**, y las tres primeras eran lo mismo: **no se había comparado
  con Apolo control por control**, que es justo la regla que Windows dejó escrita. El botón de plegar
  allí **no es un hijo de la barra de herramientas** —flota sobre la cabeza de la barra lateral y
  viaja hasta los semáforos—; las burbujas **se hinchan con un `transform` y desbordan la pista**, no
  creciendo de ancho; y la selección del segmentado **se desliza**, que lleva código porque el CSS no
  sabe dónde está la elegida.
- **Y un fallo de verdad**: «Salir del proyecto» **se estrechaba de 36 a 24 al pasar el puntero**. Es
  la familia del peso otra vez — ese botón es cápsula y `.discreto` a la vez, y la regla del `:hover`
  del segundo **repetía el alto**, así que pesaba más. Se midieron **todos los botones visibles de los
  cuatro sistemas** y no pasaba en ninguno más.
- **El selector de aspecto** (claro · oscuro · el del sistema), en Ajustes → Apariencia. Los tokens
  traían sus tres bloques de color desde siempre y **nadie escribía `data-tema`**.
- **Y con la sexta pestaña, en Windows ya no caben en una fila**: piden 674 y hay 560. Van en **dos
  filas de tres**; el reparto que salía solo dejaba una huérfana abajo.
- **Verificado**: las tres puertas en verde (**234** de interfaz, 200 del navegador, Go con `-race`),
  **cada protección nueva mutada** —y dos de ellas **pasaron en verde a la primera mutación** y hubo
  que reescribirlas—, los tres canales sirviendo la versión nueva sin caché, y **el VPS en la 2.75.0**
  leyendo la bóveda de Tempero.
- **Decidido**: el inglés, [ADR 0069](adr/0069-el-ingles.md) — los cinco sitios, idioma del sistema con
  selector, **después de GNOME y de KDE**. Elegido por él con el recuento delante (~1.000 cadenas).
- **Queda abierto**: que vea la 2.75.0 en su Mac —el vidrio, las burbujas moviéndose, el oro a
  1,74:1 y las dos filas de Windows—, **GNOME** (F4), y lo de Pages, que **no se ha repetido en dos
  publicaciones** pero sigue sin descartarse.

---

## 2026-11-20 · Windows probado en su máquina, el estándar y el instalador

- **El CLA de winget, resuelto y automatizado.** Había **tres PRs amontonados** —2.68.0, 2.69.0 y
  2.70.0— y dos con `Needs-CLA` desde el día 17. Se vio por qué: la firma del 17 llevaba
  `company="Webcafeína"` y **limpió sólo su propio PR**; `@microsoft-github-policy-service agree` a
  secas limpió los dos en sesenta segundos. Y se comprobó que **no se queda registrada por cuenta**,
  porque el PR de la 2.71.0 volvió a salir con la etiqueta. Ahora **lo firma el flujo** al abrir el
  PR. Es una declaración a nombre del cliente que sale sola en cada versión y la autorizó sabiéndolo.
- **La 2.71.0**, con casi todo lo que el cliente vio probando la 2.70.0 en su Windows.
- **Y el fallo que costó la mañana, que es el que hay que aprenderse.** Dijo «los inputs se pisan en
  su parte inferior» en tres pantallas. **Aquí no se reproducía**: se midió qué recorta a sus hijos,
  qué se sale de su caja y qué parejas se tocan, y **las tres medidas en verde**. Se persiguieron dos
  hipótesis mías —la tipografía, la altura de los controles— antes de pedirle una captura. La captura
  lo resolvió en dos minutos: `--borde-bajo` se escribió a mano copiando el selector del tema oscuro
  **pero con el bloque fuera de su media query**, así que en claro valía **blanco al 9 % sobre fondo
  blanco** y el borde **no se dibujaba**. Un borde invisible no recorta, no desborda y no toca nada,
  que es exactamente por qué las tres medidas correctas no podían verlo. Lo vigila
  `TestNingunValorOscuroSueltoEnLasHojas`, que lee las hojas contando llaves.
- **El repaso contra el estándar de Windows 11**, que lo pidió él tras el tercer fallo del mismo tipo:
  «revisa que todos los elementos vayan acorde al estándar más reciente». Se hizo **comparando
  control por control con la hoja de Apolo**, que es la misma especificación ya traducida y revisada.
  Ocho huecos de una vez, más la capa de contenido, la InfoBar, las tarjetas de severidad y la
  cabecera con el Title de WinUI. **Eso es lo que hay que hacer en las tres fases que quedan**: la
  comparación encuentra de golpe lo que ir detrás de capturas encuentra de uno en uno.
- **El instalador** ([ADR 0067](adr/0067-la-marca-lleva-letra-propia.md)). Era la plantilla de Wails
  tal cual —en inglés, con la imagen azul de NSIS y el pie de Nullsoft—. Se le enseñaron cuatro
  tratamientos y **los descartó los cuatro por la misma razón**: usaban la esfinge a trazo, que está
  retirando. Pidió «el logo completo y con texto», y eso obligó a decidir **un lockup que no existía**
  — hacerlo sólo para el instalador lo habría fijado en la pantalla que menos se ve. Eligió
  **Space Grotesk** sobre cuatro direcciones; entra como fichero fijado con su OFL y **no viaja dentro
  del programa**.
- **El menú de Snap**, portado de Apolo a Go. Escrito entero en negativo: si algo falla se vuelve sin
  hacer nada, porque es Win32 y **aquí sólo se puede compilar, no ejecutar**.
- **Se verificó** cada cosa donde se podía: las medidas con pruebas que miden, y el borde arreglado
  comprobado en los dos temas. Y se añadió a `compilar.yml` el armado del instalador, porque el guion
  de NSIS **sólo se ejecutaba al publicar**, o sea que una errata suya se descubría con la etiqueta ya
  empujada. **Por la tarde se vio que ese paso no comprobaba nada** — ver abajo.

### Por la tarde: la 2.72.0 publicada, y dos comprobaciones que no comprobaban

- **La compilación de verificación había caído**, y no en el Win32: cayó en la puerta, en la prueba de
  la banda de actualización —la que ya estaba apuntada en [`deuda.md`](deuda.md) por **descargar de
  GitHub de verdad**—. Así que el trabajo de Windows no llegó a arrancar. **No se reintentó**:
  `/api/_novedad?local=si` planta la novedad apuntando a `/api/_descarga` del propio servidor de
  desarrollo, que sirve 64 KiB con **su resumen de verdad** —`Descargar` lo comprueba mientras baja,
  así que se ejercita el camino entero sin un segundo de red: de más de 28 s a 1,9—. Mutada, roja.
- **Y quitarle la red destapó el fallo que la lentitud tapaba.** `?autorizacion=si` falseaba el modo de
  instalación **en el aviso y no en el estado**, así que la banda salía bien y **la pregunta de al
  montar la devolvía al modo de verdad**: cuatro lectores de `deNovedad` leyendo dos verdades. La
  prueba tardaba tanto en llegar al momento crítico que la carrera ya había terminado; al ir rápido,
  falló a la primera. `deNovedad` es ahora `actualizador.novedad`, con el falseo en un solo sitio.
- **Y la segunda, que es la que hay que aprenderse: el paso del instalador salía en verde sin armar
  ningún instalador.** Se vio **bajando el artefacto** —dentro iba sólo `Esfinge.exe`—. La causa,
  leída en el fuente de wails y no deducida: cuando no encuentra `makensis`, **avisa y devuelve
  `nil`**. Y `compilar.yml` no instalaba NSIS, porque eso lo hacía sólo `publicar.yml` — la misma
  regla en dos listas, van ocho, y esta vez en su peor forma: la que no se pone roja. Ahora NSIS vive
  en `herramientas/nsis.sh`, uno para los dos flujos, y **el paso afirma que el instalador está**.
- **Se verificó, esta vez entero**: la tanda `44788742722` en verde en los cinco sistemas —o sea que
  **el Win32 del menú de Snap enlaza con Wails**, que era la pregunta abierta— y el artefacto con
  `Esfinge-amd64-installer.exe` dentro, 11 MB, NSIS, con la marca en su recurso de versión; los dos
  bitmaps con dibujo de verdad —144 y 228 colores en la rejilla, no un plano— en 164×314 y 150×57, las
  medidas que pide MUI. Las tres puertas de aquí en verde: 188 de interfaz, 200 del navegador y Go con
  `-race`.
- **Publicada la 2.72.0 y el VPS actualizado** con su suma comprobada, leyendo la bóveda de Tempero y
  con la primera línea de esa salida mirada.
- **Queda abierto**: lo suyo en su Windows —tipografía, Mica, arrastre, **que salga el menú de Snap**,
  el instalador—. Las dos tiendas siguen esperando moderación, y el CLA ya no es el problema.

### Por la noche: macOS entero, y una regresión que llevaba tres versiones publicada

- **Se encontró, midiendo macOS, que la ventana no llegaba al fondo** en macOS y en GNOME desde la
  **2.70.0**: 513 de 680 en la base y en GNOME, 460 en macOS. `.barra-titulo` va con `display: none`
  donde la dibuja el sistema, y **un elemento con `display: none` sale del grid**, así que la barra
  lateral y el contenido caían en la fila `auto`. **En Windows no pasaba**, porque su hoja ya les
  ponía la fila a mano — y eso es lo que lo escondió: estaba mal donde nadie miraba y bien donde sí.
  Publicado como **2.72.1**, con la etiqueta en un commit que lleva **sólo el arreglo**: la fase de
  macOS se aplica al Mac de verdad y su ficha estaba en propuesta.
- **La fase de macOS** ([ADR 0068](adr/0068-macos-con-golden-gate.md)), publicada en la **2.73.0**:
  las dos paletas con los neutros del kit —las seis miden AA—, la hoja con la anatomía de Golden Gate
  y `macos.spec.ts`, 16 pruebas en los dos temas.
- **Las medidas no se releyeron de Figma**, y conviene no volver a planteárselo: están volcadas una
  por una en la ficha de Apolo, **cuyo punto de partida era exactamente esta anatomía**, y allí ya
  pasaron por un Mac. Releerlas habría gastado el asiento de Figma en volver al punto de partida de
  esas correcciones.
- **El cliente eligió sobre una galería** con las dos opciones en los dos temas: en macOS la fila
  elegida pasa a **gris** y **el oro se va a los iconos**, igual que eligió para Apolo. Eso matiza la
  [ADR 0021](adr/0021-la-marca-en-la-interfaz.md) **en macOS y sólo ahí**. El oro **se genera y se
  mide** (`OroLateral`): 1,74:1 sobre la fila elegida en claro, 8,55 en oscuro. **No llega a 3:1 a
  propósito** y está escrito por qué — el oro a 3:1 se vuelve verde oliva, y sobre todo **cada icono
  lleva su nombre al lado**, así que no es él quien carga el significado. **No se bajó ningún otro
  umbral.**
- **Y tres fallos míos que cazó medir, no mirar.** Uno: la hoja entera colgaba de
  `[data-sistema="macos"]`, un valor que **no existe** —el sistema es `runtime.GOOS`, así que macOS es
  `darwin`—, de modo que no se aplicaba a nadie y **las primeras 73 capturas eran de GNOME**. Dos: la
  regla general de botón de la hoja pisaba a la fila elegida, y **el `:not()` no bastó**: lo que
  funciona es que cada hoja declare la suya, como ya hacía Windows. Tres: el interruptor se vestía con
  `[role="switch"]`, que **no lleva** —es una casilla a propósito—.
- **Los tres recorridos de captura vuelven a pasar** en los dos temas, que no lo hacían desde antes de
  la nativización. Cinco causas y ninguna de ella; la más instructiva, que pedían **dos pantallas que
  no pueden coexistir**: activar el desbloqueo en Ajustes *es* contestar la sugerencia.
- **Se verificó**: las tres puertas en verde con todo dentro —220 de interfaz, 200 del navegador y Go
  con `-race`—, cada guarda nueva mutada y **roja por su propio motivo**, y los cinco canales
  preguntados uno a uno pidiendo sin caché.
- **Queda abierto**: **mirar macOS en su Mac** —el vidrio, el pomo del interruptor y si el oro de los
  iconos se ve bien a 1,74:1— y **lo de GitHub Pages**, que dijo «success» y siguió sirviendo el
  despliegue anterior; se arregló volviendo a desplegar y **no se dio por arreglado**. Ver
  [`deuda.md`](deuda.md) y [`estado.md`](estado.md).

---

## 2026-11-19 (tarde) · Windows entero: la estructura, el marco y la 2.70.0

- **La marca sale de la barra lateral** ([ADR 0065](adr/0065-la-marca-sale-de-la-barra-lateral.md)).
  El cliente eligió sobre cuatro tratamientos en capturas: **arriba nada y al pie sólo el número de
  versión**, en los cuatro sistemas. Deroga esa parte de la [0021](adr/0021-la-marca-en-la-interfaz.md),
  que lleva el aviso en su cabecera. Se eligió frente a lo que hace Apolo —quitar las dos cosas—
  porque **la versión es lo primero que se pregunta cuando algo va raro** y en Ajustes hay que ir a
  buscarla. Y se decidió **antes** de tocar el marco, porque la barra de título propia ocupa justo
  esa esquina.
- **La anatomía, que es lo que contestaba a su pega de la mañana** ([ADR 0066](adr/0066-el-marco-en-windows.md)).
  Los colores y los iconos ya eran de Fluent; lo que seguía siendo de macOS era **cómo se construye
  un ajuste**. Nace `TarjetaAjuste` + `Interruptor`: **el mismo marcado en los cuatro sistemas y una
  gramática por sistema en el CSS**. En Windows, la SettingsCard —texto a un lado, control al otro,
  68 de alto, borde de 1 px— con el bloque aplanado para que no haya tarjetas dentro de una tarjeta,
  y la píldora de 40 × 20, **de oro con la piedra encima**. Diez sitios migrados; las tres casillas
  de `boveda.tsx` se quedan como estaban, porque una casilla dentro de un formulario sigue siendo una
  casilla en los cuatro sistemas.
- **Y el marco.** `Frameless` sólo en Windows, con la regla y las medidas en `app.MarcoDe` **y sólo
  ahí** —la lee `main.go`, porque es opción de arranque, y la interfaz por `Plataforma`—. La barra va
  **en el marcado de los cuatro** y la esconde el CSS: montarla sólo donde se usa rompería que el
  marcado sea el mismo (0064) y, más caro en el día a día, la simulación por URL. Tres cosas leídas
  en el fuente de Wails y no deducidas: `Frameless` llama a `ExtendFrameIntoClientArea` —o sea que
  **la sombra y las esquinas siguen siendo del sistema**—, el arrastre cuelga de `--wails-draggable`
  y **se hereda**, y **no hay ni un `dblclick` en todo su runtime**, así que el doble clic para
  maximizar lo ponemos nosotros. Los cuatro verbos de ventana los exporta ya ese runtime: **ningún
  método nuevo en la lista blanca del puente**.
- **Las pestañas de Ajustes, con su glifo**, pedido por él al dar el visto bueno. Había un motivo
  escrito para que no lo llevaran, y era cierto. Medido: en Windows pedían **570** y la columna está
  topada en 560. Los 24 px salieron de arreglar lo que de verdad estaba mal —ese control **nunca se
  había nativizado** y seguía siendo la píldora de macOS—, dándole la SelectorBar de Fluent.
- **Y lo que dejó dicho, que es más grande que esta versión**: la anatomía vale **para los cuatro
  sistemas, el Mac incluido**. Como el marcado ya es el mismo, cada fase siguiente es escribir una
  hoja sin tocar `App.tsx`.
- **Verificado**: `make comprobar`, `navegador` (200) y `make e2e` (186) en verde tras cada pieza, y
  **cada protección nueva mutada**. Dos capturas miradas de verdad antes de dar nada por bueno, que
  es lo que destapó las tarjetas dentro de una tarjeta y el desplegable estrujando su descripción.
- **Publicada la 2.70.0**: verde en los seis objetivos, 37 artefactos. **Chrome la aceptó** y está en
  revisión —no había ninguna atascada, así que no hubo que cancelar nada—; Firefox enviada;
  **Chocolatey la rebotó**, porque sigue moderando la 2.66.1. **El VPS, actualizado** y comprobado
  leyendo la bóveda de Tempero.
- **Queda abierto**: que el cliente mire la 2.70.0 en su Windows 11 ARM —tipografía, Mica, arrastre,
  redimensionado y sombra, que es lo único que desde aquí no se juzga—, **reempujar Chocolatey**
  cuando se desatasque (`gh workflow run canales.yml -f version=2.70.0 -f canal=chocolatey`), el
  **menú de Snap** en un paso aparte, y después **macOS**, cuya fase empieza volcando de una pasada
  el kit de Apple en Figma.

---

## 2026-11-19 · El Mac, y a nativizar la interfaz

- **Chocolatey devolvió el paquete, y no por el paquete.** Su moderador pidió la ficha en inglés
  —«the description is only in Spanish»— con las dos sumas ya comprobadas. Corregida (inglés delante,
  español detrás, y diciendo que el programa está en español) y **reempujada la misma versión**, que
  es lo que piden. Para poder hacerlo sin devolver el tap, el AUR y winget a una versión vieja,
  `canales.yml` gana un **canal suelto**; con «todos» hay una guarda que falla si existe una más
  nueva. Medido de paso: con una versión en moderación, la tienda **rechaza las demás con un 403**.
- **El Mac, en una VM de VMPal**: `brew install` de la fórmula (arm64 nativo) y del cask, abriendo
  sin que macOS la bloquee y sin que `brew` intente actualizarla. **Con eso no queda ningún sistema
  sin ver.** Dos fallos del cask salieron ahí y habían pasado todas las puertas —`depends_on` con un
  mínimo que Homebrew ha desactivado, y `#{appdir}`, que en `postflight_steps` no existe—: ahora un
  macOS de la publicación **carga las dos recetas antes de empujarlas**, y falla también si Homebrew
  sólo avisa.
- **Empieza la nativización de la interfaz** (plan aprobado, siete decisiones del cliente). F0, la
  costura: `internal/entorno`, `Plataforma()` como estructura y `plataforma.ts` resolviendo **antes
  del primer pintado**, que es lo que permite pedir el aspecto de otro sistema por la URL y
  retratarlo desde aquí. F1, **Windows con Fluent** (ADR 0064): paletas de WinUI, su escala, sus
  iconos y seis pruebas que miden; el contraste pasa de 132 medidas a 264.
- **Lo que dijo el cliente al ver la galería**, y es lo que marca lo siguiente: «los elementos se
  siguen pareciendo mucho a la versión actual» —las mismas palabras que en Apolo tras la primera
  vuelta—, que la cabecera y el pie de la barra lateral son feos **en los cuatro sistemas**, y que
  los textos tenían «mucho párrafo grande que parece AI text slop».
- **Los textos: 67 reescritos** en las cinco pantallas, una o dos frases cada uno, respetando las
  frases que las fichas obligan a decir con esas palabras. Fuera GitHub de la ventana. Siete pruebas
  de interfaz buscaban el texto viejo.
- **Verificado**: `make comprobar`, `navegador` (200) y `make e2e` (172) en verde después de cada
  pieza; cada protección nueva mutada. Dos pruebas mías nacieron mintiendo y lo dijo mutarlas: la del
  primer pintado —dentro de un `addInitScript` no existe todavía `document.documentElement`, así que
  el vigilante no se instalaba— y la que comparaba el árbol del DOM entre dos cargas, que es comparar
  dos momentos.
- **Queda abierto**: que el cliente elija el tratamiento de la marca (cuatro en una galería, lo
  decide esta tarde) y, con eso, la estructura entera de Windows —anatomía y marco— antes de publicar
  la 2.70.0.

---

## 2026-11-17 · Actualizarse sola, winget, y las máquinas de verdad

- **Publicadas la 2.68.0 y la 2.69.0.** La primera lleva la [ADR 0062](adr/0062-actualizarse-sola-en-linux.md)
  —en Linux, una copia instalada con un paquete **se actualiza sola desde la banda**, con `pkexec`—
  y la segunda la [0063](adr/0063-de-que-gestor-viene-en-windows-y-winget.md). Las dos **ya vistas
  funcionando en máquinas del cliente**, que es lo que las separa de estar sólo escritas.
- **Y al mirar la pantalla salió lo que faltaba de la 0062**: la banda decía «Se instalará y volverá
  a abrirse» y en Linux lo siguiente es el diálogo de `pkexec`. Se avisa **antes**, que es la regla
  del llavero de macOS — un diálogo de contraseña que nadie ha anunciado invita a cancelarlo, y
  cancelarlo deja la actualización sin hacer. Con prueba de interfaz, que es lo que `deuda.md` pedía
  para las frases que dependen de cómo se instaló Esfinge: el estado lo monta
  `_novedad?autorizacion=si`, sólo tras la etiqueta `dev`.
- **La 0063 salió de una pregunta suya** —«¿está contemplado winget?»— y destapó un agujero que ya
  teníamos: **en Windows no había marca de gestor**, así que a quien instalaba con `choco` se le
  ofrecía actualizarse por su cuenta y el gestor quedaba viendo una versión vieja. Ahora el
  instalador acepta `/GESTOR=` y la deja **al lado del programa**; Chocolatey y winget la pasan.
  **Y la regla se movió a Go**: estaba en TypeScript como «no hay fichero y el gestor es pacman», o
  sea la misma regla en dos sitios, y el día que apareció un gestor con fichero publicado habría
  contestado que no.
- **winget es el sexto canal.** Manifiestos en `empaquetado/winget/`, mandados con `wingetcreate`
  fijado y con su suma. PR abierto:
  [winget-pkgs#482164](https://github.com/microsoft/winget-pkgs/pull/482164), con la CLA resuelta
  —el bot la pide **por PR**, no una vez por cuenta—. Dos fallos míos por el camino: el fork llevaba
  sin sincronizar desde octubre, y **el paso imprimió «✓ manifiestos mandados» sobre un envío que
  había fallado**, porque PowerShell no para por el código de salida de un `.exe` (está en
  `CLAUDE.md`).
- **Cuatro sistemas verificados**, y con ellos **lo último que llevaba meses sin verse**: el marco de
  Fluent en Windows 11 ARM, la cabecera de GNOME en Fedora, y **el icono de los `.esf` en los tres
  sistemas**. Más `apt`/`dnf` desde los repositorios con la clave comprobada por su huella completa,
  la actualización sola de la 2.68.0 a la 2.69.0 en Ubuntu, y en **Arch Linux ARM** `makepkg -si` y
  la banda diciendo «la instala tu gestor de paquetes» con un solo botón.
- **Lo que no se hizo, y por qué**: montar una VM de Arch con `archboot` se abandonó tras acabar en
  una máquina que no arrancaba — Arch ARM no publica ISO instalable y las derivadas vivas no arrancan
  por UEFI. **No hacía falta**: el cliente ya tenía una Arch Linux ARM en su otro Mac, que es donde se
  probó. Está apuntado en `estado.md` para no repetirlo.
- **Y del repaso que pidió** —instalar por un camino y actualizar por otro, en los cinco sistemas—
  salió un fallo real: al `.tar.gz` se le ofrecía «Abrir el instalador» y lo que se abre es un
  comprimido; ahora va por «a mano», como la AppImage. Y **una sospecha mía que era falsa**: el cask
  de Homebrew está bien, declara `auto_updates` y Homebrew no toca la aplicación. La afirmé sin leerlo.
- **Queda para esta tarde**: el Mac, en una VM de VMPal —la fórmula y el cask—. Y fuera de nuestra
  mano: que Chocolatey y winget aprueben una versión, y openSUSE (`zypper`), que no tiene máquina.
- **Lo visual no se toca** hasta su fase, dicho por el cliente.
- **Y por la tarde, espacio en el VPS**, que estaba al **97 %** con 7,6 GB libres. Del proyecto se
  liberaron **4,4 GB** sin tocar nada suyo: la carpeta temporal de la sesión, los navegadores de
  Playwright de versiones que **ninguna** usa —se le preguntó a `playwright install --dry-run` cuáles
  necesita, en vez de suponerlo— y la caché de compilación de Go. **Ni `referencias/`, ni `.git`, ni
  los `node_modules`, ni nada del cartero** — que además corre **dentro de un contenedor** (`/app`) y
  no desde este árbol, así que lo de aquí es sólo fuente.
- **Lo gordo era Docker, y no es de Esfinge**: 536 volúmenes huérfanos, ~55 GB. **Se miraron los 536**
  antes de proponer nada, montando `/var/lib/docker/volumes` en sólo lectura dentro de un contenedor:
  430 PostgreSQL **completamente vacíos** —sin una sola base propia—, 102 MariaDB con una base
  `ensayo`, 2 PostgreSQL con una base **`cronos`**, un Redis y `buscador-productos_pgdata`, que pese a
  ser el único con nombre propio **estaba vacío**. El cliente autorizó borrar **los 430 vacíos y el de
  buscador-productos**: el disco pasó del **97 % al 77 %** (46 GB libres). **`cronos` no se toca** —es
  real y está en uso, lo dijo él— y **los 102 de `ensayo` (16 GB) quedan para la próxima vez**.
- **Y queda dicho de dónde sale el problema**: 430 Postgres vacíos en dos meses es algo que levanta un
  contenedor de base de datos por ejecución y no lo limpia. Mientras eso no se arregle —no es de
  Esfinge—, el disco se volverá a llenar solo.

---

## 2026-11-16 · Los canales, y con ellos lo último grande cerrado

- **Publicadas las fases 5 y 6 en la 2.66.1**, y con ellas la ADR 0061: Esfinge se instala ya con
  `apt`, `dnf`, `brew`, `choco` y `makepkg`. De 28 adjuntos a 37 y de ningún canal a cinco.
- **El `LICENSE` primero**, aprobado por el cliente: permite los canales de la casa y las recetas
  que bajen el fichero oficial y lo instalen **sin modificar**, y nada más — no amplía nada sobre
  reutilizar el código ni redistribuir con cambios.
- **Cinco claves nuevas**, generadas aquí y con sus secretos puestos sin que ningún valor pasara por
  la conversación: la GPG de paquetes (RSA 4096, frase hexadecimal), la del AUR, la del tap y la de
  Chocolatey — **que ya estaba en esta máquina** desde que se publicó Apolo, con la cuenta escrita
  en su `lanzamiento.md`. Viven en `~/.config/esfinge-paquetes/claves/`, aparte de la carpeta de la
  bóveda porque en un Mac `esfinge` y `Esfinge` son la misma.
- **Y un hueco que habría salido en el primer `dnf install`**: el repositorio lleva `gpgcheck=1` y el
  `.rpm` salía sin firmar. Lo vi probando el repositorio de verdad —`dnf` dijo «The package is not
  signed»— y se arregló antes de que lo viera nadie.
- **Comprobado de verdad, no por lo que diga el flujo**: `apt install` y `dnf install` **desde los
  repositorios**, con la firma verificada y la clave importada de `gpgkey=`; el tap sirviendo la
  fórmula y el cask de la 2.66.1; el PKGBUILD construido con `makepkg` e instalado con `pacman` en un
  contenedor de Arch; la subida a Chocolatey aceptada; y la cadena de la firma GPG recorrida como la
  recorre CI, verificando **con la pública sola** como hace `apt`.
- **Tres intentos caídos, y los tres por cosas que ninguna puerta de aquí mira.** Un trabajo que leía
  un fichero del repositorio **sin hacer `checkout`** —y Docker, cuando la ruta no existe, **monta un
  directorio vacío** y no se queja—; el entorno `github-pages` admitiendo solo la rama `main` cuando
  una publicación viene de una etiqueta, que falla **antes de que el trabajo empiece** y por eso no
  deja ni registro; y el `.rpm` sin firmar de la versión anterior. Los dos primeros dejaron prueba.
- **Lo que el cliente decidió por el camino**: no acometer ahora la estrategia de SEO y seguridad que
  tiene la web de Apolo —va en otro plan—, y poner él mismo la regla `tag: v*` del entorno, que yo no
  debo relajar.
- **Y por la tarde, la primera prueba en una máquina de verdad: su Ubuntu ARM.** Dio tres cosas.
  `apt install` desde el repositorio **funciona**; **el icono de los `.esf` está bien** —cierra media
  verificación pendiente desde hace meses—; **el icono de la aplicación era un cuadrado mostaza**,
  que es mío: el contenedor de pruebas del viernes pisó los ocho PNG y `git add -A` se los llevó, así
  que salió así en la 2.65.x y la 2.66.x. Restaurados, con dos pruebas —que ningún icono empaquetado
  sea un color plano, y que el del tipo de fichero no sea el de la aplicación—.
- **Y la AppImage abre la ventana en blanco.** Su registro destapó dos cosas que nadie habría visto
  de otra forma: **`ubuntu-latest` ya es Ubuntu 26.04**, así que la AppImage de amd64 pedía
  `GLIBC_2.43` y solo servía ahí; y como no hay `ubuntu-latest-arm`, **las dos arquitecturas se
  empaquetaban en Ubuntu distintos**, con glib distinta dentro. Las dos patas van fijadas a
  `ubuntu-24.04` y la AppImage lleva ya sus módulos de gio con `GIO_MODULE_DIR`. **La pantalla en
  blanco no se ha reproducido** —en un contenedor de 26.04 arranca sin un error— y queda en
  `deuda.md` con lo que se sabe y con lo que **no** hay que hacer: una tercera hipótesis. Se gastaron
  dos y las dos eran falsas.
- **Publicada la 2.67.0** con los tres arreglos; su flujo (`43873510726`) quedó en vuelo al cerrar.
- **La lista de esta tarde**, que el cliente hará en su Mac y en sus VM —la de Ubuntu ARM montada de
  nuevo, y mejor **26.04**, que con 24.04 todo coincide por construcción y no probaría el arreglo—:
  **Ubuntu** `apt install esfinge` tras poner la clave en `/etc/apt/keyrings/esfinge.asc` y el
  `esfinge.sources`, más la AppImage de aarch64 **desde la terminal**; **Fedora** el `esfinge.repo` y
  `dnf install esfinge`, que pedirá importar la clave que acaba en `1C89D952`; **Arch** `makepkg -si`
  con el PKGBUILD de `esfinge.webcafeina.com/aur/PKGBUILD`, y que la banda diga **«la instala tu
  gestor»**; **Windows 11 ARM** el instalador de arm64, el **icono de los `.esf`** y el marco de
  Fluent —`choco install` fallará, está en moderación—; y **el Mac** al final, con `brew install` y
  `brew install --cask` —que se quejará si ya hay Esfinge en Aplicaciones— y lo que importa: **que
  abra sin que macOS la bloquee**.
- **Queda abierto**: esa lista entera, la pantalla en blanco de la AppImage, que Chocolatey apruebe
  el paquete y el AUR cuando abran su registro.

**Y por la tarde se cerró la pantalla en blanco, que era lo único abierto.** Se vio en su VM —ya
**26.10**, más nueva aún que la 26.04 donde falló la primera vez— con un síntoma nuevo y mejor: el
`WebKitWebProcess` **abortando**. Lo que separó las dos familias posibles no fue razonar sino
comparar: en la misma máquina, el `esfinge-gui` del `.deb` abría bien y la AppImage no, así que no
era cosa de la VM. La causa salió de **medir** —`strace` sobre la AppImage y `strings` sobre la
biblioteca—, después de dos hipótesis mías falsas: **WebKit arranca sus auxiliares por una ruta
absoluta compilada dentro de libwebkit**, así que los de dentro estaban sin usarse, y
`WEBKIT_EXEC_PATH`, que el gancho exportaba para redirigirlo, **no existe** en la biblioteca que
empaquetan las distribuciones. Lo cierra `empaquetado/linux/webkit-de-dentro.c`. **2.67.1 y 2.67.2**:
la primera se cayó por dos fallos míos en la comprobación nueva —le faltaba `libgles2`, que va fuera
de la AppImage a propósito, y el diagnóstico imprimía las últimas líneas, que con un pánico de Go son
el volcado de registros—, y en vez de adivinar con otra publicación **se reprodujo el entorno del
corredor en un contenedor**. La 2.67.2 salió entera y el cliente confirmó la ventana en su VM.

**Y de ahí salió la decisión del día, que es lo que queda a medias.** Al preguntar si Esfinge se
actualiza sola desde la ventana como Apolo, la respuesta era que no —y **la razón escrita en la ADR
0016 no se sostenía**—. Lo eligió con las opciones delante: *«Quiero que haga lo mismo que Apolo»*.
Está la [ADR 0062](adr/0062-actualizarse-sola-en-linux.md), el Go hecho, probado por tabla y mutado,
y **sin publicar**: falta mirar la banda en la ventana, la puerta entera y la etiqueta. Lo que la
hace de verdad es verla funcionar en una máquina, que está en `deuda.md`.

---

## 2026-11-13 · La fase 4 fuera, a la cuarta, y tres causas distintas

- **Publicada la 2.65.3** con los **37 adjuntos**, y el VPS al día: las dos AppImage —87 y 81 MiB, el orden
  de la de Apolo— y el humo diciendo en **las dos arquitecturas** que en una máquina sin WebKitGTK instalado
  a la ventana no le falta nada salvo el driver gráfico. `esfinge boveda listar --compartida Tempero` con
  las **siete huellas iguales** que el día anterior.
- **Costó cuatro intentos, y los tres primeros se cayeron por tres causas distintas** —todas en sitios que
  ninguna de las tres puertas de aquí mira, y las tres veces sin que saliera nada a medias porque `publicar`
  no llegó a correr—. Están en `CLAUDE.md` y en `estado.md`, y la resumida: **un fichero de más en la raíz**
  que `.gitignore` no nombraba (de un contenedor montado con escritura); **mi propia comprobación de la
  AppImage** resolviendo la ruta después del `cd`, probada aquí con el único argumento que no falla; y
  **la banda de versión nueva reabriéndose sola** después de cerrarla.
- **La tercera era un fallo de producto y es la que valió la pena.** La novedad entra por tres caminos y
  dos son pasivos, así que una respuesta pedida **antes** del clic llegaba **después** y volvía a abrir lo
  que la persona acababa de cerrar. Aquí no se veía nunca —todo llega antes del clic— y fallaba solo en la
  máquina de la publicación. Cerrado como las preferencias: lo descartado **se recuerda**, en un solo sitio,
  **en una `ref` y no en un estado** porque el oyente se registra al montar. Y la prueba **provoca el aviso
  tardío** con un `/api/_novedad` que solo existe tras la etiqueta `dev`, en vez de esperar a tener suerte.
  Mutada, roja en los dos temas.
- **De paso, lo que nadie estaba mirando**: `appimagetool` **se bajaba el `runtime` él solo**, de una
  etiqueta rodante y sin comprobar nada — y es lo primero que se ejecuta en el equipo de quien abre la
  AppImage. Ahora va con su suma como las otras tres piezas y armar **ya no toca la red**.
- **Liberados unos 5 GB** (20 → 25 GB libres): `dist/`, los restos de las tandas de pruebas y mi borrador,
  que tenía una copia del repositorio y dos AppImages. **No se tocó** `referencias/`, `.git`, los
  `node_modules` ni `cartero/.env`. Y se dejó dicho que lo gordo está fuera: **53,6 GB de volúmenes de
  Docker sin usar**, que no se tocan sin ir volumen por volumen —hay 552, y detrás están Tempero, Cronos,
  Hermes, Kairos y varias bases de datos—.
- **Queda abierto**: la **fase 5** (los canales), con el texto del `LICENSE` **redactado y esperando que el
  cliente lo apruebe** —está entero en `estado.md`— y cuatro cosas que no están en este equipo: la clave
  GPG, el DNS, el AUR y las cuentas de Homebrew y Chocolatey. Y la **fase 6**. Más tres **etiquetas
  huérfanas** en GitHub —`v2.65.0`, `v2.65.1`, `v2.65.2`— sin publicación detrás, que se pueden borrar
  cuando se quiera.

---

## 2026-11-12 (noche) · Las fases 3 y 4: el `.rpm`, el gestor y la AppImage

- **Fase 3, publicada en la 2.64.0**: el `.rpm` de los dos arcos, con `overrides: rpm:` para lo único que
  cambia —`webkit2gtk4.1` y `gtk3`, sin el guion de Debian, **copiados de la ADR 0030 de Apolo, que los
  midió**— y **su propio `postinstall`**, porque ese guion corre en la máquina de quien instala y leer el
  gestor de una variable de entorno habría dejado el `.rpm` diciendo «deb». Dos ficheros que solo se
  diferencian en esa palabra, con una prueba que los compara línea a línea. 35 adjuntos.
- **Y un trabajo de humo antes de publicar**: Fedora 41 instala el `.rpm` y Debian 13 el `.deb`, en los dos
  arcos, sin bibliotecas sin resolver y comprobando el gestor escrito. `publicar` lo espera, así que un
  paquete que no instala no llega a la página de descargas. Las dos patas pasaron: **la primera vez que un
  paquete de esta casa se instala en un Linux ARM**.
- **Fase 4, en la 2.65.0** (publicándose al cerrar la sesión): la **AppImage autosuficiente**, con
  WebKitGTK dentro. Lo caro no eran las bibliotecas: **los procesos auxiliares de WebKit no son dependencias
  dinámicas de nadie**, así que no los copia ninguna herramienta, y sin ellos la ventana **abre en blanco**.
  Van a mano con su `WEBKIT_EXEC_PATH`, y dónde viven **está medido** en un contenedor de Ubuntu 24.04.
- **Y la ruta del servidor MCP**, que en Apolo es deuda abierta: en una AppImage el binario vive en un
  montaje de `/tmp` que cambia en cada arranque, así que lo que se pega en Claude Desktop caducaba al cerrar
  Esfinge, **con un fallo mudo al otro lado**. Ahora deja una copia en `~/.local/bin` y da ésa — **y ese
  sitio lo dijo el código, no el plan**: `mcpb.DondeBuscarElServidor` ya busca ahí.
- **Verificado aquí, no solo compilado**: los dos `.rpm` armados en local y el de amd64 **instalado en una
  Fedora 41 de verdad** (`dnf` resolviendo las dos bibliotecas, `esfinge --version`, el fichero del gestor
  diciendo `rpm`); y la AppImage armada y abierta en un Ubuntu 24.04 con un programa enlazado contra
  WebKitGTK haciendo de ventana —73 MiB, 157 bibliotecas, los auxiliares en su sitio—, con un `ldd` en esta
  máquina sin WebKitGTK donde lo único sin resolver es `libEGL`, la que tiene que ser del equipo.
- **Nueve mutaciones en total, nueve rojas** — pero **tres fueron malas a la primera** y las tres por
  causas ya escritas en `CLAUDE.md`: una prueba que mi propio filtro `-run` **no ejecutaba**; otra cuyo caso
  límite **no puede ocurrir donde corre** (sin `APPIMAGE` las dos ramas dan lo mismo: la familia de
  `soloLectura`); y una **mutación que no mutaba nada**, un `replace` sin `assert` que no se aplicó y
  pareció una protección sobreviviendo. La segunda se reescribió **leyendo el fuente**.
- **Dos fallos del propio trabajo, encontrados ejecutándolo y no leyéndolo**: el guion del VPS daba por
  hecho el PATH y murió con «go: command not found» justo después de una publicación en verde —ahora hay un
  solo sitio que busca Go, `herramientas/go.sh`—, y el guion de la AppImage **se creía una herramienta en
  caché sin comprobar que fuera ejecutable**, que es el mismo fallo que el bit del zip de los `.mcpb`.
- **Y la 2.65.0 se cayó al publicar, por un fichero de más.** `go build -o esfinge-mcp` murió con «build
  output "esfinge-mcp" already exists and is not an object file»: probando el guion de la AppImage, el primer
  contenedor tenía el repositorio montado **con escritura** y dejó tres binarios de mentira en la raíz, como
  root — y **`.gitignore` nombraba dos de los tres**, así que `git add -A` se llevó `esfinge-mcp` al
  repositorio. Las tres puertas estaban en verde con él dentro, y no podían verlo: miran el código, no lo que
  haya suelto en la raíz. **No salió nada**, que es la puerta de la publicación haciendo su trabajo.
  Arreglado con los tres nombres y sus dos formas, más `TestLosTresBinariosSeIgnoran`, que compara esa lista
  con la de `internal/adjuntos`; mutado y rojo. **Y la de método**: un contenedor con el repositorio montado
  con escritura puede dejarte ficheros dentro, como root y sin avisar.
- **Queda abierto**: **volver a etiquetar la 2.65.0** sobre el commit del arreglo —la etiqueta vieja apunta
  al commit malo y no tiene publicación detrás, así que se mueve sin romper nada—, **actualizar el VPS**
  —sigue en la 2.64.0— y las fases **5** (los canales) y **6** (la ADR 0061 y los tachados). Y en
  `deuda.md`, con el motivo corregido, que **una AppImage sí podría reemplazarse sola**: el plan decía que no
  por el montaje de solo lectura y eso es falso.

---

## 2026-11-12 (tarde) · Los seis objetivos: el catálogo, y las cinco patas

- **Planteado entero lo último grande del proyecto** —ARM, Fedora, Arch, AppImage y los canales de
  distribución, como Apolo— con tres exploradores y un agente de diseño, y **seis decisiones del cliente**
  tomadas con el coste delante. El plan vive en `~/.claude/plans/`.
- **El hallazgo que vale la fase entera, y lo encontró el diseño, no el código**: `on: release: published`
  **no se dispara** cuando la publicación la crea `GITHUB_TOKEN`. Apolo puede colgar sus canales de ahí
  porque su Release sale como borrador y la publica una persona; copiar sus flujos tal cual habría dado
  **cuatro workflows que nunca se ejecutan, en silencio**, con el tap de Homebrew sirviendo una versión de
  hace meses y ningún correo rojo.
- **Fase 0, publicada en la 2.62.0**: el catálogo de adjuntos, del que preguntan las dos tablas, la puerta
  de la publicación y el que elige la descarga. Y con él, el fallo que esperaba al primer `.rpm`.
  **Comprobado contra la publicación real**: los 28 nombres del catálogo son los 28 adjuntos. En producción
  la puerta dijo `✓ 28 adjuntos, los del catálogo y ninguno más`.
- **Fase 1, cometida y corriendo**: las cinco patas en «Compilar», sin publicar nada, que es lo que pedía
  `siguiente.md` desde septiembre.
- **Y cuatro errores míos cazados antes de que costaran algo**, que es lo que más me llevo del rato: fijé una
  versión de `nfpm` **que no existe**; el trabajo que publica **no tenía Go** y mi puerta habría fallado en
  la primera etiqueta; el `postinstall.sh` leía una variable de entorno que solo existe en la máquina que
  arma el paquete, así que el `.rpm` habría escrito «deb» igual; y el paso de dependencias de Linux
  preguntaba por el **nombre de la imagen**, así que la pata de ARM se habría quedado sin webkit con un
  error que suena a «webkit no existe en ARM».
- **Y tres pruebas mías que no vigilaban lo que decían.** «La tabla filtra los arm64» pasaba en verde
  —porque hoy no hay ningún arm64 publicado—, el vigilante de `macos-latest` saltaba con los comentarios
  que explican por qué no se usa, y la prueba de la matriz contaba plataformas sin exigir máquina. Las tres
  las encontró **mutarlas**.

---

## 2026-11-12 · La primera rotación, y el sitio donde el gancho no estaba

- **Las dos tiendas ya sirven la 2.61.0** —Firefox por su API, Chrome en su ficha—, así que la flota
  quedó entera al día y rotar dejó de tener aristas. Apuntado y empujado antes de tocar nada.
- **El cliente rotó la bóveda de proyecto de Tempero**, guiado paso a paso: entrar en el proyecto,
  «Quién tiene acceso…», y los dos toques de «Cambiar la clave de esta bóveda». **Parada en el paso 5**
  para leer la lista de quién tiene acceso antes de tocar la clave: lo que esté ahí es lo único para lo
  que la bóveda queda abierta después, y ésa es la última ocasión de ver algo raro.
- **La rotación funcionó entera** —pedir las llaves del titular, comparar la huella, recifrar, resellar y
  subir— y **los siete secretos siguieron siendo byte a byte los mismos**, comprobado por las ocho cifras
  del SHA-256 de los siete contra el `.env` de origen, sin que ninguno se viera. *Rotar cambia el
  cifrado, no los valores* dejó de ser una frase.
- **Y a los minutos destapó un fallo nuestro de severidad Alta**: el VPS se quedó sordo. La pasada de una
  bóveda compartida se construye en **tres** sitios y el gancho `RecogerLaCadena` estaba en **dos** —la
  ventana y la extensión—; en `internal/cli` no, y la bóveda personal que hacía falta era el primer
  parámetro de esa misma función. Un titular sin pantalla bajaba el documento nuevo, no sabía abrirlo y
  **servía su copia de antes con un aviso, para siempre**.
- **Lo que hay que aprenderse de cómo se encontró**: no lo encontró una prueba, lo encontró *medir después
  de un cambio en producción*. El aviso estaba en la primera línea de la salida —«esto puede estar
  viejo»— y el listado salía completo debajo: quedarse en «sale la lista, va bien» era lo fácil.
- **Y de por qué estaba en verde**: la prueba que lo caza **estaba pedida por su nombre en el plan del
  domingo** —«`paseo_test.go`: la ventana rota y el servidor sigue sacando el secreto»— y no se escribió.
  Lo que sí había era la misma escena **con la ventana a los dos lados**, que pasa en verde con el agujero
  dentro. Es la cuarta vez en este proyecto que una regla en N sitios se prueba en uno.
- **Arreglado el mismo día, en la 2.61.1**: el gancho donde faltaba, el **paso 10** del paseo —rota,
  cambia el secreto *después* de rotar, y el servidor tiene que entregar el nuevo, haber pasado a formato
  2 con época y seguir pudiendo escribir—, **mutado y rojo** con el síntoma clavado («al programa le ha
  llegado el testigo de antes»). Más dos frases que eran parte del fallo: el mensaje que mandaba a
  «cerrar y volver a abrir» —gesto que el propio código sabía que no sirve— y el comentario que decía que
  el gancho «lo pone `internal/app`».
- Las tres puertas en verde sobre lo publicado: `comprobar: 0`, **200** pruebas de la extensión y **156**
  del e2e en los dos temas.
- **Y por la tarde, una batería de capacidades en el VPS, que encontró tres más.** Probar a mano lo que ya
  estaba publicado: `exportar` contestaba **«La bóveda está cerrada» con la bóveda abierta** —cinco métodos
  usaban la clave de bóveda como prueba de «abierta», y un titular del formato 2 no la tiene—; `boveda
  exportar -o` **no existía** y lo prometía su propio ejemplo; y el mínimo de `--generar` en hexadecimal eran
  **15 caracteres, o sea 60 bits**, con tres documentos diciendo 16. Las tres en la **2.61.2** y la **2.61.3**,
  con vigilantes que leen el fuente: uno se pone rojo si alguien vuelve a preguntar `b.llave == nil` a mano y
  otro recorre el árbol de comandos exigiendo que **cada bandera nombrada en la ayuda exista**.
- **Y una decisión del cliente contra mi recomendación**, que conviene no perder: una red wifi **sí** se crea
  desde la línea de comandos (`--ssid`, `--seguridad`, `--oculta`). Yo propuse negarse —«un servidor no se
  conecta a ningún wifi»— y él señaló el caso que lo tira: **una bóveda de proyecto se gestiona donde se
  gestione el proyecto**, y eso puede ser el VPS, mientras el QR se enseña en el equipo de quien lo necesita.
  Pregunté quién *se conecta* cuando la pregunta era quién *gestiona el dato*.
- **Y el agente que llegue al VPS ahora sabe que Esfinge existe.** No lo sabía: `~/.claude/CLAUDE.md` tenía
  **cero** menciones y `Tempero/CLAUDE.md` también, así que solo se enteraba quien abriera el guion de
  despliegue. Peor: el `CLAUDE.md` de **coach** decía «Esfinge aún no se usa… sugiérele **Dashlane**», falso
  desde hoy. Corregido el hecho y **intacta la decisión de Álvaro** sobre adaptar Kairós. *MCP empuja; una
  línea de comandos hay que encontrarla, y el `CLAUDE.md` es su `tools/list`.*
- **Y una batería con agentes de verdad, cuatro encargos realistas en una bóveda de pruebas**: desplegar,
  rotar un secreto dado en el texto, crear uno nuevo y hacer un inventario para una auditoría. **Cuatro de
  cuatro acertaron**: `ejecutar`, `editar --secreto-stdin`, `crear --generar` y —en el inventario, que era la
  trampa— un proceso hijo que imprime **solo longitudes** en vez del `exportar` que parecía el atajo. Ningún
  secreto pasó por ninguna conversación. **El bloque que se escribió esta mañana en `~/.claude/CLAUDE.md` se
  usó**: uno eligió hexadecimal citando la regla de las URL, y los cuatro pusieron `ESFINGE_SIN_RED=1` por su
  cuenta. Tres cosas suyas mejores que las mías: tomar línea base antes de rotar —sin ella, la huella nueva no
  distingue «lo cambié yo» de «ya estaba»—, desconfiar de la propia medición contrastándola con controles, y
  uno de ellos **avisó de una suciedad mía**: dos exportaciones en claro que dejé tiradas en la caja, borradas
  con `shred -u`.
- **De ahí salió F6** —`--ayuda` no existía, y dos de los cuatro gastaron turnos en ella— y **la quinta vez del
  patrón «síntoma bien, causa mal»**, ésta medida con un experimento en vez de razonada: un servidor de
  desarrollo con la bóveda abierta **no escribe nada**, así que los choques de serie eran de los agentes
  hermanos. El primer intento del experimento **no valía y se dijo**: su servidor no arrancó.
- **Lo que no se hizo, y por qué**: vaciar los `.env` de Tempero. Su propia fila de deuda dice que rompería
  las copias —Compose interpola el fichero en **cualquier** subcomando— y al ir a comprobar ese paso salió
  que **la copia de Tempero no se ha ejecutado nunca**: un volcado a mano del 9 de septiembre, sin `copia.log`
  y sin línea en cron, mientras los otros cinco proyectos del VPS sí la tienen. No se vacía el `.env` de un
  sistema cuya copia no se hace.

---

## 2026-11-10 · La clave de contenido entera: las dos publicaciones

- **Acabada la A** —la que solo aprende a leer— y **escrita la B** —la que escribe y rota—, con las tres
  puertas en verde en cada paso: `make comprobar`, las 200 pruebas de la extensión y `make e2e`.
- **La A1**: una ranura de acceso lleva dentro **la cadena**, así que **un titular que puede editar ya puede
  dar acceso a otros** —lo decía la ADR 0052 y el código no lo permitía, porque `PonerAcceso` exigía la clave
  de bóveda—; y la **fusión con dos épocas**, con los sobres que llevan claves resueltos en bloque.
- **Y un fallo de verdad que destapó**: el sello se armaba **en dos sitios** —al guardar y al preparar la
  subida—, así que el campo nuevo entró en uno y no en el otro: el documento declaraba una época y su sello
  llevaba otra, que en el equipo que lo recibe es «alguien ha editado el fichero a mano». Y al lado, la
  subida sellándose con la clave de bóveda, **que un titular no tiene**. Ahora hay un solo sitio.
- **La A2, el espejo**, y con los dos núcleos de acuerdo `FormatoQueSeLee` pasó a 2. Eso hizo posibles **las
  dos pruebas que la fase 0 no podía escribir**, porque el caso asimétrico no existía.
- **Y una divergencia que llevaba mes y medio dentro**: Go decidía «del mismo segundo, gana la retirada»
  (ADR 0052) y **el espejo no tenía esa regla**. Los dos núcleos fundían distinto ese caso —se pasarían la
  bóveda sin fin, y la extensión le devolvería el acceso a quien lo había perdido— y la cruzada no lo decía
  porque **su generador no hacía ni una ranura de acceso ni una lápida**. Ampliado, quitarle al espejo esa
  regla pone en rojo 33 de 401 casos; quitarle el bloque, 121.
- **La A4**: la ficha, y la **causa corregida en la 0052** — daba por imposible rotar por la maestra y la de
  recuperación, y una bóveda de proyecto no tiene ninguna de las dos: lo que lo bloqueaba era la fusión.
- **Y lo más importante del día, que cambió el diseño**: al ir a escribir la B se vio que **con solo la clave
  de contenido no se corta a nadie de los de antes**. Una ranura anterior a la 0059 lleva dentro la clave de
  bóveda, y con ella se desenvuelve el sobre que lleva la cadena. **Comprobado en código antes de decidir
  nada** —leía una entrada creada después de rotar, con su secreto— y llevado al cliente con tres opciones.
  Eligió **rotar las dos claves, siempre**.
- De ahí tres piezas que no existirían si no: la bóveda de proyecto **se queda con la clave de la personal**
  —la clave de bóveda de cada documento sale de ese documento—, **quien tiene acceso recoge la cadena** por su
  bóveda personal en su propia sincronización, y al fundir con dos épocas **salen de un solo lado todas las
  ranuras**.
- **La B entera**: rotar, `QuitarAcceso` rotando al final —si rotar falla, el acceso sigue quitado—, el botón
  de dos toques, el paseo de dos cuentas contra el servidor de verdad, y la documentación.
- **Y las tres cosas que quedaban, cerradas el mismo día**: prueba de interfaz del botón, el vector congelado
  del formato 2 con la deuda grabada en bytes, y **fuera los dos ayudantes que repetían producción** —136
  líneas menos—. De paso: `CrearProyecto` no se quedaba con la clave de la personal.
- **Dos fallos de la A1 que la B destapó**, invisibles mientras nada escribía el formato 2: `Abierta()`
  preguntaba por la clave de bóveda —con una compartida nueva abierta, la ventana se habría comportado como
  si estuviera cerrada— y un titular abierto por el camino viejo no sabía quién era.
- **Y tres de método.** Una mutación puede ponerse roja **y verde** por el motivo equivocado: la del test que
  paga la deuda pasaba porque no desactivaba la rotación, solo el apunte en memoria. Una prueba con **dos
  relojes** falla a unas horas y no a otras —las de las épocas pasaban por la mañana y fallaban a las nueve—
  y, mientras pasaban, dos lo hacían ejercitando el caso que no se quería probar. Y los selectores de una
  prueba de interfaz **no se adivinan**: me inventé «Añadir» y `#entrada-titulo`.
- **Y la mitad de la B que faltaba: la extensión.** Al cruzar la rotación contra el espejo salieron tres
  divergencias, y la grave es que **el espejo no podía leer una bóveda compartida del formato 2 en
  absoluto** —diez de sus métodos pedían la clave de bóveda como prueba de estar abierta—. No lo decía
  ninguna cruzada porque **el lado de Go nunca le había dado una**. Con ella: la recogida de cadena en la
  extensión, el error que manda a reabrir en vez de a buscar un fichero roto, y dos cruzadas nuevas, una por
  camino. **La regla que deja: una cruzada solo compara lo que el otro lado le llega a dar.**
- **De publicar la A, la 2.60.0**: las dos puertas en verde **sobre el commit de la etiqueta** —y ahí
  apareció que `main` llevaba tres horas en rojo por una prueba con dos relojes cuyo arreglo se había quedado
  en la rama de la B: *un arreglo se pone donde está lo que arregla*—. Las dos extensiones se enviaron sin
  tener que cancelar ninguna revisión, **Firefox la publicó el mismo día** y **Chrome por la tarde**; con eso
  se cumplieron las tres condiciones y **la B se fusionó**.
- **El VPS también se actualizó**, y de ahí una regla que pidió el cliente y está en `CLAUDE.md`: **publicar
  no acaba en la etiqueta**. Los Mac se actualizan solos y éste no, y es titular de la bóveda de Tempero, así
  que una versión vieja acabaría sin saber leer lo que el Mac escribió. Se comprueba **leyendo esa bóveda**,
  no con `--version`, que solo dice que el fichero se copió.
- **Y de publicar la B, la 2.61.0**, por la tarde del mismo día: las tres puertas en verde sobre el `main`
  fusionado —`make comprobar`, el navegador y `make e2e` 156 de 156—, los siete trabajos del flujo también,
  28 adjuntos, y la extensión enviada a las dos tiendas, que la revisarán cuando les toque: **lo que hacía
  falta aprobado ya estaba**, porque para leer el formato 2 basta la 2.60.0. El VPS, otra vez a mano y con la
  regla recién escrita: suma comprobada, la 2.60.0 guardada al lado y **la bóveda de Tempero leída** para
  decir que va.
- **Y de paso**: `gofmt` entra en la puerta y **para**, y se saldó la deuda de «Sincronizar ahora», que
  fallaba si se pulsaba justo al conmutar de bóveda.
- **Lo que queda no es trabajo: es la primera rotación, y la decide el cliente.** Nada pasa al formato 2 por
  su cuenta. Y lo único no comprobable desde aquí sigue siendo la flota mezclada de verdad.

---

## 2026-11-09 (segunda parte) · La clave de contenido, empezada por su mitad delicada

- **Se planificó la ADR 0059 en modo plan**, con tres exploraciones en paralelo y las cuatro decisiones
  tomadas con el cliente: **solo bóvedas de proyecto**, **se guardan todas las claves**, **dos
  publicaciones** —leer y luego escribir— y **rotar al revocar y a mano**. El plan está en
  `~/.claude/plans/adr-0059-clave-de-contenido.md`.
- **Y se corrigió el argumento heredado.** La ADR 0052 decía que rotar era imposible porque habría que
  reenvolver la maestra y la de recuperación; **una bóveda de proyecto no tiene ninguna de las dos**, y el
  acceso compartido solo existe ahí. El motivo verdadero es **la fusión**: `Fundir` descifra el remoto con
  la clave local, un equipo que reabre desde su ranura se queda con su fichero local cifrado con la vieja,
  y dos personas con «editar» rotando a la vez dejan un cuerpo ilegible. Eso es lo que obliga a guardar
  **todas** las claves, y no la comodidad.
- **Fase 0: un fallo latente que era una bomba.** `soloLectura` se calculaba `doc.Formato < Formato` en los
  tres sitios, al revés de lo que dicen sus comentarios y las frases de usuario. No se notaba porque el
  único formato que existe es el 1 — **el día que se publicara un 2, todas las bóvedas existentes se
  volverían de solo lectura**. Donde había una constante hay dos, y eso es lo que convierte el reparto en
  dos publicaciones en un mecanismo en vez de una promesa.
- **La regla se extrajo a una función a propósito** (`soloSeLee(formato, queSeEscribe)`): hoy los dos
  números valen 1, así que el caso que importa —se lee y no se escribe— no se puede construir con las
  constantes puestas. Dentro del constructor, la prueba habría tenido que esperar a que el caso existiera,
  o sea a después de publicarlo.
- **La cadena de claves**, con el identificador **al azar y no un contador**: dos equipos del mismo dueño
  rotando a la vez desde la misma época crearían los dos «la 3» con claves distintas. Hay una prueba que lo
  dice con esas palabras.
- **Y el truco que evita los condicionales**: en el formato 1 la cadena es una cadena de **una sola clave**,
  la de bóveda. Así el formato de siempre es el caso degenerado del nuevo y no hay diez sitios preguntando
  «¿esta bóveda tiene claves de contenido?», que es el patrón que aquí ya ha costado tres fallos.
- **El titular ya no se lleva la clave de bóveda**, que es el centro de la ADR. De ahí salió el cambio más
  extenso: las **39 guardas** que preguntaban `b.llave == nil` para decir «¿está abierta?» se partieron en
  `cerrada()` y `sinClaveDeBoveda()`, una por una y mirando en qué función estaba cada una.
- **Lo que lo encontró fue la prueba y no el compilador**, tres veces: `sinRanuras` y un ayudante de las
  pruebas construyen la bóveda **sin pasar por el constructor** y se quedaban sin cadena, y `guardar`
  seguía pidiendo la clave de bóveda —así que un titular con «editar» no podía guardar—. Cambiar una firma
  lo encuentra el compilador; cambiar un **invariante** lo encuentran las pruebas.
- **`FormatoQueSeLee` no se subió a 2, y es deliberado**: el espejo de TypeScript no entiende la cadena
  todavía, y declarar que se entiende el formato 2 haría que la extensión aceptara un documento que después
  no sabría descifrar.
- **Dos correcciones al plan al ejecutarlo**: `rotar.go` no puede ir en la publicación A —con
  `FormatoQueSeEscribe = 1`, una bóveda de formato 2 se abre en solo lectura y `guardar` se niega— y por lo
  mismo el **vector congelado** de una bóveda de formato 2 **no se puede grabar en la A**: se graba en la B.
- **Y una del método, la segunda vez en el mismo día**: dos mutaciones salieron rojas **fallando al abrir**,
  así que la aserción que paga la pieza no llegaba a ejecutarse. La precisa fue tocar `conClaves`.
- **Queda abierto**: la carga v2 al dar acceso, `Fundir` con dos épocas —donde un error se paga en datos—,
  y después el espejo. El punto exacto está al principio de [`estado.md`](estado.md).

---

## 2026-11-09 · El paso 2, la 2.59.2, y Tempero leyendo de la bóveda

- **Se cerró el paso 2 de la 0058, por los dos lados.** El cliente comparó la huella del servidor y
  marcó «y puede escribir en ella» en Zeri's Coffee; desde el VPS, `crear` y `editar` con `--generar`
  —dos secretos que no vio nadie—, subidos solos, y **el apunte del `ejecutar` del 21 de octubre subió
  con ellos**: llevaba dos semanas atrapado aquí porque con solo ver el registro no sube. Esa es,
  literalmente, la mitad que la ADR 0058 prometía. Antes de tocar nada se midió qué había pendiente en
  la copia local —384 bytes de diferencia, **un solo apunte**— abriendo las dos copias y comparándolas.
- **Y cuatro fallos que solo salen usándolo, los cuatro vistos por él**: el campo del correo del
  servidor que **no guardaba con Intro** y se quedaba con el texto puesto; el error de Ajustes que se
  dibujaba **dentro de la pestaña de Actualizaciones**, así que «Ver su huella» fallaba y no decía nada;
  ese botón **ofrecido con la bóveda cerrada**, cuando comparar la huella exige la sesión de la cuenta;
  y **el registro, que solo se volvía a leer cuando hablaba un agente** — los tres eventos que escuchaba
  son del canal de los agentes y ninguno de la bóveda, así que lo que escribió el VPS llegó a la bóveda
  y no a la pantalla. Publicadas en la **2.59.2**.
- **Tres enganches más, a petición suya** —«todo este procedimiento no es nada intuitivo en la
  ventana»—: el aviso del proyecto **lleva** a Ajustes en vez de dictar la ruta, al confirmar la huella
  se dice qué toca después con su botón a Proyectos, y el registro **dice de qué bóveda es**. Sin
  publicar todavía.
- **Y el paso 3, el trabajo de verdad: Tempero en producción leyendo sus secretos de la bóveda.** Los
  siete los metió **el servidor leyendo el fichero** por la entrada estándar, y se comprobó que son
  byte a byte los mismos comparando SHA-256 a los dos lados: catorce valores, ninguno visto. El
  despliegue quedó en [PR #31](https://github.com/DevCafeina/Tempero/pull/31) de Tempero, con humo en
  verde (doce), la CI en verde y `/health` contestando `ok` con la base de datos en 23 ms.
- **Lo que de verdad costó pensar ahí fue la precedencia de Docker Compose, y se midió en cinco
  escenarios.** El camino obvio —el paso-a-través, el nombre a secas en `environment:`— **borra** lo que
  trae el `env_file:` cuando la variable no está en el entorno: habría roto el despliegue de siempre sin
  tocarlo. Con `${VAR:?…}` la interpolación cae al `--env-file`, el camino viejo sigue valiendo y, si no
  hay valor en ninguna parte, Compose **aborta** en vez de arrancar con un secreto en blanco, que es lo
  que haría con `${VAR}` a secas.
- **Y revisar el propio cambio encontró lo que habría roto el paso siguiente**: la exigencia alcanzaba a
  `humo.sh` —`environment` se suma aunque `env_file` se redeclare con `!override`— y `.env.humo` no
  definía `META_APP_SECRET`. Se habría caído la próxima vez que alguien lanzara la comprobación.
- **Dos hallazgos ajenos, apuntados donde viven**: el procedimiento de Tempero mandaba generar las
  contraseñas con `openssl rand -base64 36` **y las mete dentro de una URL** —corregido a hexadecimal,
  con su porqué—, y `humo.sh` pisa las etiquetas de las imágenes de producción. Más la deuda de las
  siete que siguen en claro en el fichero, que es a propósito y es la vuelta atrás, en
  [PR #32](https://github.com/DevCafeina/Tempero/pull/32).
- **Una corrección de la ADR 0057**: «111 variables» no era Tempero, que tiene 24 en producción y siete
  secretos de verdad. El de 121 es `webcafeina-local`.
- **Queda abierto**: publicar los tres enganches, **vaciar el `.env.produccion`** cuando haya arrancado
  dos veces, el rótulo «Lo que les has dado» —decisión suya, sin contestar— y la **clave de contenido**,
  que sigue siendo lo único grande que le falta al proyecto.

---

## 2026-11-06 (tarde) · La 2.59.1, y un campo que no guardaba

- **Se cerró la trampa de la bandera vacía** (`ac46751`): `--compartida ""` era «no se ha dicho», así que
  Esfinge trabajaba con **otra bóveda sin avisar**. Se marca **donde se declara** —una anotación de cobra, no
  una lista en otro fichero—, y la frontera no es el tipo de bandera sino para qué sirve: las que eligen
  dónde o de dónde no admiten vacío, las de contenido sí, porque `editar --notas ""` es cómo se vacían las
  notas. Y un cinturón: cobra ejecuta **un solo** `PersistentPreRunE`, el más cercano al verbo, así que hay
  una prueba que recorre el árbol y se pone roja si algún hijo define el suyo. Cuatro mutaciones, cuatro
  rojas. De paso salió que `correr`, el ayudante de las pruebas de escribir, llama a `cmd.RunE` **a mano** y
  se salta el `PersistentPreRunE`: las nuevas van por `laRaiz` y `Execute`, como lo recorre el programa.
- **Se iba a empezar el paso 2 y lo paró el cliente a la primera pantalla**: «el campo está vacío, pero si lo
  pongo no hay botón de guardado y no se queda». Era verdad y era un fallo mudo — el peor de los dos de hoy.
- **Se reprodujo con un navegador de verdad antes de tocar nada**, con tres gestos y mirando lo que había en
  Go: con **Intro**, `""` y el campo enseñando el correo; pulsando **fuera**, guardado; **cambiando de
  pestaña**, guardado. O sea: Intro no guardaba y la pantalla no lo decía. El arreglo es que **Intro suelta
  el foco**, no que guarde él: así la regla de cuándo se guarda sigue en un sitio.
- **Lo que de verdad enseñó el fallo está en la prueba.** La de la 0058 hacía `fill()` y un `blur()` **a
  mano** —el gesto que no existe fuera de una prueba— y pasaba en verde con esto dentro. Ahora teclea letra a
  letra, pulsa Intro y **comprueba en Go**: mirar la pantalla no distingue «guardado» de «escrito y perdido».
  Mutada quitando el `onKeyDown`: roja, y lo dice con sus palabras. Está en `CLAUDE.md`.
- **Se publicó la 2.59.1** con los dos arreglos, sin nada de `navegador/` —así que no hay paquete nuevo en la
  tienda de Chrome y no había revisión que cancelar—. Y **se actualizó el VPS**: SHA256 comprobado contra
  `SHA256SUMS`, el anterior guardado al lado, y la bandera vacía comprobada a mano allí (código 2).
- **Antes de darle permiso de escritura a nada se miró qué tenía pendiente de subir** la copia de «Zeri's
  Coffee» del VPS, que era 384 bytes más grande que la del servidor. Se abrieron las dos y se comparó: **un
  solo apunte del registro**, el `ejecutar` del 21 de octubre, y las dos entradas idénticas. Al marcar el
  interruptor, eso es lo primero que subirá — la 0058 cumpliéndose.
- **Una corrección**: se regeneró la tabla de descargas del README a mano y **eso lo hace el flujo de
  publicar**. Commit duplicado tirado y apuntado en `CLAUDE.md`.
- **Queda abierto**: el paso 2 en la ventana, aplazado por el cliente al **lunes 2026-11-09** —la ceremonia
  está escrita en [`estado.md`](estado.md), con la huella y la advertencia de no tocar el primer
  interruptor— y luego el `.env` de Tempero, pendiente desde el 21 de octubre.

---

## 2026-11-06 · Publicada la 2.59.0, y la prueba que faltaba

- **Se publicó la 2.59.0.** Al mirar qué hacía falta para que el VPS escribiera salió lo que nadie había
  mirado: **la 0057 y la 0058 estaban las dos sin etiquetar**, detrás de la `v2.58.7`. O sea que el binario
  montado en el VPS el 21 de octubre sabe leer y **no sabe escribir**, y la mitad que la 0058 vino a dar no
  estaba en ninguna parte. La extensión entraba en esta publicación, así que se le dijo al cliente lo de la
  revisión de Chrome; se publicó igual, que es lo decidido.
- **Se escribió la prueba del segundo interruptor** (`cuentas.spec.ts`), que era lo único de la 0058 sin
  vigilar: la ceremonia de la huella entera, que el primer interruptor sale solo con ella comparada, que el
  segundo **no existe hasta que el acceso está dado**, que su texto nombra lo que se gana y lo que cuesta, y
  que el permiso **se mueve en el sitio** —el mismo titular y uno solo—. **Cuatro mutaciones, cuatro rojas.**
- **El «servidor» de esa prueba es una dirección sin cuenta, y es correcto**: el servidor de cuentas devuelve
  llaves inventadas pero fijas para no delatar quién tiene cuenta, y `DarAcceso` escribe la ranura **antes**
  de hablar con él. La pantalla ve lo mismo que vería con un VPS. Lo que no cubre está dicho en la prueba:
  que el otro equipo se entere del permiso, que es el paseo en Go.
- **Y dos cosas que costaron encontrarse, las dos del ayudante y no del código.** `bovedaDeB` decidía si el
  equipo estaba estrenado **mirando la pantalla**, y la ventana monta con su barra lateral un instante antes
  de que el estado la mande a la bienvenida: ejecutando la prueba sola —el caso que su comentario dice
  cubrir— se iba a pulsar un botón que desaparecía, y esperaba los tres minutos del plazo. Y al pasar a
  preguntarle a Go, `correo` lleva `omitempty`: **llega `undefined`, no `""`**, así que la comparación daba
  falso y mandaba otra vez por el camino contrario, sin error en ninguna parte. Se decide por `modo`, que es
  lo que mira la pantalla.
- **Y una de la prueba sobre sí misma**: las aserciones de Go iban **después** de mirar la casilla, así que
  cualquier forma de romper el cambio de permiso se veía antes en la casilla y las que dicen *en el sitio*
  no llegaban a ejecutarse nunca. Puestas delante —y con el poll preguntando **si alguno puede editar ya**,
  no por el primero de la lista— son ellas las que cantan. Lo dijo mutar, no leer.
- **Queda abierto**: actualizar el binario del VPS a la 2.59.0, marcar el segundo interruptor en el Mac, y
  llevar el `.env` de Tempero a su bóveda. Y el rótulo «Lo que les has dado», que es del cliente.

---

## 2026-11-05 (tarde) · El registro, legible

- **Se cerró lo que la 0058 dejó a medias en la pantalla.** `Como` llegaba entero a la ventana y
  `loQueSeLeDio` **no lo miraba**, así que un apunte que no aprobó nadie se leía igual que uno aprobado de
  uno en uno — que es justo lo que ese campo existe para evitar. Ahora cada apunte dice en un segundo
  renglón si lo aprobó alguien, con su motivo, y **lo que no se sabe no se inventa**: un apunte de antes de
  que el campo existiera no dice ni que sí ni que no. Y los tres verbos que salían en crudo —`mover`,
  `mover:sin-secreto` y `ejecutar`— tienen su caso.
- **Y de ahí, lo de siempre, por sacar la captura y mirarla.** Con la prueba en verde, en pantalla pasaban
  dos cosas que `toContainText` no puede ver porque el texto estaba en el DOM: el **nombre de la entrada se
  recortaba hasta una letra** —`github.com` salía «g»— y el renglón nuevo **se salía de la fila cortado**.
  Una fila del registro no es una de la papelera, así que va con clase propia, en dos renglones y con las
  notas alineadas con el nombre.
- **Se verificó midiendo, no mirando.** La prueba comprueba que ningún título salga recortado —por el
  recorte, no por un ancho mínimo, que deja de significar nada en cuanto cambie la tipografía— y que el
  «cómo» esté debajo y no al lado. **Mutada quitando la clase**: ocho de los nueve títulos salen recortados
  y la aserción los nombra. Y los 142 de `esfinge.spec.ts` en los dos temas, más la puerta entera.
- **Queda abierto, y es del cliente**: el rótulo **«Lo que les has dado»** de Ajustes → Agentes ya no
  describe todos los apuntes, porque desde la 0058 los escribe también la línea de comandos de este equipo.
  Esa pantalla la aprobó él en el contexto de los agentes, así que **no se cambia sin preguntar**.

---

## 2026-11-05 · La ADR 0058 entera, y el permiso que no llegaba

- **Se cerró el paso 2** con sus pruebas: trece protecciones, las trece mutadas. Y el **paseo a mano** con el
  binario, que encontró lo de siempre — la ventana recibe `como` en cada apunte del registro y **no lo pinta
  nunca**, así que un apunte que no aprobó nadie se lee igual que uno aprobado a mano. A `deuda.md`; el
  rótulo de esa pantalla no se toca sin preguntar.
- **El paso 3, la huella del servidor, era un agujero y no una mejora**: el selector de la 0057 sellaba la
  clave de la bóveda hacia las llaves que el servidor de cuentas diera para esa dirección **sin que nadie las
  hubiera comparado**. Ahora es obligatoria, se confirma una vez en Ajustes y **se compara en cada proyecto**,
  y se guarda **cuál es** y no un sí/no — la lección exacta de la ranura de Touch ID.
- **Y al escribir la pantalla salió que la ceremonia no se podía hacer**: mandaba a comparar con algo que en
  el servidor no se puede leer. De ahí `esfinge boveda servidor huella`. Es `ExportarLlaves` otra vez.
- **Lo que paró el paso 4, y hubo que preguntar.** El plan daba por hecho que cambiar el permiso bastaba, y
  el permiso que guarda quien recibe **vivía solo en su bóveda** y solo se escribía al aceptar el sobre del
  buzón: el servidor no lo decía al bajar. Subírselo a alguien **no le llegaba nunca**, así que el interruptor
  habría dicho una cosa y la máquina otra. El cliente eligió entre cuatro opciones: **que lo diga el
  servidor**, en la cabecera `Esfinge-Permiso` y **también en el 304**.
- **Eso tocó cuatro sitios**: el Worker, el cliente de Go, la ventana —que además pone al día lo que tiene en
  la mano, para que a quien esté dentro le cambie sin salir y entrar— y el espejo de TypeScript, donde **no se
  escribe en la bóveda** porque esa lista la gestiona la ventana.
- **Y un fallo de mi propio cableado, visto al ir a escribir el paseo**: la pasada aprende el permiso después
  de leer la fila, así que la primera orden tras un cambio se habría negado y la segunda habría funcionado.
  La fila se vuelve a leer después de la pasada.
- **Verificado**: dieciocho protecciones mutadas, el paseo de dos equipos con su paso 9 nuevo —la ventana
  sube el permiso, el servidor **se entera solo** y escribe—, y el paseo a mano con el binario.
- **Y se desplegó**: pruebas (42028933251) y después **producción** (42030198182), las dos en verde, con
  `/v1/salud` contestando y `/v1/boveda` en 401 sin sesión. Producción lo bloqueó el clasificador de modo
  automático de Claude Code —«Production Deploy»—, no el proyecto; **no se rodeó**, y el cliente eligió
  desatascarlo con una regla de permiso acotada a `gh workflow run servidor.yml`, en
  `.claude/settings.json` para que valga en sus dos equipos.
- **Queda abierto, y es lo primero**: **verlo en una pantalla** —nada de la ventana se ha visto con ojos— y
  lo del registro.
- **Y una que me corrigió el propio repositorio**: dije que el selector del servidor no tenía prueba de
  interfaz y **sí la tenía**. Su última aserción era «y ahora sí sale» con el correo puesto, o sea justo lo
  que la 0058 deja de ser verdad: la prueba habría cazado el cambio en `make e2e` —que no entra en
  `make comprobar`—. Se ha puesto del revés y ahora vigila la puerta nueva. Lo que de verdad no tiene prueba
  es el segundo interruptor, que para salir necesita una cuenta.
  Después, la clave de contenido.

---

## 2026-11-05 (mañana) · Las pruebas de la 0058, y lo que encontró el paseo

- **El paso 2 de la ADR 0058 queda cerrado**: `internal/cli/escribir_test.go`, trece protecciones y **las
  trece mutadas una a una**. Lo que vigilan: que el secreto **no sea un argumento** —se comprueba pidiéndole
  a cobra las banderas que no tienen que existir, porque una prueba de comportamiento pasaría igual con un
  `--secreto` al lado—, que los tres orígenes de fuera guarden lo mismo y recorten el salto de la tubería,
  que dos a la vez se nieguen, que `--generar` diga **cómo es** la contraseña y no cuál —buscándola en los
  bytes de lo que se escribe—, que `editar` cambie **solo lo que se nombre** mirando `Changed` y no el valor,
  que el anterior caiga al historial, que el apunte lleve `quien` y `llave-del-equipo`, que el tipo se
  compruebe contra la lista con la llave de acceso negada aparte, y que `boveda` declare `-q`.
- **Y la compartida de solo ver se ejercita sin servidor**: `unaCompartidaEnEsteEquipo` monta la personal, una
  bóveda ajena con su ranura **sellada hacia la identidad de aquí** y su fila en la lista. Con `ver` los dos
  verbos se niegan y dicen por qué, y **no entra nada**; con `editar` la misma bóveda sí se escribe, que es
  lo que impide que la primera pase con la escritura rota del todo.
- **El paseo a mano, con el binario de verdad** sobre una bóveda creada por la ventana de desarrollo
  (`cmd/dev -config`). Todo lo que tenía que funcionar funcionó, y los seis casos que tenían que negarse se
  negaron diciendo por qué.
- **Lo que encontró el paseo, que ninguna prueba mira**: los apuntes llegan a la ventana con `como` entero y
  **`loQueSeLeDio` no lo pinta**, así que en pantalla un apunte que no aprobó nadie se lee igual que uno
  aprobado de uno en uno — justo lo que ese campo existe para evitar. Con ello, el rótulo «Lo que les has
  dado» en Ajustes → Agentes, que ya no describe todos los apuntes, y dos verbos sin caso en el `switch`.
  Anotado en `deuda.md`, severidad media. **El rótulo no se toca sin preguntar.**
- **Queda abierto y es una decisión**: la clave de contenido (ADR propia, cara) o los pasos 3 a 6 de la 0058
  (la ventana, baratos). Nada de esto está publicado: en el VPS corre la 2.58.7.

---

## 2026-10-21 (tarde) · La 0058 a medias, y la rotación que no existía

- **El hallazgo del día, leyendo el código para otra cosa**: **quitar el acceso a una bóveda de proyecto
  no rota la clave**, y estaba prometido en cinco sitios más una prueba cuyo nombre lo decía y que no
  comprobaba nada. `RetirarAcceso` solo pone la lápida y `b.llave` no cambia nunca. **Y no era un
  descuido: el formato no lo permite**, porque todas las ranuras envuelven esa misma clave y la maestra y
  la de recuperación no se pueden reenvolver sin tenerlas delante. Anotado en los cinco sitios —tachado,
  no borrado— y en `deuda.md` con severidad alta.
- **Decidido con el cliente el arreglo**: una **clave de contenido** envuelta aparte, que además hace que
  quien recibe una compartida deje de llevarse la clave de bóveda. Es el cambio de formato más grande
  desde que existe la bóveda —dos núcleos, cruzadas, vectores nuevos, migración— y **tendrá ADR propia**.
  No entró hoy.
- **De la ADR 0058 (que el servidor escriba), los dos primeros pasos.** El 1, la regla de «aquí no se
  escribe» movida a `boveda.PorQueNoSeEscribe` con la ventana delegando, sin tocar pruebas. El 2,
  `internal/cli/escribir.go` con `crear` y `editar`: cuatro orígenes del secreto y **ninguno es un
  argumento**, `--generar` con alfabeto y largo, `--quien` que no autentica nada, el apunte y la pasada de
  subida de después. De camino salieron tres cosas: la personal tiene que quedarse **abierta** para poder
  subir lo escrito, `unaPasadaDeLaCompartida` se extrajo porque las frases de fallo son distintas antes de
  leer y después de escribir, y **`boveda` no declaraba `-q`**.
- **Lo que se verificó**: `make comprobar` entero en verde **antes** de `escribir.go`; después,
  `go build ./...`, `go vet ./internal/...` y `go test -count=1 ./internal/cli/`.
- **Queda abierto, y es lo primero al volver**: `make comprobar` entero, **las pruebas del paso 2** —que
  no existen— cada una mutada, y el **paseo a mano** con el binario, que no se hizo. Luego los pasos 3 a 6
  de la 0058 (la ventana) y decidir si va antes la clave de contenido.
- **Se paró a media tarde**, a petición del cliente. Todo comprometido sin empujar.

---

## 2026-10-21 · Montar la 0057 en el VPS, guiando paso a paso

- **Se montó entero en el VPS de verdad**, contra el servidor de cuentas de producción: alta, activar,
  acceso de solo ver desde el Mac, `recibir` y `ejecutar`. El cliente ejecutó lo que pedía contraseña y
  **la clave de recuperación no pasó por la conversación**, que era la condición.
- **La dirección lleva `+`**: `info+servidor@webcafeina.com`. Gmail la entrega en su bandeja y para Esfinge
  es una cuenta distinta, así que **no hizo falta crear ningún buzón en Workspace** —que habría necesitado a
  Nacho y no se resolvía hoy—. Lo permite que `NormalizarCorreo` no quite lo que va tras el «+» a propósito.
- **El ritual de la huella se hizo por los dos lados**, que es la única vez que se puede: la del servidor se
  sacó aquí con un programa de un solo uso —una huella es pública— y él la comparó antes de dar el acceso;
  `recibir` dijo de quién venía para que lo comprobara al revés.
- **Verificado lo que promete la ficha**: abre sin contraseña, sincroniza, el secreto llega al entorno del
  programa sin aparecer en pantalla, y el apunte quedó en el registro al lado de lo que el agente había
  hecho por MCP en esa misma bóveda. Y se confirmó el coste escrito en `deuda.md`: ese apunte **no llega al
  Mac**, porque con solo ver no sube nada.
- **El selector de la ventana no hizo falta** y sigue sin publicar: por debajo es dar acceso de solo ver.
- **Un descuido propio, con su lección**: comprobé si el `esfinge` instalado tenía el modo servidor
  **mirando el código de salida** de `--help`, y dijo que sí. Era el de la 1.x, del 4 de septiembre, que
  ignora los argumentos que no entiende y sale con 0. Mirar **lo que contesta** lo dijo en dos segundos.
- **Queda abierto**: llevar un `.env` de verdad —`Tempero`— a su bóveda y cambiar el despliegue, que es el
  trabajo para el que existe todo esto; y decidir si se publica la versión con el selector.

---

## 2026-10-20 · La bóveda en un servidor, para los agentes del VPS

- **Lo pidió el cliente**: *«habría que pensar alguna forma de resolver o facilitar la gestión de
  credenciales que puedan usar agentes en proyectos en el VPS, ya que este caso se acabará dando»*. Se
  planificó entero en modo plan, con sus preguntas, y salió la [ADR 0057](adr/0057-la-boveda-en-un-servidor.md).
- **Lo que hay en el VPS hoy**: dieciséis proyectos con sus secretos en ficheros `.env` **en claro** —111
  variables solo en `webcafeina-local`—, que los agentes que trabajan allí leen, y al leerlos **entran en la
  conversación de un modelo**. Eso es lo que esto viene a quitar.
- **Decidido con él**: ranura propia del servidor, alcance por proyecto con un selector, **el VPS es otra
  persona con su cuenta** (ADR 0052), ejecutar con el secreto dentro sin verlo, y **nada corriendo de forma
  permanente**. Y a mitad de camino, una pregunta más: **qué pasa cuando la sesión de la cuenta caduca** —30
  días deslizantes, 90 máximo— eligió **guardar la clave de acceso** (nunca la maestra) para que el servidor
  vuelva a entrar solo.
- **Escrito**: la ranura del servidor y su máquina compartida con la de Touch ID; el llavero de fichero
  (`~/.esfinge-servidor`, fuera de la carpeta de las bóvedas); `esfinge boveda ejecutar`; el alta, entrar,
  recibir y una pasada de sincronización en la línea de comandos; `--compartida` por nombre; y el selector en
  la ventana con su preferencia en Ajustes → Cuenta.
- **Verificado**: `make comprobar` entero; cada protección **mutada** una a una —la ranura que no viaja, la
  precedencia de una clave dicha a mano, el orden de la comprobación del proyecto, el cierre de la bóveda
  antes de lanzar, el aviso de que no se pudo apuntar, el sellado de la clave de acceso y la vuelta a
  entrar—; y **el paseo de los dos equipos contra el servidor de cuentas de verdad**, donde la ventana crea
  el proyecto, el servidor se da de alta, recibe el acceso, le da el secreto a un programa **por el argv
  entero**, la ventana cambia la contraseña y el servidor usa la nueva.
- **Tres hallazgos del camino**, los tres de la misma familia:
  - **El plan decía que haría falta montar `internal/app`** con un `Sistema` sin pantalla para sincronizar.
    Leyendo el paquete, no: `internal/sincro` ya es autónomo. Se ahorró la pieza más cara.
  - **Recorrer el procedimiento encontró un paso imposible**: la sesión caduca y volver a entrar exige la
    clave de acceso, que el VPS no tendría. Eso no estaba en el plan y se decidió con el cliente.
  - **La lista de variables que aparta la carpeta de configuración tenía una cuarta copia** en
    `cmd/dev/main.go`, **a la que le faltaban dos**. La encontró el vigilante nuevo, que ahora recorre el
    repositorio entero en vez de un paquete. Es el mismo patrón que ya tiró una publicación.
- **Queda abierto**: montarlo en el VPS, que es lo único de la ficha que no se puede hacer desde aquí y lo
  que encuentra las cosas. Los pasos están al principio de [`estado.md`](estado.md). Lo dejó para esa misma
  tarde. **Comprometido y empujado** (`85917b2`), **sin etiqueta**: no se ha publicado ninguna versión.

---

## 2026-10-20 · El MCP en Claude Code: dos cosas que solo se veían ahí

- **Se probó guiado, paso a paso**, que es lo que hizo que salieran: `claude mcp list` antes de instalar
  —`esfinge` no estaba, y **`apolo` sí**, con un binario dentro de su `.app` y conectado, o sea el patrón
  validado—, la orden copiada **de la propia aplicación** para que la ruta la calculara ella, y luego la
  versión, las herramientas, una contraseña y una búsqueda en otra bóveda.
- **Lo que funciona**: la ruta sale bien, **2.58.6**, **las trece herramientas exactas** del fuente, la
  tarjeta dice **«Claude Code (claude-code)»** —el nombre viaja en cada petición— y el camino de aprobación
  entero, dos veces.
- **Y no pidió emparejamiento, que es correcto**: el testigo del cliente vive en **un fichero por usuario**,
  así que lo creó Desktop el 8/10 y Claude Code lo reutilizó. El permiso es **del equipo**.
- **Fallo 1 · una palabra con dos sentidos le quitaba una funcionalidad entera.** `esfinge_bovedas` devolvía
  `abierta: false` para las que no son la activa, y en Esfinge «cerrada» quiere decir **bloqueada**. El agente
  contestó «están cerradas, Esfinge no me deja abrirlas desde aquí» — **y sí podía**: al nombrar la bóveda
  funcionó a la primera y lo dijo él mismo, «funcionó aunque la bóveda figuraba como cerrada». Justo lo que la
  ADR 0055 vino a quitar, devuelto por el vocabulario. El campo pasa a `activa` y la descripción **desmiente
  la lectura equivocada en vez de callarla**. Guarda de las dos mitades, mutada por las dos.
- **Fallo 2 · la lista de agentes decía un programa y entraban todos.** Lo preguntó él —«¿por qué no sale
  Claude Code?»— y la respuesta es que **nunca se emparejó**: la lista es de emparejamientos, no de quién
  entra. Y `permitir` hacía `append`, así que un emparejamiento nuevo habría dejado filas **válidas y sin
  uso**. Ahora: sustituye en vez de acumular, se apunta **quién ha hablado** (`visto`, que no cuenta como
  actividad y no escribe en cada llamada), y la pantalla dice «Permiso de este equipo · Autorizado desde… ·
  Han hablado: …» con un solo Retirar. **Lo grave: esa lista no tenía ninguna prueba de interfaz** — por eso
  aguantó tres semanas. Ahora la tiene, en los dos temas.
- **Qué se verificó**: cuatro pruebas nuevas, las de texto y las del permiso mutadas; `make e2e` (146) y
  `make comprobar` enteros, sin un solo `(cached)`.
- **Y la lección del día, que ya tiene gemela en este fichero**: una palabra ambigua en una pantalla la lee
  alguien que ya sabe de qué va; **en un esquema la lee un modelo que solo tiene eso**. Es `huella` otra vez,
  donde cuesta más.

---

## 2026-10-19 · El bucle estaba más abajo: la misma regla en tres listas

- **Lo probó en su Mac y el bucle seguía.** No era lo del viernes —eso estaba arreglado— sino otra causa
  debajo, y **determinista** en vez de carrera: la pregunta «¿este verbo entra en la válvula?» estaba
  contestada **en tres sitios** —el argumento de `pedir` en Go, un `que !== "codigo"` en la tarjeta, y lo que
  `concederComo` daba por hecho— y desalineados desde que `mover` entró en el grupo de los que no entran
  (2.58.0). Los dos botones anchos **no concedían nada** para mover, el código y editar una contraseña.
- **Y lo grave no era el bucle.** `AprobarSiempreAlAgente` guardaba el permiso que no caduca **antes** de
  mirar el verbo: pulsar «No volver a preguntar» en una tarjeta de mover **encendía el permiso permanente de
  copiar contraseñas y borrar** —sobre otros verbos— **y el movimiento no se hacía**. La persona lee una cosa
  y concede otra. Le quedó encendido en su equipo y se le dijo lo primero.
- **El dato que lo resolvió fue suyo**: «le había dado incluso a No volver a preguntar». Sin eso, el síntoma
  —«sigue pidiendo aprobación»— apuntaba al arreglo del viernes y habría costado otra vuelta. Y lo que el
  agente **dedujo** —«el permiso caducó o se abrió otra petición»— era plausible y falso, como ya van dos
  veces: lo que vale de su informe es lo que vio.
- **Arreglado así**: `PasaPorLaValvula(que)` es el único sitio —función del verbo, no argumento—, el valor
  **viaja en la petición** (`porValvula`) y los dos botones anchos cuelgan de él, así que la ventana deja de
  tener lista propia. Con dos cinturones para el día que algo vuelva a desalinearse: un alcance amplio sobre
  un verbo que no entra **concede solo esta vez**, y **no se enciende ningún permiso global** que esa
  petición no pueda usar.
- **Qué se verificó.** Seis casos —**tres botones × dos verbos**, mover y el código—, de los que antes
  pasaban dos; el de seguridad aparte, comprobando que tras aprobar un movimiento copiar una contraseña
  **sigue preguntando**; **dos guardas que comparan las listas entre sí** —una lee `App.tsx` y exige que los
  botones cuelguen del campo de Go; la otra recorre las herramientas declaradas—; y una de interfaz que mira
  la tarjeta de mover en los dos temas. **Las cuatro protecciones mutadas.** `make comprobar` y `make e2e`
  (144) en verde.
- **Lo que queda abierto**: una petición nueva **pisa la que estás leyendo** —lo vio él, «el aviso nuevo se ha
  puesto encima»—, y eso no se arregla a ciegas porque hay que elegir entre encolar, rechazar la segunda o
  bloquear la tarjeta un momento. A `deuda.md`, es decisión suya.
- **Y el patrón, que ya es el tercero de la misma forma** —`vaciarLoSensible`, `enConfiguracionDePruebas` y
  éste—: la misma regla en N listas. No se cierra revisando mejor, se cierra **con un sitio del que los demás
  preguntan**, y cuando no se pueden juntar, con una prueba que compare las listas entre sí. De paso: el
  comentario de la propia tarjeta ya decía que ofrecer un botón que no hace lo que dice es peor que no
  ofrecerlo — la regla estaba bien y **su condición era una copia**.

- **Y lo probó con la 2.58.3, movió de ida y de vuelta, y funcionó.** De paso preguntó si es correcto que la
  tarjeta de mover ya no ofrezca «5 minutos» ni «No volver a preguntar»: **sí, es el arreglo de hoy**, y
  siguen saliendo para copiar una contraseña y para borrar.
- **Dos hallazgos más de su agente, y solo uno valía por lo que decía.** Vio que **el identificador cambia**
  en cada movimiento —cierto y a propósito: los de una bóveda son suyos— y que **la fecha de cambio pasa a
  hoy**. De lo segundo dedujo que engañaría a `esfinge_higiene`, haciendo pasar una contraseña vieja por
  nueva: **falso**, la higiene no mide antigüedad de contraseñas y su comentario dice que no se inventa una
  caducidad que el formato no tiene. **Pero lo que vio era cierto y vale por su cuenta**: mover no cambia
  nada de dentro, así que decir «cambiada hoy» es un dato falso en la columna que se mira para decidir si
  rotar. Lo repone ahora `PonerNueva`, con su prueba de ida y vuelta —**esperando a que cambie el segundo**—
  y mutada. **Tercera vez que un informe suyo trae el síntoma bien y la causa mal**: comprobarlo en el
  código cuesta dos minutos.
- **Y por la tarde, usándolo: `caracteres` al generar (2.58.5).** Creó una credencial de iCloud para
  `alvaro@webcafeina.com`, su agente eligió `alnum` por su cuenta —bien razonado: el hex no lleva mayúsculas y
  Apple exige una— y le prometió que si Apple la rechazaba por larga se la regeneraría más corta. **No
  podía**: el largo iba a fuego y acortarla obligaba a pasar la contraseña por el chat. Ahora se pide en
  caracteres en las tres herramientas, con `GenerarDeLargo` en el núcleo y el **mínimo medido en bits** —16
  con hex, 11 con alnum, 10 con símbolos—, que por debajo dice que no. Cinco pruebas, tres mutadas, incluida
  una de reparto para el recorte. **Y la guarda de `sitios`/`etiquetas` me cazó** que el traductor no copiaba
  el campo nuevo, en las tres herramientas: exactamente para lo que existe.
- **Lo que esa sesión no probó, y conviene no confundirlo**: la credencial se creó con **la personal abierta**,
  donde escribir sin preguntar es lo correcto. **La rama que falta de la ADR 0055 sigue sin verse** — hace
  falta abrir un proyecto y pedirle algo sin nombrar bóveda.

- **Y al final del día, la última ficha del proyecto: la rama de la ADR 0055, comprobada.** Con **Zeri's
  Coffee abierta** le pidió crear una credencial **sin nombrar bóveda**; el agente miró `esfinge_estado`, vio
  que lo abierto no era la personal y **preguntó antes de escribir**, ofreciéndole las tres bóvedas del
  equipo. **Nada que arreglar.** Es la mitad de esa ADR que no vive en el código sino en las descripciones, y
  la pregunta salió **en los controles nativos de Claude Desktop**: una frase del esquema convertida en una
  pregunta de verdad y no en un párrafo que nadie lee. De paso preguntó **el alfabeto** sin que se lo
  pidieran, que es lo que se gana al decir en el esquema lo que hay — el arreglo de la 2.58.5 del mismo día.
- **Y el permiso permanente que se le encendió por la mañana lo había quitado él mismo**, por su cuenta y sin
  que nadie le dijera dónde. Eso cierra otra cosa que no estaba comprobada: que el aviso de arriba en todas
  las pestañas, con su botón al lado, hace lo que se le pidió. Fue **la condición con la que se dio ese
  botón** en octubre.
- **Con eso, de todo el proyecto solo queda Windows y GNOME en máquinas de verdad.** Cinco versiones
  publicadas en el día —2.58.3 a 2.58.5, con una reetiquetada—, y **las cinco salieron de él usándolo**.

- **Y la última fila de la deuda, saldada: una petición nueva pisaba la que estabas leyendo (2.58.6).** Lo
  eligió por las dos mitades. **Una**: cada petición lleva referencia y la ventana la devuelve al contestar,
  así que un sí sobre una tarjeta que ya cambió no concede nada y lo dice —la referencia se lee **en el
  render**, que leída en el manejador del clic volvería a aprobar lo de después—. **Dos**: la segunda espera
  turno con su motivo propio, **entre agentes y no dentro de uno** —el mismo pidiendo otra cosa es el mismo
  interlocutor, y bloquearlo contra sí mismo lo deja dos minutos sin trabajar; lo destapó una prueba que
  hacía eso—. Y lo pendiente **caduca a los dos minutos al mirarlo**, así que la tarjeta se cae sola.
- **Cuatro pruebas, las cuatro mutadas** — y **la primera mutación no se cazaba**, lo que destapó que faltaba
  justo la del caso que la referencia protege: pulsar con la vieja. Sin mutar, ese arreglo se habría quedado
  sin prueba.
- **Dos hallazgos del camino.** `mover` contestaba `no-entiendo` cuando pedía aprobación: su traductor de
  errores se quedó corto al añadir el verbo, así que el texto llegaba bien y **el motivo era falso**. Y
  **cuatro pruebas preparaban lo pendiente a mano** (`p.pendiente = &q`): al darle plazo caducaban al
  instante y se cayeron todas — la trampa del testigo puesto por el ayudante, que hacía el paso que hace
  producción.

- **Cierre del día: seis versiones publicadas —2.58.3 a 2.58.6, con una reetiquetada— y las seis salieron de
  él usándolo.** Ninguna de una prueba. Y con la última, **la deuda del canal de agentes queda a cero**.
- **Queda pendiente para el 2026-10-20: probar el MCP en Claude Code**, que lo pidió al cerrar. Solo se ha
  probado Claude Desktop, y no son el mismo camino: allí la orden apunta al binario **de dentro de la
  aplicación** —así que el relevo del `.mcpb` no interviene—, hace falta **`--scope user`** —sin él queda
  registrado solo en la carpeta donde se pegó la orden, y es un fallo mudo que ya vio él— y es **el escenario
  de dos agentes a la vez**, que es lo que la 2.58.6 vino a cerrar.

---

## 2026-10-16 · El bucle de aprobaciones, y por qué el arreglo de ayer era medio arreglo

- **Se cerró el fallo vivo con el que acabó ayer**: mover entre bóvedas pedía aprobación sin fin si se
  aprobaba en menos de diez segundos. Publicado en la **2.58.2**.
- **Y la causa no era la que arregló la 2.58.1.** Aquélla protegió el sí concedido de **la conmutación que
  hace `mover`**, guardándolo y reponiéndolo a mano dentro del verbo. Lo que faltaba estaba un piso más
  abajo: **la vuelta automática de la ventana** —el respiro de diez segundos de la ADR 0055— pasa por el
  mismo `cerrarLaValvula`, así que aprobar deprisa borraba el sí **antes** del reintento. Y por estar en el
  verbo, dejaba fuera a `copiar_contrasena`, `codigo` y `borrar` en una bóveda nombrada: **el mismo bucle,
  sin que nadie lo hubiera probado**.
- **El arreglo es al revés de lo que parecía.** En vez de proteger el sí de quien conmuta, **el sí nombra
  entera la acción que se aprobó** —quién, verbo, entrada, bóveda y destino, en `mismaPeticion`—, y entonces
  no hay dónde gastarlo mal y conmutar no tiene de qué protegerlo. `cerrarLaValvula` deja de tocarlo y quien
  se lo lleva son los dos gestos que lo quieren: el botón de cortar y retirar al agente
  (`retirarLoConcedido`). Es **más** estricto que antes: se comparaba solo el identificador de la entrada.
- **Y se cayó el andamio de ayer** —`elSiEnLaMano` / `devolverElSi`—, que es la señal de que esta vez está en
  su sitio. Cuando un arreglo obliga a añadir código en cada sitio que pueda pisarlo, el sitio es otro.
- **El coste, escrito con todas las letras** en la ADR 0054 («Qué vida tiene un sí») y en
  [`seguridad.md`](seguridad.md): un sí puede sobrevivir a cerrar la bóveda, hasta los dos minutos de
  `PlazoDelPermiso`. No abre ninguna puerta —con la bóveda cerrada el agente no puede nada, y reabrir pide la
  maestra o el dedo— y lo que se gastaría es la misma acción que esa persona acaba de aprobar. La
  alternativa era distinguir «cerrar» de «conmutar» dentro de `alCerrarLaBoveda`, por donde pasan los dos:
  la línea repetida en siete sitios que ya costó una publicación.
- **Qué se verificó.** La prueba que había se reescribió **con el orden de quien lo vive** —aprobar primero,
  respiro después— y **cae a la primera** con el código de ayer; eso fue lo que reprodujo el bucle del
  cliente. Más tres nuevas: el verbo general que faltaba (`copiar_contrasena` en bóveda nombrada), que un sí
  no se gasta en otra cosa —cinco peticiones que cambian **un solo campo** cada una— y que lo que la persona
  retira se va de verdad. **Las cuatro mutadas**, cada una contra lo que dice proteger. `make comprobar`
  entero y `make e2e` en verde.
- **Y el paseo a mano tenía un agujero**: llegaba solo hasta crear en la personal, sin bóvedas, sin mover y
  sin aprobación. Se le añadió el tramo entero —`esfinge_bovedas`, crear en la del cliente, mover, aprobar
  deprisa, respiro, reintentar— y **encontró dos cosas al primer intento**: `mover` declaraba
  `PideAprobacion: false` desde que empezó a pedirla —y ese campo **solo lo lee el paseo**, que es donde se
  leen todas juntas— y **el registro de un movimiento no decía cómo se autorizó**, `"Brevo" · hecho ()` al
  lado de los `(preguntado)` y `(directo)`. Eso último es la pregunta para la que el registro existe.
  Tercera vez que ese paseo encuentra algo que ninguna prueba veía.
- **Tres textos que se quedaron mintiendo**, y en este canal los textos son lo único que ve el modelo: el
  mensaje de pedir aprobación ahora dice que el reintento va **con los mismos argumentos** —con el sí atado a
  la bóveda, uno que se deje el `boveda` por el camino pide otra cosa y vuelve a preguntar con razón—;
  `esfinge_mover` dice que lo aprueba la persona cuando quita; y `seguridad.md` decía que mover **no**
  pregunta en la ventana, que dejó de ser verdad en la 2.58.0.
- **Publicada la 2.58.2**, siete trabajos en verde y *release* comprobada —no borrador, 28 paquetes—.
  Buscando el run **por la etiqueta** y mirando la *release*, que es la trampa que casi dio por publicada una
  versión que no había arrancado. No toca `navegador/`, así que nada que decirle de la revisión de Chrome.
- **Lo que queda abierto, y es todo de su lado**: lo prueba **el lunes 2026-10-19**, que lo dejó dicho él.
  Que `esfinge_estado` diga 2.58.2 —si no, reiniciar Claude Desktop entero—; mover algo aprobando deprisa,
  con **su Brevo**, que sigue solo en Zeri's con contraseña y sin copia en la personal; y **la rama que falta
  de la ADR 0055**, que nunca se ha probado: con un proyecto abierto y sin nombrar bóveda, que pregunte.
- **Y el patrón del día, que ya es el cuarto de la misma forma**: tres versiones seguidas de una prueba que
  ordenaba los pasos como funcionan —la dirección que no conmuta, el reintento instantáneo, el respiro antes
  de aprobar—. Las tres en verde con el fallo dentro.

---

## 2026-10-15 · Mover una entrada entre bóvedas, que lo pidió el agente

- **Probó la ADR 0055 y tres de cuatro pasan.** La cuarta no llegó a probarse: pidió la contraseña del
  banco y el agente se paró por su propia política, y luego la de Notion desde la personal —donde lo
  correcto es decirlo, no preguntar—. Falta **un proyecto abierto sin nombrar bóveda**.
- **Y lo primero que quiso hacer con varias bóvedas fue llevarse algo de una a otra**, que es justo lo que
  faltaba: «guárdame mi credencial de Brevo en Zeri's». El agente no pudo, y el rodeo que se inventó —crear
  la entrada a medias, sacar la contraseña al portapapeles y pedirle que la pegara— **es peor que la
  funcionalidad**: obliga a manejar el secreto a mano y deja la misma credencial en dos sitios, cosa que él
  mismo le avisó. Y la pidió con esas palabras: «mover o duplicar entradas entre bóvedas sin que el secreto
  pase por Claude, porque ahora es justo lo que falta».
- **ADR 0056 y 2.57.0**: `esfinge_mover` lleva la entrada entera —contraseña, segundo factor e historial— y
  **el secreto no cruza el canal**, porque lo lee y lo escribe Esfinge por dentro.
- **Lo que decidió el cliente**: mueve de fábrica y copia con `dejar_copia`; **la del origen se va del todo y
  no a la papelera** —con papelera, la contraseña del cliente se quedaría treinta días en la bóveda de la
  que se la quería sacar—; y **pregunta el agente en la conversación, no la ventana**.
- **Y eso último lleva su coste escrito**, que es la parte que no se puede olvidar: una frase en la
  descripción de una herramienta **la lee el modelo y puede saltársela**; una tarjeta la impone Go. Para «en
  qué bóveda escribo» el coste es una entrada donde no iba; aquí sería un secreto en manos de otra persona.
  Se compensa con lo único que no depende del modelo: **el movimiento se apunta en el registro**.
- **Tres cosas que costaron pensarse** y están en la ADR: el orden es **destino primero**, porque al revés un
  fallo en medio pierde la entrada; quitar del origen **deja lápida**, o el otro equipo la resucita al
  sincronizar; y `mover` va **por fuera de la envoltura de conmutación** de la 0055, o conmutaría dentro de
  su propio cerrojo y se bloquearía contra sí mismo.
- **Qué se verificó**: `make comprobar` y `make e2e` enteros, código 0, 142 pruebas de interfaz; y **tres
  mutaciones** —dejar la entrada en la papelera, no llevarse el secreto, y que «déjala» mueva igual—, las
  tres en rojo por su motivo. Y la guarda de las descripciones pide a `mover` **su propia frase**, no la de
  los demás: meterle la de los otros habría sido una palabra para que el test callara.
- **Y al probar la 2.57.0 su agente encontró otra cosa, arreglada en la 2.57.1.** Dijo que lanzar llamadas
  en paralelo cambiaba la bóveda abierta; el síntoma era real y la causa no: el servidor MCP atiende **en
  serie**. Lo que pasaba era **el respiro de la 0055** —la ventana no vuelve hasta diez segundos después—,
  así que la llamada siguiente sin nombrar bóveda miraba la que nombró la anterior. Con una lectura es
  confuso; con una escritura es guardar en la bóveda de un cliente sin que nadie lo pida. Ahora **cualquier
  llamada sin bóveda deshace el respiro antes de hacer nada**. Y de paso lo tercero que pidió: **el error
  dice en qué bóveda buscó**.
- **Y con la 2.57.1 puesta, su agente auditó los esquemas enteros: nueve hallazgos, ocho ciertos y cuatro
  rotos por mí en tres días.** De ahí sale la **2.58.0**: `mover` **pide aprobación cuando quita** —con
  `dejar_copia` no— y **no pasa por la válvula**, porque la razón por la que `borrar` sí pasa era que iba a
  la papelera y esto no va; las cuatro descripciones que se habían quedado mintiendo; y **`generar` en
  `editar`**, que era lo más serio: sin eso, rotar una contraseña obligaba a escribirla en el chat.
- **El que no era un fallo**: que no se pueda poner la semilla del segundo factor. Es una decisión con razón
  escrita —cualquier cadena de letras es base32 válida— y lo que sí había que arreglar es que `editar` lo
  prometiera.
- **Y cinco a `deuda.md`** con sus palabras: el largo de 48 caracteres, las notas que se machacan sin
  aprobación ni historial, papelera y restaurar, paginación de `buscar`, y los campos de tarjeta y wifi.
- **Y al probar la 2.58.0, el bucle: 2.58.1.** Mover una credencial **de vuelta** a su bóveda pedía
  aprobación sin fin, seis veces. La causa: `cambiarBoveda` cierra la válvula y con ella el sí concedido, y
  mover **tiene que conmutar al origen** — o sea que el reintento borraba su propia aprobación. **Una
  operación se invalidaba a sí misma.** Lo escondía la asimetría: de la personal a un proyecto con la
  personal abierta no hay conmutación de origen, y ahí el sí sobrevivía.
- **Y las dos pruebas fallaron antes de acertar**: la que había solo ejercitaba la dirección que funciona, y
  la nueva reintentaba en el acto —cuando en la realidad pasan más de diez segundos y el respiro ya ha
  devuelto la ventana—. Las dos pasaban con el fallo dentro, y las dos lo dijo mutarlas.
- **Y el día cierra con un fallo vivo**: la 2.58.1 no arregló el bucle del todo. Protegió el sí de la
  conmutación que hace `mover` y falta **la vuelta automática de la ventana**, que también cierra la
  válvula. Es una carrera de diez segundos y por eso al cliente le falla siempre: aprueba deprisa. Entero en
  `deuda.md`, con el arreglo y con por qué la prueba no lo vio.
- **Y el patrón del día, tres veces**: mis pruebas ordenaban los pasos **como funcionan**, no como los vive
  quien usa el producto — la dirección fácil, el reintento instantáneo, el aprobar tarde. Las tres en verde
  con el fallo dentro, las tres descubiertas al mutar. Está en `CLAUDE.md`.
- **Queda abierto**: probarlo él, la rama que falta de la 0055, y sin prueba que mover **a una compartida de
  solo ver** conteste su motivo propio — el mismo coste de dos cuentas que ya bloquea otras filas.

## 2026-10-14 (2) · La bóveda deja de ser un modo y pasa a ser un dato de cada acción

- **ADR 0055**, pedida por el cliente tras una semana de uso: «es muy molesto tener que ir cambiando de bóveda
  y que diga todo el rato que no puede hacer algo». Lo que se vio al plantearlo es que **el fallo de fondo no
  era que faltara una funcionalidad: era que la bóveda fuera un modo**. Un modo hay que recordarlo, y lo que
  un agente no recuerda entre llamadas lo paga quien le pide las cosas — la misma familia que los arreglos del
  13, con el signo cambiado.
- **Lo que decidió él**, con las alternativas y sus costes delante: **cambia, hace y vuelve**; **sin permiso en
  la ventana** —nombrarla basta—; y ve **los proyectos de este equipo y las compartidas**.
- **Y lo que se decidió al escribirlo**: que fuera **un argumento y no un verbo `abrir`**, porque con un verbo
  el agente tiene que acordarse de haber conmutado y de volver; que **vuelva tras un respiro y no tras cada
  llamada**, porque cada conmutación rearranca la sincronización y el goteo de iconos; y que **conmutar por un
  agente no cuente como actividad ni marque el proyecto como usado**.
- **Lo que no hizo falta escribir, y conviene saberlo**: la subida ya estaba resuelta. `alCerrarLaBoveda` vacía
  lo pendiente **antes** de parar la sincronización, así que lo que el agente escribe en otra bóveda se sube al
  salir de ella. Eso es lo que descartó la alternativa de escribir sin abrir.
- **Lo que verificó, y con qué**: `make comprobar` y `make e2e` enteros; la tubería entera por los bytes de MCP
  hasta el fichero de otro proyecto; y **cuatro mutaciones**, una por guarda.
- **Y una de ellas cazó un fallo de diseño, no de código.** La vuelta comparaba «en qué bóveda estamos», y eso
  **no distingue «no se ha movido nadie» de «se fue y volvió al mismo sitio»**: con la persona yendo a la
  personal y volviendo al proyecto, el agente se la llevaba de vuelta. Lo dijo la prueba, no la lectura. Ahora
  es un contador de conmutaciones, que es exacto.
- **Y de paso cayó la intermitente del banner**, la de la extensión, que llevaba apuntada desde el 6 de
  octubre y era su segunda vez. La ficha decía qué mirar cuando volviera —**de qué reloj depende la
  prueba**— y era eso: el plazo se cuenta desde que el banner **se dibuja** y la espera la contaba la prueba
  desde su lado, con **100 ms de margen** en una mitad y **50 por el lado contrario** en la otra. En una
  máquina cargada el tiempo real se escapa y la prueba dice «ha aceptado antes de dar tiempo a leerlo»
  cuando ya había dado tiempo de sobra: **el fallo era de la prueba y no del producto**. Ahora cada mitad
  cae de su lado con unos 400 ms y **lleva su mensaje**, que es lo que faltaba para que al caer dijera cuál
  de las dos se rompió.
- **Y a los diez minutos de publicarla el cliente vio lo que había roto**: su bóveda enseñaba dos entradas
  de un proyecto, el contador decía «80 entradas en total» —verdad, y de su personal— y al pulsarlas salía
  «Esa entrada ya no está en la bóveda». **No se perdió nada**: lo que estaba mal era lo que se pintaba.
  La causa, en la 2.56.1: la lista se vuelve a pedir **cuando alguien escribe** y no **cuando cambia la
  bóveda**, que son dos avisos. Hasta ayer bastaba por casualidad, porque conmutar con el ratón rehace esa
  sección; un agente no hace eso.
- **Y eso costó dos hipótesis, la primera equivocada.** «Dos listas en vuelo y gana la última» era
  plausible, encajaba con el síntoma y era falsa — **lo dijo que la prueba escrita para ella pasara en verde
  al mutar el arreglo**. Sin esa mutación se habría publicado un arreglo que no arreglaba nada.
- **Cerrado con la 2.56.1 puesta en su Mac y las pruebas para mañana.**
- **Queda abierto**: probarlo él —es lo único que dice si deja de ser molesto— y, sin prueba, que una
  compartida **de solo ver** conteste su motivo propio al escribir: el camino existe, montar dos cuentas para
  esa prueba es el coste que ya bloquea otras dos filas de `deuda.md`.

## 2026-10-14 · La tarjeta del navegador, y la excusa que tapaba que no hubiera prueba

- **Se movió la tarjeta de emparejar un navegador** a la banda `.espera`, que es el mismo arreglo que el
  de ayer con el agente y en el mismo fichero. El componente pasa a llamarse **`LoQueEsperaRespuesta`**:
  son dos programas y la misma pregunta —los dos llegan mientras estás en otra cosa, los dos caducan y los
  dos se contestan ahí—. El estado del navegador **sube a la ventana** como el del agente, porque Ajustes
  sigue necesitando el resto —por dónde escucha, a quién se ha avisado— y con dos copias, permitir arriba
  dejaba la lista de abajo diciendo lo de antes.
- **El aviso de los iconos NO se movió, y está escrito por qué**: no lo espera nadie de fuera y no caduca,
  así que arriba se quedaría encima del trabajo hasta contestarlo. Se contesta donde se configura. El
  comentario de ese fichero nombraba las tres cosas y ahora dice cuál se queda y por qué.
- **Lo que apareció al ir a escribir la prueba, y es la lección del día**: esa tarjeta **no tenía ninguna
  prueba de interfaz**, y había un comentario de hace meses explicando que no se podía —«para provocarla
  hace falta conectarse al socket, y desde un navegador no se abre uno»—. Eso es verdad del **camino
  entero**, que está probado en Go, y **no de la ventana**: para comprobar **dónde se dibuja** basta con
  contestar el estado, que es exactamente lo que hacen las cuatro pruebas del agente desde siempre. Una
  excusa correcta sobre una cosa se estaba aplicando a otra, y mientras tanto el aviso llevaba desde el
  principio saliendo solo en Ajustes. Ese comentario está reescrito para que no vuelva a servir de
  coartada.
- **Qué se verificó, y con qué**: `make comprobar` y `make e2e` enteros, código 0, **140 pruebas** de
  interfaz en los dos temas —dos más que ayer—; la nueva recorre Bóveda, Cifrar e Historial y **contesta
  desde la bóveda**; **mutada** —devolviendo el bloque a Ajustes— se pone roja, y la del agente sigue
  verde, que es lo correcto siendo independientes.
- **Publicado como 2.54.0.** La fila de [deuda.md](deuda.md) queda tachada con su fecha.
- **Y de una pregunta suya salió la 2.55.0**: «¿cómo sé que el MCP de Claude Desktop se ha actualizado?».
  La respuesta era que **no se podía saber**. Ahora `esfinge_estado` dice **la versión de la Esfinge que
  contesta**, que no es la que el cliente enseña en Extensiones —ésa es la del paquete, que no se actualiza
  porque lleva el servidor dentro y le cede el turno a la aplicación—, y la descripción de la herramienta lo
  explica para que el modelo sepa contestarlo. De paso queda **el diagnóstico del relevo**: si contestara el
  binario viejo de dentro del paquete, se vería en el número en vez de salir como una herramienta que «no
  existe».
- **Y la prueba de eso casi nace sin vigilar nada, lo cazó mutarla.** Decía proteger la trampa del
  `omitempty` —la que ya se tragó `boveda`— y no la protegía: `omitempty` solo borra el campo cuando el
  valor está vacío, y «2.0.0» no lo está, así que la mutación pasaba en verde. Ahora ejercita **una Esfinge
  sin versión**, que es justo cuando el campo tiene que seguir saliendo. Mutada por los dos lados: quitar el
  campo del JSON y no rellenarlo la ponen roja por separado.
- **Y las dos se comprobaron en su Mac el mismo día.** La versión: contestó **2.55.0** y de paso enumeró
  **las once herramientas**, que son exactamente las once del fuente — el relevo confirmado por un camino
  que no era el que buscábamos, porque con él fallando habría salido la lista corta del paquete. Y la
  tarjeta del navegador, retirando antes el permiso en Ajustes → Navegador y pidiéndolo con Esfinge en la
  bóveda: «todo correcto».
- **Queda abierto**: nada de esta familia, y **nada pendiente de comprobar en una máquina** salvo Windows y
  GNOME. Lo que sigue es **usar el canal de agentes**, que es lo único que ha encontrado algo en seis días.

## 2026-10-13 (6) · Las tres pruebas pasan, y la última destapa dónde no se veía la tarjeta

- **Se publicó la 2.52.0** con lo que quedaba acumulado: la frase de `crear`/`editar`/`borrar` pasa de
  «mira la bóveda si te nombran otra» a **«antes de escribir, siempre»**. La publicación **se cayó la
  primera vez**: GitHub canceló el trabajo de macOS a los **quince minutos justos sin asignarle runner**
  —cero pasos empezados—, y con él se saltaron «Publicar» y «Tiendas», así que **la etiqueta se quedó sin
  *release* con los otros cuatro trabajos en verde**. Relanzado, salió. Queda propuesto ponerle al flujo un
  plazo propio con mensaje: hoy eso **no para nada y no lo dice nadie**.
- **Las tres pruebas pendientes, hechas por el cliente en su Mac, y las tres pasan:**
  - **La frase nueva**: con Zeri's Coffee abierto y pidiéndole guardar algo **sin decirle dónde**, el agente
    miró `esfinge_estado` por su cuenta, dijo cuál estaba abierta, dijo que **no puede cambiarla** y
    **preguntó antes de escribir**. Era el commit que no se había probado nunca.
  - **«No volver a preguntar»**: la segunda contraseña salió sin aprobar, y **el código de un solo uso
    siguió preguntando** — la frontera que importa, y el propio agente se la explicó al cliente.
  - **`esfinge_resumen`**: contestó de un tiro —ochenta entradas por clase, papelera— y se fue solo a la
    higiene. Encontró de paso un problema de verdad: **Google, Brevo y Asana comparten contraseña y
    ninguna tiene segundo factor**.
- **Y de preguntarle si veía el aviso del permiso salió lo gordo, que es la 2.53.0.** La tarjeta de
  aprobación, el contador de la válvula y el aviso del permiso que no caduca **vivían dentro de Ajustes**.
  Cumplían la letra de «lo que espera respuesta no vive en ninguna pestaña» —salían en las cinco de
  Ajustes— y no lo que hacía falta: **desde cualquier pantalla de trabajo no se veían**, así que el agente
  decía «apruébalo en la ventana» y no había nada que aprobar. **Le funcionó por casualidad**: venía de
  Ajustes → Agentes de instalar el paquete. Ahora van en una banda propia entre la barra y el contenido,
  como la de versión nueva, con su suscripción subida también —antes ni se escuchaba el evento si nadie
  entraba en Ajustes—.
- **Lo que se verificó, y con qué**: `make comprobar` entero; la prueba nueva recorre las pantallas de
  trabajo **y contesta desde una de ellas**; **mutado** —devolver la tarjeta a Ajustes— pone **cinco**
  pruebas en rojo, incluida la nueva; las **dos parejas de color nuevas** —aviso y nota sobre `Suave`—
  medidas con `make contraste`, 5,76 y 4,88 en claro, 6,96 y 5,96 en oscuro; y **las capturas de los dos
  temas miradas**, que es lo único que dice si la banda se lee como la ventana hablando.
- **Lo que se aprendió y está en CLAUDE.md**: había **cuatro** pruebas de esa tarjeta y las cuatro iban a
  Ajustes a buscarla. Una prueba que navega hasta donde está la cosa y entonces comprueba que está **no
  dice nada** sobre si está donde hace falta.
- **Publicada la 2.53.0** —siete trabajos en verde a la primera— y **comprobada por él el mismo día**:
  «ha salido el aviso en la bóveda». En una pantalla de trabajo y sin pasar por Ajustes, que es justo lo
  que no ocurría.
- **Queda abierto**: el **navegador tiene el mismo fallo** con su tarjeta de emparejar —a
  [deuda.md](deuda.md), sin tocar a propósito para no meter el camino del navegador en esta publicación, y
  **es lo primero de mañana**—; y la decisión de si el flujo de publicar lleva plazo propio para macOS.

## 2026-10-13 (5) · «Siempre», no «cuando te lo nombren» — y queda sin publicar

- **La 2.51.0 se probó y las tres cosas funcionan**: la entrada **aparece sola** en la lista, el agente dice
  en qué bóveda ha guardado y la contraseña sale con el alfabeto que se le pide. Probado además **en Claude
  Code**, no solo en Desktop.
- **Y de esa prueba salió el apunte siguiente**, con una parte equivocada y una buena. La equivocada: el
  agente dijo «en la bóveda equivocada probablemente» cuando estaba **exactamente donde se había abierto a
  propósito** — le faltaba contexto, no es un fallo del conector, pero conviene verlo porque **un agente que
  avisa de más también cansa**.
- **La buena, y es un hueco real**: la frase que llevaban las herramientas pedía mirar `esfinge_estado`
  **«si quien te lo pide nombra otra bóveda»**, y en esa prueba no se nombró ninguna — así que no miró y
  solo pudo contar dónde había guardado **después de hacerlo**. Y ése es justo el caso que duele: tienes un
  proyecto abierto, pides guardar algo sin pensar en dónde, y acaba en la bóveda de un cliente. Ahora dice
  **«antes de escribir, siempre»**, y que diga en voz alta en qué bóveda va a guardar.
- **Lo que no se hizo, y queda escrito**: pedir confirmación en la ventana al escribir fuera de la personal.
  Rompería la ADR 0032 —crear y editar van directos— y con un proyecto abierto a propósito, que es el caso
  normal, preguntar cada vez es ruido. **Lo que faltaba no era una puerta más, era que el agente mirase
  antes.**
- **Esto queda SIN PUBLICAR**, a petición del cliente: se acumula con lo que salga de las pruebas
  siguientes en vez de sacar otra versión. Son dos ficheros —`internal/agente/herramientas.go` y su
  prueba— y la guarda está mutada.
- **Y el ritmo, dicho en voz alta**: seis versiones en un día, las cuatro últimas salidas de apuntes del
  agente y no de las pruebas. Dos de ellas eran arreglos de ese mismo día que se habían quedado a medias.

---

## 2026-10-13 (4) · La bóveda cambiaba y la pantalla no se enteraba

- **El cliente guardó una entrada en la bóveda de un proyecto, el agente dijo la verdad —que estaba
  guardada— y él no la veía.** No era un fallo de escritura: **el agente nunca mandaba
  `EventoBovedaCambiada`**. Ese evento existe desde el canal del navegador, que lo manda en ocho sitios, y
  su comentario dice literalmente «alguien de fuera ha escrito en la bóveda». Un agente es exactamente eso.
- **Es el fallo del registro del jueves con otra cara**, y por eso ahora las dos cosas —decir dónde ha ido y
  avisar— van **en una sola función** que usan los tres verbos: lo que se escribe por separado se olvida por
  separado. La prueba los cubre **los tres**, y no por completismo: la vez anterior se olvidó justo el que
  no se había pensado (`borrar`).
- **Y lo confirmó él sin que hiciera falta nada más**: al cerrar el proyecto y volver a abrirlo, la entrada
  estaba. El diagnóstico se cerró con una comprobación de diez segundos en vez de con una hipótesis.
- **Dos apuntes más del agente, los dos ciertos y los dos míos a medias:**
  - **`boveda` devolvía `""` en la personal.** Una cadena vacía no es un nombre: obligaba a mirar la
    bandera para saber qué se decía — que es justo lo que se había arreglado en el estado dos horas antes y
    se quedó corto aquí. Ahora dice `"Personal"`, y **los dos campos siguen**: el nombre es para leer y la
    bandera para decidir, porque un proyecto podría llamarse «Personal». Es la misma separación que `error`
    y `motivo`.
  - **`crear` no dejaba elegir alfabeto y `generar` sí.** Para un sitio que exija símbolos había que
    generarla aparte y pegarla, o sea **hacerla cruzar el chat**, que es lo que este canal existe para
    evitar. Ahora se puede pedir, y sin pedir nada sigue siendo hexadecimal.
- **Se verificó** con `make comprobar` y `make e2e` (136) en verde y cada guarda mutada.
- **Lo de método que deja el día**: cuatro rondas de apuntes, todos de **un agente usando el producto**, y
  ninguno lo vio una prueba. Dos de ellos eran arreglos míos **de ese mismo día** que se habían quedado a
  medias.

---

## 2026-10-13 (3) · El relevo probado, y que el agente sepa dónde está escribiendo

- **El relevo del `.mcpb` funciona**, y por fin se pudo medir: con la 2.49.0 puesta y **sin tocar Claude
  Desktop**, el agente creó una entrada **con su sitio**. El servidor que vive dentro del paquete es el de
  la 2.48.0 y ése no sabe pasar las listas, así que quien atendió fue el de la aplicación. Es la primera vez
  que los dos caminos dan resultados distintos, que es lo que hacía falta para distinguirlos.
- **Tres apuntes más del agente del cliente, dos ciertos y uno imposible:**
  - **`esfinge_estado` no decía en qué bóveda se trabaja**, aunque su descripción lo promete. El campo
    existía y **se omitía en la personal**: «vacío es la personal» era un acuerdo que conocía el código y no
    el agente, que solo veía un campo ausente. Ahora va siempre, con `esLaPersonal` al lado. **Un dato que
    hay que saber interpretar para que signifique algo no está dicho.**
  - **Al generar no se decía cómo era la contraseña.** Ahora `generada: {largo, alfabeto}` —cómo es, nunca
    cuál—, con la prueba mirando los bytes. Y queda escrito por qué siempre es hexadecimal.
  - **Avisar de duplicados al crear: no se hace**, y es decisión. Dos cuentas del mismo sitio es lo normal
    —el selector de la extensión existe para eso— y una regla que diga que no a algo frecuente estorba más
    de lo que protege.
- **Y lo que preguntó el cliente**: si estando la personal abierta se puede guardar en la bóveda de un
  proyecto. **No**, y no por el canal: solo hay una bóveda abierta a la vez y el agente no conmuta. Se
  valoraron las tres formas de permitirlo —que el agente conmute, que escriba sin preguntar, que lo pida— y
  se eligió **lo barato que cubre el mismo riesgo**: que las herramientas que escriben **digan en su
  descripción** que actúan sobre la abierta y que **lo que devuelven diga dónde ha ido**. Eso no depende de
  que el modelo se acuerde de comprobar nada.
- **Dos cosas salieron al escribirlo**, las dos mirando y no ejecutando:
  - **Un script dejó `"' + aviso + '"` literal dentro de la descripción de `esfinge_editar`.** **Compila**
    —es una cadena Go válida— y lo habría leído el modelo. Ahora una prueba busca restos de interpolación
    en todas las descripciones.
  - **Y esa misma prueba encontró que `borrar` también escribía sin el aviso**, cuando solo se había
    pensado en crear y editar. Equivocarse de bóveda al borrar duele más: la entrada desaparece de donde la
    buscas.
- **Se verificó** con `make comprobar` y `make e2e` (136) en verde y cada guarda mutada.

---

## 2026-10-13 (2) · Lo que el agente del cliente vio y las pruebas no

- **`sitios` y `etiquetas` no llegaban, y llevaban cinco días así.** El 2026-10-08 se declararon en el
  esquema y el núcleo ya sabía aplicarlas; lo que faltaba era **el tramo de en medio**: `ponerArgumentos`
  copia los campos de texto uno a uno y ahí no estaban las listas. El agente las mandaba, **nadie daba
  error** y la entrada nacía sin sitio — o sea sin poder rellenarse sola, que es para lo que existe la
  bóveda.
- **Y lo que lo dejó pasar es de método**: la guarda escrita aquel día comparaba **los dos extremos** —el
  esquema contra el núcleo— y daba por supuesto el camino entre ellos. **Comparar las puntas no prueba que
  estén unidas.** Ahora hay una prueba que arma unos argumentos **a partir del propio esquema** y comprueba
  que cada campo declarado llega a la petición; mutada quitando `sitios`, canta las dos herramientas.
- **Dos arreglos más del mismo informe**: `buscar` sin resultados devolvía `"entradas": null` —en Go un
  slice vacío serializa así, y eso rompe a cualquier cliente que lo recorra—, y `enTotal` no decía si
  contaba la bóveda o las coincidencias, que con cero resultados es la diferencia entre «no tienes nada» y
  «aquí no hay nada». Ahora `[]` y **`coincidencias`**.
- **Y uno que no se arregla, dicho con su porqué**: el agente pedía distinguir «bóveda cerrada» de «canal
  apagado». **No se puede**: en los dos casos no existe el socket y el servidor MCP no tiene a quién
  preguntar, y su propuesta de que lo diga `estado` tampoco vale porque `estado` viaja por ese mismo
  socket. Se queda el mensaje con las dos causas, antes que inventar una señal fuera de la bóveda solo para
  separarlas.
- **Lo de método que deja el día, y es lo que más vale**: estos cuatro los encontró **un agente usando el
  producto**, no las pruebas. Es el mismo patrón de la semana pasada una vuelta más arriba — y esta vez el
  que mira no es el cliente, es el programa al que se le dio acceso.
- **Y una corrección sobre lo que se dio por probado**: el relevo del `.mcpb` **sigue sin verificarse**. Al
  reinstalar el paquete se le metió dentro el servidor de la 2.48.0, que ya traía `sitios`, así que lo que
  se comprobó es que el paquete nuevo funciona. La 2.49.0 lo deja medible: si el agente puede crear con
  sitio **sin reinstalar nada**, el relevo entró.

---

## 2026-10-13 · El alta del cartero, guardada en el repo del Caddy compartido

- **Lo que estaba corriendo desde el 2026-09-29 y ningún repo recogía.** Al desplegar el cartero (ADR 0045)
  quedaron sin comprometer los cambios del Caddy compartido —`~/produccion/webcafeina-local`, que **no es
  este repo**—: la red `esfinge-borde` en el compose y el sitio de `cartero.webcafeina.com`. Llevaban
  catorce días así, con el servicio sano pero **sin red de seguridad**: quien recreara Caddy con el compose
  commiteado dejaba el contenedor sin esa red y **el correo de producción de Esfinge dejaba de salir**.
- **Guardado en `ab04dac`** (webcafeina/webcafeina-local), tres ficheros por ruta: la red en
  `docker-compose.prod.yml`, `sites/esfinge.caddy` y su fila en `sites/LEEME.md`. **Sin empujar**, y sin
  tocar ningún contenedor: todo lo que se hizo contra el servidor fue de lectura.
- **Lo que se comprobó antes**, y conviene que quede dicho porque era lo que decidía si commitear: los dos
  diffs **solo llevan Esfinge** —se miró expresamente que no se hubiera colado nada de Kairós, que iba a
  tocar los mismos ficheros justo después—; `sites/esfinge.caddy` es **idéntico** a `cartero/esfinge.caddy`
  de aquí, que es su copia de referencia; la red tiene conectados a Caddy y al cartero; `caddy validate`
  dice «Valid configuration» sobre el Caddyfile en vivo; y el alias y el puerto del sitio
  (`esfinge-cartero:8791`) coinciden con el compose del cartero.
- **Y lo que se dejó fuera a propósito**: `docker-compose.prod.yml.antes-de-esfinge`, una copia previa que
  resultó **idéntica al HEAD** y por tanto redundante. Se borró, y sigue recuperable con
  `git show 6d748e9:docker-compose.prod.yml`.
- **Lo que esto deja dicho para la próxima vez**: un despliegue que toca el repo de otro proyecto **no
  termina al funcionar**. Catorce días de servicio correcto no son catorce días de trabajo guardado, y nada
  avisa — porque lo que falta solo se nota el día que alguien recrea algo.

---

## 2026-10-08 (4) · El conector se actualiza solo, y el rótulo que no era un rótulo

- **El `.mcpb` no se actualizaba con Esfinge**, y eso lo descubrió él probando lo de la tanda anterior: pidió
  crear una cuenta con su sitio y el agente contestó que su versión no tenía ese campo. **Tenía razón**: el
  paquete lleva el servidor dentro —que es lo que hace que no se rompa al mover Esfinge— y por eso seguía
  corriendo el de antes. Y los clientes MCP **se quedan con la lista de herramientas al conectar**, así que
  no aparecería ni reiniciando la conversación.
- **Ahora el binario del paquete le cede el turno al de la Esfinge instalada**: lo lanza con la misma
  entrada y salida estándar y el cliente no nota nada. **Manda el de la aplicación y no el más nuevo**, que
  es con quien se va a hablar. Y todo escrito para no romperse: sin Esfinge instalada, o si el relevo falla,
  **sigue el del paquete**, que es lo que hay hoy.
- **Dos cosas las encontraron las pruebas al escribirlo:**
  - **Cederse el turno a uno mismo**, que es una cadena infinita de procesos — y no es un caso raro: es
    **Claude Code**, donde la orden ya apunta al binario de dentro de la aplicación.
  - **Las rutas de Windows se construían con el separador de esta máquina** (`C:\Program Files/Esfinge/…`).
    En producción habría funcionado y **la tabla de Windows habría dejado de ser comprobable desde aquí**,
    que es justo donde se comprueba. Es la regla que el proyecto ya tiene escrita para los manifiestos del
    navegador.
- **Y el rótulo «Versión» → «Actualizaciones», que no era cambiar una palabra.** Las cinco pestañas pedían
  **566 px de los 560** que hay, y 451 de los 427 con la ventana a 700. La predicción escrita en la deuda se
  cumplió entera, incluidas las salidas que no valían: quitar los iconos no bastó, y **dejar el rótulo solo
  en la activa tampoco valía aquí** —allí una llave se adivina por su glifo; «Cuenta» y «Bóveda» son una
  silueta y una caja fuerte—. Así que **la fila se parte en dos**, que es lo que el propio CSS tenía escrito
  como paso siguiente desde que la sexta clase apretó la suya.
- **Y la prueba de eso nació pasando sola**: con la fila partida, no desbordar es gratis. Ahora comprueba
  además que **los cinco rótulos se leen**, que es lo que de verdad se protege.
- **Se verificó** con `make comprobar` y `make e2e` (136) en verde y cada guarda mutada.
- **Queda abierto**: las pruebas de MCP siguen el lunes. Con la 2.48.0 hay que **reinstalar el paquete una
  última vez**; a partir de ahí se actualiza solo.

---

## 2026-10-08 (3) · Las pruebas del agente en su Mac, y los siete arreglos que salieron

- **Se recorrió el canal entero con Claude Desktop de verdad**, que es lo único que no se podía hacer desde
  aquí. Pasó todo: el `.mcpb` se guarda con el botón, se abre y se instala como «Esfinge»; el inventario y
  la higiene sirven; la contraseña va al portapapeles y **el agente no la ve y lo dice**; el código **se le
  enseña**, con dos botones y **sin válvula** —la decisión más delicada de la 0054, vista por fin montada—;
  crear va directo y borrar pregunta y va a la papelera.
- **Y salieron siete cosas que ninguna prueba veía**, todas del uso:
  1. **`claude mcp add` usa ámbito `local`**: la orden quedaba atada a la carpeta donde se pegaba. Ahora
     lleva `--scope user`.
  2. **En un IDE hay dos agentes** —el del editor y Claude con su extensión— y la pantalla mandaba a
     configurar el que no era.
  3. **La tarjeta de aprobación iba debajo del selector de pestañas**, pareciendo de una sola.
  4. **El nombre era `claude-ai`**, un identificador técnico donde se decide si otro programa usa tus
     contraseñas. Ahora «Claude (claude-ai)»: **se embellece sin esconder el que vino**, porque ese nombre
     lo manda el propio programa y nadie lo comprueba.
  5. **El registro no se veía hasta reiniciar.** El apunte no se escribe al aprobar sino cuando el agente
     **vuelve a pedir**, y para entonces la ventana ya ha mirado; como las secciones no se desmontan, nada
     volvía a preguntar. Es «avisar a la ventana es que la ventana va a preguntar» con otra cara.
  6. **El registro no decía qué se había dado.** Ahora distingue «La contraseña, copiada al portapapeles»
     de «El código de un solo uso, enseñado», que es la diferencia que decide cuánto importa cada línea.
  7. **`sitios` y `etiquetas` no estaban en el esquema**, así que toda entrada creada por un agente nacía
     **sin poder rellenarse sola**. El núcleo siempre supo aplicarlos: lo que faltaba era declararlos, y
     **lo que no está en el esquema no existe para el modelo**. Lo vigila una prueba que lee el fuente y
     compara, por herramienta.
- **Y dos cosas nuevas que pidió al usarlo:**
  - **«No volver a preguntar»**, el tercer botón: permiso que **no caduca**, con el alcance **exacto de la
    válvula** —lo eligió así con la alternativa delante, «de todos modos iría a la papelera»—. Queda
    anunciado **arriba y en todas las pestañas** con su botón de quitarlo, que es la condición con la que
    se dio, y en el registro esos usos se apuntan como `siempre`.
  - **`esfinge_resumen`**, que contesta «¿qué tengo?» con números y **cero nombres**. Nació de ver al
    agente traerse 25 entradas con sus títulos para contar: la respuesta más útil es también la que menos
    cuenta de la bóveda.
- **Y un error mío que conviene no repetir**: al preguntarle el alcance del «siempre» le enseñé que la
  válvula **no** cubre borrar, y sí lo cubre. Lo destapó la prueba al ponerse roja, y se le dijo antes de
  seguir. Decidir con un dato falso es peor que no decidir.
- **Se verificó** con `make comprobar` y `make e2e` (134) en verde, y cada guarda mutada — dos de ellas
  nacieron sin vigilar nada y se vio mutándolas: la del esquema pasaba con `sitios` fuera de `crear` porque
  juntaba las dos herramientas en un saco.
- **Queda abierto**: el rótulo «Versión» → «Actualizaciones» (en deuda), y probar la 2.47.0 en su Mac.

---

## 2026-10-08 (2) · Ajustes por pestañas, y lo que el scroll tapaba

- **La 2.45.0 no resolvió el problema y lo dijo él**: «sigue habiendo demasiado scroll, al estar todo encima
  de otro». Ordenar en bloques con cabecera lo hizo legible, no encontrable. Ahora Ajustes se recorre por
  **pestañas** —Cuenta · Bóveda · Navegador · Agentes · Versión—, una sección a la vez.
- **Con eso cae el salto a la sección de los agentes**, que nunca llegaba del todo a su altura. La causa, que
  solo se entendió al quitarlo: **el contenido de arriba cambia de alto mientras el desplazamiento está en
  curso** —llegan las preferencias, llega la cuenta—, así que la altura calculada al empezar ya no vale al
  terminar. Con una pestaña no hay nada que acertar.
- **El glifo de MCP pasa a ser el oficial.** Se había dibujado uno «en nuestro trazo», como los de los
  gestores, y el cliente lo rechazó: un glifo inventado para un protocolo **no lo reconoce nadie**, y el
  parecido razonable no basta. Se le dijo lo que arrastra —es marca de la Linux Foundation— y lo decidió él.
  Va aparte en el componente porque **es relleno y no trazo**: en el `<svg>` común, con `fill="none"`, no se
  vería nada.
- **Y las pestañas destaparon dos cosas que el scroll tapaba**, que es lo que más valor tiene del día:
  - **Las tarjetas de aprobación vivían dentro de su pestaña.** Un agente pidiendo una contraseña en una
    pestaña que no se está mirando **no se ve**, que es peor que antes: ahí al menos bastaba con bajar. Ahora
    todo lo que **espera respuesta** —emparejar un navegador, lo que pide un agente, la válvula, el aviso de
    los iconos— sale arriba en cualquier pestaña. Son estado, no configuración.
  - **La lista de «Nunca en este sitio» estaba en la sección de agentes**, y es del navegador. Viene de la
    2.45.0, al partir la tarjeta que compartían: lo que quedaba por debajo del corte se fue al lado
    equivocado. Con todo en una columna nadie lo veía.
- **22 pruebas cayeron** al poner las pestañas, todas las que tocan Ajustes, y es lo correcto: buscaban cosas
  que ahora hay que abrir. Cada una entra por la suya.
- **Se verificó** con `make e2e` (130) y `make comprobar` en verde, y mirando las capturas: las cinco
  pestañas caben en los 560 px con icono y rótulo, y la sección de agentes entra casi entera en una pantalla.
- **Queda abierto**: que el cliente pruebe la 2.46.0 en su Mac. Lo de antes sigue sin probarse en una
  máquina de verdad: el botón de guardar el paquete, y Claude dentro del editor.

---

## 2026-10-08 · Instalar el MCP: cuatro caminos, y el que no se ve

- **La 2.44.0 se probó en su Mac y falló al primer intento**, con el conector ya instalado: Claude Code no
  encontraba Esfinge. La causa no era el paquete sino **una bandera que faltaba**: `claude mcp add` usa
  ámbito `local` de fábrica, o sea **solo la carpeta donde se pega la orden**, y Ajustes la daba sin
  `--scope user`. Aquí la bóveda es una por persona, no una por repositorio.
- **Preguntó qué supondría pasar el MCP a remoto**, como Cronos. Se le contestó con los tres caminos y sus
  costes —que el Worker descifre (rompe la ADR 0036), que haga de relé (ve pasar lo que el agente pide) o
  **HTTP en el propio equipo**, que es lo que de verdad daría «pegar una URL» sin servidor de nadie— y se
  decidió **no hacerlo**: lo que falló era una bandera, no la arquitectura. Queda escrito por si vuelve.
- **Y pidió rehacer Ajustes**, que se leía como una lista larga donde todo pesaba igual. Ahora son **bloques
  con cabecera** —glifo, título, una línea y el interruptor de la sección— en orden de uso: la bóveda
  primero y las actualizaciones al final. El canal de agentes **compartía tarjeta con el del navegador**, que
  era parte del problema.
- **Conectar un agente pasa a tener cuatro caminos con su nombre**, con el control segmentado que ya usan las
  clases de la bóveda. Un bloque genérico acierta en la mitad de los sitios: **VS Code lee `servers` donde
  los demás leen `mcpServers`**, y con el equivocado no carga nada y no dice nada.
- **Claude Desktop se instala desde un botón.** El servidor MCP ya está dentro de la aplicación, así que
  mandar a alguien a la página de descargas era pedirle que acertara con su sistema y con su versión. Para
  eso el armador se movió a `internal/mcpb`, que usan **la ventana y la publicación**: el paquete que se
  publica y el que se guarda tienen que ser el mismo.
- **Y una fila «MCP» en la barra lateral**, encima de Ajustes, que abre ese bloque y **se queda marcada
  ella**. No es una pantalla, lo pidió así. El glifo es nuestro, como los de los gestores: el de MCP es marca
  de la Linux Foundation.
- **La distinción que tuvo que señalar él**, y que es la que más se equivoca: en un IDE hay **dos agentes**
  —el propio del editor y Claude con su extensión— y cada uno lee su configuración. La extensión de Claude
  Code **es el mismo Claude Code** y lee `~/.claude.json`, así que con `--scope user` ya está; lo de Cursor y
  VS Code es para el otro. La pantalla lo decía mal: mandaba a configurar el agente que no es.
- **Se verificó** con `make comprobar`, `make e2e` (130) y cada guarda mutada. Y **mirando las capturas**, que
  es lo que encontró lo que ninguna aserción miraba: el interruptor de la cabecera salía con la casilla
  nativa azul —la dibujada estaba atada a `.fila-ajuste`—, y **la captura de la pantalla entera mentía**, que
  lo dijo preguntarle a la página por las cajas y no razonar sobre el CSS.
- **Queda abierto**: que el cliente pruebe la 2.45.0 en su Mac —Claude Desktop con el botón, Claude Code en
  terminal y dentro del editor—. Lo del botón de guardar el paquete **no se puede probar desde aquí**: el
  diálogo del sistema lo pone Wails.

---

## 2026-10-07 (2) · Los agentes por MCP: la 0054 entera, el paseo a mano y la 2.44.0

- **Se escribió la ADR 0054 entera, las ocho entregas**, después de seis rondas de preguntas al cliente. Un
  agente —Claude Code, Claude Desktop— puede inventariar la bóveda, auditarla, **usar** una contraseña **sin
  verla** (va al portapapeles y él recibe «copiado»), pedir un código de un solo uso —la única excepción,
  elegida a sabiendas porque caduca en treinta segundos—, y crear, editar y borrar. **Administrar no**: ni
  exportar, ni la maestra, ni recuperación, ni cuentas, ni proyectos, ni compartir, ni abrir la bóveda.
- **Puerta propia** (`internal/agente`), no el canal del navegador, por tres razones que no son de estilo: un
  agente **no tiene pestaña** y allí todo exige un origen, el testigo de allí **no tiene ámbito** y daría los
  catorce verbos, y los frenos son del servidor y se compartirían con la extensión y con el icono.
- **Cada secreto se aprueba en la ventana**, con válvula de cinco minutos y veinte usos, contador a la vista y
  botón de cortar. **La válvula no cubre lo que sí se le enseña** —el código— ni lo que no se deshace —cambiar
  una contraseña o una semilla—. Y hay **registro dentro del cuerpo cifrado**, con sus tres sitios de fusión.
- **Lo que de verdad encontró fallos fue el paseo a mano**: arrancar el binario y hablarle por su entrada
  estándar como lo haría un cliente de verdad. **Tres fallos de producto con prueba verde encima** —el binario
  no se emparejaba nunca, el nombre del cliente no llegaba a la ventana, y un campo se llamaba `repetidas`
  llevando dentro las reutilizadas—, todos tapados porque **las pruebas ponían el testigo a mano**, incluida
  la que se llama «la tubería entera». La regla que deja: **lo que el binario tiene que hacer solo, la prueba
  no se lo puede dar hecho.**
- **La puerta de publicación cazó la cuarta** y tiró la tanda de la 2.44.0: `RegistroDelAgente` era **una
  llamada aparte para dibujar** y daba 400 con la bóveda cerrada. El registro vive ahora dentro de
  `EstadoDelAgente`, y el método, su envoltorio del puente y su línea de la lista blanca se borraron.
- **El tampón del registro se descartó midiendo, no escribiéndolo**: 42 ms por apunte con dos mil entradas,
  `EsperaTrasGuardar` ya agrupa las subidas tres segundos, y con tampón **matar el proceso borraría el
  rastro**, porque `Cerrar()` descarta el cuerpo sin guardar. La fila de la deuda estaba mal escrita y se
  corrigió.
- **Y se cambió cómo se instala**, a raíz de que el cliente comparara con Cronos: allí se instala desde
  Extensiones porque es un servidor **remoto** y basta pegar una URL, y Esfinge no puede serlo. Ahora hay un
  **paquete `.mcpb`** que se arrastra a Claude Desktop —armado en la publicación por `armar-mcpb.sh`, sin la
  herramienta de Anthropic, uno por sistema y colgado de la *release*— y la **orden de una línea** para Claude
  Code. El JSON se queda plegado en Ajustes para lo demás.
- **Se verificó**: `make comprobar` entero en verde, `make e2e`, cada guarda mutada, el paquete armado de
  verdad y abierto para mirar dentro, y las tres formas de instalarlo comparadas entre sí —porque cambiar el
  nombre del binario en uno de los tres sitios **no da ningún error**: el paquete se instala igual y no
  arranca.
- **Publicada la 2.44.0**, con los siete trabajos en verde y los tres `.mcpb` colgados de la *release*.
  **Hicieron falta tres tandas, y las dos que cayeron no eran del `.mcpb`:**
  - **Las pruebas no apartaban la carpeta de configuración en Windows.** `conReloj` ponía
    `XDG_CONFIG_HOME`, `HOME` y `USERPROFILE`, y `os.UserConfigDir` lee allí `AppData`. Llevaba así desde
    siempre y no se veía porque el trabajo de Windows corre **un subconjunto** donde solo una prueba creaba
    bóveda; al entrar `TestElRegistroDistingueLaValvula` en ese filtro por la palabra «Registro» y correr
    antes, la de proyectos se encontró una bóveda que no había creado. El arreglo no fue añadir la variable
    que faltaba sino **que haya un solo sitio**: eran **siete listas copiadas y a seis les faltaba
    Windows**. Y como aquí no se puede ejecutar Windows, lo vigila una prueba que **lee los propios
    ficheros de prueba**, mutada.
  - **`zip` no existe en la máquina Windows de GitHub.** El guion murió con `zip: command not found` y se
    llevó el trabajo entero con lo demás en verde. Lo arma ahora `herramientas/armar-mcpb`, un programa de
    Go —lo único garantizado en los tres trabajos, porque los tres compilan Esfinge—; `Compress-Archive`
    sería un camino aparte solo para Windows, o sea el que nadie prueba desde aquí. Y destapó un segundo
    fallo que esperaba: **el permiso de ejecución** dentro del zip, que `zip` ponía por costumbre y no
    comprobaba nadie. Sin él, lo que se instala en macOS y en Linux **se instala y no arranca**. Mutado a
    `0644`, la prueba lo dice.
- **Queda abierto, y es lo único del proyecto entero**: que el cliente lo pruebe en su Mac —Claude Desktop
  arrastrando el `.mcpb`, Claude Code con la orden que Ajustes da escrita— y que use la bóveda desde un
  agente. Quedó para el día siguiente.

---

## 2026-10-07 · Quitar el acceso: funcionó, y la ventana no lo contaba

- **La ADR 0052 queda comprobada entera en dos ordenadores**, que era lo último del proyecto. El cliente
  quitó el acceso desde el Mac 1 y en el Mac 2 pasó lo que tenía que pasar: el servidor cerró la puerta,
  **su bóveda personal no se cerró** —el 403 no se confundió con el 401— y **lo que ya estaba bajado se
  quedó**, que es lo que la pantalla promete.
- **Y ahí había dos fallos que ninguna de las 118 pruebas de interfaz podía ver**, porque todas sincronizan
  bien:
  1. **`sin-acceso` no lo conocía la ventana** —ni el tipo del puente ni `frase()`—, así que caía en el
     `default` y decía **«Sin sincronizar»** con el mensaje bueno del servidor llegando y sin enseñarse. Es
     la trampa del puente con otra cara: **lo que faltaba no era un método, era un valor.** Lo vigila
     `TestLosEstadosDeLaSincroLosEnsenaLaVentana`, que compara los estados que Go emite con las dos listas
     de la ventana; mutado por los dos lados.
  2. **Las flechas de sincronizar giraban veinte segundos** por clic, porque la lista de estados que cuentan
     como pasada terminada se había quedado corta. **No era de la 0052**: `muchos-borrados` llevaba igual
     desde la 2.25.2 y nadie había pulsado ahí. Ahora se escribe al revés —terminada es «ya no está
     sincronizando»—, que es lo único que no se queda corto con el estado siguiente.
- **Se fue a por el intermitente de «Sincronizada» y se volvió sin él, pero con algo medido.** Salió un
  segundo candidato —`usaCuenta` tiraba el aviso que llegaba con su estado nulo y dejaba que una lectura
  vieja lo pisara—, encajaba con el síntoma y con que dependa de la máquina, y **las dos cosas están
  arregladas porque son fallos de esa función**. Pero al escribir la prueba que forzaba el orden malo, **el
  rótulo se recuperaba igual con el arbitraje quitado**: ese camino por sí solo no deja el rótulo pegado.
  **La prueba se quitó** en vez de dejarla verde sin vigilar nada, y en `deuda.md` queda lo descartado y lo
  que falta por descartar. Es la tercera vez en el proyecto que una causa bien razonada no sobrevive a
  medirla.
- **Y una decisión nueva del cliente, con los demás gestores delante** (ADR 0053, pendiente): preguntó si
  en Dashlane y compañía se puede quitar de la otra cuenta lo compartido. **Sí se puede** —Dashlane: «no
  verán el elemento la próxima vez que inicien sesión»; Bitwarden lo borra de la colección y avisa de que un
  cliente desconectado puede retener su copia un rato— y **ninguno lo promete**: el enlace de 1Password crea
  una copia y su documentación dice que cambies la contraseña. O sea que el borrado de todos ellos es
  **cooperativo, no criptográfico**. Esfinge hacía la primera mitad —el 403 y rotar la clave, que ellos no
  hacen— y no la segunda. **Eligió hacerla, y avisando**: que la bóveda desaparezca del equipo del otro y
  que su pantalla diga que se ha borrado y por qué, en vez de desaparecer en silencio como hace Dashlane.

### Y la segunda mitad del día: la ADR 0053, que salió de una pregunta suya

Preguntó si en Dashlane y compañía se puede quitar de la otra cuenta lo compartido. **Sí se puede, y ninguno
lo promete** —el borrado de todos ellos es cooperativo, no criptográfico—, así que la frase de la 0052 juntaba
dos cosas distintas: «no se puede prometer» era verdad, «no se puede hacer» no. Eligió **hacerlo y avisar**, y
que lo que estuviera sin subir se vaya con la bóveda.

Tres cosas de cómo se hizo que conviene no volver a razonar:

- **No se borra por un código de estado, se borra porque el servidor lo dice** —`{"codigo":"revocado"}`— y
  **solo al bajar**. El 403 tiene dos causas, y la otra es «solo puedes ver»: borrar por ésa destruiría la
  bóveda de un cliente porque alguien con permiso de ver intentó guardar. Y un 403 puede no venir del Worker:
  el de pruebas tiene Cloudflare Access delante, que contesta HTML. La tabla que lo protege lleva esos tres
  casos, y mutando `Revocado` al atajo evidente se ponen rojos los tres.
- **La fila no se quita: se tacha.** El aviso tiene que decir el nombre, y el nombre no puede acabar fuera de
  la bóveda —es la regla del historial—, así que apuntarlo al lado de las preferencias estaba descartado antes
  de escribirlo. Tachándola sale gratis que el aviso **viaje a los dos equipos** y que «Quitarla de la lista»
  sea la función que ya existía.
- **Y hay que borrar en los dos sitios**: el fichero de la ventana y `storage.local` de la extensión son dos
  copias distintas. Lo que la extensión no hace es tachar la fila, y está en `deuda.md` con el porqué: sería
  una segunda implementación del mismo cambio sobre el mismo cuerpo.

**Y comprobada el mismo día en su Mac 2**, con la 2.42.0 y los dos Workers desplegados: actualizó, entró, y
**al sincronizar la bóveda desapareció** con su fila tachada. Con eso **no queda nada del proyecto sin ver en
una máquina de verdad salvo Windows y GNOME**.

Lo único que salió de verlo es de aspecto —**el aviso queda embutido en la fila**, apretado contra el botón de
quitarla— y lo dejó para más adelante. Aquí no se vio: la captura de Chromium en Linux sale holgada, que es la
diferencia de tipografía y densidad del sistema. **Antes de tocarlo hace falta su captura.**

**Y una de orden que se repitió dos veces hoy, en los dos sentidos:** el paseo entre dos cuentas se puso rojo
**con el borrado funcionando**, porque esperaba leer `sin-acceso` y ese estado pasó a ser transitorio; y por la
mañana una prueba del intermitente pasaba **con el arreglo mutado**, o sea sin vigilar nada. Las dos cosas se
arreglaron igual: **esperar al hecho, y mutar para ver si la prueba lo nota.**

### Y al final del día, tres de la tabla de deuda

- **La ranura de Touch ID que se quedó sin llave**, que es la de corrección. El mensaje **dice qué hacer**, la
  ranura **se limpia al abrir con la maestra** —el único momento en que se puede— y con ella **se vuelve a
  ofrecer** el desbloqueo: quitarla en silencio dejaba sin Touch ID a quien lo tenía **sin que nadie se lo
  mencionara**, que es el error que ya se cometió una vez con la marca de «ofrecer una sola vez». Las tres
  mitades, mutadas. Lo de fondo sigue abierto y escrito: con un secreto **por máquina**, la segunda bóveda de
  un equipo se lleva el Touch ID de la primera.
- **El aviso de la fila retirada**, cerrado **sin la captura que se había pedido**, y se dice por qué: el
  arreglo —línea propia y el botón debajo— **no depende de cómo se vea allí**, porque quita la causa a
  cualquier ancho. La captura habría servido para elegir entre dos arreglos; aquí solo había uno.
- **El punto verde de la bóveda abierta**, que pidió el cliente. **Sin inventar color**: `--exito` ya lo
  generaba `internal/tema`, así que lo único nuevo es **la pareja medida** contra el fondo de la fila activa
  —5,82:1 y 6,89:1, contra el 3:1 de un elemento gráfico—. El latido lo apaga sola la regla de reducir
  movimiento, y **el rótulo se queda**, con una aserción que lo exige: el punto es un refuerzo, no la señal.

**Y una del método, otra vez la misma:** la primera versión de esa prueba **pasaba quitando el `flex: none`**,
porque a esa anchura sobraba sitio. Una aserción que solo se cumple en el caso fácil no vigila la regla: ahora
mide **también con la ventana estrecha**, que es donde esa propiedad significa algo, y entonces la mutación sí
la pone roja.

### Y lo nuevo: los agentes de IA por MCP (ADR 0054)

Lo pidió el cliente al final del día —*«quiero que agentes de Claude, ChatGPT, etc. puedan conectarse a
través de MCP»*— y se planificó entero antes de escribir una línea, con seis rondas de preguntas.

**Lo que decidió él, y no se cambia sin preguntar:** leer, usar secretos, crear, editar y borrar, **pero no
administrar**; **local primero** y el remoto después; **el agente actúa sin ver** —la contraseña al
portapapeles— con **una excepción**, el código de un solo uso; **puerta propia**; **cada secreto se aprueba en
la ventana**, con válvula de cinco minutos que **no cubre lo que sí se le enseña**; **crear y editar
directos**, salvo cambiar un secreto; **borrar pregunta**; y **registro dentro de la bóveda**, solo de lo que
entrega un secreto.

**Dos cosas que aparecieron investigando y cambiaron premisas que yo le había dado:**

1. **El portapapeles no es una frontera contra un agente con terminal.** Claude Code puede leerlo. Le dije
   que «actuar sin ver» impedía que el secreto llegara al modelo y **eso es más flojo de lo que le dije**.
   Eligió aceptarlo **y decirlo en la pantalla**, con las palabras de Touch ID: lo que protege es que cada
   uso se apruebe y quede apuntado.
2. **`tools/list` tiene que contestarse con Esfinge cerrada.** Claude Code pide la lista al abrir la sesión y
   **se la queda**: contestar vacío deja al agente sin herramientas toda la sesión. Es una restricción
   arquitectónica —el catálogo vive en el paquete que importa el binario pequeño— y hay una prueba que se
   pone roja si alguien lo mueve «para ordenar».

Y dos más que habrían salido mal sin mirar: **`Repetidas()` no calcula contraseñas reutilizadas** sino
duplicados de importación, así que publicar esa palabra habría contestado la pregunta equivocada con toda
confianza; y **los nombres de herramienta no admiten acentos ni `ñ`**.

**La E1 está hecha, comprobada y sin publicar.** Y lo que de verdad hay que recordar del camino: **dos de mis
pruebas pasaban con la regla rota** —el freno y la de que el agente no mantiene la bóveda abierta— y lo dijo
mutarlas, no escribirlas. Es la tercera vez en el día: una aserción que solo se cumple en el caso fácil no
vigila nada.

## 2026-10-06 (5) · La 2.41.0 publicada, y la prueba a un paso del final

- **Se miró la prueba antes de relanzar nada**, que es lo que el cliente pidió. No se pudo demostrar la
  causa y **no se fingió que sí**: lo que se hizo fue **ponerle voz**. Las tres esperas de «Sincronizada»
  pasan por `sincronizada()`, que al caerse dice **lo que ve la ventana y lo que cree Go** —comprobado
  forzando el fallo—. Si Go dice «al-dia» y la ventana no, lo que falla es el aviso a la ventana y no la
  sincronización: dos arreglos distintos que el registro no distinguía. **El plazo no se tocó**: esto no es
  para que deje de caerse, es para que diga por qué.
- **Y un candidato que salió leyendo, sin confirmar**, a `deuda.md`: `alSincronizar` hace `return` con
  `context.Canceled` **sin dejar ningún estado**, así que una pasada cancelada sin otra detrás deja el
  rótulo en «Sincronizando…» para siempre. Encaja con el síntoma, y encajar no es ser la causa.
- **Se movió la etiqueta `v2.41.0`** al commit con el diagnóstico —decisión del cliente entre eso y subir a
  2.41.1— y **la publicación pasó la puerta a la primera**: lo de la víspera era inestable, no roto. Fuera
  la aplicación, la línea de comandos y los tres instaladores; Chrome en revisión y Firefox con su fuente.
- **Y la prueba entre dos personas llegó hasta la extensión**: en Firefox del Mac 2, con la cuenta del otro
  lado, el panel enseña la bóveda compartida en el selector y **rellena desde ella**. Con eso están
  comprobados todos los tramos menos el último.
- **Queda quitar el acceso**, que el cliente hará mañana —no tiene el Mac 1 hasta entonces—. Los pasos y lo
  que hay que mirar están en [`estado.md`](estado.md), con el `mv` que devuelve el Mac 2 como estaba.

---

## 2026-10-06 (4) · Lo que pidió el cliente al ver el buzón

- **El sobre de acceso dice ahora de quién viene.** Lo que llegaba era «De DRD8-…» y nada más, así que
  quien lo recibe no sabía qué aceptaba. Se le dieron tres salidas y eligió la primera: **enseñar el correo
  como lo que es**. Va dentro del sobre, cifrado, y no le dice al servidor nada que no supiera —ya apuntó
  las dos cuentas al dar el acceso—; la pantalla lo enseña como **«Dice ser …»** y **la huella sigue siendo
  lo que se compara**. Se descartó que lo pusiera el servidor: sería su afirmación, y el servidor es justo
  de quien la huella protege.
- **Y el vigilante del sobre hizo su trabajo**: `TestElSobreDeAccesoNoLlevaSecretos` se puso rojo con «el
  sobre de acceso lleva un campo nuevo, "de": decide si puede viajar antes de añadirlo». La decisión quedó
  escrita **en la propia prueba**, que es donde la va a leer quien añada el siguiente.
- **«Quién tiene acceso…» también desde dentro del proyecto**, que es donde lo buscó él al empezar. No
  duplica pantalla: lleva a la lista y despliega el bloque del proyecto abierto. Lo que costó acertar fue
  la prueba —el botón de la fila es un interruptor, así que abrirlo por los dos caminos lo cerraba—, y se
  reordenó para que lo que compruebe sea **que el camino nuevo abre**, no que ya estaba abierto.
- **Y la prueba entre dos equipos llegó al tramo 5**: el cliente escribió desde el Mac 2 y le llegó al
  Mac 1. Queda Firefox y quitar el acceso.
- **La 2.41.0 se etiquetó y no salió**: la puerta de comprobaciones falló en GitHub —una prueba esperando
  que la línea de sincronización dijera «Sincronizada», con la entrada ya llegada— y saltó todo lo demás,
  que es lo que esa puerta existe para hacer. **No se volvió a lanzar**, a petición del cliente: volver a
  correrlo sin tocar nada es apostar a que la máquina vaya más rápida, y si sale verde no se aprende nada.
  La etiqueta queda empujada **sin publicación detrás**, así que al retomar hay que elegir entre moverla o
  subir a 2.41.1. Está en [`estado.md`](estado.md), en la primera línea.

### Dónde está la prueba entre dos equipos

Hechos los tramos 1 a 5: cuenta B en el Mac 2 con su carpeta apartada, proyecto creado, acceso dado con la
huella comparada, aceptado —**«Acceso a …» y no un sobre roto**—, abierto, y **lo escrito en el Mac 2 llegó
al Mac 1**. Queda:

- **Firefox en el Mac 2**: panel de la extensión con la cuenta B, elegir la bóveda compartida en el selector
  e ir a `https://github.com/login` a ver si rellena.
- **Quitar el acceso** desde el Mac 1 y comprobar que el Mac 2 se queda fuera **sin que se le cierre su
  bóveda**.
- **Devolver el Mac 2 como estaba**: `rm -rf ~/Library/Application\ Support/Esfinge` y luego
  `mv ~/Library/Application\ Support/Esfinge-mio ~/Library/Application\ Support/Esfinge`. Sin volver a
  entrar en su cuenta y sin que se aparte ninguna bóveda.

La huella de la cuenta B es `RB9J-JDRB-P6NP-R51B-7EVN-CPWB-DMBN`.

---

## 2026-10-06 (3) · La prueba entre dos equipos, y el fallo que paró en el primer acceso

- **El cliente empezó la prueba de verdad** —cuenta B en su segundo Mac, permiso de editar— y se topó con
  dos cosas en los primeros pasos. Las dos **invisibles para todas las pruebas**, y las dos suyas.
- **«Para dar acceso hace falta una cuenta», en un equipo que llevaba semanas con cuenta.** La causa:
  `Cuenta` —el identificador de la cuenta en el servidor— **solo se escribía al entrar**, así que a quien ya
  tenía cuenta le faltaba y nada lo rellenaba después. Es la misma forma que la pimienta (ADR 0046): **un
  dato que solo se escribe al entrar deja fuera a todo el que ya estaba**. Y ninguna prueba podía verlo,
  porque todas crean la cuenta en el momento. Se arregla **sin pedirle nada al servidor**: el testigo lleva
  la cuenta dentro (`s1.<cuenta>.<secreto>`). La prueba de la tubería ahora **borra ese campo a propósito**
  para que Ana sea una cuenta de las de antes; mutando el lector del testigo, sale el error del cliente
  palabra por palabra.
- **Y la fila de un proyecto abierto se partía**: con tres botones, «Al acabar…» se caía solo a una segunda
  línea pegado a la izquierda, debajo del nombre. Lo vio él; **aquí se vio sacando la captura**, que es lo
  de siempre. Ahora los tres van en un grupo —o caben los tres o bajan los tres— y lo vigila una prueba que
  **mide**: compara la `y` de los tres botones entre sí. Mutándola salen `208, 208, 256`, que es exactamente
  lo que él tenía en pantalla.
- **Y una laguna que destapó una pregunta suya**: «¿para ver Compartir tengo que crear algo?». Sí — la única
  pantalla que enseña **tu propia huella** cuelga de una entrada, y a quien le hace falta enseñarla es a
  **quien recibe** un acceso, que acaba de crear la cuenta y tiene la bóveda vacía. O sea que el caso más
  probable es justo el que no funciona. A `deuda.md`, sin arreglar para no cortar la prueba por la mitad.
- **Un intermitente apuntado y no perseguido**: «la bóveda se abre con el sistema» cayó una vez en el tema
  oscuro y pasa sola. Se comprobó que **no lo trae el cambio del día** y se apuntó con lo que se vio.

---

## 2026-10-06 (2) · Producción, y la 2.40.0 publicada

- **Producción desplegada** (08:31 UTC) con el visto bueno del cliente, tras comprobar que la migración es
  **aditiva** —tabla `miembros` y columna `subidas.cuenta`, cuyo vacío significa «el dueño»— y que **corre
  cuando cada cuenta despierta su objeto**, no en el despliegue. Salud en verde, rutas nuevas vivas y el
  buzón de pruebas apagado ahí, como debe.
- **Y de paso saltó una línea de `CLAUDE.md` que llevaba dos semanas mintiendo**: decía que producción era
  «por invitación», y el registro está **abierto desde el 2026-09-23**, decisión del cliente con la política
  ya publicada. No lo cambió el despliegue. Corregido en el fichero que se lee cada sesión.
- **El cliente pegó los dos bloques de la ficha de Chrome** —el propósito único y la justificación de
  `storage`— y se cerró el aplazamiento. Se le dijo lo que no es evidente: **un borrador de la consola no es
  lo que la tienda enseña**; sale cuando el paquete se envía a revisión, o sea con esta publicación.
- **Publicada la 2.40.0** (09:02 UTC): la puerta de comprobaciones pasó, salieron la aplicación, la línea de
  comandos y los tres instaladores, **Chrome aceptó el paquete** —`SUCCEEDED` y `PENDING_REVIEW`, al
  contrario que la 2.39.1, que rebotó por tener otra en cola— y Firefox quedó subida con su fuente.
- **Queda lo único que no se puede comprobar desde aquí**: verlo funcionar **entre dos personas en dos
  ordenadores**. El recorrido que lo cierra está en [`estado.md`](estado.md), paso a paso.

---

## 2026-10-06 · El paseo contra el servidor desplegado, y los dos códigos de seis cifras

- **El paseo pasó entero contra el Worker desplegado de pruebas** (08:12 UTC): las diez etapas, con D1 de
  verdad, los Durable Objects con su jurisdicción y el `ETag` que Cloudflare debilita al comprimir — que es
  justo lo que el Worker local no puede dar. Con eso, **el paso 2 de la hoja de ruta está cerrado**.
- **Lo que costó tres rondas de códigos, y era de bulto: hay dos códigos de seis cifras y no son el mismo.**
  El que le llega al correo al cliente es el de **Cloudflare Access**, el portero del buzón, y se teclea **en
  la página**; el de Esfinge **no se manda a ningún sitio** —el Worker de pruebas lo escribe en un buzón de
  mentira— y solo se ve ahí dentro, pasada la puerta. Él estaba pasando el de Access, que es exactamente lo
  que haría cualquiera.
- **Y el fallo de método es mío, no suyo.** Ante «El código no es correcto», me inventé dos causas seguidas
  —las cifras dentro de la dirección, los mensajes acumulados en el buzón— y las dos eran plausibles, estaban
  bien razonadas y **eran falsas**. Lo que lo resolvió a la primera fue dejar de razonar y **preguntar qué
  estaba viendo**. Lo tenía delante desde el principio: un mensaje de error que no distingue dos cosas no
  dice que sean dos.
- **Lo único que hice bien por el camino**: antes de pedirle nada más, comprobé que **el camino del código
  por el entorno funcionaba en local** — hasta entonces solo se había ejercitado el que lee el buzón solo—.
  Eso descartó mi mitad en una pasada y sin gastarle tiempo a nadie.
- **Queda**: desplegar producción y publicar. Y lo de siempre, que no cambia: **esto no se ha visto
  funcionar entre dos personas en dos ordenadores**.

---

## 2026-10-05 (noche, 2) · El paseo, y el acceso que no se podía aceptar

- **Se desplegó el Worker de pruebas** (15:38 UTC) con el servidor de la 0052 dentro, y se comprobó desde
  fuera que sus rutas están vivas: una compartida sin sesión da **401** y una ruta inventada **404**, que es
  la diferencia entre «existe y pide sesión» y «no existe». Producción, sin tocar.
- **Se recorrió el camino entero con dos cuentas** —dar acceso, aceptar, abrir, escribir, que le llegue al
  otro, quitarlo y quedarse fuera— y **encontró un fallo de los que no ve ninguna prueba de una pieza**: un
  acceso llegaba al buzón, se intentaba abrir como la copia de una entrada, fallaba, y la ventana lo enseñaba
  como «No se puede abrir · Este envío no es para esta bóveda» con un único botón para descartarlo.
  `AceptarAcceso` estaba en Go y en el puente **y no la llamaba nadie**. La ADR lo tenía escrito en la C3.
- **Y el mensaje era peor que inútil: era mentira.** El sobre era exactamente para esa bóveda. Es la lección
  del mensaje impreciso otra vez — no es impreciso, **señala a otro sitio**.
- **Es la segunda vez que pasa lo mismo** (antes, `VolverALaBovedaPersonal`), así que se puso el vigilante
  que faltaba: `TestLoQueEstaEnElPuenteLoLlamaLaVentana` lee `puente.ts` y falla si algún método no lo llama
  nadie en la ventana. **Al estrenarlo cazó un tercero**: `ordenar`, un envoltorio muerto cuyo comentario
  decía que servía para probar sin menú — y los e2e no lo usan, van directos a `/api/Ordenar`. Fuera, con su
  comentario falso.
- **Y el primer detector era demasiado estricto**: pedía `.nombre(`, y así daba por muerto
  `vaciarPapeleraDeBoveda`, que se pasa **como referencia**. Un vigilante que señala lo que está bien se deja
  de leer, que es lo que a este proyecto le costó seis versiones.
- **El paseo se queda como prueba fija** (`internal/app/acceso_entre_cuentas_test.go`) y corre en
  `make comprobar` contra el Worker local: es la prueba de la tubería que a esta funcionalidad le faltaba.
  Apuntando a `ESFINGE_SERVIDOR_PRUEBAS` recorre lo mismo contra el desplegado, con los códigos a mano.
- **Una del método, por partida doble.** El paseo falló primero en «a Ana no le llega lo que escribió Beto»,
  y **no era el producto**: `alDia` se conforma con una pasada anterior, y la de Ana había terminado antes de
  que Beto subiera. Se espera **al contenido**, no al estado. Y falló dos veces contra el desplegado por los
  códigos: las direcciones llevaban una fecha —ocho cifras, varias tiradas de seis que parecen un código— y
  además se pidió el alta dos veces, que invalida la anterior.
- **Verde**: `make comprobar` entero y los 118 de la interfaz.
- **Queda abierto**: recorrer el paseo contra el **desplegado**, que necesita que el cliente saque dos
  códigos del buzón —está detrás de Cloudflare Access—. El cómo está en [`estado.md`](estado.md), con el
  mandato entero. Después, producción y publicar.

---

## 2026-10-05 (noche) · La C6: la extensión abre una bóveda compartida

- **Se hizo la C6 entera**, en tres tramos: el espejo del núcleo, el trabajador de fondo con el panel, y
  los papeles. Con ella, **el código de la ADR 0052 está completo**.
- **El espejo lleva media ranura a propósito: abrir, no sellar.** Sellar lo hace quien da el acceso y eso
  vive en la ventana; escribirlo también aquí sería una segunda implementación que se puede desviar de Go
  sin que nada se entere, y además dejaría en la extensión la pieza que reparte la clave de una bóveda. Por
  lo mismo se quedaron fuera `IDDeAcceso` y la codificación `sobre-x25519-v1`, que aquí no las lee nadie.
- **Se verificó con dos cruzadas, separadas para poder acotar**: una con el sellado a pelo —Go sella, la
  extensión abre— y otra con el camino entero —Go da el acceso y la extensión abre la bóveda y ve las
  mismas entradas—. Mutando la etiqueta del `info` caen las dos; mutando el prefijo del tipo de ranura cae
  solo la segunda, que es para lo que están separadas.
- **Y lo que una de esas pruebas no prueba, dicho en ella**: quitar la comprobación explícita de la lápida
  deja la cruzada en verde, porque `RetirarAcceso` vacía el contenedor y un contenedor vacío no abre de
  todos modos. Se queda por ser explícita, no porque nada la vigile — y no hay documento alcanzable donde
  las dos cosas se distingan.
- **Decisión que se tomó aquí y conviene no volver a discutir: en el navegador, con permiso de solo ver no
  se ofrece guardar; en la ventana sí se puede editar.** Es una asimetría a propósito y la razón es la
  pantalla: en la ventana hay dónde explicar que lo escrito no sube, y en la página de otro la tarjeta la
  saca Esfinge por su cuenta. Está escrita en `porQueNoSeEscribe`, en los dos lados, para que nadie la
  iguale «por consistencia».
- **Se cerró de paso un agujero que la 0052 dejó abierto**: ni `docs/seguridad.md` ni la política decían
  nada de lo que el servidor sabe ahora —**quién tiene acceso a qué**—, y la ADR lo prometía en sus
  Consecuencias. Ya lo dicen las dos, con las tres cosas que hay que decir sin rodeos: la lista de miembros
  es información aunque el contenido no se lea, «solo ver» lo impone el servidor y no el cifrado, y quitar
  el acceso **no borra lo que la otra persona ya tiene**.
- **El aviso de datos sube a la 6**, y lo que lo obliga no es que haya otra bóveda en el navegador: es que
  **lo que se guarde dentro sube a la cuenta de otra persona**. Con ello van la política de la web, el texto
  de Firefox —que se genera y se comprobó— y la ficha de Chrome.
- **La ficha de Chrome quedó aplazada siete días, no pegada.** Pegarla es del cliente y la versión no se ha
  publicado todavía; el aplazamiento caduca y entonces `make comprobar` vuelve a parar, que es para lo que
  existe.
- **Una del método, la de siempre con otra cara**: la prueba nueva de los verbos **iba en verde sola y caía
  en la tanda entera**, diciendo que una bóveda compartida no deja leer. No era eso: el freno de doce
  rellenos por minuto lo habían gastado las pruebas anteriores del fichero. Ahora tiene su propia ventana de
  tiempo, y la pasada que cuenta es la de después de arreglarlo.
- **Verde**: `make comprobar` entero y `pnpm run comprobar` de la extensión, 200 pruebas.
- **Queda abierto, y es todo lo que queda de la 0052**: desplegar a pruebas y recorrer el camino con dos
  cuentas de usar y tirar; luego producción y publicar. **Nada de esto está desplegado ni publicado**, y
  sigue **sin verse funcionar entre dos personas de verdad**.

---

## 2026-10-05 (tarde) · Dar acceso a una bóveda de proyecto: C1 a C5

- **Se planificó entera la ADR 0052** con el cliente, en dos rondas de preguntas. Lo que decidió: «en vivo»
  es **al abrir y cada minuto** —sin push—, **permiso por persona** (ver o editar), **con cuenta**, quien
  edita **puede dar acceso a otros**, **todos ven la lista**, la última mano como «Nombre (correo)» y **al
  revocar se rota la clave**. Los términos los eligió él: **«Dar acceso» / «Entregar una copia»**.
- **Y antes de escribir una línea, un fallo ya publicado**, encontrado leyendo `compartir.go` al planificar:
  con un proyecto abierto, «Compartir» **creaba una identidad dentro del proyecto y la publicaba como las
  llaves de la cuenta**. La huella que se enseñaba no era la tuya, lo que te mandaran llegaba cifrado hacia
  una bóveda que puedes tener cerrada, y el buzón contestaba «este envío no es para esta bóveda» a todo.
  Arreglado, mutado y publicado aparte en la **2.39.3**. El cliente confirmó que **nunca compartió desde
  dentro de un proyecto**, así que sus llaves publicadas son las buenas.
- **C1 · El núcleo.** La ranura de cada titular va **sellada hacia su identidad pública**, no envuelta con su
  clave de bóveda: así el dueño puede rehacerla sin tenerlo delante, que es lo que permite **rotar al
  revocar**. Un tipo de ranura por persona, porque el sello indexa por tipo y dos iguales **no dejan abrir la
  bóveda**. Y **la lápida de ranura**, que no estaba en el plan y la encontró leer `fundirSobres`: las
  ranuras se unen, así que **quitar una no es representable** y el primer equipo con una copia de antes la
  resucita. Eso convierte rotar en lo que hace que revocar aguante.
- **C2 · El servidor.** La bóveda **no se muda**: se queda en el objeto de su dueño con una tabla de
  miembros. La pieza delicada es que **el testigo dice de qué cuenta es y nadie lo comprueba al leerlo**, así
  que en una llamada cruzada hay que validar la sesión contra el objeto de quien llama **antes** de pedirle
  nada al del dueño. Tres bolsas de subidas, para que un invitado no deje al dueño sin subir la suya.
- **C3 · El sobre y las secciones.** El sobre de acceso es el de compartir una entrada con otra versión —y
  `version` ya va firmada, así que no se pueden confundir— y **no lleva la clave**. Dos secciones nuevas con
  su espejo y datos en la cruzada al azar, **comprobando que sin la fusión del espejo la cruzada se pone
  roja**.
- **C4 · Sincronizar.** Y el **403 no es el 401**: tratarlo igual **te cerraría tu propia bóveda porque
  alguien te quitó el acceso a la suya**.
- **C5 · La pantalla.** Lo compartido en su grupo, y dentro del proyecto quién tiene acceso con la huella
  delante. Dos fallos míos: **el nombre del proyecto se encogió a cero** con el tercer botón —lo vio una
  captura, no una aserción— y **repetí** lo de pedir una lista aparte que con la bóveda cerrada deja un 400
  en la consola, que ya costó una vuelta el 2026-10-02.
- **Queda abierto**: **C6, la extensión**; después desplegar a pruebas y recorrerlo con dos cuentas de usar y
  tirar; y con eso en verde, producción y publicar. **Nada de esto está desplegado ni publicado**, y lo que
  de verdad falta por saber es que **no se ha visto funcionar entre dos personas**.
- Y una de método, dicha sin adorno: **dos de los fallos de hoy ya estaban escritos en `CLAUDE.md`** —la
  llamada aparte con la bóveda cerrada, y leer el final del registro en vez del código de salida— y los
  repetí igual. Están ahí porque costaron caro la primera vez.

---

## 2026-10-05 · Tres publicaciones, y lo que el cliente vio en cada una

- **Publicadas la 2.39.0, la 2.39.1 y la 2.39.2**, las tres con los siete trabajos en verde, probando él cada
  una en su Mac según salía. Lo de la 2.39.0 estaba escrito y sin publicar desde el sábado.
- **Y con eso se cerraron las dos comprobaciones que llevaban todo el proyecto abiertas**, las dos sin
  buscarlas: **un solo diálogo de Touch ID** tras actualizar con un proyecto creado —el «uno» del viernes
  fue sin ninguno y no probaba nada—, y **un proyecto creado en su otro Mac abierto en éste**: salió como
  «Dormido en este equipo», se bajó y abrió sin pedir nada. Eso comprueba de una vez que **su Durable Object
  migró**, que **la ranura `boveda-principal` viaja dentro del fichero** y que la lista de proyectos viaja
  cifrada dentro de la personal.
- **Pidió aire arriba** con el antetítulo puesto. Se **midieron las cajas en la página** en vez de calcularlo:
  con una línea el título tiene 15 px por encima y el antetítulo los dejaba en 8. La barra crece 12 px
  mientras hay un proyecto abierto —no solo donde está el antetítulo, o ir y volver a «Proyectos» daría un
  salto en cada clic—.
- **Y mirando esa captura apareció otra cosa que nadie buscaba**: la tarjeta de Touch ID se ofrecía **encima
  de la pantalla de un proyecto**, donde activar está prohibido. No era un fallo de seguridad —el
  identificador que miraba era el de la personal— sino un ofrecimiento imposible de aceptar. La prueba que lo
  cubría partía de una personal **ya contestada**, así que pasaba en verde con el hueco dentro.
- **Preguntó lo mejor del día**: «¿qué diferencia hay entre "Cerrar la bóveda" y "Salir del proyecto"? ¿No
  vuelven los dos a mi bóveda?». **Hacían lo mismo.** Y la razón escrita para pedir la maestra al volver no
  se sostenía: decía que la personal no puede quedarse abierta porque dos bóvedas a la vez es lo que se
  descartó, y eso vale para tenerlas abiertas **a la vez**, no para abrir una después de cerrar la otra.
  Ahora **salir devuelve la personal abierta y lleva a la lista** —lo pidió él, «¿no sería más intuitivo por
  lenguaje?»— y **cerrar** cierra todo y olvida la clave, llamándose «Cerrar todo» dentro de un proyecto.
  La prueba que faltaba **compara las dos acciones**: cada una tenía la suya y ninguna las ponía juntas.
- **Las tiendas**: la 2.39.1 rebotó en Chrome con la 2.39.0 en revisión —previsto, sale como aviso—, él
  **aprobó la 2.39.0 a mediodía** y la 2.39.2 entró sola. Queda Chrome con la 2.39.0 publicada y la 2.39.2 en
  cola. De ahí sale una regla escrita en `docs/tiendas/pasos.md`: al publicar **no se mira si los números
  cuadran, sino si alguna de las versiones que no subieron tocaba `navegador/`**.
- **Visto bueno final**: «actualizado, probado y conforme».
- **Queda abierto, y es lo único de todo el proyecto**: abrir en otro ordenador una bóveda **entregada**. No
  es lo mismo que lo comprobado hoy —un proyecto sincronizado viaja por la cuenta; lo entregado va suelto,
  con su propia maestra y su propia clave de recuperación—.

---

## 2026-10-02 (tarde) · Los dos servidores desplegados, y lo que el cliente vio al abrirlo

- **Se desplegó el servidor de cuentas, primero pruebas y después producción** (ADR 0050). La migración
  del Durable Object estaba probada **solo contra `workerd`**, así que antes de producción se ejercitó en
  pruebas **sobre un objeto de verdad**: cuenta dada de alta con el Worker anterior —comprobando que
  `GET /v1/bovedas` daba 404, que es lo que dice que ese código es el viejo y no una suposición—, dos
  versiones de 1,5 MiB para que hubiera historia y **más de un trozo**, y después del despliegue los mismos
  bytes, el mismo ETag, la v1 entera, la sesión de antes valiendo y un proyecto empezando en su propia v1
  sin mover la personal. El programa que lo hizo **se borró**: no era una prueba, era la comprobación de un
  despliegue.
- **Trampa del día, del tipo que no se adivina**: en el Worker de **pruebas desplegado**, `/_pruebas/buzon`
  está detrás de **Cloudflare Access** y contesta HTML —el síntoma es un «invalid character '<'»—, así que
  el código de un alta se saca de la tabla `buzon_pruebas` de su D1.
- **Su Durable Object no migró con el despliegue**, y eso quedó dicho en vez de darlo por hecho: la
  migración corre al construirse el objeto, o sea en la primera petición que le llegue.
- **El cliente actualizó y abrió Esfinge**, y de ahí salieron **tres cosas que ninguna prueba de aquí
  veía**: un aviso que decía que los proyectos **no se sincronizan** el día en que ya sincronizaban; que la
  pantalla de un proyecto **se lee como la bóveda personal** —*«aparezco situado en "Bóveda", eso da a
  error»*—; y que **salir de un proyecto no existe**, no por estar escondido sino porque
  `VolverALaBovedaPersonal` estaba en Go y en el puente y **no la llamaba nadie**: la única forma era
  bloquear la bóveda y desbloquear.
- **Se arregló lo tres**, con el diseño elegido por él entre tres opciones dibujadas: el **nombre del
  proyecto es el título** con «Proyecto» de antetítulo, la fila de la barra lateral lo lleva debajo —en un
  rótulo `aria-hidden`, que el nombre accesible del botón sigue siendo «Bóveda»— y hay un **botón de salir
  siempre a la vista**, con segundo clic porque volver pide la maestra.
- **Verificado**: `make comprobar` entero, `make contraste`, las **110 pruebas de la ventana en los dos
  temas**, y **dos mutaciones** —el título que no cambia y la salida que no sale— que ponen roja la prueba.
  Y **capturas miradas** en los dos temas, que es lo que dijo que el antetítulo y la fila de dos líneas se
  leen.
- **Y lo que destapó el cambio sin buscarlo**: una **fuga entre pruebas** que llevaba ahí desde antes —un
  ayudante preguntaba por la lista de proyectos nada más entrar en la sección, antes de que llegara, y se
  iba dejando el proyecto abierto—. Ahora el `title` de la barra lateral dice **cuál** es la bóveda, así que
  una fuga **se cae sola y señala a la prueba culpable por su nombre**.
- **Queda abierto**: **publicar la 2.39.0**, que es lo primero —lo que él tiene instalado sigue sin el
  arreglo—; ver en su Mac el antetítulo y la fila de dos líneas con la tipografía del sistema; y **contar
  los diálogos de Touch ID en la actualización siguiente**, ya con un proyecto creado, porque el «uno» de
  este día fue sin ninguno y no prueba lo que tiene que probar. En [`deuda.md`](deuda.md), dos de las
  capturas: una que falla también en limpio y un intermitente apuntado con lo que se vio.

---

## 2026-10-02 · Las bóvedas por proyecto, el plan entero (E1 a E6)

- **Se planificó entera la última gran funcionalidad** (ADR 0050), con el cliente y en tres rondas de
  preguntas: una bóveda por proyecto, **una abierta a la vez**, con su apartado en la barra lateral,
  sincronizadas, mover entradas entre bóvedas, y entregar / archivar / borrar al acabar.
- **Y se descartó la opción evidente, que pierde datos.** Envolver la clave del proyecto con la
  contraseña maestra es lo que la decisión del cliente parece pedir literalmente, y el día que la maestra
  **se recupera** los proyectos siguen envueltos con la vieja, que ya nadie sabe: se perderían todos. Se
  envuelve con **la clave de bóveda de la personal**, que no cambia nunca. Dos cosas que eso da gratis:
  **una sola entrada en el llavero del sistema** —un diálogo tras cada actualización, no uno por bóveda, que
  es lo que el cliente ya había aceptado pagar— y **una sola ceremonia de clave de recuperación**.
- Se escribió la **E1**: la ranura `boveda-principal` (`internal/boveda/proyecto.go`, espejo de
  `sistema.go`), la sección `proyectos` del cuerpo cifrado **sin las claves** —el plan las guardaba «por
  redundancia» y no sirven para nada—, el registro local sin nombres, los ficheros nombrados por referencia,
  y conmutar en `internal/app/proyectos.go`.
- **Se verificó mutando cada prueba nueva, y dos mutaciones cambiaron el código:**
  - Metiendo la ranura en `ranurasLocales` —media línea, y parece lo prudente— un proyecto sube sin lo único
    que lo abre y **no se nota hasta el segundo Mac**. La prueba se pone roja.
  - `fundirContenido` arma el contenido campo a campo, así que la sección nueva **no se fundía**: la lista de
    clientes desaparecía en la primera sincronización. Quitando la línea, la prueba la deja en cero.
  - Y una prueba **pasaba sin comprobar nada**: la de que con un proyecto abierto no se ofrece Touch ID para
    él. `Sugerir` ya era falso por otro motivo, así que la mutación no la tumbaba. Rehecha con el escenario
    que distingue —la personal sin desbloqueo y con «ahora no» contestado—, ahora sí cae.
- **Tres fallos encontrados escribiéndolo**, los tres mudos: `EstadoDelDesbloqueo` leía el identificador de
  la bóveda abierta y con un proyecto delante ofrecería Touch ID **para el proyecto** (la forma exacta del
  fallo de la ADR 0044); `ActivarDesbloqueo` habría puesto la ranura del sistema en el proyecto; y conmutar
  sin pasar por `alCerrarLaBoveda()` perdería lo que quedara por subir de la bóveda que se abandona.
- Se espejó la fusión en TypeScript y **los 400 casos al azar de la cruzada llevan ahora proyectos**: como
  sección opaca en `extra` ganaría la del servidor entera, que son dos bóvedas pasándose la una a la otra sin
  fin (ADR 0038). Mutando la regla de `usado` en el espejo, la cruzada canta la diferencia.
- **Y la E2: el apartado «Proyectos»** — la fila en la barra lateral (siete botones ya), la lista, crear,
  entrar, renombrar y los archivados. La pantalla dice las dos cosas que no se ven mirándola: que no hay clave
  de recuperación propia y que esto todavía no se sincroniza.
- **Y ahí la captura encontró lo que 110 pruebas en verde no**: el icono de la fila salía midiendo
  **doscientos píxeles** y el nombre del proyecto se encogía a cero al lado. `Icono` devuelve un `<svg>` sin
  dimensiones y cada sitio las fijaba con su propio selector; en una pantalla nueva, nadie. Ahora `.icono`
  mide 16 px mientras nadie diga otra cosa. **Y la primera captura del arreglo era el fichero viejo**, que
  mandó a buscar la causa donde no estaba: la carpeta se borra antes de volver a mirar.
- **Y un comentario que afirmaba algo falso**, corregido mirando: el icono se escribió como «dos carpetas» y
  a 18 px se lee una. Ampliado a cuatro aumentos se ve; el dibujo se queda y lo que se cambia es lo escrito.
- **Y la E3: llevar una entrada a otra bóveda**, desde su ficha, moviendo o copiando. El orden es el de las
  llaves de acceso —primero existe en el destino, después desaparece del origen, y a la papelera— y **mutarlo
  deja la prueba diciendo «la entrada se ha perdido: quedan 0»**, que es exactamente el fallo que ese orden
  evita.
- **Y la E4: el servidor guarda varias bóvedas por cuenta.** `versiones` y `trozos` llevan la referencia en
  la clave primaria, y como **SQLite no deja añadir una columna a una clave primaria**, la migración copia las
  dos tablas: en una transacción, comprobando el número de filas antes de tirar las viejas y escribiendo la
  marca al final. *Mutada para que copie de menos: salta con «Migración incompleta: 2/2 → 2/0».* Y la prueba
  que la cierra es de **dos equipos de verdad** contra el servidor local.
- **Y una mutación destapó un fallo que no se buscaba**: `ErrOtraBoveda` —lo que baja no es esta bóveda—
  salía como **«Sin conexión con el servidor»**, que manda a mirar el wifi cuando lo que pasa es otra cosa.
  Es la lección del mensaje impreciso: no es impreciso, señala a otro sitio.
- **Y dos pruebas de la interfaz caían con cuatrocientos en la consola, sin relación aparente y solo con los
  dos temas seguidos.** Se persiguió una hipótesis equivocada —que las pruebas nuevas dejaban un proyecto
  abierto— y lo que lo resolvió fue **hacer que el vigilante de consola diga qué petición falló**: «Failed to
  load resource: 400» no deja ir a ninguna parte. Con eso cantó `POST /api/Proyectos`, que es la ventana
  pidiendo la lista solo para traducir una referencia en un nombre, a veces con la bóveda ya cerrada. Ahora
  el nombre viaja **dentro del estado de la bóveda** y esa petición no existe. De paso, el vigilante no
  cuenta el 400 de `AbrirBovedaConElSistema`, que es una pregunta que puede decir que no.
- **Y un fallo de orden que ese arreglo destapó**: `cambiarBoveda` **avisa a la ventana**, y la ventana
  contesta preguntando el estado — así que apuntar cuál es la bóveda activa **después** de avisar dejaba la
  barra de herramientas sin el nombre hasta el siguiente aviso, que puede no llegar nunca.
- **Y la E5: la extensión.** El panel gana su selector de bóveda, el almacenamiento pasa a ser por bóveda
  —documento, base y recuerdo de la sincronización, que con uno solo conmutar subiría encima de lo que no
  tocaba— y el núcleo de TypeScript aprende a abrir un proyecto por su ranura. La prueba es con la extensión
  de verdad: **cambiar de bóveda cambia lo que se rellena en las páginas**, que es lo único que importa de
  esta entrega.
- **Y dos fallos de los que no se ven leyendo**: al sincronizar, el panel solo repintaba sus gestos **cuando
  fallaba**, así que una bóveda que llegaba en la pasada no traía su selector hasta volver a abrirlo; y el
  `select` con `appearance: none` se leía como una caja de texto —nadie sabría que se despliega—, que se vio
  sacando la captura y mirándola.
- **Y la E6: lo que se hace con un proyecto al acabarlo** ([ADR 0051](adr/0051-entregar-una-boveda.md)):
  entregárselo al cliente, archivarlo o borrarlo, las tres detrás de «Al acabar…». Entregar deja una bóveda
  que **ya no depende de la personal de quien la entrega** —y eso es la mitigación del coste que la 0050
  acepta—, y cada paso quita algo que no puede salir; *mutando el que quita la identidad, la prueba dice que
  la copia se lleva la firma de quien la entrega*.
- **Y otra vez la captura encontró lo que dos pruebas en verde no**: el bloque de «Al acabar…» entraba en la
  fila **como una columna más** y aplastaba el nombre del proyecto contra los botones. Le faltaba
  `flex-wrap` al `li`; su `flex-basis: 100%` no manda nada sin eso.
- **Y un intermitente del fichero de capturas, arreglado donde estaba**: preguntaba por la visibilidad de la
  bienvenida justo después de esperarla, y entre las dos cosas cabe el final de la transición — entonces no
  la pulsaba y el recorrido fallaba **tres pantallas más adelante**. Se pregunta por el número, que es lo que
  no depende de una animación.
- **Queda abierto, y en [`deuda.md`](deuda.md)**: **desplegar el servidor** —con la exportación de la cuenta
  real guardada antes—, **bajar un proyecto dormido no tiene botón**
  —severidad alta: con dos Macs no sale del equipo—, la extensión no sabe de proyectos, y **cuántos diálogos
  del sistema salen de verdad tras actualizar solo se ve en el Mac**.

---

## 2026-10-02 · El wifi funciona de verdad, y se deja de esperar a las tiendas

- **Publicada la 2.36.0** en cuanto Chrome aprobó la 2.35.0, con las redes wifi y el campo `usada`. Chrome
  aceptó el paquete —`PENDING_REVIEW`—, así que **las versiones quedaron alineadas** tras el desfase que
  venía de la 2.34.0.
- **Y el wifi está comprobado de punta a punta en su Mac**: importó su `wifi.csv` de verdad y **se conectó
  con el móvil escaneando el código de la ficha**. Eso cierra lo único que no se podía comprobar aquí — lo
  escaneado el día anterior era una red inventada, que el móvil reconocía pero a la que nadie llegaba a
  entrar.
- **Se añadió importar redes de LastPass y Bitwarden**, que no tienen columna para ellas: las guardan dentro
  de una columna de texto, un campo por línea. Lo que Esfinge reconoce **no es el formato de cada gestor**
  —eso sería escribirlo de memoria— sino lo que los dos tienen en común: una línea que declara el nombre de
  la red. Lo que no entiende se queda en las notas con su texto intacto.
- **Y de ahí salieron dos cosas que no eran del wifi.** Los **campos propios de Bitwarden se perdían al
  importar** —desde el primer importador: una columna sin equivalencia se descarta entera, y ahí es donde
  Bitwarden guarda lo que su dueño añadió a mano—. Y **una mutación encontró un hueco en mi propia prueba**:
  la guarda que impide convertir una nota en red no la cazaba nada; una nota que mencionara el wifi y
  declarara una contraseña habría perdido esa línea, convertida en el secreto de la entrada.
- **La ficha de una llave decía algo falso, y lo vio él.** Afirmaba «todavía no has entrado con esta llave»
  en una con la que había entrado el día antes, rematando con que quizá no servía para nada. Lo que Esfinge
  sabe es que **no ha apuntado ningún uso**, no que no haya ocurrido. Y de paso la ficha repetía los mismos
  dos datos cuatro veces: al crear una llave se guardan el usuario y el sitio también en los campos de
  siempre, y se enseñaban todos.
- **Y cambió el criterio de publicación** (decisión del cliente): **ya no se espera a ninguna tienda**. El
  coste de no esperar es que el paquete de esa versión no entra en Chrome hasta la siguiente, y **eso solo
  importa si la versión cambia `navegador/`**. Si le corre prisa, **para la revisión a mano** — y los seis
  rótulos de ese menú están ahora en `docs/tiendas/pasos.md`, dichos por él mirando la consola, con el aviso
  de que «Dejar de publicar» está dos líneas más abajo y retira la extensión de la tienda.
- **Publicada la 2.37.0** con los dos arreglos de la ficha y los otros gestores, sin esperar. Chrome no
  admitió el paquete —sigue revisando la 2.36.0— y **da igual: esa versión no toca la extensión**. Las dos
  pruebas de la ficha, correctas en su Mac.
- **Y probado «Usada» en Firefox el mismo día**, que tuvo la 2.37.0 publicada en minutos: aparecieron **los
  dos campos**. Con lo que se corrigió el motivo que se había escrito para tener dos: no es que la señal
  fuerte «casi nunca llegue» —eso salió de una ficha en blanco cuya causa era **que la extensión de entonces
  no escribía ninguno de los dos**—, sino que **cada camino de entrada rellena una**. Él entra con usuario y
  contraseña y GitHub le pide la llave después, o sea **de segundo factor**, y ahí el sitio sí la nombra.
- **Queda abierto**: que Chrome apruebe la 2.36.0, y
  **la primera versión que toque `navegador/` tiene que comprobar que su paquete sube**. Lo demás, en
  [`deuda.md`](deuda.md): los otros gestores sin fichero real, y Windows y GNOME.

---

## 2026-10-01 · Firefox, el campo que distingue una llave huérfana, y un intermitente con dos fallos dentro

- **La P4 resultó estar hecha**, y se supo de rebote. Lo mecánico ya se había hecho en la P2 sin pensarlo
  —el bloque `world: "MAIN"` en los dos manifiestos, `mundo.js` en `COMPILAR.md`, el SVG del banner en el
  fuente de Mozilla— y la incógnita, que era toda la entrega, la contestó el cliente entrando en GitHub con
  Firefox y la 2.34.0: **sale el banner de Esfinge y no aparece ningún diálogo del navegador**. Después borró
  la llave y **la volvió a crear desde Firefox**, así que los dos caminos del `shim` funcionan en los dos
  navegadores; y la usó **desde el otro Mac**, que era lo último que nadie había tocado.
- **La lección de planificación, que es el espejo de la de la P2**: una entrega cuyo contenido es una
  incógnita no es una entrega, es una comprobación. La P2 se publicó sin poder usarse porque nadie recorrió su
  procedimiento; la P4 se planificó durante días y se resolvió con un inicio de sesión.
- **Se cerró la deuda de las llaves huérfanas con un campo nuevo, `confirmada`** (ADR 0048), que es lo que la
  2.35.0 lleva dentro: el cliente eligió «una 2.35.0 que lleve algo» en vez de una versión vacía para igualar
  los números de las tiendas. **Y lo que confirma una llave no es firmar, es que el sitio la nombre** en
  `allowCredentials`: llega antes —cuando sale el banner, sin esperar a que nadie acepte— y marca **todas** las
  que el sitio conoce, no solo la elegida, que era el falso negativo que haría borrar la buena. La ficha dice
  «Reconocida por el sitio» con su fecha, y una sin confirmar dice que el sitio todavía no la ha pedido: no se
  da por mala.
- **Se verificó por mutación en los dos núcleos** —que marca, que **no reescribe** si ya estaba marcada, y que
  no marca si el sitio no nombra ninguna— más una de punta a punta de la ficha. Y hubo que escribir la de
  TypeScript **porque las cruzadas no lo cazaban**: quitar el campo de `CAMPOS` no pone roja ninguna, porque la
  forma canónica ordena las claves y vuelve por `extra` con los mismos bytes. Las cruzadas comparan lo que cada
  lado **escribe**; esto pedía comprobar lo que cada lado **hace**.
- **Y el hallazgo del día, que no se buscaba: el intermitente del `shim` tenía dos fallos de producto dentro.**
  La prueba de la extensión de verdad falló **dos tandas completas seguidas** con dos síntomas distintos,
  mientras cada fichero por separado pasaba. La tentación era el flake de la víspera, de la misma familia.
  Lo que los separó fue **ponerle voz al tramo**: al vencer el plazo, la prueba dice si el `shim` está instalado
  y qué dominios hay apuntados, y cantó «instalado: true · dominios: [sitio.prueba]», o sea que lo que faltaba
  era la bandera.
  - **Una pregunta sin contestar no es una respuesta que diga «no».** `pedir` devuelve `ok: false` sin `motivo`
    cuando el trabajador no contesta, y eso se empujaba como «aquí no hay nada» **sin corregirlo nunca**: el
    `shim` cedía el resto de la vida de la pestaña. Ahora `bandera.ts` insiste **solo cuando no se ha podido
    preguntar**, que es lo que evita gastar una pregunta del freno en cada carga de cada sitio.
  - **Y la prueba del `shim` lo comprobaba justo después del `goto`**, sin esperar a que el puente tuviera
    acuse. Esto costó una pasada entera: el primer arreglo fue **subir el plazo del saludo** de dos a quince
    segundos —razonable, porque dos no cubren un `await` a `storage` en una máquina cargada— y el fallo
    **volvió igual** en la pasada siguiente. El plazo se queda subido por lo que se razona y no por lo que se
    midió, dicho así en la ADR, y lo que estaba roto era la prueba. **Con un intermitente, la pasada que
    importa es la de después de arreglar.**
  - **Y `mundo.ts` documentaba que la bandera llega «cada vez que cambie» y nadie reavisaba.** Comentario
    corregido; la laguna —abrir la bóveda con la pestaña ya abierta— a `deuda.md`, porque arreglarla es una
    decisión sobre el freno y no un olvido.
- **Y el intermitente tenía una tercera capa, que es la que de verdad lo explicaba: el freno.** Los dos
  arreglos anteriores eran suposiciones razonables y el fallo volvió. Lo cerró **ponerle bitácora al
  trabajador de fondo** —veinte líneas en `storage.session`, solo en la compilación de pruebas—: la pregunta
  que enciende la bandera pasaba y, **ochenta milisegundos después**, la de firmar volvía con
  `motivo: "demasiado"`. Era el tope de sesenta preguntas por minuto, gastado por **las pruebas anteriores de
  la tanda**, y la prueba lo empeoraba pidiendo la llave en bucle. Ahora los frenos van holgados en la
  compilación de pruebas —el de verdad lo sigue midiendo la prueba unitaria— y la prueba **espera a que el
  trabajador diga que ahí hay llave** en vez de insistir.
- **Y se cerró la deuda de la recarga, porque el cliente la leyó y dijo que le preocupaba.** Tenía razón: el
  caso que la dispara es el primer inicio de sesión tras abrir el navegador. Se descartó reavisar al volver a
  la pestaña —gasta una pregunta del freno cada vez, casi siempre para oír que ahí no hay llaves— y se colgó
  del **refresco del icono**, que ya pregunta cada minuto si la bóveda está abierta: pide la lista si falta y
  avisa a la pestaña si en ese sitio hay llave. En régimen normal **no cuesta ninguna pregunta de más**. Con su
  prueba, que empieza comprobando el caso malo, y mutada por los dos lados. Y de escribirla salió un fallo mío
  que la bitácora cazó y la lectura no: la página ignoraba el aviso porque contaba `sePuedeCrear` como «ya
  ofrezco algo», y con la bóveda cerrada eso vale `true`.
- **Y la ficha de Chrome tiene topes de caracteres que desde aquí no se ven**: la justificación de los permisos
  de host admite mil y el texto llegaba a 1197. Lo dijo el cliente **al ir a pegarlo**. Recortado a 995, con lo
  que se cayó dicho en `ficha.md`, y **el tope va ahora en la marca** del bloque, así que `ficha-de-chrome.mjs`
  lo mide y pasarse para la comprobación.
- **Publicada la 2.35.0** con los siete trabajos en verde, y **Chrome subió el paquete**: `PENDING_REVIEW` y
  «Enviada a revisión», sin el aviso de que hubiera otra en curso, que es lo que dejó a la 2.34.0 fuera de la
  tienda. Con eso las versiones quedan igualadas en cuanto Google apruebe. La ficha se pegó y se apuntó antes
  de publicar, así que entra en esta misma revisión.
- **Probada en su Firefox en cuanto Mozilla aprobó, y de ahí salió la última decisión del día.** La bandera sin
  recargar **funciona** —diálogo del sistema con la bóveda cerrada, banner de Esfinge al abrirla y volver a la
  pestaña—. Y el campo «Reconocida por el sitio» **no servía**: su ficha seguía diciendo que el sitio no había
  pedido la llave con la llave funcionando, porque en el «entrar con llave de acceso» el sitio no nombra
  ninguna. La fila de `deuda.md` se había cerrado antes de tiempo y hubo que reabrirla. El cliente eligió **dos
  datos separados** —`confirmada` y `usada`— frente a mezclarlos, que habría hecho pasar la señal débil por la
  fuerte. Escrito con sus pruebas mutadas en los dos núcleos, y de paso salió que `confirmada` se escribía
  **con milisegundos** mientras Go escribe a segundos: las cruzadas no lo cazan y ahora lo caza una aserción
  del formato.
- **Y con Chrome revisando, se planificó y se escribió la séptima clase: las redes wifi** (ADR 0049), que el
  cliente pidió «como hace Dashlane». Lo que decidió el coste no fue la clase —ese recorrido ya estaba medido
  dos veces— sino **el código QR**: no había nada en el proyecto que dibujara uno y ninguna dependencia que
  pudiera hacerlo.
- **El generador se escribió aquí y lo validó su móvil.** El plan puso eso antes que todo lo demás por una
  razón: en esta máquina no hay con qué comprobar que un QR es correcto. **La primera vez no se leyó**, y lo
  acotó un diagnóstico que saca los datos **probando las ocho máscaras sin mirar el formato** —el texto salía
  entero, así que el fallo estaba encerrado en quince bits—. Eran los de la información de formato, colocados
  al revés; el descodificador de las pruebas no lo cazaba porque leía con la misma idea equivocada que el
  escritor.
- **Su `wifi.csv` cambió tres cosas del diseño**, y las tres se vieron porque lo pegó entero y no solo la
  cabecera: la columna de seguridad dice `unsecured` en redes que tienen clave, `name` viene vacío en todas
  las filas, y **sus dos redes comparten contraseña** — con la huella de duplicados mirando el secreto, la
  segunda no habría entrado.
- **Y salió una prueba cruzada del formato entero**, que no es de esta clase: quitar un campo del espejo de
  TypeScript **no ponía roja ninguna cruzada** si ese campo no era un secreto. Ahora las dos listas de campos
  se comparan entre sí, con la de Go sacada por reflexión.
- De mirar las capturas salieron dos cosas que ninguna aserción decía: la ficha enseñaba la contraseña antes
  que el nombre de la red, y la seguridad no se guardaba si nadie tocaba el desplegable —cambiar de clase en
  el editor no recrea la entrada, solo le cambia el tipo—.
- **Y se repasó la documentación entera**, que era lo que el cliente pidió antes de cerrar. Había desfase de
  cuatro clases: números viejos —`estado.md` iba por la 2.26.0 y contaba 84 pruebas de interfaz cuando son
  106—, cosas dadas por pendientes que llevaban semanas publicadas —`siguiente.md` tenía en «Alta» Firefox,
  el desbloqueo con el sistema, las passkeys y la pimienta—, un documento que ya no manda —`passkeys.md` es
  el estudio previo y se leía como el diseño vigente— y dos ficheros que faltaban del índice. Lo cerrado se
  tacha y se queda con su fecha, que es como se hace aquí.
- **Y la portada no contaba las llaves de acceso**, con tres versiones publicadas. El cliente aprobó dos
  tarjetas nuevas: entrar sin contraseña y compartir el wifi. La política de privacidad **no se toca**: no
  enumera clases, y las redes no cambian lo que la extensión hace con los datos.
- **Queda abierto**: la revisión de Chrome, y publicar la 2.36.0 con las dos cosas. Se espera a propósito,
  decidido el 2026-10-01 con los dos caminos delante: publicar durante la revisión deja ese paquete fuera de
  la tienda hasta la publicación siguiente, que es lo que le pasó a la 2.34.0. Sin ver en un Mac: la clase
  entera de las redes, y sin probar con su red de verdad ni con su `wifi.csv` real. El cliente decidió **esperar a Firefox —más
  rápida— y probar ahí** la bandera sin recargar. Desde esta máquina no se puede consultar el estado de
  ninguna de las dos: las claves viven en los secretos de GitHub.

---

## 2026-09-30 · La P2 de las llaves de acceso, entera

- **Se cerró el fallo con el que empezó el día, y era el diseño y no un flake.** La prueba del autenticador
  virtual pasaba tres veces y a la cuarta decía «el shim no se ha instalado». Causa: **el saludo del puente
  iba en un solo sentido**. Los dos guiones entran en `document_start` sin orden garantizado y, sobre todo,
  el lado aislado **no puede escuchar hasta haber leído el consentimiento** —un `await` a `storage`—, así que
  el saludo del mundo principal se disparaba contra un `window` sin oyentes y se perdía. El shim no se
  instalaba, la página funcionaba como si Esfinge no estuviera y **no había error en ninguna parte**. Ahora
  cada lado anuncia y cada lado escucha, idempotente, y el que saluda deja de tender en cuanto tiene acuse.
- **Y la prueba que faltaba era la del orden malo.** Las cuatro que había atendían **antes** de saludar, o sea
  el caso que no ocurre. La nueva fuerza el orden y lo caza siempre; quitando el anuncio, la prueba real
  vuelve a ser **intermitente**, que es el síntoma original.
- **El banner sale con la bóveda cerrada**, que es lo que el cliente decidió y hasta hoy estaba escrito y no
  hecho: con la bóveda cerrada el shim cedía **antes de preguntar**. Lo resuelve la lista de dominios con
  llave en `storage.session`, que **relaja por escrito la regla de la cabecera de `fondo.ts`** y por eso va
  dicha así en la ADR. Dos correcciones del plan, las dos por implementarlo: va el `rpId` y no su dominio
  registrable —una llave de `accounts.google.com` no sirve en `mail.google.com`— y la lista viaja solo en la
  pregunta de antes de que el sitio hable.
- **El interruptor de Ajustes**, encendido de fábrica, apagando **las tres puertas**: ofrecer, apuntar y
  firmar. Y su prueba enseñó que **un doble no basta**: con la clave privada inventada, `FirmarLlave` falla
  igual por no poder leerla, así que la comprobación del freno se podía quitar entera y la prueba seguía en
  verde.
- **El aviso de datos sube a 4**, que es la subida menos discutible de las cuatro: cambia **dónde corre el
  código**. Con él, la política, el texto generado de Firefox y las dos fichas de tienda, más una nota nueva
  sobre lo que hay que declarar del mundo principal —es lo que Chrome ya señaló en la 2.22.1—.
- **Verificado:** `make comprobar` entero —incluidas las cruzadas y las pruebas reales—, `pnpm run comprobar`
  de la extensión (172), `make e2e` (100, los dos temas), y **cada pieza nueva comprobada por mutación**: el
  anuncio del puente y su oyente, la lista de dominios filtrada por origen, una llave sin clave privada, la
  rama de `quizas`, y las tres puertas del freno una por una.
- **Y de paso apareció que la ficha de Chrome llevaba desde el 24 desfasada.** Firefox recibe la suya con
  cada etiqueta; **la API de la Chrome Web Store sube el paquete y no edita la ficha**, así que lo que la
  entrega de compartir cambió el 24 nunca se pegó y nada lo dijo. Lo vio el cliente buscando en su consola
  una línea que yo daba por puesta. Ahora los bloques que se pegan van marcados en `ficha.md` y
  `ficha-de-chrome.mjs` guarda su huella, así que olvidarse **para** la comprobación. Y al escribirlo salió
  el fallo de fondo: la ficha tenía los textos **en markdown** y lo que se pegaba era prosa, así que la
  huella habría vigilado un texto que no era el de la tienda.
- **Tres campos de esa consola no existen**, y los tres se descubrieron preguntándole a quien la mira: las
  casillas de uso de datos no tienen descripción, «Código remoto» pierde la explicación al contestar «no»,
  y la viñeta que faltaba. De ahí la regla: **solo se marca lo que tiene un campo donde pegarlo**, porque
  esta ficha describe una pantalla que desde aquí no se puede abrir.
- **Publicada la 2.33.0**, y a la segunda: la primera etiqueta se cayó en las comprobaciones por la prueba
  nueva de las llaves en Ajustes —daba por hecho una preferencia que otra prueba apaga con un guardado a
  medias, y qué lectura gana la carrera lo decide la velocidad de la máquina—. Como no había llegado a
  publicarse nada, la etiqueta se movió al commit arreglado en vez de saltar a una 2.33.1. Las dos tiendas la
  tienen en revisión, con la ficha de Chrome enviada con ella.
- **Y la P3, el mismo día, porque la P2 no se podía usar sin ella.** Al ir a guiar al cliente en la
  primera prueba apareció que **no había ninguna forma de que existiera una llave**: a mano no, el navegador
  no podía todavía y ningún gestor las exporta. La P2 quedó publicada protegiendo a quien no usa Esfinge y
  sin poder hacer lo que se pidió. Es «preguntar antes de preguntar» a escala de entrega, y la regla que lo
  habría cazado ya estaba escrita: un procedimiento se ejecuta antes de escribirlo.
- **La P3 trae** el CBOR —solo codificador—, el COSE de la pública, el objeto de atestación, `create`
  atendido en el `shim` con los cuatro métodos que los sitios llaman, el banner de crear, el verbo en los dos
  núcleos y **decirle al sitio que aquí hay un autenticador de plataforma** aunque el equipo no tenga
  ninguno, que es lo que hace que ofrezcan llaves.
- **Tres cosas que encontraron las mutaciones y no la lectura:** que el orden canónico de los mapas CBOR no
  estaba comprobado en ninguna parte —ninguno de los dos mapas reales lo distingue—; que el relleno de las
  coordenadas estaba en dos sitios, así que ninguna de las dos líneas estaba probada; y, la peor, que
  **guardar una privada distinta de la que se le dice al sitio pasaba en verde** en la prueba con la
  extensión de verdad, porque en TypeScript no se puede verificar DER. Esa se cerró pasándole la
  verificación a Go.
- **Y la probó, y encontró dos fallos que mis pruebas daban por buenos**, los dos con la misma forma —código
  nuestro hablando con algo real que aquí no se puede ejecutar— y los dos cazados por **la consola de la
  página** en cinco minutos: que `extensions` viene **vacío al entrar y lleno al crear**, así que el shim
  cedía y salía el diálogo del navegador sin Esfinge; y que **`toJSON` estaba en solo lectura**, así que el
  ponyfill de GitHub no podía asignarlo encima y el registro moría **después** de crear y guardar la llave.
  El segundo estaba en **las dos** credenciales, así que entrar con la P2 habría fallado igual: llevaba una
  entrega entera esperando a que hubiera una llave con la que entrar.
- **Y por la tarde la probó, y funcionó de punta a punta**: creó una llave en GitHub, cerró sesión y entró
  con ella. Con eso está hecho lo que pidió el 2026-09-23. De esa prueba salieron tres cosas más: que **dos
  llaves del mismo sitio y la misma cuenta se veían idénticas** —ahora llevan cuándo se crearon, con
  segundos, porque las suyas se crearon en el mismo minuto—; que **crear guarda antes de entregar**, así que
  un registro que falla deja una llave huérfana que nadie puede distinguir; y que **el shim sí se instala en
  Firefox**, que era la incógnita reservada para la P4 — allí la 2.33.0 le rompió el inicio de sesión de
  GitHub, y la causa que encaja es el `toJSON` ya arreglado.
- **Publicada la 2.34.0**, y para eso hubo que estrenar el aplazamiento de la ficha de Chrome: la tienda no
  deja editarla mientras revisa, pero tampoco admite el paquete nuevo, así que publicar era seguro y lo único
  que lo bloqueaba era nuestro propio freno. Ahora se aplaza con motivo y **caduca a los siete días**.
- **Queda abierto para mañana**, en este orden: Firefox con la 2.34.0, pegar los tres campos de Chrome,
  entrar en GitHub desde el otro Mac, y la P4 —lo primero, entrar en GitHub de verdad—, y tres
  cosas nuevas en [`deuda.md`](deuda.md): que con cuenta y sin aplicación el interruptor no existe, que en el
  primer segundo de una página Esfinge cede la llave —deliberado: esperar agota la activación de usuario— y
  un intermitente de las pruebas de frenos del servidor, apuntado en vez de darlo por bueno.

---

## 2026-09-28 · La C3: Windows Hello, a ciegas pero comprobando lo que se puede

- **Y una regla que estaba mal pensada, encontrada por él al crear la cuenta nueva**: la sugerencia de
  Touch ID no salía en el Mac B, y era correcto —la marca de «ya se ofreció» vive en las preferencias, que
  no se movieron— pero destapó que **«una vez» se había razonado por equipo y la ranura es por bóveda**. Una
  bóveda nueva nacía sin desbloqueo y sin que nadie lo mencionara. Ahora la marca se borra al crear una
  bóveda, sola o con cuenta, con prueba vista en rojo antes. **Y al probarlo volvió a salir por la otra
  puerta**, la que más se usa: al **entrar en su cuenta** tampoco se lo ofreció, porque entrar trae otra
  bóveda y borrar la marca al *crear* no cubre ese camino. Así que la marca deja de ser un sí/no y pasa a
  ser **de qué bóveda se trata** (2.28.3), comparada con `Boveda.ID()`. Lo decide Go y no la pantalla, que
  es por donde se coló: la interfaz no tenía forma de saber que la bóveda era otra.
- **Y compartir, comprobado entre dos cuentas y dos Macs: el plan de cuentas queda cerrado entero.** Las
  dos huellas coinciden, la copia llega al buzón, se acepta, y al cambiarla en el equipo que la recibe la
  original no cambia.
- **Y salió un fallo de verdad, y lo encontró la pregunta más simple: «¿dónde está el buzón?».** No estaba:
  la lista se pedía solo al montar la pantalla de la bóveda, así que con la bóveda abierta una copia que
  llegaba **no se veía nunca**. Arreglado en la 2.28.1 colgándolo de la sincronización —sin reloj propio y
  sin contar como actividad—. **Lo que lo tapaba era la prueba**: mandaba a su propia cuenta, que es el
  único caso con un refresco escrito a mano, así que demostraba el camino en el que el fallo no ocurre.
  Ahora manda por el puente para que la ventana no se entere, y se vio roja antes de darla por buena.
- **Y montar la prueba enseñó dos cosas más**: crear una cuenta **adopta la bóveda que haya**, y con ella
  **su identidad** —dos cuentas con la misma bóveda dan la misma huella, así que compararlas habría salido
  bien sin comprobar nada—; y que **tu propia huella solo se ve desde el Compartir de una entrada**, de modo
  que una cuenta recién creada no tiene de dónde leerla. En `deuda.md` las dos.
- **Firefox, comprobado por el cliente: «pruebas de Firefox perfectas»**, y con eso se cierra la E3 —la
  última tarea del plan de cuentas, dicha así tres veces— salvo compartir. Con Esfinge cerrada: entrar con
  la cuenta desde el panel, rellenar, el código de un solo uso, guardar desde la página, y ese cambio en la
  aplicación después. Los permisos de sitios, dados a mano.

- **`internal/llavero/llavero_windows.go`**: `UserConsentVerifier` por `IUserConsentVerifierInterop` —la
  llamada normal no vale en una aplicación de escritorio, hace falta el identificador de la ventana— y el
  secreto en el **Administrador de credenciales**. Toda la fontanería de WinRT a mano: activar la clase,
  esperar la operación asíncrona dando vueltas y leer el resultado.
- **Y aquí sí se comprueba algo**, al revés que con el cgo de macOS: el binario de Windows va **sin cgo**,
  así que el cruce de `make comprobar` lo compila para los dos objetivos de Windows de verdad. Eso ya pagó:
  `GOOS=windows go vet` marcó **diez usos de `unsafe.Pointer`** y habría tumbado la puerta de la
  publicación. Los punteros de COM viajan ahora como `unsafe.Pointer` y no como `uintptr`, que además es lo
  correcto.
- **Y una prueba que corre en esta máquina**: los desplazamientos de `CREDENTIALW`. Windows lee esos campos
  **por su sitio en memoria**, así que un relleno de más deja `CredentialBlob` donde no toca y la llamada
  guarda cualquier cosa, en un ordenador que aquí no hay. La estructura vive en un fichero **sin etiqueta de
  compilación** para que la prueba mire la de verdad y no una copia suya.
- **Se descartó `KeyCredentialManager`**, que es más fuerte —llave en el TPM, firmar exige Hello—, porque el
  esquema depende de que esa firma sea determinista. Suponer eso en código que nadie puede ejecutar es
  exactamente lo que este proyecto no hace.
- Y se dice lo que en Windows protege menos: allí una credencial genérica **la lee cualquier proceso que
  corra como tú, sin preguntar**, mientras que el llavero de macOS al menos pregunta. No cambia la promesa
  de la ADR 0044, pero el margen es más estrecho.
- Verificado: `make comprobar` en verde (salida 0), los seis cruces, `GOOS=windows go vet` limpio y
  **`compilar.yml` en verde en los tres sistemas**, o sea que Wails la enlaza en un Windows de verdad, que
  es más de lo que dice un cruce desde aquí. **Publicada en la 2.28.0** por decisión del cliente, sabiendo que no hay quien
  la pruebe: lo único comprobado es que compila y enlaza.

## 2026-09-25 (tarde) · La huella deja de ser un botón, y la bóveda la ofrece sola

- **Y lo que se dio por comprobado y no lo estaba**: «al activarlo el llavero no pregunta nada» era falso.
  macOS **sí** pide la contraseña del Mac para autorizar a Esfinge a usar el llavero, y con «Permitir
  siempre» no vuelve. Se dio por bueno con **una sola pasada**, que fue la primera activación: crear un
  elemento no pide permiso, **acceder a uno que ya está, sí**. Corregido en la ADR 0044 tachado y con la
  fecha.
- **Y ahí está, casi seguro, el fallo de ayer**: en la 2.27.3 ese diálogo salía **sin avisar y justo al
  entrar en la bóveda**. Cancelarlo es lo sensato ante una petición de contraseña que aparece sola —que es
  lo que un gestor de contraseñas enseña a hacer— y cancelarlo dejaba la activación fallando, con el `catch`
  vacío tapándolo. No está probado; encaja con todo, incluido que dejara de pasar al activar en otro
  momento.
- **Y la decisión 3, contestada: sí pregunta.** Tras actualizar, la primera vez que se abre con la huella
  macOS pide la contraseña del Mac; con «Permitir siempre» no vuelve hasta la siguiente actualización. Lo
  primero que contesté fue **que no**, porque pregunté mal —confundiendo el permiso de **activar** con el
  de **abrir tras actualizar**— y lo llegué a escribir en tres sitios antes de que él lo aclarara. Dos veces
  el mismo día dando por cerrado lo que no lo estaba.
- **2.27.6**: y eso es justo lo que la decisión 3 existía para decidir, así que **se dice en la pantalla**,
  y solo cuando es verdad: entre una actualización y el primer desbloqueo con huella que funcione. Las
  preferencias guardan **qué versión consiguió abrir ya**, que no es lo mismo que qué versión corre; con lo
  segundo el aviso se apagaría al arrancar y no habría servido de nada. Prueba de Go, mutada para verla en
  rojo.
- **Sesión cerrada aquí**, a petición del cliente. Queda **una pregunta suya sin contestar**: la C3 (Windows
  Hello, a ciegas) o antes Firefox y comprobar compartir entre sus dos Macs, que sí se verifican. Al volver
  se empieza por ahí.
- Verificado hoy: `make comprobar` y `make e2e` en verde en cada versión, y **siete publicaciones seguidas
  con los siete trabajos en verde** (2.27.0 a 2.27.6). Y lo que solo dice su Mac, dicho por él: arranca, la
  huella funciona, cancelar vuelve a la maestra, y el llavero pregunta **una vez por actualización**.
- **2.27.5**: se avisa antes de que salga, con el botón que hay que pulsar, en los tres sitios donde se
  activa y **solo en macOS** —en Windows la credencial de Hello no pide nada—.

- **2.27.4**: con la casilla marcada, al entrar **la tarjeta volvía a ofrecer lo que se acababa de pedir**.
  Por eliminación, la activación estaba fallando en su Mac —si hubiera funcionado, la tarjeta no puede
  salir—, y **no se sabe por qué**: aquí no se reproduce y leyendo el código tampoco sale. Se descartaron
  dos hipótesis mirándolas: la fusión **sí** conserva las ranuras locales, y `Fundir` va por la misma
  instancia, así que tampoco es `ErrCambiada`. La causa de que no se sepa es mía: puse un `catch` vacío
  porque «esa pantalla desaparece igual». Ahora **la casilla no activa, lo pide**, y activa la tarjeta de
  dentro, que es la única de las dos que sigue ahí para enseñar el error —con el `OSStatus` de macOS—. En
  `deuda.md` hasta que él diga qué pone. **Dice «Touch ID activado»: ya no pasa, y sigue sin saberse por qué
  pasaba.** Queda escrito así, porque un «ya no pasa» sin causa no es un arreglo. Lo que sí se descartó
  leyendo, y son las dos hipótesis que daban miedo: **la sincronización no se lleva la ranura local**
  —`fundirSobres` las conserva— y **no puede pisarla a medias**, porque `Fundir` toma el cerrojo de la bóveda
  para el merge y el guardado. Con cuenta, abrir la bóveda **arranca la sincronización en ese mismo
  instante**, que era la ventana; que no sea eso hay que darlo por bueno con el código delante, no por que
  haya dejado de verse.
- **2.27.3**: el cliente esperaba la sugerencia **también con la bóveda cerrada**. Tenía razón en el sitio
  y no cabía un botón: activarlo exige la bóveda abierta, que es lo que impide encenderlo sin saber la
  maestra. Sale como **casilla** —«Abrir con Touch ID a partir de ahora»—, que cumple la condición entera:
  se marca, se teclea la maestra y queda activado al abrir. Marcarla no cuenta como haber contestado, y si
  el sistema falla al activar no se dice nada ahí: la tarjeta de dentro lo vuelve a ofrecer, que es la
  señal y el sitio donde reintentarlo.
- **2.27.2**: de probar la 2.27.1 salió lo siguiente —«de primeras debería sugerirte activar el Touch ID si
  es un Mac»—. Ahora la bóveda lo ofrece en una tarjeta arriba: **solo donde hay biometría** —donde no la
  hay no se dice nada, que es ruido sobre algo que no se puede arreglar—, **una vez** y **diciendo que es
  un cerrojo**. La marca de «ya se ofreció» va en las preferencias, que son **locales como la ranura**:
  haberla descartado en el portátil no dice nada del ordenador de la oficina.

- **Publicada la 2.27.1**, los siete trabajos en verde. Y es además **el experimento que contesta la otra
  mitad de la decisión 3**: se actualiza desde la 2.27.0 con Touch ID ya activado, así que al abrir se ve
  si el llavero vuelve a preguntar. No hubo que montar nada; bastaba con publicar la siguiente.

- **La 2.27.0 probada en el Mac del cliente: todo correcto**, y **el llavero no pregunta nada al
  activarlo**. Queda la otra mitad de la decisión 3 —qué pasa al actualizar—, que solo contesta la versión
  siguiente.
- **Y de usarlo salió el rediseño**: «el uso del Touch ID debe ser más visual, no con un botón». Ahora **el
  diálogo del sistema sale al llegar a la pantalla**, la huella manda —72 px, con la maestra debajo
  separada por un «o»— y **late mientras espera**. El coste lo eligió él sabiéndolo: para teclear la
  maestra hay que cancelar el diálogo primero. Dibujo nuestro, que el glifo de Touch ID es de Apple.
- **Dos cosas que solo dijo mirar la captura**, y ninguna prueba: el dibujo salía con **72 de ancho y 0 de
  alto** —todos los botones miden 28 px y lo de dentro, siendo flexible, se encogía— y **`.huella` ya
  existía**, la huella de identidad de compartir, así que la clase nueva le ponía 72×72 a todas esas
  pantallas. Las dos en `CLAUDE.md`. La causa del alto cero la dijo **preguntarle a la página por la caja
  del elemento**, no razonar sobre el CSS.
- **Y se probó a poner un halo de oro pulsando**: en la captura salía como una placa gris, porque
  `box-shadow` con extensión dibuja un rectángulo y no un aro. Fuera; queda el latido de las crestas.
- La prueba e2e gana **el camino de cancelar**, que no ejercitaba nadie, y para eso el servidor de
  desarrollo estrena `/api/_llavero` —tras la etiqueta `dev`, **no** como método de `App`—. Y se cambió por
  qué se comprueba que la huella se pide sola: mirar si la bóveda se reabre al cerrarla no distingue «la
  abrió la huella» de «no llegó a cerrarse», así que se recarga la página.
- Tercera aparición de la prueba inestable de la clave de recuperación, con otra cara (`Failed to fetch`).
  Anotada en `deuda.md`: **a la próxima se arregla, no se anota**.

## 2026-09-25 · Se publica la C para poder probarla, antes de escribir más a ciegas

- **Publicada la 2.27.0** con la C1 y la C2, **los siete trabajos en verde**, tiendas incluidas; la C3
  espera. Lo eligió el cliente con el coste delante: la C2 es
  cgo que esta máquina no compila, sabemos que **compila pero no que arranque**, y escribir Windows Hello
  encima de un diseño sin verificar significa rehacer los dos si falla. Publicar primero convierte una
  suposición en un dato por el precio de una versión.
- **La lista de lo que hay que mirar en el Mac está en `estado.md`**, y empieza por «que arranque», que no
  es retórico: es exactamente lo que le pasó a la 2.9.1.
- **Y la puerta de la publicación cruzaba a Windows pero no a macOS.** Ahí es donde se habría colado la
  mitad que costó ayer —un fichero de cgo **no entra con `CGO_ENABLED=0`**—: el trabajo de la línea de
  comandos se habría caído con tres sistemas ya compilados. Ahora la puerta compila los seis, igual que
  `make comprobar`. Es la misma lección que ya dejó escrita el propio flujo: **copia a mano lo que hace
  `make` y se desincroniza**, que es como la extensión estuvo sin comprobarse hasta la 2.18.0.

## 2026-09-24 (noche) · La C2, y un Windows que llevaba roto desde por la tarde

- **Ficha de la fase, [ADR 0044](adr/0044-desbloquear-con-el-sistema.md)**, que faltaba: «desbloquear con
  el sistema es un cerrojo y no una llave», sin PIN, la ranura nunca es la única, y el secreto al llavero
  y no a un fichero. Con las tres alternativas descartadas escritas —firmar, el fichero, el PIN— para que
  reabrir cualquiera sea una frase y no volver a investigarlo.

- **`internal/llavero/llavero_darwin.go`**: Touch ID por cgo. Dos piezas, porque sin firmar no hay una:
  `LAContext` pide la huella y devuelve **un sí o un no**, y el secreto lo guarda el **llavero de inicio
  de sesión**. La alternativa —un fichero de 0600 junto a la bóveda— se descartó a conciencia: sería
  predecible y sobreviviría a las actualizaciones, pero **quien copie tu carpeta abriría la bóveda sin
  poner el dedo**, y eso no es un cerrojo peor, es quitar la puerta. Se paga con que macOS puede preguntar
  tras cada actualización, porque el binario cambia y no está firmado.
- **Y al ir a comprobarlo salió que los dos objetivos de Windows no compilaban desde la C1**: al partir el
  paquete por sistemas, al fichero de Linux se le puso `!darwin && !windows` contando con que los otros
  dos llegarían enseguida, y `delSistema` se quedó sin definir. No lo dijo nada, porque `go vet` mira solo
  esta máquina y **la línea de comandos se cruza en `make publicar`**: se habría caído en medio de una
  publicación. Con ello la segunda mitad, que no es la misma trampa: **un fichero de cgo no entra cuando
  `CGO_ENABLED=0`**, así que un `_darwin.go` de cgo no cubre darwin y necesita su pareja `darwin && !cgo`.
- **`make comprobar` compila ahora los seis objetivos** sin cgo, en segundos. Lo que eso no comprueba son
  justo los ficheros de cgo, y se dice: ésos siguen siendo cosa del trabajo de macOS, que solo dice que
  compilan.
- Verificado: `make comprobar` en verde (salida 0), los seis cruces, y **`compilar.yml` entero en verde en
  los tres sistemas** —o sea que el Objective-C compila y enlaza contra LocalAuthentication y Security, y
  que Windows vuelve a compilar—. Y queda lo que solo dice un Mac de verdad, que es lo de siempre con el
  cgo: **que arranque**, qué pregunta al actualizar y cómo se lee el diálogo del sistema.

## 2026-09-24 (tarde) · Todos los correos con formato, y la C decidida a medias

- **Los diez correos dejan de ser texto pelado** (decisión del cliente). Una maqueta compartida —banda de
  marca con el icono, titular, párrafos, recuadro de aviso con su filete, código grande y seleccionable, y
  botón solo donde hay algo que abrir—, con **el texto pelado sigue yendo y diciendo lo mismo**: hay quien
  lee el correo así, y es lo que leen las pruebas.
- **Y convertir un correo en HTML abrió un agujero que en texto no existía**: el nombre del equipo son
  ochenta caracteres libres que manda el cliente, y ahí dentro `<img src=x onerror=…>` es una etiqueta.
  Todo lo interpolado pasa por `escapar`, con una prueba que lo mete de verdad y mira que salga escrito.
- Dos reglas más, que no son de estilo y quedan en `CLAUDE.md`: **el código va en texto** —grande y
  seleccionable, nunca una imagen, o no se puede copiar ni leer con un lector de pantalla— y **ningún
  correo con código lleva un enlace que entre por ti**, que en un gestor de contraseñas es entrenar a su
  gente para el phishing. Las dos con prueba.
- **Mis propias pruebas encontraron dos cosas**: que el asunto de la invitación empieza por una dirección
  de correo y por tanto en minúscula —es la única excepción a «toda frase empieza en mayúscula», y se
  nombra, porque poner en mayúscula la dirección de otro sería escribirla mal—, y que la primera aserción
  del escapado estaba mal escrita: lo que importa no es que la palabra «onerror» no aparezca, sino que no
  pueda ser un atributo.
- **El icono pasa a ir en todos los correos**, así que lo que costaba en la invitación cuesta ahora en
  todos: dicho en la política y en `seguridad.md`, con la frase que faltaba —**nosotros no sabemos si un
  correo se ha abierto**, no hay marca de seguimiento nuestra—.
- **Y la C, decidida a medias**: el cliente dice que **de momento no se firma en macOS**. Con eso,
  desbloquear con el sistema sería el camino del cerrojo, y hay que escribirlo donde se active.
- Verificado: `make comprobar` entero, y **miradas las diez maquetas**, incluida una con un nombre de
  equipo que intenta inyectar.
- **Y una falsa alarma que conviene no volver a perseguir.** Se le mandó al cliente una muestra con las diez
  maquetas **por su propio Gmail**, y ahí el icono de la cabecera no salía. No era la maqueta: **Gmail borra
  las `<img>` al componer un envío por su API** —en el mensaje tal y como salió queda una celda vacía donde
  iba la imagen— y de paso reescribe los enlaces por `google.com/url` y convierte las direcciones en
  `mailto:`. Los correos de Esfinge no pasan por ahí: los manda Resend, y por ese camino el icono se vio el
  día anterior. Si alguna vez hay que mandar una muestra por Gmail, el icono va **adjunto en línea**, no
  enlazado.
- Y la forma buena de comprobar esto de ahora en adelante, dicha por el cliente: **los correos de verdad que
  se vayan mandando**. Cada alta, cada entrada desde un equipo nuevo y cada invitación es una prueba de
  cómo sale en un buzón.

## 2026-09-24 (noche) · La 2.26.0 publicada, y la C1

- **Publicada la 2.26.0** con la B entera y los correos maquetados: los siete trabajos en verde, tiendas
  incluidas. `VERSION_DEL_AVISO` sube a 3, así que el panel volverá a preguntar una vez a todo el mundo.
- **La C, decidida con el cliente** tras leer el estudio: **no se firma en macOS**, **se hace en los tres
  sistemas** y **no hay PIN** —«siempre será la contraseña maestra»—. Se le ofreció un desbloqueo rápido con
  PIN en memoria, que daba la misma protección real sin código nativo y se podía probar aquí entero, y lo
  descartó: lo único que sustituya a la maestra tiene que ser la huella.
- **C1 hecha**: la ranura `llavero-del-sistema` en la bóveda —envuelta con un secreto de 32 bytes y **con el
  perfil barato**, porque Argon2id interactivo sobre algo que no teclea nadie solo sirve para que abrir tarde
  un segundo—, `internal/llavero` con su implementación «no hay» y una de mentira, los cuatro métodos de la
  aplicación, el interruptor de Ajustes y el botón de la pantalla de desbloquear.
- **Lo que la pantalla dice, que es media entrega**: que esto **protege de quien se sienta delante de tu
  ordenador desbloqueado y no de un programa que corra en él**, y que la maestra sigue abriendo siempre.
  Donde no hay biometría no se enseña un botón apagado: se dice que este equipo no tiene.
- Y dos cosas que salieron al escribir la prueba de interfaz, las dos en `CLAUDE.md`: **una casilla cuyo
  estado viene de Go no se mueve con `check()`** —exige que cambie en el mismo clic y falla con un mensaje
  que no se parece a la causa— y **la trampa de las preferencias otra vez**, que con un interruptor se ve
  peor porque el siguiente clic parte del estado viejo.
- Y una pérdida de tiempo que conviene no repetir: una tanda de e2e dio **38 fallos** porque reutilizó un
  servidor de desarrollo que yo había levantado a mano, con otra maestra. `reuseExistingServer` es cómodo y
  miente si hay algo escuchando en ese puerto.

## 2026-09-24 (tarde) · Las dos comprobaciones que no podía hacer yo

- **La invitación, en un buzón de verdad.** Cuenta de usar y tirar en producción —`alvaro+…`, que Esfinge
  trata como otra cuenta porque no quita lo que va tras el `+`—, copia mandada a una dirección sin cuenta y
  el cliente mirando el correo en Gmail. **Salió un fallo que aquí no decía nada**: el botón era un `<a>` con
  `background:` abreviado y **Gmail no lo pintaba**. Ahora es una celda con `bgcolor`, que ningún cliente
  tira y que además arregla Outlook de escritorio, que compone con Word e ignora el relleno de un enlace.
  Comprobado después por él: **botón, icono y sin spam**.
- **Y el icono en la cabecera**, que pidió él para que el correo se vea de la casa. Se le puso el coste
  delante —pedir esa imagen le cuenta a quien la sirve que el correo se ha abierto, con hora e IP salvo en
  Gmail, que la pide por ti— y lo eligió igual. Queda en la política de privacidad, y **el nombre va escrito
  al lado** para que con las imágenes bloqueadas no quede un hueco.
- **El aviso del cambio de condiciones: no hacía falta.** Se miró en producción y hay **una sola cuenta**, la
  de la casa. El punto 13 promete treinta días de aviso y no hay a quién avisar.
- La lección, que va a `CLAUDE.md`: **el único sitio donde se puede ver un correo es un cliente de correo**.
  Aquí se puede medir el contraste y comprobar que el HTML dice lo que tiene que decir, y aun así el botón no
  se veía.
- **Y la C, estudiada** ([`desbloqueo-del-sistema.md`](desbloqueo-del-sistema.md)). El plan mandaba mirarla
  antes de escribir código por si exigía firmar, y lo que sale **cambia de qué va la fase**: sin firmar,
  «desbloquear con el sistema» es **un cerrojo y no una llave** en los dos sistemas. En macOS el camino
  fuerte exige una entitlement que solo lleva una compilación firmada; en Windows sin empaquetar, la
  credencial de Hello **está atada a la cuenta de usuario y no a la aplicación**, así que otro programa
  tuyo la puede usar —lo dice Microsoft, y recomienda contraseña **y** Hello, no en lugar de—. Quedan
  cuatro cosas que decidir antes de empezar.

## 2026-09-24 (mediodía) · La B4: decir lo que compartir cambia

- **La política, las condiciones, el aviso del panel, las dos fichas, la portada y el README**, con las dos
  cosas nuevas que compartir trae y que antes no existían: **el servidor sabe con quién compartes** y
  **manda correo a gente que no es cliente nuestro, con tu dirección dentro**.
- **`VERSION_DEL_AVISO` a 3**, así que el panel vuelve a preguntar. Se sube porque por el canal sale un dato
  nuevo —la dirección de quien recibe la copia—, aunque cueste que todo el mundo vea el aviso otra vez.
- **Y la trampa que estaba puesta desde hacía tiempo**: la copia en texto de la política, la que se pega en
  la ficha de Firefox, **se mantenía a mano**. Es lo mismo escrito en dos sitios, y el día que alguien
  cambiara la política sin volver a pegarla, la ficha diría otra cosa que la web sin que nadie se enterara.
  Ahora la genera `navegador/herramientas/politica-a-texto.mjs` y **`make comprobar` falla** si no está al
  día. Se comprobó que el generador saca el fichero de antes **byte a byte** salvo lo que hoy cambia.
- **Y al escribirlo, lo mismo en un tercer sitio**: `herramientas/capturas.mjs` daba por aceptada la versión
  **1** del aviso. Desde que subió a 2 —hace dos días— todas las capturas del panel salían del aviso de
  datos, y no se había visto porque eso no es una prueba y no para nada. Ahora lee el número del código.
- Las pruebas del panel llevaban el número escrito dentro (`version: 2`): pasan a usar la constante.
- Verificado: `make comprobar` entero, la web armada con su comprobación de enlaces, y **miradas** las
  capturas del aviso nuevo en el panel y de la política a 400 px y en ventana ancha, sin desbordar y sin
  errores en la consola.

## 2026-09-24 (mañana) · La B3: invitar a quien no tiene cuenta, sin mandar la contraseña por correo

- **Dos decisiones del cliente antes de escribir nada**, y son las que mandan sobre el resto: **el envío
  espera en tu bóveda** —no viaja con la invitación— y **el correo lleva quién invita, con un botón** y el
  enlace debajo por si el botón no pinta.
- **Y una consecuencia que se resolvió aquí para no romper la ADR 0043**: el servidor **contesta lo mismo**
  tenga cuenta o no esa dirección, así que quien manda no se entera de cuál de las dos cosas ha pasado. Eso
  obliga a que el camino de la invitación **no lance nada** —ni el tope, ni un fallo de Resend, ni su cupo—
  y a que el correo salga en `ctx.waitUntil`, porque esperar a Resend se mide desde fuera igual que un
  código de estado. Escrito como regla en `CLAUDE.md`.
- **Servidor**: tabla `invitaciones` (30 días, limpiada por el reloj de cada hora), la carta con formato
  —el único correo con HTML, y el porqué está escrito al lado—, y **cinco invitaciones por cuenta y día**,
  que caben en los cien correos de Resend.
- **Núcleo, en los dos lenguajes**: la sección `envios` del cuerpo cifrado, que es **una nota y no un
  secreto** —a quién, qué entrada y con qué llaves se intentó—, con su regla de fusión de conjunto por
  identificador. La prueba cruzada al azar la genera ahora, y se comprobó que se pone roja si una de las
  dos implementaciones la funde distinto.
- **Y el disparo es que la huella cambie**: mientras el servidor dé las llaves inventadas son siempre las
  mismas, así que un cambio solo puede querer decir que esa dirección ya publica las suyas.
- Verificado: pruebas del servidor —incluida la de que pasarse del tope no cambia la respuesta—, `make
  comprobar` entero, `make e2e`, y **de punta a punta en los dos clientes**: en Go con dos aplicaciones, y
  con **la extensión cargada de verdad** mandando a una dirección sin cuenta que luego se crea. Las dos
  mutadas para verlas en rojo.
- **Los colores del correo se miden** (`internal/tema`), como los de la extensión que no pinta nuestro CSS,
  y esa prueba lee el propio `correo.ts`.
- Queda **la B4**, los textos, con dos cosas nuevas que decir: **el servidor sabe con quién compartes** y
  **manda correo a gente que no es cliente nuestro con tu dirección dentro**. Y una que solo puede ver el
  cliente: **cómo se ve la invitación en un buzón de verdad**.

## 2026-09-23 (noche) · La B2 entera: compartir copias, en la ventana y en el panel

- **B2d hecha, y con ella la B2 completa** (ADR 0043). El panel de la extensión gana **el buzón** —sale solo
  cuando hay algo, cada envío con la huella de quien lo manda, «Guardar» o «Descartar»— y **«Mandar una
  copia»** desde la fila de una cuenta: un sobre en las acciones, y una pantalla de dos pulsaciones donde
  primero sale la huella de quien la va a recibir y solo después se manda.
- **Y de escribir la prueba salió el agujero que ninguna pieza enseñaba**: las llaves se publicaban al
  entrar en «Compartir», así que **quien nunca hubiera mandado nada no podía recibir**. El servidor le daba
  a quien le mandaba unas llaves inventadas —a propósito, para no decir quién tiene cuenta— y el sobre
  llegaba cifrado hacia nadie, con los dos lados haciendo lo suyo bien. Ahora las publica la ventana al
  arrancar la sincronización y la extensión en cada pasada. Escrito como regla en `CLAUDE.md`.
- Verificado con **la extensión cargada de verdad** (`navegador/pruebas-reales`, 8 pruebas) y **dos cuentas**
  contra el servidor local: lo que te mandan espera en el buzón, **no se rellena hasta pulsar «Guardar»**, y
  lo mandado desde el panel lo abre la otra cuenta con la contraseña dentro. Más `make comprobar` entero y
  `make e2e` (90 en verde).
- **Miradas las capturas** de la fila con el sobre y de la pantalla de compartir, en los dos temas: el sobre
  cabe al lado de «Rellenar» sin apretar el nombre, y la huella lleva su rótulo, que sin él era una cadena
  suelta en monoespaciada.
- Queda **la B3**, las invitaciones, que es la que cierra que hoy un envío a quien no tiene cuenta se pierda
  en silencio, y la **B4**, los textos. **Compartir no se publica hasta entonces.**
- **Sesión cerrada aquí a petición del cliente**, para seguir mañana con `--resume`. Trabajo limpio: todo
  comprometido y empujado (`36f1d43`), sin nada a medias en el disco. **La B2 no se ha publicado**: va en
  `main` sin etiqueta, y lo sensato es publicarla con la B3 y la B4, cuando compartir esté entero.

## 2026-09-23 (tarde) · Las tiendas publican, y el buzón de pruebas queda cerrado

- **Las dos tiendas sirven la 2.25.7**: AMO en estado `public`, revisada a las 11:31 UTC —dos minutos
  después de la publicación—, y el manifiesto de Chrome entrega el `.crx` de la 2.25.7. Se comprueba sin
  abrir un navegador, con la API de AMO y el `update2/crx` de Google; las dos órdenes están en `estado.md`.
- **Cerrado el buzón del Worker de pruebas**, que era la primera de las tres tareas que quedaban. El cliente
  creó la aplicación en Zero Trust y aquí se decidió **lo importante: va sobre la ruta, no sobre el
  Worker**. Access ofrece atar la política al Worker entero —cubre `workers.dev`, rutas y vistas previas de
  una vez—, y eso habría cerrado también `/v1/…`: una Esfinge apuntada al servidor de pruebas recibiría la
  pantalla de identificación en vez de JSON.
- **Comprobado desde fuera, y no solo el camino recto**: el buzón contesta 302 a
  `webcafeina.cloudflareaccess.com` con barra final, con barra doble y en mayúsculas, y lo que no encaja con
  la ruta lo rechaza el propio Worker con 404. `/v1/salud` y `/v1/prelogin` siguen en 200.
- **Y abre**, que es lo que no se puede comprobar desde aquí: el cliente entró con el código que le llegó al
  correo y vio el buzón vacío. Se hizo en el momento y no el día que hiciera falta, que era el riesgo.

## 2026-09-23 (noche) · El registro abierto, y la B1: la identidad para compartir

- **Registro abierto** (entrega A4), cumplida la condición de la ADR 0035: los textos revisados y
  publicados. Producción contesta `{"registro":"abierto"}`. Con ello, **el tope baja a treinta altas al
  día** —cada una gasta dos correos y Resend da cien— con una prueba que vigila que quepa, y las frases de
  «por invitación» salen de los **cinco** sitios donde estaban.
- **Y la deuda de la pimienta pasa a estar vencida**: su condición era «antes de abrir el registro».
- **Passkeys, estudiadas y escritas** (`docs/passkeys.md`), que el cliente pidió como «lo de Dashlane».
  Lo importante de esa investigación: **en Chrome no hay API de extensión para esto**; la que lo parece
  suspende todo el WebAuthn del navegador. El camino es el de los demás gestores, reemplazar
  `navigator.credentials` en el mundo principal, y eso convierte la idea en una fase, no en una tarea.
- **B1 hecha** (ADR 0043): la identidad para compartir. Semilla de 32 bytes en el cuerpo cifrado, X25519 y
  Ed25519 derivadas con HKDF, huella comparable con el alfabeto de la clave de recuperación, y su regla de
  fusión —gana la más antigua, y en los dos lados la misma—. **En Go y en TypeScript**, con pruebas
  cruzadas que caen si una letra de una etiqueta cambia.
- **Y una cosa que la tabla de entregas decía y no era verdad**: la A2 se apuntaba «identidad creada». No
  existía nada; solo un hueco en el protocolo que acepta unas `llaves` al registrarse **y no las lee
  nadie**. Corregido en `docs/cuentas.md`.
- **Tres decisiones del cliente para la B**: compartir irá **en la ventana y en la extensión**, lo recibido
  llega a **un buzón que se acepta**, y **se podrá invitar por correo** a quien no tenga cuenta. Las tres
  son la opción grande; la entrega queda partida en B1 a B4.
- **Sin dependencia nueva en el navegador**: X25519 y Ed25519 están en WebCrypto, comprobado ejecutándolo
  en el Chromium de las pruebas y no leyendo una tabla de compatibilidad.
- Verificado: `make comprobar` entero —con las cruzadas— y `make e2e`.

## 2026-09-23 (noche) · Lo que el informe dejaba abierto

- **Todo lo que quedaba propuesto, hecho**, con su prueba y con la prueba comprobada al revés —quitando el
  arreglo, se pone roja—:
  - **Papelera contra edición** (hallazgo 10): si un lado solo manda la entrada a la papelera y el otro le
    cambia el contenido, la entrada **se queda viva**. En Go y en TypeScript, con las pruebas cruzadas
    vigilando que las dos fusiones digan lo mismo.
  - **Y con ello, `cambiada` se toca al borrar y al restaurar.** Sin base, «vive si se cambió después de
    borrarse» es la única regla que queda: restaurar no tocaba la fecha, así que lo rescatado en un equipo
    **se volvía a ir** con la purga de otro, en silencio.
  - **El código de alta** (hallazgo 11): una sola sentencia atómica —`UPDATE … WHERE intentos < 5
    RETURNING codigo`— y la ruta pasa por el freno por IP. Veinte intentos a la vez gastan cinco.
  - **El sello cubre ahora el sobre entero**, no solo su contenedor: `creado` decide qué ranura gana al
    fundir sin base. Campo nuevo `sobres` en el sello, **compatible hacia atrás** —una bóveda de antes no lo
    trae y se abre igual— y que nadie puede quitar, porque el sello va cifrado con la clave de bóveda.
  - **`Fundir` ya no cambia la memoria sin saber si el guardado sale bien.**
  - **El tope de Argon2id baja a 256 MiB** en los cuatro sitios que lo declaran. Un giga no tumba un
    ordenador; sí al trabajador de fondo del navegador, que desde la E2 abre sobres que **elige otro**.
- **Verificado**: `make comprobar` entero en verde —con `ESFINGE_CRUZADA=1`, el servidor de verdad en local
  y la extensión cargada— y `make e2e`. Cada arreglo, además, mutado a mano para ver su prueba en rojo.
- **Lo que no se arregla y queda dicho**: la cadena de versiones que el servidor puede congelar o bifurcar,
  los plazos que dependen del reloj de cada equipo, el Worker de pruebas público con su buzón abierto —lo
  tiene que cerrar el cliente con Cloudflare Access— y el nombre del equipo dentro del correo. A
  `seguridad.md` y a `deuda.md`.
- **Servidor desplegado**, `pruebas` y `produccion`, los dos en verde: es donde viven los arreglos de la
  revisión que son del servidor. Producción sigue en `lista` —por invitación— y su ruta de buzón da 404.
- **2.25.7 publicada**, decidida por el cliente, y **los siete trabajos en verde**, tiendas incluidas: ésta
  no repite etiqueta, así que Firefox no dio el aviso de «versión ya subida» de la 2.25.6. Diecinueve
  ficheros con su `SHA256SUMS` y la tabla de descargas del README puesta al día por el bot.
- **Y de sobremesa, una conversación que conviene no perder**: qué es Cloudflare Access —un portero de
  identidad en el borde, antes de que el Worker corra— y **dónde encaja en lo que ya hay**. Para el Worker
  de pruebas, lo suyo es una aplicación por **ruta** sobre `/_pruebas/buzon`, no sobre el Worker entero:
  protegiéndolo entero, cualquier Esfinge apuntada al servidor de pruebas recibiría la pantalla de
  identificación en vez de JSON. Y si algún día hiciera falta leer ese buzón desde un programa, Access tiene
  testigos de servicio (`CF-Access-Client-Id`/`Secret`); hoy no hace falta, porque las pruebas de aquí
  hablan con el `wrangler` local y no con el desplegado.
- **Un tropiezo que conviene no repetir**: para deshacer una mutación de prueba se usó
  `git checkout <fichero>`, y eso se llevó por delante **el trabajo sin comprometer que había en ese
  fichero** —el arreglo del hallazgo 10—. Se rehízo entero y las pruebas lo confirman. Para deshacer una
  mutación, copia del fichero antes y copia de vuelta después; nunca `git checkout`.

## 2026-09-23 (tarde) · La revisión de seguridad, hecha aquí

- **Revisión de seguridad del código entero**, pedida por el cliente. Se le dijo lo que una revisión así no
  puede dar —independencia: reviso mi propio trabajo— y qué pesa entonces: lo comprobado con una prueba,
  no lo leído con cuidado.
- Cuatro pasadas del modelo Fable (servidor, extensión, criptografía, fusión), **cada hallazgo verificado a
  mano**. Informe en `docs/revision-2026-09.md`.
- **Arreglado ya (2.25.5)**: el relleno de un campo escondido por su contenedor —rompía la promesa de
  `seguridad.md` y bastaba un XSS en el dominio para llevarse la contraseña sin un clic—; la enumeración de
  correos por el freno del servidor; el testigo de confianza que sobrevivía al cambio de contraseña; quién
  puede pedir lo de la cuenta en la extensión —por `sender`, no por el nombre del puerto— y el servidor que
  ya no viaja en el mensaje; la tarjeta de guardar, que ignora un clic en el primer cuarto de segundo; la
  maestra a medias que no se barría; y «el mismo sitio» sin lista de sufijos.
- **Decisión del cliente**: cambiar la contraseña se lleva los testigos de confianza de los demás equipos,
  aunque eso obligue a pasar una vez por el código. ADR 0037 matizada; `seguridad.md` corregido también en
  lo que rotar la clave de recuperación **no** hace.
- **Y los tres pendientes, hechos el mismo día (2.25.6)**: la extensión aparta su bóveda en vez de pisarla
  —con su aviso en el panel—; «muchos borrados» cuenta solo lo que desaparece del fichero, no lo que va a la
  papelera, y tiene salida —«Juntarlo igual», en la ventana y en el panel, válida para una sola pasada—; y
  en el servidor, cupo de códigos por propósito, tope diario, y pedir otro código de recuperación ya no mata
  el anterior. Con sus pruebas, incluida la que caza la vuelta atrás de cada una.
- **Queda para más adelante** lo apuntado en el informe: recifrar al rotar la clave de recuperación (o
  dejarlo dicho, que es lo que se ha hecho), el borrado suave que gana a una edición, los intentos del
  código de alta, y el sello que no cubre el `creado` de cada sobre.

## 2026-09-23 · 2.25.4: el interruptor del canal, con su nota

- **Las dos tiendas han aprobado la 2.25.3**: AMO la sirve y el canal de actualizaciones de Chrome también.
  Queda que el cliente pruebe con la de la tienda en Chrome y en Firefox (resto de la E3).
- El pendiente que quedaba de la E: con cuenta, el canal con el navegador sobra. Se le preguntó y
  eligió **dejarlo como está y avisar**; las otras dos —apagarlo al entrar en una cuenta, o quitarlo de
  Ajustes— dejaban de rellenar sin avisar o hacían aparecer y desaparecer un ajuste. ADR 0040 matizada.
- **La puerta de publicación cazó un fallo de verdad**, no de la prueba: al encontrarse el turno cogido, el
  vigilante de la sincronización hacía `continue` y **se saltaba rearmar su reloj**, así que se quedaba
  dormido —sin pasadas cada minuto— y la ventana, en «Sincronizando…». Pasa al abrir la bóveda mientras
  corre la pasada del vigilante anterior, que es lo que hace entrar con la contraseña nueva; aquí no salía
  porque la pasada anterior terminaba antes. Ahora reintenta en un segundo, y hay una prueba que lo caza.
- **Y volvió a fallar igual**, así que el vigilante dormido no era la causa (o no la única). Con la traza ya
  a mano se ve que la bóveda abre bien y que Go no manda el estado final; aquí no se reproduce ni con la
  máquina cargada. La prueba espera ahora más de lo que tarda la red en rendirse y **mira lo que contesta
  Go**, para que el próximo fallo diga si es lentitud, una petición colgada o una pasada cancelada. A la
  deuda hasta entonces.
- Y lo que el fallo destapó: **en la máquina de GitHub un fallo no dejaba nada que mirar** —el informe no se
  generaba y el artefacto venía vacío—. Ahora deja informe, traza y captura. A la deuda, saldada.
- **La 2.25.4 salió a la tercera**, en verde y con las tiendas: la misma prueba pasó sin tocar nada más, así
  que el fallo de la puerta es intermitente y solo de esa máquina. Queda en la deuda, ya con el estado de Go
  a la vista para cuando vuelva.
- La nota sale solo con cuenta, y las pruebas de interfaz lo vigilan por los dos lados: en local no aparece
  y con cuenta sí, con el interruptor apagado. Capturas miradas en los dos temas.

## 2026-09-22 (noche, cierre) · A la espera de las tiendas

- La 2.25.3, comprobada: «funciona perfecto». **Sesión cerrada aquí** a petición del cliente, a la
  espera de que Chrome y Mozilla aprueben la extensión.
- **Al volver**: si ya están aprobadas, quitar la copia cargada a mano en Chrome y probar Firefox (lo que
  queda de la E3) y decidir con él el interruptor del canal en Ajustes con cuenta (propuesta en
  `estado.md`).

## 2026-09-22 (noche) · 2.25.3: las flechas que giran

- El cliente pidió que sincronizar a mano se vea: **flechas en círculo que giran** mientras dura, en
  lugar de la palabra, en la aplicación y en la extensión. Giran desde el clic hasta que llega el
  resultado de esa pasada, al menos medio segundo; con «reducir movimiento», se atenúan. Las pruebas de
  las dos comprueban que giran y que paran.
- Preguntó si la extensión pide siempre el código: **no**, solo la primera vez en cada navegador —ahora
  lo pedía por reinstalarla a mano—; después, la contraseña maestra al abrirla.

## 2026-09-22 (noche) · 2.25.2: sincronizar a mano

- El cliente probó la 2.25.1 en Chrome, cargada a mano: **todo perfecto**. Pidió poder sincronizar a
  mano, en la aplicación y en la extensión, sin quitar la pasada de cada minuto.
- La aplicación: «Sincronizar ahora» en la línea de la bóveda, y `Vigilante.Ya`, que no espera los tres
  segundos de después de guardar (prueba en Go). La extensión: «Sincronizar» en el panel, y abrir el panel
  pide una pasada. Salió una carrera —el botón volvía antes de que acabara la pasada en marcha— y la cazó
  la prueba con la extensión cargada; ahora espera.

## 2026-09-22 (noche) · 2.25.1: el código del correo sin volver a empezar

- Primera prueba del cliente con la 2.25.0 cargada a mano en Chrome: el aviso nuevo, bien; sin estar aún
  en la cuenta, la copia cargada a mano no puede hablar con la aplicación («forbidden»), que es lo
  esperado. Pero **al ir al correo a por el código, el panel se cerraba y había que empezar otra vez**.
- La entrada a medias pasa a `storage.session` (diez minutos), el panel la retoma al abrirse y «Volver»
  la cancela. La prueba con la extensión cargada cierra el panel en ese punto; rompiéndolo, lo caza.

## 2026-09-22 (noche) · La E2 y la 2.25.0: la extensión con cuenta, sin la aplicación

- **Dominios** con `tldts`, cruzados con Go en 30 casos (lo no ASCII se rechaza antes de que el navegador
  lo pase a punycode). **Los verbos** contra la bóveda del navegador, con las reglas de la aplicación.
  **Cliente** del servidor y **sincronización**, portados. **Una cola en la bóveda**: sin ella dos
  guardados compartían serie y una fusión pisaba lo guardado en medio.
- **`concuenta.ts`** en el trabajador de fondo: la bóveda cifrada en `storage.local`, la clave en
  `storage.session`; entrar con código, desbloquear —probando la cuenta si la contraseña cambió—, bloqueo
  a los quince minutos, salir, sincronizar tras guardar y cada minuto, y un 401 que cierra. **El panel**:
  entrar, código y desbloquear en un formulario; «Bloquear», «Salir», «Volver a entrar». Copia el panel,
  y dice que el portapapeles no se vacía solo.
- **La extensión cargada de verdad** (`navegador/pruebas-reales`), en `make comprobar` y en la puerta:
  seis escenarios contra el servidor local, sin la aplicación; tres roturas a propósito cazadas; capturas
  del panel miradas. Salió que el guion de las páginas no iba a la carpeta de pruebas y Chromium rechaza
  sin decir nada una extensión incompleta.
- **Hacia fuera**: `VERSION_DEL_AVISO` 2, el aviso del panel, la política de la web y su copia para
  Mozilla (que se había quedado en el 14-09), la portada, las fichas de las tiendas y `docs/seguridad.md`.
- **Siguiente: la E3 en su Mac** y las revisiones de las dos tiendas.

## 2026-09-22 (tarde) · La E1: el núcleo de la bóveda en la extensión

- La 2.24.5, comprobada por el cliente: «funciona todo perfecto». Orden decidido con él: **la E primero**,
  antes que lo demás. ADR 0040, con la E en tres entregas.
- **E1** en `navegador/src/nucleo/`: ESF1 (con `hash-wasm` y `@noble/ciphers`, a versión exacta), la
  bóveda, la forma canónica —escrita a mano porque Go escapa U+2028 y JavaScript no, comprobado con Go
  1.27—, la fusión línea a línea de la de Go, los códigos —con el desbordamiento de Go a diez cifras
  incluido— y las claves de la cuenta.
- Probado contra los vectores fijos de Go y **cruzado con Go** (`internal/cruzada` lanza Node con el
  núcleo empaquetado por Vite): 4.000 fusiones al azar iguales, tres roturas a propósito cazadas. En
  `make comprobar` y en la puerta, tras instalar la extensión (`ESFINGE_CRUZADA=1`).
- Dos tropiezos: `readFileSync(0)` da `EAGAIN` con una tubería grande (se lee como flujo), y un
  `internal/*/…` dentro de un comentario lo cerraba.
- **No se publica**: nada de lo instalado cambia. **Siguiente: la E2.**

## 2026-09-22 · 2.24.5: olvidar un equipo le cierra la bóveda

- El cliente probó la 2.24.4: **candado y recuperar, perfectos**; borrar la cuenta no lo va a probar.
  Olvidar un Mac desde el otro pedía volver a entrar pero **dejaba la bóveda abierta**, y preguntó si no
  debería cerrarse. Sí: olvidar es sobre todo para un equipo perdido.
- **2.24.5**: con un 401 del servidor la bóveda se cierra, se olvida la sesión guardada —si no, se cerraría
  a cada minuto al reabrir— y «Abrir la bóveda» dice por qué. Antes se comprueba con la sesión de ahora,
  para que un 401 tardío tras volver a entrar no cierre nada. ADR 0037 matizada; `docs/seguridad.md` dice
  lo que olvidar no hace (borrar, o cerrar un equipo apagado).
- Go contra el servidor (incluida una rotura a propósito, cazada), `make comprobar`, `make e2e` y la prueba
  de dos ventanas siete veces: seis en verde y una con el servidor local cortando la primera conexión, a
  la deuda como baja. Captura mirada.

## 2026-09-21 (mediodía, cierre) · 2.24.4: el candado de la bóveda en la barra lateral

- El cliente comprobó la 2.24.3: **66 repetidas** quitadas, el otro Mac al día solo, ninguna pareja
  suelta; exportar bien, y con la bóveda cerrada avisa.
- Pidió ver en la barra lateral si la bóveda está abierta o cerrada, «visual y elegante»: un candado
  pequeño y apagado a la derecha de «Bóveda». Primero se usaron los de Cifrar y Descifrar y **en la
  captura no se distinguían** a ese tamaño; se dibujaron dos propios, con el arco del abierto levantado
  del todo, mirados a 4× en los dos temas. El estado va en el `title` y no en el nombre, que sigue siendo
  «Bóveda». Go avisa con `boveda-estado` en cada apertura y cierre.
- `make comprobar` y `make e2e` en verde, con una prueba que cierra la bóveda desde fuera.
- **La primera publicación la paró la puerta**: la prueba de dos ventanas cerraba la bóveda por el
  puente justo al montarse la lista, y su primera búsqueda llegaba a una bóveda cerrada. La pantalla de la
  bóveda atiende ahora el aviso de cierre venga de donde venga, y la prueba cierra con el botón. Tres
  pasadas seguidas en verde; etiqueta movida y vuelta a publicar. **Publicada en verde.**
- **Sesión cerrada aquí** a petición del cliente, que prueba esta tarde la lista de `estado.md` (candado,
  olvidar un equipo, recuperar, y borrar solo con cuenta de prueba). **Al volver: recoger lo que diga** y
  decidir el orden de E, A4, B y C.

## 2026-09-21 (tarde) · 2.24.3: las repetidas que no eran «iguales en todo»

- Con la 2.24.2 el cliente no veía el aviso de repetidas y dice que las parejas son iguales en sus datos.
  Se descartó que el camino de la contraseña cambiada duplique (prueba nueva que lo recorre como él). Causa:
  diferencias que la ventana no enseña. Ahora la misma cuenta es clase, título, usuario y secreto, y lo
  demás se junta; separan solo notas o semillas de código distintas. `Traer`, con la misma regla.
- Al escribirlo salió que contar escribía en la bóveda (copia plana de Go): `copiaHonda`, y una prueba
  que lo caza rompiéndolo.
- `make comprobar` y `make e2e` en verde; la prueba de la ventana usa ahora copias con carpetas distintas.

## 2026-09-21 (tarde) · 2.24.2: el código al abrir, las repetidas y «Exportar»

- El cliente cambió la contraseña en un Mac: en el otro la nueva no abría (testigo sellado de la 2.24.0) y
  entró con la vieja y luego en la cuenta. **Ahora sin testigo se pide el código en «Abrir la bóveda»**.
- Vio **las credenciales duplicadas en los dos Macs**. Causa: «Juntar» comparaba solo identificadores y
  cada Mac tenía su propia importación de Dashlane. Arreglado en `Traer` y con «Quitar las repetidas»
  en la bóveda (a la papelera, deterministas entre equipos). ADR 0039 matizada, trampa en `CLAUDE.md`.
- «Exportar» no lo encontraba: visible siempre con cuenta y con ese nombre.
- De paso, el recorrido de capturas se quedaba en la bienvenida (preguntaba si se veía antes de pintar).
- Go contra el servidor, `make comprobar`, `make e2e` —con la pantalla del código y las repetidas en la
  ventana— en verde; dos roturas a propósito cazadas; capturas miradas.

## 2026-09-21 (tarde) · 2.24.1: el otro equipo se abre con la contraseña nueva

- La **2.24.0 salió en verde** entera, tiendas incluidas.
- El cliente preguntó por qué, cambiada la contraseña en un Mac, había que decírselo al otro. Se le
  preguntó si cambiarla debía seguir cerrando las sesiones de los demás equipos y eligió «pedir la nueva
  una vez». **Ahora basta escribirla en «Abrir la bóveda»**: si no abre el fichero de aquí y hay cuenta,
  se prueba con el servidor, se baja y se funde (ADR 0037, matizada).
- Para no pedir código, **el testigo de confianza va en claro** en `cuenta.json`; el coste está en la ADR
  y en `docs/seguridad.md`. Los sellados de antes se pasan a claro al abrir la bóveda.
- Prueba nueva contra el servidor (`TestElOtroEquipoAbreConLaContrasenaNueva`), con la rotura a propósito
  cazada. `make comprobar` y `make e2e` en verde.
- **Siguiente**: que el cliente pruebe la A3 y esto en sus Macs; después, decidir el orden de lo que queda.

## 2026-09-21 (tarde) · La A3 y la 2.24.0: gestionar la cuenta

- **Cambiar la contraseña con cuenta**, en el servidor y aquí a la vez; el otro equipo, con la de antes,
  entra con la nueva y **se funde** en vez de apartarse, sin perder lo que tenía sin subir.
- **Recuperar la cuenta sin ningún equipo**: código, clave de recuperación y contraseña nueva, desde el
  asistente de entrar y desde la bóveda cerrada.
- **Equipos** con «Olvidar», **exportar** y **borrar la cuenta**, en Ajustes. La política de privacidad ya
  no remite al correo para eso.
- Probado contra el servidor de verdad y en la ventana, con dos roturas a propósito cazadas y capturas
  miradas (de ahí salió reordenar la lista de equipos).
- **Siguiente**: que el cliente pruebe la A3 y decidir con él el orden de lo que queda.

## 2026-09-21 · La cuenta en los dos Macs: 2.23.1 y 2.23.2

- **El cliente probó la 2.23.0 en sus dos Macs** de la oficina, y cada cosa que salió se publicó al
  momento, como pidió («prefiero ir viendo todo en real»):
  - **2.23.1**: crear la cuenta pedía abrir la bóveda antes, aunque la contraseña ya estaba escrita —ahora
    se abre con ella—, y si la contraseña no llegaba a «Buena» no había salida —ahora pide una nueva en el
    mismo paso y la pone en la bóveda cuando el servidor acepta el alta—.
  - **2.23.2**: los cambios del otro Mac solo se veían al cerrar y reabrir la bóveda. Se mira al volver a
    la ventana y cada minuto. **Comprobado**: borrar en un Mac lo quita casi al instante en el otro.
- La primera publicación de la 2.23.2 **la paró la puerta**: la prueba de dos ventanas comprobaba el otro
  equipo antes de que el primero hubiera subido, y en la máquina de GitHub se notaba. Arreglada la prueba
  y vuelta a publicar. Y **Chrome no aceptó la extensión** porque aún revisaba la de la 2.23.1: desde
  ahora eso es un aviso, no un fallo. El código de la extensión no ha cambiado desde la 2.22.2.
- **Siguiente: la A3.**

## 2026-09-18 (noche) · La A2 y la 2.23.0: las cuentas, por invitación

- **La A2, hecha** (ADR 0039): la bienvenida al estrenar Esfinge sin nada, el asistente para crear la
  cuenta y entrar —juntando o apartando la bóveda que hubiera, que nunca se borra—, la sincronización a la
  vista en la bóveda y en Ajustes, y **dejar la cuenta en este equipo**, adelantado de la A3 porque la
  bienvenida promete poder cambiar de idea.
- Primero se arregló la prueba que fallaba una de cada doce desde antes de las cuentas: la bóveda buscaba
  120 ms después de cerrarse. **24 de 24.**
- La prueba de dos equipos cazó que **al cerrar no se subía lo pendiente**; ahora se sube con tres segundos
  de tope. Y al contestar al cliente si era estable salió otro: **con cuenta, cambiar la maestra en Ajustes
  la cambiaba solo en la bóveda** y un equipo nuevo no podría entrar. Bloqueado hasta la A3.
- La política de privacidad, la portada, el README y `docs/seguridad.md` cuentan ya la cuenta. **La política
  no la ha revisado un abogado**: obligatorio antes de abrir el registro.
- Chrome aprobó la 2.22.2 y **se publicó la 2.23.0**: todo en verde, la puerta nueva levantando el servidor
  de cuentas en la máquina de GitHub, y la extensión subida sola a las dos tiendas (Firefox esperando
  aprobación, Chrome en revisión).
- **Queda**: que el cliente la pruebe en sus dos Macs, y la A3. No se invita a nadie más hasta entonces.

## 2026-09-18 (tarde) · Las cuentas: decididas, el servidor desplegado y la A1

- **Decidido con el cliente, en modo plan y por preguntas**, el nivel de cuenta: servidor propio en
  Cloudflare UE que no puede leer nada, código por correo con Resend, bienvenida «En este ordenador / Con
  cuenta» reversible, sin equipos, compartir copias sin permisos, maestra «fuerte» con cuenta, **la
  extensión como cliente completo y siempre por la cuenta**, y registro por invitación mientras no se
  decida abrirlo. ADR 0035 y plan en `docs/cuentas.md`. Preguntó por un usuario de Colombia: la UE decide dónde
  se guarda, no desde dónde se entra; lo de la ley colombiana queda por mirar en la fuente.
- **A0, el servidor** (ADR 0036): `servidor/`, un Durable Object por cuenta **con la bóveda dentro y no
  en R2**, D1 como índice, 39 pruebas en `workerd`. **Desplegado guiando al cliente**: bases D1 creadas por
  él con jurisdicción UE —leída en la API; producción contesta desde Milán—, token y secretos puestos por
  él, nunca por el chat; entorno `produccion` sin aprobación, que no la quiere cada vez. Producción en
  `esfinge-cuentas.webcafeina.com` por invitación (`@webcafeina.com`). **El código llega a la bandeja de
  entrada con SPF, DKIM y DMARC en `PASS`.** Cloudflare debilita el ETag al comprimir (`W/"1"`).
- **A1, la bóveda que sincroniza** (ADR 0037 y 0038, formato en `docs/formato-boveda.md`): revisiones,
  lápidas de seis meses, la versión sellada, abrir sin escribir, la subida sin ranuras locales, la fusión a
  tres bandas, `internal/cuenta` e `internal/sincro`. La prueba de tres equipos al azar (16 semillas) cazó
  dos fallos al escribirla —el orden que hacía a los equipos pasarse la bóveda sin fin y un borrado que
  volvía a matar lo conservado— y **la tubería entera corre contra el servidor de verdad** levantado en
  local (`herramientas/con-servidor.sh`), en `make comprobar` y en `publicar.yml`.
- Salió del diseño: la prueba de posesión **no puede llevar el identificador de la cuenta** —al darse de
  alta todavía no se sabe—, y **la serie del fichero tiene que salir del mismo cerrojo** que la subida.
- Sin publicar ninguna versión: la A1 no cambia nada que se vea. **Siguiente: la A2**, la bienvenida y la
  cuenta en la ventana.

## 2026-09-18 · La extensión, publicada en las dos tiendas

- **Mozilla y Google aprobaron la extensión** y las dos fichas son públicas con la 2.22.1, comprobado por la
  API de AMO y la página de la Chrome Web Store. La web cambia «Muy pronto» por «Añadir a Chrome» y «Añadir
  a Firefox», soporte enlaza las tiendas en el paso de instalar y el README también.
- **Decidido con el cliente**: la extensión **sigue subiendo en cada publicación**, aunque no cambie; **sus zip
  para cargarla a mano dejan de colgarse** de la publicación de GitHub —se quedan el de la tienda de Chrome y
  el de código fuente—; y la cuenta de servicio de Chrome, hoy.
- **Cuenta de servicio de Chrome montada por el cliente**: proyecto en Google Cloud con la Chrome Web Store
  API, cuenta de servicio sin roles con su clave JSON, añadida en la cuenta de la consola de la tienda. En
  GitHub: `CWS_CUENTA_DE_SERVICIO` y `CWS_EDITOR` los guardó él, y `CWS_EXTENSION` —el identificador, que es
  público— se guardó con `gh`.
- **Publicada la 2.22.2**: Esfinge deja entrar a la extensión de la tienda de Chrome y la publicación ya no
  lleva los zip para cargarla a mano. **El trabajo `tiendas` subió la extensión a las dos tiendas solo**, y a
  Chrome por la API v2 con la cuenta de servicio a la primera —`SUCCEEDED` y `PENDING_REVIEW`—. **La
  entrega 5 queda cerrada.**
- **Mozilla aprobó la 2.22.2 prácticamente al instante**, como avisaba su documentación para las
  actualizaciones: revisión automática. Chrome, todavía en revisión.

## 2026-09-15 · La extensión, enviada a Firefox (2.22.1)

- **El cliente dio de alta la cuenta de Mozilla** y guardó `AMO_API_KEY` y `AMO_API_SECRET` en GitHub. Costó
  varios intentos: la casilla *Name* del secreto no es para la clave de Mozilla sino para la etiqueta, y el
  error de GitHub no lo dice. No se pasaron las claves por la conversación.
- **Publicada la 2.22.1** para que corriera el trabajo `tiendas`: la 2.22.0 no traía los zip de las tiendas,
  que se añadieron a la publicación después. **El código fuente dio el mismo paquete byte a byte, y Mozilla
  validó la extensión, recibió el código fuente y la dejó esperando revisión.** Chrome se saltó avisando.
- **En el panel de AMO, el cliente subió las capturas y pegó la política de privacidad** —en texto, que es lo
  que pide Mozilla y no una dirección (`docs/tiendas/privacidad-amo.txt`)—.
- **La ficha de AMO salió en español**, comprobado por el cliente: `es-ES` vale.
- **Chrome: subido el zip de tienda a la consola**, y de la clave pública que enseñó salió el identificador
  `jfkkegampjamnnlopobepjoanebemegp` —comprobado el cálculo con la clave de desarrollo, que da `jkka…`—.
  Añadido a `extensionesDeChrome` con una prueba que exige los dos.
- **Ficha de Chrome rellenada con `ficha.md` y enviada a revisión.** Google avisó de «Permisos de host
  amplios» y de que la revisión irá a fondo, proponiendo `activeTab` o una lista de sitios: se envió
  igual, porque con cualquiera de las dos dejaría de rellenar sola y de ofrecer guardar, que es lo que se
  decidió con el cliente. Es lo que hacen todos los gestores de contraseñas.
- **La 2.22.2 —con el identificador de la tienda de Chrome— se publica cuando terminen las dos revisiones**,
  decidido por el cliente: publicarla ya mandaría a Firefox una segunda versión idéntica. Asume que la
  extensión de la tienda de Chrome diga «No se encuentra Esfinge» si la aprueban antes. Se propuso que la
  extensión suba a las tiendas solo cuando cambie; sin decidir.
- Queda: la cuenta y la
  primera subida a Chrome con `esfinge-extension-2.22.1-chrome-tienda.zip`, y el identificador que dé.

## 2026-09-14 · Cierre del día: la 2.22.0 probada, las tiendas mañana

- **El cliente probó la 2.22.0 instalada a mano** —en su Mac— y dice que **todo parece correcto**, con
  el aviso de datos nuevo incluido.
- **Las cuentas de las tiendas y la primera subida se hacen mañana** con él, siguiendo
  `docs/tiendas/pasos.md`. Al volver: acompañarle en esos pasos, recibir el identificador de Chrome,
  añadirlo a `extensionesDeChrome`, cambiar «Muy pronto» de la web por los enlaces y publicar.
- Sin verificar todavía: la subida a las tiendas contra las tiendas de verdad, y la extensión en un
  Windows de verdad.

## 2026-09-14 · Las tiendas, decididas; y Windows

- **La entrega 5, decidida con el cliente** en dos rondas de preguntas, después de que dos agentes
  investigaran la documentación oficial de las dos tiendas: públicas en Chrome y Firefox, subida sola al
  publicar, cuentas de Webcafeína, consentimiento en el panel la primera vez, datos de comerciante
  públicos en Chrome, web con GitHub Pages y **Windows antes de publicar**. Plan aprobado.
- **De la investigación salieron requisitos que obligan a tocar código**: Chrome pide aviso y
  consentimiento dentro de la extensión aunque nada salga del equipo y la primera ficha se crea a mano;
  Firefox pide declarar lo que va a la aplicación nativa (`data_collection_permissions`, desde Firefox
  140) y el código fuente reproducible byte a byte. Y de explorar: **la publicación empaqueta la
  extensión sin pasarle `VERSION`**.
- **Bloque 1, Windows** (ADR 0034): los manifiestos en `%APPDATA%\Esfinge` apuntados desde una clave de
  registro por navegador en `HKCU`; el registro detrás de una interfaz y las rutas calculables para
  cualquier sistema, así que la tabla de Windows se prueba desde Linux; plantilla NSIS propia con el
  puente; y en la máquina Windows de GitHub, las pruebas de manifiestos, una con el registro de verdad y
  la comprobación de que el instalador lleva el puente.
- **Bloque 2, la extensión lista para las tiendas** (ADR 0033): «Esfinge y tus datos» en el panel la
  primera vez, con «Aceptar y empezar»; hasta aceptarlo el panel no pregunta, el trabajador de fondo no
  lanza el puente ni atiende puertos y la página no mira nada. Sin `activeTab`, Firefox 140 con
  `data_collection_permissions`, la versión pasada de verdad al empaquetar, **ningún `innerHTML`** —ahora
  `dibujar`, con `DOMParser`— y el zip de código fuente con `COMPILAR.md` y pnpm fijado.
- Verificado del bloque 2: 104 pruebas de la extensión —cinco del aviso en el panel, una del icono y dos
  del consentimiento—; capturas del aviso en claro y en oscuro; `web-ext lint` sin errores y con un solo
  aviso, el de Android; y **el código fuente compila idéntico byte a byte** en una carpeta limpia.
- **Bloque 3, la web** (ADR 0033): `web/` con portada, privacidad y soporte en español. Colores y
  espaciados de los tokens de la ventana, con cada pareja ya medida; estructura del sistema `ollama` del
  catálogo, siguiendo la skill de sistemas de diseño. La política de privacidad dice lo mismo que el aviso
  del panel y `seguridad.md`. **De mirar las capturas salió quitar la de la ventana**, que era de la 2.0.3;
  queda como deuda para el README.
- **Bloque 4, las fichas y la subida automática** (ADR 0033): `docs/tiendas/` —textos, privacidad,
  `amo-metadata.json`, pasos del cliente e imágenes compuestas con las capturas de verdad—; cada
  publicación genera el zip de Chrome sin `key` y el de código fuente; y el trabajo `tiendas` comprueba
  la reproducibilidad y sube a Firefox con `web-ext` y a Chrome con la API v2 y una cuenta de servicio, o
  se salta sin secretos. **De mirar las imágenes** salieron el pie «Extensión 2.19.0» y la tarjeta tapando
  la página de ejemplo, corregidos en `capturas.mjs`.
- **Publicada la 2.22.0** con los bloques 1 a 3, y **la web en GitHub Pages**, activado con `gh` a petición
  del cliente: la política de privacidad responde en `https://webcafeina.github.io/esfinge/privacidad.html`.
- Verificado del bloque 3: la web armada sin enlaces rotos, y mirada en escritorio y a 400 px, en claro y
  en oscuro, sin errores ni desborde. Sin publicar: falta activar GitHub Pages.
- Verificado del bloque 1: `make comprobar` en verde; cinco pruebas nuevas de Windows; `GOOS=windows go vet`, el
  binario de pruebas y el puente compilados para Windows; `publicar.yml` válido. **Sin verificar: nada en
  un Windows de verdad**, ni la parte de la máquina de GitHub, que corre al publicar.

## 2026-09-14 · La entrega 3, comprobada en el Mac

- **Con la 2.21.2, el cliente dice que funciona perfecto** y que **los pasos 5 a 8 funcionan**: el
  inicio fallido no ofrece nada, «Nunca en este sitio» se deshace en Ajustes, la ventana se pone al día
  sola y con la bóveda cerrada «Ya la he abierto» deja guardar. Con los pasos 1 a 4 de antes y Google por
  los dos caminos, **la entrega 3 queda comprobada**.
- **Y el cambio de contraseña de Brevo también funciona** con la 2.21.2, comprobado por el cliente.
- **Lo siguiente son las tiendas** (entrega 5), a plantear con el cliente.

## 2026-09-14 · Cambiar la contraseña en Brevo (2.21.2)

- **Publicada la 2.21.2** a petición del cliente, con todo en verde.
- **Nada en la consola por defecto**: se propuso que la extensión dijera por qué no ofrece guardar y el
  cliente dijo que no, «de momento». Apuntado en `CLAUDE.md`.

- **Con la 2.21.1, Google funciona perfecto** por los dos caminos —tecleando y con el selector de
  cuentas—, dicho por el cliente. **Pero cambiar la contraseña en Brevo no ofrecía nada.**
- Diagnóstico por la consola del cliente: actual y nueva **sin `autocomplete`**, con los nombres
  `currentPassword` y `newPassword`. La regla exigía la declaración estándar para saber cuál es la nueva.
  Ahora cuenta también el nombre del campo, si lo dice de uno solo, y tras enviar se mira a los 3, 8 y
  15 segundos en vez de una vez.
- La segunda salida —la página después de guardar— no se pudo sacar: la cuenta de pruebas de Brevo se
  quedó sin su contraseña original. **Si Brevo deja los campos rellenos, seguirá sin ofrecer**; queda en
  `docs/deuda.md`.
- Verificado: `make comprobar` en verde con **96 pruebas de la extensión**, cuatro nuevas —el formulario
  de Brevo copiado, «nueva» y «confirmar nueva» que no coinciden, nombres en español y el clic de verdad
  en su botón—. Sin verificar: en Brevo. **Pasos 5 a 8 de la entrega 3, sin hacer.**

## 2026-09-14 · Quién entra, en las páginas de dos pasos (2.21.1)

- **Publicada la 2.21.1** a petición del cliente, con las cinco compilaciones y la puerta de
  comprobaciones en verde. Hay que reinstalar la extensión con sus zip.
- **El cliente probó la 2.21.0 hasta cambiar la contraseña** y encontró un fallo en Google: con `info@`
  guardada y `alvaro@` borrada para probar, entró como `alvaro@` y Esfinge **le rellenó la contraseña de
  `info@`** en la página de la contraseña, y al enviar **le ofreció actualizar `info@`** en vez de guardar
  `alvaro@`. Las dos cosas por lo mismo: en la página de la contraseña ya no se ve el usuario que se
  tecleó en la anterior.
- **Arreglo**: el guion avisa del usuario de la página de solo usuario, el trabajador lo recuerda
  cinco minutos por pestaña y sitio, se rellena la cuenta de ese usuario o ninguna (`identidad.ts`,
  función pura) y el envío sin usuario toma ése.
- **Y dos cosas que pidió el cliente al verlo**: con **varias** cuentas del sitio, que se rellene sola la
  que coincida con el correo —matiza la ADR 0028—; y que cuente también **el correo que se pone solo**,
  por Google o por el navegador. Ahora cuenta lo ponga quien lo ponga, se lee también con el clic de
  «Siguiente» y se mira el usuario escondido que declare la página de la contraseña. **El selector de
  cuentas de Google**, sin campo de correo, se resolvió con un diagnóstico por la consola del cliente:
  la página de la contraseña lleva el correo en un `type="email"` escondido con `autocomplete="off"`, que
  ahora cuenta si hay contraseña a la vista y un solo correo.
- Verificado: `make comprobar` en verde con **92 pruebas de la extensión**, veintidós nuevas, varias de
  ellas con el teclado y el ratón de verdad de Chromium. Sin verificar: contra el Google de verdad.
- **Queda por probar de la 2.21.0**: los pasos 5 a 8 —el inicio fallido, «Nunca en este sitio», la
  ventana al día sola y la bóveda cerrada—.

## 2026-09-14 · Guardar y actualizar desde la página

- **Publicada en la 2.21.0** a petición del cliente, con las cinco compilaciones y la puerta de
  comprobaciones en verde. **La prueba él esa misma tarde** en su Mac, en Firefox y en Chrome, y se
  sigue con lo que diga. Se le explicó la heurística de «la contraseña era mala» y se le pidió que
  apunte los sitios donde falle.
- **La entrega 3** ([ADR 0032](adr/0032-guardar-desde-la-pagina.md)). Decidida con el
  cliente en dos rondas de preguntas: tarjeta en la página, basta con pulsar en el navegador, los cuatro
  casos (entrar con cuenta nueva, entrar con otra contraseña, registrarse y cambiar), con la bóveda
  cerrada se dice que la abras, título del sitio editable, «Nunca en este sitio» cifrado en la bóveda,
  la tarjeta hasta que se decida, y la cuenta se elige si hay varias.
- **Go**: verbos `ofrecer`, `guardar-cuenta`, `actualizar-cuenta` y `nunca-aqui`, con un freno propio de
  seis escrituras por minuto; `SitiosExcluidos` dentro del cuerpo cifrado; `SitiosExcluidos` y
  `QuitarSitioExcluido` para Ajustes; y el aviso `boveda-cambiada`, que no existía porque nada de fuera
  escribía en la bóveda.
- **Extensión**: `queSeEnvia` en `campos.ts`, `envios.ts` (submit, clic e Intro, solo de personas),
  `pendientes.ts` (función pura), `tarjeta.ts` y lo que los une en `fondo.ts` y `pagina.ts`. **La
  contraseña espera en la memoria del trabajador y no llega a la página siguiente.**
- **Ventana**: la lista «Sitios en los que no se ofrece guardar» en Ajustes, y la lista de la bóveda se
  recarga sola tras una escritura del navegador.
- **De mirar las capturas** salió que «Guardar» se caía a una segunda fila a 320 px: «Nunca en este
  sitio» pasó a su propia línea, subrayado como el botón discreto de la ventana, y el usuario ganó su
  etiqueta.
- Verificado: `make comprobar` en verde —Go, tipos y **70 pruebas de la extensión**, diecinueve nuevas—,
  `make e2e` con 84, los colores de la tarjeta medidos y las capturas de sus cinco estados en web clara
  y oscura. Sin verificar: **nada de esto con la extensión cargada** ni en sitios de verdad, y la lista
  de excluidos de Ajustes, que no tiene prueba de interfaz. Todo apuntado en `docs/deuda.md`.

## 2026-09-14 · La parte visual de la extensión, cerrada

- **2.20.3 probada en el Mac, en Firefox y en Chrome: «Ahora está perfecto».** Con eso queda cerrada la
  segunda pasada visual que el cliente pidió antes de guardar desde la página: el icono que dice el
  estado, la marca en el campo rellenado y el panel. Costó cuatro versiones —2.20.0 a 2.20.3— y nueve
  ajustes, todos visuales y todos vistos por él en su Mac: el borde negro del filete, el marco de la fila
  al abrir, el candado tres veces, la cara negra de la esfinge del aviso, el aviso pequeño, la esfinge
  tenue cortada y «Rellenar» más pequeño en Chrome.
- **Lo que no ha dicho expresamente**, y queda para el uso y no como comprobado: si el candado aparece
  solo al minuto de cerrarse la bóveda, y si el correo cabe entero en el panel.
- **Lo siguiente es guardar y actualizar desde la página** (entrega 3), con tres decisiones que hablar
  antes de escribir: dónde se pregunta, qué verbo nuevo escribe en la bóveda desde el navegador, y quién
  lo aprueba.

## 2026-09-14 · La esfinge tenue entera, y «Rellenar» igual en los dos navegadores

- **2.20.3.** Con la 2.20.2, **todo se ve bien en Firefox y en Chrome**, y el cliente pidió dos cambios
  pequeños.
- **La esfinge tenue de los avisos** no parecía bien construida y se salía por abajo. Eran dos cosas:
  estaba desplazada fuera de su caja, que la recortaba; y su trazo estaba forzado a 34 sobre el grupo,
  así que las líneas quedaban finas al lado de los ojos y el ojal, que van rellenos. En la ventana ese
  34 no llega al grupo —el atributo de presentación le gana— y se ve el 58. Ahora mide 112 px con su
  trazo de serie, entera dentro de la caja. **Y de mirar la captura salió un fallo que había metido yo**:
  con la esfinge entera, el texto largo del aviso le pasaba por encima; se le reservó su ancho.
- **«Rellenar» salía más pequeño en Chrome de macOS.** Los botones ya no heredan la letra: sin aspecto
  nativo y con familia, tamaño e interlineado fijados. No se puede reproducir aquí —esta máquina no
  tiene macOS—, así que la prueba vigila lo que sí puede: que el botón mida lo mismo que el texto.
- Verificado: `make comprobar` en verde con **51 pruebas de la extensión** —tres nuevas: la esfinge
  cabe entera, el texto no la pisa, y la letra del botón— y capturas de los avisos en los dos temas.
  Sin verificar: «Rellenar» en Chrome de macOS.

## 2026-09-14 · El candado, al tercer intento, y el aviso más grande

- **2.20.2.** Con la 2.20.1, el cliente siguió viendo el candado del icono demasiado pequeño y pidió que
  fuera como el ✓ y el número, en naranja oscuro con el candado blanco; y el aviso «Rellenado por
  Esfinge» más grande.
- **La insignia del navegador solo admite texto**, así que se le dieron las dos salidas —la insignia de
  verdad con el emoji, que sale en color, o el candado dibujado en el icono— y **eligió el dibujado**.
  La placa pasa a dos tercios del icono, hasta los bordes, en **naranja `#c2410c`** —distinto del ámbar
  del «!»— con el candado blanco más grueso: 5,18:1, medido.
- **El aviso**, de 12 a 14 px, con la esfinge de 16 a 20.
- Verificado: `make comprobar` en verde con 48 pruebas de la extensión, y capturas del candado en barra
  clara y oscura —ya del tamaño del «!» y visible en las dos— y del aviso. Sin verificar: en el Mac.

## 2026-09-14 · Cuatro correcciones de la 2.20.0, vistas en Firefox

- **2.20.1.** El cliente probó la 2.20.0 en Firefox: **el número y el ✓ del icono se ven bien**, y pidió
  cuatro cambios, que se hicieron tal cual. Se planificaron antes de tocar la documentación y se
  miraron en capturas antes de publicar.
- **El filete, sin anillo de piedra**, que se leía como un borde negro: queda oro con un halo suave. El
  oro solo sobre una web clara no llega a 3:1, y así queda escrito en la ADR 0031; en la captura de una
  web blanca se distingue gracias al halo.
- **El marco de la fila del panel, solo con el teclado**: salía al abrir porque la primera cuenta
  recibía el foco sola. Ahora aparece con las flechas o el tabulador, e Intro rellena la primera igual.
- **El candado del icono, como una insignia**: una placa del tamaño del número y del ✓, con el candado
  en blanco.
- **La esfinge del aviso, rellena**: la marca a trazo tiene la cara hueca, y sobre la piedra del aviso
  se veía negra. Ahora es la silueta de la barra, con la cara en crema, medida.
- Verificado: `make comprobar` en verde con **48 pruebas de la extensión** —dos nuevas del teclado, y la
  del filete comprobando que no queda piedra—, y capturas del candado, el filete, el aviso y el panel.
  Sin verificar: todo ello en el Mac.

## 2026-09-14 · El icono que dice el estado, y la marca en el campo rellenado

- **El cliente pidió tres mejoras visuales antes de guardar desde la página**, y se decidieron con él por
  preguntas con opciones: el icono de la barra se veía pequeño y quería que dijera el estado; al
  rellenar solo, quien mira no sabe por qué; y el panel seguía pareciendo básico. Salió un plan, lo
  aprobó, y está hecho. [ADR 0031](adr/0031-el-icono-con-estados-y-la-marca-en-el-campo.md) y la
  ampliación de la [0029](adr/0029-el-panel-de-la-extension-es-esfinge.md).
- **El icono de la barra** es la silueta de `icono.svg` sin placa, con contorno de piedra, en tres
  variantes; y refleja por pestaña el número de cuentas, el ✓ de rellenado, el candado y el «!». Todo
  lo que decide es una función pura (`insignia.ts`), y el trabajador solo pregunta y pinta: al cambiar
  de pestaña y **cada minuto**, que eligió el cliente sabiendo que es un permiso más.
- **Una cautela que no estaba en el plan y salió al escribirlo**: el `pedir` del trabajador se empareja
  solo cuando falta permiso, y usado desde el refresco habría hecho aparecer en la ventana de Esfinge
  «un navegador pide permiso» **cada minuto sin que nadie tocara nada**. El refresco usa `consultar`,
  que no se empareja.
- **La marca en el campo**, que matiza la ADR 0028: un filete de oro y piedra en el propio campo, que se
  va con la primera tecla de verdad (`isTrusted`) y no con lo que escribe Esfinge; y un aviso de tres
  segundos solo en el relleno automático, en una sombra cerrada y sin poder pulsarse.
- **El panel**: `inicialDe`, `tinteDe` y `dominioDe` pasan a `frontend/src/monograma.ts` para que la
  ventana y el panel den el mismo color; icono de la web con `_favicon` en Chrome y solo incrustado en
  Firefox, **nunca pedido a internet**; «Abierta», «✓ Hecho», esfinge tenue, cuenta atrás, firma y
  teclado. Y de 340 a 360 px.
- **Los colores que no pinta nuestro CSS, medidos**: `internal/tema/extension_test.go` mide la silueta
  contra las barras de Chrome y Firefox, las insignias y el aviso, y **lee los SVG y el TypeScript**
  para fallar si un color cambia allí sin cambiar en la medición.
- **Verificado**: `make comprobar` en verde, **47 pruebas de la extensión** —entre ellas las nuevas de
  la insignia, las marcas y ocho más del panel, una de las cuales comprueba que no sale ninguna
  petición a la web—, y `make e2e` en verde **a la segunda**: la primera falló la prueba intermitente de
  la clave de recuperación, con el mismo `400` de hace cuatro días, y como esta vez se había tocado
  `componentes.tsx` se repitió la tanda entera antes de darla por intermitente. Capturas mirando cada
  estado; de ahí salió que el arnés cortaba el borde del panel, que se corrigió en el arnés.
- **Sin verificar**: todo en la barra de verdad del Mac —la silueta, la insignia cambiando sola, el
  candado al minuto—, el filete y el aviso en Brevo y Cloudflare, y si el correo cabe entero.

## 2026-09-14 · El panel de la extensión, mirado por primera vez

- **Nadie había mirado el panel en una captura desde la 2.17.0**, así que lo primero fue un arnés que
  lo dibuja en cada estado y en los dos temas (`navegador/herramientas/capturas.mjs`). Lo que salió no
  era de gusto: el correo cortado en «info@w…» —lo único que distingue dos cuentas del mismo sitio—,
  tres botones con rótulo que envolvían y daban a cada fila una forma distinta, errores que mezclaban
  la instrucción con lo que dijo el navegador, «Código» en todas las cuentas, y **ningún icono** en la
  extensión.
- **Decidido y escrito en la [ADR 0029](adr/0029-el-panel-de-la-extension-es-esfinge.md)**, que
  contesta la pregunta que se dejó abierta al cerrar: el panel **lleva marca, en la cabecera**, como
  el lockup de la barra lateral, y **toma los tokens de la ventana tal cual**. No se inventa escala ni
  pareja de color: cada combinación es una de las que ya mide `contraste_test.go`, dicha al lado de
  cada regla.
- **De mirar la primera captura del panel nuevo salió un fallo**: el «Rellenar» de la fila sin código
  caía desplazado, porque le faltaba un botón y las acciones se encogían. Ahora hay un hueco del mismo
  ancho y una prueba que mide la columna.
- **Y de la prueba de Go salió otro, antes de publicar**: al añadir `tieneCodigo` se leyó la semilla
  sobre lo que devuelve `Buscar`, que pasa por `SinSecretos` y la vacía sin dejar marca, así que todas
  las cuentas salían sin código. Se mira con `Ver` y solo en las que encajan. A `CLAUDE.md`.
- **Seis pruebas del panel compilado** con una `chrome` de mentira, que son la mitad de la deuda alta
  de la semana pasada: incluyen **el fallo de las tramas de la 2.18.0 reproducido**, y que un título
  con HTML dentro se escribe como texto. La otra mitad —el guion de página y el trabajador, con la
  extensión cargada de verdad— sigue abierta.
- Verificado: `make comprobar` en verde, 18 pruebas de la extensión. **Sin verificar**: cómo se ve en
  un navegador de verdad en el Mac, con San Francisco, y el icono de 16 px en la barra.
- **Y el código de un solo uso, rellenado** ([ADR 0030](adr/0030-rellenar-el-codigo-de-un-solo-uso.md)),
  que era la segunda cosa que pidió el cliente. Un verbo nuevo con las llaves y **el freno** de
  `rellenar`; tres formas de encontrar dónde va —declarado, seis u ocho casillas, o por el nombre si no
  hay contraseña— y **nunca un campo que solo se llame «code»**; y esperar al siguiente si al actual le
  quedan menos de tres segundos.
- Verificado: once casos de detección en Chromium, cinco de ellos donde lo correcto es no tocar nada;
  el código comparado con `internal/codigos` en la aplicación; y **la tubería entera** recorriendo el
  verbo nuevo y `tieneCodigo`. `make comprobar` en verde. **Sin verificar**: formularios de segundo
  factor de verdad —Cloudflare el primero— y si sus casillas aceptan que se les escriba así.
- **2.19.0 publicada y probada en Firefox en el Mac: todo funciona salvo el código en Cloudflare.** El
  botón del panel decía que allí no había formulario, así que era la detección. Con un diagnóstico
  pegado en la consola —solo la forma de los campos— salió el formulario de verdad: seis casillas que
  declaran todas `one-time-code` y ninguna con `maxlength="1"`, más un campo de 1×1 que guarda el
  valor. Copiado a las pruebas, **visto fallar**, y arreglado mirando las casillas antes que el campo
  declarado y aceptando un `pattern` de una cifra.
- **Y la escritura, contra el componente de verdad**: Cloudflare usa `OTPField` de Base UI, el paquete
  es público, y la prueba lo monta en React y mira su estado y el botón de verificar. De ahí salió una
  corrección a mí mismo: leyendo su código deduje que escribir las casillas seguidas no le valdría y
  escribí un rodeo; **la prueba dijo que sí le valía**, y el rodeo se quitó. Me quedo con lo útil:
  comprobar al final que el código ha quedado puesto, y decirlo si no.
- **Y comprobado en el Mac con la 2.19.1: funciona en Firefox y en Chrome**, Cloudflare incluido. Con
  eso quedan cerrados los dos puntos que el cliente puso para hoy. Sin comentario concreto sobre si el
  correo cabe entero con San Francisco o si el icono de 16 px se lee, así que siguen apuntados.

## 2026-09-10 · La entrega 2, comprobada en las dos familias

- **2.18.1 probada en un Mac de verdad, en Chrome y en Firefox**, contra `login.brevo.com` y
  `dash.cloudflare.com`. **Rellena sola al cargar la página y acierta el formulario**, y el botón
  «Rellenar» del panel escribe tras borrar los campos a mano, que era lo que fallaba en la 2.18.0.
  La entrega 2 queda cerrada por el lado que se puede cerrar.
- En Firefox se instala desde `about:debugging` → «Cargar complemento temporal», eligiendo el zip de
  la publicación tal cual. Es temporal de verdad: se desinstala al cerrar Firefox. Eso se acaba con
  la entrega 5.
- **Lo que sigue sin saberse, y no es una tarea sino una escucha:** si acierta en un sitio difícil
  —un banco—, si rellenar solo resulta demasiado —y entonces hace falta un interruptor en Ajustes, no
  afinar la detección a ciegas— y si el clic de más molesta con varias cuentas del mismo sitio, que
  es de lo que depende el desplegable dentro del campo.
- **Y lo que decide lo siguiente:** los dos fallos de la 2.18.0 estaban **fuera** de lo probado. Así
  que la entrega 3 no empieza por guardar contraseñas desde la página: empieza por **levantar
  Chromium con la extensión cargada y un host de native messaging de mentira**, que es lo único que
  ejercita panel → guion → trabajador → puente sin Esfinge delante.
- **Al cerrar, el cliente puso el orden de mañana**, y no es el que yo proponía: primero **las mejoras
  visuales de la extensión** —el panel salió funcionando y sin ninguna pasada de diseño, y nunca se ha
  mirado una captura suya—, luego **el resto de mejoras de la extensión empezando por rellenar el
  código de un solo uso** —era la entrega 4, adelantada— y después lo que ya estaba planteado. Mi
  recomendación de meter antes el banco de pruebas con la extensión cargada queda escrita en
  `docs/estado.md` y en `docs/deuda.md`, no perdida.
- Y con las visuales entra una pregunta que no está contestada y conviene resolver antes de dibujar:
  **si el panel de la extensión lleva marca**. La ADR 0021 dice que la identidad va dentro de la
  ventana y nunca en las pantallas de trabajo; este panel es sitio de trabajo, y a la vez es lo único
  de Esfinge que se ve dentro del navegador.

## 2026-09-10 · Dos fallos del relleno que solo se ven usándolo

- **2.18.1.** Probada la 2.18.0 en Chrome contra Brevo y Cloudflare: **el relleno automático funciona
  y acierta el formulario**. Pero borrar los campos y pulsar «Rellenar» en el panel contestaba «Aquí
  no hay ningún formulario de entrar que Esfinge sepa rellenar». Eran **dos** fallos, y el segundo
  estaba tapado por el primero.
- **`tabs.connect` sin `frameId` abre el puerto a todas las tramas de la pestaña** —lo dice su propia
  documentación— así que contesta cada guion que haya en la página. Y el oyente del panel estaba
  registrado **fuera** del guardián de tramas: el `enMarcoAjeno()` solo protegía el relleno
  automático. El `iframe` del captcha contestaba «aquí no hay formulario» antes que la trama buena, y
  el panel se creía la primera respuesta. Arreglado por los dos lados: el oyente vive dentro del
  guardián, y el panel **espera un momento tras el primer «no»** por si alguien acierta.
- **Y `yaRellenados` bloqueaba el relleno pedido a mano.** Existe para que el observador no entre en
  un tira y afloja con quien está tecleando; aplicado también al botón del panel, borrar los campos y
  pulsarlo **no escribía nada y contestaba «Rellenado.»**. Un clic es una persona pidiéndolo, así que
  ese camino insiste. Este no llegó a verse porque el otro contestaba antes.
- **Lo que estos dos fallos dicen de las pruebas, que es lo que hay que quedarse:** la detección de
  campos está probada en un Chromium de verdad y **lo que la envuelve no lo prueba nadie**. Los dos
  fallos viven ahí, y los dos los vio el cliente a la primera. La salida está escrita desde el plan de
  la fase 2 —Playwright puede levantar Chromium con la extensión cargada y un host de native messaging
  de mentira— y pasa a ser **lo primero de la entrega 3**. A `docs/deuda.md` con severidad alta.

## 2026-09-10 · La entrega 2: Esfinge rellena, y en la página no dibuja nada

- **2.18.0.** Con una cuenta guardada del sitio, rellena sola al cargar la página; con varias, desde
  el panel, que gana un botón «Rellenar» delante de los de copiar. Un verbo nuevo en el canal
  (`rellenar`), un guion de página, la detección de campos y el freno propio de rellenar.
- **La decisión de forma, y es la de la entrega** ([ADR 0028](adr/0028-rellenar-en-la-pagina.md)): en
  la página **no se dibuja nada**. Ni desplegable sobre el campo, ni icono dentro, ni marco flotante.
  Un desplegable propio dentro de la página de otro obliga a un marco de nuestro origen, a pelearse
  con el `z-index` de cada sitio y a demostrar que la página no lo puede leer ni pulsar; todo eso es
  trabajo y todo eso es superficie **en todas las páginas**. Con una cuenta no hace falta elegir; con
  varias, un clic en un sitio seguro es un precio razonable hasta saber cuántas veces pasa de verdad.
  Se revisa con el uso, y está en `docs/deuda.md` para no olvidarlo.
- **Dos propiedades de la entrega 1 se rompen a conciencia**, dichas enteras en `docs/seguridad.md`:
  por el canal **ya sale una contraseña de verdad** —para escribirla en un campo hay que tenerla, y
  eso **no hereda el borrado del portapapeles**— y **hay código nuestro en cada página `https`**.
- **Y salió un fallo de la entrega 1 sin buscarlo: el freno no frenaba nada.** El contador de sesenta
  preguntas por minuto —el que impedía reconstruir la lista de sitios de la bóveda con un diccionario
  de dominios, que es justo lo que la ADR 0024 decidió cifrar en el disco— vivía **en la conexión**, y
  la extensión abre **una conexión por petición**. Cada pregunta llegaba con el contador a cero. La
  prueba estaba en verde porque le pasaba un contador hecho a mano a sesenta llamadas seguidas, que es
  el caso que no ocurre. Ahora los frenos cuelgan del servidor y la prueba abre una conexión por
  pregunta. **La regla que sale:** antes de escribir un contador, preguntarse cuánto vive la cosa
  donde se guarda.
- **Verificado aquí**, y es lo único de la entrega que puede hacer daño: **qué campo se rellena**, en
  un Chromium de verdad y contra el fuente compilado en memoria, no una copia. Doce casos, y **media
  tabla son casos donde lo correcto es no rellenar nada**: el buscador de la cabecera, el formulario
  de registrarse, el escondido en todas las páginas, el de un píxel, el campo de texto suelto. Más
  que escribir vale donde el formulario es de React, que es la trampa que ya costó versiones en casa
  y que ahí fuera es la norma. Y la tubería entera, de los bytes del navegador al fichero de la
  bóveda, ahora incluida la contraseña. `make comprobar` verde y 84 e2e verdes.
- **Sin verificar, y es lo que queda:** si los campos de un banco de verdad se detectan; si rellenar
  solo resulta demasiado —y entonces hace falta un interruptor en Ajustes, no afinar a ciegas—; si un
  clic más en el panel molesta con varias cuentas; y si en Firefox hay que conceder el permiso de
  sitio a mano, que en MV3 no se da al instalar. Si hace falta, la extensión lo dice con una frase que
  explica dónde, en vez de callarse.
- Y una anotada de paso: la prueba e2e de la clave de recuperación **falló una vez y no se reprodujo
  en tres tandas**. Las pruebas comparten bóveda dentro de una tanda, así que el resultado depende del
  orden. A `docs/deuda.md`.

## 2026-09-10 · Seis versiones por una palabra que faltaba en una lista

- **De la 2.17.1 a la 2.17.6**, todas persiguiendo el mismo síntoma: la extensión instalada en
  Firefox no hacía nada. **Y funciona**: reconoce el sitio, enseña la cuenta guardada y copia la
  contraseña. Comprobado también **el borrado del portapapeles** —que es lo que hace aceptable copiar
  desde el navegador— y **el código de un solo uso** contra un sitio con segundo factor real. La
  entrega 1 queda comprobada de punta a punta en un Mac de verdad.
- **Y en Chrome también** (2.17.7). Le faltaba una sola cosa: su identificador. Chrome lo deriva de
  la clave pública que lleve el manifiesto, y sin ella se inventa uno distinto en cada instalación,
  así que Esfinge no podía autorizarlo de antemano. Con una `key` puesta es el mismo siempre, y
  funciona nada más cargarla. Vale igual para Edge, Brave, Vivaldi y Opera.
- **Y el camino nuevo de NSIS se estrenó y funcionó**, con su suma comprobada y sin Chocolatey: el
  registro dice «NSIS no viene con la máquina; se baja del proyecto NSIS» y Windows pasó en verde.
  Aquello queda cerrado por comprobación, no por suerte.
- **La causa era el permiso `storage`**, que no estaba en el manifiesto de la extensión. Sin permiso,
  esa API no da error: es `undefined`. La excepción saltaba en la primera línea del trabajador de
  fondo, **nadie la recogía**, y desde fuera se veía exactamente igual que si el puente con Esfinge
  no contestara.
- **Todo lo que se persiguió estaba bien**: el puente contestaba —comprobado a mano desde el
  terminal, con el mensaje enmarcado—, el socket iba, los manifiestos de native messaging eran
  correctos, el identificador de la extensión coincidía y el emparejamiento de dominios acertaba.
- **Lo que costó las seis versiones no fue el permiso: fue el silencio.** Cada arreglo intermedio fue
  poner voz a un tramo que no la tenía —el panel enseña lo que falla, el trabajador tiene plazo, el
  puerto en vez de `sendMessage`, el motivo del navegador tal cual— y **cada uno acercó el
  diagnóstico**: de un panel en blanco a «no contesta» a «Promised response… out of scope» a, por
  fin, el error de verdad en la consola de la extensión.
- **La lección, y va a `CLAUDE.md`:** lo primero que hay que abrir cuando una extensión no hace nada
  es **su consola** —«Inspeccionar» en `about:debugging`—. Lo dijo en dos segundos y se preguntó a la
  quinta versión. Y la de fondo: **una excepción que nadie recoge es silencio, y el silencio no se
  puede depurar.**
- **Y un guardián para que no se repita**: `navegador/herramientas/permisos.mjs` compara lo que el
  código usa con lo que el manifiesto declara, y corre en `make comprobar`. Comprobado quitando el
  permiso a mano: falla y dice cuál falta. Es la misma clase de lista que ya se vigila en Go.
- **De paso, dos publicaciones caídas por Chocolatey**, que devolvió 503 media hora. El primer
  arreglo fue una suposición mía —que la imagen de Windows trae NSIS— y **era falsa**, lo dijo el
  registro. Ahora el zip se baja del proyecto NSIS con su suma comprobada. Esa ruta **todavía no ha
  corrido**: se estrena en la próxima publicación.
- **Queda abierto:** Chrome, que necesita su identificador de la tienda; y la entrega 2, rellenar de
  verdad.

## 2026-09-10 · La fase 2, entrega 1: el navegador habla con la bóveda

- **2.17.0.** Empieza la fase 2, el autorrelleno, con la decisión del cliente de hacerla para
  Chrome/Edge y Firefox, publicada en las tiendas y rellenando sola. Safari queda fuera: exige la
  cuenta de Apple que la ADR 0012 decidió no pagar.
- **Esta entrega es el canal entero y ninguna página.** La extensión enseña las cuentas del sitio de
  la pestaña y copia lo que se le pida. Es donde vive toda la superficie de seguridad, y deja
  juzgarla antes de meter código en las páginas de nadie (ADR 0027).
- **Y por el canal no sale ningún secreto**, que fue el mejor cambio del día: en vez de devolver la
  contraseña, se le pide a Esfinge que la copie. Ningún secreto vive en el navegador **y** se hereda
  el borrado del portapapeles de la 2.12.0, que copiando desde la extensión se habría perdido.
- **Puse el diseño a revisar de forma adversaria antes de escribir el canal**, y volvió con dos
  correcciones a decisiones que ya estaban enseñadas: traer la ventana al frente con la bóveda
  cerrada —que convierte cualquier proceso local en un generador de diálogos de contraseña maestra—
  y un `codigo(id)` sin origen ni permiso, con los identificadores enumerables. Las dos, fuera.
- **Dos cosas con fecha de caducidad, hechas antes que nada:** el envoltorio del cuerpo de la bóveda
  no conservaba lo que no entiende —la primera sección nueva la habría borrado una Esfinge vieja— y
  `a.bov` se leía y escribía sin cerrojo, con el tic del bloqueo al otro lado.
- **Windows**: el socket funciona, con el mismo código. Se sopesó una tubería con nombre y se
  descartó con las cuentas delante. Lo que sí obligó Windows fue a sacar el puente a **su propio
  binario** con `-H windowsgui`: `esfinge` es de consola y Chrome lanza el host cada pocos minutos.
  De regalo, ese binario **ya no sabe abrir una bóveda**: no importa el paquete.
- **Verificado**: emparejamiento de dominios con su tabla de casos, cada negativa fallando **por su
  motivo**, que con la bóveda cerrada no sale ni un título, que treinta preguntas no impiden que se
  cierre, que el secreto no vuelve por el canal, el enmarcado del traductor por los dos lados, dos
  Esfinges que no se pisan, un socket huérfano que no bloquea, y los manifiestos de los seis
  navegadores. `-race`, `make comprobar` y **84** pruebas de interfaz en los dos temas.
- **Dos fallos míos por el camino, los dos encontrados mirando y no leyendo:** una lista vacía de Go
  llega como `null` y un `null.length` **tumbó el panel entero de Ajustes**; y `Parar()` se colgaba
  esperando conversaciones que nadie cerraba, porque cerrar el oyente no cierra lo ya aceptado —
  apagar el canal se habría llevado la ventana por delante—.
- **Y de una captura salió lo de siempre**: Ajustes seguía diciendo que la comprobación de versiones
  es «lo único que Esfinge hace fuera de tu ordenador», falso desde la 2.14.0.
- **Queda abierto, y es lo primero:** probarla en el Mac. Aquí no hay navegador con el que ejercitar
  `connectNative` de punta a punta.

## 2026-09-10 · El correo de fallo que llevaba seis versiones llegando

- **Sin versión nueva, porque no cambia nada del programa**: es el repositorio y la compilación. El
  cliente contó que «Compilar» le mandaba un correo de fallo en cada publicación desde hacía varias
  versiones, aunque el programa se actualizara bien. Lo que había detrás era peor que un correo
  molesto, y son dos cosas.
- **Los quince vectores fijos del formato nunca estuvieron en el repositorio.** El `.gitignore` lleva
  `*.esf` —lo razonable en un programa que produce ficheros con esa extensión— y **se tragó
  exactamente los vectores**, que tienen esa extensión. Se subieron el LÉEME, el `vectores.json` y
  los dos `.esf1` de texto; los otros quince, no. Así que todo lo que promete la ADR 0022 era cierto
  **solo en este disco**, y los tres `v15-*` —sellados con el compilador de la 1.5.0, con sal y nonce
  de verdad, la única prueba de que lo emitido hace un año se abre— se habrían perdido con la máquina.
  **No se pueden volver a fabricar.**
- **Y publicar no comprobaba nada.** Los tests los corría solo «Compilar», en paralelo y sin que nadie
  dependiera de él, así que una versión salía igual con las pruebas en rojo. Salieron seis.
- **La lección, que vale para cualquier proyecto: un aviso que no detiene nada deja de leerse.** Al
  lado del correo de fallo había una publicación en verde y un programa que funcionaba; el correo se
  convirtió en ruido en dos días. Ahora «Publicar» corre las comprobaciones **como puerta** —si
  fallan, no se compila ni se publica— y «Compilar» solo se dispara a mano, que además quita el
  trabajo duplicado y el correo.
- **Verificado**: los quince ficheros en el repositorio, `make comprobar` en verde, y una prueba
  nueva —`TestLosVectoresEstanEnElRepositorio`— que va la primera y dice **dónde mirar**: los otros
  fallaban igual sin los ficheros, pero decían «no such file or directory» quince veces, que no
  señala a un `.gitignore`. Comprobado a mano que falla y qué dice, escondiendo un vector.
- **Queda dicho** en la ADR 0022, con su corrección fechada: lo que afirmaba era falso fuera de esta
  máquina durante seis versiones.

## 2026-09-10 · La papelera, y borrar deja de ser para siempre

- **2.16.0.** Se puede vaciar la papelera, que era el cabo suelto que quedaba de la bóveda. Y de paso
  cambia lo que significa borrar: **lo borrado se guarda entero y se puede restaurar** durante
  treinta días, con «Restaurar» y «Borrar del todo» entrada a entrada, un botón de vaciar y un
  vaciado solo al cumplirse el plazo (ADR 0026).
- **La decisión no era técnica y la tomó el cliente**, con las dos opciones y sus consecuencias
  delante: papelera de verdad —como la de Dashlane, que es lo que está sustituyendo— o «borrar es
  borrar» con limpieza de rastros. Ganó la primera, y el argumento es el que hay que recordar: **en
  un gestor de contraseñas, perder una por un clic es peor que conservar treinta días una que se
  quiso tirar**.
- **Eso revierte a propósito lo de por la mañana**, y el motivo del cambio es lo que había cambiado:
  mientras no existía forma de vaciar la papelera, guardar el secreto era dejarlo dentro del fichero
  para siempre. El fallo de fondo de aquello —dos listas de campos sensibles, una incompleta— sigue
  arreglado.
- **La trampa que trajo el cambio, cazada antes de salir:** con la entrada entera dentro de la
  papelera, el índice de duplicados del importador la reconocía, así que **volver a importar el CSV
  de algo borrado lo daba por repetido y no volvía**, con la única copia escondida en la papelera y a
  punto de caducar. El índice ignora ahora lo que está en la papelera, y hay una prueba.
- **Verificado**: que lo borrado vuelve entero **con una entrada de cada clase** —el secreto de una
  nota es su texto y el de una tarjeta su número, así que una papelera que solo devolviera bien las
  credenciales estaría rota para tres de las cuatro—; que se restaura después de cerrar y volver a
  abrir; que vaciar se lo lleva **del fichero**; que se vacía sola a los treinta días con el reloj
  movido cuarenta días atrás, sin llevarse ni lo reciente ni lo vivo; y que una entrada en la
  papelera **sin fecha** no se toca. Más `make comprobar`, `-race` y **82** pruebas de interfaz en
  los dos temas.
- **Y una captura antes de dar nada por bueno**, que ya es costumbre: la papelera no puede reutilizar
  las reglas de `.lista-boveda`, donde cada fila es un botón de ancho completo —aquí cada fila lleva
  dos—, y eso habría apilado «Restaurar» y «Borrar del todo» en dos filas.
- **Queda abierto:** que el plazo de treinta días se cumpla en una bóveda de verdad, que exige dejar
  pasar treinta días. Lo comprobado es el cálculo.

## 2026-09-10 · Los códigos de un solo uso, y una nota borrada que no se iba

- **2.15.0.** La bóveda calcula los códigos de un solo uso. Guardaba la semilla desde el primer día y
  la traía al importar de Dashlane, pero nadie calculaba las seis cifras: lo que se veía en pantalla
  era la semilla en base32, que no sirve para entrar en ningún sitio. Con esto se va **lo último que
  obligaba a tener Dashlane abierto** (ADR 0025).
- **`internal/codigos`**, sin dependencias: TOTP sobre HOTP con la biblioteca estándar. En la ventana
  sale destapado —caduca en treinta segundos y hay que poder teclearlo mirando— con su cuenta atrás,
  y en la línea de comandos como `esfinge boveda codigo <búsqueda>`, que es lo que le faltaba a un
  script para no tener que coger el teléfono.
- **Y la consecuencia incómoda, dicha donde toca:** el segundo factor pasa a vivir **al lado de la
  contraseña**, así que una bóveda abierta entrega los dos. Contra quien tiene la maestra, el segundo
  factor deja de serlo. Se hace igual porque la alternativa realista no era tenerlos separados, era
  tenerlos juntos en Dashlane. Está en `docs/seguridad.md` en esos términos.
- **De mirar la papelera salió un fallo que no venía a buscar:** borrar una entrada limpiaba la
  contraseña, el TOTP y el historial —el secreto de **una credencial**— y dejaba enteros el texto de
  una nota segura, el número de una tarjeta y el de un documento. Se quedaban dentro del fichero para
  siempre. La causa: la lista de campos sensibles estaba escrita **en dos sitios** y solo uno estaba
  completo. Ahora hay una función y la prueba borra una entrada de cada clase.
- **Verificado**: los vectores de RFC 4226 y RFC 6238 enteros —los diez contadores y los ocho
  instantes, con SHA-1, SHA-256 y SHA-512, cada uno con su semilla—; el recorrido desde la bóveda con
  el reloj parado; que **pedir el código no mantiene la bóveda abierta** —treinta peticiones y se
  cierra igual—; `make comprobar`, `make contraste`, `-race` en bóveda y app, y **78** pruebas de
  interfaz en los dos temas. Y a mano, el mismo código en el mismo instante que tres líneas de
  Python.
- **De mirar una captura salió una corrección**, otra vez: la barra de la cuenta atrás cruzaba la
  tarjeta de lado a lado y se leía como un separador de sección. Ahora mide lo que miden las cifras.
- **Una prueba que fallaba una de cada varias veces, arreglada en vez de reintentada:** la del orden
  de la lista leía los nombres con `allInnerTexts` justo después de guardar, y guardar vuelve a pedir
  la lista. Contar tres no salvaba —ya eran tres antes—. Ahora se afirma sobre el localizador, que
  reintenta.
- **Y comprobado el mismo día, con los dos programas abiertos a la vez: el código es el mismo que el
  de Dashlane.** Era lo único que ninguna prueba de aquí podía contestar —los vectores dicen que el
  algoritmo está bien, no que la semilla importada sea la buena— y cierra el traslado de los segundos
  factores. Con eso, todo lo que hacía falta para sustituir a Dashlane **en el escritorio** está
  hecho; lo que queda no es una carencia de la bóveda, es la fase 2.

## 2026-09-09 · Los gestores, también en trazo

- **2.14.3.** Los cinco gestores de «Traer de otro gestor» llevan ya su glifo, en el mismo trazo
  monocromo que todo lo demás. Era lo único que quedaba con texto pelado al lado de dos controles con
  icono.
- **No son sus logotipos, y es a conciencia.** Nombrar un producto con el que se interopera es
  legítimo —el nombre está al lado, en texto, y es lo que de verdad identifica— pero calcar la marca
  de otra empresa dentro de nuestro binario es otra cosa. Son glifos **inspirados en su forma**: una
  D, un escudo, un ojal, un campo con puntos y una rueda partida en tres. Y a quince píxeles es
  además lo único que se lee: una marca real a esa escala es una mancha.
- **Una decisión que parecía un detalle y no lo es:** las pestañas de clase **sí** se quedan sin
  rótulo cuando la ventana se estrecha, y los gestores **no**. Una llave o una tarjeta se adivinan;
  cinco marcas ajenas sin su nombre al lado no las reconoce nadie. Hay una prueba que lo fija.
- Y el de Chrome salió mal al primer intento: los radios se salían del círculo y parecía un gráfico de
  tarta roto. **Se vio ampliando los glifos a setenta píxeles**, no en la interfaz, donde a quince
  solo se notaba que algo desentonaba.
- Verificado: `make comprobar` y **76 pruebas de interfaz**, dos tandas.

## 2026-09-09 · Y aun arreglado, no aparecía ninguno

- **2.14.2.** El cliente actualizó a la 2.14.1 —con el filtro ya corregido— y seguía sin ver un solo
  icono. Segundo fallo, distinto del primero y también mío.
- **El goteo guardaba y avisaba solo al terminar la tanda entera.** Diez segundos de espera más
  veinte entre cada uno son **casi cuatro minutos** antes de que se guardara nada, y quien cerraba la
  bóveda antes no se llevaba ninguno **ni siquiera de los ya descargados**. Ahora se guarda y se
  avisa **uno a uno**: cada icono que llega se queda y se ve.
- Y el ritmo, más razonable: tres segundos para empezar y cinco entre cada uno, veinticinco por
  sesión. Sigue sin ser una ráfaga —que es lo que la ADR quiere evitar— pero se ve avanzar.
- **Lo que de verdad hay que aprender de estos dos fallos seguidos:** las piezas estaban probadas una
  a una y **la tubería no lo estaba**. El descargador tenía ocho pruebas, el almacén cuatro, los
  frenos tres… y no había ni una que fuera de la bóveda al almacén pasando por la red. Ahora la hay,
  con su costura para inyectar un descargador y acortar los tiempos —sin eso costaría minutos y no se
  ejecutaría nunca—.
- De escribirla salieron dos cosas más: las pruebas del descargador usaban un servidor **en claro** y
  un ayudante que repetía lo que hace `De()` con otro esquema, así que **lo que se probaba era el
  ayudante**; ahora son servidores con TLS y se llama al camino de verdad. Y todo lo que devuelve el
  descargador es ya un `ErrNoHay` con el detalle detrás: para quien llama, «404», «no era una imagen»
  y «no contestó» son lo mismo.
- Verificado: `make comprobar`, todo con `-race`, **74 pruebas de interfaz**, y la medida contra doce
  dominios reales repetida —sigue en nueve—.

## 2026-09-09 · La descarga de iconos no funcionaba en absoluto

- **2.14.1.** El cliente actualizó y dijo que **ninguna entrada tenía icono**. Tenía razón, y no era
  que los sitios no dieran: **no se llegaba a pedir ni uno**.
- **La causa, y es de las buenas:** el filtro de direcciones privadas estaba en `DialContext`, que
  recibe la dirección **tal como se pidió** —o sea, el nombre sin resolver—. `ParseIP("github.com")`
  da nulo, la regla «si no se sabe qué es, no se va» se cumplía, y **se rechazaban todos los sitios
  del mundo** con el mensaje «github.com es una dirección de una red privada». El filtro vive ahora
  en `Control`, que corre **después** de resolver y recibe la IP de verdad.
- **Por qué las pruebas no lo vieron**, que es lo que hay que recordar: las que hablaban con un
  servidor llevaban el filtro aflojado, y la única que lo ejercitaba de verdad usaba `127.0.0.1`,
  que **sí** es una dirección y por eso se rechazaba bien. Pasaba por el motivo correcto y por la
  razón equivocada. La prueba nueva pide por un **nombre** y exige que el rechazo hable de la
  dirección resuelta.
- Se encontró en un minuto **probando el descargador contra doce dominios reales** desde aquí, que es
  algo que no se me había ocurrido hacer y que estaba a una prueba de usar y tirar.
- **Y con eso funcionando, medir cambió dos decisiones que estaban tomadas.** Con las tres rutas
  previstas salían **4 de 12**. Añadiendo `/favicon.ico` —leído como el contenedor que es— y un
  navegador de verdad en la cabecera —tres sitios contestaban 403— subió a 6. Y leyendo el **mapa de
  bits de 32 bits** que llevan dentro Google, Amazon y Netflix, a **9 de 12**. Las dos cosas estaban
  descartadas en la ADR por buenos argumentos; los datos las desmintieron y la ficha lo dice.
- Solo se lee la variante de 32 bits sin comprimir, que es la única que no necesita paletas ni
  descompresión, y la aritmética se comprueba contra el tamaño real antes de tocar un byte: son datos
  de un tercero.
- Verificado: `make comprobar`, todo con `-race`, **74 pruebas de interfaz** y siete nuevas en Go,
  entre ellas la de un ICO con números inventados que no puede tumbar el programa.

## 2026-09-09 · Los iconos de los sitios, y la segunda conexión

- **2.14.0**, segunda mitad de lo que pidió el cliente. Ahora cada entrada enseña el icono real del
  sitio, pedido **al propio sitio** y nunca a un intermediario, con el ajuste **encendido**, decidido
  por el cliente (ADR 0024).
- **Se le corrigió un dato antes de decidir, y era importante.** Al plantear las opciones se dijo que
  ir directo hacía que «el que se entera es el sitio». Eso se queda corto: el nombre viaja en claro
  en la consulta de DNS y en el saludo TLS, así que **quien mire la red ve la lista entera igual**.
  Lo que se gana yendo directo es no meter un tercero de confianza, que es una razón distinta. Está
  escrito así en la ventana, en `docs/seguridad.md` y en la ADR.
- Como viene encendido, **la ventana lo dice una vez** antes de que ocurra, con el «No, gracias» al
  lado. Es la costumbre de la ADR 0014: si se hace, se dice, y se deja apagar.
- **El grueso del trabajo no es bajar un PNG: es no fiarse de él.** El destino lo elige un CSV que
  alguien importó, así que hay filtro de direcciones privadas **en el momento de conectar** —el
  nombre no vale, cualquier dominio resuelve a lo que quiera—, tope de saltos, prohibición de bajar a
  texto claro, tope de bytes, la cabecera mirada **antes** de decodificar —un PNG de 30 KB puede
  declarar 30.000×30.000, que son 3,6 GB— y re-codificado propio, para que lo que se guarde no sean
  bytes de un tercero.
- **Los iconos van en un fichero satélite cifrado, no dentro de la bóveda.** Dentro habrían
  multiplicado por diez un fichero que se lee, se copia y se reescribe entero al confirmar **cada
  edición de una contraseña**, y habrían viajado por el puente en **cada tecla del buscador**. Y en
  claro no podían ir: la lista de dominios es justo lo que la bóveda oculta.
- **Dos cosas que estaban mal desde antes y que esto obligó a arreglar:** `ESFINGE_SIN_RED` solo la
  miraba la línea de comandos —la ventana no la consultaba nunca, así que quien la ponía apagaba
  media red— y **la bóveda no tenía cerrojo**, con dos gorrutinas ya tocándola. Las dos eran ventanas
  estrechas que nadie había pillado y que el trabajo de fondo volvía anchas.
- Y una que se decidió a conciencia: **al sitio no se le dice quién pregunta**. A GitHub se le manda
  «Esfinge/versión» porque es lo que se compara; a un sitio cualquiera sería contarle que quien
  pregunta usa este gestor, en esta versión, con los fallos que esa versión tenga.
- Verificado: `make comprobar`, todo el paquete de la bóveda con `-race`, **74 pruebas de interfaz** y
  quince nuevas en Go, entre ellas las ocho del descargador. `/favicon.ico` **no** está en la lista de
  rutas: la biblioteca estándar de Go no sabe decodificar ICO.
- **Lo que no se ha comprobado:** nada de esto se ha ejecutado contra sitios de verdad. Cuántos de los
  sesenta y cinco dan icono con solo tres rutas conocidas lo dirá el uso.

## 2026-09-09 · Cada entrada con su cuadro, y la lista ordenada

- **2.13.0**, primera mitad de lo que pidió el cliente: que cada entrada se reconozca sin leerla.
  Cuadro con la inicial y color propio, iconos de trazo en las pestañas, la clase al final de la
  fila **solo en «Todo»** —dentro de «Tarjetas» todas son tarjetas— y la lista ordenada.
- **Ocho tintes, generados en Go y medidos uno a uno.** Es el único color propio que entra en una
  pantalla de trabajo, y la ADR 0021 decía que ahí no entra ninguno; entra porque el problema
  cambió, con sesenta y cinco entradas dentro. La condición es la de siempre: **32 parejas nuevas
  en `make contraste`** —la letra sobre cada cuadro y cada cuadro contra la lista, en los dos
  temas—. Salen entre 8,7:1 y 11,3:1.
- El tinte lo elige el dominio con **FNV-1a y no con el hash del motor**: el color de un sitio tiene
  que ser el mismo mañana y en la otra máquina, o la lista cambia de colores sola y se lee como un
  fallo.
- **Y los emoji fuera.** `ICONO_TIPO` usaba 🔑📝💳🪪, que es exactamente lo que el comentario de
  `Icono` prohíbe desde que existe: «los emoji son de color y desentonan». Cuatro trazos nuevos con
  el mismo molde que los seis de la barra lateral, y `Icono` pasa a estar exportada.
- **Dos fallos que solo se vieron en la captura**, no en las pruebas: el selector de orden **se
  salía del panel** y quedaba cortado —ahora la fila se parte en dos antes que cortar un control— y
  **«Hacienda» salía con una «A»**, porque la letra se sacaba del dominio y no del nombre que se lee
  justo al lado. Ahora la letra sale del nombre y **el color del dominio**, que son dos cosas: el
  color identifica el sitio y la letra tiene que cuadrar con lo que se ve.
- **Y uno que encontró una prueba**: ordenar por «cambiada la última» salía en orden aleatorio,
  porque la fecha se guarda con precisión de segundo y una importación deja las sesenta y cinco
  entradas con la misma. Lleva desempate por nombre.
- Verificado: `make comprobar`, `make contraste` con las 32 parejas nuevas y **74 pruebas de
  interfaz** —cuatro más—, la tanda repetida dos veces.

## 2026-09-09 · La bóveda, separada por clases

- **2.12.8.** Con sesenta y cinco entradas dentro, el listado único deja de navegarse. Ahora hay
  cinco pestañas encima de la lista —Todo, Credenciales, Notas, Tarjetas e Identidades— y el
  buscador sigue valiendo dentro de cada una.
- **Las pestañas están siempre, aunque estén vacías.** Que la de tarjetas exista es lo que dice que
  se pueden guardar tarjetas; esconderla haría que la interfaz cambiara de forma según lo que hubiera
  dentro, que es peor que una pestaña vacía. Cuando lo está, dice **por qué** —«todavía no hay
  ninguna tarjeta»— en vez de un «no hay nada» que deja pensando si se ha roto algo.
- Dos detalles que salieron de mirarlo puesto: **«Nueva» crea de la clase que se esté mirando**
  —estando en Tarjetas, una tarjeta— y el pie cuenta las de la pestaña y el total, que son dos
  números distintos y los dos hacen falta.
- El filtro se aplica en la ventana y no en Go: la lista ya ha cruzado el puente entera —viene sin
  secretos— y volver a pedirla por cada pestaña sería un viaje para nada.
- Verificado: `make comprobar` y **70 pruebas de interfaz**, dos más, y la tanda repetida dos veces.
  La prueba del filtro comprueba las dos mitades: que cada pestaña enseña lo suyo **y esconde lo
  demás**, que es la que se olvida.

## 2026-09-09 · «¿Están todas?», contestado por el programa

- **2.12.7.** Después de importar, el cliente preguntó si en su `credentials.csv` había 65 entradas.
  No se podía saber: la respuesta estaba en un fichero de su Mac, y ni él ni yo teníamos forma de
  contestarla desde donde estábamos.
- **Eso es un hueco del programa, no de la pregunta.** Es la segunda vez que «¿me lo he traído todo?»
  se queda sin respuesta —la primera fue con los cinco ficheros de Dashlane—, y quien tiene el dato
  es justamente el que acaba de leer el CSV. Ahora la ventana dice cuántas filas traía el fichero,
  cuántas venían vacías y si la cuenta cierra.
- Contar las líneas por fuera no vale, y por eso lo tiene que decir él: **una nota con saltos de
  línea ocupa varias líneas y es una sola fila**. Hay una prueba con ese caso exacto.
- Verificado: `make comprobar` y **68 pruebas de interfaz**, la tanda repetida dos veces.

## 2026-09-09 · Reimportar duplicaba la bóveda entera

- **2.12.6.** El cliente pasó dos veces su `credentials.csv` y se encontró con **130 entradas donde
  había 65**. Los repetidos se marcaban —esa parte funcionaba— pero **se metían igual**, y marcar no
  sirve de nada cuando lo que hay que hacer es no meterlos.
- La regla de antes venía de un argumento correcto —«dos contraseñas distintas para la misma cuenta
  significan que una está mal, y adivinar cuál no es cosa de un importador»— aplicado donde no tocaba.
  Ese argumento vale para una cuenta **con otra contraseña**; para una entrada idéntica no hay nada
  que decidir. Ahora son dos preguntas distintas: si es la misma entrada no se mete, y si es la misma
  cuenta con otro secreto entra marcada.
- Con eso **pasar dos veces el mismo fichero no cambia nada**, que es la prueba que faltaba y que se
  echó de menos de la peor forma posible.
- **Y de perseguir una prueba frágil salió otro fallo de verdad**, que llevaba oculto detrás: las
  preferencias se leen más de una vez, y **una lectura pedida antes de un cambio puede llegar
  después**, traer lo viejo y aplicarlo encima; el cambio siguiente parte de ahí y borra el anterior.
  Se veía como que bajar el bloqueo a cinco minutos y acto seguido el portapapeles a diez dejaba el
  bloqueo otra vez en quince. La prueba lo enseñó cuatro veces sin que yo supiera leerlo hasta que
  puse a imprimir las peticiones y las respuestas en orden.
- La lección de método: **una prueba que falla una de cada cinco veces está diciendo algo**, y lo
  barato —subirle el tiempo de espera— es lo que la calla. Aquí decía dos cosas, y las dos eran del
  programa.
- Verificado: `make comprobar` y **68 pruebas de interfaz**, con la tanda entera repetida **seis
  veces seguidas** en verde.

## 2026-09-09 · Borrar la bóveda, y una negrita que partía los avisos

- **2.12.5.** Se puede borrar la bóveda desde el programa, que hasta ahora exigía ir al Finder y
  borrar dos ficheros a mano —y quien borraba solo el primero se dejaba una bóveda entera detrás, en
  el `.anterior`—.
- Está construida para costar: **pide la contraseña maestra**, ofrece exportar antes, necesita dos
  pulsaciones y va apartada con un filete de aviso. Y conviene ser honesto sobre qué protege la
  contraseña: **no de quien quiera hacer daño** —quien puede abrir Esfinge puede borrar el fichero
  desde el Finder— sino de un clic mal dado y de que lo haga quien no es el dueño con la bóveda
  abierta encima de la mesa. Es la misma razón por la que cambiar la maestra pide la de antes.
- Borra los dos ficheros **y los temporales**, que llevan una bóveda entera dentro. Hay una prueba
  que recorre el directorio y no deja pasar nada con «boveda» en el nombre.
- **Y de mirar una captura salió un fallo de CSS que llevaba desde el principio**: los avisos y las
  notas eran contenedores flexibles —para colocar el glifo delante— así que **un `<strong>` en medio
  de una frase se convertía en una columna aparte** y la frase se leía partida en trozos verticales.
  No se había notado mientras todos los avisos fueron texto pelado. Ahora es una sangría francesa,
  que es lo que se quería desde el principio, y hay una prueba que vigila que eso no vuelva a ser
  flexible.
- **Tres pruebas frágiles arregladas de verdad, no subiéndoles el tiempo de espera**: la de los
  plazos competía con la llamada que carga las preferencias —mientras está en vuelo la lista enseña
  su valor por defecto—, y la de pegar reintentaba comparando por igualdad, con lo que dos pegados
  dejaban el texto duplicado y la comparación no se cumplía nunca. Las dos fallaban unas veces sí y
  otras no, y ninguna era un fallo del programa.
- Verificado: `make comprobar` y **68 pruebas de interfaz**, con la tanda entera repetida tres veces
  seguidas en verde, que es lo que distingue arreglar una prueba frágil de esconderla.

## 2026-09-09 · Dashlane no exporta un CSV, exporta cinco

- **2.12.4.** El cliente importó `credentials.csv`, salieron 65 entradas y en Dashlane había más
  cosas. No había ningún error por medio: **lo que faltaba eran los otros cuatro ficheros**, y el
  importador los rechazaba enteros diciendo que no reconocía ninguna columna.
- **La causa no era que faltaran alias, era que faltaba distinguir la forma del fichero.** Una misma
  columna significa cosas distintas en cada uno: `number` es el número de una tarjeta en
  `payments.csv` y el de un pasaporte en `ids.csv`; `type` es la clase de tarjeta allí y la clase de
  documento aquí; `name` es el título de una cuenta en uno y el nombre de una persona en otro. Con
  una sola tabla de alias eso no se resuelve: se acierta en un fichero y se falla en el otro.
- Ahora `FormaDeLaCabecera` decide primero qué se está leyendo —por las columnas que **solo** salen
  en una clase de fichero— y cada forma tiene su tabla, que pisa a la común. Con eso entran
  credenciales, notas seguras, tarjetas y documentos, y el tipo de cada entrada se deduce **de los
  campos que vengan rellenos**, no de lo que diga el fichero de sí mismo.
- **Y de paso, dos cosas que estaban mal y no se veían:**
  - **Todas las tarjetas eran duplicadas entre sí.** La huella de una entrada era «sitio + usuario»,
    y una tarjeta no tiene ni lo uno ni lo otro: importar cinco marcaba cuatro como repetidas. Lo
    mismo con las notas seguras. Cada clase se identifica ahora por lo suyo, y una tarjeta escrita
    con espacios se reconoce como la misma que sin ellos.
  - **Lo exportado no volvía a entrar entero.** El CSV de salida solo llevaba los campos de una
    credencial. Ahora lleva todos y se reconoce como propio, porque una bóveda de la que no se puede
    salir del todo es una trampa a medias.
- **La ventana no decía nada de esto**, que es la mitad del fallo: ahora avisa de que algunos
  gestores exportan varios ficheros y hay que traerlos uno a uno. Y si aun así uno no se reconoce, el
  error **dice qué columnas traía**, para que añadirlo sea cosa de cinco minutos en vez de un
  callejón sin salida.
- **Un tercer fallo, encontrado por una prueba y no por una persona:** cambiar dos ajustes seguidos
  perdía el primero. Go recibe el objeto entero, así que cada cambio manda también lo que no se ha
  tocado; leyéndolo del estado de React, el segundo cambio parte del valor de antes porque entre uno
  y otro todavía no se ha vuelto a dibujar. En pantalla los dos se veían puestos. En un ajuste que
  apaga el bloqueo de la bóveda, eso no puede quedarse así.
- Verificado: `make comprobar`, **66 pruebas de interfaz** y siete pruebas nuevas del importador, con
  las cabeceras reales de los cinco ficheros de Dashlane.
- **Lo que sigue sin saberse:** si `personalinfo.csv` —direcciones, teléfonos, fechas de nacimiento—
  merece entrar. No son secretos, son datos de autorrelleno, y esa es una decisión de producto y no
  de importador.

## 2026-09-09 · Tres cosas que solo aparecen usando la aplicación

- **2.12.3: el diálogo de abrir no dejaba elegir ningún fichero en macOS.** El filtro «todos los
  ficheros» llevaba el patrón `*.*`, que es lo idiomático en Windows y ahí funciona. Wails le quita
  el `*.` de delante antes de pasárselo al `NSOpenPanel`, así que llegaba como **una extensión
  llamada literalmente `*`**, que no tiene ningún fichero: el panel se abría y estaba todo en gris.
  En macOS los filtros no son una lista desplegable, son la única lista que el panel acepta.
- **Estuvo así desde que existen los diálogos.** No se vio nunca porque en macOS los ficheros se
  arrastran a la ventana y ese camino no pasa por ahí; salió a la primera con importar de otro
  gestor, que es lo primero que no tiene arrastrar y soltar. Está anotado en `CLAUDE.md` junto a lo
  que sí se ha comprobado en el Mac, para que no vuelva a parecer que ese diálogo estaba visto.
- El arreglo: en macOS **no se manda ningún filtro** —y entonces Wails llama a
  `setAllowsOtherFileTypes:true`—; en Windows `*.*` y en GTK `*`, que ahí sí son listas desplegables.
  La regla vive en `filtrosPara`, que **toma el sistema como argumento** para poder comprobar los
  tres desde esta máquina; sin esa costura, la regla de macOS no se puede probar en ninguna parte.
- Y la segunda mitad, que es la lección: **un filtro nunca puede impedir elegir**. Un `.esf` puede
  ser un `.txt` con la línea `ESF1.…` dentro, y una exportación de contraseñas llega con la extensión
  que le dé la gana al gestor que la escribió. Hay una prueba que lo vigila para los tres sistemas.

## 2026-09-09 · Dos bugs del campo de la clave, contados por el cliente

- **2.12.1**, antes de que llegara a probar la bóveda. Los dos eran de la pantalla de cifrar y los
  dos llevaban versiones ahí.
- **Pegar una clave con ⌘V no activaba el botón de cifrar.** React mantiene su propio registro del
  valor de cada campo en un accesor **del elemento**: al hacer `campo.value = …` ese registro se pone
  al día antes de tiempo, y el evento `input` que se dispara después no le parece un cambio, así que
  no llama a `onChange`. La clave se veía puesta y para la aplicación el campo seguía vacío. Como los
  menús se construyen a mano, **⌘V pasa por `ordenes.ts`**, así que esto afectaba a todos los campos
  de la ventana.
- **La clave generada con «Generar una» no se podía copiar.** De un campo de contraseña el navegador
  se niega a copiar, a propósito y sin decirlo: `execCommand("copy")` devuelve que sí y el
  portapapeles se queda como estaba. Y esa clave es precisamente la que no está apuntada en ningún
  otro sitio. Ahora se copia por Go, que además arma el borrado pasado el plazo.
- **El campo de la clave tiene un ojo** para verla y volver a taparla, que es lo que pidió el
  cliente. Tapada de partida, siempre: quien teclea con alguien detrás no tiene que acordarse de
  esconderla primero. Destapada va en monoespaciada, para distinguir un cero de una O.
- **2.12.2**: ese ojo pasa a ir **dentro del campo**, a la derecha, en vez de ser un botón con rótulo
  encima. Lo pidió el cliente al verlo y tiene razón: fuera competía con «Generar una» por el mismo
  sitio y se leía como otra acción del formulario, cuando no es una acción sino una propiedad de lo
  que se está mirando. El icono lleva nombre accesible —«Ver la clave» / «Ocultar la clave»—, que es
  además por donde lo localiza la prueba: si alguien deja el dibujo sin nombre, se pone roja.
- **Lo que enseña esta pareja**: la prueba que había del menú ejercitaba «seleccionar todo» —lo fácil
  de mirar— y no pegar, que es lo que la gente hace todos los días. Las tres pruebas nuevas van por
  el camino de verdad, y la de pegar **se comprobó en rojo** quitando el arreglo antes de darla por
  buena: falla exactamente donde lo notó el cliente, con el valor en el campo y el botón apagado.
- Verificado: `make comprobar` y **66 pruebas de interfaz** en los dos temas, tres más.

## 2026-09-09 · La bóveda: Esfinge deja de ser un cifrador sin estado

- **2.12.0.** El cliente quiere sustituir Dashlane poco a poco. Se valoró entero —bóveda,
  autorrelleno, cuentas, servidor y compartir— y la conclusión fue que **eso no es ampliar Esfinge,
  es construir Dashlane**. Se hace la fase 1 y se para ahí: si la bóveda no se usa a diario, las
  otras tres no se empiezan.
- **Antes de nada, la fase 0: congelar el formato** (ADR 0022). El único test que decía congelar
  `ESF1` se miraba al espejo —ciframos y desciframos en el momento— así que un cambio coherente en
  los dos sentidos habría pasado en verde dejando de abrir lo ya emitido, en silencio. Ahora hay once
  vectores grabados una vez, tres rotos a propósito, y contenedores sellados **con el código de la
  1.5.0 de verdad**, sacado con `git archive`. Se comprobó que el test se pone rojo ante un cambio de
  ese tipo antes de darlo por bueno.
- **La bóveda no toca `internal/cripto`** (ADR 0023), y ésa es la decisión de la que cuelga todo lo
  demás: es un JSON legible cuyos campos cifrados son líneas `ESF1.` corrientes. La idea evidente
  —un contenedor cuyo contenido sea la bóveda— no vale, porque la clave de recuperación exige dos
  entradas independientes al mismo secreto y en la cabecera de 55 bytes solo cabe una sal. Lo que se
  gana: **los `.esf` y las claves ya emitidos siguen valiendo**, y las ranuras quedan como lista
  abierta para Touch ID o un servidor, sin migrar nada.
- La contraseña maestra **no cifra la bóveda**: cifra la clave que la cifra. Cambiarla es volver a
  envolver 32 bytes, y hay un test que comprueba que **el cuerpo queda byte a byte idéntico**.
- Piezas: escritura atómica con `fsync` en su propio paquete, importación de Dashlane, Bitwarden,
  1Password, LastPass y Chrome —por nombre de columna, no por posición—, exportación en claro para
  poder salir, bloqueo por inactividad, borrado del portapapeles, sección en la ventana, dos plazos
  en Ajustes y `esfinge boveda listar|ver|exportar`.
- **Tres fallos encontrados por el camino, y ninguno era de la bóveda:**
  - **Una conexión de eventos por oyente.** El navegador solo abre seis contra el mismo origen y un
    flujo de eventos no termina nunca: con el sexto oyente **toda llamada al puente se quedaba
    esperando para siempre**, sin error y sin petición en la red. Con cinco funcionaba. El síntoma
    fue un botón de copiar que no hacía nada, y costó encontrarlo porque no había nada que mirar.
  - **Un guardado a medias apagaba los dos relojes.** `GuardarPreferencias` recibe el objeto entero,
    así que un `{"buscarActualizaciones":true}` —que es lo que manda una prueba de hace versiones—
    dejaba los plazos a cero al deserializar; con el cero significando «nunca», eso apagaba el
    bloqueo de la bóveda en silencio. Ahora «nunca» es `-1` y el cero conserva lo que hubiera.
  - **Una errata en la clave de recuperación se contaba como «no abre».** El comentario prometía la
    distinción y el código se comía el error de la suma de control. La prueba que había le preguntaba
    a `Normalizar`, no al camino por el que pasa la persona.
- Y el servidor de desarrollo **aísla ya su carpeta de configuración**: sin eso, estas pruebas
  dejarían una bóveda con una contraseña que está escrita en el fichero de pruebas en la carpeta de
  verdad de quien desarrolla.
- Verificado: `make comprobar` con `-race`, `make contraste`, y **60 pruebas de interfaz** en los dos
  temas —diez más—. Medido y no estimado: 20.000 entradas se guardan en 92 ms y se abren en 276 ms.
- **Lo que no se ha comprobado, y es lo que importa ahora**: nada de la bóveda se ha usado con datos
  de verdad ni en un Mac.

## 2026-09-09 · La identidad entra en la ventana

- **2.11.0.** La aplicación no tenía una sola marca en ningún píxel, y ahora la tiene: lockup de
  Esfinge en la barra lateral, firma `▍ webcafeína` al fondo, la esfinge tenue en el historial vacío
  y la ficha de producto en Ajustes. **El acento pasa a ser el oro del tocado** en vez del azul del
  sistema (ADR 0021, que matiza la 0007).
- **Se midió antes de dibujar, y la medida decidió el diseño.** Blanco sobre el oro da 1,68:1 y no
  tiene arreglo: oscurecer el oro hasta que el blanco cumpla lo deja en un marrón. Piedra sobre oro
  da 8,38:1. De ahí la regla —**el oro rellena, la piedra escribe**— que resultó ser la gramática del
  propio icono: tocado dorado sobre placa oscura. La identidad no se le puso encima, se le sacó.
- **Un hallazgo que casi se cuela, y es el que más vale de la sesión.** `--relleno` servía para dos
  cosas que el azul cumplía y el oro no: rellenar superficies y dibujar líneas finas. El oro como
  línea sobre fondo claro da 1,37-1,68:1 y es invisible. **`make contraste` habría pasado en verde
  con el foco de los campos roto**, porque mide parejas de tokens y no sitios. Cuatro reglas pasaron
  a `--acento` y hay una prueba de interfaz que lo vigila.
- Un daño colateral que se vio mirando la captura, no razonando: **«Generar una» dejó de parecer un
  botón** al perder el azul. Lleva subrayado, que devuelve la señal sin gastar color.
- **La marca es una pieza nueva, no una copia**: `build/marca.svg`, la esfinge a trazo y en
  `currentColor`. Se probó maciza y era un borrón —en monocromo el rostro y el tocado se funden— y se
  probó con `evenodd` y salía una herradura. A trazo se lee, y rima con los iconos de la barra
  lateral. El grosor salió de mirarla a 18, 20, 24, 48 y 96 px.
- Verificado: `make contraste` con ocho parejas nuevas, dos tests de Go reescritos —uno afirma ahora
  que el blanco sobre el oro **no** llega, que es el supuesto que sostiene todo—, y **50 pruebas de
  interfaz** en los dos temas, seis de ellas nuevas. Capturas de la portada regeneradas.
- Dos fallos míos en las pruebas nuevas, los dos por leer demasiado pronto: `.focus()` no dispara
  `:focus-visible`, y el borde va con transición, así que hubo que medirlo con `poll`. Y el historial
  se carga al entrar, o sea que preguntar en el acto si «Vaciar» está activo es la trampa que este
  fichero ya había pisado dos veces.
- **2.11.1, con las seis correcciones que salieron de mirarlo puesto.** Ninguna se habría visto sin
  abrir la ventana, y una de ellas era un fallo de dibujo con causa exacta:
  - El lockup usaba **el mismo tamaño que las filas** de navegación y el nombre parecía una sección
    más. Ahora va al tamaño de título.
  - La firma pasa a `Webcafeína ▍ 2.11.1`: el glifo de la casa separa el nombre de la versión, que
    antes solo estaba en Ajustes.
  - **La fila de la barra lateral se hunde al pasar por encima, no se levanta.** Usaba
    `--boton-encima`, que aclara: correcto para un botón suelto, al revés para una barra lateral. De
    ahí `--barra-encima`, un color propio.
  - La casilla de Ajustes se dibuja entera: la del navegador va en azul del sistema, y `accent-color`
    tampoco sirve porque el tic lo pinta blanco y sobre el oro son 1,68:1.
  - **La silueta tenía una raya cruzando la cara**: el tramo `h246` del contorno del tocado, que
    relleno queda tapado por el rostro y a trazo se dibuja. Contorno abierto por abajo.
  - Y el ojal tocaba la barbilla: doce píxeles de separación que medio grosor de trazo —29— se comía
    entera. Bajado 40, y el `viewBox` ajustado al dibujo.
- **2.11.2, de preguntar si todo esto llegaba a Windows y a Linux.** Llegaba —lockup, firma, hover y
  marca son de los tres— **menos una cosa: la barra lateral de Windows se quedaba sin una gota de
  oro**, con la fila activa en gris y la barra de acento en piedra. La decisión original era correcta
  a medias: Fluent no rellena la selección, pero **la tiñe** con el acento diluido. De ahí
  `--relleno-tenue`, y ahora el oro entra como relleno mientras la señal la sigue dando la barra.
- Y una trampa de método: al forzar `data-sistema` desde una prueba para mirar los tres sistemas hay
  que **esperar a que la aplicación fije el suyo**, o su promesa lo sobrescribe y se acaba juzgando
  otro creyendo que es éste. Pasó, y la captura decía que el arreglo no funcionaba.
- **Queda por juzgar con el ojo**: la pastilla dorada de la fila activa, que es lo más visible, y si
  el ámbar de los avisos se estorba con el oro. Medido no es visto — y estas siete correcciones lo
  demuestran.

## 2026-09-09 · La banda sale sola

- **Confirmado en el Mac: la banda de versión nueva aparece con la ventana abierta**, sin reiniciar y
  sin tocar nada. Es la prueba buena del reloj de la 2.10.4, y la que no se podía hacer aquí: una
  comprobación que ocurre una vez al día no se observa en una compilación en verde.
- Con eso se cierra un frente que llevaba abierto desde la 2.1.0 **sin que nadie lo supiera**: la
  ficha decía «comprueba una vez al día» y lo implementado era «comprueba al arrancar». La ADR 0014
  ya lleva su corrección y ahora también su verificación.
- De paso, dos frases de `CLAUDE.md` que se habían quedado atrás: seguían dando por no comprobado el
  icono del `.esf` en el Finder, visto el día anterior.
- **Queda una sola cosa en todo el proyecto**, y solo la puede hacer el humano: abrir la aplicación en
  Windows y en GNOME de verdad, y mirar ahí la estructura de cada sistema y el icono de los `.esf`.

## 2026-09-08 · El aviso de versión nueva no llegaba nunca

- **2.10.4, y salió de una confusión de nombres.** El cliente llevaba toda la sesión diciendo que «no
  salta el aviso», y yo lo entendí como el de Gatekeeper. Al explicarle qué era Gatekeeper, aclaró:
  se refería a **la banda de versión nueva**, que no le había salido jamás.
- **El fallo era real.** `comprobarAlArrancar` la llamaba `Arrancar` una sola vez y **no había ningún
  reloj en todo el código**: solo se comprobaba al abrir la ventana. Quien deja Esfinge abierta —lo
  normal en una herramienta así— no se enteraba nunca. La portada y la ADR 0014 decían «comprueba una
  vez al día»; lo que hacía era «comprueba al arrancar, y como mucho una vez al día». Esa frase la
  escribí yo y no era cierta.
- Ahora `vigilar` deja un reloj que se asoma cada hora y aplica **la misma puerta de las 24 horas**,
  así que el techo de una petición al día no se mueve: asomarse a menudo no es preguntar a menudo.
- **Dos fallos míos los encontraron las pruebas, no yo.** Preguntar con `TocaMirar` y anotar al volver
  de la red deja el hueco de toda la petición en medio: con el reloj, cuatro comprobaciones donde
  debía haber una. De ahí `ReservarComprobacion`, que decide y anota **sin soltar el cerrojo**. Y al
  cerrar la ventana el reloj seguía: cuando las dos ramas de un `select` están listas Go elige al
  azar, así que el bucle vuelve a mirar `ctx.Err()` antes de trabajar.
- Verificado: tres pruebas nuevas con `-race` —avisa sin reiniciar, respeta el techo diario, se para
  con la ventana—, toda la suite con `-race`, y las 38 de interfaz.
- **La lección, que es la de la sesión entera por tercera vez:** esto lo encontró el cliente usando la
  aplicación, no una prueba ni una lectura del código. Las pruebas cubrían el arranque, que era
  justamente el único caso que funcionaba.

**Estado al cerrar:** 2.10.4 publicada. Nada a medias en el código y ningún frente abierto de los que
venían de atrás. Queda **una sola comprobación**, y solo la puede hacer el humano: abrir la
aplicación en Windows y en GNOME de verdad, y mirar ahí la estructura de cada sistema y el icono de
los `.esf`.

**Lo que se llevó esta sesión, y vale más que las versiones:** tres veces se dio por bueno algo que
no se había comprobado, y las tres se cayeron en cuanto el cliente miró, preguntó o usó la
aplicación.

1. Que macOS baja el emblema de los documentos a la mitad inferior. Lo corrigió él al ver el icono
   puesto: caía 124 px por debajo del centro.
2. Que el icono del documento llegaría solo a los tres sistemas. Lo destapó su pregunta de si valía
   para Windows y Linux; sin ella, el fallo quedaba arreglado en macOS y vivo en Linux.
3. Que la comprobación de actualizaciones era «una vez al día». Era «al arrancar», y la frase la
   había escrito yo en la portada y en la ADR 0014.

Ninguna de las tres la encontró una prueba ni una lectura del código. Y la tercera es la que más
duele, porque **las pruebas cubrían el arranque, que era justamente el único caso que funcionaba**:
la prueba confirmaba la parte buena y no preguntaba por el resto.

## 2026-09-08 · El icono del documento, y Gatekeeper respondido

- **2.10.1.** Dos frentes que llevaban semanas como «sin comprobar», y uno de los dos escondía un
  fallo.
- **El icono del `.esf` no faltaba: era el de la aplicación.** `build/esf.png` resultó ser una copia
  **byte a byte** de `build/appicon.png`, así que el Finder sí enseñaba un icono propio… el del
  programa. Un documento cifrado y la aplicación que lo abre se veían igual. Es el mismo error que ya
  se corrigió en el icono del volumen del DMG, cometido dos veces.
- Ahora lo dibuja `build/documento.svg`, con la forma del sistema: hoja vertical, esquina de arriba a
  la derecha doblada con el dorso del papel a la vista, y la marca sobre una placa oscura. **Con el
  logo tal cual y no en negativo**, que fue la decisión al dibujar el disco.
- Un ajuste tras mirarlo: la placa ocupaba dos tercios del ancho y el papel casi no se veía, con lo
  que volvía a parecer el icono de la aplicación. Bajada a poco más de la mitad. **Lo que dice
  «documento» es el papel, no el emblema.** Comprobado a 16, 32, 48, 64 y 128 px.
- **Verificado sin Mac, abriendo el artefacto**: en el paquete, `esf.icns` (270.907 bytes) y
  `iconfile.icns` (113.518 bytes) ya son ficheros distintos, y el `Info.plist` declara la extensión,
  el nombre, `CFBundleTypeIconFile: esf` y el rol. Que el Finder lo enseñe ya es cosa del humano.
- **Gatekeeper no salta al actualizarse desde dentro**, confirmado tras varias actualizaciones de
  verdad. Confirma el razonamiento de la ADR 0016: la cuarentena la pone quien descarga, y aquí
  descarga Go. No hubo nada que quitar del LÉEME —ya acotaba el aviso a la primera vez—; lo que
  faltaba era decir lo contrario, que las actualizaciones no vuelven a preguntar. La deuda baja de
  Media a Baja.
- **Comprobado en el Mac: el Finder lo enseña**, y sin forzar la caché de LaunchServices. Pero de
  verlo puesto salió una corrección, la **2.10.2**: la placa estaba centrada en y=636 y la hoja tiene
  su centro en 512, así que caía 124 px baja. La había bajado a propósito, dando por hecho que macOS
  pone el emblema en la mitad inferior de los documentos; no era cierto, y mirándolo se notaba.
  Centrada, quedan 282 px de margen arriba y abajo.
- **2.10.3, de preguntar si el icono también valía para Windows y Linux.** En Windows sí, y solo, y
  no había nada que hacer: Wails genera `build/windows/esf.ico` desde el mismo `build/esf.png` y su
  plantilla NSIS lo copia al directorio de instalación y registra ahí la asociación. Además no está
  en git, así que se regenera en cada compilación y no puede quedarse viejo.
- **En Linux no llegaba.** `packageApplicationForLinux` de Wails **devuelve `nil`**: allí las
  asociaciones las pone nuestro `.deb`, y `esfinge-mime.xml` apuntaba a `<icon name="esfinge"/>`, que
  es el de la aplicación. O sea, el mismo fallo recién corregido en macOS, vivo en el otro sistema.
  Ahora el paquete instala `application-x-esfinge.png` en `hicolor/<tamaño>/mimetypes/` —por nombre y
  carpeta, que es como lo busca el escritorio— y el XML apunta ahí.
- Verificado sin escritorio Linux, con `dpkg -c` sobre el `.deb` publicado: los ocho tamaños de
  `application-x-esfinge.png` están en `mimetypes/`, y el `esfinge.xml` que los nombra también.

## 2026-09-08 · La red para lo que no se puede probar aquí

- **`compilar.yml` acepta pedir compilación con inspector**: una entrada booleana en el disparador
  manual que se traduce en `wails build -devtools`
  (`gh workflow run compilar.yml -f inspector=true`). Es lo último que quedaba de la deuda que dejó
  el vidrio: adivinar en un sistema que no se puede ejecutar aquí costó tres versiones y una
  aplicación que no arrancaba.
- **Marcada por tres sitios para que no se confunda con una normal**: el artefacto sale como
  `-CON-INSPECTOR`, dura siete días en vez de treinta, y la versión lleva sufijo. Lo del sufijo no es
  cosmético: una versión que no son tres números hace que la comprobación de actualizaciones se calle
  —está escrito así a propósito en `internal/actualizacion`—, que es justo lo que quiere una
  compilación de diagnóstico. Al dispararse por etiqueta `inputs` viene vacío, así que una
  publicación no puede salir con inspector; y publicar va por `publicar.yml`, que ni tiene la entrada.
- Leyendo el código de Wails antes de escribir: el flag `-devtools` solo añade la etiqueta del mismo
  nombre, y en macOS imprime un aviso de que el paquete usa APIs privadas y no pasaría la App Store.
  No publicamos ahí, pero es una razón más para que no se confunda con un paquete de publicación.
- **Verificado disparándola de verdad**, no solo validando el YAML: una red de seguridad sin probar
  no es una red.
- De paso, se pusieron al día los documentos vivos: varias entradas llevaban `2026-09-08` cuando se
  escribieron el 7 —el git lo confirma—, y `deuda.md` tenía tres apuntes que los hechos ya
  desmentían: que la aplicación nunca se hubiera ejecutado en un escritorio, que no hubiera barra de
  menús propia, y que la derivación por fichero siguiera pendiente cuando se aceptó y lo que se hizo
  fue paralelizar.

## 2026-09-07 · El vidrio, resuelto leyendo el código de Wails en vez de adivinando

- **2.9.2**: revertido entero el diagnóstico de la 2.9.1, que cerraba la aplicación al arrancar.
  Publicada y confirmada por el cliente: «ya arranca». **Restaurar la herramienta fue primero**; el
  porqué, después.
- **2.10.0, y la causa del gris de tres versiones.** El código de Wails está en el caché de módulos de
  esta máquina, y en `internal/frontend/desktop/darwin/WailsContext.m` se lee que crea el
  `NSVisualEffectView`, le pone `setBlendingMode` y `setState`… y **nunca `setMaterial`**. Se queda
  con `NSVisualEffectMaterialAppearanceBased`, obsoleto desde macOS 10.14 y que hoy se dibuja plano.
  Había vidrio y estaba desenfocando nada.
- **Y encima lo tapábamos.** La barra lateral pintaba un tinte por delante del material, cuyo alfa se
  había bajado dos veces (0,82 → 0,55) persiguiendo el síntoma. Retirado: en una barra lateral de
  macOS el material *es* el fondo. `alfaDelVidrio` y `--barra-vidrio` ya no existen.
- Verificado aquí: `make comprobar`, `make contraste` en AA, cruce a darwin sin cgo y **38 pruebas de
  interfaz** en los dos temas —dos nuevas: que bajo vidrio `.lateral` queda transparente y `.zona` no—.
  El Objective-C, como siempre, solo lo comprueba el trabajo de macOS, **y eso solo dice que compila**.
- De paso: Playwright se había actualizado a 1.63 con `^`, y pedía un navegador que no estaba en el
  caché. Las 40 pruebas fallaban en 3 ms por eso, no por el cambio. Descargado el que toca.
- **Comprobado en el Mac: «ahora sí se ve».** El desenfoque pareció excesivo a primera vista, pero
  puesto al lado de la barra lateral del Finder **se ve igual**: es el estándar de macOS 26. Como el
  radio del desenfoque no es ajustable —lo fija el material—, comparar con una aplicación de Apple era
  la única forma de distinguir «nos hemos pasado» de «esto es el sistema». No se tocó nada.
- **La lección, que costó tres versiones y una aplicación rota:** las tres veces deduje la causa
  razonando sobre lo que Wails «debería» hacer en una plataforma que no puedo ejecutar aquí. Su código
  estaba todo el tiempo en `~/go/pkg/mod/`, y la causa se leyó en dos minutos el día que fui a mirar.
  **Leer la biblioteca va antes que razonar sobre ella.**
- Queda anotado, ya sin urgencia, en `docs/deuda.md` y con su forma concreta en `siguiente.md`
  (Media): darle a `compilar.yml` una entrada `workflow_dispatch` para pedir `wails build -devtools`.
  El siguiente problema de macOS que no se reproduzca aquí lo agradecerá.
- **Al cerrar se puso al día `siguiente.md`**, que se había quedado atrás: se cerraron la barra de
  menús, el montaje del DMG y el reemplazo automático del binario —que además estaba **mal
  descartado**, porque se dio por hecho que exigía firmar con Apple y no tiene nada que ver (ADR
  0016)—, y se añadieron el vidrio y las estructuras de Windows y GNOME pendientes de ver en máquinas
  de verdad.

**Estado al cerrar:** 2.10.0 publicada e instalada por el cliente, sin nada a medias en el código y
sin frentes abiertos de los que venían de atrás. Lo que espera son comprobaciones suyas, ninguna
bloqueante.

## 2026-09-07 · Vidrio, carpetas recordadas y tandas en paralelo

- **2.5.0**, tres cosas que llevaban días anotadas en `siguiente.md` y no dependían de nadie.
- **El vidrio del sistema** en la barra y el pie, con la zona de trabajo opaca (ADR 0017). Lo que no
  era evidente: pedirlo hace que el fondo lo tenga que pintar el CSS, y donde no hay vidrio —Linux,
  o un Windows sin Mica— un `body` transparente no enseña el escritorio, enseña un agujero. De ahí
  el atributo `data-vidrio` y una prueba que vigila que sin él nada cambia.
- El tinte se ajustó **mirando**: se simuló la ventana con un degradado saturado detrás y a 0,72 el
  texto apagado del pie se lavaba. Subido a 0,82. La simulación no tiene el desenfoque del sistema,
  así que es un caso peor que el real.
- **Los diálogos recuerdan su carpeta**, una para abrir y otra para guardar. Con una trampa que
  habría dejado el diálogo sin abrir: Wails **falla la llamada entera** si el directorio por defecto
  ya no existe, así que se comprueba antes de proponerlo.
- **Las tandas, en paralelo** con tope de la mitad de los núcleos, máximo cuatro (ADR 0018). Medido
  antes y después en la misma máquina: **veinte ficheros de 4,42 s a 1,29 s**. El tope no es
  prudencia vaga: cada derivación ya usa cuatro hilos y 64 MiB por dentro.
- Verificado: `make comprobar`, `make contraste`, **`go test -race` sobre todo**, que aquí importa
  porque es la primera vez que se cifra desde varias gorrutinas, y 26 pruebas de interfaz en los dos
  temas.
- **2.5.1**, al probarlo: el vidrio **no se notaba**. La cañería estaba bien —Wails mete un
  `NSVisualEffectView` detrás de la ventana—; el error fue calibrar el tinte contra una simulación
  sin desenfoque. macOS no enseña el escritorio, enseña un material ya suavizado, así que dejar pasar
  el 18 % de eso es no tener efecto. Bajado a 0,55.
- Y Ajustes pasa a decir si la ventana usa el vidrio del sistema: la primera vez no había forma de
  distinguir «no llega la señal» de «el tinte tapa demasiado», y eso costó una versión.
- **2.5.2, y aquí estaba el fallo de verdad**: seguía sin verse, «solo un gris». Ese gris plano es la
  pinta exacta de un `NSVisualEffectView` cuya ventana sigue siendo opaca. Wails crea el efecto con
  mezcla «BehindWindow» pero **nunca pone la ventana como no opaca**, y una `NSWindow` opaca compone
  como opaca aunque su color tenga alfa cero. Se remata desde `vidrio_darwin.go` con cgo, junto con
  el `underPageBackgroundColor` del `WKWebView`, que desde macOS 12 tapa igual.
- Lección: bajar el tinte dos veces sin entender el síntoma era el camino equivocado. El «gris plano»
  no era un tinte de más, era el material sin nada que mezclar.

## 2026-09-07 · Cambiar de sección deja de borrar lo escrito

- **2.9.0**, y era la deuda que dejó la versión anterior: cada sección se desmontaba al salir, así
  que escribir el secreto, ir a Generar a por una clave y volver dejaba el campo vacío. Justo el
  camino que la propia aplicación propone desde que existe «Usar como clave».
- Ahora cada sección **se monta la primera vez que se visita y luego se esconde**. Montarlas todas de
  golpe habría sido más simple y peor: Generar saca una contraseña nada más montarse, y una
  herramienta que cifra no debería fabricar un secreto que nadie ha pedido por si acaso.
- Tres cosas que arrastró el cambio, y ninguna era evidente:
  - **Los identificadores de los campos** pasan a llevar el nombre de la pantalla. Con cifrar y
    descifrar montadas a la vez, dos `id="clave"` dejan la etiqueta apuntando a cualquiera.
  - **`hidden` no esconde nada por sí solo** aquí: el `display: flex` de `.panel` le gana por ser de
    autor. Hace falta un `display: none !important`.
  - **Lo que se cargaba al montarse hay que recargarlo al entrar.** El historial enseñaba lo que
    había la primera vez que se miró, no lo recién cifrado.
- Las pruebas costaron más que el cambio, y por una razón que conviene recordar: **los paneles
  escondidos siguen en el DOM**, así que cualquier selector por clase encontraba dos. Van acotados
  con `:visible`.
- Dos pruebas propias resultaron mentirosas y se rehicieron: una contaba el historial **antes de que
  cargara** —veía cero y daba por hecho un vaciado que no había ocurrido— y otra leía la contraseña
  generada mientras React montaba los efectos dos veces en desarrollo, comparando la primera contra
  la segunda.
- Verificado: 36 pruebas en los dos temas, tres tandas seguidas, **y comprobado en el Mac**: lo
  escrito sobrevive al cambiar de sección.

## 2026-09-07 · La contraseña generada, usable como clave

- **2.8.0**: en Generar aparece «Usar como clave», que lleva a Cifrar con la contraseña puesta y de
  paso la copia; y en Cifrar, un «Generar una» junto al campo de la clave. Nada de esto toca Go: las
  dos llamadas ya existían.
- **Lo que mandó el diseño fue el riesgo**, no la comodidad. Una clave generada al azar no se
  recuerda, así que cuando la clave viene del generador el aviso de Cifrar **cambia de texto** y dice
  que esa clave no está guardada en ninguna parte. **Sustituye al genérico en vez de sumarse**: dos
  avisos diciendo lo mismo se leen menos que uno, y además hay una prueba que exige que haya
  exactamente uno.
- **Encontrado de paso, y es anterior a este cambio**: cambiar de sección borra lo escrito, porque
  cada panel se desmonta al salir. Se nota justo aquí —lo natural es escribir el secreto y luego ir a
  por la clave— pero pasaba igual antes. Comprobado volviendo atrás el código y midiéndolo. A la
  deuda.

## 2026-09-07 · El icono del disco montado

- **2.7.1**: el volumen del DMG usaba el icono de la aplicación, así que el disco montado y lo que
  hay dentro se veían **exactamente igual** —en la barra lateral del Finder no había forma de
  distinguirlos—. Ahora es un disco con la marca encima.
- El `.icns` se arma en el trabajo de macOS con `iconutil`, que solo existe allí; aquí se rasterizan
  los PNG del `.iconset` con `make icono`, y el guion vuelve al icono de antes si algo falla.
- Los nombres de los ficheros del `.iconset` los impone `iconutil`: si falta uno o se llama distinto,
  se niega a construir el fichero.
- **2.7.2, con dos correcciones del humano mirando su Mac**: el disco estaba **apaisado** y los del
  sistema van **de pie**; y la marca repintada en dorado sobre gris quedaba desvaída, así que va el
  icono de la aplicación **tal cual**, que lleva su propio fondo oscuro y se sostiene contra la cara
  clara del disco. Buscar la forma en la web no sirvió —los resultados hablan de iconos de
  aplicación, no de volúmenes—: lo resolvió quien tenía el sistema delante.
- **2.7.3, y aquí estaba lo de fondo**: con capturas de discos de verdad —una unidad del sistema y
  los volúmenes de FUSE y de Affinity— se vio que **un disco no se dibuja de frente**. Va en
  perspectiva, mirado desde arriba: carcasa que se estrecha hacia el fondo, placa en color con el
  logo grande arriba, banda con su piloto abajo. Y casi cuadrado, no alargado.
- Tres intentos: apaisado, vertical y plano, y por fin en perspectiva. Los dos primeros salieron de
  imaginar cómo era; el tercero, de mirar tres discos de verdad. La diferencia entre uno y otro
  método está en el resultado.
- **2.7.4**: preguntado si el disco valía también para Windows y Linux, la respuesta es que no —el
  icono de volumen existe porque en macOS se **monta** un disco, y ni el instalador de Windows ni el
  `.deb` montan nada—, pero de mirarlo salió una carencia de verdad: el `.deb` instalaba **un solo
  tamaño de icono**, el de 512. Ahora van los ocho del tema hicolor. En Windows no había nada que
  arreglar: Wails ya genera el `icon.ico` del instalador desde `appicon.png`.

## 2026-09-07 · Windows y GNOME, cada uno a lo suyo

- **2.7.0**: los tres sistemas tienen ya su estructura. La de fondo es la misma —navegación a un
  lado, contenido al otro, que es como se organizan los tres escritorios modernos— y lo que cambia
  son las formas, las densidades y quién dibuja el marco (ADR 0020).
- **El marco lo dibuja el sistema** en Windows y Linux; solo macOS se queda sin barra de título.
  Hacerlo a mano en los tres se parecería más, pero cerrar, maximizar y redimensionar pasarían a ser
  código nuestro y **aquí no hay dónde probarlo**.
- Windows lleva el panel de Fluent, con **la barra de acento a la izquierda de la fila activa**, que
  es lo que distingue un `NavigationView` de una barra lateral cualquiera. Linux va a lo GNOME:
  título centrado en negrita con su línea debajo.
- Aparece `App.Plataforma()` y un `data-sistema` en la raíz, igual que el `data-vidrio`. Con eso, el
  CSS de cada sistema cuelga de un sitio y no se mezcla.
- **Corregido un error que había escrito en la 0017**: dije que Wails no ofrecía translucidez en
  Linux, y sí la ofrece. No se usa por otra razón —sin desenfoque del compositor, la transparencia de
  GTK enseña el escritorio a pelo— pero la ficha decía algo falso.
- Verificado: 28 pruebas en los dos temas, dos tandas seguidas —y ahora ejercitan la variante de
  GNOME, porque el servidor de desarrollo corre en Linux—, más las tres variantes miradas una a una.
  **Sin comprobar**: Windows y GNOME de verdad.

## 2026-09-07 · La estructura de una aplicación de macOS

- **2.6.0**: la ventana deja de ser una página web dentro de un marco. Barra lateral con la
  navegación, título en la barra de herramientas, formularios en tarjetas agrupadas y sin barra de
  título propia —los semáforos caen sobre la barra lateral, como en Finder— (ADR 0019).
- **Las medidas no se inventaron.** El humano dejó cuatro capturas de macOS 26 en `referencias/`, y
  de ahí salen: los semáforos miden 12 pt clavados, así que sirven de regla para sacar la escala de
  cualquier captura. Medido: barra lateral **224,6 pt**, paso entre filas **38,5 pt**, semáforos a
  **21 pt** del borde. Esa técnica vale para cualquier captura futura.
- Dos cosas se vieron al primer render y no antes: las filas de la barra lateral salían con una
  **línea separadora** que era la sombra del botón de acción heredada, y los **emoji de color**
  desentonaban —el sistema usa trazo monocromo—. Los iconos se dibujan ahora en SVG, que además
  esquiva lo de los SF Symbols, que no se pueden detectar desde CSS.
- En las pruebas apareció una colisión nueva: **«Cifrar» nombra a la vez la sección y el botón que
  cifra**, así que los selectores se acotan a `.lateral` o a `.contenido`.
- Verificado: 26 pruebas de interfaz actualizadas y en verde en los dos temas, dos tandas seguidas;
  `make comprobar` y `make contraste`. Capturas de la portada rehechas.
- **2.6.1**, con lo primero que dijo el Mac: el título se veía con fondo y el resaltado del ratón
  pisaba la fila activa.
  - Lo del fondo no era CSS sino macOS: `TitleBarHiddenInset` activa `UseToolbar` y el sistema dibuja
    **su propia banda** justo donde va nuestro título. Con `TitleBarHidden` desaparece.
  - Lo del hover era un **empate de especificidad**: `.lateral button` pesa lo mismo que la regla
    general de `button:hover`, que va más abajo en el fichero y por eso ganaba. Los selectores llevan
    ahora `nav` para desempatar, y tiene prueba: esos empates vuelven solos en cuanto alguien añade
    una regla al final.
  - De paso, la prueba del interruptor de Ajustes **se prepara su propio punto de partida**. Daba por
    hecho que arrancaba encendido, y el fichero de preferencias del servidor de desarrollo es de
    verdad: una tanda interrumpida lo dejaba apagado y a partir de ahí fallaba siempre.
- **2.6.2**: el fondo del título seguía ahí, y esta vez sí era CSS mío. Bajo el vidrio, **lo que no
  declara fondo se vuelve transparente y enseña el material**; la barra de herramientas se había
  quedado sin declararlo al reestructurar, así que se veía una banda encima del contenido. El fondo
  pasa a la columna entera.
- De paso, el reparto del vidrio se rehace por columnas: **el material va en la barra lateral**, que
  es donde lo pone macOS, y la zona de trabajo se queda opaca. Puede que además resuelva lo de que el
  vidrio no se apreciaba: la barra lateral es una superficie grande, y hasta ahora el material solo
  tenía dos franjas finas donde asomar.
- **Sin comprobar, y es lo que decide lo siguiente**: cómo queda en un Mac. De eso depende si Windows
  y Linux se hacen igual.

## 2026-09-07 · Lo que dijo el Mac

- **Copiar y pegar funcionan** con los atajos de ⌘. Era el trozo con más riesgo de todo lo escrito
  el día anterior: al construir los menús a mano (ADR 0015) se perdieron los selectores nativos y
  esas acciones pasan por código propio, con el pegar repartido entre Go —que lee el portapapeles— y
  la interfaz —que coloca el texto en el cursor—.
- Queda abierto lo del aviso de Gatekeeper al actualizarse desde dentro.

## 2026-09-07 · Cierre de la jornada

De la 2.0.3 a la **2.4.0** en una sesión, todas publicadas y todas con su ficha cuando la decisión lo
merecía. El orden en que salieron cuenta bien lo que pasó: primero la distribución, luego enterarse
de que hay versión nueva, luego traérsela, luego instalarla sin que nadie arrastre nada, y por el
camino dos cosas que se daban por cerradas y no lo estaban.

**Lo que se corrigió de decisiones anteriores**, que es lo que más vale conservar:

- La **0014** daba por hecho que reemplazarse a sí misma exige firmar con Apple. No es cierto: la
  firma evita el aviso de Gatekeeper, no habilita el reemplazo. Lo arregla la **0016**.
- La **2.0.1** dio por cerrado el doble clic en un `.esf` porque enganchó `Mac.OnFileOpen`. Estaba a
  medias: nadie escuchaba el evento. Cerrado en la **2.3.1**.
- El `SHA256SUMS` publicado tuvo **dos fallos seguidos**: primero solo cubría los binarios de la
  línea de comandos, y luego se incluía a sí mismo con un resumen calculado a medio escribir.

**Al volver, lo primero es leer las preguntas abiertas de `estado.md`**: hay dos comprobaciones que
solo puede hacer el humano en su Mac —copiar y pegar con los menús nuevos, y si el aviso de
Gatekeeper desaparece al actualizarse desde dentro— y lo que venga después depende de lo que salga
de ahí.

## 2026-09-07 · Un .esf se abre en la pantalla que le toca

- **2.4.0**: abrir un `.esf` llevaba siempre a la pantalla de ficheros, y eso es un lío cuando lo que
  lleva dentro es un texto: ahí lo que se quiere ver es el secreto, no otro fichero al lado.
- Un `.esf` puede ser dos cosas y la extensión no lo dice: un fichero cifrado, o la línea `ESF1.…`
  que sale de cifrar un texto y que alguien guardó. **Los dos empiezan por la misma magia**; lo que
  los separa es el byte siguiente —la versión en el binario, el punto en el de texto—. De ahí sale
  `cripto.FormaDe`, que es donde tiene que vivir porque es el formato quien lo sabe.
- `AperturaDe` mira dentro y decide la pantalla. Con varios ficheros van todos como ficheros: en la
  pantalla de texto no cabe más que uno y elegir cuál sería adivinar.
- Verificado: seis casos de la detección de formato, cinco de la apertura, y dos pruebas de interfaz
  —una fabrica un `.esf` de texto de verdad, cifrando y guardando, y comprueba que al abrirlo sale
  en la pantalla de texto y se descifra desde ahí—. 24 pruebas de interfaz en los dos temas, dos
  tandas seguidas.

## 2026-09-07 · El doble clic en un .esf, arreglado de verdad

- **2.3.1**: la 2.0.1 dio por cerrado el doble clic en un `.esf` porque enganchó `Mac.OnFileOpen`.
  Estaba a medias: el evento se emitía y **la interfaz no lo escuchaba**. Con la ventana ya abierta
  el doble clic no hacía nada, y al abrir la aplicación con un fichero había una carrera —si la
  ventana preguntaba antes de que macOS entregara el fichero, se perdía—.
- Son dos momentos distintos y hay que tratarlos distinto: lo que llega **antes** de que haya alguien
  escuchando se guarda, y lo que llega **después** se avisa. Y la interfaz **se suscribe antes de
  preguntar**, que al revés deja el hueco por el que se colaba el fallo.
- De paso: varios ficheros a la vez —macOS manda un evento por cada uno— y la pantalla de descifrar
  se rehace si llega otro con ella ya abierta.
- Verificado: cuatro pruebas de Go de los dos momentos, con `-race`, y una de interfaz que recorre el
  camino entero. Una prueba anterior dependía del orden —el servidor de desarrollo es uno solo y se
  acuerda de la novedad—, y se ha quitado esa dependencia; tres tandas seguidas en verde.
- **Sin comprobar**: si el Finder enseña el icono propio del documento. Anotado en la deuda.

## 2026-09-07 · Actualizarse de verdad, sin arrastrar nada

- Probada la 2.2.0 en el Mac: la descarga va, pero al instalar salía la ventana de arrastrar a
  Aplicaciones. Es decir, el trabajo se lo acababa haciendo el usuario, que es lo que se quería
  quitar.
- **La 0014 estaba mal en un punto y hay que decirlo**: daba por hecho que reemplazarse exige firmar
  con Apple. No es cierto. La firma evita el aviso de Gatekeeper; el reemplazo solo necesita permiso
  de escritura donde vive la aplicación y hacer el cambiazo desde fuera del proceso. Corregido en la
  0016.
- **2.3.0**: Esfinge se sustituye y se reinicia sola. Lo hace un guion que ella escribe, lanza fuera
  de su grupo de procesos —para que cerrar la ventana no se lo lleve por delante— y que espera a que
  el proceso muera antes de tocar nada. En macOS monta el DMG, saca el `.app` con `ditto` y lo
  cambia; en Windows lanza el NSIS en silencio; en Linux no, porque el `.deb` instala como root.
- Quién puede hacerlo no lo decide el sistema sino **si se puede escribir donde vive la aplicación**,
  y eso se comprueba escribiendo: los permisos de `Stat` no valen en macOS, que tiene listas de
  control de acceso.
- El botón dice ahora «Instalar y reiniciar» o «Abrir el instalador» según lo que se pueda hacer en
  esa máquina, con el modo viajando dentro de la novedad.
- Verificado: tests del reparto, compilación para los tres sistemas, y las 22 pruebas de interfaz.
  Una de ellas era inestable —la orden del menú se emitía antes de que el navegador enganchara el
  flujo de eventos— y se hizo robusta reintentando; se comprobó con tres tandas seguidas.
- **Sin verificar, y es lo que importa**: el cambiazo de verdad. Aquí no hay Mac ni Windows.

## 2026-09-07 · La barra de menús, en español

- Probada la 2.1.0 en el Mac: la comprobación funciona —con la última instalada no sale la banda y
  «Buscar ahora» dice que ya se está al día—, que es exactamente lo que tenía que pasar.
- **2.2.0**: la barra de menús del sistema salía en inglés. No se podía traducir: los roles de Wails
  llevan los rótulos escritos a fuego en su Objective-C y no son los que localiza macOS. Se construye
  entera (ADR 0015), igual en los tres sistemas.
- Eso obliga a hacer las acciones de edición por nuestra cuenta, porque sin roles no hay selectores
  nativos: el menú manda una orden y la ventana la ejecuta sobre el campo que tiene el foco. El pegar
  necesita las dos mitades —el portapapeles lo lee Go, el texto lo coloca la interfaz—, que es el
  camino de más riesgo de todo esto: si falla, falla pegar una contraseña.
- De paso, atajos a las cinco pantallas (⌘1 a ⌘5), que antes no había forma de alcanzar sin ratón.
- Verificado: prueba de interfaz en los dos temas que recorre el camino entero desde que Go manda la
  orden, y prueba de Go de que salen por el mismo canal de eventos que el progreso. **Sin verificar**:
  los menús dibujados de verdad, que no hay Mac ni Windows aquí.

## 2026-09-07 · Que la aplicación se entere de sus propias versiones

- **2.1.0**: Esfinge comprueba una vez al día si hay versión nueva, se descarga el instalador de su
  sistema comprobando el SHA256 mientras baja, y lo abre. No se reemplaza a sí misma: eso exige
  firmar con Apple, que está descartado desde la 0012. Ninguno de los tres sistemas pide desinstalar
  antes.
- Paquete nuevo `internal/actualizacion`, sin dependencias fuera de la biblioteca estándar y sin
  saber nada de Wails, para poder usarlo también desde la línea de comandos y probarlo entero contra
  un servidor de mentira.
- **Lo primero que hubo que arreglar no estaba en el plan**: el `SHA256SUMS` que se publicaba solo
  cubría los seis binarios de la línea de comandos. El DMG, el instalador y el `.deb` salían sin
  resumen, así que no había contra qué comparar una descarga. Ahora se rehace en el trabajo de
  publicar, sobre todos los adjuntos.
- Aparecen dos cosas que no existían: un fichero de preferencias —junto al historial, con sus mismos
  permisos— y una quinta pestaña, **Ajustes**, que es donde se cuenta con todas las letras qué se
  envía y dónde se apaga. Eso es la contrapartida de haber elegido comprobación automática: la
  portada decía que nada salía del ordenador y ha habido que matizarlo, en el README y en
  `seguridad.md`.
- En la línea de comandos el aviso va por la salida de error, nunca por la estándar, **solo si esa
  salida es un terminal** —en una tubería o un cron no se escribe ni se pregunta— y con un plazo de
  cortesía: si la red no contesta, el comando no espera.
- Una trampa del diseño de Wails que conviene recordar: **todo método exportado de `*App` queda
  expuesto a la interfaz**, así que `ApuntarAAPI` tuvo que ser función y no método, para que la
  ventana no pueda apuntar la comprobación a donde quiera.
- Verificado: 21 tests de Go nuevos contra un `httptest.Server` —incluido que con el interruptor
  apagado no se hace **ni una** petición, que se cuenta en vez de suponerse—, `make comprobar` en
  verde con y sin `-tags dev`, `-race` limpio, y 10 pruebas de interfaz en los dos temas contra una
  API de mentira.
- Publicada la 2.1.0, se vio otro fallo del `SHA256SUMS`: se incluía **a sí mismo**, con el resumen
  del fichero a medio escribir —la redirección lo crea antes de que corra `find`—. Un
  `sha256sum -c` daba FAILED justo en el fichero que sirve para confiar. Corregido en el flujo, que
  además ahora lo verifica, y reemplazado en la publicación ya hecha: las demás líneas eran buenas,
  comprobado descargando el `.deb`.
- Queda abierto lo que no se puede ver desde aquí: una actualización de verdad, y si al descargar el
  DMG desde Go la copia instalada se libra del aviso de Gatekeeper.

## 2026-09-07 · Infraestructura: documentos, repositorio e instaladores

- Se montó este sistema de documentos vivos siguiendo la convención de Tempero, con trece decisiones
  escritas hacia atrás a partir de lo que ya estaba en `CLAUDE.md` y en los mensajes de los commits.
- `gitleaks` sobre el historial completo: 11 commits, sin filtraciones. Era el requisito para hacer
  público el repositorio.
- Portada del repositorio con capturas, tabla de descargas y distintivos; licencia propietaria que
  permite leer y auditar el código pero no reutilizarlo. Lo técnico que estaba en el README se mudó
  a `docs/`.
- Instaladores de los tres sistemas: DMG con fondo de marca y LÉEME dentro
  (`empaquetado/macos/armar-dmg.sh`, la misma receta para `make dmg` y para el flujo), instalador
  NSIS para Windows, y `.deb` con `nfpm` que lleva las dos caras —ventana y línea de comandos—, su
  lanzador y la asociación de los `.esf`. Los instaladores de doble clic de la época del ZIP se
  retiraron: los sustituye el DMG.
- Flujo `publicar.yml`: se dispara con una etiqueta `v*`, compila en los tres sistemas y cuelga todo
  de la publicación de GitHub.
- Verificado: `make comprobar` en verde, `gitleaks` sin filtraciones, los tres YAML válidos.
- **2.0.1** publicada: el flujo entero de punta a punta, con sus adjuntos. Salió en verde con un
  fallo escondido: Chocolatey instala NSIS pero no lo deja en el `PATH`, y `wails -nsis` avisa de que
  no encuentra `makensis` y **sale con código cero**. El trabajo pasó y la publicación se quedó sin
  instalador de Windows. **2.0.2** lo arregla: se añade NSIS al `PATH` y se comprueba que el fichero
  existe, que es la misma lección que ya estaba escrita para `create-dmg`.
- Del `.dmg` publicado, leído desde Linux con 7-Zip: `Esfinge.app` con el binario universal —x86_64
  y arm64—, el enlace a `/Applications`, el `LÉEME.txt` idéntico al del repositorio, el fondo en
  `.background/fondo-dmg.tiff` con las dos resoluciones, el icono de volumen y un `.DS_Store` de 10
  KB, que es la señal de que `create-dmg` sí habló con el Finder y guardó la colocación.
- Del `.deb`: los dos binarios con su bit de ejecución, el lanzador, la asociación de los `.esf`, el
  icono, el copyright y las dependencias del webview.
- El instalador de Windows costó tres intentos y cada uno enseñó algo distinto: que Chocolatey no
  deja NSIS en el `PATH`, que `GITHUB_PATH` quiere la ruta como la entiende Windows y no la de Git
  bash —con la de bash el fichero está y la comprobación pasa, pero wails sigue sin encontrarlo—, y
  que Git bash convierte los argumentos que empiezan por «/», así que `makensis /VERSION` hay que
  ejecutarlo en PowerShell. Comprobado del `.exe` publicado: es un NSIS-3 Unicode y lleva dentro la
  aplicación, el `esf.ico`, el instalador de WebView2 por si el sistema no lo trae, y en su cabecera
  las claves que registran el `.esf` —`Software\Classes`, `DefaultIcon`, `shell\open\command`—.
- **2.0.3**: montado el DMG en el Mac, la imagen estaba bien salvo el `LÉEME.txt`, cuyo nombre caía
  encima del aviso de Gatekeeper del fondo. El Finder centra cada icono en la posición que se le da
  y **escribe el nombre debajo**, unos 64 px más abajo con iconos de 96: ese espacio no se puede
  usar para dibujar. La ventana pasa a 660×470 y el LÉEME baja a su propia banda, con el aviso a su
  derecha en vez de debajo.
- De ahí sale `make ventana-dmg`, que dibuja la ventana con los iconos donde los pondrá el Finder
  **leyendo las posiciones del propio `armar-dmg.sh`**, para que no puedan separarse. Es la forma de
  ver esto sin un Mac, que era justo lo que faltaba.

## 2026-09-07 · La aplicación de escritorio, y arreglarla con lo que dijo el Mac

- **2.0.0**: se retiraron los menús de terminal (1.830 líneas y 1.492 de test) y se construyó la
  aplicación con Wails. Repositorio creado en GitHub y compilación de los tres sistemas.
- Cuatro intentos hasta que compiló, y las cuatro cosas solo se ven compilando de verdad: dónde
  tiene que vivir el `main.go`, que las asociaciones de fichero van dentro de `info` en `wails.json`,
  qué versión de webkit busca Wails en Linux, y que los artefactos de GitHub pierden el bit de
  ejecución.
- **2.0.1**, con lo que salió de abrirla en un Mac: el arrastrar y soltar no hacía nada —el modo
  «zona» exige declarar una propiedad CSS que no se declaraba—, el doble clic en un `.esf` abría la
  ventana vacía —Wails sí lo entrega, por `Mac.OnFileOpen`—, y el aspecto «no parecía nativo», que
  obligó a rehacerlo con barra translúcida, radios mayores y bloques agrupados.
- El generador pasó a medir en caracteres además de en bits, ligados entre sí.
- Verificado: `make comprobar`, 16 pruebas de interfaz en los dos temas, y los tres sistemas
  compilando en verde.

## 2026-09-29 (tarde, 3) · Los datos personales, la quinta clase

- **Se importó el fichero antes de diseñar nada.** No había ninguna muestra en el disco, el cliente pasó
  la cabecera entera y sus dos filas, y lo primero fue **ejecutarlas contra el importador de entonces**
  para ver qué hacía: rechazarlas enteras, reconociendo tres columnas de veinticuatro y mal.
- **Se le puso el precio delante antes de empezar**: su fichero son dos filas —su nombre y un correo—,
  Esfinge no rellena ninguna de las dos cosas, y la opción barata era meterlas como notas seguras. Eligió
  **la clase nueva completa** ([ADR 0047](adr/0047-los-datos-personales.md)), y por eso está escrito en la
  ficha: para no volver a discutirlo.
- **Y se corrigió lo que se había escrito por la mañana sin mirar el código.** El aviso de que hacía falta
  «una huella de identidad propia o `claveDeCuenta` marcaría cuatro de cada cinco como duplicadas»
  mezclaba dos funciones, y el riesgo de verdad era otro: **`title` viene vacío en todas las filas** de
  Dashlane.
- Hecho: la clase `personal` con `correo`, `telefono`, `direccion` y `nacimiento`, compartiendo
  `nombreCompleto` con la identidad; la sexta forma del importador; el formulario y la ficha; **lo mismo
  en el núcleo de TypeScript**; y la exportación, que sigue volviendo a entrar de una vez.

**Qué se verificó, y con qué**

- **Cuatro mutaciones, las cuatro rojas**: sin leer `type` en nuestro fichero, sin la huella propia del
  dato personal, sin la forma del fichero en `tipoDe` y sin el vaciado de la papelera.
- **Y una prueba que pasaba con el fallo dentro.** La de duplicados miraba `Metidas` y `Repetidas`, y una
  huella que choca no produce ninguna de las dos: produce `Conflictos` y la entrada entra igual. Con la
  huella quitada seguía verde. Ahora mira las tres.
- **Una prueba cruzada nueva**, `TestCruzadaLoQueSeVacia`, porque la forma canónica **no puede** cazar que
  un campo se caiga del espejo de TypeScript: ordena las claves, el campo vuelve por `extra` y los bytes
  salen idénticos. Lo que se rompe es que `sinSecretos` ya no lo encuentra, y **el secreto cruza al panel
  con todo en verde**. Comprobado quitando dos campos. Era un hueco abierto para las cuatro clases
  anteriores.
- **La barra de pestañas se midió.** La captura enseñó el rótulo de la sexta cortado; medir la barra a
  siete anchos dijo la causa, que no era la que parecía: la columna de contenido **está topada en 560 px**
  y el `@media (min-width: 740px)` que devolvía los rótulos preguntaba por la ventana. Con cinco clases
  acertaba por doce píxeles. Ahora el rótulo se queda en la activa, y hay prueba que lo compara **con cada
  pestaña activa**.

**Lo que vino después de publicar la 2.30.0**

- **La publicación se cayó a la primera, y por una prueba mía.** La de capturas quedó escrita **debajo del
  cierre del `describe`**, así que el `test.skip` no la cubría: corría siempre y **la primera de toda la
  tanda** —`capturas.spec.ts` va antes por orden alfabético—, creando la bóveda de las pruebas con su
  propia contraseña maestra. Como Go la deja abierta entre pruebas, cuarenta y cinco no se enteraban y
  caían solo las dos que vuelven a teclearla. Lo resolvió leer la red del rastro de Playwright; antes de
  eso, dos diagnósticos míos fueron falsos —bisecté devolviendo `frontend/src/` y di por descartada la
  interfaz sin tocar `frontend/e2e/`, y leí una captura vieja como si fuera del fallo—.
- **Y de ahí salió un arreglo de verdad**: los cuatro sitios que comprueban la contraseña maestra abriendo
  la bóveda contestaban «esa no es la contraseña» pasara lo que pasara en `Abrir`. Ahora la ventana sigue
  viendo lo mismo —decírselo a quien prueba contraseñas es ayudarle— y **lo que no es la llave se
  registra**. Las contraseñas fallidas de verdad no.
- **La dirección pasó a guardarse desagregada**, en sus nueve trozos, a petición del cliente después de
  contarle lo que costaba dejarla compuesta. Se compone para leerla, en el orden del sobre. Lo que
  escribió la 2.30.0 se trae solo a `calle`, en los dos lados, con prueba cruzada que lo vigila.

- **Publicada la 2.31.0 y vista en su Mac**, el mismo día: «todo parece perfecto». Se dieron por buenas
  las tres cosas que se habían marcado como lo que podía chirriar —las pestañas sin rótulo salvo la
  activa, el glifo de la silueta al lado del carné y el formulario de catorce campos—, que es justo por
  lo que se marcaron: se dicen para que las mire, no para que las descubra.

- **Y el `personalinfo.csv` de verdad, importado en su bóveda**: las dos entradas entraron bien. Con eso
  la clase nueva queda comprobada de punta a punta —el fichero que escribe su Dashlane, no la cabecera
  que se copió aquí— y **de todo el proyecto solo quedan sin ver Windows y GNOME**.

**Qué queda abierto**

- Nada de los datos personales.

---

## 2026-09-29 (tarde, 4) · Las llaves de acceso, la primera entrega

- **Se planificó la fase entera** antes de tocar nada: tres exploraciones del código, un diseño de la parte
  de navegador y **once decisiones de producto con el cliente**, que están en la
  [ADR 0048](adr/0048-las-llaves-de-acceso.md) y en el plan.
- **Hecha la P1**: la clase `llave`, con sus campos, en Go y en TypeScript; la séptima pestaña; la
  exportación cifrada aparte; y el aviso propio al compartir, que **funcionaba sin que nadie lo hubiera
  decidido**.

**Qué se verificó, y con qué**

- **Cinco mutaciones, las cinco rojas.** Y la lista blanca del puente cazó el método nuevo sola.
- **La prueba de duplicados mira `Conflictos` desde el principio**, que es la lección de los datos
  personales aplicada sin tener que volver a aprenderla.
- **La fusión al azar de tres equipos encontró un fallo que no era de esta clase**: el espejo de TypeScript
  leía **todos** los campos numéricos como `revision`, con el nombre escrito a fuego de cuando la revisión
  era el único número del formato. `algoritmo` es el segundo de la historia, y se guardaba encima. Llevaba
  ahí desde el principio esperando a que hubiera un segundo número.

- **Publicada la 2.32.0 y comprobada en su Mac**, con un fallo que salió de ahí: exportar llaves pedía la
  clave y abría el diálogo del sistema **antes** de saber que no había ninguna, que es como sale la bóveda de
  fábrica. Y la prueba que lo reproducía **pasó en verde al escribirla**: el doble del sistema apuntaba el
  argumento del diálogo y no si se le había llamado.
- **Empezada la P2 por todo lo que no toca el navegador**: `rpIdPermitido` en los dos lados, los bytes que
  se firman, y la firma de punta a punta —la extensión firma y Go verifica—.
- **Y el cliente pasó por la consola lo que pide GitHub de verdad**, que cambia tres cosas del diseño y está
  en [`passkeys.md`](passkeys.md).

**Lo que costó, y no era el navegador**

- **Una privada P-256 no se puede importar sabiendo solo el escalar.** La ADR lo daba por hecho y es falso;
  se vio al intentarlo. Se guarda PKCS#8.
- **WebCrypto firma y verifica en P1363, nunca en DER**, así que media prueba cruzada no se puede escribir
  sin código que producción no usa. Se dice en vez de escribirlo.
- **Tres mutaciones destaparon tres pruebas que no probaban nada**: la tabla del `rpId` no tenía el caso que
  ataca —`malaejemplo.com` termina en `ejemplo.com`—, el recorte de ceros del DER no se ejercita con firmas
  al azar, y 132 bytes a cero no desbordan la forma corta.
- **Y comprometí un commit con `tsc` en rojo** por usar `;` en vez de `&&` al encadenar la comprobación.

**Qué queda abierto**

- **La P1 no se ha visto en un Mac**: el glifo nuevo al lado del de credencial —los dos son una llave, y lo
  que los separa es la orientación—, la ficha de una llave y la exportación cifrada.
- **No hay ninguna llave de verdad todavía.** La primera la creará el navegador en la P2, y hasta entonces
  no se sabe si los campos que se guardan son los que hacen falta para firmar.

---

## 2026-09-29 · El correo sale por el VPS, y Resend se va

- **DKIM del dominio activado** (lo hizo el cliente en la consola, con el segundo factor de Nacho, que
  era el bloqueo de ayer). Comprobado **leyendo las cabeceras**, no la consola: `d=webcafeina.com;
  s=google`. Y con la comprobación que de verdad cierra la deuda: **la copia reenviada de `info@` a
  `nacho@` sigue pasando el DKIM**, que era el caso roto. De paso arregla el correo de Cronos y el de
  las personas —la clave es del dominio—, comprobado mandando un mensaje como `cronos@`.
- **El cartero desplegado**: red de borde, sitio de Caddy validado antes de recargar, DNS y
  certificado. Los tres sitios vecinos siguieron sirviendo. El cierre, comprobado **desde fuera**.
- **Producción mandando por él**, con un alta de verdad: 769 ms y el correo en la bandeja.
- **La política de privacidad, el mismo día**, con el servidor de París dicho en voz alta y con que no
  hay región de datos fijada —el cliente lo decidió con el dato delante—.
- **Resend retirado**: secreto, los tres registros del DNS y la cuenta. **El SPF del dominio no lo
  incluía** —firmaba el sobre con su propio subdominio—, así que la parte peligrosa no existía.
  Comprobado con otro envío después de borrarlos.
- **Dos fallos que ninguna prueba veía**, y los dos con la misma forma: `CORREO` sin recortar, que
  dejaba el Worker contestando `202` con el correo cayendo en el buzón de pruebas; y `fetch` guardado
  como propiedad, que Workers rechaza con «Illegal invocation». **Las seis pruebas del cartero inyectan
  un doble, y un doble no tiene el problema que solo tiene la cosa de verdad.** Los dos tienen ahora su
  prueba y la del `fetch` se mutó para confirmar que caza el fallo.
- **Y una promesa falsa encontrada de rebote**: `servidor.yml` decía que desplegar producción pedía
  aprobación, y el entorno no tiene revisores. Se vio al mandar al cliente a aprobar algo que ya había
  pasado solo. El cliente eligió **quitar la frase**, no poner el revisor.
- **Queda pendiente** el humo completo —entrada desde equipo nuevo, recuperación, cambio de contraseña
  y borrado—, que el cliente hará **con el uso real** en vez de con una sesión de pruebas.

---

## 2026-09-29 (tarde, 2) · Auditoría de la deuda antes de seguir

- **El cliente paró la funcionalidad nueva para auditar la deuda primero.** Rindió: cinco cerradas y dos
  encontradas.
- **Y la primera sorpresa fue la propia lista**: una entrada llevaba **seis días saldada** figurando como
  «Abierto · antes de la A4» —la revisión de los textos y las condiciones de uso son del 23—. Una lista
  pesimista se deja de leer igual que una optimista, que es lo que le pasó a la `PIMIENTA` con el defecto
  contrario.
- **Revisar la política contra el código encontró un fallo real**: el cartero imprimía el error de SMTP
  tal cual, y un rechazo puede traer dentro la dirección del destinatario — que Docker guarda. Ahora se
  tacha el nombre y se deja el dominio.
- **Y dejó una deuda nueva que es mía**: la política publicada **ya no es la revisada**, porque se cambió
  esta tarde. Contrastada con el código, sin lectura legal.
- **La prueba intermitente de la clave de recuperación**, cerrada quince días después haciendo lo que su
  propia ficha decía: su propio Go y su propia carpeta de configuración.
- **La lista de sitios excluidos** ya tiene prueba, sembrando por `/api/_excluir` —un extremo que no
  existe fuera de la etiqueta `dev`—. La salida fácil era exportar un método en `App`, y eso es justo lo
  que la lista blanca del puente existe para impedir.
- **Y una corrección de método**: llamé baratas a cuatro cosas y solo una lo era. Puntué el coste leyendo
  la descripción de una línea en vez de abrir el código. El mismo error del día, ahora auditando.
- **Queda para la tarde siguiente**: `personalinfo.csv`, decidido que sí y dimensionado en su ficha.

---

## 2026-09-29 (tarde) · La pimienta se puede rotar, y se rotó

- **Se saldó la única deuda vencida del proyecto** ([ADR 0046](adr/0046-rotar-la-pimienta.md)): cambiar
  `PIMIENTA` dejaba fuera a todas las cuentas, y la condición era escribirlo antes de abrir el registro
  —que se abrió el 23 sin ello—.
- **La versión va dentro de cada verificador**, porque son dos y no migran a la vez. El gancho que la
  ADR 0036 dejó puesto, una marca por cuenta, **no servía**.
- **Y tres errores de diseño míos los encontró el hacerlo, no el escribirlo**, los tres antes de tocar
  nada irreversible:
  1. «La posesión migra en cada pasada de la sincronización» era **falso** —solo se comprueba al cambiar
     la maestra y al recuperar—, así que el contador no habría llegado a cero nunca.
  2. Mandarla al entrar **tampoco valía**: sale de la clave de la bóveda y al entrar la bóveda no está
     abierta. De ahí la llamada de cortesía, en el mismo sitio que `publicarLlaves`.
  3. «`PIMIENTA_ANTERIOR` ← el valor actual de `PIMIENTA`» era **un paso imposible**: un secreto de
     Cloudflare se escribe y no se vuelve a leer. Lo dijo el cliente al ir a ejecutarlo. Rotar pasó a ser
     **añadir**, y con ello se destapó que `configuracionCompleta` habría dado `503` a todo justo al
     terminar bien una rotación.
- **Y seis pruebas hubo que escribirlas dos veces**, porque la primera pasaba con el fallo dentro: el
  contador se quedaba en 1 y parecía correcto; la de la sesión daba `401` **porque lo daba el Worker y no
  el objeto**; la del orden de comprobaciones no se veía en D1 porque guarda la menor. Todas salieron de
  mutar.
- **Rotado de verdad en el Worker de pruebas**, con el cliente poniendo los secretos: una cuenta vieja
  entra, la migración en dos tiempos vista una a una, el caso feo provocado a propósito —`409` que no
  habla de contraseñas, y el mismo mensaje acierte o no— y la vuelta atrás.
- **Y se terminó la rotación**, a petición del cliente, que era lo único que la ficha decía que no se
  había hecho nunca. **Encontró un segundo fallo que ninguna prueba veía**: la fila de D1 se insertaba
  sin decir la versión, así que toda cuenta creada después de rotar se apuntaba como la 1 aunque sus
  verificadores fueran de la 2 — y con eso el contador no habría vuelto a cero jamás. Se habría
  descubierto el día que hubiera hecho falta rotar producción, que es el peor día para descubrirlo.
- **Y se rotó producción como simulacro**, a petición del cliente, con su cuenta y sus dos Mac: la
  aplicación de verdad **sí hace la llamada de cortesía** —que era el único desconocido que quedaba y no
  se podía saber de otra forma—, se borró `PIMIENTA` y todo siguió funcionando.
- **Y el simulacro enseñó lo que ninguna prueba enseñaba**: con la sesión ya abierta, **abrir Esfinge no
  basta**. Hasta que no hubo una entrada de verdad, el contador siguió en 1 sin poder distinguir si la
  posesión había migrado. Está corregido en el LÉEME: el paso dice «entrar en la cuenta», no «abrir».
- **Queda sin ver**: una rotación con **varias cuentas de gente distinta**, esperando a que cada uno
  vuelva. Ahí «avisar y esperar» deja de ser una línea del LÉEME y pasa a ser el trabajo.

---

## 2026-09-28 · El correo deja Resend, y Google no deja mandar desde Cloudflare

- **Se planteó y se aprobó** dejar Resend por el relé de Google Workspace que la casa ya usa en Cronos
  ([ADR 0045](adr/0045-el-correo-sale-por-el-vps.md)): quita el techo de cien correos al día —que la
  [0041](adr/0041-los-papeles-de-la-cuenta.md) llamó «el límite de crecimiento del servicio»— y quita un
  tercero de un camino por el que viajan los códigos de las cuentas.
- **Se escribió el cliente SMTP entero en el Worker** y no sirvió: Google contesta
  `535 5.7.8 … p=BadCredentials` **cuando la conexión sale de Cloudflare**, con credenciales que acepta
  desde un Mac. Se descartó lo demás midiendo, y ahí estuvo el trabajo de verdad: **la misma huella
  SHA-256 de la clave en los dos sitios** —que es lo que cerró la hipótesis del secreto mal guardado, y
  no había forma de cerrarla sin ella—, `AUTH LOGIN` fallando igual tras aceptar el usuario,
  `smtp.gmail.com` fallando igual, y ninguna alerta de seguridad.
- **Se preguntó al cliente** con cuatro caminos y sus costes; eligió el VPS.
- **Se escribió `cartero/`**, el servicio del VPS que hace el relevo, con la configuración ya probada de
  Cronos. El Worker se queda componiendo, y **el diálogo SMTP se borró**: ya no lo puede ejercitar nada.
- **Se verificó entregando de verdad**, porque la máquina de desarrollo **es** el VPS: dos correos del
  `componer` real a la bandeja del cliente, que confirmó bandeja de entrada, acentos, el botón de la
  invitación y los tres `PASS`. 483 ms y 332 ms. Y el cierre del cartero contra el contenedor montado:
  401 sin secreto, 400 con el remitente suplantado, con dos destinatarios y con copia oculta.
- **Se mutaron las cuatro comprobaciones** de `relevo.ts` y las cuatro se ponen rojas.
- **Hallazgo que no se buscaba**: el **DKIM no alinea** con el dominio —Google firma con su clave
  genérica porque no existe `google._domainkey.webcafeina.com`—. Hoy no rompe nada porque alinea el SPF,
  pero un correo reenviado se queda sin autenticación alineada, y es peor que lo que da Resend. A
  [`deuda.md`](deuda.md), y hay que arreglarlo **antes** de retirar Resend. De paso se vio que los
  informes de DMARC van a una dirección de fuera de Webcafeína.
- **Se paró aquí**, a petición del cliente: el DKIM necesita el segundo factor de Nacho y no se pudo el
  mismo día — el mismo freno que dejó provisional la contraseña de aplicación, y que con el cartero deja
  de importar porque el relé autoriza por IP.
- **Queda abierto**: activar el DKIM de Workspace (consola, es del cliente), desplegar el cartero
  —secreto, red de borde, Caddy, DNS—, poner los secretos de los Workers, el humo en producción, retirar
  Resend y **las menciones de la política de privacidad, que se cambian el mismo día que producción**.

---

## 2026-09-04 · De cero a herramienta de terminal

- Se construyó Esfinge entero: núcleo criptográfico, línea de comandos e interfaz de menús.
- Se instaló Go en `~/.local/go`, sin tocar el sistema.
- De la 1.0 a la 1.5.0 en una sesión, con lo que fue saliendo al probarlo: el truncado que culpaba a
  la clave, el ratón que no iba en la pantalla de cifrar —la vista se salía del alto y las
  coordenadas dejaban de cuadrar—, el guardado que se pisaba a sí mismo, y el arranque de cinco
  segundos por el `init()` de Bubble Tea.
- Instaladores de doble clic para macOS y Linux.

---

## 2026-11-23 (tarde) · GNOME se ve como GNOME

- **La fase F4 entera** ([ADR 0070](adr/0070-gnome-con-yaru.md)): paleta de Yaru, `sistema-linux.css`,
  21 iconos cosechados, la anatomía de libadwaita y el reparto del bloque de Linux que quedaba en la
  base — con lo que **la base deja de ser macOS** y pasa a ser la base neutra.
- Lo de Windows se aparcó: lo pidió el cliente para cerrar antes los sistemas que quedaban.
- **Verificado**: `make comprobar`, `make e2e`, once pruebas nuevas en `gnome.spec.ts` y una en Go.
  **Ocho mutaciones**; siete rojas a la primera y **una verde**, que destapó que la prueba de los
  iconos comparaba el módulo consigo mismo. De ahí salieron las dos correcciones que la hacen valer:
  medir un icono **con grupo y transformación** —con uno de un solo trazado pasaba en verde aunque se
  dejaran de pintar los hijos— y una prueba aparte contra **los SVG de origen guardados**, que es lo
  que respalda la promesa de licencia.
- **Y lo que no encontró ninguna prueba**: el botón de plegar montado encima de «Cifrar» comiéndose
  sus clics, el interruptor sin pomo, la lista de ajustes partida en dos tarjetas, la fila del
  proyecto corrida porque la regla general de botón pesaba más que `.abrir-proyecto`, el título
  descentrado 19 px por un relleno asimétrico, y tres iconos que a 16 px parecían distintos y en una
  rejilla a 48 eran la misma página. **Seis de siete arreglos salieron de mirar.**
- **Y después de publicar la 2.77.0**, al probarla en su Ubuntu: **fuera la barra de menús**
  ([ADR 0071](adr/0071-el-menu-en-gnome.md), que deroga media 0015). En su sitio, un botón en la
  cabecera con los dos enlaces de ayuda —lo único que no estaba en ninguna otra parte— y los atajos
  de Ctrl+1 a Ctrl+6 repuestos por la ventana. Elegido sobre capturas entre tres opciones. Windows
  queda abierto a propósito: allí el menú es nativo de Win32 y la ventana es `Frameless`.
- **La puerta cazó una carrera de datos** que no venía de ahí: el cerrojo de `llavePrincipal`
  protegía el campo y no los bytes, y copiar la clave mientras otra goroutine la borraba se llevaba
  **media clave a ceros**. Lo que costó fue probarlo: **no se reproduce a voluntad** —saltó una vez y
  no volvió en doce pasadas, ni con el arreglo ni sin él—, así que la prueba mira **la consecuencia**
  (la clave es toda `0xAB`; un cero es una clave rota) y no la bandera del detector.
- **Publicadas la 2.77.0 y la 2.78.0**, con el VPS al día en las dos. En la segunda, el paso que
  comprueba las recetas de Homebrew en un Mac **se quedó sin máquina** y GitHub lo canceló: el tap no
  se empujó y se relanzó a mano. Hay que comprobar que sirve 2.78.0.
- **Queda abierto**: nada de esto se ha visto en una Ubuntu (→ `deuda.md`), el recorrido de capturas
  se queda en la bienvenida a veces (→ `deuda.md`), y **lo de Windows sigue sin resolver y sin
  publicar**.

## 2026-11-25 · La ficha del paquete, y el instalador que se come los acentos

- **Orientación tras el incidente del VPS**: repositorio limpio y sincronizado, la línea de comandos
  leyendo la bóveda de Tempero sin el aviso de «esto puede estar viejo», Go y node en su sitio. **No
  se perdió nada.** Y lo que quedó a medias el día 23 estaba resuelto: el tap de Homebrew ya servía
  la 2.78.0.
- **Se revisó por primera vez el camino de instalar con interfaz gráfica**, que es lo que el cliente
  quería ver. De ahí salió la [ADR 0072](adr/0072-la-ficha-del-paquete.md): el paquete **no llevaba
  ficha de AppStream** —la que lee un centro de software— y **la ventana del doble clic convierte la
  descripción a ASCII**, así que él leyó «contrase?as» en la primera línea de un gestor de
  contraseñas.
- **Lo nuestro era correcto y se midió**: los bytes del `.deb` publicado son UTF-8 en los tres
  ficheros, la política pide exactamente eso (5.1), y le pasa igual a **23 de los 966 paquetes
  instalados** aquí, `gh` entre ellos. La firma del fallo es `iconv -f UTF-8 -t ASCII//TRANSLIT`, que
  da «contrase?as» clavado. Mitigado y no arreglado: la primera línea va en inglés y en ASCII.
- **Publicadas la 2.79.0 y la 2.79.1**, las dos con el VPS al día y con la **ficha verificada dentro
  del paquete publicado**, bajándolo y validándola con `appstreamcli`, no suponiendo que `nfpm` la
  metiera. El control que genera `nfpm` también se comprobó **construyendo el paquete aquí**.
- **La primera 2.79.0 se cayó en la puerta**, y fue una prueba de la víspera: `count()` de Playwright
  **no espera**, así que la guarda de las pestañas de GNOME contaba cero en la máquina de la
  publicación. La guarda existía para que la prueba no midiera nada sin enterarse y **se cayó ella
  misma por prematura**. Arreglado en el ayudante, no donde se vio.
- **Seis pruebas nuevas** en `internal/adjuntos/`, todas mutadas en rojo, **y una nació en verde**:
  preguntaba si el nombre del fichero *aparecía en* el guion de la AppImage, y aparece también en el
  comentario que lo explica. Es la trampa del tap de Homebrew otra vez, el mismo día.
- **Tres cosas que se dijeron mal y quedan corregidas**: la política de Debian **no** exige la
  descripción en inglés (leídas 5.6.13 y 3.4), **no** hay regla sobre el punto final del resumen, y
  `gh run watch --exit-status` **sí** devolvió 1 con el flujo en fallo — el cero era de un `echo` al
  final de mi propia orden, que es la trampa de `make comprobar | tail` con otra cara.
- **winget: siete PRs y ahora se sabe por qué.** Ninguno bloqueado por el CLA, los siete validados y
  los siete con `New-Package`: **Esfinge no ha entrado nunca**, así que cada versión espera revisión
  humana. Y su fork estaba 901 commits por detrás, lo que tiró el canal en la 2.79.0; sincronizado y
  reempujado suelto.
- **Queda abierto**: probar la **2.79.1** de cero en su Ubuntu 26.10 ARM —se paró por el límite de
  créditos—, con la receta de borrado completo y estos cinco puntos: que **no haya barra de menús** y
  esté el **☰ en la cabecera**, la letra y el marco de GTK, los **iconos de Yaru a 16 px**, Ajustes
  con las seis pestañas en un renglón y la lista en tarjeta, y **Ctrl+1 a Ctrl+6**. Más la
  **bienvenida** y la **ceremonia de la clave de recuperación**, que casi nunca se ven. El `.deb` es
  `https://github.com/webcafeina/esfinge/releases/download/v2.79.1/esfinge_2.79.1_arm64.deb`, y el
  borrado: `sudo apt purge -y esfinge`, `rm -rf ~/.config/Esfinge`, `rm -f ~/.esfinge-servidor` y los
  manifiestos `com.webcafeina.esfinge.json` de `~/.mozilla/native-messaging-hosts/` y de los seis
  `~/.config/<navegador>/NativeMessagingHosts/`.
- **Y lo de Windows sigue sin tocar**, que es lo primero al retomar.

## 2026-11-27 · GNOME en una máquina, y el marco

- **El cliente instaló la 2.79.1 de cero en su Ubuntu** y mandó capturas. De lo que señaló, **tres
  eran fallos y ninguno lo cazaba una prueba**: el deslizador sin oro (la hoja leía `--lleno`, el
  nombre que tiene en Apolo, y aquí es `--recorrido`), la hamburguesa abriendo contra la barra
  lateral —el título va absoluto, así que el menú era hijo único de una barra `space-between` y caía
  a la izquierda— y plegar que sólo movía el botón.
- **Tres guardianes nuevos en Go**, los tres mutados: que **toda variable que lee una hoja la escriba
  alguien** —un `var()` con reserva no falla nunca; cazó otro caso solo, y horas después cazó un
  `--sutil` que me acababa de inventar—, que **cada regla de una hoja nombre su sistema** —catorce de
  la hoja de Windows colgaban de `[data-barra="propia"]` a secas y se le habrían aplicado a GNOME— y
  los dos de interfaz del menú y el plegado.
- **La fase del marco** ([ADR 0073](adr/0073-el-marco-de-gnome.md)), que reabre la 0020: **dos tercios
  de la razón que daba para no hacerlo eran falsos**, medido en el fuente de Wails y no razonado.
  Una sola barra, glifos de Yaru —cosechados los cuatro de `ui/`, con restaurar—, doble clic,
  esquinas y sombra.
- **Y lo que más enseña del día: tres pruebas que se cayeron tenían la regla correcta escrita al lado
  y aplicada a medias.** Una medía una coordenada absoluta con su propio comentario tres líneas más
  abajo diciendo que eso se cae solo; dos vigilaban que el `body` pinte el fondo cuando lo que hay
  que vigilar es que **la ventana** lo pinte. En los tres el arreglo fue preguntarle a la pieza
  correcta, no relajar la prueba.
- **Y una mía de método, dos veces el mismo día**: conté PRs de winget con `--limit` y di dos cifras
  falsas; y busqué `lleno(` sólo en la raíz de `frontend/src` y le atribuí a Apolo un fallo que no
  tiene. **Una búsqueda truncada no es una ausencia**, y lo tenía escrito.
- **Publicadas la 2.80.0 y la 2.80.1**; la **2.80.2** se quedó publicándose al cerrar (flujo
  `46002132188`), con **el VPS en la 2.80.1**.
- **Queda abierto**: lo de Windows, que sigue sin tocarse; que el cliente pruebe la 2.80.2; y la
  decisión de qué hacer con los PRs de winget, que el flujo vuelve a apilar en cada versión.

## 2026-11-30 · GNOME cerrado en su máquina, y KDE con Breeze

- **El marco de GNOME queda visto y aprobado** en su Ubuntu —«ahora está perfecto»—, con lo que
  **los cuatro aspectos están vistos en una máquina de verdad**. Hicieron falta dos vueltas: la
  sombra estaba **inventada y además recortada** —la de libadwaita se extiende 19 px y el margen era
  de 12, así que se cortaba la parte difusa y quedaba el filete—, y arreglarla **movió la banda de
  agarre**, que con 20 px de margen caía entera fuera del canto visible.
- **KDE Plasma con Breeze** (ADR 0074), que cierra la nativización. Hoja propia que refina a la de
  GNOME, dos paletas, 21 iconos cosechados, FormLayout en los ajustes y **la barra de título la
  dibuja KWin**, al revés que en GNOME y por la razón contraria.
- **Verificado**: 70 parejas de color medidas —una salió baja y **no se bajó el umbral**: los tintes
  de la bóveda pasan ahora por `tintesContra`, que es no-operación en los otros ocho temas—; 26
  pruebas de interfaz que miden; el guardián del marco comparando los cuatro aspectos, mutado por sus
  dos caminos; la prueba de licencia recorriendo **los dos juegos** de iconos desde una tabla; y el
  cosechador de Yaru vuelto a ejecutar tras juntar la maquinaria común, **byte a byte idéntico**.
- **Lo que encontró mirar y no medir**: el título centrado, el encabezado de grupo apuntando al
  elemento que no era, y un icono de Breeze **a color** que teñido salía como un cuadrado negro.
- **Lo que encontró la revisión que pidió el cliente** —fuente de Breeze y control por control con
  Apolo—: seis cosas más, dos de ellas medidas que venían mal de la hoja de Apolo.
- **Y dos fallos míos de método**: una guarda que **nació verde dos veces seguidas** (elegía el
  bloque con `Contains` y luego no sabía leer la sintaxis de una sombra), y una prueba que recorría
  «todas las filas» y por tanto medía lo que hubieran dejado las demás.
- **Publicadas la 2.81.0 y la 2.81.1.** La 2.81.0 se quedó con los repositorios de Linux una versión
  atrás —**doble despliegue de Pages**, con la causa medida y apuntada en `deuda.md`— y la 2.81.1
  cerró entera en verde, canales incluidos.
- **Y el marco de KDE sigue roto, con el arreglo ya identificado.** La 2.81.1 en Kubuntu enseña **dos
  ventanas**: `Frameless` llama a `SetDecorated(false)` y **KWin no lo respeta** como Mutter. Apolo
  conserva el marco y **aplasta la barra de GTK a cero** con un `CssProvider`; está escrito al final
  de la ADR 0074 con el orden en que hay que hacerlo.
- **Queda abierto**: ese marco; que las pestañas de Ajustes se solapan en KDE; si revertir el marco
  de KDE mientras tanto; Windows, que sigue sin abrir desde la 2.72.0; las dos elecciones de icono
  marcadas; y la traducción al inglés.

## Plantilla

```
## AAAA-MM-DD · <título>

- Qué se hizo o se decidió.
- Qué se verificó, y con qué.
- Qué queda abierto (→ mover a siguiente.md o deuda.md si procede).
```
