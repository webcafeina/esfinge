<div align="center">

<img src="docs/imagenes/icono.png" width="128" alt="">

# Esfinge

**Cifra y descifra contraseñas y ficheros con una clave.**
En tu ordenador, sin cuentas ni servidores; o en todos tus equipos, con una cuenta que se cifra antes de salir y que nuestro servidor no puede leer.

[![Compilación](https://github.com/webcafeina/esfinge/actions/workflows/compilar.yml/badge.svg)](https://github.com/webcafeina/esfinge/actions/workflows/compilar.yml)
[![Última versión](https://img.shields.io/github/v/release/webcafeina/esfinge?label=versión&color=0070eb)](https://github.com/webcafeina/esfinge/releases/latest)
[![Licencia](https://img.shields.io/badge/licencia-propietaria-lightgrey)](LICENSE)

<img src="docs/imagenes/portada-claro.png" width="820" alt="Esfinge en tema claro">

<img src="docs/imagenes/portada-oscuro.png" width="820" alt="Esfinge en tema oscuro">

</div>

## Instalar

**Lo más cómodo es el gestor de paquetes de tu sistema**: una orden, y las actualizaciones te las
pone él.

| Sistema | Orden |
|---|---|
| **macOS** · [Homebrew](https://brew.sh) | `brew install --cask webcafeina/esfinge/esfinge` |
| **Windows** · [Chocolatey](https://chocolatey.org) | `choco install esfinge` |
| **Arch Linux** | `curl -fsSL -O https://esfinge.webcafeina.com/aur/PKGBUILD && makepkg -si` |

**Debian y Ubuntu**, desde nuestro repositorio firmado:

```sh
sudo install -d -m 755 /etc/apt/keyrings
sudo curl -fsSL -o /etc/apt/keyrings/esfinge.asc https://esfinge.webcafeina.com/esfinge.asc
sudo curl -fsSL -o /etc/apt/sources.list.d/esfinge.sources https://esfinge.webcafeina.com/apt/esfinge.sources
sudo apt update && sudo apt install esfinge
```

**Fedora y RHEL**:

```sh
sudo curl -fsSL -o /etc/yum.repos.d/esfinge.repo https://esfinge.webcafeina.com/rpm/esfinge.repo
sudo dnf install esfinge
```

**Solo la línea de comandos**, sin ventana: en macOS, `brew install webcafeina/esfinge/esfinge`; en
Linux ya viene dentro del mismo paquete.

En **winget** todavía no está: el paquete se da de alta por primera vez y lo tiene que aprobar un
moderador.

## Descargar

Si prefieres el fichero suelto, o tu sistema no está arriba:

<!-- descargas:inicio · las escribe herramientas/actualizar-descargas.sh -->

| Sistema | Descarga | Notas |
|---|---|---|
| **macOS** | [Esfinge-2.87.1.dmg](https://github.com/webcafeina/esfinge/releases/download/v2.87.1/Esfinge-2.87.1.dmg) | Universal: Apple Silicon e Intel |
| **Windows · Intel y AMD** | [Esfinge-2.87.1-windows-amd64-instalador.exe](https://github.com/webcafeina/esfinge/releases/download/v2.87.1/Esfinge-2.87.1-windows-amd64-instalador.exe) | Asistente de instalación |
| **Windows · ARM** | [Esfinge-2.87.1-windows-arm64-instalador.exe](https://github.com/webcafeina/esfinge/releases/download/v2.87.1/Esfinge-2.87.1-windows-arm64-instalador.exe) | Asistente de instalación |
| **Linux · Debian y Ubuntu** | [esfinge_2.87.1_amd64.deb](https://github.com/webcafeina/esfinge/releases/download/v2.87.1/esfinge_2.87.1_amd64.deb) | Aplicación y línea de comandos |
| **Linux · Debian y Ubuntu (ARM)** | [esfinge_2.87.1_arm64.deb](https://github.com/webcafeina/esfinge/releases/download/v2.87.1/esfinge_2.87.1_arm64.deb) | Aplicación y línea de comandos |
| **Linux · Fedora y RHEL** | [esfinge-2.87.1-1.x86_64.rpm](https://github.com/webcafeina/esfinge/releases/download/v2.87.1/esfinge-2.87.1-1.x86_64.rpm) | Aplicación y línea de comandos |
| **Linux · Fedora y RHEL (ARM)** | [esfinge-2.87.1-1.aarch64.rpm](https://github.com/webcafeina/esfinge/releases/download/v2.87.1/esfinge-2.87.1-1.aarch64.rpm) | Aplicación y línea de comandos |
| **Linux · cualquiera (AppImage)** | [Esfinge-2.87.1-x86_64.AppImage](https://github.com/webcafeina/esfinge/releases/download/v2.87.1/Esfinge-2.87.1-x86_64.AppImage) | Se ejecuta sin instalar nada |
| **Linux · cualquiera (AppImage, ARM)** | [Esfinge-2.87.1-aarch64.AppImage](https://github.com/webcafeina/esfinge/releases/download/v2.87.1/Esfinge-2.87.1-aarch64.AppImage) | Se ejecuta sin instalar nada |
| **Linux · cualquiera** | [esfinge-2.87.1-linux-amd64.tar.gz](https://github.com/webcafeina/esfinge/releases/download/v2.87.1/esfinge-2.87.1-linux-amd64.tar.gz) | Los binarios sueltos |
| **Linux · cualquiera (ARM)** | [esfinge-2.87.1-linux-arm64.tar.gz](https://github.com/webcafeina/esfinge/releases/download/v2.87.1/esfinge-2.87.1-linux-arm64.tar.gz) | Los binarios sueltos |
| **Línea de comandos** | [todos los sistemas](https://github.com/webcafeina/esfinge/releases/latest) | Seis objetivos, con sus SHA256 |

**Y para usar la bóveda desde un agente de IA** (Claude Desktop y compañía), el paquete de su sistema. Se
instala arrastrándolo a la ventana del agente, y necesita Esfinge abierta:

| | |
|---|---|
| **macOS** | [Esfinge-2.87.1-macos.mcpb](https://github.com/webcafeina/esfinge/releases/download/v2.87.1/Esfinge-2.87.1-macos.mcpb) |
| **Windows · Intel y AMD** | [Esfinge-2.87.1-windows-amd64.mcpb](https://github.com/webcafeina/esfinge/releases/download/v2.87.1/Esfinge-2.87.1-windows-amd64.mcpb) |
| **Windows · ARM** | [Esfinge-2.87.1-windows-arm64.mcpb](https://github.com/webcafeina/esfinge/releases/download/v2.87.1/Esfinge-2.87.1-windows-arm64.mcpb) |
| **Linux · Intel y AMD** | [Esfinge-2.87.1-linux-amd64.mcpb](https://github.com/webcafeina/esfinge/releases/download/v2.87.1/Esfinge-2.87.1-linux-amd64.mcpb) |
| **Linux · ARM** | [Esfinge-2.87.1-linux-arm64.mcpb](https://github.com/webcafeina/esfinge/releases/download/v2.87.1/Esfinge-2.87.1-linux-arm64.mcpb) |

En **Claude Code** no hace falta: Ajustes da la orden escrita, con la ruta de tu equipo.

Versión **2.87.1**. Las anteriores, en [publicaciones](https://github.com/webcafeina/esfinge/releases).

<!-- descargas:fin -->

> **La primera vez, el sistema avisará de que Esfinge no está firmada.** Es cierto: firmar cuesta
> 99 $ al año y se decidió no hacerlo ([por qué](docs/adr/0012-sin-firmar.md)). En macOS, si el
> aviso no te deja abrirla, ve a **Ajustes del Sistema → Privacidad y seguridad** y pulsa «Abrir de
> todos modos». **Y si dice que está dañada** —pasa en las versiones recientes de macOS, donde ese
> botón ya no aparece—, quita la cuarentena desde el Terminal:
>
> ```sh
> xattr -dr com.apple.quarantine /Applications/Esfinge.app
> ```
>
> Instalando con Homebrew no hace falta: la quita él. En Windows, «Más información» → «Ejecutar de
> todas formas».

## Qué hace

**Cifra un texto** —una contraseña, un token, una cadena de conexión— y devuelve una línea como
esta, que se puede pegar en un correo, en un chat o dentro de una URL sin escapar nada:

```
ESF1.RVNGMQEAAAEAAAAAAAMEW77N6LiWIRQM4fm0l8P6mt8PbFAz4GJC-C0icDTG7h7iJWpBo
```

**Cifra ficheros**, arrastrándolos a la ventana. Varios a la vez, con la misma clave. El original no
se toca.

**Genera contraseñas** en hexadecimal por defecto, que es el único alfabeto que se puede meter en
una cadena de conexión sin que se rompa por un `/` ([por qué](docs/adr/0004-contrasenas-en-hexadecimal.md)).

**Guarda contraseñas en una bóveda** cifrada, en este ordenador: credenciales, notas, tarjetas,
documentos, datos personales, llaves de acceso y redes wifi, con buscador, y trayéndose lo que ya
tengas en Dashlane, Bitwarden, 1Password, LastPass o Chrome. **Calcula también los códigos de un solo uso**, así que el segundo factor deja de estar en
otro programa —con lo que eso tiene de bueno y de malo, dicho
[aquí](docs/seguridad.md#lo-que-cambia-con-la-bóveda)—. Se cierra sola cuando llevas un rato sin
tocarla, borra del portapapeles lo que copies, y lo que borres se queda **treinta días en la
papelera** por si no querías.
A diferencia de un `.esf`, aquí **sí hay una segunda llave**: una clave de recuperación que se
enseña una sola vez, al crearla, para apuntarla en papel
([cómo está hecha](docs/adr/0023-la-boveda.md)).

**Y rellena en el navegador.** Hay una extensión para Chrome, Edge, Firefox, Brave, Vivaldi y
Opera —en la [Chrome Web Store](https://chromewebstore.google.com/detail/esfinge/jfkkegampjamnnlopobepjoanebemegp) y en
[Firefox Add-ons](https://addons.mozilla.org/es-ES/firefox/addon/esfinge/)—: cuando entras en un sitio del que tienes una cuenta guardada, escribe el usuario y la
contraseña sin que pulses nada. Si tienes varias cuentas de ese sitio, se elige en su panel. Habla
con Esfinge por un **canal local** —ni cuenta, ni servidor, ni nada que salga de tu ordenador—, viene
apagado y se enciende en Ajustes ([cómo está hecho](docs/adr/0027-el-canal-con-el-navegador.md), [qué
cambia al rellenar](docs/adr/0028-rellenar-en-la-pagina.md)).

**Y con cuenta, manda una copia de una contraseña a otra persona.** Va cifrada hacia ella y solo ella
puede abrirla: nuestro servidor lleva el sobre cerrado. Al llegar es suya, así que si luego la cambias
aquí, hay que volver a mandarla. Si esa dirección todavía no usa Esfinge, le llega una invitación —y la
copia sale sola cuando cree su cuenta—, pero **la contraseña no pasa nunca por el correo**
([cómo está hecho](docs/adr/0043-la-identidad-para-compartir.md)).

**Lleva un historial** de qué se cifró y cuándo. Nunca el contenido, ni la clave, ni el texto
cifrado, ni nada de lo que haya en la bóveda.

**Se actualiza sola**, o casi: avisa cuando hay versión nueva, se descarga el instalador de tu
sistema comprobando que llegó entero, y lo abre. No hay que desinstalar nada.

Esas son las **dos únicas cosas** que Esfinge hace fuera de tu ordenador: una consulta al día a
GitHub, y el icono de cada sitio de tu bóveda pedido al propio sitio, nunca a un intermediario. Las
dos se apagan en Ajustes, y `ESFINGE_SIN_RED=1` las apaga todas
([qué se envía, exactamente](docs/seguridad.md#lo-único-que-sale-de-la-máquina)).

Y trae **línea de comandos** para lo mismo, pensada para tuberías y scripts:

```sh
echo -n 'secreto' | esfinge cifrar --clave-env CLAVE
esfinge cifrar -i credenciales.env -o credenciales.env.esf
esfinge generar --bytes 32
esfinge boveda ver banco          # la contraseña por la salida, para una tubería
esfinge boveda codigo banco       # las seis cifras del segundo factor
```

## Lo único que hay que tener claro

**Sin la clave no hay forma de recuperar nada.** Esto no es una cuenta con «he olvidado mi
contraseña»: si se pierde la clave, el contenido se ha perdido, y no hay nadie —tampoco
Webcafeína— que pueda abrirlo.

La bóveda es la única excepción, y por eso tiene su ceremonia: **la clave de recuperación es una
segunda puerta a todo lo que hay dentro**. Guárdala como guardarías la contraseña maestra, y en
otro sitio.

Y manda el resultado y la clave por caminos distintos. Si van en el mismo correo, quien lea ese
correo lo tiene todo.

## Por dentro

XChaCha20-Poly1305 con Argon2id, en un contenedor versionado. Los ficheros van por segmentos, cada
uno con su etiqueta y una marca en el último, que es lo que hace que un fichero cortado por la mitad
se detecte en vez de descifrarse a medias y en silencio.

La bóveda usa esas mismas piezas y ninguna nueva: es un JSON legible cuyos campos cifrados son
líneas `ESF1.` corrientes. La contraseña maestra no cifra la bóveda —cifra la clave que la cifra—,
así que cambiarla es volver a envolver 32 bytes y no recifrar nada.

El código está publicado para poder auditarse: en algo que cifra, eso es parte del argumento.
[Qué protege y qué no](docs/seguridad.md) · [Las decisiones, con su porqué](docs/decisiones.md)

## Desarrollo

Go 1.27, Node 22 y pnpm 11.

```sh
make comprobar   # vet, tests de Go y tipos de la interfaz
make contraste   # mide el contraste de los dos temas
make e2e         # mueve la interfaz de verdad contra el Go de verdad
make ayuda       # el resto
```

La documentación de trabajo está en **[docs/](docs/)**: dónde está el proyecto, qué viene después,
qué se decidió y por qué, y qué está a medias.

---

<div align="center">

▍ **webcafeína**

</div>
