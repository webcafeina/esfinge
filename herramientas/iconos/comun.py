#!/usr/bin/env python3
"""Lo que comparten los cosechadores de iconos: qué se acepta de un SVG ajeno.

Vive aquí y no copiado en cada guion **porque es una regla, y una regla en dos
listas se desalinea sola** — en este proyecto eso ya ha costado ocho veces. Las
tablas dicen qué elementos y qué atributos pueden entrar sin cambiar el dibujo,
y lo que no esté nombrado **para la cosecha**: dejar pasar «lo que no conozco»
es justo lo que estos guiones existen para no hacer.

Lo usan `yaru.py` (GNOME) y `breeze.py` (KDE). `fluent.py` no, porque los
iconos de Fluent son un trazado pelado y no tienen de qué defenderse.
"""

import posixpath
import re
import urllib.error
import urllib.request
import xml.etree.ElementTree as ET

SVG = "http://www.w3.org/2000/svg"

# Lo que este cosechador sabe dibujar. Cualquier otra cosa **para la cosecha**:
# un `<use>` referencia un `id` que no viajaría, un `<clipPath>` recorta y un
# `<text>` necesita la tipografía del sistema.
DIBUJAN = {"g", "path", "rect", "circle", "ellipse", "polygon", "polyline", "line"}

# Los atributos que se conservan: los que **son** el dibujo. Todo lo que no esté
# aquí se tira, y si pudiera cambiar lo que se ve, el guion se para antes.
GEOMETRIA = {
    "d", "transform", "x", "y", "width", "height", "rx", "ry",
    "cx", "cy", "r", "points", "x1", "y1", "x2", "y2",
    "fill-rule", "clip-rule", "opacity",
}

# Atributos que se pueden tirar sin mirar: no cambian la forma, y el color lo
# pone `currentColor` desde el CSS (es la mitad de para qué existen los
# simbólicos).
INOCUOS = {
    "fill", "stroke", "id", "class", "font-family", "font-weight", "font-size",
    "overflow", "white-space", "color", "display", "visibility", "enable-background",
    "solid-color", "solid-opacity", "isolation", "mix-blend-mode", "shape-rendering",
    "color-interpolation-filters", "color-rendering", "image-rendering", "paint-order",
    "text-rendering", "vector-effect", "fill-opacity", "stroke-width", "stroke-opacity",
    # Propiedades de **texto** y metadatos del editor. Van nombradas porque las
    # guardas las pararon de verdad en cuatro de los diecinueve: ninguna puede
    # mover un `<path>`, y dejar pasar «lo que parece inofensivo» es justo lo que
    # este guion no hace.
    "label", "dominant-baseline", "text-orientation", "text-align", "writing-mode",
    "letter-spacing", "word-spacing", "text-anchor", "line-height", "direction",
    "stroke-linecap", "stroke-linejoin", "stroke-miterlimit", "stroke-dasharray",
    "stroke-dashoffset", "marker", "version", "baseprofile",
}

# Lo que un `style` puede traer sin que importe. Si trae algo más, se para: un
# `fill` o un `stroke` ahí dentro sí cambia lo que se ve, y tirarlo en silencio
# es publicar un icono que no es el que se cosechó.
ESTILOS_INOCUOS = re.compile(
    r"^(isolation|mix-blend-mode|shape-padding|text-decoration[\w-]*|text-indent"
    r"|text-transform|white-space|font-[\w-]+|letter-spacing|word-spacing"
    r"|line-height|direction|writing-mode|text-anchor|baseline-shift"
    r"|dominant-baseline|block-progression|inline-size|paint-order|solid-[\w-]+"
    r"|text-orientation|text-align|text-overflow|hyphens|white-space-collapse"
    r"|-inkscape-[\w-]+|color|display|visibility|overflow|marker[\w-]*"
    r"|enable-background|image-rendering|shape-rendering|text-rendering"
    r"|color-[\w-]+|vector-effect|opacity|fill-opacity|stroke[\w-]*|fill)$"
)

def local(etiqueta: str) -> str:
    """De «{http://www.w3.org/2000/svg}path» a «path»."""
    return etiqueta.split("}")[-1] if "}" in etiqueta else etiqueta


def estilo_es_inocuo(valor: str) -> list[str]:
    """Las propiedades de un `style` que sí cambiarían el dibujo."""
    malas = []
    for trozo in valor.split(";"):
        if not trozo.strip():
            continue
        prop = trozo.split(":", 1)[0].strip().lower()
        if not ESTILOS_INOCUOS.match(prop):
            malas.append(prop)
    return malas


def nodo(el: ET.Element, quien: str, fallos: list[str], saltar: set[str] = frozenset()) -> dict | None:
    """Un elemento de dibujo convertido en datos, o `None` si no dibuja nada."""
    etiqueta = local(el.tag)
    if etiqueta in saltar:
        # Lo que el cosechador que llama ha declarado que no dibuja —en Breeze,
        # el `<defs>` con el color de reserva—. Va **por nombre y desde fuera**:
        # el que lo salta es el que ha comprobado qué lleva dentro.
        return None
    if etiqueta not in DIBUJAN:
        fallos.append(f"{quien}: no sé dibujar <{etiqueta}>")
        return None

    atributos: dict[str, str] = {}
    for nombre, valor in el.attrib.items():
        n = local(nombre).lower()
        if n in GEOMETRIA:
            atributos[local(nombre)] = valor
        elif n == "style":
            # **Lo que sea geometría se asciende a atributo**, no se tira ni para
            # el guion: un `fill-rule` escrito dentro de un `style` decide qué
            # queda relleno, y en Breeze el globo viene así. Tirarlo daría un
            # icono distinto; pararse por él sería negarse a cosechar algo que sí
            # se sabe tratar. Se copia con su mismo nombre y su mismo valor.
            malas = []
            for trozo in valor.split(";"):
                if ":" not in trozo:
                    continue
                prop, v = trozo.split(":", 1)
                prop, v = prop.strip().lower(), v.strip()
                if prop in GEOMETRIA:
                    atributos.setdefault(prop, v)
                elif not ESTILOS_INOCUOS.match(prop):
                    malas.append(prop)
            if malas:
                fallos.append(f"{quien}: <{etiqueta}> trae style con {', '.join(malas)}")
        elif n in INOCUOS or n.startswith(("sodipodi", "inkscape")) or "}" in nombre:
            # Los de otros espacios de nombres (Inkscape, sodipodi) son metadatos
            # del editor: no dibujan.
            continue
        else:
            fallos.append(f"{quien}: <{etiqueta}> trae {n}, que no sé si cambia el dibujo")

    hijos = [h for h in (nodo(c, quien, fallos, saltar) for c in el) if h is not None]
    if etiqueta == "g" and not hijos:
        return None
    # Un `<g>` sin nada que lo distinga no hace falta; con `transform` sí.
    if etiqueta == "g" and not atributos and len(hijos) == 1:
        return hijos[0]

    salida: dict = {"t": etiqueta}
    if atributos:
        salida["a"] = dict(sorted(atributos.items()))
    if hijos:
        salida["h"] = hijos
    return salida




def bajar(base: str, ruta: str) -> tuple[str, str]:
    """El SVG de una ruta, siguiendo los enlaces simbólicos del repositorio.

    Yaru y Breeze usan enlaces a mansalva, y **por HTTP un enlace no es un SVG**:
    es un fichero de texto de una línea con la ruta de destino. Sin seguirlos, lo
    que se cosecha es la cadena «../actions/16/…».

    Devuelve el texto y la ruta donde acabó, que es lo que se apunta al lado del
    icono para que se sepa de dónde salió de verdad.
    """
    actual = ruta
    for _ in range(6):
        try:
            with urllib.request.urlopen(base + actual, timeout=25) as r:
                texto = r.read().decode("utf-8")
        except urllib.error.HTTPError as e:
            raise RuntimeError(f"{e.code} en {actual}") from e
        if texto.lstrip().startswith("<"):
            return texto, actual
        destino = posixpath.normpath(posixpath.join(posixpath.dirname(actual), texto.strip()))
        if destino == actual:
            raise RuntimeError(f"{actual} se enlaza a sí mismo")
        actual = destino
    raise RuntimeError(f"{ruta}: demasiados enlaces seguidos")
