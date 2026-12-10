#!/usr/bin/env bash
# El código fuente de la extensión, tal como lo pide Mozilla para revisarla (ADR 0033).
#
# **Por qué hace falta**: lo que se sube a addons.mozilla.org lo empaqueta Vite en
# tres ficheros, y Mozilla exige el código de verdad con instrucciones para compilarlo
# y comprueba que sale **lo mismo byte a byte**. Si no sale, rechaza la versión.
#
# **Qué lleva**: lo que sigue git en `navegador/` —nunca `node_modules`, `dist` ni las
# capturas—, más los ficheros de fuera que la extensión importa, en sus mismas rutas
# para que los `import` sigan valiendo, y `COMPILAR.md` en la raíz con la versión
# escrita.
#
# **Si la extensión empieza a importar otro fichero de fuera, hay que añadirlo a la
# lista de abajo**, y eso lo vigila `navegador/herramientas/fuente.mjs`, que corre en
# `pnpm run comprobar`: compara la lista con lo que los fuentes importan de verdad,
# **en los dos sentidos**. Hasta el 2026-12-10 aquí ponía que lo detectaba un
# `comprobar-fuente-de-la-extension.sh` **que no existía**, así que lo único que lo
# paraba era el paso byte a byte de `publicar.yml` — o sea al publicar, con la
# etiqueta ya empujada y costando la versión de Firefox.
#
# Uso: herramientas/fuente-de-la-extension.sh 2.22.0 dist/esfinge-extension-2.22.0-fuente.zip
set -euo pipefail

version="${1:?Falta la versión, por ejemplo 2.22.0}"
salida="${2:?Falta el zip de salida}"

raiz="$(cd "$(dirname "$0")/.." && pwd)"
mkdir -p "$(dirname "$salida")"
salida="$(cd "$(dirname "$salida")" && pwd)/$(basename "$salida")"

tmp="$(mktemp -d)"
trap 'rm -rf "$tmp"' EXIT

cd "$raiz"
# Lo que sigue git y lo nuevo que no ignora: así también vale antes de confirmar.
git ls-files -z --cached --others --exclude-standard -- \
  navegador \
  build/icono.svg \
  build/icono-barra.svg \
  frontend/src/monograma.ts |
  xargs -0 cp --parents -t "$tmp"

sed "s/{{VERSION}}/$version/g" navegador/COMPILAR.md >"$tmp/COMPILAR.md"

rm -f "$salida"
(cd "$tmp" && zip -qrX "$salida" .)
echo "Código fuente de la extensión: $salida"
