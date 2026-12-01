#!/usr/bin/env python3
"""Cosecha los iconos de Breeze que usa Esfinge en KDE Plasma (ADR 0074).

Escribe `frontend/src/iconos-breeze.ts`. Se ejecuta a mano, no en cada
compilación: lo que se publica es el fichero generado, no la descarga. Y vive en
el repositorio por lo mismo que los otros dos: un generador que no está
versionado es un generador que se pierde.

Las guardas —qué elementos y qué atributos se aceptan— están en `comun.py`, que
es el mismo que usa el de Yaru. Estaban copiadas y se juntaron al escribir éste:
una regla en dos listas se desalinea sola.

# Lo que Breeze tiene y Yaru no: un `<defs>` con el color de reserva

Un icono de Breeze trae casi siempre esto delante del dibujo:

    <defs><style>.ColorScheme-Text { color:#232629; }</style></defs>
    <path class="ColorScheme-Text" style="fill:currentColor" d="…"/>

Ese bloque **no dibuja**: declara el color que usaría el icono si nadie le
dijera otro, y aquí se lo dice el CSS con `currentColor`, que es para lo que
existe. Así que se salta —y **se comprueba antes de saltarlo**: si un `<defs>`
trae cualquier otra cosa (un degradado, un `clipPath`, un filtro), el guion se
para. Tirar en silencio algo que sí dibuja es publicar un icono que no es el que
se cosechó.

# Qué no hace, y es lo que decide la licencia

**No adapta nada.** No junta trazados, no los reescala, no los recorta y no toca
ningún `transform`. La geometría sale idéntica; lo único que cambia es el envase
—de SVG a datos—, y un cambio de formato no es una adaptación. Eso importa
porque Breeze es **LGPL-3.0**: modificarlo obligaría a publicar la modificación
con la misma licencia, y Esfinge no es código abierto. Incluirlo sin tocarlo,
citando de quién es y diciendo bajo qué licencia está, sí se puede.

Lo vigila `TestLosIconosDeBreezeNoSeHanAdaptado`, que compara el árbol del
fichero generado contra el SVG de origen guardado al lado.
"""

import json
import os
import re
import sys
import xml.etree.ElementTree as ET

from comun import bajar, local, nodo

# El espejo de KDE en GitHub, que es de donde se baja: el repositorio de verdad
# está en invent.kde.org y sirve lo mismo, pero `raw.githubusercontent` es el
# camino que ya usan los otros dos cosechadores.
COMMIT = "af0eb77aee33c6a1b0f9ab18133e8085bc018868"
BASE = f"https://raw.githubusercontent.com/KDE/breeze-icons/{COMMIT}/icons/"

# Qué icono de Breeze le toca a cada clase de Esfinge.
#
# **Son veintiuno y no veinticinco**: los cuatro botones de ventana no hacen
# falta porque en KDE la barra de título la dibuja KWin (ADR 0074), así que ese
# glifo lo pone el escritorio y no nosotros.
CUALES = {
    # Breeze sí tiene los dos verbos por su nombre, que es mejor que el candado
    # de Yaru: dicen «cifrar» y «descifrar», no «bloqueado».
    "cifrar": "actions/16/document-encrypt.svg",
    "descifrar": "actions/16/document-decrypt.svg",
    # La varita: «hazme una». Breeze no tiene ningún «star-new» ni «sparkle»
    # —se buscó—, y la varita es lo que KDE usa para lo que se genera solo.
    "generar": "actions/16/tools-wizard.svg",
    # El escudo, que es lo que en Breeze significa «protegido».
    "boveda": "status/16/security-high.svg",
    "proyectos": "places/16/folder.svg",
    "historial": "actions/16/document-open-recent.svg",
    "todo": "actions/16/view-list-text.svg",
    # La llave de las contraseñas. **No se repite** en la llave de acceso de
    # abajo: dos clases vecinas con el mismo glifo no se distinguen.
    # **Y no `status/16/dialog-password`**, que es el diálogo entero: un
    # rectángulo gris con un candado blanco encima, o sea **policromo**. Teñido
    # de una tinta sale un cuadrado macizo, y así salió en la primera captura.
    # Éste es monocromo y dice lo mismo.
    "credencial": "actions/16/password-copy.svg",
    "nota": "mimetypes/16/text-x-generic.svg",
    # **A decidir mirando la rejilla.** Breeze no tiene ninguna tarjeta de
    # crédito ni ninguna tarjeta inteligente a 16 —se probaron once nombres, y
    # tampoco a 22 ni a 32—, así que lo único con forma de tarjeta es la de
    # memoria. Dice «tarjeta» por la forma, que es lo que de verdad se lee a
    # quince píxeles, pero no es la metáfora exacta.
    "tarjeta": "devices/16/media-flash-sd-mmc.svg",
    "identidad": "mimetypes/16/x-office-address-book.svg",
    "personal": "actions/16/im-user.svg",
    # **El fichero de clave.** Breeze no tiene huella a 16 —`auth-fingerprint` da
    # 404 y tampoco está en `status`—, ni «passkey», que no existe en ningún
    # juego. Un fichero con una llave dice «una credencial que es un fichero»,
    # que es literalmente lo que es una llave de acceso, y **se distingue de la
    # de `dialog-password`** porque aquélla lleva su diálogo alrededor. Las dos
    # juntas van a la rejilla.
    "llave": "mimetypes/16/application-x-pem-key.svg",
    # El abanico de señal. En `devices` es un enlace a
    # `network-wireless-connected-100`, y el cosechador lo sigue.
    "wifi": "devices/16/network-wireless.svg",
    # El engranaje de KDE, que es **el** icono de ajustes de ese escritorio.
    "ajustes": "actions/16/configure.svg",
    "descargar": "actions/16/download.svg",
    # El globo. Breeze no tiene `internet-web-browser` a 16; `folder-html` es un
    # enlace a éste, o sea que es lo que KDE usa para «la web».
    "navegador": "actions/16/globe.svg",
    # **Y no `accessories-text-editor`**, que en Breeze lleva ocho degradados
    # dentro: no es un icono monocromo y aquí se tiñe con una sola tinta. Lo cazó
    # la guarda del `<defs>`. Éste es la «T» de escribir texto.
    "texto": "actions/16/draw-text.svg",
    # Dos documentos, que es lo único de Breeze que dice «varios ficheros». El
    # nombre dice «copiar» y aquí no se copia nada; se acepta porque la pestaña
    # lleva su rótulo al lado siempre. Es la misma elección que en Yaru.
    "ficheros": "actions/16/edit-copy.svg",
    # **A decidir mirando la rejilla**, como la tarjeta. Breeze no tiene
    # `preferences-desktop-theme` ni `…-appearance` en ningún tamaño —se
    # comprobó—, así que la brocha es lo más cercano a «apariencia».
    "tema": "actions/16/draw-brush.svg",
    # **El botón que pliega la barra lateral**, que hasta el 2026-12-01 era un
    # glifo de macOS en los cuatro sistemas: el cliente lo señaló comparando con
    # Apolo. Son dos, porque dicen cosas distintas — enseñar y ocultar.
    "lateral": "actions/16/sidebar-expand-left.svg",
    "lateral-ocultar": "actions/16/sidebar-collapse-left.svg",
    "servidor": "places/16/network-server.svg",
    # Los botones de la ventana. **Minimizar y maximizar son enlaces a los
    # chevrones** —`go-down` y `go-up`—, que es exactamente lo que dibuja la
    # decoración de Breeze y lo que se ve en la captura de Apolo en Plasma. El
    # cosechador los sigue.
    "ventana-cerrar": "actions/16/window-close.svg",
    "ventana-minimizar": "actions/16/window-minimize.svg",
    "ventana-maximizar": "actions/16/window-maximize.svg",
    "ventana-restaurar": "actions/16/window-restore.svg",
}

# El `<defs>` y el `<style>` se saltan, pero **sólo después de mirar qué llevan
# dentro**. El `<style>` puede venir suelto, sin `<defs>` alrededor: así viene en
# `dialog-password`, y por eso no basta con mirar los `<defs>`.
SALTAR = {"defs", "style"}

# Lo único que un `<defs>` de Breeze puede traer: el bloque de color de reserva.
# Cualquier otra cosa para el guion.
DEFS_INOCUO = {"style"}

fallos: list[str] = []

# Dónde se guarda el SVG tal como vino. No es un capricho: la cabecera de este
# guion y `TERCEROS.md` dicen que aquí no se adapta nada, y una afirmación así
# necesita algo que la compruebe.
ORIGENES = "internal/tema/testdata/breeze"


def mirar_lo_que_se_salta(raiz: ET.Element, mio: str) -> None:
    """Se para si lo que se va a saltar lleva dentro algo que dibuje."""
    dichos: set[str] = set()

    def decir(queja: str) -> None:
        if queja not in dichos:
            dichos.add(queja)
            fallos.append(queja)

    for d in raiz.iter():
        etiqueta = local(d.tag)
        if etiqueta == "defs":
            for hijo in d:
                if local(hijo.tag) not in DEFS_INOCUO:
                    decir(
                        f"{mio}: su <defs> trae <{local(hijo.tag)}>, que puede dibujar. "
                        "Saltarlo en silencio publicaría un icono que no es el que se cosechó. "
                        "Ese icono no es monocromo: hay que elegir otro"
                    )
        elif etiqueta == "style":
            # El bloque de color de reserva. Sólo puede declarar colores.
            texto = (d.text or "").replace("\n", " ")
            for trozo in texto.split("}"):
                if ":" not in trozo:
                    continue
                for prop in trozo.split("{")[-1].split(";"):
                    nombre = prop.split(":", 1)[0].strip().lower()
                    if nombre and nombre != "color":
                        decir(f"{mio}: su <style> declara «{nombre}», que no es el color de reserva")


# Un color escrito en el dibujo: `#abc`, `#aabbcc` o un nombre de CSS.
COLOR = re.compile(r"^(#[0-9a-fA-F]{3,8}|rgb|hsl|[a-z]{3,20})$")
# Los que no son un color de verdad, sino «píntalo con lo que herede».
NO_ES_COLOR = {"currentcolor", "none", "inherit", "transparent", "context-fill", "context-stroke"}


def mirar_que_es_monocromo(raiz: ET.Element, mio: str) -> None:
    """Se para si el icono trae **más de un color dentro**.

    Breeze tiene las dos cosas: iconos simbólicos de una tinta, que declaran
    `fill:currentColor`, e iconos **a color**, que dibujan con sus hexadecimales.
    Esfinge los pinta con una sola tinta —es lo que hace que el icono siga a la
    paleta y a la fila elegida—, así que uno a color sale como **un bloque
    macizo**: eso es exactamente lo que se vio con `dialog-password`, un
    rectángulo gris con un candado blanco que acabó siendo un cuadrado negro.

    No lo cazaba nada: `fill` está en la lista de atributos inocuos, y para Yaru
    eso es correcto porque sus simbólicos son de una tinta. Aquí no, así que la
    comprobación es **de este juego** y no del común.
    """
    colores: set[str] = set()
    for el in raiz.iter():
        valores = [el.attrib.get("fill", ""), el.attrib.get("stroke", "")]
        for trozo in el.attrib.get("style", "").split(";"):
            if ":" in trozo:
                prop, v = trozo.split(":", 1)
                if prop.strip().lower() in ("fill", "stroke"):
                    valores.append(v)
        for v in valores:
            v = v.strip().lower()
            if v and v not in NO_ES_COLOR and COLOR.match(v):
                colores.add(v)

    if len(colores) > 1:
        fallos.append(
            f"{mio}: el icono trae {len(colores)} colores dentro ({', '.join(sorted(colores))}), "
            "o sea que **no es simbólico**. Pintado con una tinta sale un bloque macizo: "
            "hay que elegir un icono monocromo, de los que declaran fill:currentColor"
        )


def cosechar(mio: str, ruta: str) -> dict | None:
    texto, final = bajar(BASE, ruta)
    os.makedirs(ORIGENES, exist_ok=True)
    with open(f"{ORIGENES}/{mio}.svg", "w", encoding="utf-8") as f:
        f.write(texto)

    raiz = ET.fromstring(texto)
    if local(raiz.tag) != "svg":
        fallos.append(f"{mio}: la raíz de {final} es <{local(raiz.tag)}>, no <svg>")
        return None

    caja = raiz.attrib.get("viewBox")
    if not caja:
        fallos.append(f"{mio}: {final} no declara viewBox")
        return None

    mirar_lo_que_se_salta(raiz, mio)
    mirar_que_es_monocromo(raiz, mio)

    nodos = [n for n in (nodo(c, mio, fallos, SALTAR) for c in raiz) if n is not None]
    if not nodos:
        fallos.append(f"{mio}: {final} no tiene nada que dibujar")
        return None

    return {"caja": caja, "nodos": nodos, "de": final}


CABECERA = f'''// Los iconos de Breeze, que son los de KDE Plasma (ADR 0074).
//
// **Generado por `herramientas/iconos/breeze.py`. No se edita a mano**: se
// cosecha otra vez, que además es lo que deja constancia de dónde viene cada
// forma.
//
// Commit de origen: {COMMIT}
//
// # Licencia
//
// Breeze Icons · © los colaboradores de KDE · LGPL-3.0
// https://invent.kde.org/frameworks/breeze-icons
//
// Esta licencia exige **citar de quién son** y que **lo modificado** se publique
// con la misma licencia. Aquí **no se modifica nada**: las formas, sus atributos
// y sus `transform` salen idénticos a los del origen, y lo único que cambia es
// el envase —de SVG a datos—. Lo vigila
// `TestLosIconosDeBreezeNoSeHanAdaptado`. La atribución está también en
// `TERCEROS.md` y en Acerca de, dentro de la propia aplicación: el repositorio
// es público, pero quien recibe el programa no lee el repositorio.
//
// # Cómo se usan
//
// Cada icono trae **su `viewBox`** y su **árbol de dibujo**, no una lista de
// trazados. Se pintan con `fill="currentColor"` en el `<svg>`: son de una tinta,
// que es para lo que Breeze los declara con `currentColor`.
//
// Son los veinticinco, como en GNOME: desde el 2026-11-30 Esfinge dibuja también
// aquí su barra de título, así que necesita los cuatro glifos de ventana.

import type {{ NodoYaru }} from "./iconos-yaru";

/**
 * Un icono de Breeze: su caja, su árbol y de qué fichero del origen salió.
 *
 * El nodo es **el mismo tipo** que el de Yaru: los dos son «un elemento de
 * dibujo con sus atributos y lo que lleve dentro», y declarar dos veces la misma
 * forma sería invitar a que una de las dos se quede corta.
 */
export type IconoBreeze = {{
  caja: string;
  nodos: NodoYaru[];
  /** La ruta dentro de `icons/`, ya seguidos los enlaces. */
  de: string;
}};

export const ICONOS_BREEZE: Record<string, IconoBreeze> = '''


def main() -> int:
    salida: dict[str, dict] = {}
    for mio, ruta in sorted(CUALES.items()):
        try:
            icono = cosechar(mio, ruta)
        except RuntimeError as e:
            fallos.append(f"{mio}: {e}")
            continue
        if icono is None:
            continue
        salida[mio] = icono
        enlace = f"  (enlace → {icono['de']})" if icono["de"] != ruta else ""
        print(f"  · {mio} ← {ruta}{enlace}")

    if fallos:
        print("\nNo he podido cosechar:", file=sys.stderr)
        for f in fallos:
            print("   ", f, file=sys.stderr)
        print(
            "\nSe busca el nombre bueno en\n"
            "    https://invent.kde.org/frameworks/breeze-icons/-/tree/master/icons\n"
            "y se corrige en CUALES. **No se inventa un parecido**: un icono que no\n"
            "es el que la gente conoce no sirve de nada. Y si lo que falla es un\n"
            "elemento o un atributo que no se sabe tratar, se añade a la lista de\n"
            "`comun.py` con su porqué — nunca se deja pasar «lo que no conozco».",
            file=sys.stderr,
        )
        return 1

    cuerpo = json.dumps(salida, ensure_ascii=False, indent=2, sort_keys=True)
    with open("frontend/src/iconos-breeze.ts", "w", encoding="utf-8") as f:
        f.write(CABECERA + cuerpo + ";\n")
    print(f"\nEscrito frontend/src/iconos-breeze.ts con {len(salida)} iconos")
    return 0


if __name__ == "__main__":
    sys.exit(main())
