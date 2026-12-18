#!/usr/bin/env bash
#
# ¿Esfinge arranca en este Mac? Lo corre «Compilar» en las máquinas de GitHub.
#
#   herramientas/arranca-en-mac.sh ruta/Esfinge.app carpeta-de-salida [1|-1|0]
#
# Que el trabajo de macOS pase en verde solo dice que el Objective-C compila: la
# 2.9.1 compilaba y se cerraba al abrirse. Esto la abre, comprueba que sigue viva a
# los quince segundos, mira qué ha contestado el vidrio de los controles (ADR 0085)
# y deja el rastro del arranque y una captura.
#
# El tercer argumento es lo que tiene que contestar: 1 en macOS 26 y posteriores, -1
# antes, y 0 —nadie lo ha pedido— con `ESFINGE_SIN_VIDRIO` puesto, que se hereda del
# entorno de quien llama. Sin él solo se dice.
set -euo pipefail

app="$1"
salida="$2"
quiere="${3:-}"
mkdir -p "$salida"

# Con el modo ya elegido, para que salga la ventana de trabajo y no la bienvenida.
config="$HOME/Library/Application Support/Esfinge"
mkdir -p "$config"
[ -e "$config/cuenta.json" ] || printf '{"modo":"local"}\n' > "$config/cuenta.json"
rm -f "$config/rastro.log" "$config/arranque.log"

# Los artefactos de GitHub no conservan el permiso de ejecución.
chmod +x "$app/Contents/MacOS/"*

ESFINGE_DIAGNOSTICO=1 "$app/Contents/MacOS/Esfinge" > "$salida/salida.txt" 2>&1 &
pid=$!
sleep 15

viva=no
if kill -0 "$pid" 2>/dev/null; then viva=sí; fi
screencapture -x "$salida/ventana.png" || echo "aviso: no se ha podido hacer la captura"
cp "$config"/*.log "$salida/" 2>/dev/null || true
if [ "$viva" = sí ]; then kill "$pid" 2>/dev/null || true; fi

echo "── macOS $(sw_vers -productVersion) · viva a los quince segundos: $viva"
cat "$salida/rastro.log" 2>/dev/null || echo "(no ha dejado rastro)"

if [ "$viva" != sí ]; then
  echo "::error::Esfinge se ha cerrado sola al arrancar"
  cat "$salida/salida.txt" "$salida/arranque.log" 2>/dev/null || true
  exit 1
fi
# Vivir no es haberse pintado: esa línea la escribe la ventana al terminar de cargar.
grep -q "OnDomReady" "$salida/rastro.log" || {
  echo "::error::Esfinge vive, pero la ventana no ha terminado de cargar"
  exit 1
}
contesta="$(sed -n 's/.*vidrio de los controles = \(-\{0,1\}[0-9]*\).*/\1/p' "$salida/rastro.log" | tail -1)"
echo "vidrio de los controles: ${contesta:-sin respuesta}"
# Lo que tarda en pintarse, para poder comparar arranques entre sí.
sed -E -n 's/^([0-9:.]+) .*(OnStartup: dentro|OnDomReady).*/\2 a las \1/p' "$salida/rastro.log"
if [ -n "$quiere" ] && [ "$contesta" != "$quiere" ]; then
  echo "::error::el vidrio de los controles contesta «${contesta:-nada}» y en este macOS tenía que ser «$quiere»"
  exit 1
fi
