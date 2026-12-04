package tema

import (
	"fmt"
	"os"
	"regexp"
	"strings"
	"testing"
)

// **En el panel de la extensión no se escribe ningún color a mano.**
//
// # Por qué existe
//
// `panel.css` importa los tokens que genera este paquete y, desde la ADR 0029, no
// inventa «ni una escala ni una pareja de color». Hoy eso es cierto —**cero colores
// literales en 818 líneas**— y **no lo sostiene nada**: es disciplina y las citas que
// cada regla lleva al lado.
//
// Lo que esta guarda impide no es el descuido, es lo que de verdad pasa en un
// rediseño: copiar un valor de una captura. Un `#f2c14e` escrito a mano **no cambia
// con el tema**, así que se ve perfecto en la captura con la que se eligió y mal en
// la otra; y queda fuera de `make contraste`, que mide la paleta y no la hoja.
//
// Y es además **el suelo de la prueba que mide el contraste de verdad** en
// `navegador/pruebas/panel.spec.ts`: ésa comprueba lo que se pinta, pero quien
// escriba un color a mano se salta la paleta, que es donde están los dos temas.
//
// # Qué no hace
//
// **Se queda en `panel.css` y en ninguna otra hoja.** En `frontend/src/` hay doce
// literales legítimos —el rojo de cierre de Windows con su porqué escrito al lado,
// los blancos de los materiales de macOS y de Linux, los `color-mix()`—, así que
// ampliarla nacería roja sobre código correcto y moriría con una lista de
// excepciones. Una guarda que señala lo que está bien deja de leerse.
func TestElPanelNoEscribeColoresAMano(t *testing.T) {
	const ruta = "../../navegador/src/panel.css"
	crudo, err := os.ReadFile(ruta)
	if err != nil {
		t.Fatalf("no se ha podido leer el panel: %v", err)
	}

	// **Los comentarios se quitan antes de mirar.** Si no, la frase que explica por
	// qué el oro no vale como línea —y que nombra el color— pondría roja la guarda
	// sobre el comentario que la justifica. Es la trampa de la guarda que pregunta
	// por la prosa, que aquí ya costó una vuelta con el tap de Homebrew.
	lineas := strings.Split(sinComentarios(string(crudo)), "\n")

	nombresDeTokens := map[string]string{}
	for _, c := range campos {
		nombresDeTokens[c.de(TemaClaro).Hex()] = c.nombre
	}

	fallos := 0
	for i, linea := range lineas {
		m := unaDeclaracion.FindStringSubmatch(linea)
		if m == nil {
			continue
		}
		propiedad, valor := m[1], m[2]

		// **El hexadecimal y las funciones de color, en cualquier propiedad.** No hay
		// ningún otro uso de `#` en esta hoja —se ha comprobado que no tiene ni un
		// `url(`— ni de esos nombres de función, así que aquí no cabe un falso
		// positivo.
		for _, encontrado := range unColorLiteral.FindAllString(valor, -1) {
			fallos++
			t.Errorf("%s:%d: «%s» es un color escrito a mano, y en el panel sólo entran tokens.\n  %s",
				ruta, i+1, encontrado, queHacerCon(encontrado, nombresDeTokens))
		}

		// **Los nombres de color, sólo en las propiedades que pintan.** `white-space`
		// no es un color, y mirar la línea entera en vez del valor lo señalaría: es la
		// razón de que esto mire valores y no líneas.
		if !pintaUnColor(propiedad) {
			continue
		}
		for _, palabra := range unaPalabra.FindAllString(valor, -1) {
			if !coloresQueAlguienEscribiria[strings.ToLower(palabra)] {
				continue
			}
			fallos++
			t.Errorf("%s:%d: «%s» es un color de CSS escrito a mano, y en el panel sólo entran tokens.\n"+
				"  Los neutros salen de internal/tema: --lienzo, --tarjeta, --tinta, --cuerpo, --apagado.",
				ruta, i+1, palabra)
		}
	}
	if fallos == 0 {
		t.Logf("%d líneas leídas, ningún color escrito a mano", len(lineas))
	}
}

// queHacerCon dice qué poner en vez del literal, que es lo que separa una pared de
// una indicación. Tres casos, y el tercero es el que hace falta: a veces el color
// nuevo no existe en ninguna parte y hay que decir dónde se crea.
func queHacerCon(literal string, nombres map[string]string) string {
	if strings.HasPrefix(literal, "#") {
		if nombre, hay := nombres[strings.ToLower(literal)]; hay {
			return fmt.Sprintf("Es el valor de --%s en tema claro: escribe var(--%s).", nombre, nombre)
		}
		return "Si de verdad hace falta un color nuevo, va en internal/tema/paleta.go, se mide en\n" +
			"  parejasDe y se publica con «make tokens». Escrito aquí no cambia con el tema."
	}
	return "Para un halo o un anillo ya están var(--anillo) y var(--relleno-tenue), que los\n" +
		"  genera internal/tema con el alfa de cada tema. Un color translúcido escrito aquí\n" +
		"  no se puede medir."
}

var (
	// Una declaración de CSS, que en esta hoja siempre cabe en una línea: se ha
	// comprobado que no hay ninguna partida en varias.
	unaDeclaracion = regexp.MustCompile(`^\s*([-a-zA-Z]+)\s*:\s*(.*?);\s*$`)

	// Un hexadecimal de 3, 4, 6 u 8 cifras, o cualquiera de las funciones de color.
	// `color-mix` va antes que `color` en la alternativa porque la expresión es
	// perezosa por la izquierda.
	unColorLiteral = regexp.MustCompile(`#[0-9a-fA-F]{3,8}\b|\b(?:color-mix|rgba?|hsla?|hwb|lab|lch|oklab|oklch|color)\s*\([^)]*\)?`)

	unaPalabra = regexp.MustCompile(`[a-zA-Z][a-zA-Z-]*`)
)

// pintaUnColor dice si una propiedad lleva un color en su valor. Todo lo que acaba
// en «-color» entra por la regla general; el resto va nombrado porque sus valores
// son mezclados —`border: 1px solid var(--filete)`— y ahí sí puede haber una palabra
// que no sea un color.
func pintaUnColor(propiedad string) bool {
	p := strings.ToLower(propiedad)
	if strings.HasSuffix(p, "-color") {
		return true
	}
	switch p {
	case "color", "background", "border", "border-top", "border-right", "border-bottom",
		"border-left", "outline", "box-shadow", "text-shadow", "fill", "stroke",
		"background-image", "text-decoration":
		return true
	}
	return false
}

// **La lista es corta a propósito.** Los nombres de color de CSS son ciento
// cuarenta y ocho, y la mayoría —`rebeccapurple`, `lightgoldenrodyellow`— no las
// escribe nadie por accidente. Lo que esta lista tiene que cazar es lo que alguien
// teclea sin pensar al traer un color de una captura, y para eso veinticuatro
// nombres cubren el caso. Preferimos una guarda estrecha y cierta a una amplia que
// haya que ir perdonando.
//
// `transparent`, `none`, `currentColor`, `inherit` y `unset` **no están** y no
// pueden estar: los dos primeros no pintan nada —el rótulo que se aparta mientras
// gira el círculo del botón, y el hueco del propio círculo— y `currentColor` es el
// color ya citado de la regla, que `build/marca.svg` usa tres veces.
var coloresQueAlguienEscribiria = map[string]bool{
	"white": true, "black": true, "red": true, "green": true, "blue": true,
	"gray": true, "grey": true, "yellow": true, "orange": true, "pink": true,
	"purple": true, "brown": true, "gold": true, "silver": true, "navy": true,
	"teal": true, "lime": true, "cyan": true, "magenta": true, "maroon": true,
	"olive": true, "aqua": true, "fuchsia": true, "beige": true,
}

// sinComentarios quita los comentarios de bloque conservando los saltos de línea,
// para que los números de línea que se imprimen sigan siendo los del fichero.
func sinComentarios(css string) string {
	var b strings.Builder
	b.Grow(len(css))
	dentro := false
	for i := 0; i < len(css); i++ {
		switch {
		case !dentro && strings.HasPrefix(css[i:], "/*"):
			dentro = true
			i++
		case dentro && strings.HasPrefix(css[i:], "*/"):
			dentro = false
			i++
		case dentro:
			if css[i] == '\n' {
				b.WriteByte('\n')
			}
		default:
			b.WriteByte(css[i])
		}
	}
	return b.String()
}
