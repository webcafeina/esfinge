#!/usr/bin/env bash
#
# Arma la imagen de disco de macOS: la que se monta y enseña «arrastra Esfinge a
# Aplicaciones».
#
# Vive aquí y no dentro del flujo de GitHub para que la receta sea una sola: la
# usan igual «make dmg» en un Mac y el trabajo de publicación.
#
# Necesita create-dmg (brew install create-dmg) y la aplicación ya compilada en
# build/bin/Esfinge.app.
set -euo pipefail

version="${1:-dev}"
raiz="$(cd "$(dirname "${BASH_SOURCE[0]}")/../.." && pwd)"
cd "$raiz"

app="build/bin/Esfinge.app"
salida="Esfinge-${version}.dmg"

if [ ! -d "$app" ]; then
  echo "No está $app. Compila antes con «make app» o «wails build»." >&2
  exit 1
fi

if ! command -v create-dmg >/dev/null; then
  echo "Falta create-dmg: brew install create-dmg" >&2
  exit 1
fi

# El icono del volumen: un disco con la marca encima, no el icono de la
# aplicación. Con el de la aplicación, el volumen montado y lo que hay dentro se
# ven igual y en la barra lateral del Finder no se distinguen.
#
# El .icns se arma aquí porque «iconutil» solo existe en macOS; los PNG vienen
# hechos del repositorio, que se rasterizan con «make icono».
# **El paquete se vuelve a firmar aquí, y aquí es a propósito: es lo último que lo
# toca.**
#
# Wails firma el `.app` al acabar de compilar —`codesign --force --deep --sign -`,
# con firma local, que es todo lo que se puede hacer sin los 99 $/año (ADR 0012)—, y
# **después el flujo le mete dos binarios dentro**: el puente del navegador y el
# servidor MCP, que tienen que vivir en `Contents/MacOS` para seguir ahí al arrastrar
# la aplicación a Aplicaciones. Eso **rompe el sello**, y un sello roto no es lo mismo
# que no tener firma:
#
#   - Sin firma, macOS dice «no se puede verificar al desarrollador» y deja abrirla
#     desde Ajustes del Sistema → Privacidad y seguridad. Es lo que le pasa a Apolo.
#   - Con el sello roto dice **«está dañada»** y **no ofrece nada**. Hay que quitar la
#     cuarentena a mano, y quien no sepa hacerlo se queda fuera.
#
# Lo vio el cliente el 2026-12-11 montando un Mac mini, y lo dijo `codesign --verify`
# nombrando los dos ficheros: «file added: …/esfinge-puente». Tres causas se dieron
# por buenas antes de medir —que si Intel, que si el macOS nuevo, que si no firmábamos
# nada— y las tres eran falsas.
#
# Se firma **de dentro afuera** —primero lo que se añadió, luego el paquete— porque
# `--deep` al firmar está desaconsejado por Apple desde hace versiones. Y se
# **comprueba**, que es lo que separa esto de un adorno: `--verify` sale distinto de
# cero y para la publicación, en vez de dejar pasar un DMG que no abre.
echo "Firmando el paquete (firma local, sin notarizar)…"
for suelto in "$app"/Contents/MacOS/*; do
  [ "$(basename "$suelto")" = "Esfinge" ] && continue
  codesign --force --sign - "$suelto"
done
codesign --force --sign - "$app"
codesign --verify --deep --strict --verbose=2 "$app"

volicon="$app/Contents/Resources/iconfile.icns"
if command -v iconutil >/dev/null && [ -d "build/darwin/disco.iconset" ]; then
  if iconutil -c icns "build/darwin/disco.iconset" -o "build/darwin/disco.icns"; then
    volicon="build/darwin/disco.icns"
  fi
fi

# Las posiciones de arriba tienen que cuadrar con build/darwin/fondo-dmg.svg, que
# reserva los huecos. El Finder centra cada icono en su posición y escribe el
# nombre debajo, unos 64 px más abajo: lo que se dibuje ahí queda tapado.
#
# El fondo, en las dos resoluciones dentro del mismo TIFF. Es la única forma de
# que macOS use el doble en pantallas Retina: si se le da un PNG suelto lo
# escala, y el texto queda borroso justo en la primera pantalla que se ve.
fondo="build/darwin/fondo-dmg.png"
if command -v tiffutil >/dev/null && [ -f "build/darwin/fondo-dmg@2x.png" ]; then
  tiffutil -cathidpicheck "build/darwin/fondo-dmg.png" "build/darwin/fondo-dmg@2x.png" \
    -out "build/darwin/fondo-dmg.tiff"
  fondo="build/darwin/fondo-dmg.tiff"
fi

# Lo que se ve al montarla: la aplicación, el enlace a Aplicaciones que pone
# create-dmg, y el LÉEME.
rm -rf dmg && mkdir -p dmg
cp -R "$app" dmg/
cp "build/darwin/LÉEME.txt" dmg/

rm -f "$salida"

# create-dmg coloca los iconos hablando con el Finder por AppleScript. En una
# máquina sin sesión gráfica —un runner de integración continua— eso puede
# fallar, y cuando falla devuelve un código distinto de cero aunque la imagen
# esté hecha. Por eso lo que se comprueba es que el fichero exista.
create-dmg \
  --volname "Esfinge" \
  --volicon "$volicon" \
  --background "$fondo" \
  --window-pos 200 120 \
  --window-size 660 470 \
  --icon-size 96 \
  --text-size 12 \
  --icon "Esfinge.app" 165 215 \
  --app-drop-link 495 215 \
  --icon "LÉEME.txt" 108 392 \
  --hide-extension "Esfinge.app" \
  --no-internet-enable \
  "$salida" \
  "dmg/" || true

rm -rf dmg

if [ ! -f "$salida" ]; then
  echo "::error::create-dmg no ha producido la imagen" >&2
  exit 1
fi

ls -lh "$salida"
