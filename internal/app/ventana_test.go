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
	columna := px(t, hoja, `--columna-lista:\s*(\d+)px`, "el ancho de la columna de la lista")
	hueco := px(t, hoja, `\.con-ficha\s*\{[^}]*gap:\s*(\d+)px`, "el hueco entre las dos columnas")
	relleno := px(t, tokens, `--espacio-5:\s*(\d+)px`, "el relleno del contenido")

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
