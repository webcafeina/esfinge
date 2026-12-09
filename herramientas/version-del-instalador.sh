#!/bin/sh
# **La versión que el instalador de Windows escribe en el registro sale de aquí.**
#
# La cadena, leída en el fuente de Wails y no deducida: `wails.json` →
# `productVersion` → el `wails_tools.nsh` que Wails genera → la `DisplayVersion` de
# la clave de desinstalación (líneas 122, 129 y 137 de su plantilla) y la
# `VIProductVersion` del `.exe`, que pone `project.nsi`. Ese fichero generado **no
# está en el repositorio y Wails lo reescribe en cada compilación** —su
# `GenerateNSISInstaller` lo hace siempre, no sólo si falta—, así que poner el
# número aquí antes de compilar es lo único que hace falta.
#
# # Por qué existe
#
# Era un literal escrito a mano en `wails.json` y **se dejó de subir el
# 2026-09-09**: setenta y dos versiones escribieron «2.14.3» en el registro de todos
# los Windows donde se instaló Esfinge, y en las propiedades del ejecutable.
# **Nada de Esfinge lee eso**, así que aquí no se notó nunca —ningún `.go` toca esa
# clave—. Lo que rompe está fuera: Programas y características decía «2.14.3», y
# **winget compara esa versión con la de su manifiesto**, así que para él lo
# instalado era la 2.14.3 y habría ofrecido la actualización para siempre. Lo cazó
# un moderador de winget el 2026-12-07, no una puerta de aquí.
#
# # Lo llaman los dos flujos, y eso es el punto
#
# `publicar.yml` para que lo publicado diga la verdad, y `compilar.yml` para que una
# errata no se descubra con la etiqueta ya empujada. Es la misma razón por la que
# NSIS vive en `herramientas/nsis.sh`: una regla en dos listas se desalinea sola, y
# aquí eso ya ha costado ocho veces.
set -eu

version="${1:-}"
if [ -z "$version" ]; then
	echo "uso: $0 <versión x.y.z>" >&2
	exit 1
fi

# **Exige x.y.z y no acepta nada más**, porque `project.nsi` escribe
# «${INFO_PRODUCTVERSION}.0» y NSIS no admite en `VIProductVersion` otra cosa que
# cuatro números: con un «dev-a1b2c3d» o un «2.86.0-inspector» —las dos formas que
# `compilar.yml` sabe fabricar— makensis se niega a compilar. No se recorta por su
# cuenta: quien tenga una versión que no es un número **decide en su flujo** si
# llamar a esto o dejar el 0.0.0 de `wails.json`, que es visible a la primera.
# Recortando aquí en silencio, un flujo con la versión rara se llevaría un número
# que no es el suyo.
case "$version" in
*[!0-9.]* | *..* | . | *.)
	echo "«$version» no es un x.y.z, y NSIS no admite otra cosa en VIProductVersion" >&2
	exit 1
	;;
esac
if [ "$(printf '%s' "$version" | tr -cd . | wc -c)" -ne 2 ]; then
	echo "«$version» no es un x.y.z, y NSIS no admite otra cosa en VIProductVersion" >&2
	exit 1
fi

sed -i "s/\"productVersion\": \"[^\"]*\"/\"productVersion\": \"$version\"/" wails.json

# **Y se afirma, porque un `sed` que no casa nada sale con cero.** Sin esta línea, el
# día que alguien mueva o renombre esa clave de `wails.json` el instalador volvería a
# mentir **y la publicación saldría en verde**, que es exactamente cómo esto estuvo
# tres meses sin verse. Es la regla de «lo que se afirma hay que mirarlo».
if ! grep -q "\"productVersion\": \"$version\"" wails.json; then
	echo "::error::no se ha podido poner la versión en wails.json; mira si la clave «productVersion» sigue ahí" >&2
	exit 1
fi
echo "✓ el instalador de Windows escribirá $version en el registro"
