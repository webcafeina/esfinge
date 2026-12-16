package app

import (
	"os"
	"path/filepath"
	"regexp"
	"strconv"
	"testing"
)

// La ventana de macOS tiene que dar para las dos columnas, y los números que lo
// deciden viven en tres ficheros distintos: el ancho de arranque aquí, el de la
// barra lateral y el de la columna de la lista en `sistema-macos.css`, y el
// relleno en `tokens.css`. Es la familia que en esta casa ya ha costado ocho
// veces —una regla repartida en varias listas—, así que se comparan entre sí.
//
// **Lo que se exige es lo que le queda a la ficha**, no un ancho de ventana: ahí
// dentro va el formulario de catorce campos de un dato personal, y 560 es la
// columna de trabajo que este proyecto da por buena desde siempre. A 980 —el
// ancho de antes de la ADR 0078— le quedaban 444, que es la razón de que el
// cliente autorizara subirlo.
func TestLaVentanaDeMacOSDaSitioALaFicha(t *testing.T) {
	const minimoDeLaFicha = 560

	hoja := leer(t, filepath.Join("..", "..", "frontend", "src", "sistema-macos.css"))
	tokens := leer(t, filepath.Join("..", "..", "frontend", "src", "tokens.css"))

	barra := px(t, hoja, `--barra-lateral:\s*(\d+)px`, "el ancho de la barra lateral")
	minimo := px(t, hoja, `--columna-lista:\s*max\((\d+)px`, "el mínimo de la columna de la lista")
	descuento := px(t, hoja, `--columna-lista:[^;]*100% - (\d+)px\)`, "el hueco que descuenta la columna")
	partes := px(t, hoja, `--columna-lista:[^;]*/ (\d+)\)`, "en cuántas partes se reparte")
	hueco := px(t, hoja, `\.con-ficha\s*\{[^}]*gap:\s*(\d+)px`, "el hueco entre las dos columnas")
	relleno := px(t, tokens, `--espacio-5:\s*(\d+)px`, "el relleno del contenido")

	// El hueco está escrito dos veces, en la rejilla y en la cuenta del tercio.
	if descuento != hueco {
		t.Errorf("la columna descuenta %d px de hueco y la rejilla pone %d: el reparto no sale", descuento, hueco)
	}
	columna := max(minimo, (VentanaDe("darwin").Ancho-barra-2*relleno-hueco)/partes)

	// El relleno va a los dos lados de la columna de contenido.
	cromo := barra + columna + hueco + 2*relleno
	ficha := VentanaDe("darwin").Ancho - cromo

	if ficha < minimoDeLaFicha {
		t.Errorf(
			"con la ventana de macOS a %d px, a la ficha le quedan %d y hacen falta %d\n"+
				"(barra lateral %d + columna %d + hueco %d + relleno %d×2 = %d)\n"+
				"o se sube el ancho en VentanaDe, o se estrecha la columna en sistema-macos.css",
			VentanaDe("darwin").Ancho, ficha, minimoDeLaFicha, barra, columna, hueco, relleno, cromo)
	}
}

// Y los otros tres no se subieron, que es lo que dice la ficha: allí la entrada
// sigue ocupando la ventana entera, así que lo que sobrara sería hueco.
func TestSoloMacOSAbreMasAncho(t *testing.T) {
	for _, sistema := range []string{"windows", "linux", "loquesea"} {
		if v := VentanaDe(sistema); v.Ancho != 980 {
			t.Errorf("%s abre a %d px y tenía que seguir en 980: la columna de la lista es de macOS (ADR 0078)", sistema, v.Ancho)
		}
	}
}

func leer(t *testing.T, ruta string) string {
	t.Helper()
	b, err := os.ReadFile(ruta)
	if err != nil {
		t.Fatalf("no se puede leer %s: %v", ruta, err)
	}
	return string(b)
}

func px(t *testing.T, texto, patron, que string) int {
	t.Helper()
	m := regexp.MustCompile(patron).FindStringSubmatch(texto)
	if m == nil {
		t.Fatalf("no se encuentra %s con /%s/: si ha cambiado de forma, hay que cambiar este patrón, no quitar la prueba", que, patron)
	}
	n, err := strconv.Atoi(m[1])
	if err != nil {
		t.Fatalf("%s no es un número: %q", que, m[1])
	}
	return n
}

// El arnés de capturas retrata cada sistema con la ventana que de verdad abre.
//
// **Go y TypeScript no pueden compartir esta lista**, así que se comparan entre sí,
// que es lo que esta casa hace cuando no se pueden juntar. Sin esto, el recorrido
// tenía el ancho escrito a mano en seis sitios y las capturas de macOS salían a 980
// px cuando la ventana mide 1180: la ficha se retrataba en 444 y de verdad mide 644.
//
// Lo que eso rompe no es la foto, es **sobre qué se decide**: una galería que enseña
// una ventana más estrecha hace elegir con el espacio equivocado, y esta tanda ya ha
// enseñado dos veces que lo que no se mide en su sitio se decide mal.
//
// **Sólo el ancho.** El alto de la ventana no es el alto de lo que se retrata: ahí
// el sistema se queda con su barra de título y su menú, y cuánto es eso no se sabe
// desde aquí.
func TestElArnesRetrataLaVentanaDeCadaSistema(t *testing.T) {
	fuente := leer(t, filepath.Join("..", "..", "frontend", "e2e", "ayuda-capturas.ts"))

	bloque := regexp.MustCompile(`(?s)export const VENTANAS[^{]*\{(.*?)\}`).FindStringSubmatch(fuente)
	if bloque == nil {
		t.Fatal("no se encuentra VENTANAS en ayuda-capturas.ts: si ha cambiado de nombre, hay que cambiar este patrón, no quitar la prueba")
	}

	pares := regexp.MustCompile(`(\w+):\s*(\d+)`).FindAllStringSubmatch(bloque[1], -1)
	if len(pares) == 0 {
		t.Fatal("VENTANAS está vacío: entonces el recorrido no retrata la ventana de nadie")
	}

	vistos := map[string]bool{}
	for _, par := range pares {
		sistema, ancho := par[1], par[2]
		vistos[sistema] = true
		quiere := strconv.Itoa(VentanaDe(sistema).Ancho)
		if ancho != quiere {
			t.Errorf("el arnés retrata %s a %s px y la ventana abre a %s (app.VentanaDe).\n"+
				"Las capturas enseñarían una ventana que nadie tiene, y sobre eso se elige.",
				sistema, ancho, quiere)
		}
	}

	// Y al revés: un sistema que Go conozca y el arnés no retrataría con el ancho
	// de otro sin decirlo.
	for sistema := range ventanas {
		if !vistos[sistema] {
			t.Errorf("app.VentanaDe sabe de %q y VENTANAS no lo nombra: el recorrido lo retrataría con el ancho de los demás", sistema)
		}
	}
}
