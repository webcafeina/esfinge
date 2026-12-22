# Estado

Última actualización: **2026-12-22**

**La 2.97.0 está publicada** (2026-12-22, 20:20 UTC): la **Tanda D de Windows, Ajustes**
([ADR 0090](adr/0090-windows-ajustes.md)). Eligió las siete piezas de la galería de la ronda 5 y aceptó
después las tres cosas que estaban dichas y sin contestar: que **«Acerca de» cambia en los cuatro
sistemas** (la versión y «Buscar ahora» bajan a esa ficha; el icono, sólo en Windows), **los diecisiete
dibujos** de Fluent, y que **la publicación abriera su PR en winget** junto al #513291.

- **Antes de publicar**: las tres puertas enteras (`make e2e`: 572 pruebas, 541 pasan, 31 se saltan);
  las cinco pestañas miradas en oscuro y una bóveda de proyecto con las medidas nuevas; y **la
  aplicación de verdad en un Windows 11 ARM de GitHub** («Compilar» en la rama, pasada 51127749895, y
  el recorrido con `sonda_de`, 51135330240), montada en el artefacto privado «Esfinge · Windows ·
  Tanda D, la aplicación de verdad».
- **La publicación necesitó cinco intentos** (pasada 51136545517), y no por el código: «macOS · imagen
  de disco» se quedó **cuatro veces** quince minutos en cola sin máquina (`runner` vacío, cero pasos) y
  sin ella no se publica nada. Todo lo demás salió verde a la primera. Relanzado con
  `gh run rerun --failed`; el quinto cogió un Mac. Repositorio público, sin incidencia declarada y sin
  otra pasada de la cuenta ocupando máquinas: es `macos-15`, que lleva escaso todo el día.
- **Lo que salió, preguntado a cada sitio**: la publicación con sus **37 adjuntos**; **el VPS en la
  2.97.0 y leyendo la bóveda de Tempero**; la web (el PKGBUILD dice 2.97.0) y APT; Chrome enviada a
  revisión y Firefox subida (versión 6908530); Chocolatey subida a su moderación (sirve la 2.96.0,
  aprobada hoy); **winget abrió el #514651** —el arreglo de la cabecera del esquema dejó pasar a
  `wingetcreate`, que es la primera vez que se comprueba—. `navegador/` no cambiaba en esta versión.
- **Homebrew salió aparte**: en la publicación, «Las recetas cargan en un Mac» se canceló sin máquina,
  y con ella el tap. Relanzado suelto (`gh workflow run canales.yml --ref main -f version=2.97.0 -f
  canal=homebrew`, pasada 51163983342), **salió a la primera en un minuto**. **El tap sirve la 2.97.0**,
  fórmula y cask, preguntado por la API: `raw.githubusercontent.com` siguió diciendo 2.96.0 un rato
  después del empujón, por su caché.

**Lo que queda de la Tanda D:**

- **Su Windows**, y ahí sobre todo **las listas** —equipos, navegadores permitidos, sitios y el registro
  de lo que ha salido—, que el Windows de GitHub no enseña porque no tiene cuenta ni nada conectado. Y
  **la actualización sola al pasar de la 2.96.0 a la 2.97.0**: si sale una terminal, es fallo de verdad.
- **winget tiene un solo PR de Esfinge, el #514651 (2.97.0)**. El #513291 (2.95.1) **se cerró con su
  sí** el 2026-12-22, con una línea diciendo que lo sustituye el nuevo, que lleva lo mismo que pidió el
  revisor (esquema 1.28.0, `PrivacyUrl`, el título). Al cerrarlo, el nuevo tenía el CLA firmado por el
  flujo y **las validaciones 01 a 07 en verde —también la del manifiesto, que es el validador de
  Microsoft diciendo que la cabecera del esquema está bien—**; la 08, de instalación, estaba corriendo.
  **Mirar al volver** que acabe en `Validation-Completed`. El de Apolo (#502491) no se toca desde aquí.
- **Visto y no de esta tanda**: la tarjeta «Cuenta y sincronización» de quien no tiene cuenta sigue con
  su aspecto de antes (Tanda F). Y el contorno grueso de la pestaña elegida en las capturas reales, que
  parece el foco del teclado —el guion pulsa por accesibilidad—: sin comprobar con ratón.

**Lo siguiente es la Tanda E** (proyectos y compartir), con el mismo método.

**Antes, la 2.96.0** (2026-12-22, mañana): la Tanda C de Windows (ADR 0089). Publicación con sus 37
adjuntos, **el VPS al día y leyendo la bóveda de Tempero**, Chrome y Firefox subidas y en revisión,
Chocolatey subida a su moderación, el AUR y la web servidos. **Dos canales no salieron con ella**, y uno ya está:

- **Homebrew**: el trabajo «Las recetas cargan en un Mac» se canceló a los quince minutos **sin
  máquina** (`runner` vacío), por segunda vez en el día. Relanzado suelto
  (`gh workflow run canales.yml -f version=2.96.0 -f canal=homebrew`) **cinco veces: cuatro
  canceladas igual y la quinta salió** (12:57 UTC). **El tap sirve la 2.96.0**, fórmula y cask,
  preguntado al tap y no al verde. Sin incidencia declarada por GitHub ni otra ejecución de la cuenta
  ocupando máquinas: escasez de `macos-15` a ratos. Si se repite, la salida es otra imagen para esa
  puerta (`macos-26`), que es un cambio del flujo y se pregunta.
- **winget, y esto sí era nuestro**: «Schema header not found». Al pasar las plantillas del esquema
  1.6.0 al 1.28.0 (2026-12-21) no se les puso la cabecera `# yaml-language-server: $schema=…`, que su
  validador exige desde el 1.10. Aquello se comprobó contra los esquemas JSON —el camino de al lado— y
  `wingetcreate` no corre aquí. **Arreglado en `main`**: la cabecera en las tres plantillas, el flujo
  les quita la nota de plantilla como a las demás recetas —decían que no llegaba y salió en trece
  PRs—, y `TestLosManifiestosDeWingetEmpiezanPorSuEsquema`, mutada cuatro veces. **Sin comprobar con
  el validador de verdad**: lo dirá el primer envío. **Y la 2.96.0 no se manda a winget, decidido por
  el cliente**: el #513291 (2.95.1) está validado y esperando a un moderador, y otro envío abriría un
  segundo PR. Ojo: **la próxima publicación lo abrirá sola** (en `deuda.md`).

**La actualización sola de Windows sigue sin verse arreglada, y no es un fallo nuevo** (2026-12-22):
su Windows pasó **de la 2.94.0 a la 2.96.0** y volvió a quedarse una terminal abierta; al cerrarla
salió el permiso de Windows y se instaló. La actualización la ejecuta **la versión instalada**, y la
2.94.0 lleva el guion viejo —el arreglo es de la 2.95.1—: cerrar la terminal mata el `find` colgado y
el guion sigue. **La prueba buena es la próxima versión**, que ya la instalará el guion de la 2.96.0;
si entonces sale una terminal, es un fallo de verdad.

**Falta que la vea en su Windows**: la zona de soltar con ficheros, la marca de «hecho» del botón de
copiar, el carril de «Conectar un programa» y la tarjeta de aprobar a un agente. En el macOS de GitHub
la rama no llegó a abrirse («Arranca» se saltó sin máquina); la publicación sí compiló y armó el DMG.

**La 2.85.2 está publicada** (2026-12-04), con el VPS actualizado y comprobado leyendo la
bóveda de Tempero, y **Firefox y Chrome subieron**. No había fallado por nuestra culpa: el
trabajo de macOS se quedó **tres veces sin máquina** el 2026-12-01 —`runner` vacío, cancelado
a los quince minutos clavados— y al relanzarlo tres días después entró a la primera. Así que
era falta de máquinas y **no los minutos agotados**, que era la otra causa posible.

Y **Chocolatey se ha desatascado**: sirve la 2.85.1, cuando llevaba desde noviembre en la
2.79.1. winget sigue con sus PRs esperando moderación, ninguno con `Needs-CLA`.

**La 2.86.0 está publicada** (2026-12-04), con el VPS al día —comprobado leyendo la bóveda de
Tempero, no con `--version`—, las dos tiendas de extensiones subidas, los seis canales servidos y el
CLA de winget firmado por el propio flujo, con su etiqueta caída. **Lo que falta por ver es que abra
en su Windows**: aquí no hay ninguno, y lo que lo respalda es que el arranque `sin-snap` de su
diagnóstico abría — que es exactamente lo que esta versión hace de serie.

**Windows está resuelto: era el menú de Snap** (2026-12-04). Lo cerró el diagnóstico que corrió
él en su Windows 11 ARM: con Snap montado la ventana **existe y no es visible**; sin Snap, abre. Y
la causa está leída en el fuente de Wails, no deducida: **`OnStartup` se llama con un `go`**, o sea
en una gorutina y no en el hilo de la ventana, y en Windows **una ventana pertenece al hilo que la
crea** — así que la hija del menú pertenecía a un hilo que no bombea mensajes y `ShowWindow` se
quedaba esperándola para siempre. **La 2.86.0 quita el montaje**, y `ventana.Montar` se niega ahora
si no corre en ese hilo. No era la translucidez. Ficha entera en [`deuda.md`](deuda.md) y la
corrección en la [ADR 0066](adr/0066-el-marco-en-windows.md).

**Y confirmado: la 2.86.0 abre en su Windows** (2026-12-04, con sus palabras: «Perfecto. Se
abre.»). Con eso no queda ningún sistema sin ver.

## La 2.95.1 está publicada y comprobada (2026-12-21, por la tarde)

La pasada **50818541171** acabó **en verde a la primera**: 37 ficheros, sin borrador, y la tabla de
descargas del README traída con `git pull` (`62ad40f`). Lo que se miró, y cómo quedó:

- **El paso nuevo corrió en la publicación**, que era su estreno: `TestActualizarEnUnWindowsDeVerdad`
  pasa en los dos Windows —amd64 y ARM— con sus tres carpetas.
- **El VPS está en la 2.95.1**, con la suma comprobada y leyendo «Tempero»; la primera línea no es el
  aviso de «esto puede estar viejo».
- **Chocolatey sirve la 2.95.1**, aprobada el mismo día. Las dos tiendas de extensiones, el AUR y el tap,
  sin avisos.
- **Sigue sin estrenar** el patrón `!informe-*` de la descarga de adjuntos: no hubo que relanzar nada.

**Su Windows no llega a la 2.95.1 solo** —su 2.95.0 lleva el guion viejo—: la instala con
`Esfinge-2.95.1-windows-arm64-instalador.exe`, y lo que dice si el arreglo funciona es **la actualización
siguiente**. Si esa vez falla, hay qué leer: `%TEMP%\esfinge-actualizar.log`.

### winget: la primera revisión con cambios pedidos, atendida (2026-12-21)

En el PR de la 2.95.0 (**#513124**) un revisor —`huvubb`— **bajó los dos instaladores, comprobó sus
sumas** y pidió tres cosas. Es la primera vez que alguien revisa el paquete entero en vez de dejarlo en
cola. **Las tres están hechas, con el sí del cliente**, y ahora **toca esperar a que conteste**:

1. **Esquema 1.28.0** en vez del 1.6.0, que está retirado: en las plantillas (`empaquetado/winget/`) y
   en el PR de la 2.95.1. Los rellenos validan contra los esquemas de Microsoft.
2. **`PrivacyUrl`**, que cubra también a los agentes. La política **no los nombraba**: ahora tiene
   «Si dejas que un agente de IA use tu bóveda», con los campos sacados del tipo que cruza el canal
   (`agente.Entrada`) y no de memoria. Y **está también en inglés** —`web/privacy.html`, traducción
   entera que dice que manda la española—, con `TestLaPoliticaEnInglesSigueALaEspanola` comparando las
   dos. De paso se fueron dos notas de «Esto llega con la próxima versión», falsas desde hacía meses.
   **Publicada y comprobada**: las dos páginas responden con el apartado, los repositorios de Linux
   siguen en la 2.95.1, y **la ficha de Firefox lleva la política nueva** —preguntado a la API de AMO,
   no al verde del flujo—.
3. **El título** «New package: …», puesto a mano en el PR y, desde ahora, por el flujo (`--prtitle`).

**El PR que queda es el #513291 (2.95.1)**, con un commit encima que lleva el esquema y el enlace, y una
respuesta al revisor en inglés. **Los trece PRs anteriores de Esfinge están cerrados** (de la 2.87.0 a
la 2.95.0), cada uno apuntando al #513291. El de Apolo no se tocó.

**Lo que hay que mirar al volver**: si el #513291 revalida tras el commit —se quedó sin etiquetas, que
es lo normal mientras corre—, si vuelve a pedir el CLA y qué contesta el revisor. **Y lo que no está
resuelto**: cada versión nueva abre **otro PR**, así que publicar con éste en revisión vuelve a dejar
dos (en `deuda.md`).

## El arreglo de la 2.95.1: la actualización sola de Windows (2026-12-21)

**En Windows, Esfinge no se actualizaba sola**: el guion que cambia la versión se colgaba en su espera.
Lo vio él al pasar a la 2.95.0 —la ventana cerrada, sin volver, y una pestaña `find "3152"`— y está
**reproducido y arreglado; va en la 2.95.1**. La ficha entera,
en [`deuda.md`](deuda.md) («Sin comprobar», la primera).

- **La causa medida**: lanzado sin consola, cada programa del guion estrena la suya y su `find` no
  termina. Con consola oculta, funciona. Va con tres arreglos más del mismo guion (`ping` por `timeout`,
  comillas a mano, UTF-8) y con el rastro en `%TEMP%\esfinge-actualizar.log`.
- **La prueba**: `TestActualizarEnUnWindowsDeVerdad`, en los dos Windows de GitHub. Para una vuelta
  rápida: `gh workflow run compilar.yml --ref <rama> -f solo_guion=true`.
- **En la misma rama**: la carrera del buzón al conmutar de bóveda (saldada), el puerto de las pruebas
  de la extensión (8794) y la espera del historial.
- **Mutado en GitHub**: deshecha cada una de las cuatro piezas en una rama de usar y tirar, la prueba
  se puso roja por cada una. La de las comillas pasaba en verde hasta añadir la carpeta con coma **y sin
  espacio**.
- **Lo que falta**: verlo en su Windows. **Ojo con cómo se prueba**: su 2.95.0 lleva el guion viejo,
  así que a la 2.95.1 llega con el instalador a mano, y lo que dice si funciona es **la actualización
  siguiente a ésa**. Sin probar: el instalador de verdad, que pide permiso de administrador.

## Ahora: el rediseño de la ventana de Windows (desde el 2026-12-18)

Cerrado macOS, el cliente pidió **repetir el método en Windows antes del inglés**, y volver a auditarlo
contra el sistema de diseño de hoy. El orden ha cambiado: **Windows → GNOME → KDE → el inglés**.

- **El plan y por dónde va**: [`docs/rediseno-windows.md`](rediseno-windows.md). **El método**:
  [ADR 0086](adr/0086-el-metodo-en-windows.md). Lo decidió con ocho preguntas delante: mismo marcado, se
  puede replantear todo lo visual **y también el acento**, una versión por tanda con su sí, y lo nativo
  —materiales y menú de Snap— al final.
- ~~**Rama `windows-0`**, sin juntar.~~ Junta en `main` con la 2.94.0. La Tanda B empieza en rama nueva.
- **La Entrega 0 está hecha**: las medidas salen del fuente de WinUI con su guarda; «Compilar» abre la
  aplicación en Windows, la recorre por accesibilidad y la retrata en claro y en oscuro (`gh workflow run
  compilar.yml --ref rama -f sonda_de=<pasada ya compilada>` lo hace sin compilar, en dos minutos); la
  simulación se dibuja con una letra de las medidas de Segoe; y el medidor dice qué se aparta de WinUI:
  **18 medidas de 49**.
- **La Tanda A está publicada en la 2.94.0** (2026-12-18, [ADR 0087](adr/0087-windows-el-marco-y-la-escala.md)),
  con su sí: el oro se queda, el panel sigue en 240 y la pestaña conserva su relleno; entran las
  medidas de WinUI (campos y desplegables a 32, la tarjeta a radio 4, el icono de fila a 16), las cabeceras
  de grupo a 14 en seminegra, la fila elegida sin negrita y **el icono de la aplicación en la barra de
  título** —marcado nuevo, que los otros tres esconden—. El medidor baja de 18 medidas fuera a **11**, y
  las que quedan son de las tandas B, C y D o decisiones suyas.
- **`windows.spec.ts` mide ya con la letra de las medidas de Segoe**, y gana dos pruebas. Ocho mutaciones,
  rojas las ocho.
- **Las dos puertas, en verde** (`make comprobar`; `make e2e`, 481 pasadas). **Y vista en un Windows 11 de GitHub**, compilada de la rama (pasada 50291863450). **Publicada con su sí**: los 37 ficheros en la publicación, el VPS en
  la 2.94.0 leyendo la bóveda de Tempero, Chocolatey subido y el PR de winget abierto y sin `Needs-CLA`.
  `windows-0` está junta en `main`. ~~Falta que la vea en su Windows.~~ **Vista en su Windows el 2026-12-21** («Sí, la he visto en Windows»), sin nada que apuntar: la tanda está cerrada.
- **La Tanda B, la bóveda, está elegida y escrita** (2026-12-21, rama `windows-b`, [ADR 0088](adr/0088-windows-la-boveda.md)).
  Eligió sobre la galería de la ronda 2 (`a4fa0cc3-50ce-4d0d-9b61-47719cef90e2`): **«Lista y ficha»** frente
  a «El camino», **«Volver» en la barra de título**, el nombre de la entrada más grande, **sin «BÓVEDA»**
  encima del título y las filas en su tarjeta, como están.
  - **Lo escrito**: en Windows la lista se queda a la izquierda de la entrada abierta **desde 960 de
    ventana** —la ventana abre a 980—, con la abierta marcada como la fila del panel; por debajo, la
    entrada ocupa la pantalla y **el botón de atrás sale en la barra de título**, antes del de plegar. El
    nombre va a 20 en seminegra y la personal no lleva antetítulo.
  - **Marcado nuevo en los cuatro**: el botón de atrás de `BarraDeTitulo`, que sólo enseña Windows. Lo une
    a la pantalla `frontend/src/atras.ts`, **por sección** —las secciones se esconden y no se desmontan—.
  - **Dos cosas que la galería no enseñaba y cazó la prueba del ancho más justo**: a 860 la fila de
    acciones de la ficha se partía —de ahí el 960— y a 980, con cuenta, «Borrar» armado («Sí, a la
    papelera») **caía a una segunda fila**. Ahora esa fila no se parte y cede «Llevar a otra bóveda».
  - **Siete pruebas nuevas** en `windows.spec.ts` y **doce mutaciones, rojas las doce**.
  - **Sin decidir**: el antetítulo «Proyecto» dentro de un proyecto —se queda—, y los demás «← Volver»
    del contenido (papelera, llevar, compartir, buzón), que con `atras.ts` son una línea cada uno.
  - **Las dos puertas, en verde** (`make comprobar`; `make e2e`, 507 pasadas), y **vista en un Windows 11
    de GitHub**, compilada de la rama (pasada 50773774359, `d17d2b9`): la lista junto a la ficha, en claro
    y en oscuro. El botón de atrás no: ese recorrido no estrecha la ventana.
  - **Y en el mismo commit, un arreglo de macOS** que vio él en su Mac: el selector de clases de la bóveda
    recortaba el nombre de la elegida (ficha saldada en `deuda.md`).
  - **Publicada en la 2.95.0 con su sí** (2026-12-21), al tercer intento y por dos causas que no eran de
    la tanda: un intermitente del buzón tiró la puerta, y al relanzar se coló en los adjuntos el informe
    de pruebas del intento caído (las dos en `deuda.md`; la segunda, saldada). **Los 37 ficheros** en la
    publicación, **el VPS en la 2.95.0** leyendo los siete secretos de Tempero, Chocolatey subido y el PR
    de winget abierto (513124) sin `Needs-CLA`. `windows-b` está junta en `main`.
  - **Falta**: que la vea en su Windows —también la flecha de atrás, que en GitHub no se retrató— y el
    selector de clases en su Mac.
  - **La Tanda C está escrita, a falta de publicarla** (2026-12-21, rama `windows-c`,
    [ADR 0089](adr/0089-windows-cifrar-y-generar.md)). Eligió las siete de la galería, con el carril en
    la segunda: la tarjeta contiene la pantalla, las opciones de dentro en un carril, el deslizador a 32
    y los rótulos en peso normal **en todos los formularios**, los avisos en su barra —tres colores
    nuevos en Go—, los ficheros con dibujo y aspa, «Copiar» dentro del resultado y la clave a 320.
    - **Marcado nuevo en los cuatro sistemas**, escondido por la base y enseñado sólo en Windows: el
      dibujo de la zona de soltar, el aspa y el botón de copiar de dentro.
    - **Una cosa que él no eligió y hay que enseñarle**: el botón de copiar contesta con una marca de
      «hecho» y en Windows no sale la segunda barra «Copiado al portapapeles».
    - ~~**Sin decidir**: los otros dos segmentados que viven en un grupo y los avisos de Ajustes.~~
      **Hechos el mismo día**, a su «Haz lo que está sin tocar»: «Qué es» (la clase de una entrada
      nueva) y «Juntarlas | Solo la de la cuenta» van en carril, y en Ajustes un aviso es una barra
      —menos el de dentro de una tarjeta de ajuste, el de Touch ID, que sigue siendo texto—.
    - **Otra cosa que él no eligió y hay que enseñarle**: la regla del carril trajo un quinto
      selector, el programa de «Conectar un programa» (Ajustes → Agentes), que antes iba de pestaña.
    - **Comprobado el 2026-12-22**: la pasada entera de `windows.spec.ts` y `ajustes.spec.ts` en los
      dos temas (86 pasan, 2 se saltan); **siete mutaciones** sobre las dos pruebas nuevas, rojas las
      siete; y `make medir-windows`, de 14 medidas fuera a 10. **Y las tres
      puertas**: `make comprobar` y la de la extensión en verde, y `make e2e` con 525 en verde y
      ninguna caída —a la segunda: la primera trajo dos pruebas que medían mal, arregladas y
      mutadas; está en la ficha—.
    - **La tarjeta que pide algo, decidida y escrita** (2026-12-22): pidió verla en una galería
      (ronda 4 del arnés, artefacto privado `fcb206fd-35ef-40ae-a3e0-0fb9813725aa`) y aceptó lo
      recomendado: **la tarjeta entera como una barra** —fondo de aviso, un solo icono, el mensaje en
      la tinta— y la banda de arriba sin fondo y en la columna de la página. Retratar «hoy» enseñó
      que en la banda la tarjeta de Windows **no tenía relleno vertical**; arreglado con lo mismo.
      Una prueba nueva, ocho mutaciones, y el medidor en 8 medidas fuera de 53. **Y las
      tres puertas otra vez, con la tarjeta dentro, en verde**: `make comprobar`, la de la
      extensión y `make e2e` con 527 pruebas y ninguna caída.
    - **Comprometida y empujada el 2026-12-22**, con su sí, en `windows-c`. **La primera pasada
      de «Compilar» cayó en la puerta, por dos pruebas de esta tanda y no por la ventana**: las
      dos cambian el ancho a 760 y medían sin esperar a que React plegara el panel —240 donde
      van 48—. Aquí llega a tiempo siempre; allí no. Arreglado con `conLaVentanaA`, que espera
      a `data-ventana`, y **provocando la carrera aquí** con React retrasado 400 ms: sin la
      espera cae con el mismo error que en GitHub. **Relanzada
      después: la puerta pasó en GitHub** y compilaron Linux y Windows; el trabajo de macOS se
      canceló a los quince minutos **sin máquina** (`runner` vacío, como el 2026-12-01), así que
      «Arranca» se saltó. La de Windows se sacó con `-f sonda_de=51033596866`: **abre en
      Windows 11 ARM y en amd64**, y sus capturas —cifrar, generar, el editor y las cinco
      pestañas de Ajustes, en claro y oscuro— están miradas y enseñadas (artefacto privado
      `e8857a10-f082-444d-80b1-5ecf36c38208`). **Sin ver en macOS de GitHub** en esta rama.
    - **Después**: publicar con su sí (fundir `windows-c` en `main` y etiquetar), el VPS y su
      Windows.
  - **Y de paso, saldada la deuda del paso del servidor**: con una bóveda marcada «para el servidor», la
    ventana dice debajo de los dos interruptores «En el servidor hay que aceptarla, una vez:
    `esfinge boveda servidor recibir`». Va en la misma rama y sale con esta versión.
- Impeccable, sin pasar.

## Lo anterior: la Tanda G, publicada en la 2.93.0 (2026-12-18)

El vidrio de verdad en los controles de macOS ([ADR 0085](adr/0085-el-vidrio-de-verdad.md)), con el arreglo del
interruptor de «Dónde se guarda». **Publicada con su sí**: los 37 ficheros en la publicación, el VPS en la 2.93.0
leyendo los siete secretos de Tempero, y la rama `tanda-g` junta en `main` (sigue en el remoto, sin borrar).

**Lo comprobado antes de publicar:**

- **En macOS 26 el vidrio se enciende y se ve** (pasada 50148801094): contesta `1` y en la captura la cápsula de
  plegar es el material del sistema; en macOS 15, la imitación.
- **Con `ESFINGE_SIN_VIDRIO=1` abre en macOS 26**, y **no arranca más lento con vidrio** —2,2 s contra 2,9 s, en
  caliente— (pasada 50253534218). «Compilar» abre ya la aplicación tres veces en macOS 26.
- **Las puertas enteras**: `make comprobar` en verde y `make e2e` con 477 pasadas y ninguna roja.

**Cómo quedaron los canales:**

- **winget cayó a la primera** —el fork sin sincronizar, que es lo que dice su propio error— y salió al
  relanzar solo ese trabajo tras `gh repo sync webcafeina/winget-pkgs`: PR **510273**, con el CLA firmado por el
  flujo. **Hay once PRs nuestros abiertos allí**, de la 2.87.0 a ésta, todos validados y esperando a un
  moderador: Esfinge sigue sin haber entrado nunca.
- **Chrome** admitió el paquete (`PENDING_REVIEW`) y **Firefox** lo tiene esperando aprobación. Esta versión no
  cambia `navegador/`.
- Chocolatey, el AUR, el tap de Homebrew y la web, en verde.

**Por dónde se sigue, en este orden:**

1. ~~Que lo vea en su Mac.~~ **Visto el 2026-12-18: «Creo que se ve bien».** No dijo qué miró, así que las
   burbujas al pulsar y el tema oscuro no constan por su nombre; la salida sigue siendo `ESFINGE_SIN_VIDRIO=1`.
2. ~~**El inglés** (ADR 0069).~~ **Antes va Windows, y después GNOME y KDE** (2026-12-18): ver arriba.
3. Al abrir sesión, las tiendas: winget (los once PRs), Chocolatey (de la 2.90.0 en adelante, en moderación).

## La Tanda F, publicada en la 2.92.1 (2026-12-17)

**Por dónde se sigue, en este orden:**

1. ~~Publicar la 2.90.1~~, con el arreglo de archivar, que podía borrar la única copia de un proyecto.
   **Publicada el 2026-12-17**, con su sí: el VPS al día leyendo Tempero, las dos tiendas de la extensión
   y Chocolatey la admitieron, y winget es el PR 509383, sin que el bot haya pedido el CLA todavía.
2. ~~Que elija sobre la galería de la ronda 11.~~ **Eligió las ocho.**
3. ~~La Tanda E, proyectos y compartir~~ ([ADR 0083](adr/0083-proyectos-y-compartir.md)): **publicada en la
   2.91.0 el 2026-12-17**, con su sí y a la primera. El VPS al día leyendo Tempero; Firefox, Chrome y
   Chocolatey la admitieron y la revisan, y winget es el PR 509488 con el CLA firmado. **Vista en su
   Mac: «todo correcto»**. Falta aceptar un acceso entre dos cuentas de verdad con la pantalla nueva.
4. ~~Decidir si quien puede editar un proyecto compartido puede dar acceso a otros.~~ **No** (2026-12-17):
   solo quien lo creó. Se quitó el aviso que decía lo contrario.
5. ~~Los botones de ventana que faltaban en la bienvenida.~~ **Publicado en la 2.91.1 el 2026-12-17**, con su
   sí: todos los trabajos en verde, el VPS al día leyendo Tempero, Chrome y Chocolatey la admitieron y la
   revisan, y winget es el PR 509712.
6. ~~Que elija sobre la galería de la ronda 12.~~ **Eligió las siete** («me quedo con todo»).
7. ~~La Tanda F, cuenta, puertas e historial~~ ([ADR 0084](adr/0084-cuenta-puertas-e-historial.md)):
   **publicada en la 2.92.1 el 2026-12-17**, con su sí. La 2.92.0 no salió, por una prueba. El VPS al día
   leyendo Tempero; Firefox, Chrome y Chocolatey la admitieron y la revisan, y winget es el PR 509775 con el
   CLA firmado. **Vista en su Mac: «todo parece correcto»**, con una corrección: «Dónde se guarda», en
   Ajustes → Bóveda, salía con un interruptor apagado que no hacía nada. Arreglado; sale con la versión de la Tanda G.
8. Después, la Tanda G —el vidrio de verdad, arriba— y el inglés (ADR 0069).

## La Tanda D, publicada en la 2.90.0 (2026-12-17)

**Por dónde se sigue, en este orden:**

1. ~~Que elija sobre la galería de la ronda 9.~~ **Elegido y escrito el mismo día**: 1b, 2, 3, 4 y 5,
   y además «Ver» y «Copiar» como iconos (ampliaciones de las ADR 0078, 0079 y 0080).
2. ~~Publicar la 2.89.0 y actualizar el VPS.~~ **Hecho el 2026-12-16**, con su sí: los veinte
   trabajos en verde, el tap de Homebrew al día —estaba en la 2.87.1— y el VPS en la 2.89.0,
   comprobado leyendo Tempero. Chrome, Chocolatey y winget (PR 508298, CLA firmado) esperan revisión.
   Quien use la 2.88.0 debería actualizar: con un proyecto abierto, «Borrar la bóveda» se lleva la
   personal.
3. ~~Que vea en su Mac la ronda 9 y la Tanda C.~~ **Vista el 2026-12-16: «está bien»**, con dos
   correcciones.
4. ~~Publicarlas: la 2.89.1.~~ **Publicada el 2026-12-16**, todo en verde: Chrome y Chocolatey la
   admitieron y esperan revisión, winget es el PR 508386 con el CLA firmado, y el VPS la lleva,
   comprobado leyendo Tempero.
5. ~~Que elija sobre la galería de la ronda 10.~~ **Eligió las siete** («me quedaría con todas»).
6. ~~La Tanda D, Ajustes~~ ([ADR 0082](adr/0082-ajustes-por-filas.md)): **publicada en la 2.90.0 el
   2026-12-17**, con su sí. Los veinte trabajos en verde, el VPS al día leyendo Tempero, Chrome en
   revisión y winget en el PR 509286 con el CLA firmado. **La vio el 2026-12-17: «todo parece perfecto».**
7. **La Tanda E, proyectos y compartir**, empezando por su auditoría **con datos dentro**: lista de
   proyectos, la barra con uno abierto, dar acceso, compartidas conmigo, mandar una copia y el buzón.

**Las puertas, en verde el 2026-12-17 sobre este árbol**: `make comprobar`, `make e2e` (**388**) y el
recorrido de capturas de macOS. La primera pasada de `make e2e` dejó cinco rojas por cambios de red del
VPS; la segunda, sin tocar código, ninguna.

## La Tanda C, escrita — «Cifrar o descifrar» (2026-12-14)

**Lo que eligió sobre la galería de la ronda 8** ([ADR 0081](adr/0081-cifrar-o-descifrar.md)), que
no se vuelve a discutir. Eligió **las cuatro candidatas** y corrigió un nombre:

- **Una sola sección, y se llama «Cifrar o descifrar»** —no «y»—, con un conmutador dentro. La barra
  lateral pasa de ocho filas a siete.
- **La tarjeta contiene la pantalla**: entran la entradilla, el aviso, el botón y lo que sale. El
  botón va al pie, a la derecha.
- **El error, pegado al campo de la clave**, y **al descifrar no se mide la clave**.
- **Cada control mide lo suyo**: la clave 320 y no 692, y «Letras y números» en una línea.

**Tres cosas que decidí yo al escribirlo, y que puede cambiar**:

- **El título de la pantalla dice también «Cifrar o descifrar»**, igual que la fila (regla de la
  ADR 0077). La alternativa era que dijera la mitad activa.
- **El conmutador va dentro de la tarjeta, arriba y centrado.** En la galería iba encima de ella.
- **La pintura va sólo en la hoja de macOS.** Windows, GNOME y KDE reciben el marcado —la sección
  única, el error pegado, sin medidor al descifrar— y nada más. Lo que eso deja allí está en
  `deuda.md`.

**Lo que salió de releerlo antes de cerrar**: el conmutador estaba escrito **uno por mitad**, así
que funcionaba y **no se deslizaba nunca**; y el error quedaba a veinte píxeles del campo, no pegado
como en la candidata que aprobó. Las dos cosas pasaban todas las pruebas. Ahora hay cinco pruebas
que vigilan las cuatro decisiones, con **nueve mutaciones y las nueve rojas**. Y la captura de Generar
corrigió a una de ellas estando en verde: el rótulo largo ya no se partía y **se salía de su
segmento**.

**Sin ver en un Mac**: toda la tanda. **Sin retratar**: la sección a 760 px.

## La ronda 7 elegida, y el formulario de una entrada (2026-12-11)

**La siguiente acción concreta**: enseñarle la captura del formulario ya escrito y **decidir si la
Tanda B se cierra ahí**. Queda una pregunta suya sin contestar —el filete entre campo y campo, la
otra mitad de la candidata del borde— y una deuda apuntada: la fila de campos cortos **no se ha
retratado a 760 px**.

**Lo que eligió sobre la galería de la ronda 7** (ADR 0080), que no se vuelve a discutir:

- **El rótulo se queda encima del campo.** La fila de Ajustes del Sistema —rótulo a la izquierda,
  control a la derecha, que es lo que dice el kit (ADR 0068)— se enseñó y se descartó.
- **El campo conserva su caja.** Con ello se evitó algo que sólo se vio con datos dentro: sin caja,
  **el editor se leía casi igual que la ficha**.
- **La dirección va en un bloque con su nombre**, con el rótulo dentro y arriba en versalitas.
- **Y los campos cortos comparten fila**: piso, puerta y código postal en una; ciudad, provincia y
  país en otra. **Ocho campos pasan a ser cuatro filas.**

**Lo que costó escribirlo**: el `fieldset` dibuja su `legend` **encima del borde**, que es aspecto
de formulario web y no de macOS. Se vio **en la captura**, no leyendo el CSS, y se cambió por un
`div` con `role="group"`, que tiene el mismo nombre accesible.

**Y tres agujeros del arnés de galerías, los tres en verde hasta hoy** (están en la ADR):
enumeraba las candidatas **por su `.js`**, así que una de sólo CSS no existía; la guarda de «ha
cambiado algo» **sólo miraba el DOM**, y una hoja no lo cambia; y la galería **se caía a las
pantallas de la Tanda A** en silencio cuando una ronda no declaraba las suyas — la primera versión
de ésta enseñó justo las tres donde no cambia nada, diciendo «6 candidatas × 3 pantallas».

## Lo último: la ronda 6 elegida, y traer se va a Ajustes (2026-12-11)

**La siguiente acción concreta**: pasar la Tanda B **a la ronda de pintura**, que es lo que queda de
esa tanda. Lo de arquitectura está cerrado con la ADR 0079.

**Las tres puertas están en verde** sobre todo esto: `make comprobar`, `cd navegador && pnpm run
comprobar` y `make e2e` con 324 pruebas pasadas. Lo que falta es **enseñarle las capturas** —la
bóveda vacía con su ofrecimiento, la bóveda sin el bloque y Ajustes → Bóveda con él—, que de esto
sólo ha visto la galería de candidatas.

### Lo que eligió, y la mitad que no estaba en la galería

La ronda 6 llevó **seis candidatas, dos pantallas y dos temas**, publicadas como galería
([artefacto](https://claude.ai/artifact/SwduKt9M39XUMRjuKMAqYt)). Eligió:

- **«Traer de otro gestor» y exportar se van enteros a Ajustes → Bóveda** (`e3`), con los 216 px
  que se llevaban en la pantalla donde se vive.
- **Y en la bóveda no queda nota**, que es la mitad que la galería no enseñaba: la candidata `e3`
  sí dejaba una —«están en Ajustes → Bóveda»— y él la quitó, con estas palabras: *«sin decir en la
  bóveda que está en ajustes, no hace falta»*. Una nota se lee **cada vez** para algo que se busca
  **una vez**.
- **El código de un solo uso se queda como está**: ni tapado tras un «Ver» (`f1`) ni apretado en una
  fila (`f2`). «De momento lo dejaremos como está.»
- **Y con la bóveda vacía sale el módulo entero**, decidido después y mirando la pantalla
  resultante: al irse el bloque se fueron con él las dos frases que decían «o importa lo que ya
  tengas», y quedaba una bóveda recién creada que manda a añadir a mano **sin mencionar que se
  pueda traer un gestor entero**. La primera versión era un botón que llevaba a Ajustes y **la
  descartó él**: quien acaba de crear su bóveda no tiene nada más que hacer en esa pantalla, así
  que mandarle a otra era ponerle un paso por delante. No contradice la decisión de no dejar nota:
  aquélla se leía en cada visita y esto desaparece en cuanto hay una entrada.

Todo en la [ADR 0079](adr/0079-traer-se-va-a-ajustes.md), con las cinco descartadas y su porqué.

### Lo que arrastró la mudanza, que es lo que no se ve en la captura

- **El componente ya no recibe nada de la lista.** Recibía cuántas llaves de acceso hay y una
  retrollamada para refrescarse; ahora le pregunta a Go las dos cosas.
- **Y en Ajustes se llega con la bóveda cerrada**, cosa que dentro de la bóveda no podía pasar. Así
  que lo dice —«Abre la bóveda para traer entradas de otro gestor o para exportarlas»— en vez de
  ofrecer botones que no pueden funcionar. Es la lección de `ExportarLlaves`.
- **`ImportarEnBoveda` avisa ahora a la ventana** con `EventoBovedaCambiada`, porque la lista está
  en otro panel, montada y escondida: sin eso, traer sesenta entradas la dejaría enseñando las de
  antes. Lo vigila `TestImportarAvisaALaVentana`, **mutada el mismo día**.
- **Y el comentario de ese evento deja de decir «alguien de fuera»**: lo que decide si hay que
  avisar no es de dónde viene la escritura, es **si la lista estaba delante**.
- **Y el módulo sale en dos sitios, siendo el mismo componente.** Duplicarlo sería que el día que
  cambie uno el otro se quede como estaba. Lo que lo hace posible es que **no reciba nada de quien
  lo pinta**: en la bóveda tiene al lado la lista y en Ajustes no hay ninguna.
- **Y una prueba vecina se quedó mintiendo**: «las clases de la bóveda van sin rótulo, y los
  gestores con él» comparaba los dos controles segmentados **en la misma pantalla**. Ahora va a
  buscar cada uno donde vive y mide en su pantalla —con la otra escondida, la caja de un elemento
  es cero—, y **ensancha antes de navegar**: a 700 px la barra lateral va plegada y el contenido se
  pone por delante del clic, con un «intercepts pointer events» que no se parece a la causa.

### La deuda que deja, apuntada

**Importar y exportar no los prueba ninguna prueba de interfaz**, ni antes ni ahora — y el camino
ahora cruza dos paneles, así que es más largo que el que no se probaba. Está en
[`deuda.md`](deuda.md).

### Tres cosas del arnés que se arreglaron hoy, y por qué

- **Se siembra una semilla de segundo factor** en la primera entrada. Sin ella la ficha no enseña
  ningún código, así que `f1` y `f2` se habrían retratado **idénticas a hoy** y la guarda habría
  dicho «no ha hecho nada» estando bien.
- **La tarjeta de Touch ID se contesta con «Ahora no» antes de retratar.** Mide 180 de los 644 px,
  sale una sola vez en la vida de una bóveda y llevaba **seis rondas** empujando por debajo del borde
  justo lo que se compara: en la ficha dejaba el código **cortado por la mitad**. No lo dijo leer el
  código: lo dijo abrir la captura.
- **El retrato se filtra por ronda**, con la misma variable que lee la galería (`GALERIA_RONDA`).
  Antes disparaba las veinticuatro candidatas en cada pasada —diez minutos para enseñar cinco— y,
  desde que lo de las rondas 3 y 5 está implementado, **tres salían en rojo**: proponen lo que la
  aplicación ya hace, así que su DOM no cambia. La guarda tenía razón; lo que estaba mal era
  preguntarle. Las viejas se quedan en el disco como registro de lo descartado, y **las de la ronda 6
  se quedan igual** ahora que está decidida.

### Y el generador de galerías, con un sitio por ronda

Tenía **tres ternarios paralelos** —título, entradilla y pantallas— que había que ampliar a la vez en
cada ronda. Ahora hay un objeto `RONDAS` y una `RESERVA`. Es la novena vez que una regla en varias
listas cuesta algo aquí.

### Las tiendas, al abrir la sesión del 2026-12-11

winget tiene **tres PRs abiertos** —2.87.0, 2.87.1 y 2.88.0—, validados y **sin `Needs-CLA`**,
esperando a un moderador voluntario. Chocolatey sirve la **2.86.0** y tiene las tres siguientes
subidas y en su cola. **El tap de Homebrew sigue en la 2.87.1**, que se dejó a propósito para la
versión siguiente.

## Lo último: la Tanda A del rediseño de la ventana, cerrada (2026-12-10)

**La siguiente acción concreta es la Tanda B, la bóveda** —lo dejó él para mañana—. Lo que hay que
hacer primero está escrito en la ADR [0076](adr/0076-el-metodo-del-rediseno-de-la-ventana.md):
galería de **arquitectura** con candidatas de `.js`, se elige, se escribe el marcado, y **después**
la galería de pintura sobre el marcado nuevo. Primero dónde y después cómo, que reordenar dos veces
es caro y repintar dos veces no.

**Lo decidido y hecho hoy** (ADR [0077](adr/0077-la-barra-lateral-por-grupos.md)), todo elegido por
él sobre galerías de capturas de la aplicación de verdad:

- **La barra lateral va por grupos**: «Bóvedas» (Personal, Proyectos) y «Herramientas» (Cifrar,
  Descifrar, Generar, Historial).
- **La bóveda personal se llama «Personal»**, y con ello **cambia el nombre accesible** de esa fila
  —eran 29 sitios en las pruebas, y se dijo al ofrecer la opción—.
- **El Historial estaba en el grupo que no era**, y eso no era diseño: esa pantalla registra lo que
  hacen Cifrar y Descifrar, y la bóveda no escribe en ella nunca.
- **La aplicación abre en Personal**, que es la primera fila.
- **El título dice «Personal» con «Bóveda» de antetítulo**, el mismo tratamiento que un proyecto
  abierto, que estaba decidido desde el 2026-10-02 y sólo valía para los proyectos.

**Y el barrido de la herencia no se hizo porque no había nada que barrer.** Es el hallazgo del día
y está entero en la 0076: las reglas de la base van **con los tokens** que macOS redefine, así que
una clase «no redeclarada» mide lo de macOS 27 por la vía de la variable. Contar clases redeclaradas
mide **cuánto CSS hay escrito**, no cuánto desfase se ve. Se comprobó por tres caminos —los números
a pelo, cada pieza contra la tabla del kit, y qué se dibuja igual que en la base propiedad a
propiedad— y los tres dicen lo mismo. Con eso, **la escala de la 0068 queda confirmada midiendo** y
entra `TestLasMedidasDeMacOSSalenDeLaTabla`, que ata los doce tokens a la tabla de la ficha; mutada
dos veces, roja las dos. `TestCadaClaseDeLaBaseLaDecideMacOS` **no se escribe**, y el porqué está
dicho.

**El instrumento se queda**: `frontend/e2e/medir-macos.spec.ts`, que corre sólo con `MEDIR=1` y por
tanto no entra en `make e2e`. No es una guarda — mide y escribe un informe. Sus tres primeras
versiones contestaban a otra pregunta, lo que es su propia lección y está apuntado.

**Deuda nueva, y es de las que importan**: `make e2e` **no corre el recorrido de capturas**, que es
otro objetivo, así que un cambio pasa por una puerta verde y rompe el retrato de las 50 pantallas
—que es la herramienta con la que se decide el rediseño—. Pasó hoy. Lo tapa que la guarda de Go
**sí** lee ese fichero: lee lo que el recorrido dice retratar, no que llegue a hacerlo. La propuesta
—un recorrido corto de tres pantallas dentro de la tanda— está en [`deuda.md`](deuda.md) y **se
decide al cerrar la Tanda A**, o sea ahora.

**Las galerías publicadas hoy**, por si hay que volver a ellas: el inventario de las 50 pantallas
(`BQHoBQKT1tzwo4wUVAhfCz`, ya con la barra y el título nuevos), las candidatas del marco
(`HdD9VbzHzUw1j1dwWhPYfe`), los nombres del grupo (`HYZxuxHpJPquTfyAbSRtpj`) y las del título
(`JbyBi7GctKSTWZEa7Mi3wh`).

**Lo que no se ha visto**: nada de esto en un Mac. Lo que hay aquí es el aspecto simulado con
`?sistema=darwin`.

## El panel de la extensión: el rediseño se cancela y entra el buscador (2026-12-09)

**El aspecto del panel se queda como está.** El cliente lo decidió mirando la galería: *«realmente
viendo la galería el diseño lo quedaría como lo tenemos hoy. Con el buscador, eso sí»*. Y la
medición le da la razón — es la tabla que vive ya en la [ADR 0075](adr/0075-el-buscador-del-panel.md):
el panel de hoy corta **los mismos dos textos** que la mejor alternativa y es **el más bajo de
todos** (459 px); `vercel`, el que más prometía sobre el papel, es estrictamente peor (cinco cortados
y 600 px). Ninguna de las ocho estrenaba una pareja de color.

Antes de eso hizo falta una vuelta entera, y la lección se queda: la primera galería eran **cuatro
repintados en CSS**, y él lo vio en una frase —*«realmente no hay una redefinición de lo visual no?»*—.
Tenía razón: una hoja superpuesta sólo puede repintar, y lo que hace a un panel otro panel es el
marcado. Las tres anatomías que sí lo cambian se construyeron después, y son las que permitieron
decidir de verdad.

**El buscador está hecho y las tres puertas en verde** (sin publicar todavía). Lo que hay que saber:

- **Busca en toda la bóveda**, es un verbo **sólo del panel** y de otro sitio **se copia, nunca se
  rellena**. Las tres las eligió él.
- **No toca ninguna comprobación de origen en Go**: el panel vuelve a pedir con **el sitio de la
  propia entrada** como origen, así que la guarda de siempre pasa por construcción.
- **Lo que cuesta está escrito** en [`seguridad.md`](seguridad.md): el freno de 60/min existía para
  que nadie reconstruyera la lista de sitios con un diccionario de dominios, y esto lo entrega
  directamente. Quedan freno propio (20/min), mínimo de dos letras, tope de veinte y la valla del
  panel — **que vive en TypeScript y Go no puede comprobar**, que es la primera vez en este canal.

~~**Siguiente acción concreta: enseñarle la captura.**~~ **Hecho, aprobado y publicado el mismo día**
(abajo).

## Publicada la 2.87.0, con el buscador y el icono de verdad (2026-12-09)

**El panel estrena el icono de Esfinge**, pedido sobre las capturas del buscador: **en color en la
cabecera** y **la silueta sin placa, en gris y al 8 %**, de fondo del estado vacío. Se va con ello de
la extensión la esfinge a trazo (`build/marca.svg`), que ya no la importa nadie. Tres cosas que no
se tocan a ciegas:

- **Van como imagen con `data:`, no inyectados.** `icono.svg` lleva **tres `id` dentro** —los dos
  degradados y el recorte del tocado— y el panel lo pinta dos veces: inyectado, chocarían. Es la
  regla que `marca.svg` cumplía **no teniendo ninguno**.
- **La placa es lo que no sirve de fondo**: en gris no deja una silueta, deja un azulejo. Por eso el
  fondo es la silueta de la barra y no el icono entero.
- **Y esa silueta tiene el `viewBox` ajustado al trazado**, porque se hizo para los 16 px de la
  barra: el contorno de piedra se sale 18 por arriba y por abajo y **lo recorta su propio recuadro**.
  Allí son 0,3 px; a 112, una cabeza plana. **Se ensancha en el panel y no en el fichero**, o se
  encoge la esfinge en la barra, que es lo que ese dibujo existe para no hacer.

**Y `build/icono.svg` está en `herramientas/fuente-de-la-extension.sh`**, comprobado abriendo el zip:
lo que la extensión importe de `build/` y no esté ahí **hace que Mozilla rechace la versión de
Firefox**, que compara el fuente byte a byte.

**La 2.87.0 publicada** (`v2.87.0`, los veinte trabajos en verde), con **el VPS actualizado y
comprobado leyendo la bóveda de Tempero** —sin el aviso de «esto puede estar viejo», que es la
primera línea que hay que mirar y no el listado—. **El paquete de Chrome subió** y está en revisión,
así que esta vez **no hubo revisión que cancelar**.

**Y winget sigue sin tener Esfinge dentro.** El PR de la 2.86.0 lo cerraron la mañana del 2026-12-09
porque un moderador cazó que el instalador escribía **2.14.3** en el registro — lo que arregló
`8473970`. El **PR 501558** es el primero que lleva ese arreglo: abierto, sin `Needs-CLA` —el flujo
lo firmó cuando el bot lo pidió— y **esperando moderador**. Chocolatey servía la 2.86.0, al día.

~~**Siguiente acción concreta: mirar en qué han quedado las tres puertas de fuera.**~~ **Miradas el
2026-12-10, y las dos que importaban están abiertas**: Chrome aprobó la 2.87.0 **el mismo día** y
Firefox la sirve desde AMO. Quedan Chocolatey —subida y en su moderación, que puede tardar días— y
**el PR 501558 de winget**, con las validaciones pasadas, `New-Package` y sin `Needs-CLA`: espera
moderador, y `manifests/w/Webcafeina/Esfinge` sigue dando 404. Ninguna de las dos depende de
nosotros.

**Y el buscador está probado por el cliente en un navegador de verdad** (2026-12-10, en Chrome): la
búsqueda en toda la bóveda, el resultado de otro sitio que se copia y no se rellena, y Escape
borrando lo escrito. Es lo que aquí no se puede comprobar —el arnés sirve el panel por un origen de
mentira—.

## La deuda del 2026-12-10, y una versión que falta por publicar

**Tres fichas de deuda cerradas y el hueco del código arreglado.** Nada de esto está publicado: la
2.87.0 es lo último que hay en las tiendas.

- **El paquete de fuente de la extensión ya tiene puerta** (`8a61262`). La cabecera del guion
  prometía una comprobación que **no existía**, y lo único que cazaba un `import` nuevo de fuera de
  `navegador/` era el paso byte a byte de `publicar.yml`, o sea al publicar, costando la versión de
  Firefox. Ahora la hace `navegador/herramientas/fuente.mjs` dentro de `pnpm run comprobar`, en los
  dos sentidos. **Nació roja** sobre `frontend/src/tokens.css`, que seguía listado sin importarlo
  nadie. Tres mutaciones, tres rojas.
- **Los cinco canales se cuentan en el README y en la web** (`8a61262`): «Instalar» va delante de
  «Descargar», con las órdenes verificadas contra lo que publica `canales.yml`. **Arch va con el
  `PKGBUILD` de la web y no con `yay`** —el paquete del AUR no existe— y **winget se dice y no se
  ofrece**. La web está desplegada y comprobada pidiéndole la página, no mirando el verde del flujo.
- **Repaso de `deuda.md`**: de 74 fichas abiertas a 53. Tres estaban hechas y decían «Abierto» —las
  dos de color desde el 2026-12-04 y **la ventana de GNOME, que cerró la ADR 0073** y vio el cliente
  en su Ubuntu el 30 de noviembre—. Y la nota segura queda **decidida**: se deja como está.
- **El hueco del código, al final de la fila y sólo si alguien lo usa** (`2924b16`), aprobado en la
  galería. Lo vio él: con el reloj en medio, una cuenta sin código dejaba un diente **entre dos
  botones**, y la mayoría no tienen código. Ahora la reserva **la decide la lista y no la fila**, así
  que donde nadie tiene código no hay hueco y esas filas ganan 28 px —el usuario cabe entero—.

**Las dos puertas que importaban están abiertas**: Chrome aprobó la 2.87.0 **el mismo día** y Firefox
la sirve. Chocolatey y el PR 501558 de winget esperan moderador, y no dependen de nosotros.

**La 2.87.1 está publicada** (2026-12-10, tarde), con el arreglo del hueco del código. El VPS al día
—comprobado leyendo la bóveda de Tempero, no con `--version`—, **Firefox ya la sirve pública** y Chrome
la subió (`crxVersion 2.87.1`, `uploadState SUCCEEDED`, en revisión). Los cinco canales preguntados uno
a uno: Homebrew, el AUR y el repositorio de APT sirven la 2.87.1.

**Y volvió el fallo del 2026-12-01: no había máquina de macOS.** La puerta «Las recetas cargan en un
Mac» se canceló a los **quince minutos clavados** —`runner` vacío— y arrastró a los dos trabajos que
cuelgan de ella, así que el tap de Homebrew se quedó en la 2.87.0 **con todo lo demás publicado**.
Relanzar los fallidos (`gh run rerun <id> --failed`, que repite también los saltados que dependían)
lo arregló a la primera. Es falta de máquinas y no nuestro código: conviene mirar siempre ese trabajo
al publicar, porque **la release sale igual** y el único canal que se queda atrás es el de los Mac.

**Ojo con `gh run watch`**: se cayó dos veces con un `HTTP 503` de la API de GitHub y **salió con
código 0** la primera, o sea que dijo «terminado» con la publicación corriendo. La espera buena
pregunta por `status`/`conclusion` del propio trabajo y **trata el 503 como «sigo esperando»**, no
como una respuesta. Es la regla de «un éxito que no mira el código de salida», esta vez con la
herramienta mintiendo en el código de salida.

**Y después, el inglés** ([ADR 0069](adr/0069-el-ingles.md)), que es lo último grande que queda.

**Y dos cosas que apuntó la sesión y no se tocan sin que lo pida**: en el estado «no hay cuentas de
este sitio» ahora salen **dos lupas**, la del campo y la del propio estado —que se dibujó cuando no
había buscador—; y la galería (`navegador/herramientas/galeria.mjs` y sus ocho variantes) **se queda
sin que la corra ninguna puerta**, apuntado en [`deuda.md`](deuda.md).

## Lo que estaba en marcha: el aspecto de la extensión

El cliente pidió el 2026-12-04 **auditar el panel y estudiar un aspecto más moderno**. El plan está
aprobado y vive en `~/.claude/plans/vamos-a-realizar-un-precious-adleman.md`. Cuatro decisiones
suyas: **el panel y las cuatro piezas de la página de una vez**, **la búsqueda entra en el mismo
trabajo**, y **el sistema de referencia y qué se toma de él los elige sobre una galería** —pidió
«verlos todos comparados en una galería de artefacto completa para decidir»—.

**Entregas 0 y 1 hechas** (`30aad2a`, empujado): las cuatro fichas de deuda y las tres guardas, cada
una mutada en rojo. La tercera **nació roja sobre código publicado** y lo arregló: `#d8d8de` —la
cara de la esfinge apagada— se pintaba en dos iconos sin estar medida en ninguno.

~~**Siguiente acción concreta: la Entrega 2, la galería.**~~ **Hecha el 2026-12-09, y el resultado
fue «ninguno»** (arriba). Cuatro esqueletos —`vercel` + `vercel-dark`,
`raycast`, `binance`, `warp`— con **capturas de verdad del panel compilado**, interceptando
`/panel.css` en `navegador/herramientas/capturas.mjs` y sirviéndolo concatenado con la hoja de la
variante; más los tres niveles de identidad sobre la pantalla de la lista, y **el buscador dibujado y
filtrando de verdad**. Y al lado de cada opción, los números que convierten el gusto en coste:
parejas de color nuevas, cadenas de texto que añade y qué restricción rompe.

**Ojo con una parte del plan que ya está muerta**: describe la segunda guarda como una prueba en Go
que lee `panel.css` y exige una nota `par:` por declaración. **No se hizo así y no se debe hacer
así**: son 74 declaraciones de color y 36 de las 42 de `color:` heredan el fondo de un antepasado, o
sea que el dato no está en el fichero. La guarda **mide en un Chromium de verdad** —sube por los
antepasados a por el fondo efectivo y aplica el umbral de la WCAG según el tamaño de la letra, en
seis escenas y los dos temas— y vive en `navegador/pruebas/panel.spec.ts`.

**Y esto va antes de la traducción al inglés** ([ADR 0069](adr/0069-el-ingles.md)), que es lo último
grande que queda: después significaría traducir dos veces las cadenas que el rediseño añada.

**Y lo de maximizar en KDE queda como deuda**, por decisión suya el 2026-12-04 —«como el resto es
aceptable KDE lo dejamos como deuda»—: la 2.85.2 lleva el arreglo del margen y **sigue sin
maximizar bien**. Con `ESFINGE_SIN_MARCO=1` sí lo hace, que es el único dato medido y el que dice
dónde mirar el día que se retome. Ficha en [`deuda.md`](deuda.md). **No se toca sin que lo pida.**

**Lo de esta sesión (2026-12-01)**: el marco de Linux, hecho de verdad al tercer intento, y **KDE
comparado pieza a pieza con Apolo**. Publicadas la **2.82.0**, la **2.83.0** y la **2.84.0** —VPS
actualizado y comprobado en las tres— y la **2.85.0** dejada en el CI.

**La causa del marco estaba en el fuente de GTK** y no en Esfinge:
`gtk_window_should_use_csd` le pregunta al compositor si prefiere decorar él, y **Mutter no ofrece
ese protocolo y KWin sí**. Eso explica a la vez que GNOME saliera bien a la primera, que
`Frameless` no sirviera y que el primer arreglo no hiciera nada en KDE. Lo cierra
`gtk_window_set_titlebar`, que enciende `client_decorated` y hace que KWin se aparte. **Y los
valores del marco son los de Apolo**, copiados y no derivados — derivarlos por mi cuenta es lo que
costó la vuelta de la sombra de GNOME.

**Y lo que vio él en Kubuntu, arreglado**: la cabecera de la barra lateral es una banda de canto a
canto, el icono de plegar sale del juego del escritorio, las pestañas de Ajustes se reparten el
ancho sin salirse, y el doble clic maximiza en los dos escritorios. Más la comparación con Apolo:
ocho diferencias de valor y **tres que eligió él sobre capturas** —casilla a 16 y pomo a 18
**sabiendo que Breeze dice 20**, el encabezado de grupo y las notas del bloque a la columna del
control—. Todo en la [ADR 0074](adr/0074-kde-con-breeze.md).

**Lo único que queda de su lista**: «al maximizar no llena la pantalla». **Pedida una captura con la
ventana maximizada** y la línea de `~/.config/esfinge/marco.log`, que el programa escribe al
arrancar diciendo qué encontró. Desde aquí no se ve la causa y no se va a adivinar por cuarta vez.

## El marco de KDE, en la 2.83.0 — y la causa, por fin leída (2026-12-01)

Con la 2.82.0 **seguían saliendo dos barras** en Kubuntu, y la captura del cliente
enseñaba además **un icono genérico** en la barra de título y en la de tareas.

**La causa está en el fuente de GTK** (`gtk_window_should_use_csd`): en Wayland,
GTK le pregunta al compositor si prefiere decorar él. Mutter no ofrece ese
protocolo y **KWin sí**, así que en GNOME GTK dibuja el marco y **en KDE le pide
la barra a KWin a propósito**. Por eso `Frameless` no servía, por eso GNOME salió
bien a la primera, y por eso el arreglo de la 2.82.0 no hizo nada en KDE: cambiaba
la barra de GTK por una vacía y **en KDE GTK no crea ninguna**.

**Lo que lo arregla**: ponerle una de todas formas. `gtk_window_set_titlebar`
enciende `client_decorated`, y entonces GTK le dice a KWin que decora él. Son dos
casos y antes sólo se trataba uno — en GNOME se cambia la que hay, en KDE se pone
la que falta, y esto último **deshace y vuelve a montar la ventana**, que es el
precio de llegar con el webview ya dentro.

**Y el icono** era otra cosa de la misma captura: no se le pasaba a Wails ni
`ProgramName` ni `Icon`, así que el `app_id` era `esfinge-gui` y no casaba con
ningún `.desktop`. Ahora va `esfinge`.

**Lo que hay que mirar en su máquina**: una sola barra en Kubuntu y en su Ubuntu,
el icono de Esfinge en la barra de tareas, y que la ventana **se vea y funcione**
—el riesgo nuevo es el remontaje: si el webview no lo aguantara, saldría en
blanco—. Si falla, `ESFINGE_SIN_MARCO=1` vuelve a lo de antes, y **queda una línea
escrita en `~/.config/esfinge/marco.log`** que dice qué se encontró y qué se hizo.

## KDE, comparado pieza a pieza con Apolo (2.85.0, 2026-12-01)

Lo pidió él —«quiero que sea idéntico»— y se hizo **mecánicamente**: las dos hojas
partidas en reglas y comparadas por pieza, 118 contra 116, midiendo en el navegador lo
que el volcado no resolvía. **Ocho diferencias de valor**, aplicadas sin preguntar
—hueco y sangría de la barra lateral a 6, cabecera a 12, la flecha del desplegable de 10
a 8 del borde, y los rellenos de la tarjeta de grupo y de la banda de versión—. **Y tres
que eligió él sobre capturas**: casilla a 16 y pomo a 18 como Apolo **sabiendo que el
fuente de Breeze dice 20**, el encabezado de grupo a la columna del control, y las notas
y avisos del bloque a esa misma columna.

Lo que deja escrito, en la ADR 0074: **una comparación mecánica empareja por nombre**,
así que no ve lo que cada proyecto llama distinto —la de las notas se escapó y salió de
mirar la captura—; y **cuando Apolo y el fuente del sistema no coinciden, eso se enseña
en capturas y lo elige quien encarga**.

## Pendiente de Nacho: el acuerdo de Firefox

El envío a las tiendas de la 2.84.0 falló: Mozilla pide **aceptar su acuerdo de
distribución nuevo** antes de volver a admitir la clave de API, y eso lo hace el
titular en el navegador. Chrome se queda sin subir con ello, porque va detrás en el
mismo trabajo. **No cuesta nada todavía** —esa versión no toca `navegador/`— y
**deja de ser gratis en la primera que cambie la extensión**. El 2026-12-01 AMO daba
**429** hasta para entrar, así que se espera. Está en `docs/deuda.md` con el camino
para reempujar ese canal solo.

## Después: Windows, que sigue sin abrir desde la 2.72.0

**Lo primero al volver: Windows, que sigue sin abrir desde la 2.72.0.** Es el único tapón que queda y
**no se puede cerrar desde aquí**: hace falta compilar el artefacto con las tres válvulas
(`ESFINGE_SIN_VIDRIO`, `ESFINGE_SIN_SNAP`, `ESFINGE_SIN_CLASE`) y que el cliente lo arranque en su
Windows 11 ARM. Después, **la traducción al inglés** (ADR 0069).

**Y lo de KDE que falta por ver en una máquina**: nada de esto se ha visto en Plasma. Toca Kubuntu
sobre su Ubuntu ARM y, después, Fedora KDE. **Dos elecciones de icono van marcadas a propósito** —la
tarjeta y la apariencia—, porque Breeze no tiene el glifo exacto y se comprobó nombre a nombre.

**Lo que hay que mirar al retomar, además de Windows:**

- **winget: de quince PRs a uno.** Las cifras que había aquí —cuatro y luego siete— **eran mías y
  estaban mal, por un `--limit` que truncaba**. Lo real eran catorce de Esfinge más uno de Apolo del
  27 de octubre. Cerrados los trece superados por decisión del cliente; queda el de la última
  versión. **Y el flujo abre uno nuevo en cada versión**, así que la pila se rehace sola: eso se
  decide, no se deja correr.
- **Chocolatey se quedó en la 2.79.1** y no ha pasado de ahí: van tres versiones por detrás.
- ~~Nada de GNOME se ha visto todavía con el marco propio.~~ Visto y aprobado el **2026-11-30**.

**Lo de GNOME, en detalle**: **la fase entera**
([ADR 0070](adr/0070-gnome-con-yaru.md)). Lo de Windows se aparcó a petición del cliente —«vamos a
dejar Windows para mañana, vamos a cerrar los sistemas que quedan antes»— y **sigue siendo lo primero
al retomar**, abajo. **Todo está comprometido y empujado** —el último es `bf4da89`—; lo que no ha
salido es **una versión**, y van ya siete commits esperando a que Windows abra.

Lo que entró con GNOME: la paleta de Yaru (dos temas más, medidos), `sistema-linux.css`, **21 iconos
de Yaru** con su cosechador, la anatomía de Ubuntu —lista en tarjeta, AdwHeaderBar con el título
centrado, AdwToggleGroup, AdwClamp de 600—, once pruebas que miden, una prueba en Go que respalda la
licencia contra los SVG de origen, `TERCEROS.md` y la atribución dentro de Ajustes. Y de paso,
**Fluent y Yaru tienen ya los mismos 21 nombres**: `texto`, `ficheros` y `tema` no estaban en
ninguno de los dos, así que en Windows esas filas mezclaban dos juegos.

**Y lo que hay que saber de cómo se hizo, porque vale para KDE**: de los siete arreglos de la fase,
**seis los encontró mirar una captura y no una prueba**. La lista está en la ADR. La segunda vuelta
—comparar control por control con la hoja de Apolo antes de escribir— ahorró la mitad; la otra mitad
salió de sacar la captura y mirarla.

**Y la barra de menús se fue de GNOME** ([ADR 0071](adr/0071-el-menu-en-gnome.md)), que es lo que
el cliente vio al probar la 2.77.0 en su Ubuntu. En su sitio, un botón en la cabecera con los dos
enlaces de ayuda —lo único que no estaba en ninguna otra parte—, y los atajos de Ctrl+1 a Ctrl+6
repuestos por la ventana. **Windows queda abierto a propósito**: allí el menú es nativo de Win32 y la
ventana es `Frameless`, así que no se sabe si llega a dibujarse.

**Y de paso, la puerta cazó una carrera de datos de verdad**, que no era de esto: el cerrojo de
`llavePrincipal` protegía el campo y no los bytes, así que copiar la clave de la bóveda personal
mientras otra goroutine la borraba se llevaba **media clave a ceros**. Arreglada, con una prueba que
mira la consecuencia y no la bandera del detector —no se reproduce a voluntad—.

**Y tres cosas las eligió el cliente sobre capturas**: las pestañas de Ajustes **en una fila con el
glifo encima** —descartó ensanchar la ventana—, `star-new` para «Generar» y los grupos de Ajustes sin
glifo. Están en la ADR 0070.

**Falta verlo en una Ubuntu**: ahí no se ha visto nada de esto. Está en [`deuda.md`](deuda.md) con lo
que hay que mirar. **No hace falta esperar a una versión para eso**: `compilar.yml` a mano deja un
`Esfinge-Linux-arm64` que se ejecuta tal cual —recordando el `chmod +x`, que el artefacto de GitHub
no conserva el bit—. Lo que sí espera a que Windows abra es **sacar la versión**.

**Lo anterior**: cuatro versiones publicadas —la **2.71.0**, la **2.72.0**, que cierra Windows con el
instalador de marca ([ADR 0067](adr/0067-la-marca-lleva-letra-propia.md)); la **2.72.1**; y la
**2.73.0**, con la fase de macOS ([ADR 0068](adr/0068-macos-con-golden-gate.md))—. El VPS está en la
**2.73.0**.

> ## ⚠ Lo primero al retomar (2026-11-24): Esfinge no abre en Windows
>
> **Es lo único que importa y está sin resolver.** La ficha entera, con todo lo medido y todo lo
> descartado, está en [`deuda.md`](deuda.md) — **se lee antes de tocar nada**, que ahí está la mitad
> del trabajo de ayer.
>
> **En una línea**: la 2.71.0 abre y la 2.74.0 no. El proceso **vive**, el WebView2 **arranca** y
> sirve la página, la interfaz **habla con Go** —contesta `Plataforma` y `VerPreferencias` en el
> registro— y **la ventana no se enseña jamás**, ni forzándola a los tres segundos.
>
> **El siguiente paso está compilado y esperando**: `ebc246d` trae tres interruptores para acotarlo
> en tres arranques. El artefacto es `Esfinge-Windows-arm64` de
> https://github.com/webcafeina/esfinge/actions/runs/45182350930 y se prueba así, de uno en uno y
> matando `Esfinge` y `msedgewebview2` entre pruebas:
>
> ```powershell
> $env:ESFINGE_SIN_VIDRIO = "1" ; .\Esfinge.exe
> $env:ESFINGE_SIN_SNAP   = "1" ; .\Esfinge.exe
> $env:ESFINGE_SIN_CLASE  = "1" ; .\Esfinge.exe
> ```
>
> El que haga salir la ventana es el culpable. Y con `ESFINGE_DIAGNOSTICO=1` Wails escribe lo que hace
> en `%APPDATA%\Esfinge\diagnostico.log`, que es lo que ha permitido llegar hasta aquí.
>
> **Y se publica igual, que lo decidió el cliente** (2026-11-23, «prefiero sacar la versión»): de la
> 2.77.0 en adelante han salido cinco versiones con Windows roto. No es un descuido ni una excepción
> de un día: es su decisión con el coste delante, y se repite hasta que diga otra cosa. **Lo que no
> cambia es que esto sigue siendo lo primero al retomar.**
> —sacar una versión que no abre en Windows sería la tercera seguida—. Lo que llevan dentro:
>
> - **El arreglo de `comctl32`**, que es un defecto real aunque no fuera la causa: `NewLazySystemDLL`
>   se salta el contexto de activación y trae la 5.82, donde `SetWindowSubclass` sólo existe por
>   número. Con redes en el menú de Snap, en `OnStartup` y en `main`, y pruebas que leen el fuente.
> - **La auditoría de textos aprobada**: 4 fuera, 47 apretados, 18 intactos. De 9.953 a 8.529
>   caracteres, y los de más de 70 **de 37 a 14**.
> - **El instalador**: el guion de NSIS ya lleva BOM —sin ella `makensis` lo lee en la codificación del
>   sistema y se come las tildes— y la carpeta pasa a ser `Webcafeina` sin tilde. Lo de la tilde está
>   **comprobado por el cliente**: instalando en `C:\Esfinge` sí instala.
> - **La barra lateral en macOS con un tema forzado**: bajo vidrio no lleva fondo propio y el material
>   lo elige macOS por la apariencia del equipo, así que al elegir el tema contrario se quedaba del
>   otro color. Ahora recupera su fondo cuando no cuadran.
> - **Y el registro de arranque**: `%APPDATA%\Esfinge\arranque.log`, para que un fallo así deje de
>   ser mudo.
>
> **Lo que sigue abierto por detrás**, cuando Windows se resuelva: **GNOME** (F4), luego **KDE**, y
> después **el inglés** ([ADR 0069](adr/0069-el-ingles.md), decidido y sin empezar). La auditoría de
> textos de la ventana está hecha; **la extensión, la línea de comandos y los correos esperan al
> inglés**, decidido así con el cliente para no hacer el trabajo dos veces.
>
> **Y al abrir sesión, las tiendas**: en winget hay **nueve PRs** esperando moderador —ninguno
> bloqueado ya por el CLA, que el flujo firma cuando el bot lo pide—; Chocolatey sigue en la 2.66.1.

## Nativizar la interfaz (empezada el 2026-11-19)

El plan entero, con las siete decisiones del cliente, está en
`~/.claude/plans/vamos-a-realizar-un-precious-adleman.md`. El método se copia de **Apolo**, donde
esto se hizo entero en octubre: una fase por sistema, con su ficha y su versión, **y las decisiones
tomadas sobre galerías de capturas**. Orden: **Windows → macOS → GNOME → KDE**.

### Hecho y comprometido

- **F0 · la costura** (`918cdc2`). `internal/entorno` contesta en qué escritorio corre —lee
  `XDG_CURRENT_DESKTOP`, que es una lista— y `Plataforma()` devuelve sistema, escritorio y vidrio de
  una vez. `frontend/src/plataforma.ts` lo resuelve **antes del primer pintado** y deja los atributos
  en la raíz, así que el aspecto de otro sistema se puede pedir por la URL (`?sistema=windows`,
  `?escritorio=kde`) — **que es lo único que permite mirar los cuatro desde este VPS**. Que eso no
  entre en el binario del cliente lo vigila `frontend/herramientas/sin-simulacion.mjs`, que lee lo
  construido.
- **F1 · Windows con Fluent** ([ADR 0064](adr/0064-windows-con-fluent.md), `9d2595a`). Dos paletas de
  WinUI, `sistema-windows.css` con la escala de Fluent, los **iconos de Fluent** cosechados por
  `herramientas/iconos/fluent.py` y seis pruebas que miden. El contraste pasó de 132 medidas a **264**.
- **Los textos, mucho más cortos** (`b532f8e`). 67 reescritos; fuera GitHub de la ventana.
- **La marca sale de la barra lateral** ([ADR 0065](adr/0065-la-marca-sale-de-la-barra-lateral.md),
  `71de316`+). El cliente eligió sobre cuatro tratamientos en capturas: **arriba nada y al pie el
  número de versión**, en los cuatro sistemas. Deroga esa parte de la 0021.
- **F2 · la estructura y el marco** ([ADR 0066](adr/0066-el-marco-en-windows.md), `7efc870`,
  `7dccb50`, `9db2510`). Nace `TarjetaAjuste` —la SettingsCard de WinUI, **mismo marcado en los
  cuatro sistemas y una gramática por sistema**— con `Interruptor`, su píldora de Fluent; la barra de
  título la dibuja Esfinge, con sus tres botones sobre `window.runtime` y **el doble clic, que Wails
  no trae**; y las pestañas de Ajustes llevan su glifo, para lo que Windows estrena su propio control
  segmentado —la SelectorBar— en vez de la píldora de macOS.
- **Publicado en la 2.70.0** el 2026-11-19 y en la **2.71.0** el 2026-11-20, las dos en verde en los
  seis objetivos y con el VPS actualizado y comprobado leyendo la bóveda de Tempero.
- **Y lo que el cliente vio probando la 2.70.0 en su Windows**, que es casi todo lo de la 2.71.0: el
  borde de abajo de campos y botones, la llave dentro del campo de clave, «contraseña.txt» con eñe,
  el orden de la bóveda fuera de la fila de clases y el rótulo de clase sin saltos.
- **El repaso contra el estándar de Windows 11** (`d6bd8c3`, `9ec048a`), que pidió él para no ir
  parcheando lo que se ve: comparado **control por control con la hoja de Apolo**, que es la misma
  especificación ya traducida. Ocho huecos de una vez —barras de desplazamiento finas, relleno y peso
  de los botones, el campo con un píxel en reposo y dos al enfocar, el galón del desplegable, la
  casilla de 20, el foco de casilla y deslizador, el primario y el discreto— más la **capa de
  contenido** con su filete y su esquina redondeada, la banda de versión como **InfoBar**, las
  tarjetas de permiso como InfoBar de severidad, y la cabecera con el **Title de WinUI**.
- **El menú de Snap** (`0062782`), portado de Apolo: ventana hija invisible sobre el botón de
  maximizar que contesta `HTMAXBUTTON`, y que además avisa de cuándo está encima o pulsada porque
  desde que está ahí la página ya no ve el ratón. **Escrito entero en negativo**: si algo falla se
  vuelve sin hacer nada y Esfinge queda como estaba.
- **El instalador** ([ADR 0067](adr/0067-la-marca-lleva-letra-propia.md), `a1af024`, `33070e3`): era
  la plantilla de Wails tal cual —en inglés y con el pie de Nullsoft—. Ahora en español, con sus
  textos, y con **el logo completo y el nombre en Space Grotesk**, que el cliente eligió sobre cuatro
  direcciones tipográficas. **La esfinge a trazo se retira**; el único sitio que no sale solo es el
  historial vacío, que está en `deuda.md`.
- **El CLA de winget lo firma el flujo** (`f68ccb2`). Se comprobó que **no se queda registrado por
  cuenta**: cada versión abre un PR que se queda con `Needs-CLA` sin avisar, y así se amontonaron
  tres. **Chocolatey sigue rebotando** porque modera la 2.66.1 desde el 18 —se reempuja con
  `gh workflow run canales.yml -f version=<la que toque> -f canal=chocolatey` cuando se desatasque—.

### Lo que queda de la fase de Windows

- **Nada de código: está entero.** Lo único pendiente es publicar la 2.72.0 —ver el aviso de arriba—
  y que el cliente mire en su máquina **lo que desde aquí no se puede juzgar**: la tipografía, Mica,
  que la ventana arrastre y se redimensione, y **si el menú de Snap sale de verdad**, que ninguna
  compilación dice.
- **Y la anatomía es un compromiso para los cuatro sistemas**, dicho por el cliente al dar el visto
  bueno: *«hay que tener en cuenta de adaptar esta anatomía/estructura también en todos los sistemas
  y entornos, incluido Mac»*. Como el marcado ya es el mismo, cada fase es escribir una hoja.

### Lo que el cliente dejó dicho y vale para lo que viene

- **La esfinge a trazo se retira de donde esté**, y la marca es el logo completo con el nombre
  ([ADR 0067](adr/0067-la-marca-lleva-letra-propia.md)). De los cinco sitios donde está, cuatro salen
  solos; el historial vacío no, y está en `deuda.md`.
- **La anatomía vale para los cuatro sistemas**, el Mac incluido. Como el marcado ya es el mismo,
  cada fase es escribir una hoja.
- **Y la referencia de cada sistema es la hoja de ese sistema en Apolo.** Compararla control por
  control encontró ocho huecos de una vez; ir detrás de lo que se ve en una captura, de uno en uno.

### Y lo que viene después de Windows

**macOS**, que es la fase siguiente. Antes de empezarla hay que volcar **en una sola pasada** el kit
de Apple en Figma (`uCn3dR3MxX8byi1d2oFmJD`): Figma corta a unas veinte consultas, así que se va con
la lista hecha —Forms, Toggles, Buttons, Sidebars, Toolbars, Windows, Materials y Colors—.

## Lo último grande, hecho: los seis objetivos y los canales (2026-11-16)

**Las seis fases publicadas, de la 2.62.0 a la 2.66.1.** Es lo último grande del proyecto y cierra
[`siguiente.md`](siguiente.md). La ficha entera es la [ADR 0061](adr/0061-las-arquitecturas-y-los-canales.md),
y el catálogo de nombres que lo hizo posible la [0060](adr/0060-un-nombre-por-adjunto-y-un-solo-sitio.md).

**De 28 adjuntos a 37, y de ningún canal a cinco.** Hoy Esfinge se instala con `apt`, con `dnf`, con
`brew`, con `choco` y con `makepkg`, además de bajando un fichero.

### Dónde está la verificación por sistemas (2026-11-17)

| Sistema | Qué se ha visto |
|---|---|
| **Ubuntu 26.10 ARM** | `apt install` desde el repositorio, los dos iconos, la ventana, **la AppImage arreglada** y `apt upgrade` a la 2.68.0 |
| **Fedora ARM** | `dnf install` desde el repositorio, **la clave comprobada** —huella completa, la nuestra—, el icono, la ventana y **la cabecera de GNOME** |
| **Windows 11 ARM** | El instalador de arm64, **el marco de Fluent**, **el icono de los `.esf`** y que una instalación a mano **no deja marca de gestor** |
| **Arch Linux ARM** (en su otro Mac) | `makepkg -si` construyendo e instalando el PKGBUILD, el fichero del gestor diciendo `pacman`, y **la banda diciendo «la instala tu gestor de paquetes» con un solo botón** |
| **macOS** (VM de VMPal) | **2026-11-19**: `brew install` de la fórmula —`esfinge 2.69.0`, binario **arm64** nativo— y `brew install --cask`, con la aplicación abriéndose **sin que macOS la bloquee** —el `xattr` de la cuarentena contesta «No such xattr»— y `brew outdated --cask` **sin listarla**, que es lo que dice `auto_updates`. Y un dato para la web: **no hizo falta `brew trust`**, porque `brew install` confía en lo que se le pide explícitamente | **Y el 2026-12-11, lo que esa prueba no tocó**: instalar **desde el DMG** en un Mac mini M1 nuevo. Homebrew quita la cuarentena él, así que aquel día Gatekeeper ni se asomó; descargando el DMG con el navegador, macOS dice **«está dañada»** —no «no se puede verificar»— y **no ofrece el «Abrir de todos modos»** al que mandaban el README y la web. Abre quitando la cuarentena a mano, comprobado por el cliente. **La causa era nuestra**: Wails firma el paquete y el flujo le metía el puente y el servidor MCP dentro **después**, rompiendo el sello —`a sealed resource is missing or invalid`, con los dos ficheros nombrados—. Un sello roto no es lo mismo que no tener firma: sin firma macOS deja abrirla desde Ajustes, como hace con Apolo; con el sello roto dice «dañada» y no ofrece nada. Arreglado en `armar-dmg.sh` —se firma de dentro afuera y se afirma con `--verify`— y **comprobado el mismo día en ese Mac mini con la 2.88.0: desde el DMG sale el aviso de siempre —«no se puede verificar al desarrollador», que se acepta en Ajustes del Sistema— y abre**. Que ese aviso siga saliendo es lo correcto: la firma arregla el «dañada», y lo que lo quitaría es notarizar. Es la primera vez que el camino de bajar el DMG con el navegador se recorre entero en una máquina de verdad. |

**Con esto, el proyecto se queda sin nada sin ver en una máquina** salvo lo que depende de
terceros. Lo que queda abierto está en [`deuda.md`](deuda.md) y es: que `choco` o `winget` dejen la
marca de gestor —hace falta que aprueben una versión— y **la actualización sola de Linux** (ADR
0062), que necesita una versión **posterior a la 2.68.0** para poder ofrecerse.

**Y lo visual no se toca**: lo dijo el cliente el 2026-11-17 —«todo esto de lo visual lo tocaremos
en otra fase posterior»—. Lo que se vea raro se apunta.

**Y dónde está cada máquina del cliente** (2026-11-17, porque no saberlo costó media mañana): las
VM de **Ubuntu 26.10 ARM**, **Fedora ARM** y **Windows 11 ARM** están en el Mac con el que trabaja; y
hay una de **Arch Linux ARM** —de verdad, con `pacman` 7.1.0— **en su otro Mac**. Si hace falta Arch,
**es ésa**: montar uno nuevo no es una opción razonable hoy —Arch ARM no publica ISO instalable, con
`archboot` la VM se quedó sin arrancar, y las derivadas vivas (Manjaro ARM) no arrancan por UEFI—.

**Y una cosa que vive fuera de este repositorio**: en `~/proyectos/apolo/docs/siguiente.md` hay
**un cambio escrito y sin comprometer** (2026-11-17) con lo que Esfinge tiene del plan de canales y
Apolo no — winget y Chocolatey sin automatizar, la marca de gestor en Windows, y su comprobación
final saliendo con `exit 0`. Lo comprometerá el cliente al abrir la sesión de Apolo. Si al llegar
ahí ya no está, es que lo hizo.

### Lo primero al retomar (2026-11-19 o siguiente sesión)

1. **La última milla de los canales, que es lo único nuestro que queda abierto**: seis canales
   publicados y firmados y **ni el README ni la web los nombran** —ofrecen sólo ficheros sueltos—,
   así que las órdenes de instalar desde un canal viven únicamente en `docs/` y en `CLAUDE.md`. Está
   en [`deuda.md`](deuda.md) con lo que ya se sabe: la de Homebrew es **una sola línea**, sin
   `brew trust`. Es escribir dos secciones, una en el README y otra en `web/index.html`.

2. **Lo que no depende de nosotros**: que **Chocolatey** apruebe y que un moderador voluntario mire
   [el PR de winget](https://github.com/microsoft/winget-pkgs/pull/482164), que tiene la validación
   automática pasada desde el 2026-11-17.
   **2026-11-20**: de winget se amontonaron **tres PRs** porque cada versión abre el suyo y dos se
   quedaron con `Needs-CLA` sin que nadie lo mirara. **Eso ya no pasa**: el flujo firma el CLA al
   abrir el PR (`f68ccb2`). Lo que queda de winget es sólo el moderador.
   **2026-11-19**: su moderador **devolvió el paquete el 18** y no por el paquete —las dos sumas le
   cuadraban— sino **por el idioma de la ficha**: la quiere en inglés, con el español detrás si se
   quiere. Corregida y **reempujada esa misma versión** con el canal suelto nuevo,
   `gh workflow run canales.yml -f version=2.66.1 -f canal=chocolatey`. Su página dice ya
   «**Maintainer updated, waiting for Reviewer**», así que **no hace falta escribir nada en su cuadro
   de comentarios**: el reempuje es la respuesta. Y se midió que **mientras hay una en revisión no
   entra otra** (la 2.69.0 recibió 403), así que el día que aprueben hay que **subir la 2.69.0 con
   ese mismo canal suelto** — la tienda no vio la 2.67, la 2.68 ni la 2.69.

3. **El disco del VPS**, por si vuelve a apretar: el 2026-11-17 estaba al **97 %** y se dejó al
   **77 %** (46 GB libres). Lo que queda disponible sin tocar nada vivo son **los 102 volúmenes de
   Docker con la base `ensayo`, unos 16 GB** — el cliente los dejó «para la próxima». **Lo que no se
   toca**: los dos volúmenes con la base `cronos` («es real y está en uso», dijo él) y los tres que
   usan contenedores vivos. Y la causa de fondo, que **no es de Esfinge**: algo levanta un contenedor
   de base de datos por ejecución y no lo limpia — en dos meses dejó 430 Postgres vacíos.
4. **Lo que no tiene máquina y se dice en voz alta**: openSUSE con `zypper`.

### Lo que dio la primera prueba en su Ubuntu ARM (2026-11-16, con la 2.66.3)

| Qué | Veredicto |
|---|---|
| `apt install` desde el repositorio | **Funciona** |
| El icono de los `.esf` | **Bien** — cierra media verificación pendiente desde hace meses |
| El icono de la aplicación | **Roto**: un cuadrado mostaza en el menú. Arreglado en la 2.67.0 |
| La AppImage | **Ventana en blanco.** Dos causas arregladas; **la pantalla en blanco sigue abierta** y está en [`deuda.md`](deuda.md) |

**Lo que esa prueba destapó y nadie habría visto de otra forma**: que `ubuntu-latest` **ya es Ubuntu
26.04** —con lo que la AppImage de amd64 pedía `GLIBC_2.43` y solo servía ahí— y que **las dos
arquitecturas se empaquetaban en Ubuntu distintos**. Las dos cosas están en `CLAUDE.md`.

**Y lo que no hay que hacer con la pantalla en blanco: lanzar una tercera hipótesis.** Se gastaron
dos —que los ganchos del AppRun no se ejecutaban, y el aislamiento de WebKit— y las dos eran falsas;
la que acertó salió del registro que mandó el cliente. Lo siguiente es una **AppImage con el
inspector dentro**, como se hizo con el vidrio de macOS.

### Las cinco claves, y lo que pasa si se pierden

En `~/.config/esfinge-paquetes/claves/`, con permisos 600, y **el cliente tiene una copia fuera del
equipo**: la GPG de los paquetes con su frase (hexadecimal), la del AUR, la del tap y la de
Chocolatey. La carpeta está **aparte de la de la bóveda a propósito**: en un Mac `~/.config/esfinge`
y `~/.config/Esfinge` son la misma, y la bóveda vive ahí.

**Si se pierde la GPG**, quien tenga los repositorios puestos tiene que importar la clave nueva. La
huella de la de hoy es `A5EB6616 98A76995 110854ED E041AEF6 1C89D952`, y su pública está en el
repositorio (`empaquetado/linux/esfinge.asc`) y en `esfinge.webcafeina.com/esfinge.asc`.

### Tres cosas que no se cambian sin preguntar

1. **Los canales cuelgan de `publicar.yml` con `needs:`**, nunca de `on: release: published`: ese
   evento **no se dispara** cuando la publicación la crea `GITHUB_TOKEN`, así que copiar los flujos
   de Apolo daría canales que no se actualizan nunca y en silencio. Lo vigila una prueba.
2. **El `.rpm` va firmado**, porque su repositorio lleva `gpgcheck=1`. Sin firma, `dnf` lo rechaza —
   pasó con el de la 2.65.3 y es lo que destapó el agujero.
3. **El `zap` de Homebrew no se lleva la bóveda.** Son las contraseñas de alguien.

### Lo que el AUR tiene pendiente, y no es nuestro

**Su registro de usuarios sigue cerrado** —lo estaba ya cuando se publicó Apolo—, así que no hay
cuenta y la clave no está registrada en ninguna. El trabajo del AUR **avisa y sale bien** mientras
sea así, perdonando ese error y **ninguno más**, y Arch se sirve del PKGBUILD que publica la web. El
día que abran, empieza a funcionar sin tocar una línea.

### Y lo que costó, que es la mitad del valor de estas fases

**Seis intentos de publicar se cayeron**, todos con el resto en verde y ninguno dejando una
publicación a medias —la puerta es todo o nada—. Las causas están en `CLAUDE.md`, y las tres de la
fase 4 y las tres de hoy tienen la misma forma: **cada una falló en un sitio que ninguna de las tres
puertas de aquí mira**. Un fichero suelto en la raíz que `.gitignore` no nombraba; un guion probado
con el único argumento que no falla; una carrera que solo pierde una máquina cargada; un trabajo que
leía un fichero del repositorio **sin hacer `checkout`** —y Docker, cuando la ruta no existe, monta
un directorio vacío sin decir nada—; y un entorno de despliegue que solo admitía la rama `main`
cuando una publicación viene de una etiqueta. De las cinco, cuatro dejaron una prueba que las caza.

## La primera rotación, hecha, y el fallo que destapó (2026-11-12)

**El cliente rotó la bóveda de proyecto de Tempero**, que es la primera rotación de verdad del proyecto, y
**funcionó entera**: pedir las llaves del titular al servidor, comparar su huella, recifrar el cuerpo,
resellar solo las ranuras vivas y subir. Los siete secretos siguen siendo **byte a byte los mismos**
—comprobado por las ocho cifras del SHA-256 de los siete contra el `.env` de origen, sin que ninguno se
viera—. *Rotar cambia el cifrado, no los valores* ya no es una frase: está medido.

**Y a los minutos destapó un fallo de severidad Alta, que es lo que esta rotación ha valido de verdad.** La
pasada de una bóveda compartida se construye en **tres** sitios y el gancho `RecogerLaCadena` —lo que recoge
la cadena nueva por la bóveda personal, la única que abre la ranura sellada hacia su identidad— estaba en
**dos**: la ventana y la extensión. En `internal/cli` no, y la bóveda personal que hacía falta era el primer
parámetro de esa misma función. Resultado: **el VPS se quedó sordo**. Bajaba el documento nuevo, no sabía
abrirlo, **servía su copia de antes con un aviso** y ni recibía lo que se escribiera ni podía subir lo suyo.
Para siempre, no hasta el reintento siguiente.

**Arreglado el mismo día y publicado en la 2.61.1**, con las tres puertas en verde —`comprobar: 0`, 200 de
la extensión, 156 del e2e— y **el VPS ya al día**: `formato = 2`, época `34a7ed5e66ad4…`, serie 40, el sobre
`contenido` dentro, **el aviso desaparecido** y los siete secretos saliendo al entorno de un proceso con las
mismas ocho cifras de antes. La 2.61.0 queda al lado como `esfinge-ANTERIOR`.

**Tres cosas que deja escritas**, y son más valiosas que el arreglo:

1. **La prueba que lo caza estaba pedida por su nombre en el plan** —«`paseo_test.go`: la ventana rota y el
   servidor sigue sacando el secreto»— **y no se escribió**. Lo que sí había era la misma escena **con la
   ventana a los dos lados** (`acceso_entre_cuentas_test.go`, paso 9), que pasa en verde con el agujero
   dentro. Ahora es el **paso 10** del paseo, mutado y rojo.
2. **El fallo solo existe si ya hay una copia anterior a la rotación.** Bajando la bóveda por primera vez
   después de rotar no hay nada que recoger y todo funciona — que es exactamente por lo que parecía cubierto.
3. **Dos frases eran parte del fallo**: el error decía «ciérrala y vuelve a abrirla para seguir» cuando el
   comentario de `RecogerCadenaDe` ya decía que **reabrir no sirve**, y el comentario del campo del
   sincronizador decía que el gancho «lo pone `internal/app`». Cuando algo hay que ponerlo en N sitios, el
   comentario que nombra uno **es parte del fallo**.

**Lo que queda de esto**: «Zeri's Coffee», la otra bóveda compartida con el VPS, **sigue en formato 1** y se
puede rotar cuando el cliente quiera —ahora sin la arista—. Y las dos tiendas sirven la 2.61.0 desde hoy,
así que la flota está entera al día.

### Y una batería de capacidades en el VPS, que encontró tres fallos más (2026-11-12, tarde)

Probar a mano lo que ya estaba publicado. **`exportar` decía «La bóveda está cerrada» con la bóveda
abierta** —cinco métodos usaban la clave de bóveda como prueba de «abierta» y un titular del formato 2 no la
tiene—, **`boveda exportar -o` no existía** aunque lo prometía su propio ejemplo, y **el mínimo de
`--generar` en hexadecimal eran 15 caracteres, o sea 60 bits**, con el comentario de la función, `CLAUDE.md`
y su fila de deuda diciendo 16. Las tres saldadas en la **2.61.2** y la **2.61.3**.

**Lo que deja, que vale más que los arreglos:** dos vigilantes que **leen el fuente** —uno se pone rojo si
alguien vuelve a preguntar `b.llave == nil` a mano, otro recorre el árbol de comandos y exige que cada
bandera nombrada en la ayuda exista, que es lo que habría cazado también el `-q` de la vez anterior—, y
**una sola tabla** para los campos que `crear` y `editar` saben poner, donde antes había tres listas.

**Y una red wifi se crea ya desde la línea de comandos** (`--ssid`, `--seguridad`, `--oculta`), que es una
decisión del cliente contra la recomendación de aquí: una bóveda de proyecto **se gestiona donde se gestione
el proyecto** —y eso puede ser el VPS— mientras el QR se enseña en el equipo de quien lo necesita.

**Y una batería con agentes de verdad** (cuatro encargos en una bóveda de pruebas: desplegar, rotar, crear,
inventariar) **la pasaron los cuatro**: ninguno usó `ver` ni `exportar`, y ningún secreto pasó por ninguna
conversación. De ahí salió **F6**: `--ayuda` no existía —`--help` era la única, en un programa que habla
español— y dos de los cuatro gastaron turnos en ella. Arreglada en la **2.61.3**, normalizando el nombre en
la raíz, con una prueba que recorre el árbol entero.

**Lo que sigue sin poder probarse desde aquí**: que un QR lo lea **un móvil** de verdad, y el código de un
solo uso, porque la semilla no se puede escribir desde la línea de comandos **a propósito** (cualquier cadena
de letras es base32 válida y una mal copiada deja la cuenta sin segundo factor sin que nada avise).

## Las dos publicaciones de la clave de contenido, fuera (2026-11-10)

**Las dos están publicadas.** La **2.60.0** —la A, que solo lee— salió por la mañana, y con Firefox
(`public 2.60.0`) y Chrome al día por la tarde se cumplieron las tres condiciones, así que **la B se
fusionó y salió en la 2.61.0**, que ya escribe el formato 2 y rota. Las dos puertas en verde sobre el
commit de la etiqueta, los siete trabajos del flujo también y **28 adjuntos** en la publicación. Y **la
extensión de la 2.61.0 está aprobada y publicada en las dos tiendas** desde el 2026-11-12 —comprobado:
Firefox sirve `2.61.0` por su API y la ficha de Chrome también la enseña—, así que **la flota entera está
al día y no hay nada esperando a nadie**.

**El VPS ya tiene la 2.61.0**, con su suma comprobada, la 2.60.0 guardada al lado como
`esfinge-ANTERIOR` y la comprobación que de verdad dice que va: `esfinge boveda listar --compartida Tempero`
saca sus siete secretos.

**Y lo que queda no es trabajo, es una decisión del cliente**: **la primera rotación**. Nada pasa al formato
2 por su cuenta —no hay migración perezosa, y fue a propósito—, así que el estado de todas sus bóvedas
sigue siendo el de antes hasta que pulse «Cambiar la clave de esta bóveda» o le quite el acceso a alguien.

**El día que lo haga, una cosa que ya está dicha y conviene recordarle**: cualquier equipo o extensión que
siga en una versión anterior a la 2.60.0 **no podrá leer esa bóveda** —dice «actualiza»—. Los dos Mac y el
VPS están al día, y **la extensión también en las dos tiendas desde el 2026-11-12**; aun así la regla
sigue valiendo para la próxima vez, y una extensión con la 2.60.0 lee el formato 2 sin problema.

## Lo que lleva dentro la publicación B (2026-11-10)

**Vivió en la rama `clave-de-contenido-b` hasta el 2026-11-10**, y el porqué de esperar sigue siendo la
regla: la primera versión con la B dentro ya escribe el formato 2, y si hubiera llegado antes que la A, el
otro Mac y la extensión se habrían encontrado una bóveda que no saben leer —y la extensión no se puede
forzar a actualizarse—. Se fusionó cuando se cumplieron las tres: la A publicada, Firefox y Chrome al día.

### Lo que cambió el diseño: rotar cambia las dos claves

Al ir a escribir la B se vio que **con solo la clave de contenido no se corta a nadie de los de antes**: una
ranura de acceso anterior a la 0059 lleva dentro la **clave de bóveda**, y con ella se desenvuelve el sobre
`contenido`, o sea la cadena, o sea todas las claves que vengan después. Comprobado en código —leía una
entrada creada después de rotar, con su secreto— y **elegido por el cliente entre tres opciones**: las dos
claves siempre, las dos solo al migrar, o solo la de contenido diciéndolo. Eligió **las dos siempre**, que es
una regla sola y sin casos especiales.

De ahí tres cosas que no se tocan a ciegas, y están en la ficha:

1. **Una bóveda de proyecto se queda con la clave de la personal**, porque la clave de bóveda de cada
   documento sale **de ese documento** (su ranura principal). Sin eso, un equipo que venga por detrás no
   podría fundir nunca más: reabrir no ayuda, porque lo que reabre es su fichero viejo.
2. **Quien tiene acceso recoge la cadena por su bóveda personal**, y lo hace su propia sincronización
   (`RecogerLaCadena` en el `Sincronizador`). Sin eso, una rotación le deja parado para siempre.
3. **Al fundir con dos épocas salen de un solo lado todas las ranuras**, no solo las que llevan la cadena.

### Hecho

| | |
|---|---|
| **B1** · `bb47d31` | `internal/boveda/rotar.go`, las dos claves, la cadena que hereda, el formato como consecuencia de la época, y dos fallos de la A1 que esto destapó: `Abierta()` preguntaba por la clave de bóveda y un titular abierto por el camino viejo no sabía quién era |
| **B2** | `App.RotarLaClave`, `QuitarAcceso` rotando al final —si rotar falla, **el acceso sigue quitado**— y el método en el puente |
| **B3** | El botón de dos toques en `ElAcceso`, con su línea, y el aviso de quitar el acceso **sin la frase que ha dejado de ser verdad** |
| **B4** | El paseo de dos cuentas contra el servidor de verdad, con dos pasos nuevos: Ana rota con Beto dentro y **a Beto le sigue llegando**, y al quitarle el acceso lo que se llevó ya no abre |
| **B5** | La ficha corregida —decía que la clave de bóveda no cambia nunca—, `seguridad.md`, `formato-boveda.md`, `decisiones.md`, `CLAUDE.md` y la deuda tachada |

### Y las tres cosas que quedaban, hechas

- **El botón ya tiene prueba de interfaz** (`cuentas.spec.ts`): que se encuentra donde está la persona, que
  hace falta pulsar dos veces, que **dice que lo ha hecho** —por dentro no cambia nada que se vea— y que
  después la bóveda se sigue leyendo y escribiendo. Mutada quitando la confirmación.
- **El vector congelado está grabado**: `internal/boveda/testdata/proyecto-formato2.esfinge`, con dos épocas,
  una ranura de acceso viva, la lápida de uno al que se le quitó y el cuerpo cifrado con la clave de ahora.
  Se lee **con el reloj de su época** y afirma, entre otras cosas, que **la clave de bóveda de antes de
  migrar no abre nada**: la deuda congelada en bytes. El generador se borró, como manda la ADR 0022.
- **Y los dos ayudantes que repetían producción se fueron.** Las pruebas de la A rotan con `RotarLasClaves`:
  **136 líneas menos y 52 más**. De paso apareció otro hueco: `CrearProyecto` no se quedaba con la clave de
  la personal, así que una bóveda recién creada no podía rotar hasta cerrarla y volver a abrirla.

### Y la mitad de la B que estaba sin hacer: la extensión

Al cruzar la rotación contra el espejo salieron **tres divergencias**, y la primera es la grave:

1. **El espejo no podía leer una bóveda compartida del formato 2 en absoluto.** Diez de sus métodos
   —`buscar`, `ver`, `poner`, `borrar`, la papelera, los sitios excluidos— pedían **la clave de bóveda** como
   prueba de que la bóveda está abierta, y un titular del formato nuevo no la tiene. Ninguna cruzada lo
   decía porque **el lado de Go nunca le había dado una**: solo producía compartidas del formato 1.
2. **No tenía recogida de cadena**, así que tras una rotación la extensión de quien tiene acceso se quedaba
   parada para siempre, igual que se quedaba la ventana antes de arreglarlo.
3. **Y `clavesQueAbren` propagaba el error** en vez de seguir probando, así que contestaba «la bóveda no
   cuadra por dentro» cuando lo que había que decir es que se ha vuelto a cifrar. (Aquella frase decía
   «ciérrala y vuelve a abrirla», y **también era falsa**: se corrigió el 2026-11-12.)

Más una que me pillé a mí mismo: un atajo pasándole **la clave de la personal** a `laCadenaDe`, cuando el
sobre `contenido` va envuelto con la **de bóveda**. Son dos pasos, como en Go.

Lo cubren **dos cruzadas nuevas** —`compartidaRecoger` y `proyectoFundir`—, una por camino, las dos mutadas.

Así que **la B está lista para fusionar** en cuanto la A esté publicada y la extensión aprobada en las
tiendas. Lo único que no se puede comprobar desde aquí sigue siendo la flota mezclada de verdad.
||||||| 71222ea
||||||| 7d4d634
## Y `main` estuvo en rojo tres horas, por una prueba con dos relojes (2026-11-10)

Lo encontró la puerta al correrla en `main` por otra cosa. Las tres pruebas de la fusión con dos épocas
—que llegaron con la A1— **montaban el escenario con el reloj de verdad y lo ejercitaban con uno de
mentira** puesto a las 09:00: lo que se compara es la fecha del sobre `contenido`, así que **a las 08:39
pasaban y a las 09:05 no**. Se arreglaron por la mañana… **en la rama de la B**, y esa prueba es de la A: en
`main` siguió rota hasta ahora.

Dos cosas que deja, y la segunda es la que importa:

- **El escenario entero va con el mismo reloj**, y si una prueba compara fechas que ella misma fabrica, hay
  que preguntarse de qué reloj sale cada una. Es la familia de «un dato congelado leído con el reloj de
  verdad caduca solo», con la diferencia de que esto **no falla siempre**: falla a unas horas.
- **Un arreglo se pone donde está lo que arregla.** Éste tocaba una prueba de la A y se quedó en la rama de
  la B porque era donde yo estaba trabajando; la puerta de la publicación lo habría parado, que es su
  trabajo, pero tres horas más tarde y con la etiqueta ya empujada.

## `gofmt` entra en la puerta (2026-11-10)

Era lo único de `make comprobar` que faltaba y lo que menos se nota solo: un bloque de campos desalineado
compila, pasa los tests y solo lo ve quien abra el fichero. `internal/agente/protocolo.go` llevaba así quién
sabe cuánto y lo encontró una lectura por casualidad; el mismo 2026-11-10 volvió a pasar con un fichero de
pruebas.

Va **primero** —es la comprobación más rápida— y **para**, que es la lección de las seis versiones con los
tests en rojo: un aviso que no detiene nada deja de leerse. Y con `gofmt -l`, no con `go fmt`: el segundo
**reescribe**, y una puerta informa, no toca.

## La clave de contenido: hecha la A1 entera, ADR 0059 (2026-11-09 y 10)

**El plan aprobado está en `~/.claude/plans/adr-0059-clave-de-contenido.md`.** Léelo antes de
seguir: lleva el diseño entero, las cuatro decisiones del cliente, los riesgos de pérdida de datos y el
reparto en dos publicaciones.

`main` en **`3cbc517`**, árbol limpio, `make comprobar` en verde con las cruzadas dentro — que es la prueba
de que **el formato 1 sigue saliendo byte a byte igual**, porque el espejo de TypeScript no se ha tocado.

### Hecho: la A1 entera

| | |
|---|---|
| **Fase 0** · `0d52f06` | Los dos formatos y la regla al derecho. `soloLectura` se calculaba con `<`, así que publicar un formato 2 habría dejado **de solo lectura todas las bóvedas que existen** |
| **La cadena** · `079f0e2` | El cuerpo se cifra con la clave de su época. Puro refactor |
| **El titular** · `75af788` | Abre con su cadena y **no se lleva la clave de bóveda** |
| **Dar acceso** · `3d9e102` | Una ranura de acceso lleva dentro **la cadena**, y por eso **un titular que puede editar puede dar acceso a otros** — `PonerAcceso` exigía la clave de bóveda, que es justo lo que no tiene |
| **La fusión** · `3cbc517` | Dos épocas, con los sobres que llevan claves resueltos **en bloque** |

### Hecha también la A2: el espejo, y el formato 2 ya se lee

`57dbb5e`. El espejo de TypeScript hace lo mismo que Go —`navegador/src/nucleo/claves.ts` *(nuevo)*,
`boveda.ts`, `fundir.ts`, `cruzada.ts`—, y con los dos núcleos de acuerdo **`FormatoQueSeLee` vale 2 y
`FormatoQueSeEscribe` sigue en 1**: una bóveda con claves de contenido se abre entera, se dice que no se
puede escribir con la frase que ya existe, y **nada la crea todavía**.

Con eso se han podido escribir **las dos pruebas que la fase 0 no podía**, porque el caso asimétrico no
existía: una bóveda de un formato que solo se lee se abre, se lee y no se guarda, y **fundir se niega con un
remoto de ese formato** —sin esa guarda, fundir, que acaba guardando, escribiría un fichero declarando el
formato de aquí con la época del otro lado dentro—. Las dos, mutadas.

**Y una divergencia de verdad que llevaba mes y medio dentro**: Go decide «del mismo segundo, gana la
retirada» (ADR 0052) y el espejo **no tenía esa regla**. Una lápida contra una ranura viva del mismo segundo
se fundía distinto en los dos núcleos: se pasarían la bóveda sin fin, y la extensión le devolvería el acceso
a quien lo había perdido. No lo decía la cruzada porque **su generador no hacía ni una ranura de acceso ni
una lápida** —solo `maestra`, `recuperacion` y `pin`—. Ahora las hace en sus tres estados y con las dos
épocas, y quitarle al espejo esa regla pone en rojo **33 de 401 casos**; quitarle la resolución en bloque,
**121 de 401**.

### Hecha la A4: la ficha

[`docs/adr/0059-la-clave-de-contenido.md`](adr/0059-la-clave-de-contenido.md), con su línea en
`decisiones.md`, el puntero desde la 0052 —y **la corrección de su causa**: no eran la maestra y la de
recuperación, era la fusión— y el párrafo de `CLAUDE.md` con lo que hay que saber sin abrirla. Su sección de
«Verificación» dice lo que se comprobó y **lo que no**, que es lo que hay que leer antes de la B.

`docs/formato-boveda.md` ya estaba al día del paso anterior —el formato 2, la cadena, la época y las dos
reglas nuevas de la fusión—, y de paso llevaba **la regla de la lápida sin escribir**: era el tercer sitio
desalineado.

### Lo que queda de la publicación A: nada que se pueda hacer hoy

- **A3 · el vector congelado** de una bóveda de proyecto del formato 2, con dos épocas y un titular. **No se
  puede grabar todavía**: nada escribe el formato 2 hasta la publicación B, así que se graba allí con el
  código que lo escribe y se congela entonces.

Así que **la A está lista para publicar** cuando el cliente quiera: se lee el formato 2, no se escribe, y
nada de lo que hay crea una bóveda de ese formato.

**Y una cosa de la B que no se puede probar hasta la B**, apuntada para no perderla: **`Fundir` tiene que
adoptar el formato del remoto cuando sea mayor**. El documento que queda tras fundir lleva la época y el
sobre `contenido` del otro lado, o sea que **es** del formato 2 y tiene que declararlo. Hoy no hace falta
porque un remoto de formato 2 se rechaza; en la B, con `FormatoQueSeEscribe = 2`, deja de rechazarse.

### Cuatro cosas que cuestan de volver a averiguar

- **`FormatoQueSeLee` no sube hasta que el espejo entienda la cadena.** Subirlo antes hace que la extensión
  **acepte** un documento que luego no sabrá descifrar, y el error sería «la bóveda no cuadra por dentro»:
  manda a mirar al sitio equivocado. Lo vigila `TestLosFormatosSonLosMismos`, que lee el fuente del espejo.
- **El truco que evita los condicionales**: en el formato 1 la cadena es **una cadena de una sola clave, y
  esa clave es la de bóveda** (`cadenaDeUnaClave`). El formato de siempre es el caso degenerado del nuevo.
- **Dos guardas y no una**: `cerrada()` es «¿hay con qué trabajar?» —un titular sí— y `sinClaveDeBoveda()`
  es «eso es de quien comparte». Hoy valen lo mismo; empiezan a diferir con un titular de formato 2.
- **El fixture `conClavesDeContenido`** (`internal/boveda/compartida_test.go`) monta una bóveda con cadena
  **sin tocar el número de formato**, a propósito: prueba el mecanismo, no la puerta de la versión.

### Dos correcciones al plan, encontradas al ejecutarlo

- **`rotar.go` no puede ir en la publicación A.** Con `FormatoQueSeEscribe = 1`, una bóveda que pasara a
  formato 2 se abriría en solo lectura y `guardar` se negaría: rotar es inherentemente de la B.
- **Y por lo mismo, el vector congelado de A3** —una bóveda de proyecto de formato 2 de verdad— **no se
  puede grabar en la A**, porque en la A nada escribe formato 2. Se graba en la B, con el código que la
  escribe, y se congela entonces.

### Tres del método, de las dos tardes

- **Una mutación puede ponerse roja por el motivo equivocado.** Las dos primeras de la pieza del titular
  salieron rojas **fallando al abrir**, así que la aserción que de verdad paga la pieza no llegaba a
  ejecutarse. La precisa es tocar `conClaves` para que el titular reciba una clave: entonces la bóveda abre
  y cantan las tres del medio. **Una aserción detrás de otra que falla primero no vigila nada.**
- **Y una prueba puede sentarse en un empate.** La de la época comparaba dos sobres `contenido` nacidos **en
  el mismo segundo** —las fechas van a segundos—, y entonces quién gana lo decide el desempate del
  contenedor, o sea el azar del cifrado: pasaba o fallaba a cara o cruz. Lo destapó mutar otra cosa, al ver
  rojo un test que la mutación no podía tocar. Ahora va con `conReloj` y la rotación es **diez segundos
  después**, que es lo que se quería probar.
- **El tercer sitio donde la misma regla estaba escrita dos veces.** El sello se armaba en `guardar` y en
  `prepararSubida`: la época de la 0059 se añadió al primero y no al segundo, así que el documento que salía
  declaraba una época y su sello llevaba otra — y eso, en el equipo que lo recibe, es «alguien ha editado el
  fichero a mano». Lo encontraron las pruebas de la fusión, no la lectura. Ahora hay **un solo sitio**
  (`ponerLoQueSella`), y de paso la subida se sella con la clave de la época y no con la de bóveda, que es
  la única forma de que **un titular pueda subir**.

## La 0057 y la 0058 haciendo su trabajo: Tempero en producción (2026-11-09)

**Los siete secretos de producción de Tempero ya no se leen de un fichero en claro.** Viven en una
bóveda de proyecto compartida con la cuenta del servidor, y los pone en el entorno del proceso
`esfinge boveda ejecutar` al desplegar. Es el trabajo para el que se escribieron las dos ADR, pendiente
desde el 2026-10-21, y está **desplegado y comprobado**:

| | |
|---|---|
| `/health` de la API | `ok` — **base de datos en 23 ms**, motor de tareas latiendo hace 2 s |
| Los cinco servicios | En pie; cero líneas con pinta de fallo en api y worker |
| Migraciones | `No migrations to run!` |
| Vuelta atrás | Intacta: el `.env.produccion` sin tocar |

Lo que eso prueba y ninguna validación podía decir: **la contraseña de Postgres y la de Redis salieron
de la bóveda, llegaron al contenedor y funcionan**.

### Cómo quedó, y las cinco medidas que lo sostienen

El cambio vive en Tempero ([PR #31](https://github.com/DevCafeina/Tempero/pull/31)): un guion que
`ejecutar` lanza con los siete `--var`, y el compose pidiendo con `${VAR:?…}` los **cuatro** que el
código lee. Con Docker Compose v5.7.0:

1. Variable solo en `--env-file` → gana el fichero.
2. En el entorno y en `--env-file` → **gana el entorno**.
3. En el entorno y en el `env_file:` del servicio → **gana el entorno**.
4. En ninguna parte con `${VAR}` a secas → **aviso por `stderr` y cadena vacía**. Por eso hay guarda
   en dos sitios: Compose no se niega, y un `--var` mal escrito habría levantado Tempero con
   `CLAVE_DATOS` vacía.
5. Y la que descartó el camino que parecía obvio: el **paso-a-través** —el nombre a secas en
   `environment:`— **borra** lo que trae el `env_file:` cuando la variable no está en el entorno. Habría
   roto el despliegue de siempre sin tocarlo. Con `${VAR:?…}` la interpolación cae al `--env-file` y el
   camino viejo sigue valiendo, que es lo que hace que la vuelta atrás sea gratis.

### Lo que se hizo sin que ningún secreto pasara por ninguna parte

Las siete entradas las creó **el servidor leyendo el fichero**, por la entrada estándar
(`--secreto-stdin`): ni pantalla, ni argumento, ni historial. Y se comprobó que lo guardado es **byte a
byte** lo del fichero comparando las ocho primeras cifras del SHA-256 a los dos lados — catorce valores
y ninguno visto. Esa comprobación es la que cierra el riesgo de verdad: una `CLAVE_DATOS` con un
carácter de menos no da error, da datos que no se descifran.

### Y una corrección de la ADR 0057

Decía «111 variables solo en uno» hablando de Tempero. **Falso para Tempero**: son 24 en producción y
38 en desarrollo, de las cuales **nueve son secretos y dos están vacías**, así que los de verdad son
siete. El fichero de 121 es `proyectos/webcafeina-local/.env`.

### Lo que queda, apuntado en la deuda de Tempero

[PR #32](https://github.com/DevCafeina/Tempero/pull/32): vaciar el `.env.produccion` de las siete
—cuando haya arrancado dos veces; hoy es la vuelta atrás—, que `DATABASE_URL` duplica la contraseña de
`APP_DB_PASSWORD`, y que `humo.sh` pisa las etiquetas de las imágenes de producción.

## Publicada la 2.59.1 (2026-11-06, tarde)

Dos fallos mudos, los dos en el camino de montar un servidor, y los dos los vio **el cliente usándolo**:

- **Intro no guardaba el correo del servidor** en Ajustes → Cuenta. Ese campo no tiene botón —guarda al
  salir del foco—, así que escribirlo y pulsar Intro **no guardaba nada y el campo se quedaba con el texto
  puesto**, o sea con la apariencia de haberlo hecho. Lo único que lo delataba era que debajo **no
  apareciera el bloque de la huella**, que es justo lo que nadie sabe todavía que hay que mirar. Lo tapaba
  su propia prueba, que hacía `fill()` y un `blur()` a mano: el gesto que no existe fuera de una prueba.
  Ahora teclea letra a letra, pulsa Intro y **comprueba en Go**, porque la pantalla enseña lo mismo esté
  guardado o perdido. Mutada: roja.
- **`--compartida ""`** ya no pasa por «no se ha dicho» (`ac46751`, de por la mañana).

**El VPS está en la 2.59.1**: bajado, SHA256 comprobado contra `SHA256SUMS`, el anterior guardado como
`~/.local/bin/esfinge-2.59.0-20261106`, y la bandera vacía comprobada a mano allí —error de uso, código 2—.
El Mac también lo actualizó el cliente.

Y una de método, apuntada en `CLAUDE.md`: **la tabla de descargas del README la reescribe el propio flujo de
publicar**. Hacerla a mano después deja un commit que no cambia nada y un empujón rechazado.

### Dónde se retoma: el paso 2, el lunes 2026-11-09

Lo aplazó el cliente —era viernes por la tarde—. **No falta nada de código**: lo que falta es la ceremonia
en la ventana, que es suya.

1. **Ajustes → Cuenta → «Tu servidor»**: poner `info+servidor@webcafeina.com`. Con la 2.59.1, Intro ya
   vale. La señal de que ha entrado es que debajo sale «Falta comparar su huella».
2. **«Ver su huella»** y compararla con la que dice este equipo —`esfinge boveda servidor huella`—, que el
   2026-11-06 era `KWW4-JYHV-EE10-1DB9-CE2T-W4DH-GYQ7`. Si coincide: «Coincide, es mi servidor».
3. **Abrir el proyecto de Zeri's Coffee** y, en «Quién tiene acceso…», marcar **solo el segundo**
   interruptor. El primero está puesto desde el 21 de octubre y **desmarcarlo sería quitar el acceso**: el
   servidor perdería su copia y habría que volver a `recibir`.
4. Desde el VPS: que `listar --compartida "Zeri's Coffee"` **deje de avisar**, y entonces `crear` y
   `editar` con `--generar` sobre una entrada de prueba —`prueba-escritura-vps.ejemplo.com`—, para ver en
   la ventana que el secreto anterior **cae al historial**. La entrada **la borra el cliente desde la
   ventana**: la línea de comandos no tiene `borrar`, a propósito.

**Y un dato medido que conviene no volver a averiguar**: la copia local de «Zeri's Coffee» en el VPS tiene
**un solo cambio pendiente de subir**, y no es una entrada: es **un apunte del registro**, el `ejecutar` del
2026-10-21T11:40:50Z de la prueba de la 0057. Las dos entradas son idénticas a las del servidor, misma
revisión y misma fecha de cambio. Así que al marcar el interruptor **lo primero que subirá es ese apunte**,
y eso es la 0058 cumpliéndose delante: con solo ver, el registro de lo que el servidor usa se queda
atrapado en el servidor. Se comprobó **abriendo las dos copias y comparándolas**, no deduciéndolo.

## Publicada la 2.59.0 (2026-11-06)

**La 0057 y la 0058 estaban las dos sin etiquetar**, detrás de la `v2.58.7`: el binario que se montó en el
VPS el 21 de octubre se compiló a mano y **sabe leer y no sabe escribir**. Ya hay versión
([v2.59.0](https://github.com/webcafeina/esfinge/releases/tag/v2.59.0)), con los tres empaquetados, los seis
binarios de la línea de comandos y los tres `.mcpb`.

**La extensión entraba en esta publicación** —el núcleo aprendió a leer `Esfinge-Permiso`—, así que si Chrome
estaba revisando el paquete anterior, éste se queda fuera hasta la siguiente. Se publicó igual, que es lo
decidido.

### Lo que falta para que el VPS escriba, por orden

1. ~~**Actualizar el binario del VPS** a la 2.59.0.~~ Hecho el 2026-11-06, y a la **2.59.1**,
   que es la que lleva el arreglo de `--compartida ""`.
2. **Marcar el segundo interruptor** del proyecto en el Mac. Sin eso, el binario nuevo tendría el verbo y no
   el permiso, y el servidor le devolvería un 403.
3. ~~**Llevar un `.env` de verdad** —`Tempero`— a su bóveda y cambiar el despliegue.~~ **Hecho el
   2026-11-09**, desplegado y comprobado contra `/health`.

## La prueba del segundo interruptor (2026-11-06)

En `cuentas.spec.ts`, que es lo único de la 0058 que se quedaba sin vigilar. Recorre la ceremonia entera y
comprueba que el permiso **se mueve en el sitio**. Cuatro mutaciones, cuatro rojas. Está en `deuda.md`, con
las dos lecciones que dejó: que **las aserciones de Go van antes que las de la pantalla** —si no, el síntoma
se ve en la casilla y las que importan no llegan a ejecutarse— y que `EstadoDeCuenta.correo` lleva
`omitempty`, así que **llega `undefined` y no `""`**, y compararlo con `""` manda por el camino contrario sin
que nada dé error.

## La ADR 0058, entera (2026-11-05)

**Los seis pasos hechos.** La línea de comandos escribe, la huella del servidor es obligatoria, el permiso
se cambia en el sitio y **llega al equipo de quien lo tiene**, el paseo de dos equipos lo recorre y está
escrito en la [ADR 0058](adr/0058-que-el-servidor-escriba.md).

### Lo que quedó hecho

| | |
|---|---|
| **1 · La regla en un sitio** | `boveda.PorQueNoSeEscribe`, que preguntan la ventana, el navegador, los agentes y la línea de comandos |
| **2 · `crear` y `editar`** | `internal/cli/escribir.go`. Cuatro orígenes del secreto y **ninguno es un argumento**; `--generar` no la ve nadie; `editar` cambia solo lo que se nombre; sin `borrar` |
| **3 · La huella del servidor** | Obligatoria, una vez en Ajustes y **comparada en cada proyecto**. Se guarda **cuál es**, no un sí/no. Más `esfinge boveda servidor huella`, sin el cual la ceremonia no se puede hacer |
| **4 · El segundo interruptor** | `CambiarPermiso`, en el sitio: ni rota la clave, ni añade ranura, ni le hace borrar su copia |
| **5 · El paseo** | Paso 9 nuevo: la ventana sube el permiso, **el servidor se entera solo** —sin volver a `recibir`— y escribe, y lo escrito llega a la ventana |
| **6 · La ADR y los documentos** | ADR 0058, su línea en `decisiones.md`, `seguridad.md` y la viñeta de `CLAUDE.md` |

### Lo que hizo falta y el plan no había visto

**El permiso que guarda quien recibe se quedaba viejo.** Vivía solo en su bóveda y únicamente se escribía
al aceptar el sobre del buzón, y el servidor **no lo decía al bajar**. Así que subirle el permiso a alguien
no le llegaba nunca: el servidor le aceptaba subidas y su Esfinge seguía negándose a escribir, de modo que
el interruptor habría dicho una cosa y la máquina otra. Lo eligió el cliente entre cuatro opciones: **que lo
diga el servidor**, en la cabecera `Esfinge-Permiso`, **también en el 304**.

Eso tocó cuatro sitios: el Worker, el cliente de Go, la ventana y el espejo de TypeScript. En la extensión
**no se escribe en la bóveda** —esa lista la gestiona la ventana, que es la línea por la que `anotarUso`
tampoco está allí—: se acuerda de lo que el servidor dijo, en `storage.session`.

### Lo verificado, y con qué

- **Dieciocho protecciones mutadas, dieciocho rojas**, entre ellas las cinco de la cadena del permiso y la
  del 304 puesto solo en el 200.
- **El paseo de dos equipos contra el Worker local**, los diez pasos.
- **El paseo a mano con el binario** (v2.58.7): crear, generar, rotar, listar, `ver`, `-q`, los seis casos
  que tienen que negarse, y `servidor huella` por tubería y en JSON.

### Lo que NO está comprobado, y es lo que falta

1. **Los dos Workers están desplegados** (2026-11-05): pruebas en la ejecución 42028933251 y **producción
   en la 42030198182**, las dos en verde, con `/v1/salud` contestando en las dos y `/v1/boveda` devolviendo
   401 sin sesión, como debe. Así que el permiso **ya se propaga** y el segundo interruptor hace lo que dice.
   Lo que **no se ha podido comprobar contra un Worker desplegado**, que es distinto de que no funcione: el
   buzón del de pruebas está detrás de Cloudflare Access, así que
   `TestServidorDiceElPermisoAlBajarIncluidoEn304` no puede leer el código del alta desde aquí —dice «no ha
   llegado nada a…»— y en esta máquina no hay credenciales de Cloudflare para sacarlo de su D1. Esa prueba
   **sí pasa contra `workerd`**, que es el mismo código, y el paseo de dos equipos recorre la cadena entera.
   Lo que lo cerraría del todo es el navegador del cliente, que es quien pasa esa puerta.
2. **Nada de la ventana se ha visto con ojos.** Está escrito, con `tsc` en verde y con `make e2e` detrás:
   la prueba del selector de la 0057 **ya existía** —afirmaba «y ahora sí sale» con el correo puesto, que es
   justo lo que la 0058 deja de ser verdad— y se ha puesto del revés, así que ahora vigila la puerta nueva.
   Lo que no tiene prueba es **el segundo interruptor**, que para salir necesita un acceso dado de verdad y
   por tanto una cuenta: eso es `cuentas.spec.ts`. En `deuda.md`.
3. ~~**La ventana no pinta `como`** en el registro~~ — **hecho el 2026-11-05**, abajo.

## El registro, legible (2026-11-05)

Lo que la 0058 dejó a medias en la pantalla. `Como` llegaba entero a la ventana y **nadie lo pintaba**, así
que un apunte que **no aprobó nadie** se leía igual que uno aprobado de uno en uno — que es justo lo que ese
campo existe para evitar. Y tres verbos salían con el identificador en crudo.

Ahora cada apunte dice en un segundo renglón **si lo aprobó alguien**, con dos grupos de frases —«Lo
aprobaste» y «No lo aprobó nadie: …» con su motivo, que para la línea de comandos es *sin ventana donde
preguntar*—. **Lo que no se sabe no se inventa**: un apunte de antes de que el campo existiera no dice ni
que sí ni que no.

**Y de ahí salió lo de siempre, por sacar la captura y mirarla.** La prueba pasaba en verde y en la pantalla
pasaban dos cosas que `toContainText` no puede ver, porque el texto estaba en el DOM: el **nombre de la
entrada se recortaba hasta una letra** —`github.com` salía «g», que es la trampa del nombre del proyecto
otra vez— y el renglón nuevo **se salía de la fila cortado**. Una fila del registro no es una de la
papelera: dice qué se dio, quién, cuándo y cómo se autorizó, y eso no cabe en una línea. Va con clase propia
(`.lista-papelera.registro`), en dos renglones y con las notas alineadas con el nombre.

La prueba **mide** las dos: que ningún título salga recortado —por el recorte y no por un ancho mínimo, que
deja de significar nada en cuanto cambie la tipografía— y que el «cómo» esté **debajo** y no al lado.
Comprobado quitando la clase: ocho de los nueve títulos salen recortados y la aserción los nombra.

**Lo que queda de esa fila, y es del cliente:** el rótulo **«Lo que les has dado»** en Ajustes → Agentes ya
no describe todos los apuntes, porque desde la 0058 los escribe también la línea de comandos de este equipo.
Esa pantalla la aprobó él en el contexto de los agentes, así que **no se cambia sin preguntar**.

## La siguiente acción: mirarlo en una pantalla

1. **Verlo en el Mac**: la huella en Ajustes → Cuenta, los dos interruptores de un proyecto, y que al marcar
   el segundo el VPS pueda crear una entrada en la siguiente orden. Y de paso el registro, que ahora dice
   quién aprobó cada cosa.
2. **Decidir el rótulo** de Ajustes → Agentes, que es lo único que espera una respuesta suya.
3. **Y la prueba de interfaz del segundo interruptor**, en `cuentas.spec.ts`, que es lo único de esto que
   se queda sin vigilar.

Y después, lo único grande que queda en el proyecto: **la clave de contenido**.

## La rotación al revocar, que no existe (2026-10-21)

**Quitar el acceso a una bóveda de proyecto no rota la clave**, y estaba prometido en cinco sitios —ADR
0052, `decisiones.md`, `seguridad.md`, el selector del servidor y `CLAUDE.md`— más una prueba que se llamaba
«Ana le quita el acceso, que rota la clave» y que no comprobaba rotación ninguna. `RetirarAcceso` solo pone
la lápida; `b.llave` **no cambia nunca**.

Y no fue un descuido al implementar: **el formato no lo permite**. Todas las ranuras envuelven la misma
clave de bóveda, así que rotar obliga a reenvolverlas todas, y dos no se pueden reenvolver sin tener delante
lo que las abre: la **maestra** y la de **recuperación**, que solo se sustituye emitiendo otra — o sea una
ceremonia por revocación, justo lo que la ADR 0050 descartó.

**Lo que protege hoy** es el 403 del servidor y el borrado de la copia (ADR 0053), que es cooperativo. Está
anotado en los cinco sitios —tachado, no borrado— y en [`deuda.md`](deuda.md) con severidad alta, con el
arreglo decidido con el cliente.

## Montado en el VPS el 2026-10-21, y funciona

La **[ADR 0057](adr/0057-la-boveda-en-un-servidor.md)** —la bóveda en un servidor— **ya no es solo
pruebas**: está montada en el VPS de verdad, contra el servidor de cuentas de producción, y el camino
entero se recorrió guiando al cliente paso a paso.

Lo que se hizo y lo que contestó cada tramo:

1. **`servidor alta --correo info+servidor@webcafeina.com`**. La dirección lleva `+` a propósito: Gmail
   la entrega en su bandeja de siempre y para Esfinge es **una cuenta distinta** —`NormalizarCorreo` no
   quita lo que va tras el «+», que es una regla de Gmail y no del correo—, así que no hizo falta crear
   ningún buzón en Workspace. Dejó `boveda.esfinge` y un `servidor.json` con **la sesión, la clave de
   acceso y la confianza, las tres selladas** (`ESF1.`).
2. **`servidor activar`**. La llave quedó en `~/.esfinge-servidor`, 600 y **fuera** de la carpeta de las
   bóvedas.
3. **En el Mac, acceso de solo ver a esa cuenta**, con **las dos mitades del ritual de la huella**: él
   comparó la del servidor —que se sacó aquí con un programa de un solo uso— antes de dársela, y
   `recibir` dijo de quién venía.
4. **`servidor recibir`** → «Aceptadas 1: Zeri's Coffee».
5. **`boveda ejecutar --compartida`** → el programa recibió el secreto en su entorno **sin que apareciera
   en ninguna pantalla**, y quedó el apunte `ejecutar · llave-del-equipo · hecho` en el registro, al lado
   de lo que el agente había hecho por MCP en esa misma bóveda.

**El selector de la ventana no hizo falta** y sigue sin publicarse: por debajo no es más que dar acceso de
solo ver, y eso la 2.58.7 ya lo hace. Lo que el selector añade es no tener que acordarse del correo y que
la pantalla diga lo que cuesta.

## Y lo que de verdad lo pondrá a prueba: llevar un `.env` entero a su bóveda

Lo que queda es **el trabajo para el que existe todo esto**, y es donde se verá si es cómodo: coger un
proyecto del VPS —`Tempero` es el candidato obvio, con 38 variables más 24 de producción—, meter sus
credenciales en su bóveda desde el Mac, marcarla para el servidor igual que Zeri's, y cambiar el
despliegue por:

```sh
esfinge boveda ejecutar --compartida Tempero --var CF_TOKEN="Cloudflare API" -- wrangler deploy
```

**Dos cosas que ya se saben y conviene tener delante** al hacerlo:

- **`ejecutar` solo entrega el secreto**, no el usuario ni el código de un solo uso. En cuanto aparezca el
  primer caso que necesite el usuario —una cadena de conexión partida en dos variables— ahí está la fila de
  [`deuda.md`](deuda.md) y se decide con ese caso delante, que es lo que dirá cuál de las tres formas
  posibles es la buena.
- **Lo que use el servidor no se ve desde el Mac**, porque con permiso de solo ver no sube nada. Se mira
  allí.

**Y queda decidir si se publica** la versión con el selector. No corre prisa: lo que hay empujado
(`fd31423`) funciona sin ella.

---

---

> **No queda nada del proyecto sin comprobar en una máquina de verdad, salvo Windows y GNOME.** Las dos
> fichas que quedaban vivas se cerraron hoy en los dos Macs del cliente:
>
> - **La ADR 0052** —dar acceso a una bóveda de proyecto— con el último tramo: **quitar el acceso**. El
>   servidor cerró la puerta, **su bóveda personal no se cerró** —el 403 no se confundió con el 401— y lo
>   bajado se quedó.
> - **Y la ADR 0053**, que salió de ahí: preguntó si los demás gestores sí borran de la otra cuenta. **Sí, y
>   ninguno lo promete.** Publicada en la **2.42.0** con los dos Workers desplegados, y **comprobada el mismo
>   día**: actualizó el Mac 2, entró, y al sincronizar la bóveda desapareció y quedó la fila tachada. No
>   esperó ni al minuto.
>
> **Lo abierto de hoy, todo en [deuda.md](deuda.md) y nada urgente:**
>
> 1. **El aviso de la fila retirada queda embutido**, apretado contra el botón de quitarla. Lo vio él y lo
>    dejó para la mejora siguiente. **Hace falta su captura antes de tocarlo**: aquí sale holgado.
> 2. **Y en la misma pantalla, una mejora que pidió**: un **indicativo animado en verde** en la fila de la
>    bóveda de proyecto abierta, que hoy solo se distingue por el fondo y el rótulo. Lo que cuesta no es
>    dibujarlo: el **verde es color propio en una pantalla de trabajo** (ADR 0021), así que sale de
>    `internal/tema` **con sus parejas medidas**, y animado quiere decir que **se apaga con
>    `prefers-reduced-motion`** y que el rótulo se queda.
> 3. **Una bóveda puede dejar sin Touch ID a otra**, y la ranura se queda huérfana. Le pasó al devolver su
>    Mac 2: el secreto del llavero es **uno por máquina** y la bóveda de la cuenta de prueba se llevó por
>    delante el suyo. **Se sale desmarcando y volviendo a marcar** «Abrir la bóveda con Touch ID», comprobado
>    por él. Falta que ese caso limpie la ranura y que el mensaje diga qué hacer.
> 4. **Quien solo use la extensión no ve tachada la fila** —su copia sí se borra—, hasta que abra la ventana.
> 5. **El intermitente de «Sincronizada»**, con voz desde ayer y **dos candidatos descartados midiendo**.
>
> **Y el Mac 2 sigue con su carpeta apartada**, que es lo único pendiente de hacer en una máquina:
>
> ```sh
> rm -rf ~/Library/Application\ Support/Esfinge
> mv ~/Library/Application\ Support/Esfinge-mio ~/Library/Application\ Support/Esfinge
> ```

> **Y lo último del 2026-10-07: la 2.43.0**, con tres filas de la deuda —la ranura de Touch ID que se queda
> sin llave, el aviso de la fila retirada en línea propia y el punto verde de la bóveda abierta—. Las tres en
> verde, cada una mutada, `make e2e` entero (120) y el paquete de Chrome subido.
>
> **Lo que de eso no se ha visto en un Mac**: la fila tachada. Cuando salió la versión, el cliente ya había
> quitado esa bóveda de su equipo y no tenía ninguna que mirar; lo dio por bueno sin verlo. El punto verde sí
> se le puede ver en cualquier proyecto abierto.
>
> **En la tabla de deuda queda una sola cosa**: el intermitente de «Sincronizada», y ahí lo correcto es no
> tocar nada — tiene voz y dos candidatos descartados midiendo. Lo que diga por qué será la próxima caída.


> **Y lo nuevo del 2026-10-07: los agentes de IA por MCP** (ADR 0054), que lo pidió el cliente. **Cambia el
> modelo de amenaza** como lo hizo la extensión, y añade uno que no existía: lo que un agente recibe entra en
> la conversación de un modelo, y **quien controle su contexto puede pedir cosas en tu nombre**.
>
> **Está escrito entero —las ocho entregas—, en verde y sin publicar.** Un agente puede inventariar, auditar,
> **usar** una contraseña sin verla, pedir un código, crear, editar y borrar. Lo que no puede: administrar
> nada —exportar, la maestra, la recuperación, cuentas, proyectos, compartir— ni abrir la bóveda.
>
> **Y tres cosas que pasaron después de darlo por hecho, todas del mismo tipo:**
>
> - **El paseo a mano** —arrancar el binario y hablarle por su entrada estándar, como haría un cliente de
>   verdad— encontró **tres fallos de producto con prueba verde encima**: el binario no se emparejaba nunca,
>   el nombre del cliente no llegaba a la ventana, y un campo se llamaba `repetidas` llevando dentro las
>   reutilizadas. Las tapaba que **las pruebas ponían el testigo a mano**, incluida la que se llama «la
>   tubería entera».
> - **La puerta de la publicación cazó la cuarta**: `RegistroDelAgente` era una llamada aparte para dibujar y
>   contestaba 400 con la bóveda cerrada. El registro vive ahora dentro de `EstadoDelAgente`.
> - **El tampón del registro se descartó midiendo**, no escribiéndolo: 42 ms por apunte, `EsperaTrasGuardar`
>   ya agrupa, y con tampón **matar el proceso borraría el rastro**. Lo que había escrito en la deuda era
>   incorrecto y se corrigió.
>
> **Y cómo se instala, que no era una línea de JSON.** El cliente preguntó por qué en Cronos se instala desde
> Extensiones y aquí no: porque Cronos es **remoto** y se pega una URL, y Esfinge no puede serlo. Lo que sí
> cabe es un **paquete `.mcpb`** que se arrastra a Claude Desktop —se arma en la publicación, uno por sistema,
> y cuelga de la *release* al lado del DMG— y la **orden de una línea** para Claude Code. El bloque de JSON se
> queda plegado para lo demás.
>
> **La 2.44.0 está publicada**, los siete trabajos en verde, con los tres `.mcpb` colgados de la *release*
> al lado del DMG, el instalador de Windows y el `.deb`.
>
> **Hicieron falta tres tandas, y las dos que cayeron no eran del `.mcpb`:**
>
> - **Las pruebas no apartaban la carpeta de configuración en Windows.** `conReloj` ponía
>   `XDG_CONFIG_HOME`, `HOME` y `USERPROFILE`, y allí `os.UserConfigDir` lee `AppData`. No se vio en años
>   porque el trabajo de Windows corre **un subconjunto** donde solo una prueba creaba bóveda; al entrar
>   `TestElRegistroDistingueLaValvula` en ese filtro por la palabra «Registro», la de proyectos se encontró
>   una bóveda que no había creado. Eran **siete listas copiadas y a seis les faltaba Windows**: ahora hay
>   una, y lo vigila una prueba que lee los propios ficheros de prueba.
> - **`zip` no existe en la máquina Windows de GitHub.** El `.mcpb` lo arma ahora un programa de Go, que es
>   lo único garantizado en los tres trabajos. De paso salió un segundo fallo que esperaba: **el permiso de
>   ejecución** dentro del zip, que `zip` ponía por costumbre y nadie comprobaba — sin él, lo que se instala
>   en macOS y en Linux se instala y no arranca.
>
> **El canal con los agentes está probado de punta a punta y en uso**, con Claude Desktop y con Claude
> Code. Pasan: inventario, higiene, la contraseña sin que el agente la vea, el código **con dos botones y
> sin válvula**, crear con su sitio, editar, borrar a la papelera, el permiso que no caduca y el relevo del
> paquete.
>
> **Lo que lo ha ido puliendo no son las pruebas: es el agente usándolo.** Trece arreglos entre el 8 y el
> 13 de octubre, de la 2.44.0 a la **2.51.0**, y los últimos cuatro salieron de apuntes que escribió el
> propio agente mientras trabajaba. Dos de ellos eran arreglos del mismo día que se habían quedado a
> medias.
>
> **Y la frase de `crear`/`editar`/`borrar`, que salió en la 2.52.0**: pedía mirar la bóveda «si te nombran
> otra», y el caso que de verdad duele es **el que no la nombra** —tienes un proyecto abierto, pides guardar
> algo sin pensar en dónde, y acaba en la bóveda de un cliente—. Ahora dice **«antes de escribir, siempre»**,
> y **funciona**: el agente miró `esfinge_estado` por su cuenta, dijo que la abierta era Zeri's Coffee, dijo
> que no puede cambiarla y **preguntó antes de escribir**.

---

> **La tarde del 2026-10-13: las tres pruebas pasan, y una de ellas destapó lo gordo.**
>
> **Las tres, en su Mac**: la frase nueva (arriba); **«No volver a preguntar»** —la segunda contraseña sin
> aprobar, y el **código de un solo uso sigue preguntando**, que es la frontera que importa y que el propio
> agente le explicó—; y **`esfinge_resumen`**, que contestó de un tiro con las ochenta entradas por clase y
> se fue solo a la higiene.
>
> **Y entonces, al preguntarle si veía el aviso del permiso, salió que estaba mirándolo en Ajustes.** Eso
> llevó a lo que se publica en la **2.53.0**: la tarjeta con la que se aprueba lo que pide un agente, el
> contador de la válvula y el aviso del permiso que no caduca **vivían dentro de Ajustes**. Desde cualquier
> pantalla de trabajo, el agente decía «apruébalo en la ventana de Esfinge» y **no había nada que aprobar**:
> la petición caducaba a los dos minutos. Le funcionó de milagro porque venía de Ajustes de instalar el
> paquete. Ahora van en una banda propia (`.espera`) entre la barra y el contenido, como la de versión nueva.
>
> **Lo que hay que saber de ese arreglo**: las **cuatro** pruebas que había de esa tarjeta estaban en verde
> **porque iban a Ajustes a buscarla**; la nueva recorre las pantallas de trabajo y **contesta desde una de
> ellas**, y la mutación —devolver la tarjeta a Ajustes— pone cinco en rojo. Las dos parejas de color nuevas
> —el aviso y la nota sobre `Suave`— están **medidas**, 5,76 y 4,88 en claro. Y el **navegador tiene el mismo
> fallo** con su tarjeta de emparejar: está en [deuda.md](deuda.md), sin tocar a propósito para no meter un
> cambio del camino del navegador en esta publicación.
>
> **Publicada la 2.53.0** —siete trabajos en verde a la primera— y **comprobada por el cliente el mismo
> día**: «ha salido el aviso en la bóveda». O sea, en una pantalla de trabajo y sin pasar por Ajustes, que
> es exactamente lo que no ocurría.
>
> **Hecho el 2026-10-14, en la 2.54.0: la tarjeta del navegador, que tenía el mismo fallo.** El
> componente pasa a llamarse `LoQueEsperaRespuesta` —son dos programas y la misma pregunta— y el estado
> del navegador sube a la ventana como el del agente. **El aviso de los iconos se queda en Ajustes a
> propósito**: no lo espera nadie de fuera y no caduca, así que arriba se quedaría encima del trabajo.
>
> **Y lo que apareció al ir a probarlo, que es lo que hay que recordar**: esa tarjeta **no tenía ninguna
> prueba de interfaz**, y había un comentario explicando por qué —«hace falta conectarse al socket, y
> desde un navegador no se abre uno»—. Es cierto del **camino entero**, que está probado en Go, y **no de
> la ventana**: para ver dónde se dibuja basta con contestar el estado, que es lo que hacen las cuatro del
> agente desde siempre. La excusa era correcta sobre una cosa y se estaba aplicando a otra, y mientras
> tanto el aviso llevaba desde el principio saliendo solo en Ajustes.
>
> **Y la 2.55.0, del mismo día y salida de una pregunta suya**: «¿cómo sé que el MCP instalado en Claude
> Desktop se ha actualizado?». No había forma. **`esfinge_estado` dice ahora la versión de la Esfinge que
> contesta**, que no es la que el cliente MCP enseña en su lista de extensiones —ésa es la del paquete y no
> cambia nunca, porque el paquete le cede el turno a la aplicación—. Y de paso es **el diagnóstico del
> relevo**: si no encuentra la aplicación y contesta el binario viejo de dentro del paquete, se ve en el
> número en vez de salir como una herramienta que «no existe».
>
> **Y las dos cosas quedaron comprobadas en su Mac el mismo 2026-10-14**: la **versión por el canal**
> —contestó 2.55.0 y enumeró **las once herramientas**, que son las once del fuente, o sea el relevo
> confirmado por otro camino— y **la tarjeta del navegador**, retirando antes el permiso y pidiéndolo con
> Esfinge en la bóveda: «todo correcto».
>
> **No queda nada pendiente de comprobar en una máquina** salvo lo de siempre: Windows y GNOME.
>
> **Y de usarlo salió lo siguiente, que es una funcionalidad y no un arreglo: la ADR 0055.** Un agente
> actuaba sobre la bóveda abierta y ninguna otra (ADR 0054), y con varias eso era inservible: «es muy molesto
> tener que ir cambiando de bóveda y que diga todo el rato que no puede hacer algo». **El fallo de fondo era
> que la bóveda fuera un modo.** Ahora se nombra en cada acción (`boveda`), Esfinge **conmuta, hace y devuelve
> la ventana a donde estaba**, y hay `esfinge_bovedas` para saber cuáles hay. **Sin permiso en la ventana**, lo
> eligió él. Lo que cuesta está en `docs/seguridad.md`: **la bóveda abierta era un cerrojo de hecho y deja de
> serlo**, y la lista de proyectos es la lista de clientes.
>
> **Y a los diez minutos de publicarla salió lo que había roto, arreglado en la 2.56.1**: la lista de la
> bóveda se vuelve a pedir **cuando alguien escribe** y no **cuando cambia la bóveda**, que son dos avisos
> distintos. Hasta ese día bastaba por casualidad —conmutar con el ratón rehace esa sección—, y un agente no
> hace eso: iba al proyecto, escribía, la lista se repintaba **ahí dentro** y al volver se quedaba con las
> del proyecto. El cliente vio dos entradas ajenas, «80 entradas en total» y «Esa entrada ya no está en la
> bóveda» al pulsarlas. **No se perdió nada.** Y la primera explicación fue otra, plausible y falsa: lo dijo
> **mutar el arreglo y ver que la prueba seguía verde**.
>
> **Probado el 2026-10-15, y tres de cuatro pasan**: escribir en una bóveda nombrada estando en otra, el
> catálogo de `esfinge_bovedas`, y que un nombre que no existe **no caiga en la abierta** —«rechaza los
> nombres que no existen en vez de guardar en la que esté abierta», dicho por el propio agente—. **La cuarta
> sigue sin probarse**: hace falta **un proyecto abierto** y pedirle algo sin nombrar bóveda, que es donde
> tiene que preguntar.
>
> **Y de ahí salió la ADR 0056, que es la 2.57.0.** Lo primero que quiso hacer con varias bóvedas fue
> llevarse algo de una a otra —«guárdame mi credencial de Brevo en Zeri's»— y no se podía: el agente tuvo
> que crear la entrada a medias, sacar la contraseña al portapapeles y pedirle que la pegara. **Lo pidió él
> como funcionalidad**: «mover o duplicar entradas entre bóvedas sin que el secreto pase por Claude».
> Ahora `esfinge_mover` lleva la entrada **entera** y **el secreto no cruza el canal**. Lo que decidió el
> cliente: **mueve de fábrica** y copia con `dejar_copia`; **la del origen se va del todo, no a la
> papelera**; y **pregunta el agente en la conversación, no la ventana** — con su coste escrito en
> `docs/seguridad.md`, porque una frase de una descripción la lee el modelo y puede saltársela.
>
> **Y el día acabó con un fallo vivo, saldado el 2026-10-16 en la 2.58.2**: mover entre bóvedas pedía
> aprobación sin fin si se aprobaba deprisa. La 2.58.1 había protegido el sí de la conmutación que hace
> `mover` y **faltaba la otra**: la vuelta automática de la ventana —el respiro— pasa por el mismo sitio diez
> segundos más tarde. Carrera de diez segundos: quien aprueba rápido lo perdía, que es por lo que al cliente
> le fallaba **siempre** y aquí parecía bien.
>
> **Y el arreglo de la 2.58.1 era medio arreglo por estar en el verbo y no en la causa**: le pasaba igual a
> `copiar_contrasena`, `codigo` y `borrar` en una bóveda nombrada, sin que nadie lo hubiera probado. Lo que lo
> cierra es darle la vuelta: en vez de proteger el sí de quien conmuta, **que el sí nombre entera la acción
> que se aprobó** —quién, verbo, entrada, bóveda y destino—, y entonces no hay dónde gastarlo mal. Es **más**
> estricto que antes, y **se cae el andamio** de la versión anterior, que es la señal de que esta vez está en
> su sitio. El porqué y el coste —un sí sobrevive a cerrar la bóveda, dos minutos— en la **ADR 0054**, «Qué
> vida tiene un sí», y en `docs/seguridad.md`.
>
> **Y dos cosas más que encontró el paseo a mano**, al añadirle el tramo de bóvedas que no tenía: `mover`
> declaraba `PideAprobacion: false` desde que empezó a pedirla, y **el registro de un movimiento no decía cómo
> se autorizó** —`"Brevo" · hecho ()` al lado de los `(preguntado)`—, que es justo la pregunta para la que ese
> registro existe. Ninguna prueba las miraba. Tercera vez que ese paseo encuentra algo.
>
> **La 2.58.2 está publicada y la *release* comprobada** —siete trabajos en verde, 28 paquetes, no borrador—.
> Esta versión **no toca `navegador/`**, así que no hay nada que decirle de la revisión de Chrome.
>
> ## Lo probó el lunes 2026-10-19, y el bucle estaba vivo por debajo
>
> **Al aprobar pulsó «No volver a preguntar»**, y eso le **encendió el permiso permanente** —el que cubre
> copiar contraseñas y borrar entradas, sin caducidad—. **Ya lo quitó él**, el mismo día y por su cuenta
> (dicho el 2026-10-19): la ventana lo dice arriba en todas las pestañas con el botón al lado, que fue la
> condición con la que se dio ese botón, y funcionó. **Nada pendiente de ahí.** Y su credencial de
> baristologia.com, que entonces no se movió, **la movió después con la 2.58.3** de ida y de vuelta.
>
> **La causa no era la de la víspera.** El día 16 se arregló que la vuelta de la ventana borrara el sí; esto
> estaba un piso más abajo y era **determinista**: la misma regla —«¿este verbo entra en la válvula?»—
> escrita en **tres listas** —el argumento de `pedir`, un `que !== "codigo"` en la tarjeta, y lo que
> `concederComo` daba por hecho— y desalineadas desde que `mover` entró en el grupo de los que no entran. Los
> dos botones anchos **no concedían nada** para mover, para el código y para editar una contraseña, así que
> el reintento volvía a preguntar siempre. **Y lo grave**: «No volver a preguntar» guardaba el permiso global
> **antes** de mirar el verbo, o sea que concedía sobre *otros* verbos lo que la persona no estaba mirando, y
> encima sin hacer lo pedido.
>
> **Arreglado en la 2.58.3**: `PasaPorLaValvula` es el único sitio, el valor **viaja en la petición** y los
> botones cuelgan de él —la ventana deja de tener lista propia—, más dos cinturones: un alcance amplio sobre
> un verbo que no entra concede **solo esta vez**, y no se enciende nada global que esa petición no pueda
> usar. Seis casos probados —tres botones × dos verbos—, el de seguridad aparte, **dos guardas que comparan
> las listas entre sí** y una de interfaz sobre la tarjeta de mover. Las cuatro protecciones mutadas.
>
> **Y es la tercera vez que una regla en dos listas cuesta un fallo**, después de `vaciarLoSensible` y de
> `enConfiguracionDePruebas`. Está en `CLAUDE.md` y en la ADR 0054.
>
> **Lo que queda abierto de hoy**, en [deuda.md](deuda.md): **una petición nueva pisa la que estás leyendo**
> —lo vio él, «el aviso nuevo se ha puesto encima»— y eso **no se arregla a ciegas**, porque hay que elegir
> entre encolar, rechazar la segunda o bloquear la tarjeta un momento. Es decisión suya.
>
> **Y lo probó con la 2.58.3: movió de ida y de vuelta y funcionó.** Preguntó si es correcto que la tarjeta de
> mover ya no ofrezca «5 minutos» ni «No volver a preguntar» — **sí, es el arreglo**, y siguen saliendo para
> copiar una contraseña y para borrar.
>
> **De los dos hallazgos que trajo su agente, uno valió y el otro era una deducción falsa.** Que el
> identificador cambia en cada movimiento es cierto y a propósito. Que la fecha de cambio pasa a hoy también
> es cierto, pero **no engaña a `esfinge_higiene`** como decía: la higiene no mide antigüedad de contraseñas.
> Aun así se arregló, porque mover no cambia nada de dentro y «cambiada hoy» es un dato falso en la columna
> que se mira para decidir si rotar. Está en la **2.58.4**, con su prueba de ida y vuelta y mutada.
>
> **Y del uso del 2026-10-19 por la tarde salió la 2.58.5: `caracteres` al generar.** Creó una credencial de
> Apple y su agente le prometió que podía acortar la contraseña si Apple la rechazaba — **no podía**, el largo
> iba a fuego. Ahora se pide en caracteres en las tres herramientas, con el **mínimo medido en bits** (16 con
> hex, 11 con alnum, 10 con símbolos) para que nadie genere algo flojo. Era la fila de `deuda.md` del día 15,
> que su agente encontró leyendo los esquemas y **confirmó usándolo**.
>
> **Ojo con lo que esa sesión NO probó.** Creó la credencial con **la personal abierta**, así que escribir sin
> preguntar es **lo correcto** —la regla de la 2.52.0 solo exige preguntar cuando lo abierto es la bóveda de un
> proyecto y nadie la ha nombrado—. **La rama que falta sigue sin verse** y hay que montarla a propósito: abrir
> un proyecto y entonces pedirle que guarde algo **sin nombrarle la bóveda**.
>
> ## Y la última ficha quedó cerrada el mismo 2026-10-19
>
> **La rama de la ADR 0055 que nunca se había visto, comprobada en su Mac**: con **Zeri's Coffee abierta** le
> pidió crear una credencial **sin nombrar bóveda**, y el agente miró el estado, vio que lo abierto era la de
> un proyecto y **preguntó antes de escribir**, ofreciéndole las tres bóvedas del equipo. **Nada que
> arreglar.** Dos cosas que vale la pena saber: la pregunta salió **en los controles nativos de Claude
> Desktop**, así que la frase del esquema se convirtió en una pregunta de verdad; y preguntó **también el
> alfabeto**, sin que se lo pidieran, que es lo que se gana con lo de la 2.58.5.
>
> **Con eso, de todo el proyecto solo queda Windows y GNOME en máquinas de verdad.**
>
> **Y la fila que quedaba en `deuda.md`, saldada en la 2.58.6**: una petición nueva pisaba la que estabas
> leyendo. Lo eligió él por las **dos mitades**: la ventana devuelve la referencia de lo que tenía pintado,
> así que un sí sobre una tarjeta que ya cambió **no concede nada**; y la segunda **espera turno** —entre
> agentes, no dentro de uno—, con lo pendiente caducando a los dos minutos para que nadie bloquee a nadie.
> Cuatro pruebas mutadas, y de paso dos hallazgos: **`mover` contestaba `no-entiendo`** cuando pedía
> aprobación, y **cuatro pruebas preparaban lo pendiente a mano**, que es la trampa del testigo puesto por el
> ayudante.
>
> ## Probado en Claude Code el 2026-10-20, y salieron dos cosas
>
> **Lo que funciona**: la ruta que calcula Esfinge —`/Applications/Esfinge.app/Contents/MacOS/esfinge-mcp`,
> el mismo patrón que su Apolo—, la versión **2.58.6**, **las trece herramientas exactas** del fuente, el
> nombre **«Claude Code (claude-code)»** en la tarjeta y el camino de aprobación entero. Y **no pidió
> emparejamiento**, que es correcto y conviene saber por qué: ver abajo.
>
> **Y dos fallos que solo se veían aquí, los dos de la misma familia —lo que la pantalla y los textos dicen no
> era lo que pasa—.** Arreglados en la **2.58.7**, con su porqué en la ADR 0054 y en `docs/seguridad.md`:
>
> 1. **El agente decía que no podía usar las bóvedas que no están abiertas.** El canal devolvía
>    `abierta: false` y en Esfinge **«cerrada» quiere decir bloqueada**, así que juntó los dos sentidos. **Y
>    sí podía**: al nombrarla funcionó a la primera y lo dijo él mismo. Una palabra con dos sentidos le
>    quitaba **la funcionalidad entera de la ADR 0055**. El campo se llama ahora `activa` y la descripción
>    desmiente la lectura equivocada en vez de callarla. **Comprobado en su Mac con la 2.58.7, por los dos
>    lados**: con la bóveda bloqueada dice «cerrada, o sea bloqueada y a la espera de la contraseña maestra»,
>    y con ella abierta dice que las otras se usan nombrándolas **sin pedir contraseña**.
> 2. **La lista de Ajustes decía un programa y entraban todos.** El testigo del cliente vive en **un fichero
>    por usuario**, así que Claude Code entró con el de Desktop y no salía en la lista. Ahora dice **«Permiso
>    de este equipo · Autorizado desde… · Han hablado: …»** con un solo Retirar, `permitir` **sustituye** en
>    vez de acumular filas que nadie usa, y se apunta quién habla de verdad. **Y lo grave de por qué aguantó
>    tres semanas: esa lista no tenía ninguna prueba de interfaz.**
>
> ## Lo de antes: probar el MCP en Claude Code (hecho)
>
> Lo pidió él al cerrar el 19: **hasta ahora solo se ha probado Claude Desktop**, y no son el mismo camino.
>
> - **La orden apunta al binario de dentro de la aplicación**, así que ahí el relevo del `.mcpb` no interviene
>   y la versión no puede quedarse vieja por ese lado. En Claude Code **esto nunca ha pasado**, y por eso
>   conviene ver si de verdad no pasa.
> - **Hace falta `--scope user`.** Sin él el servidor queda registrado solo en la carpeta donde se pegó la
>   orden, y la bóveda es una por persona y no una por repositorio. **Es un fallo mudo** y lo vio él el primer
>   día que lo instaló. En Ajustes hay un camino propio para esto, de los cuatro.
> - **Y es el escenario de dos agentes a la vez**, que es justo lo que la 2.58.6 vino a cerrar: con Desktop y
>   Code abiertos, el segundo tiene que recibir «hay otra cosa esperando» y la tarjeta no debe cambiar debajo.
>   Eso aquí está probado con dos nombres de agente; en su Mac serían dos clientes de verdad.
>
> **Lo que hay que saber al final sigue siendo lo mismo**: no si funciona, sino si ha dejado de ser molesto.
>
> ## Y lo que sigue pendiente de probar

>
> Lo dejó dicho el viernes 16: «haremos las pruebas el lunes». **No hay nada que escribir antes de eso**, y lo
> que hay que saber al final **no es si funciona, es si ha dejado de ser molesto**, que era el encargo.
>
> Por orden, y el orden importa:
>
> 1. **Que actualice y que `esfinge_estado` diga 2.58.2.** Si dice otra cosa, el relevo del `.mcpb` no ha
>    pasado y hace falta **reiniciar Claude Desktop entero** — conversación nueva no basta, porque el cliente
>    MCP se queda la lista al conectar.
> 2. **Mover algo entre bóvedas aprobando deprisa**, que es lo que fallaba. **Su Brevo sirve**: quedó solo en
>    Zeri's, con contraseña y sin copia en la personal, y traerla de vuelta es exactamente el camino que le dio
>    el bucle seis veces. Si lo prefiere a mano, desde la ventana.
> 3. **Y la rama que falta de la ADR 0055, que nunca se ha probado**: con **un proyecto abierto**, pedirle algo
>    **sin nombrarle la bóveda**. Ahí tiene que **preguntar antes de escribir** (regla de la 2.52.0). Es lo
>    único de la 0055 que sigue sin ver.
>
> De paso, lo que ya se dijo el 15 y sigue valiendo: que la lista no se quede con la de otra bóveda, que el ir
> y venir de la ventana no estorbe, y que no le muevan la bóveda si está conmutando él.
>
> **Y sigue pendiente**: la rama que falta de la 0055 —un proyecto abierto, sin nombrar bóveda, que
> pregunte— y las seis filas nuevas de `deuda.md` que salieron de la auditoría de su agente. Lo que hay que
> saber al final no es si funciona, sino **si ha dejado de ser molesto**, que era el encargo. Y de paso:
> que la lista no se quede con la de otra bóveda, que el ir y venir de la ventana no estorbe, que no le
> muevan la bóveda si está conmutando él, y qué tal contesta a «¿qué bóvedas tengo?».
>
> **Y lo que queda apuntado sin fecha**: el flujo de publicar **se muere callado** —el 2026-10-13 GitHub
> canceló el trabajo de macOS a los quince minutos sin asignarle máquina, y la etiqueta se quedó sin
> *release* con los otros cuatro en verde—. Media hora de trabajo ponerle plazo propio con mensaje, y es
> literalmente la lección de las seis versiones con los tests en rojo: **lo que hay que respetar tiene que
> parar algo**.
>
> **Y lo que sigue sin poder probarse desde aquí**: el diálogo del sistema al guardar el paquete, y si el
> relevo encuentra la Esfinge instalada **en otro equipo** — en el suyo sí, comprobado el 2026-10-13 con la
> 2.49.0, que es la primera versión en que los dos caminos daban resultados distintos.

---

> **Cerrado el 2026-10-05 (mañana): las bóvedas por proyecto.** Tres publicaciones ese día —2.39.0, 2.39.1 y 2.39.2— y el cliente las fue
> probando en su Mac según salían. **Dio el visto bueno con la 2.39.2**: «actualizado, probado y conforme».
>
> **Lo que esas versiones cerraron**, y era casi todo lo que quedaba del proyecto: **un solo diálogo de
> Touch ID** tras actualizar con un proyecto creado —la huella abre la personal y el proyecto no pide nada—;
> **un proyecto creado en su otro Mac abierto en éste**, que de una vez comprueba la migración de su Durable
> Object, que la ranura `boveda-principal` viaja dentro del fichero y que la lista de proyectos viaja cifrada
> en la personal; y la pantalla del proyecto **vista y aprobada** con la tipografía del sistema.
>
> **Lo único que queda de todo el proyecto: abrir en otro ordenador una bóveda entregada** (ADR 0051). Ojo
> con no confundirlo con lo de arriba: lo comprobado es un proyecto **sincronizado**, que viaja por su
> cuenta; lo entregado va **suelto**, con su propia maestra y su propia clave de recuperación, y eso no lo
> ha abierto nadie fuera de esta máquina.

**Sesión del 2026-10-02.** En marcha **las bóvedas por proyecto** (ADR 0050), que es la última gran
funcionalidad y la pidió el cliente así: *«cada proyecto/cliente tendrá su bóveda y yo podré apuntar ahí los
mismos elementos que tengo en mi propia bóveda»*. El plan entero está en la ADR, decidido con él en tres
rondas de preguntas, y va **por entregas que se publican solas**.

**Hechas las seis entregas**, todas con `make comprobar` entero en verde y cada prueba nueva mutada: el
núcleo, el apartado «Proyectos» en la ventana, llevar entradas de una bóveda a otra, la sincronización, el
selector del panel de la extensión y —la E6— entregar un proyecto, archivarlo y borrarlo
([ADR 0051](adr/0051-entregar-una-boveda.md)). El detalle, abajo.

### Lo que quedaba de las bóvedas por proyecto (ADR 0050-0051), terminado

**Se queda aquí porque lo cerrado no se borra**, y el título decía «la siguiente acción»: eso competía con la
de arriba y al retomar se podía leer como lo que toca hacer ahora. **No lo es desde el 2026-10-02.**

1. **El servidor ya está desplegado, los dos** (2026-10-02): ~~desplegarlo~~.
   - **Pruebas primero, y la migración comprobada allí sobre un Durable Object de verdad**: una cuenta dada
     de alta con el Worker anterior —comprobando antes que `GET /v1/bovedas` daba 404, que es lo que dice que
     ese código era el viejo—, dos versiones de 1,5 MiB —historia y más de un trozo— y, tras el despliegue,
     los mismos bytes, el mismo ETag, la v1 entera, la sesión de antes valiendo, la exportación con su
     `proyectos` y un proyecto empezando en su propia v1 sin mover la personal. Antes solo estaba probada
     contra `workerd`.
   - **Producción después**, con `/v1/salud` contestando, las tres rutas de bóveda pidiendo sesión y
     `/v1/bovedas/noesunaref` dando 400 — o sea el guardián de la referencia rechazando antes de tocar nada.
     **Se ofreció guardar antes un `GET /v1/cuenta/exportacion` y el cliente dijo que no**, así que se
     desplegó sin esa red; la que queda, y es buena, son **las copias locales de sus dos Macs**.
   - **Lo que falta de ahí, y no se puede hacer desde aquí: su Durable Object no ha migrado todavía.** La
     migración corre **al construirse el objeto**, o sea en la primera petición que le llegue, así que ocurre
     **la próxima vez que su Esfinge o su extensión sincronicen**. Lo que diría que ha ido mal es una
     sincronización que falla o una bóveda que vuelve vacía; lo que dice que ha ido bien es que no pase nada.
   - **Y que lo vea en su Mac.** Lo local —crear un proyecto, meter cosas, moverlas, entregarlo, el selector
     del panel— se puede probar entero sin el servidor.
2. **Lo vio el mismo día, con la 2.38.0, y de ahí salieron tres cosas** —las tres arregladas y **sin
   publicar**, que es por lo que hay que empezar—:
   - **Un aviso que mentía.** «Los proyectos todavía no se sincronizan» seguía en la pantalla el día en que
     ya sincronizaban. Quitado.
   - **La pantalla del proyecto parecía la personal.** Sus palabras: *«se abre pero aparezco situado en
     "Bóveda", eso da a error»*. El nombre del proyecto estaba dicho —en un rótulo pequeño al lado— y **no
     bastaba**, porque lo que más se lee seguía diciendo «Bóveda». Ahora el **nombre del proyecto es el
     título**, con «Proyecto» de antetítulo, y la fila de la barra lateral lo lleva debajo.
   - **Salir de un proyecto no existía.** *«También es lioso a la hora de cerrarla, volver a ver mi
     personal»* — y la causa no era que estuviera escondido: `VolverALaBovedaPersonal` estaba en Go y en el
     puente y **no la llamaba nadie**, así que la única forma era bloquear la bóveda y desbloquear. Ahora hay
     un botón **siempre a la vista**, con segundo clic para confirmar porque volver **pide la maestra**.
   - **Lo que de eso falta por ver en su Mac**: cómo quedan el antetítulo —once píxeles— y la fila de dos
     líneas con la tipografía del sistema. Aquí se ha mirado en capturas de los dos temas.
   - Y lo que **no** se pudo comprobar aún: **cuántos diálogos de Touch ID** salen tras actualizar con
     varios proyectos. Ese día le salió **uno**, pero **no tenía ningún proyecto creado**, así que no prueba
     lo que tiene que probar. Se mira en la actualización siguiente, ya con «Zeri's Coffee» dentro.
3. **Y lo que ninguna prueba de aquí puede cerrar: abrir una bóveda entregada en otro ordenador.** Aquí se
   abre con `boveda.Abrir` en la misma máquina, que no es lo mismo que dársela a alguien.

### Lo hecho, entrega por entrega

**La E1, el núcleo.** Lo que hay que saber sin abrir la ficha:

- **Un proyecto se abre con la clave de bóveda de la personal, no con la contraseña maestra**, y ésa es la
  decisión entera: envolviéndolo con la maestra, **recuperarla perdería todos los proyectos**. De ahí salen
  gratis **una sola entrada en el llavero** —un diálogo de Touch ID por actualización, no N, que es lo que el
  cliente ya había aceptado pagar— y **una sola ceremonia de clave de recuperación**.
- **Una bóveda abierta a la vez**, que es lo que hace que esto quepa: `App.boveda()` no cambia de firma y los
  40 métodos que la piden siguen sin saber cuál es.
- **La lista de proyectos va dentro del cuerpo cifrado de la personal, sin sus claves**, y los ficheros se
  llaman **por una referencia al azar**: un listado de la carpeta no puede ser la lista de clientes.

**La E2, el apartado «Proyectos» en la ventana.** Una fila más en la barra lateral —siete botones, y
la prueba que los cuenta lo dice—, la lista con buscador, crear, entrar, renombrar y los archivados. Dice las
dos cosas que no se ven mirándola: **que un proyecto no tiene clave de recuperación propia** y **que esto
todavía no se sincroniza**, donde alguien decide guardar algo. Y la barra de herramientas dice **en qué bóveda
se trabaja**.

**La E3, llevar una entrada de una bóveda a otra**, que es lo que el cliente hará el primer día —
repartir en proyectos lo que ya tiene—. Desde la ficha de la entrada, moviendo o copiando. El orden es el de
las llaves de acceso: **primero existe en el destino, después desaparece del origen**, y a la papelera, no
borrada. Mutando ese orden, la prueba dice «la entrada se ha perdido».

**La E4, la sincronización.** El servidor guarda varias bóvedas por cuenta, con la
referencia en la clave primaria de `versiones` y `trozos`, y hay una prueba de **dos equipos de verdad**: se
crea un proyecto en uno, se baja en el otro, **se abre con su bóveda personal sin preguntar nada** —la ranura
viaja dentro del fichero— y lo que se guarda allí vuelve.

**La E6, al acabar un proyecto** ([ADR 0051](adr/0051-entregar-una-boveda.md)): entregárselo al cliente —una
copia con su contraseña y su clave de recuperación, que **deja de depender de la bóveda personal**, y sin la
identidad dentro, que es la firma de quien entrega—, archivarlo —**borra el fichero de este equipo** y deja el
del servidor— y borrarlo, que **pide la maestra** y no vuelve. Las tres detrás de «Al acabar…», porque se usan
una vez en la vida de un proyecto.

**La E5, la extensión.** El panel tiene su selector de bóveda —sale **solo si hay más de una**— y
cambiar ahí cambia de verdad lo que se rellena en las páginas, comprobado con la extensión cargada en un
Chromium. **Cambiar la bóveda del navegador no cambia la de la aplicación**: son dos sitios que miran la misma
cuenta, y cada uno recuerda la suya.

<details>
<summary>Lo del wifi y la 2.37.0, del 2026-10-02</summary>

**Las redes wifi funcionan de verdad** (ADR 0049), y eso ya no es una promesa: el cliente importó su
`wifi.csv` con la 2.36.0 y **se conectó con el móvil escaneando el código de la ficha**. Era lo único de la
clase que no se podía comprobar aquí.

**Y la 2.37.0 está publicada** con los dos arreglos que salieron de mirar la ficha de una llave —un aviso que
afirmaba algo falso y los mismos datos repetidos cuatro veces— y con **importar redes de LastPass y
Bitwarden**, que no está probado contra un fichero de verdad y así está dicho.

</details>

<details>
<summary>Lo anterior, del 2026-10-01</summary>

**Las llaves de acceso están cerradas por completo, y comprobadas en máquinas de verdad.** Las cuatro
entregas: la llave en la bóveda (2.32.0), usarla (2.33.0), crearla (2.34.0) y Firefox —que **resultó estar
hecha**—. El cliente ha creado y usado una llave de GitHub **en Chrome y en Firefox**, y la ha usado **desde
el otro Mac**: se sincroniza y sirve donde no se creó. Lo único de la fase sin mirar está dicho en
[`deuda.md`](deuda.md): la exportación cifrada con llaves de verdad dentro, y si algún antibot marca el
navegador —no se ha visto ninguno, pero tampoco se ha buscado—.

**La 2.35.0 está publicada** (2026-10-01, los siete trabajos en verde), y el cliente la eligió así: «una
2.35.0 que lleve algo» en vez de una versión vacía para igualar los números de las tiendas. Lleva tres cosas:

1. **El campo `confirmada`** (ADR 0048), que cierra la deuda de las llaves huérfanas: la ficha dice
   **«Reconocida por el sitio»** con su fecha, y lo que confirma una llave es que **el sitio la nombre**, no
   haber firmado con ella. Una sin confirmar dice que el sitio todavía no la ha pedido; no se da por mala.
2. **Que la bandera de las llaves se refresca sin recargar la página** (ADR 0048, «Y la bandera se refresca
   sin recargar»), que el cliente pidió al leer su fila en [`deuda.md`](deuda.md): hasta ahora, abrir la bóveda
   con una pestaña ya abierta no servía en esa pestaña, y el caso que lo dispara es **el primer inicio de
   sesión tras abrir el navegador**. Lo hace el refresco del icono, que ya preguntaba cada minuto si la bóveda
   está abierta, y **en régimen normal no cuesta ninguna pregunta de más**.
3. **Lo que había detrás de un intermitente de la prueba del shim** (ADR 0048, «Lo que el intermitente tenía
   dentro»), que tenía tres capas y **las dos primeras causas que les atribuí eran suposiciones**: lo que
   tumbaba el banner era **el freno de sesenta preguntas por minuto**, gastado por las pruebas anteriores de la
   tanda. Lo dijo **ponerle bitácora al trabajador de fondo**, solo en la compilación de pruebas. Con ello van
   tres cosas que se quedan porque valen por sí mismas: la bandera insiste cuando **no se ha podido** preguntar
   —antes tomaba ese silencio por un «aquí no hay nada» y no lo corregía nunca—, el plazo del saludo del puente
   sube de dos a quince segundos —razonado, no medido— y la prueba espera a que el `shim` se instale en vez de
   mirarlo justo después del `goto`.

**Y lo que había que mirar al publicarla salió bien: Chrome subió el paquete.** El registro del trabajo de
tiendas dice `POST …:publish → 200` con `"state": "PENDING_REVIEW"` y «Enviada a revisión», sin el aviso de que
hubiera otra versión en curso — que es lo que dejó la 2.34.0 fuera de la tienda. **Con eso las versiones quedan
igualadas** en cuanto Google apruebe: lo que había en la tienda era la 2.33.0.

**Y la 2.35.0 se probó en su Firefox el mismo día, en cuanto Mozilla la aprobó. Dos resultados:**

- **La bandera sin recargar funciona.** Con el navegador recién abierto y la bóveda cerrada, GitHub saca el
  diálogo del sistema —lo correcto ahí—; abriendo la bóveda y **volviendo a la pestaña sin recargar**, sale el
  banner de Esfinge. Confirmado por el cliente.
- **Y el campo «Reconocida por el sitio» no servía**, que es lo que hay escrito y sin publicar ahora mismo: su
  ficha seguía diciendo que el sitio no había pedido la llave **con la llave funcionando**, porque en el
  «entrar con llave de acceso» el sitio no nombra ninguna. El cliente eligió **dos datos separados** —ver el
  final de la [ADR 0048](adr/0048-las-llaves-de-acceso.md)— frente a mezclarlos en uno, que era lo barato y
  habría hecho pasar la señal débil por la fuerte.

**Lo escrito y sin publicar, para la 2.36.0**, y `make comprobar` y `make e2e` en verde:

1. **El campo `usada`** en los dos núcleos, los dos datos en la ficha de una llave y el arreglo de una fecha
   que se escribía con milisegundos.
2. **Las redes wifi, la séptima clase** ([ADR 0049](adr/0049-las-redes-wifi.md)), con su código QR. Lo pidió
   el cliente el 2026-10-01 — «como hace Dashlane»— y se planificó entero antes de escribir nada.

**De las redes, lo que hay que saber sin abrir la ADR:**

- **El generador de códigos está escrito aquí** (`internal/qr`), sin dependencia nueva, y **lo validó un móvil
  de verdad**: en esta máquina no hay `qrencode`, ni `zbarimg`, ni `BarcodeDetector` en el Chromium de las
  pruebas, así que el primer entregable no fue la clase sino un QR en pantalla para escanear. **La primera vez
  no se leyó**: los quince bits de la información de formato iban al revés, y el descodificador de las pruebas
  no lo cazaba porque leía con la misma idea equivocada.
- **El fichero del cliente evitó tres fallos** que con solo la cabecera no se habrían visto: su columna de
  seguridad dice `unsecured` en redes **con contraseña** —y creyéndola el móvil no se conectaría—, `name` viene
  vacío en todas las filas y **sus dos redes comparten clave**, así que una huella de duplicados que mirara el
  secreto habría dejado fuera la segunda.
- **El código se enseña a la vista**, que es la primera vez que Esfinge enseña un secreto sin que nadie lo
  pida. Lo eligió el cliente y está dicho en la ficha y en [`seguridad.md`](seguridad.md).
- **Y salió una prueba cruzada nueva del formato entero**: las dos listas de campos se comparan entre sí, que
  es lo único que caza un campo caído del espejo cuando ese campo no es un secreto.

**Dónde va cada tienda, que es lo que se pierde de vista:** la aplicación y GitHub van por la **2.37.0**; en
Chrome está publicada la **2.35.0** y **en revisión la 2.36.0**; el paquete de la 2.37.0 **no subió** —Chrome
no admite otro mientras revisa—, y da igual porque esa versión no cambia `navegador/`. **La primera versión
que toque la extensión tiene que comprobar que su paquete sube**, y si no sube, decirlo: ahí es donde se
decide si parar la revisión en curso. Firefox va al día, que no tiene esa restricción.

**Y desde el 2026-10-02 se publica sin esperar a ninguna tienda.** Chrome no admite un paquete nuevo
mientras revisa el anterior, así que publicar durante una revisión deja ese paquete fuera hasta la siguiente
—es un aviso del flujo, no un fallo—. El cliente lo decidió con la alternativa delante: esperar la aprobación
es medio día o más por versión, y **si le corre prisa algo de la extensión, para la revisión a mano en la
consola**. Lo que hay que decirle al publicar es si esa versión **cambiaba `navegador/`**, porque entonces la
decisión de cancelar es suya. Desde esta máquina **no se puede consultar el estado de ninguna de
las dos tiendas**: las claves de AMO y de la Chrome Web Store viven en los secretos de GitHub.

**La ficha de Chrome está pegada y apuntada** (2026-10-01), guardada como borrador para que la revisen con esta
publicación. De pegarla salió una regla nueva: **los campos de esa consola tienen topes que desde aquí no se
ven** —la justificación de los permisos de host admite mil caracteres y el texto llegaba a 1197—, así que el
tope va ahora **en la marca del bloque** y `ficha-de-chrome.mjs` lo mide.

<details>
<summary>Lo anterior, del 2026-09-30</summary>

**El correo de Esfinge ya no pasa por Resend** ([ADR 0045](adr/0045-el-correo-sale-por-el-vps.md)).
Producción manda por el relé de Google desde `cartero.webcafeina.com`, un servicio nuestro en el VPS,
y Resend está retirado del DNS y de los Workers. Comprobado con envíos de verdad antes y después de
retirarlo.

**Los datos personales de Dashlane ya entran** ([ADR 0047](adr/0047-los-datos-personales.md)), con una
clase nueva, `personal`, y **la dirección guardada en sus nueve trozos** —se revisó el mismo día, después
de publicar la 2.30.0 con la dirección compuesta—. Es **la primera clase de la bóveda que no guarda un
secreto**, y el cliente la eligió sabiendo el coste frente a la opción barata. Dos cosas que hay que
mirar en su Mac y están en [`deuda.md`](deuda.md): **el glifo nuevo**, que es una silueta de persona y
convive con el carné de las identidades, y que **las pestañas de clases se han quedado sin rótulo salvo
la activa** —seis rótulos piden 687 px y la columna de contenido está topada en 560—.

**Publicada la 2.31.0**, que es la que hay que instalar: la 2.30.0 salió con la dirección compuesta y sin
el arreglo del mensaje de la contraseña maestra.

**Y comprobada entera en su Mac el mismo día**: instaló la 2.31.0, dio por buenas las tres cosas que se
habían marcado como lo que podía chirriar —las pestañas sin rótulo salvo la activa, el glifo de la
silueta al lado del carné y el formulario de catorce campos— e **importó su `personalinfo.csv` de
verdad**, que entró con sus dos entradas. Con eso **no queda nada del proyecto sin comprobar en una
máquina de verdad salvo Windows y GNOME**.

**Y lo siguiente empezó el mismo día: las llaves de acceso** —passkeys—, que el cliente pidió el
2026-09-23 y que se planificó entera el 2026-09-29. Es **una fase, no una tarea**, partida en cuatro
entregas que se publican una a una: **P1** la llave dentro de la bóveda sin navegador —**escrita, sin ver en
un Mac**—, **P2** usar una que ya existe, que es lo que se pidió, **P3** crearlas y **P4** Firefox. Las
decisiones de producto están en la [ADR 0048](adr/0048-las-llaves-de-acceso.md) y el diseño de la parte de
navegador, en el plan de esa sesión.

**La P1 está publicada en la 2.32.0 y comprobada en su Mac.** De ella salió un fallo que **no está
publicado todavía**: exportar llaves pedía la clave y abría el diálogo del sistema antes de saber que no
había ninguna. Arreglado en `main`; sale con la P2.

**La P2 está escrita entera y sin publicar.** Lo que trae, de dentro afuera:

- **`RPIDPermitido` / `rpIdPermitido`**, la pieza de seguridad: decide para quién se firma. En los dos
  lados, con prueba cruzada de tabla y tabla propia de respuestas correctas.
- **Los bytes que se firman**: `clientDataJSON` a mano y en el orden de la especificación,
  `authenticatorData` con el contador a cero, y lo que se firma. Prueba cruzada de bytes.
- **La firma de punta a punta**: la extensión firma y Go verifica, con llaves hechas en los dos lados. Y el
  DER con vectores fijos aparte, que es lo que la de punta a punta no puede cubrir.
- **El guion del mundo principal** (`navegador/src/mundo.ts`), el puente con `MessagePort`, el banner y
  `pagina.ts` movido a `document_start` — con las pruebas de `campos`, `identidad`, `envios` y `pendientes`
  pasando **sin tocarlas**, que era la condición.
- **Los dos verbos nuevos del canal en los dos núcleos**, Go y TypeScript, así que funciona con la
  aplicación y con cuenta.
- **El banner sale también con la bóveda cerrada**, que es lo que decidió el cliente, y para eso el
  navegador se queda la lista de dominios con llave en `storage.session`.
- **El interruptor de Ajustes**, encendido de fábrica, que apaga las tres puertas.
- **El aviso de datos en la versión 4**, con la política, el texto de Firefox y las dos fichas de tienda
  diciendo lo mismo.

**La ficha de Chrome está pegada y al día** (2026-09-30), con los ocho campos de texto diciendo lo mismo
que `ficha.md`, y guardada como borrador sin enviar a revisión: la revisión empieza cuando suba el paquete.
Desde ahora **olvidarse de pegarla para la comprobación** (`ficha-de-chrome.mjs`).

**La P2 está publicada en la 2.33.0** y en revisión en las dos tiendas. **Y la P3 está escrita y sin
publicar**, porque al ir a guiar al cliente en la primera prueba apareció que **la P2 no se puede usar sin
ella**: no había ninguna forma de que existiera una llave de acceso —a mano no se pueden crear, el navegador
no podía todavía, y ningún gestor las exporta en su CSV—. Está en la [ADR 0048](adr/0048-las-llaves-de-acceso.md)
con lo que trae: `create` atendido, el objeto de atestación, el COSE de la pública, el banner de crear y
decirle al sitio que aquí hay un autenticador de plataforma.

**La P3 está publicada en la 2.34.0 y probada en su Mac el 2026-09-30**: creó una llave de acceso en GitHub
de verdad, cerró sesión y entró con ella. Con eso, lo que el cliente pidió el 2026-09-23 —«que salga un
banner y sea darle a Aceptar»— está hecho de punta a punta.

**Quedan cuatro cosas, y ése es el orden de mañana (2026-10-01):**

1. ~~**Firefox con la 2.34.0**~~ **Hecho el 2026-10-01**: entró en GitHub **con el banner de Esfinge**, sin
   ningún diálogo del navegador. El shim funciona allí igual que en Chrome, así que **la P4 resultó estar
   hecha** —era toda su incógnita— y el `toJSON` era toda la causa del «Authentication failed».
2. **Los tres campos en la consola de Chrome**, cuando apruebe la 2.33.0. Están en
   `referencias/chrome-2.34.0.md`, y al pegarlos se cierra con
   `node navegador/herramientas/ficha-de-chrome.mjs --pegado`. **El aplazamiento caduca el 2026-10-07** y
   entonces vuelve a parar la comprobación.
3. ~~**Entrar en GitHub desde el otro Mac**~~ **Hecho el 2026-10-01**: la llave se sincroniza y sirve donde no
   se creó, que era lo último de las llaves que nadie había tocado.
4. ~~**La P4**~~ **Resuelta sin escribir código** (ver el final de la [ADR 0048](adr/0048-las-llaves-de-acceso.md)),
   y **crear desde Firefox también está confirmado** (2026-10-01): el cliente borró la llave de GitHub y la
   volvió a crear desde allí. Los dos caminos del `shim` funcionan en los dos navegadores.

**Y una cosa que no se arregla sola: el paquete de la 2.34.0 no está en Chrome.** No se subió porque la
tienda estaba revisando la 2.33.0 —aviso, no fallo—, y **no llega solo cuando aprueben**: hace falta *otra*
publicación.

**Decidido con el cliente el 2026-10-01: la trae la P4.** Se descartó un flujo para subir a tiendas lo ya
publicado y se descartó una 2.34.1 vacía. Chrome aprobó la 2.33.0 ese mismo día, así que al publicar la P4 la
tienda **no estará revisando** y el paquete subirá con todo. Lo que hay que comprobar al publicar la P4 es
precisamente eso: que el paso de Chrome **sube** en vez de avisar de que hay otra en revisión.

**Ya lo intentó una vez y aparecieron dos fallos, los dos arreglados y comprometidos.** Los dos los cazó
**la consola de la página** en cinco minutos, con mis pruebas en verde, y los dos tienen la misma forma:
código nuestro hablando con algo real que aquí no se puede ejecutar.

1. **`extensions` viene vacío al entrar y lleno al crear.** GitHub manda `appidExclude` y `credProps`, y la
   regla era ceder con cualquier clave — escrita en la P2 con el diagnóstico de `get`, donde las manda
   vacías. Salía el diálogo del navegador con Dashlane, el llavero de Apple y Chrome, **y sin Esfinge**.
2. **`toJSON` estaba definido como solo lectura.** `@github/webauthn-json` lo **asigna** encima, así que
   registrar la llave moría con «Cannot assign to read only property» **después** de haberla creado y
   guardado. Estaba en **las dos** credenciales: entrar con la P2 habría fallado igual, y el fallo llevaba
   una entrega entera esperando a que hubiera una llave con la que entrar.

**Y en Firefox el shim se instala**, que era la incógnita reservada para la P4: con la 2.33.0 de la tienda,
GitHub contesta «Authentication failed» al entrar con la llave. La causa que encaja es el `toJSON` de solo
lectura —GitHub usa el mismo ponyfill al entrar que al crear—, **arreglado en la 2.34.0**. Solo le puede
pasar a él, porque sin llaves en la bóveda el shim cede y nadie más puede tener una todavía. **Mañana se
prueba la 2.34.0 en su Firefox**, y eso cierra a la vez esa deuda y la incógnita de la P4.

**Lo que falta por mirar cuando lo pruebe**, en este orden: que GitHub acepte la llave, que salga en su lista
de passkeys, que salga en la bóveda como sexta clase y —lo que de verdad cierra la fase— **cerrar sesión y
volver a entrar con ella**, que ejercita el camino de firmar.

**Por qué se publicó la 2.34.0 sin la ficha pegada, que no fue un atajo.** Chrome no admite una versión nueva mientras revisa la
anterior, así que el paquete **ni se sube** —`tienda-chrome.mjs` lo da como aviso— y no hay ninguna
posibilidad de que revise el paquete nuevo con la ficha vieja. Firefox y las descargas de GitHub sí la
reciben. Lo que bloqueaba era la puerta de `ficha-de-chrome.mjs`, que ahora admite **aplazamiento con
caducidad** (`--aplazado "motivo"`, siete días): está aplazado con el motivo real, y lo dice en cada
comprobación.

**Lo que queda por hacer a mano:** cuando Chrome apruebe la 2.33.0, pegar los tres campos de
`referencias/chrome-2.34.0.md` y cerrar con `node navegador/herramientas/ficha-de-chrome.mjs --pegado`. Lo que hay que
mirar ahí está al final de la [ADR 0048](adr/0048-las-llaves-de-acceso.md) y en [`deuda.md`](deuda.md), y lo
primero es lo que él pidió con esas palabras: **entrar en GitHub y darle a Aceptar**. Con la versión salió
además el arreglo de exportar llaves.

**Y la publicación se cayó una vez, por una prueba mía y no por el código:** la de las llaves en Ajustes
daba por hecho el valor de fábrica de una preferencia que otra prueba apaga a propósito con un guardado a
medias. Pasaba aquí y caía en los dos temas en GitHub, porque **qué lectura gana la carrera lo decide la
velocidad de la máquina**. Está en `CLAUDE.md` con su síntoma, que no se parece a la causa.

**Y dos cosas de la P2 que conviene saber antes de tocarla**, las dos aprendidas a golpes y escritas en la
ADR: **el saludo del puente va en los dos sentidos** —en uno solo el shim no se instalaba y no había error
en ninguna parte, y la prueba real pasaba tres veces y a la cuarta no—, y **la bandera «aquí hay algo» llega
después de cargar la página**, así que quien pulse «Entrar» en el primer segundo verá el diálogo del
navegador. Lo segundo es deliberado: esperar es lo que agota la activación de usuario.

Lo demás abierto está en [`deuda.md`](deuda.md) y es de uso o de máquinas que no tenemos.

El plan de cuentas y el del correo están cerrados enteros. Lo demás es de uso, no de trabajo:

1. **El humo completo sale con el uso real**, no con una sesión de pruebas: entrada desde equipo nuevo,
   recuperación, cambio de contraseña y borrado. Lo decidió así el cliente el 2026-09-29. Si algo falla
   ahí, **el sitio donde mirar es el registro de Caddy del cartero** —producción no enseña el porqué—:
   `docker exec webcafeina-local-caddy-1 sh -c 'cat /var/log/caddy/esfinge-cartero-access.log'`.
2. **Lo abierto vive en [`deuda.md`](deuda.md)**, y **ya no hay nada vencido**: la `PIMIENTA` rotable se
   escribió y se rotó de verdad en pruebas el 2026-09-29 ([ADR 0046](adr/0046-rotar-la-pimienta.md)). Lo
   que queda ahí son cosas de uso y de máquinas que no tenemos: las passkeys, Windows y GNOME de verdad,
   la huella propia que solo se ve desde Compartir, el botón de borrar cuenta poco visible y el DMARC en
   `p=none` con los informes yendo fuera de la casa.

**Lo que hay levantado en el VPS**, por si algún día aparece de más: un solo contenedor,
`cartero-cartero-1`, desde `cartero/docker-compose.yml`, en la red `esfinge-borde`. **Si aparece otro
—un `cartero-prueba` o parecido—, es basura de una sesión de comprobación y se tira**: dos servicios que
pueden mandar correo como webcafeína cuando solo hace falta uno.

**Y dos cosas que conviene tener a mano si hay que tocar el correo:**

- El cartero se despliega desde [`../cartero/LÉEME.md`](../cartero/LÉEME.md). Su `.env` vive en el VPS
  y **no está en git**.
- `/v1/salud` del Worker de pruebas **dice por dónde manda el correo**, que es lo que evita tener que
  deducirlo. En producción ese campo no sale.
- **Rotar la pimienta está escrito en [`../servidor/LÉEME.md`](../servidor/LÉEME.md)**, y el paso 1 —mirar
  el contador— no es una recomendación: rotar dos veces seguidas deja fuera a quien no haya migrado. El
  Worker de **pruebas** y el de **producción** están los dos en la **versión 2 con la rotación
  terminada**: `PIMIENTA` borrada y `PIMIENTA_2` puesta. **La pimienta de producción que vale es la que
  guarda el cliente desde el 2026-09-29**, no la original.

<details>
<summary>Lo anterior, del 2026-09-28</summary>

**El correo deja Resend y sale por el VPS**, escrito y probado entregando de verdad pero sin desplegar.
La siguiente acción era el DKIM del dominio, bloqueado hasta el 29 por el segundo factor de Nacho.

</details>

<details>
<summary>Lo anterior, del 2026-09-25</summary>

<summary>Lo anterior, del 2026-09-25</summary>

**Sesión cerrada la tarde del 2026-09-25**, a petición del cliente. Trabajo limpio: todo comprometido y
empujado, `make comprobar` y `make e2e` en verde, y **la 2.27.6 publicada** con los siete trabajos en verde.

**La fase C está cerrada por el lado de macOS** ([ADR 0044](adr/0044-desbloquear-con-el-sistema.md), estudio
en [`desbloqueo-del-sistema.md`](desbloqueo-del-sistema.md)). De la 2.27.0 a la 2.27.6, todo probado por el
cliente en su Mac y casi todo salido de probarlo:

- **C1 y C2**: la ranura local, las dos pantallas, y Touch ID por cgo con el secreto en el llavero de inicio
  de sesión. **Arranca**, que era lo único que ninguna prueba de aquí podía decir.
- **La huella se pide sola al llegar** a la pantalla de desbloquear, grande y latiendo (2.27.1).
- **Y se ofrece activarlo por los dos caminos**: una tarjeta dentro de la bóveda (2.27.2) y una casilla en
  la pantalla de desbloquear (2.27.3), las dos una sola vez.
- **Lo que el sistema pregunta, dicho antes de que lo pregunte** (2.27.5 y 2.27.6): la contraseña del Mac al
  guardar la llave, y otra vez —una sola— tras cada actualización.

**Y la C3, escrita el 2026-09-28**, que era lo que quedaba de la fase: Windows Hello por
`UserConsentVerifier` —con la interfaz de interoperación, que es la que vale en una aplicación de
escritorio— y el secreto en el **Administrador de credenciales**. Está en `internal/llavero/llavero_windows.go`.

**Lo que aquí se puede decir de ella, y no es poco para ser código a ciegas:** es **Go puro, sin cgo**, así
que el cruce de `make comprobar` la compila para los dos objetivos de Windows y la puerta le pasa
`GOOS=windows go vet` —que de entrada marcó diez usos de `unsafe.Pointer` y habría tumbado la publicación—.
Y hay **una prueba que corre en esta máquina**: los desplazamientos de `CREDENTIALW`, que es lo único que
puede fallar en silencio y sin arreglo posible desde aquí.

**Lo que no se puede decir**: que arranque. Nadie ha ejecutado nunca Esfinge en un Windows, y la lección
del cgo de macOS vale entera. Por eso cada paso lleva su `HRESULT` en el mensaje de error: el día que
alguien lo abra en un Windows, eso será lo único que haya.

**Publicada en la 2.28.0** (2026-09-28), por decisión del cliente. No hay quien la pruebe —no tenemos un
Windows—, así que sale sabiendo que **lo único comprobado es que compila y enlaza**.

**Y Firefox, comprobado el 2026-09-28: «pruebas de Firefox perfectas»** (cliente). Con Esfinge **cerrada**:
entra con la cuenta desde el panel, rellena, da el código de un solo uso, guarda desde la página y ese
cambio aparece luego en la aplicación. Con los permisos de sitios dados a mano, que en MV3 de Firefox no se
conceden al instalar. **Con eso se cierra la E3**, que era la última tarea del plan de cuentas dicha así
tres veces.

**Y compartir, comprobado el 2026-09-28 entre dos cuentas de verdad y dos Macs.** Con eso **el plan de
cuentas queda cerrado entero**. Lo que se vio funcionando: **las dos huellas coinciden** —comparadas a
mano, que es lo único que protege del servidor en el primer envío—, la copia llega al buzón, se acepta, y
**al cambiarla en el equipo que la recibe la original no cambia**, que es lo que se decidió: se manda una
copia y al llegar es suya.

**Y salieron tres cosas, una de ellas un fallo de verdad** (todas en [`deuda.md`](deuda.md)):

- **El buzón no se enteraba de nada hasta cerrar y abrir la bóveda.** La lista se pedía solo al montar la
  pantalla, así que con la bóveda abierta una copia que llegaba no se veía nunca. **Arreglado en la 2.28.1**:
  se mira en cada pasada de sincronización que sale bien. Y lo que lo tapaba era la prueba: **mandaba a su
  propia cuenta**, el único caso con un refresco escrito a mano.
- **Tu propia huella solo se ve desde el Compartir de una entrada**, así que una cuenta recién creada —con
  la bóveda vacía— no tiene de dónde leerla. Y es justo quien más la necesita.
- **El botón de borrar la cuenta no se encuentra** buscándolo a propósito.

**Montarlo enseñó algo que no estaba escrito**: crear una cuenta **adopta la bóveda que haya** en ese
equipo —correcto para quien viene de local, y una trampa para probar—, y con ella **su identidad**: dos
cuentas con la misma bóveda tienen la misma huella, así que compararlas habría salido bien sin comprobar
nada.

Y si se va a la C3, releer antes la ADR 0044: la credencial de Hello en un Win32 sin empaquetar **está
atada a la cuenta de usuario y no a la aplicación**, así que ahí el cerrojo es todavía más cerrojo.

### ~~Lo que hay que mirar en el Mac con la 2.27.0~~ — **probado el 2026-09-25, todo correcto**

Arranca —que era lo único que ninguna prueba de aquí podía decir—, se activa, abre con la huella, cancelar
vuelve al campo de la contraseña sin error, la maestra sigue abriendo y al quitarlo desaparece.

~~**Y al activarlo el llavero no pregunta nada.**~~ **Falso, corregido el mismo día**: sí pregunta. macOS
pide **la contraseña del Mac** para autorizar a Esfinge a usar el llavero, y con «Permitir siempre» no
vuelve a hacerlo. Se dio por comprobado con **una sola pasada** —la primera activación, que crea el elemento
y por eso no pide nada; pedirlo es acceder a uno que ya está—. Desde la **2.27.5 se avisa antes de que
salga**, con el botón que hay que pulsar, y ahí está la explicación más probable del fallo de la 2.27.3.

**Y la decisión 3, contestada (2026-09-25): sí pregunta.** Tras actualizar Esfinge, la **primera** vez que
se abre la bóveda con la huella, macOS pide la contraseña del Mac; con «Permitir siempre» no vuelve hasta
la actualización siguiente. Era lo esperable sin firmar: cada versión es un binario nuevo. **Y por eso la 2.27.6 lo dice en la pantalla de
desbloquear**, que es justo lo que esta decisión existía para decidir — y **solo cuando es verdad**: entre
una actualización y el primer desbloqueo con huella que funcione.

**Y la 2.27.1 es el experimento que contesta esa mitad**, sin montar nada: se actualiza desde la 2.27.0
**con Touch ID ya activado**, así que al abrir después se ve si el llavero vuelve a preguntar. Si pregunta,
se contesta «Permitir siempre» y se anota; si fallara, el arreglo está decidido —borrar la ranura y pedir
que se active otra vez— y hay que decirlo en la pantalla.

### Y de probarlo salió el rediseño de la pantalla (2.27.1 a 2.27.6, publicadas en verde)

El cliente lo dijo claro: *«el uso del Touch ID debe ser más visual, no con un botón. Que primeramente te
ofrezca el Touch ID si está activado, con una animación visual, de huella o algo»*. Está en la
[ADR 0044](adr/0044-desbloquear-con-el-sistema.md):

- **El diálogo del sistema sale al llegar a la pantalla**, sin pulsar nada. Lo eligió con el coste delante:
  para teclear la maestra hay que cancelarlo primero.
- **La huella manda**: 72 px dentro de su tarjeta, con la maestra debajo separada por un «o», y **late
  mientras espera**. En reposo se queda quieta.
- **El dibujo es nuestro**, a trazo: el glifo de Touch ID es de Apple.

**Y de probar la 2.27.1, la 2.27.2**: *«de primeras debería sugerirte activar el Touch ID si es un Mac»*.
Ahora la bóveda lo ofrece sola en una tarjeta arriba, **solo donde hay biometría**, **una vez** —se apunta
al contestar, en las preferencias, que son locales como la ranura— y **diciendo que es un cerrojo**.

**Y de probar la 2.27.2, la 2.27.3**: el cliente esperaba encontrarlo también con la bóveda cerrada, y
tenía razón en el sitio —ahí es cuando estás a punto de teclear la maestra otra vez—. Lo que no cabe ahí es
un botón que active, porque **activarlo exige la bóveda abierta**; así que es una casilla, **«Abrir con
Touch ID a partir de ahora»**: se marca, se teclea la maestra y queda activado al abrir.

**Y la 2.27.4, que es un fallo mío**: la casilla activaba entre abrir y entrar y **se tragaba el error**,
así que cuando en su Mac falló, la tarjeta volvió a ofrecerlo sin que nada dijera por qué. Aquí no se
reproduce y leyendo tampoco sale la causa —se descartaron dos hipótesis: la fusión conserva las ranuras
locales, y `Fundir` va por la misma instancia—. Ahora la casilla **pide** y activa la tarjeta de dentro,
que sí enseña el error con el `OSStatus`. **Comprobado en su Mac: dice «Touch ID activado»**. Se cierra
en `deuda.md` **sin saber la causa**, que es como hay que escribirlo, y con dos mecanismos descartados
leyendo para que nadie los vuelva a investigar: la sincronización ni se lleva la ranura local ni puede
pisarla a medias.

Y salieron dos cosas que ninguna prueba en verde dijo y sí dijo mirar la captura: **el dibujo medía 0 de
alto** —todos los botones miden 28 px y lo de dentro se encogía— y **la clase `.huella` ya existía**, la de
la huella de identidad de compartir, así que le estaba poniendo 72×72 a todas esas pantallas. Las dos en
`CLAUDE.md`.

</details>

</details>

</details>

## Dónde estamos

Esfinge es una **aplicación de escritorio** con ventana propia, más una línea de comandos que comparte
núcleo y formato. Va por la **2.35.0**, con **las cuentas abiertas**, la extensión publicada en las dos
tiendas —y subiéndose sola a las dos— y **compartir copias** entre cuentas. Funciona de punta a punta:
cifra y descifra textos y ficheros, genera contraseñas, **guarda contraseñas en una bóveda cifrada**,
lleva un historial de qué y cuándo, y se compila sola para macOS, Windows y Linux en GitHub Actions.

Desde la 2.12.0 Esfinge **deja de ser un cifrador sin estado**. La bóveda es la fase 1 de sustituir a
Dashlane, decidida con el cliente y con las fases 2 a 4 —autorrelleno, cuentas y compartir— sin
empezar a propósito: se hace la primera, se usa a diario, y solo entonces se decide si las otras
valen su coste.

La 1.x fue una herramienta de terminal con menús. Esos menús se retiraron: su público —el cliente—
tiene ahora una ventana. La línea de comandos se quedó, que es la que se mete en tuberías y scripts.

## Completado

- **Núcleo criptográfico** (`internal/cripto`): XChaCha20-Poly1305 con Argon2id, formato `ESF1`
  versionado, ficheros por segmentos con marca de final. Con tests que cubren la ida y vuelta, cada
  byte alterado, el truncado y la reordenación de segmentos.
- **Aplicación con ventana** (Wails, React 19 + TypeScript): cifrar y descifrar textos o tandas de
  ficheros, arrastrar y soltar, diálogos del sistema, historial e generador de contraseñas.
- **Actualizaciones dentro de la aplicación**: aviso, descarga comprobada con SHA256 y, en macOS y
  Windows, **reemplazo y reinicio sin que nadie arrastre nada** (ADR 0016). En Linux se le pasa al
  gestor de paquetes, que instala como root. Fue la única conexión que hacía el programa hasta la
  2.14.0; ahora son dos, con la de los iconos (ADR 0024). Las dos están dichas y se apagan en Ajustes,
  y `ESFINGE_SIN_RED` las apaga todas.
- **Menús del sistema en español** en los tres sistemas, construidos a mano porque los roles de Wails
  traen los rótulos en inglés escritos a fuego (ADR 0015). Con atajos ⌘1…⌘6 a las seis pantallas.
- **Apertura de un `.esf`** por doble clic o «Abrir con», que abre la pantalla que le toca según lo
  que lleve dentro: ficheros o texto.
- **Línea de comandos**: intacta desde la 1.5.0, con sus códigos de salida distintos por caso.
- **Color generado desde Go** (`internal/tema`), con el contraste de los dos temas medido en cada
  compilación.
- **Compilación automática** de los tres sistemas, más los seis binarios de la línea de comandos.
- **El vidrio del sistema en la barra lateral** —macOS siempre, Windows 11 con Mica—, con la zona de
  trabajo opaca (ADR 0017). Es donde el sistema pone la vibrancia. En Linux no lo hay, y ahí la
  ventana queda como estaba.
- **Los diálogos recuerdan su carpeta**, una para abrir y otra para guardar.
- **Las tandas se cifran en paralelo**, con tope: veinte ficheros pasaron de 4,42 s a 1,29 s en una
  máquina de cuatro núcleos (ADR 0018).
- **Estructura nativa en los tres sistemas**: barra lateral y contenido en todos, y luego lo de cada
  casa —macOS sin barra de título (ADR 0019), el panel de Fluent en Windows y la cabecera de GNOME en
  Linux (ADR 0020)—.
- **La marca, dentro de la ventana** (ADR 0021): el lockup de Esfinge en la barra lateral, la firma
  `▍ webcafeína` al fondo, la esfinge tenue en el historial vacío y la ficha de producto en Ajustes
  —que es lo que la ADR 0007 prometía y nunca se había construido—. Y el acento de la interfaz pasa a
  ser el oro del tocado en vez del azul del sistema.
- **El formato `ESF1`, congelado con vectores fijos** (ADR 0022): once contenedores grabados una vez
  y no vueltos a generar, más los de la 1.5.0 sellados con el código de entonces. Antes lo único que
  decía congelarlo era un test que se miraba al espejo, y un cambio coherente en los dos sentidos
  habría pasado en verde dejando de abrir lo ya emitido.
- **La bóveda** (ADR 0023): local, cifrada, con clave de recuperación, **siete clases de entrada**
  —las cuatro de entonces, más los datos personales (ADR 0047), las llaves de acceso (ADR 0048) y las
  redes wifi (ADR 0049)—,
  historial de contraseñas anteriores, importación desde Dashlane, Bitwarden, 1Password, LastPass y
  Chrome —cada gestor exporta **varios ficheros** y cada uno se reconoce por su forma—, exportación
  en claro para poder salir, bloqueo por inactividad, borrado del portapapeles y borrado de la bóveda
  entera pidiendo la maestra. Con su sección en la ventana, sus dos plazos en Ajustes y
  `esfinge boveda listar|ver|codigo|exportar` en la línea de comandos. **No toca `internal/cripto`**,
  así que los `.esf` y las claves ya emitidos siguen valiendo.
- **Los códigos de un solo uso** (ADR 0025): la bóveda calcula el código de seis cifras a partir de la
  semilla que ya guardaba, con su cuenta atrás en la ventana y con `esfinge boveda codigo` para los
  scripts. `internal/codigos`, sin dependencias, con los vectores de RFC 4226 y RFC 6238 enteros.
  Con eso se va la última cosa que obligaba a tener Dashlane abierto —y entra la consecuencia
  incómoda: **el segundo factor pasa a vivir al lado de la contraseña**, dicho tal cual en
  `docs/seguridad.md`.
- **La papelera** (ADR 0026): borrar deja de ser irreversible. Lo borrado se guarda entero, se
  restaura o se tira del todo una a una, se vacía a mano y **se va solo a los treinta días**. El
  coste está dicho en `docs/seguridad.md`: durante esos días la contraseña borrada sigue dentro del
  fichero, igual que las del historial de contraseñas anteriores.
- **La fase 2, entrega 1** (ADR 0027): la extensión del navegador consulta la
  bóveda por un **canal local** —un socket en tu carpeta, no un puerto—, apagado de fábrica y
  encendido en Ajustes. Enseña las cuentas del sitio de la pestaña y copia lo que se le pida.
  Comprobado en un Mac de verdad, en Firefox y en Chrome.
- **La fase 2, entrega 2** (ADR 0028): **rellena los formularios**. Con una cuenta guardada del
  sitio, sola al cargar la página; con varias, desde el panel. Y **en la página no se dibuja nada**:
  el guion lee el formulario, escribe en él y calla. Dos propiedades de la entrega 1 se rompen a
  conciencia y hay que decirlas: **por el canal ya sale una contraseña de verdad** —para escribirla
  en un campo hay que tenerla, y eso no hereda el borrado del portapapeles— y **hay código nuestro en
  cada página `https`**. A cambio, el verbo nuevo lleva su propio freno, más estrecho que el de
  preguntar, y la detección de campos está escrita en negativo: ante la duda, no se rellena.
  **Comprobado en un Mac, en Chrome y en Firefox** (2.18.1): rellena solo al cargar y acierta
  el formulario en Brevo y en Cloudflare, y el botón del panel escribe tras borrar los campos.
- **La fase 2, entrega 3** (ADR 0032): **ofrece guardar y actualizar** lo que se envía en un
  formulario, con una tarjeta en la página. Publicada en la 2.21.0 y corregida hasta la **2.21.2** con lo que salió de usarla —Google con dos pasos y varias cuentas, y el cambio de contraseña de Brevo—; **comprobada en el Mac**.
- **Pruebas de la interfaz** con Playwright contra el Go de verdad, en tema claro y oscuro, en una
  máquina sin entorno gráfico. Son **106**.

## En curso

**La fase 2 va por la entrega 2.** La 1 —el canal y la extensión que consulta y copia— se comprobó
en un Mac en las dos familias de navegador. La 2 —rellenar— está escrita y probada aquí hasta donde
se puede: **falta verla en sitios de verdad**, que es lo único que ninguna prueba puede decir.

De escribirla salió, sin buscarla, una de la entrega 1: **el freno de preguntas no frenaba nada**. El
contador vivía en la conexión y la extensión abre una conexión por petición, así que el tope de
sesenta por minuto que impedía reconstruir la lista de sitios de la bóveda con un diccionario de
dominios no se alcanzaba jamás. La prueba estaba en verde porque le pasaba un contador hecho a mano a
sesenta llamadas seguidas, que es el caso que no ocurre. Es la misma familia que los iconos.

La 2.15.0 cerró los códigos de un solo uso —comprobados contra Dashlane el mismo
día— y la 2.16.0, la papelera. En medio salió, sin buscarla, una que llevaba desde la 2.12.0:
**borrar una nota segura o una tarjeta dejaba su contenido dentro del fichero**, porque la lista de
campos sensibles estaba escrita en dos sitios y solo uno estaba completo.

**Con la bóveda ya no queda nada de Dashlane por traer al escritorio.** Lo siguiente es la fase 2, y
su puerta sigue siendo de uso y no técnica.

La 2.12.0 salió con la bóveda y de usarla salieron cinco versiones seguidas de
correcciones —2.12.1 a 2.12.5—, todas de cosas que **solo aparecen usando la aplicación en un Mac**:
pegar con ⌘V, copiar de un campo de contraseña, el filtro del diálogo de abrir, el importador que
solo entendía una forma de fichero y una negrita que partía los avisos en columnas. Ninguna se
habría encontrado desde esta máquina. Los tres sistemas tienen ya su estructura. La de macOS está probada en un Mac; la de
GNOME se puede mirar aquí, porque el servidor de desarrollo corre en Linux; la de Windows no la ha
visto nadie.

## Comprobado en un Mac de verdad

- Que la comprobación de versiones funciona: con la última instalada no sale la banda, y «Buscar
  ahora» dice que ya se está al día.
- La descarga de una actualización, con su barra.
- El doble clic en un `.esf`, en los dos momentos —con Esfinge cerrada y con Esfinge abierta— y con
  las dos clases de contenedor: el que lleva un fichero abre la pantalla de ficheros y el que lleva
  un texto abre la de texto, con la línea puesta.
- **Copiar y pegar con los atajos de ⌘**, que era lo que más riesgo tenía: al construir los menús a
  mano se perdieron los selectores nativos y esas acciones pasan por código propio.
- **La estructura de macOS** de la 2.6.x: barra lateral, título sin banda y el resaltado del ratón
  respetando la fila activa.
- **El disco del DMG**, después de tres intentos y de que llegaran capturas de discos de verdad.
- **Usar la contraseña generada como clave**, y que **cambiar de sección ya no borra lo escrito**
  (2.9.0), que era la deuda que dejó abierta la versión anterior.
- **El vidrio, por fin, en la 2.10.0.** «Ahora sí se ve». Y comparado con la barra lateral del Finder
  al lado, **se ve igual**: el desenfoque que parecía excesivo es el que macOS 26 pone en todas las
  barras laterales del sistema. No hay nada que calibrar.
- **La actualización desde dentro, y que Gatekeeper no aparece.** Se ha usado de verdad, varias
  versiones seguidas: se descarga, se reemplaza y se reinicia sola sin preguntar nada. Confirma lo
  que sostenía la ADR 0016: la cuarentena la pone quien descarga, y aquí descarga Go. El aviso de
  programa no identificado es cosa **solo de la primera instalación**.
- **El icono del documento `.esf` en el Finder** (2.10.1): sale, y sin tener que forzar la caché de
  LaunchServices. De mirarlo puesto salió la corrección de la 2.10.2: la placa estaba centrada en 636
  y la hoja tiene su centro en 512, así que caía 124 px baja. Se había bajado a propósito, creyendo
  que macOS pone ahí el emblema de los documentos; no era cierto.
- **La bóveda con datos de verdad, en el Mac** (2026-09-09): una exportación de Dashlane entra
  entera —credenciales, notas seguras, tarjetas y documentos, que son cuatro ficheros— y **la clave
  de recuperación abre la bóveda**, que era lo único que ninguna prueba podía decir. Costó cuatro
  versiones: el filtro del diálogo de abrir en macOS, el importador que solo entendía una forma de
  fichero, las tarjetas que salían todas duplicadas y lo exportado que no volvía a entrar entero.
- **El código de un solo uso es el mismo que el de Dashlane** (2026-09-10, 2.15.0), con los dos
  programas abiertos uno al lado del otro. Es la comprobación que ninguna prueba de aquí podía hacer,
  y cierra las dos mitades a la vez: que **la semilla se importó bien** —que era lo que de verdad
  estaba en duda, porque los vectores del RFC solo dicen que el algoritmo está bien— y que el
  cálculo concuerda con el de un gestor que lleva años en producción.
- **El canal con el navegador, de punta a punta** (2026-09-10, 2.17.6): con Firefox y un sitio de
  verdad, la extensión reconoce el sitio, enseña la cuenta guardada y **copia la contraseña al
  portapapeles**. Comprobado además lo que hace que eso sea aceptable: **el portapapeles se borra
  solo** pasado el plazo de Ajustes, igual que copiando desde la ventana. Y el **código de un solo
  uso** también, contra un sitio con segundo factor de verdad. **Y en Chrome igual** (2.17.7), con el
  identificador fijado por la clave pública del manifiesto: las dos familias de navegador funcionan.
  Era lo único que no se podía ejercitar aquí —no hay navegador con el que probar
  `connectNative`— y por eso costó **seis versiones**: el puente, el socket, el emparejamiento de
  dominios y los manifiestos estaban bien desde el principio, y lo que faltaba era **una palabra en
  una lista**, el permiso `storage` del manifiesto de la extensión. Sin él esa API no da error: es
  `undefined`, y el fallo se veía como si el puente no contestara.
- **La banda de versión nueva sale sola** (2026-09-09), con la ventana abierta y sin tocar nada. Es
  la prueba buena de la 2.10.4: antes la comprobación ocurría **solo al arrancar** y esa banda no
  había aparecido nunca, aunque la portada llevara desde la 2.1.0 prometiendo «una vez al día».
- Y de preguntar si ese icono valía para los otros dos sistemas salió la 2.10.3: en **Windows** sí,
  del mismo PNG y sin tocar nada, pero en **Linux** no llegaba y seguía saliendo el de la aplicación.
  El `.deb` instala ahora `application-x-esfinge.png` en `hicolor/<tamaño>/mimetypes/`, verificado
  aquí con `dpkg -c`. Verlo puesto en un escritorio de verdad sigue pendiente.

## Siguiente acción concreta

**Lo decidió el cliente al cerrar la sesión del 10 de septiembre, y va en este orden:**

### ~~1. Las mejoras visuales de la extensión~~ — hechas el 2026-09-14, usadas en el Mac

Resuelto en la [ADR 0029](adr/0029-el-panel-de-la-extension-es-esfinge.md): **el panel es la misma
Esfinge en otro sitio**. Importa los tokens de la ventana tal cual —ni una escala ni una pareja de
color nueva, cada combinación es una de las que ya mide `contraste_test.go`—, la marca va solo en la
cabecera como el lockup de la barra lateral, y el oro solo en «Rellenar». Una forma de fila para todas
las cuentas, con el correo entero siempre que quepa; copiar pasa a iconos con nombre; los estados
tienen título, instrucción y, aparte, lo que dijo el navegador. La extensión estrena **iconos**, que no
tenía, y el protocolo dice **si una cuenta tiene código** para no enseñar el botón donde no lo hay.

Se miró en capturas de cada estado en los dos temas (`pnpm run capturas` en `navegador/`) y hay seis
pruebas del panel compilado. **Lo que falta es verlo en un navegador de verdad en el Mac**: allí la
letra es San Francisco y los anchos cambian, así que lo primero es si el correo sigue cabiendo; y si el
icono de 16 px se lee en la barra.

### ~~2. Rellenar el código de un solo uso~~ — hecho y comprobado en el Mac el 2026-09-14

Resuelto en la [ADR 0030](adr/0030-rellenar-el-codigo-de-un-solo-uso.md). Un verbo nuevo,
`rellenar-codigo`, con las mismas llaves que `rellenar` y **gastando de su mismo freno**. Se escribe en
el campo que el sitio declara, en **seis u ocho casillas de un carácter**, o en un campo con nombre de
segundo factor si no hay contraseña en la página; **nunca en uno que solo se llame «code»**. Solo con
una cuenta del sitio que tenga código, esperando al siguiente si al actual le quedan menos de tres
segundos. El botón «Rellenar» del panel hace formulario y código a la vez.

**Probado en Firefox en el Mac con la 2.19.0: todo funciona salvo el código en Cloudflare**, que no se
detectaba —seis casillas que declaran `one-time-code` y ninguna con `maxlength="1"`—. Arreglado en la
2.19.1: su formulario copiado de la consola está en las pruebas, y la escritura se ha comprobado contra
**su mismo componente**, `OTPField` de Base UI, en React. **Y con la 2.19.1 funciona en Cloudflare, en
Firefox y en Chrome**, comprobado por el cliente el mismo día.

### ~~3. La segunda pasada visual de la extensión~~ — hecha y comprobada en el Mac el 2026-09-14 (2.20.3)

El cliente la pidió después de usar la 2.19.1, **antes** de guardar desde la página, y la decidió por
preguntas con opciones ([ADR 0031](adr/0031-el-icono-con-estados-y-la-marca-en-el-campo.md) y la
ampliación de la [0029](adr/0029-el-panel-de-la-extension-es-esfinge.md)):

- **El icono de la barra es la silueta de Esfinge sin placa**, con contorno de piedra para verse en
  barras claras y oscuras, y **dice el estado de cada pestaña**: número de cuentas, ✓ si ha rellenado,
  candado si la bóveda está cerrada, «!» si algo falla, y la frase al pasar el ratón. Se pone al día
  al cambiar de pestaña y **cada minuto** (permiso `alarms`).
- **El campo rellenado lleva un filete** de oro y piedra hasta que se escribe en él, y en los rellenos
  automáticos **un aviso de tres segundos**, «Rellenado por Esfinge». Esto **matiza la ADR 0028**: en
  la página ya se dibuja algo, aunque no se pueda pulsar ni dure.
- **El panel**: cuadro con la inicial en cada cuenta —la misma función que la ventana—, icono de la web
  sin salir a internet, «● Abierta», «✓ Hecho» en la fila, esfinge tenue en los avisos, cuenta atrás
  del código, firma al pie y atajos de teclado.

Lo que falta es **verlo en el Mac**: si la silueta se lee en la barra, si el candado aparece solo, el
filete y el aviso en Brevo y Cloudflare, y si el correo cabe entero en el panel.

**Y probada en Firefox con la 2.20.0** (2026-09-14): el número y el ✓ del icono se ven bien. El cliente
pidió cuatro correcciones —el filete sin borde negro, el marco de la fila solo con teclado, el candado
del tamaño de una insignia y la cara de la esfinge del aviso en crema—, hechas en la 2.20.1. Falta verlas
en el Mac, y lo que quedaba de antes: si el candado aparece solo al cerrarse la bóveda y si el correo
cabe entero.

Y con la 2.20.1 el cliente pidió **el candado otra vez más grande y el aviso más grande**: en la 2.20.2
el candado es una placa naranja de dos tercios del icono con el candado blanco, y el aviso pasa a 14 px.

Con la 2.20.2 **todo se ve bien en Firefox y en Chrome**. Quedaban dos detalles, hechos en la 2.20.3: la
esfinge tenue de los avisos, entera y con su trazo de serie, y «Rellenar» con la misma letra en Chrome
que en Firefox. **Y con la 2.20.3 el cliente dice «Ahora está perfecto»**: la parte visual de la
extensión queda cerrada.

### ~~4. Guardar y actualizar desde la página~~ — comprobado en el Mac el 2026-09-14 (2.21.2)

Resuelto en la [ADR 0032](adr/0032-guardar-desde-la-pagina.md), decidido con el cliente por preguntas
con opciones. **Al enviar un formulario, una tarjeta arriba a la derecha ofrece guardar la cuenta** —o
actualizar la contraseña, eligiendo la cuenta si hay varias—, con el título del sitio editable, «Ahora no»
y «Nunca en este sitio», que se deshace en Ajustes. Con la bóveda cerrada, la tarjeta dice que la abras.

Dos cosas que cambian y hay que decir: **el navegador escribe en la bóveda** por primera vez —con su
propio freno de seis por minuto y la contraseña anterior al historial— y **la tarjeta es lo primero de
Esfinge que se pulsa en la página de otro**. La contraseña enviada espera **en la memoria del trabajador
de fondo** y no llega a la página siguiente; qué ofrecer lo decide Go; y si el formulario vuelve a salir,
se da por mala y no se ofrece.

Probado aquí por piezas y la tubería de Go entera. **Lo que falta es usarlo en el Mac, en Firefox y en
Chrome**: entrar con una cuenta nueva, entrar con otra contraseña, registrarse, cambiar la contraseña,
un inicio fallido, «Nunca en este sitio» y que la ventana se ponga al día sola.

**Publicada la 2.21.0 el 2026-09-14** (todas las compilaciones en verde). **La siguiente acción concreta
es recoger lo que diga el cliente**, que la prueba la tarde del 14 en su Mac, en Firefox y en Chrome,
con la lista de ocho pasos: cuenta nueva, otra contraseña con la anterior en el historial, registro,
cambio de contraseña, **inicio fallido sin tarjeta**, «Nunca en este sitio» y quitarlo en Ajustes, la
ventana al día sola, y la bóveda cerrada con «Ya la he abierto». Hay que **reinstalar la extensión** con
los zip de la 2.21.0, o la tarjeta no sale.

**Con la 2.21.0 probó hasta cambiar la contraseña** y salió un fallo en Google, que pide usuario y
contraseña en páginas separadas: rellenaba y ofrecía actualizar la cuenta de otro usuario. **Corregido
en la 2.21.1** recordando el usuario de la página anterior, y con varias cuentas se rellena la que
coincida con él, a petición del cliente. **Publicada la 2.21.1 el mismo día**, con todas las
compilaciones en verde, y **Google funciona perfecto** con ella. Después, **cambiar la contraseña en Brevo
no ofrecía nada** —actual y nueva sin `autocomplete`, solo distinguidas por el nombre—: corregido en la
**2.21.2, publicada el mismo día**. **Y Brevo también funciona**, comprobado por el cliente. **Y con la 2.21.2 los pasos 5 a 8 también funcionan**, dicho por el cliente: el inicio fallido no ofrece nada, «Nunca en este sitio» se deshace en Ajustes, la ventana se pone al día sola y con la bóveda cerrada «Ya la he abierto» deja guardar. Y **la extensión no escribe nada en la consola** por
defecto, decidido por el cliente: los diagnósticos se le piden con un fragmento para pegar (ADR 0032, «Corregido tras probarla en
Google»). **Quedan por probar los pasos 5 a 8.**

Se le explicó cómo decide «la contraseña era mala» y se le pidió que apunte **los sitios donde falle en
cualquiera de los dos sentidos** —no sale tras entrar bien, o sale tras un error—: esa heurística se
afina con esos casos (`docs/deuda.md`). Si algo no hace nada, lo primero es la consola de la extensión.

**La siguiente acción concreta son las tiendas (entrega 5)**, que hay que plantear con el cliente antes de escribir nada.

### 5. Las tiendas (entrega 5) — en curso desde el 2026-09-14

**Decidida y planificada el 2026-09-14** (plan aprobado por el cliente), por preguntas con opciones y tras
investigar las dos tiendas en su documentación oficial: **públicas en Chrome y en Firefox**, subida
automática al publicar, cuentas de Webcafeína con info@webcafeina.com, **aviso de consentimiento en el
panel la primera vez**, datos de comerciante públicos en la ficha de Chrome, **web del proyecto con GitHub
Pages** para la privacidad y el soporte, y **Windows arreglado antes de publicar**.

Cuatro bloques, en orden:

1. **~~Windows~~ — hecho el 2026-09-14, sin publicar** (ADR 0034): manifiestos apuntados desde el registro
   y el puente en el instalador. Probado con un registro de mentira aquí; el de verdad y el instalador se
   comprueban en la máquina Windows de GitHub al publicar. **Ningún navegador lo ha lanzado en Windows.**
2. **~~La extensión, lista para las tiendas~~ — hecho el 2026-09-14, sin publicar** (ADR 0033): el aviso
   de datos en el panel la primera vez, que hacen cumplir también el trabajador de fondo y el guion de la
   página; sin `activeTab`; Firefox 140 con `data_collection_permissions`; la versión pasada de verdad;
   **sin `innerHTML`**; y el código fuente para Mozilla, **reproducible byte a byte** en una carpeta limpia.
   Queda para el bloque 4 quitar `key` del paquete de la tienda de Chrome.
3. **~~La web del proyecto~~ — hecha el 2026-09-14, sin publicar** (ADR 0033): `web/` con portada,
   política de privacidad y soporte, con los tokens de la ventana y la estructura de `ollama`, armada por
   `herramientas/armar-web.sh` y publicada por `.github/workflows/web.yml`. **Falta activar GitHub Pages**
   en el repositorio, con «GitHub Actions» como origen, antes de subir el flujo.
4. **~~Las fichas y la subida automática~~ — hecho el 2026-09-14** (ADR 0033): `docs/tiendas/` con los
   textos, las respuestas de privacidad y las imágenes miradas; el zip de Chrome sin `key` y el de código
   fuente en cada publicación; y el trabajo `tiendas`, que comprueba la reproducibilidad y sube a Firefox
   y a Chrome, **o avisa y se salta sin secretos**. **Sin probar contra las tiendas.**

**La 2.22.0, instalada a mano en el Mac del cliente, «todo parece correcto»** (2026-09-14): el aviso de datos
y lo de antes siguen funcionando.

**2026-09-15: la extensión, enviada a Firefox.** El cliente dio de alta la cuenta de Mozilla y guardó sus claves
en GitHub, y la **2.22.1** —sin cambios en la aplicación ni en la extensión— corrió el trabajo `tiendas` por
primera vez: el código fuente dio el mismo paquete byte a byte y **Mozilla validó la extensión, recibió el
código fuente y la dejó esperando revisión** (versión 6486838 en su panel). Chrome se saltó, como estaba
previsto, y la publicación trae ya `esfinge-extension-2.22.1-chrome-tienda.zip` para la primera subida a mano.

**Y Chrome, en marcha**: subido el zip a la consola de la tienda, que asignó el identificador
`jfkkegampjamnnlopobepjoanebemegp`, ya añadido a Esfinge sin publicar. **Ficha y prácticas de privacidad
rellenadas y enviada a revisión el mismo día**, con el aviso de Google de que irá a revisión a fondo por los
permisos de host amplios —esperado: sin ellos no rellena sola ni ofrece guardar—.

**Decidido con el cliente: esperar a que terminen las dos revisiones y publicar la 2.22.2 entonces.**
Publicarla ya mandaría a Firefox una segunda versión idéntica a revisar, porque el trabajo `tiendas` sube
la extensión en cada publicación. **Se asume** que, si Chrome la aprueba antes, quien la instale desde la
tienda verá «No se encuentra Esfinge» hasta la 2.22.2: hoy tiene pocos usuarios o ninguno.

**2026-09-18: las dos revisiones aprobadas y las dos fichas públicas**, con la 2.22.1:
Firefox en https://addons.mozilla.org/es-ES/firefox/addon/esfinge/ y Chrome en
https://chromewebstore.google.com/detail/esfinge/jfkkegampjamnnlopobepjoanebemegp. La web y el README las
enlazan. Decidido con el cliente ese día: **seguir subiendo la extensión en cada publicación**, **quitar sus
zip de la publicación de GitHub** y montar la cuenta de servicio de Chrome. Después, la 2.22.2.

**Y la 2.22.2, publicada el mismo día**: Esfinge deja entrar a la extensión de la Chrome Web Store, la
publicación de GitHub ya no lleva los zip para cargarla a mano, y **el trabajo `tiendas` subió la extensión a
las dos tiendas solo**: a Firefox con `web-ext` y **a Chrome por la API v2 con la cuenta de servicio, a la
primera** —subida aceptada y enviada a revisión—. **La entrega 5 queda cerrada**: lo que falta de ella es
esperar esas revisiones, que ya no piden nada a nadie.

~~**La siguiente acción concreta era esperar las dos revisiones**~~ —Mozilla, normalmente menos de un día;
Google, días o semanas, a fondo— y, cuando terminen, publicar la 2.22.2. Pendiente también, sin prisa, la
cuenta de servicio de Chrome (`pasos.md`, 2.4). Y **queda por decidir con el cliente** si la extensión sube
a las tiendas solo cuando cambia su código, para que una versión que solo toca la aplicación no mande
nada a revisar.

**Lo que queda, con el cliente**: los pasos de `docs/tiendas/pasos.md` —cuentas de Mozilla
y de Google, la primera subida a Chrome a mano, los secretos en GitHub— y **pasarme el identificador de
Chrome**, que hay que añadir a Esfinge.

Lo que se preguntó entonces, ya decidido:

- **Pública u oculta** en cada tienda: la de Chrome admite «no listada» y la de Firefox (AMO) permite
  firmar sin listar.
- **A nombre de quién** van las cuentas de desarrollador —Webcafeína— y quién las administra. La de
  Chrome cuesta una cuota única.
- **El identificador de la extensión en Chrome cambia al subirla**: hay que añadirlo al manifiesto de
  native messaging al lado del actual (`docs/deuda.md`, el canal del navegador), o fijar la clave como
  ahora.
- **Qué contar en las fichas**: los permisos —`alarms`, anfitriones, `favicon`, native messaging— tienen
  que justificarse, y hace falta una política de privacidad que diga lo que ya dice `docs/seguridad.md`.
- **Cómo se actualiza**: hoy la extensión viaja en cada publicación de GitHub en dos zip; con las tiendas,
  si se sigue publicando ahí y quién sube cada versión.
- Y lo que queda de Windows para que la extensión funcione allí: **el manifiesto en el registro** y el
  instalador sin `esfinge-puente` (`docs/deuda.md`).

### 6. Las cuentas (fase 3) — decidida y planificada el 2026-09-18

**La bóveda en todos los equipos, compartir copias con otras cuentas y la extensión como cliente
propio**, con un servidor nuestro en Cloudflare UE que no puede leer nada. Lo decidido con el cliente
está en la [ADR 0035](adr/0035-las-cuentas.md) y el plan entero —criptografía, fusión, servidor,
aplicación, extensión y entregas— en [`docs/cuentas.md`](cuentas.md).

Las entregas, en orden: **A0** el servidor solo; **A1** (2.23.0) el modelo y la fusión, sin interfaz;
**A2** la bienvenida, la cuenta y la sincronización, por invitación; **A3** contraseña, recuperación,
equipos y borrado; **E** la extensión autónoma; **A4** abrir el registro; **B** compartir; **C** Touch ID
o PIN.

**~~La A0~~ — hecha, desplegada y comprobada el 2026-09-18** ([ADR 0036](adr/0036-el-servidor-de-cuentas.md)).
`servidor/` con 39 pruebas dentro de `workerd`, en `make comprobar` y en la puerta de `publicar.yml`;
`make servidor` para levantarlo en local; `.github/workflows/servidor.yml` para desplegarlo a mano. Un
cambio sobre el plan: **la bóveda va en el Durable Object de su cuenta y no en R2**.

Desplegado guiando al cliente: las dos bases D1 **con jurisdicción UE** (leída en la API; producción
contesta desde Milán), el token en GitHub, los secretos puestos por él en el panel —nunca por el chat— y
el entorno `produccion` de GitHub, **solo desde `main` y sin aprobación**, que el cliente no quiere tener
que dar cada vez. Producción vive en **https://esfinge-cuentas.webcafeina.com**, **por invitación** con
`@webcafeina.com` en la lista; el de pruebas, en `https://esfinge-cuentas-pruebas.webcafe-na.workers.dev`.
**El código por correo llega a la bandeja de entrada, con SPF, DKIM y DMARC en `PASS`.**

**~~La A1~~ — hecha el 2026-09-18, sin publicar** ([ADR 0037](adr/0037-claves-de-la-cuenta.md) y
[0038](adr/0038-sincronizar-la-boveda.md), formato en [`formato-boveda.md`](formato-boveda.md)): la bóveda
lleva revisiones, lápidas de seis meses y la versión del servidor sellada; se abre sin escribir, se sube sin
las ranuras de este equipo y **se funde a tres bandas**; `internal/cuenta` deriva la clave de acceso y habla
con el servidor —leyendo el `ETag` débil—, e `internal/sincro` hace las pasadas y vigila. **Nada se ve en la
ventana todavía.** Probado con tres equipos al azar (16 semillas), con una bóveda de la 2.22.2 de verdad y
**contra el servidor de verdad levantado en local**, en `make comprobar` y en la puerta de publicación.

**~~La A2~~ — hecha el 2026-09-18, sin publicar** ([ADR 0039](adr/0039-la-bienvenida-y-la-cuenta-en-la-ventana.md)):
la bienvenida a ventana entera al estrenar Esfinge sin nada, el asistente para crear la cuenta y para
entrar —juntando o apartando la bóveda que ya hubiera, **que nunca se borra**—, la línea de la
sincronización en la bóveda y el grupo «Cuenta y sincronización» en Ajustes, **con «Dejar la cuenta en
este equipo» adelantado de la A3** porque la bienvenida promete poder cambiar de idea. Por debajo,
`internal/app/cuenta.go`: la sesión sellada con la bóveda en `cuenta.json`, la sincronización enganchada a
abrir, cerrar, bloquear y borrar, **subir lo pendiente al cerrar** —lo cazó la prueba de dos equipos— y
nada que cuente como actividad. Probado en Go contra el servidor de verdad y **en la ventana con dos
equipos a la vez** (`e2e/cuentas.spec.ts`), con las capturas miradas en los dos temas. La política de
privacidad, la portada, el README y `docs/seguridad.md` ya cuentan la cuenta.

**Chrome aprobó la 2.22.2 el 2026-09-18**, y el cliente dijo «adelante con todo»: **la 2.23.0 se publicó
el mismo día**, con la A1 y la A2, todo en verde y la extensión subida sola a las dos tiendas. Antes, un agujero que salió al contestarle si era estable: **con cuenta,
cambiar la contraseña maestra en Ajustes la cambiaba solo en la bóveda**, y un equipo nuevo no podría
entrar. Queda bloqueado con un mensaje hasta la A3, y **no se invita a nadie más hasta entonces**.

**La siguiente acción concreta es que el cliente la pruebe en sus dos Macs, el lunes 21 de septiembre en
la oficina** (el viernes 18 no tenía dos a mano): crear la cuenta desde Ajustes con la bóveda que ya tiene,
entrar desde el otro con el código, y trabajar en los dos —una entrada en uno que aparece en el otro, la
misma entrada editada a la vez, guardar desde el navegador y cerrar justo después de guardar—. Se le dio el
guion paso a paso. **Al volver, se empieza por preguntarle cómo ha ido.**

**2026-09-21, probándola en la oficina**, el cliente encontró dos cosas al crear la cuenta con su bóveda
de siempre, arregladas y publicadas al momento en la **2.23.1** —prefiere ir viéndolo en real—: pedía
abrir la bóveda antes aunque la contraseña ya estaba escrita, y no había salida si su contraseña no
llegaba a «Buena». Sigue la prueba.

**Con la 2.23.1, «todo funciona, las modificaciones viajan»**, con una pega: los cambios del otro Mac solo
se veían al cerrar y volver a abrir la bóveda. Era el plazo —cada cinco minutos— y que no se miraba al
volver a la ventana; la lista sí se refrescaba sola al llegar algo. **2.23.2**: se mira al volver a la
ventana y cada minuto.

**Con la 2.23.2, comprobado por el cliente en sus dos Macs: «funciona perfecto»**. Borró una entrada en
uno y **desapareció casi al instante en el otro, sin cerrar la bóveda**. La A2 queda comprobada de verdad.

**~~La A3~~ — hecha el 2026-09-21, en la 2.24.0** ([ADR 0037](adr/0037-claves-de-la-cuenta.md)):
cambiar la contraseña con cuenta —en el servidor y aquí a la vez—, el equipo que se quedó con la de antes
se pone al día al entrar con la nueva **sin perder lo que tenía sin subir**, recuperar la cuenta con la
clave de recuperación sin ningún equipo a mano, la lista de equipos con «Olvidar», y exportar y borrar la
cuenta desde Ajustes. Probado contra el servidor de verdad y en la ventana, con capturas miradas.

**2.24.1**: con la contraseña cambiada en un Mac, **el otro se abre escribiendo la nueva** en «Abrir la
bóveda», sin código ni pasos aparte. Lo preguntó el cliente al ver la 2.24.0; cambiar la contraseña sigue
cerrando las sesiones de los demás equipos, que es lo que eligió. **Comprobado por el cliente en sus dos
Macs**: cambiada en uno, el otro entró en la cuenta con la nueva.

**2.24.2**, de lo que vio el cliente probándola:
- En su segundo Mac, la nueva daba «Esa llave no abre esta bóveda» —el testigo de confianza venía sellado
  de la 2.24.0—. Ahora, sin testigo, la nueva se reconoce y «Abrir la bóveda» pide el código del correo en
  la misma pantalla. Pasaría también al caducar el testigo, a los 90 días.
- **Cada cuenta estaba dos veces en los dos Macs**: salió de «Juntar» al entrar en la cuenta con el
  segundo, que tenía su propia importación de Dashlane. Juntar ya no repite lo igual, y la bóveda avisa de
  las repetidas y **las quita de un clic, a la papelera**. El cliente tiene que pulsarlo en uno de los dos.
- **2.24.3**: el aviso de las repetidas no salía en los Macs del cliente —«igual en todo» era demasiado
  estricto, y sus parejas diferían en lo que no se ve—. Ahora cuenta como la misma cuenta mismo título,
  usuario y contraseña, y junta lo demás en la que se queda.
- **Comprobado por el cliente con la 2.24.3**: 66 repetidas quitadas en un Mac, el otro al día solo, sin
  parejas sueltas; exportar, bien.
- **2.24.4**: la fila «Bóveda» de la barra lateral lleva un candado pequeño, cerrado o con el arco
  levantado, que lo pidió el cliente. Lo avisa Go en cada apertura y cierre (`boveda-estado`), así que
  vale también cuando se cierra sola o se abre desde la cuenta.
- «Exportar» no salía en Ajustes con la bóveda cerrada, y se llamaba «Guardar lo que hay de mi cuenta».
  Ahora está siempre con cuenta, como «Exportar los datos de la cuenta…», y dice que hay que abrir la
  bóveda para usarlo.

**Lo que dijo el cliente de la 2.24.4 (2026-09-22)**: el candado, perfecto; recuperar la cuenta, perfecto;
olvidar un equipo pedía volver a entrar pero **dejaba la bóveda abierta**, y pidió que se cerrara →
**2.24.5**: al perder la sesión, la bóveda se cierra y dice por qué. Borrar la cuenta no lo va a probar.

**La E2, comprobada por el cliente en Chrome (2.25.1, cargada a mano): «funciona todo perfecto»**. Pidió
un botón para sincronizar a mano en la aplicación y en la extensión → **2.25.2**, y que fueran flechas que
giran → **2.25.3**, comprobada: «funciona perfecto». **La siguiente acción concreta es esperar a que las
dos tiendas aprueben la extensión** y probarla entonces en Firefox —lo único que queda de la E3—, con la
versión de la tienda en Chrome en vez de la cargada a mano.

**Revisión de seguridad (2026-09-23)** — [`docs/revision-2026-09.md`](revision-2026-09.md). Cuatro pasadas
del modelo Fable —servidor, extensión, criptografía y fusión—, con cada hallazgo verificado a mano, sobre
el código entero. Salieron **tres
graves**: un campo escondido por su contenedor se rellenaba solo (arreglado), la extensión puede pisar su
bóveda si la fusión falla (propuesto), y «muchos borrados» salta al usar la papelera y no tiene salida
(propuesto). Arreglados también: la enumeración de correos por el freno, el testigo de confianza que
sobrevivía al cambio de contraseña —ahora el otro equipo pide el código una vez, elegido por el cliente—,
quién puede pedir lo de la cuenta en la extensión, y la tarjeta que se podía pulsar nada más aparecer.
**Los tres pendientes quedaron hechos el mismo día (2.25.6)**, y **lo que el informe dejaba abierto quedó
hecho el 2026-09-23**: el borrado suave que ganaba a una edición, los cinco intentos del código de alta
—ahora una sentencia atómica y con freno por IP—, el sello que no cubría el `creado` de cada sobre —un
campo nuevo que las bóvedas de antes no traen y se abren igual—, `Fundir` que cambiaba la memoria sin saber
si el guardado salía bien, y el tope de Argon2id, que baja de 1 GiB a 256 MiB en los cuatro sitios que lo
declaran. Con ello, **`cambiada` se toca al borrar y al restaurar**, sin lo cual restaurar perdía contra la
purga de otro equipo al fundir sin base. Lo que **no** se arregla y queda apuntado: que el servidor pueda
congelar o bifurcar la cadena de versiones, que los plazos de la papelera dependan del reloj de cada
equipo, el Worker de pruebas público con su buzón abierto —eso lo tiene que cerrar el cliente en su panel
de Cloudflare— y si algún día se recifra al rotar la clave de recuperación.

**El servidor está desplegado (2026-09-23)**: `pruebas` y `produccion`, los dos en verde. Producción
contesta `{"registro":"lista","protocolo":1}`, la pre-entrada devuelve sal y coste, y la ruta del buzón de
pruebas da 404 allí, como debe. Con ello, los cambios de cuenta de la revisión —los cupos por propósito, el
testigo de confianza que se va al cambiar la contraseña, el código de alta atómico y con freno, y el tope de
Argon2id— ya están en el servidor que usan sus dos Macs.

**La 2.25.7 se publicó el 2026-09-23** con todo lo anterior, decidido por el cliente, y **con los siete
trabajos en verde, tiendas incluidas**.

**Y las dos tiendas la sirven ya** (comprobado el 2026-09-23 por la tarde): AMO da `2.25.7` en estado
`public`, revisada a las 11:31 UTC —dos minutos después de la publicación—, y el manifiesto de
actualización de Chrome entrega el `.crx` de la `2.25.7`. Se comprueba sin abrir el navegador:

```sh
curl -s https://addons.mozilla.org/api/v5/addons/addon/esfinge/   # .current_version.version
curl -s "https://clients2.google.com/service/update2/crx?response=updatecheck&prodversion=131\
&acceptformat=crx3&x=id%3Djfkkegampjamnnlopobepjoanebemegp%26uc"   # atributo version=
```

**La B1, hecha (2026-09-23)** — [ADR 0043](adr/0043-la-identidad-para-compartir.md). La identidad para
compartir: una semilla de 32 bytes en el cuerpo cifrado, de la que salen X25519 para recibir y Ed25519 para
firmar, con una huella que se puede leer por teléfono. En Go y en TypeScript, con pruebas cruzadas. **Sin
servidor y sin interfaz todavía**: lo siguiente es la B2, mandar y recibir. Y una corrección: la tabla de
entregas decía que la A2 había creado la identidad, y no era verdad.

**La B2, hecha (2026-09-23)** — compartir de punta a punta, en las dos caras. El sobre HPKE firmado con
Ed25519 en Go y en TypeScript, con pruebas cruzadas; el servidor con las llaves, el envío y el buzón, sin
delatar quién tiene cuenta; **la ventana**, con «Compartir» en una entrada, la huella con su aviso antes de
mandar y el buzón que se acepta; y **el panel de la extensión**, con lo mismo: el buzón sale solo cuando
hay algo, la copia no entra en la bóveda hasta pulsar «Guardar», y desde la fila de una cuenta se manda una
copia en dos pulsaciones —primero la huella de quien la recibe, después el envío—. Lo ejercita todo
`navegador/pruebas-reales` con **la extensión cargada de verdad** y dos cuentas contra el servidor local.

De escribir esa prueba salió lo que faltaba y no se veía: **las llaves se publicaban solo al abrir
«Compartir»**, así que quien nunca hubiera mandado nada **no podía recibir** —el servidor le daba a quien le
mandaba una llave inventada y el sobre llegaba ilegible, sin que ninguno de los dos pudiera saber por qué—.
Ahora las publica la ventana al arrancar la sincronización y la extensión en cada pasada ([ADR
0043](adr/0043-la-identidad-para-compartir.md)).

**La B3, hecha (2026-09-24)** — las invitaciones, que cierran el agujero de que un envío a quien no tiene
cuenta se perdiera en silencio. Lo eligió el cliente con dos decisiones que mandan sobre todo lo demás:
**la contraseña no pasa por el correo** y **el correo lleva quién invita, con un botón**.

Cómo queda: al mandar una copia, el servidor mira si esa dirección tiene cuenta. Si la tiene, el sobre va a
su buzón; si no, **el sobre no sale** —iría cifrado hacia unas llaves inventadas— y le manda una invitación.
Quien la mandó se queda **una nota dentro de su bóveda**, cifrada y sincronizada a sus equipos, y en cuanto
esa dirección publica sus llaves —o sea, cuando crea su cuenta— la copia sale sola en la siguiente pasada de
sincronización. A los treinta días se deja de intentar.

Lo que sostiene todo eso: **el servidor contesta exactamente lo mismo en los dos casos**, así que compartir
no se convierte en una forma de averiguar quién tiene cuenta. De ahí que el camino de la invitación se trague
sus errores —el tope de cinco por cuenta y día, un fallo de Resend, su cupo— y que el correo salga en
`waitUntil`, porque esperar a Resend también se mide desde fuera. Y de ahí que lo que dice la pantalla valga
para los dos casos: «Si ya tiene cuenta, le espera en su buzón; si no, le hemos mandado una invitación».

**La B4, hecha (2026-09-24)** — lo que hay que decir, que es lo que faltaba para poder publicar compartir:

- **La política de privacidad** cuenta que el servidor ve **a quién le mandas** una copia, qué guarda de
  compartir —tus claves públicas y los sobres del buzón, que no puede abrir— y, sobre todo, **la
  invitación**: un correo a alguien que no es cliente nuestro, con la dirección de quien invita dentro, que
  no lleva nada del secreto, se manda una vez y cuya dirección se borra a los treinta días.
- **Las condiciones** ganan «Compartir una copia» —es una copia y deja de ser tuya, no se dice si ha
  llegado, y si no tiene cuenta hay que abrir Esfinge antes de treinta días—, sus topes, y una línea en lo
  que se pide: **las invitaciones no se usan para escribir a quien no lo espera**.
- **`VERSION_DEL_AVISO` sube a 3**, así que el panel vuelve a preguntar: por él sale ahora un dato nuevo, la
  dirección de quien recibe la copia.
- Y con ello, **las dos fichas, la portada y el README**.

De hacerlo salió una trampa que llevaba tiempo puesta: la copia en texto de la política —la que se pega en
la ficha de Firefox— **se mantenía a mano**, que es lo mismo escrito en dos sitios. Ahora se genera desde la
web y `make comprobar` falla si no está al día. Y al escribir eso apareció lo mismo en un tercer sitio:
`herramientas/capturas.mjs` daba por aceptada la **versión 1** del aviso, así que desde que subió a 2 todas
las capturas del panel salían del aviso de datos y nadie lo había visto.

**Con esto, compartir se puede publicar.** Lo que queda de la B es nada.

**Y se publica: la 2.26.0** (2026-09-24), decidida por el cliente. Lleva la B entera —compartir copias en la
ventana y en la extensión, el buzón que se acepta, las invitaciones a quien no tiene cuenta— y **los diez
correos maquetados**. Dos cosas que hay que saber de esta versión:

- **`VERSION_DEL_AVISO` sube a 3**, así que el panel de la extensión vuelve a preguntar «Esfinge y tus
  datos» a todo el mundo una vez. Es a propósito: por el canal sale un dato nuevo, la dirección de quien
  recibe la copia.
- **Las dos tiendas la revisan**, como cada versión de la extensión.

**La C, estudiada (2026-09-24) y sin empezar** — [`desbloqueo-del-sistema.md`](desbloqueo-del-sistema.md).
El plan avisaba de que había que mirarla antes por si exigía firmar, y lo que ha salido **cambia de qué
va**: sin firmar, en los dos sistemas «desbloquear con el sistema» es **un cerrojo y no una llave**.

- En **macOS**, el camino fuerte —Secure Enclave o control de acceso biométrico en el llavero— vive en el
  llavero de protección de datos, que **exige la entitlement `keychain-access-groups`**, y ésa solo la
  lleva una compilación firmada con un perfil de aprovisionamiento. Es justo lo que descartó la ADR 0014.
  Lo que sí funciona sin firmar es `LAContext`, que devuelve **un sí o un no**: la clave la guarda otra
  cosa, y quien lea eso abre la bóveda sin poner el dedo.
- En **Windows** se puede sin empaquetar, pero Microsoft lo dice claro: la credencial de Hello **está
  atada a la cuenta de usuario, no a la aplicación**, así que otro programa tuyo que sepa su nombre la
  usa. Su propia recomendación es contraseña **y** Hello, no Hello en lugar de la contraseña.
- Y **un PIN de cuatro cifras no protege un fichero**: sin hardware que limite los intentos, se prueban
  todos. Solo vale como desbloqueo rápido dentro de una sesión ya abierta, y hay que llamarlo así.

**Y la C1, hecha el mismo día** tras decidirlo contigo: **no se firma en macOS**, **se hace en los tres
sistemas** y **no hay PIN** —«siempre será la contraseña maestra»—. Lo que hay ya: la ranura
`llavero-del-sistema` en la bóveda, `internal/llavero` con su llavero de mentira para poder moverlo aquí, los
cuatro métodos de la aplicación, el interruptor de Ajustes —donde se dice que esto **es un cerrojo**— y el
botón de la pantalla de desbloquear. Con pruebas de Go y e2e de las dos pantallas en los dos temas.

**Y la C2, escrita el 2026-09-24**: `internal/llavero/llavero_darwin.go`, cgo con `LAContext` para pedir
la huella y el **llavero de inicio de sesión** para guardar el secreto. Lo que se decidió al escribirla, y
está razonado en el documento de la fase: el secreto **no** va a un fichero al lado de la bóveda, aunque
eso sería predecible y sobreviviría a las actualizaciones, porque entonces **quien copie tu carpeta abre
la bóveda sin poner el dedo** — eso no es un cerrojo peor, es quitar la puerta. En el llavero está cifrado
con la contraseña de macOS, y lo que se paga a cambio es que macOS puede preguntar tras cada
actualización, porque el binario cambia y Esfinge no está firmada.

**Y al escribirla salió que Windows llevaba roto desde la C1.** Al partir `internal/llavero` por sistemas,
el fichero de Linux se marcó `!darwin && !windows` contando con que los otros dos llegarían enseguida, y
**los dos objetivos de Windows se quedaron sin `delSistema`**: se habría caído en medio de una
publicación, porque `go vet` mira solo esta máquina y la línea de comandos se cruza en `make publicar`.
Con ello salió la segunda mitad, que no es lo mismo: **un fichero de cgo no entra cuando `CGO_ENABLED=0`**,
que es como se cruza esa línea de comandos, así que un `_darwin.go` de cgo necesita su pareja
`darwin && !cgo`. Ahora **`make comprobar` compila los seis objetivos**, que tarda segundos y para algo.

**Lo siguiente de la C es la C3**, Windows Hello, que se escribe a ciegas: nadie ha ejecutado nunca Esfinge
en un Windows. Y de la C2 queda lo que solo dice un Mac de verdad: que arranque, qué pregunta al
actualizar, y cómo se lee el diálogo.

El documento deja **cuatro cosas que decidir antes de escribir nada**, y la primera ya está contestada:
**de momento no se firma en macOS** (cliente, 2026-09-24). Con eso, si la C se hace, es el camino del
cerrojo, y **hay que escribirlo donde se active y en `seguridad.md`**: protege de quien se sienta delante
de tu ordenador desbloqueado, no de un programa que corra como tú.

**Y las dos cosas que solo podía comprobar el cliente, hechas el mismo 2026-09-24:**

- **La invitación, en un buzón de verdad.** Se creó una cuenta de usar y tirar en producción, se le mandó
  una copia a una dirección sin cuenta y el cliente miró el correo en Gmail. **Salió un fallo que aquí no
  decía nada**: el botón estaba escrito como un `<a>` con `background:` abreviado —lo que vale en cualquier
  navegador— y **Gmail no lo pintaba**. Ahora es una celda con `bgcolor`, que además arregla Outlook de
  escritorio. Comprobado después: **botón, icono y sin spam**, y bien en el móvil. Y de paso pidió el icono
  de Esfinge en la cabecera, que se puso **con el coste delante** —pedir esa imagen cuenta a quien la sirve
  que el correo se ha abierto— y queda dicho en la política.
- **El aviso del cambio de condiciones: no hace falta.** En producción hay **una sola cuenta**, la de la
  casa. El punto 13 promete treinta días de aviso por correo antes de cambiarlas, y no hay a quién avisar.
  Si algún día hay cuentas de fuera, ese aviso deja de ser una formalidad.

Lo que queda sin mirar de esto: **el modo oscuro de los clientes de correo**, que algunos invierten los
colores por su cuenta y ahí la piedra sobre el oro podría acabar en blanco sobre oro, 1,68:1. Y la forma de
comprobarlo de ahora en adelante la dijo el cliente: **los correos de verdad que se vayan mandando**.

**Y con ello, los diez correos dejan de ser texto pelado** (2026-09-24, pedido por el cliente): una maqueta
compartida con la banda de marca, el código grande y seleccionable, el recuadro de aviso y botón solo donde
hay algo que abrir. **El texto pelado sigue yendo** y dice lo mismo. Convertirlos a HTML abrió un agujero
que en texto no existía —el nombre del equipo es texto libre del cliente, y ahí `<img src=x onerror=…>` es
una etiqueta—, así que todo lo interpolado va escapado y hay una prueba que lo intenta de verdad.

**Lo que viene después de todo esto (2026-09-23)**: el cliente pidió **passkeys**, «como Dashlane, que
sale un banner y es darle a Aceptar». Está estudiado y escrito en [`docs/passkeys.md`](passkeys.md), con lo
que ya se ha comprobado de los navegadores para no volver a empezar: **en Chrome no hay API de extensión
para esto** —la que lo parece, `chrome.webAuthenticationProxy`, es de escritorio remoto y suspende todo el
WebAuthn del navegador—, así que el camino es el de los demás gestores: **reemplazar
`navigator.credentials` en el mundo principal de la página**, que Chrome permite y Firefox también desde
la 128. **No es una tarea, es una fase**, y el documento dice por qué, cómo partirla en cuatro y las cinco
cosas que hay que decidir antes de tocar código.

**Y con ella, las tres tareas que quedaban, en el orden que puso el cliente:**

1. ~~**Cerrar el buzón del Worker de pruebas**~~ —entregaba los códigos de cualquier cuenta de ese
   servidor a quien preguntara— **hecho el 2026-09-23 por la tarde**. Una aplicación de Access **sobre la
   ruta** `_pruebas/buzon`, no sobre el Worker, con «Emails ending in `@webcafeina.com`»: el buzón redirige
   a la pantalla de identificación y la API sigue intacta, que era la condición. **Y abre**: el cliente
   entró con el código de su correo y vio el buzón vacío. Detalle y comprobaciones en
   [`deuda.md`](deuda.md).
2. **Probar la extensión en Firefox**, lo último de la E3 y **la última tarea del plan de cuentas**, dicho
   así por él tres veces. Lo de fuera del plan —las passkeys— va después.
3. ~~**Abrir el registro**~~ — **hecho el 2026-09-23**: producción contesta `{"registro":"abierto"}`, el
   tope del día baja a treinta altas para caber en los cien correos de Resend, y las frases de «por
   invitación» salieron de los cinco sitios donde estaban. Lo de antes decía: es la entrega **A4** del plan
   ([`docs/cuentas.md`](cuentas.md)), «solo configuración» —`REGISTRO=abierto`— pero con tres puertas
   delante:
   - **La revisión de la política de privacidad y unas condiciones de uso que todavía no existen.** El
     cliente decidió el 2026-09-23 que **la hace un modelo especializado**, no un abogado
     ([ADR 0041](adr/0041-los-papeles-de-la-cuenta.md)).
   - **Los encargos de tratamiento con Cloudflare y con Resend**, que son papeles que firma él en cada
     panel y que hoy no constan.
   - **Los topes diarios del servidor, por debajo de lo que da Resend.** El plan gratuito se queda
     ([ADR 0041](adr/0041-los-papeles-de-la-cuenta.md)): cien correos al día, y cada alta y cada equipo
     nuevo gastan uno. Hoy `TOPE_ALTAS_DIA` viene en **200**, el doble, y cuando Resend diga que no, el
     servidor contesta «No se ha podido mandar el correo. Prueba otra vez en un momento», que el día que
     se agote el cupo **no es verdad**: es hasta mañana. Se baja y se arregla la frase **antes** de abrir.
   - Y si se abre a clientes de Colombia, **mirar en la fuente** lo que dice la Ley 1581 de 2012 sobre
     guardar los datos en la UE, que la ADR 0035 dejó sin comprobar.

**2.25.4 publicada (2026-09-23)**: la nota del canal con cuenta, el vigilante que ya no se duerme al
encontrarse el turno cogido, y las pruebas de la ventana dejando informe, traza y captura cuando fallan en
la máquina de GitHub. La puerta la paró dos veces; la segunda no se reproduce aquí y está en la deuda.

**Firefox, probado por encima y aplazado (2026-09-23)**: el cliente lo miró un poco y prefiere seguir con
lo pendiente; **la prueba de la extensión en Firefox queda para cuando se acabe todo lo demás**, y con ella
lo único que falta de la E3. Lo que hay que probar entonces, con **Esfinge cerrada**: entrar con la cuenta
en el panel, rellenar, un código de un solo uso, guardar algo, y que ese cambio aparezca luego en la
aplicación. Y darle a la extensión los permisos de sitios a mano, que en MV3 de Firefox no se conceden al
instalar.

**Las dos tiendas han aprobado la 2.25.3** (comprobado el 2026-09-23: la ficha de AMO la sirve, y el canal
de actualizaciones de Chrome también). **La siguiente acción concreta es que el cliente termine la E3**:
quitar de Chrome la copia cargada a mano y usar la de la tienda, y probar en Firefox —donde hay que darle
los permisos de sitios a mano, que en MV3 no se conceden al instalar—.

~~**Pendiente de la E**~~ — **hecho en la 2.25.4 (2026-09-23)**: el cliente eligió
«dejarlo como está y avisar», así que el interruptor se queda y con cuenta lleva una nota que dice que no
hace falta. No se apaga solo al entrar en una cuenta: en un navegador donde no se haya entrado con la
cuenta, eso dejaría de rellenar sin avisar (ADR 0040). Lo que decía el pendiente: en Ajustes de la aplicación,
«Dejar que la extensión del navegador consulte la bóveda» **con cuenta sobra** —la extensión va siempre por
la cuenta—, pero sigue haciendo falta en local. Propuesta: mantenerlo, con una nota en modo cuenta («la
extensión no lo necesita: entra con tu cuenta en su panel») y apagado por defecto para quien estrene
Esfinge con cuenta.

**La E2, hecha (2026-09-22, 2.25.0)** — [ADR 0040](adr/0040-la-extension-cliente-de-la-cuenta.md): **la
extensión con cuenta funciona sin la aplicación**. En su panel se entra con el correo, la contraseña y el
código; la bóveda vive cifrada en el navegador, se abre con la maestra, se cierra a los quince minutos sin
tocarla o al cerrar el navegador, y se sincroniza sola; rellena, da códigos y guarda contra ella. Probada
**con la extensión cargada de verdad** en Chromium contra el servidor local, en la puerta. El aviso de
datos sube a la versión 2 y la política, la portada y las fichas de las tiendas lo cuentan. **La
siguiente acción concreta es la E3: que el cliente la pruebe en su Mac** —Chrome y Firefox, con la
aplicación cerrada— y que las dos tiendas acepten la versión nueva, que vuelven a revisar.

**La E1, hecha (2026-09-22, sin publicar: no cambia nada de lo instalado)** — [ADR 0040](adr/0040-la-extension-cliente-de-la-cuenta.md):
el núcleo de la bóveda en TypeScript (`navegador/src/nucleo/`: ESF1, bóveda, fusión, códigos y claves de
la cuenta), probado contra los vectores fijos de Go y **cruzado con Go** en `make comprobar` y en la
puerta: 4.000 fusiones al azar sin una diferencia, y tres roturas a propósito cazadas.

**2.24.5 comprobada por el cliente**: «funciona todo perfecto». **La A3 queda comprobada en sus Macs**, salvo
borrar la cuenta, que no va a probar con la suya. **Orden decidido con él (2026-09-22): primero la E —la
extensión como cliente de la cuenta—**; A4, B y C, detrás. La lista que probó:

1. **El candado de la barra lateral**: cerrado/abierto, que se cierre solo al bloquearse por inactividad, y
   el texto al pasar el ratón.
2. **Olvidar un equipo** desde el otro: el olvidado pide volver a entrar, con contraseña y código.
3. **Recuperar la cuenta** con la clave `ESF-…` (cambia su contraseña de verdad); después el otro Mac tiene
   que abrir escribiendo la nueva.
4. **Borrar la cuenta**, solo con una cuenta de prueba y un equipo fuera de la suya; si no, se deja.

Con eso la A3 queda comprobada entera en su Mac, y **toca decidir con él el orden de lo que queda**: la
extensión autónoma (E), abrir el registro (A4), compartir (B) y Touch ID (C). Con la
A3 hecha **ya se podría invitar a alguien más**: se le pregunta antes.

**Para retomar la A2** (sesión cerrada el 2026-09-18 por la tarde, a petición del cliente): el plan está en
`docs/cuentas.md` («La aplicación» y la tabla de entregas); el protocolo, en `servidor/LÉEME.md`; el formato,
en `docs/formato-boveda.md`. Lo primero de la A2 es la carrera de `BuscarEnBoveda` tras cerrar (deuda). El
Worker de producción **no se ha vuelto a desplegar** tras la A1: el único cambio del servidor —los topes por
IP y día configurables— deja producción igual, y entra con el próximo despliegue.

### Lo que yo recomendaría meter en medio, y no es lo que se decidió

**Levantar Chromium con la extensión cargada de verdad.** Lo dejo escrito porque la razón sigue en
pie aunque el orden sea otro: la entrega 2 salió con la detección de campos bien probada y **con lo
que la envuelve sin probar por nadie**, y ahí aparecieron los dos únicos fallos —el oyente del panel
contestando también desde las tramas de otro origen, y `yaRellenados` bloqueando un relleno pedido a
mano—. Los dos los vio el cliente a la primera. Playwright puede hacerlo (`launchPersistentContext`
con `--load-extension`, más un manifiesto de native messaging escrito en ese perfil apuntando a un
host de mentira). Está en `docs/deuda.md` con severidad alta.

### Y lo que solo dice el uso, que no es una tarea sino una escucha

Si el relleno acierta en un **sitio difícil** —un banco—; si **rellenar solo resulta demasiado**, y
entonces hace falta un interruptor en Ajustes en vez de afinar la detección a ciegas; y si el **clic
de más molesta** cuando hay varias cuentas del mismo sitio, que es de lo que depende el desplegable
dentro del campo.

Y sigue abierta la deuda de Windows, que la entrega 2 no toca: **el manifiesto del navegador va al
registro y no se escribe**, y el instalador no copia `esfinge-puente`.

**Y lo que sigue siendo verdad aunque la fase 2 esté empezada:** la puerta del plan era no empezarla
hasta usar la bóveda a diario, y se empezó con un día. Fue una decisión tomada a sabiendas, no un
descuido, y conviene recordarla si la entrega 2 se hace larga: lo que la justifica es que la bóveda
se use, no que la extensión avance.

De paso sigue pendiente juzgar el oro de la 2.11.0 puesto, y ver **cuántos de los 65 sitios acaban
con icono real**: de ese número depende si hay que leer el HTML de los que faltan.

Después, y sin prisa, sigue pendiente abrir la aplicación en **Windows** y en **GNOME** de verdad.

Para lo que venga: la **compilación con inspector** ya existe.
`gh workflow run compilar.yml -f inspector=true` da un paquete con el Web Inspector abierto, en el
sistema de verdad, para probar hipótesis en vivo sin publicar una versión por cada una. Va marcado
por tres sitios —nombre del artefacto, retención y sufijo en la versión— para que no se confunda con
una compilación normal.

## Bloqueantes

Ninguno técnico. Lo pendiente son comprobaciones que solo puede hacer el humano.

## Preguntas abiertas para el humano

Queda una, y es de código publicado que no se puede ejercitar aquí: en esta máquina no hay Windows ni
GNOME con la aplicación puesta, y lo visual no se afirma desde una compilación en verde.

- **¿Se usa la bóveda?** Es la única pregunta que decide las fases 2 a 4, y no la contesta ninguna
  prueba: la contesta el uso. Con ella hay que mirar tres cosas que aquí no se pueden ver: si el
  CSV de Dashlane se importa entero y bien, si el bloqueo a los quince minutos molesta o tranquiliza,
  y si copiar una contraseña con el borrado a los treinta segundos llega a tiempo de pegarla.
- **¿Cómo queda el oro puesto, en un Mac?** Es la pregunta de la 2.11.0, y sobre todo por **la
  pastilla dorada de la fila activa**: es el cambio más visible de todos, cumple de sobra —8,38:1— y
  es la gramática del icono, pero eso lo dice el cálculo y no el ojo. Si canta, el repliegue está
  pensado: fondo dorado tenue y texto de tinta, como hace Fluent. Mirar también si el ámbar de los
  avisos y el oro se estorban en la pantalla de cifrar, que son vecinos.
- **¿Cómo queda la aplicación en Windows y en GNOME?** La de macOS está juzgada en un Mac; las otras
  dos se escribieron a partir de las convenciones de cada sistema y nadie las ha visto corriendo. Hay
  tres cosas que mirar de una vez: **la estructura** —el panel de Fluent con su barra de acento, la
  cabecera de GNOME—, **el icono de los `.esf`** en el explorador de ficheros, y ahora **el lockup**,
  que ahí sube hasta el borde porque no hay semáforos que esquivar.
