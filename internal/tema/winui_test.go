package tema

import (
	"bufio"
	"os"
	"path/filepath"
	"regexp"
	"strings"
	"testing"
)

// Las medidas de Windows, cada una **atada al recurso de WinUI del que sale**.
//
// En macOS la tabla viene de una ficha (ADR 0068) porque la fuente era un kit de
// Figma que no se puede leer desde una prueba. En Windows la fuente sí es un fichero:
// `microsoft/microsoft-ui-xaml`, cuyos `*_themeresources.xaml` son los recursos con
// los que WinUI pinta cada control. `herramientas/medidas-winui` los cosecha a
// `testdata/winui/medidas.tsv`, con la revisión en su primera línea, y esta tabla
// dice **qué recurso respalda cada token de la hoja**.
//
// Así que aquí hay tres cosas que tienen que decir lo mismo y dos comparaciones: la
// hoja contra esta tabla, y esta tabla contra lo cosechado. Con solo la primera, la
// tabla sería otra lista escrita a mano —que es como la casilla de KDE acabó midiendo
// 16 cuando Breeze dice 20—.
//
// **No dice que la ventana se vea bien**: dice que la escala es la de WinUI. Lo que
// se ve lo mide `medir-windows.spec.ts`, que es un instrumento y no una guarda.
type medidaDeWinUI struct {
	valor   string // lo que declara la hoja
	recurso string // la clave de WinUI; vacía si no sale de un recurso
	porque  string // obligatorio cuando no hay recurso
}

var medidasDeWindows = map[string]medidaDeWinUI{
	"--texto-chico":    {valor: "12px", recurso: "CaptionTextBlockFontSize"},
	"--texto":          {valor: "14px", recurso: "BodyTextBlockFontSize"},
	"--texto-grande":   {valor: "14px", recurso: "BodyStrongTextBlockFontSize"},
	"--titulo":         {valor: "20px", recurso: "SubtitleTextBlockFontSize"},
	"--radio-chico":    {valor: "4px", recurso: "ControlCornerRadius"},
	"--radio":          {valor: "4px", recurso: "ControlCornerRadius"},
	"--radio-grande":   {valor: "8px", recurso: "OverlayCornerRadius"},
	"--panel-compacto": {valor: "48px", recurso: "NavigationViewCompactPaneLength"},
	"--alto-control":   {valor: "32px", recurso: "ComboBoxMinHeight"},
	"--alto-fila":      {valor: "40px", recurso: "ListViewItemMinHeight"},
	"--linea":          {valor: "1px", recurso: "ButtonBorderThemeThickness"},
	"--barra-lateral": {valor: "240px", porque: "El ancho del panel abierto no es un recurso: es la propiedad " +
		"OpenPaneLength de NavigationView, que de serie vale 320 (NavigationView.idl). 240 se eligió en la " +
		"ADR 0064 para una ventana de 980 y **se confirmó en la galería de la Tanda A** frente a 280 y 320 " +
		"(ADR 0087): a ese ancho WinUI ya habría plegado el panel, que lo abre a partir de 1008."},
}

// Lo cosechado, por clave. Un recurso puede venir tres veces —una por tema— y, si es
// una medida, las tres dicen lo mismo: se comprueba al leer, porque un recurso con
// dos valores no puede respaldar un token que solo tiene uno.
func leerMedidasDeWinUI(t *testing.T) (map[string]string, string) {
	t.Helper()
	ruta := filepath.Join("testdata", "winui", "medidas.tsv")
	f, err := os.Open(ruta)
	if err != nil {
		t.Fatalf("no se puede leer %s: %v\nSe vuelve a cosechar con herramientas/medidas-winui.", ruta, err)
	}
	defer f.Close()

	medidas := map[string]string{}
	distintos := map[string]bool{}
	revision := ""
	lector := bufio.NewScanner(f)
	lector.Buffer(make([]byte, 0, 64*1024), 1024*1024)
	for lector.Scan() {
		linea := lector.Text()
		if strings.HasPrefix(linea, "#") {
			if m := regexp.MustCompile(`@ ([0-9a-f]{40})`).FindStringSubmatch(linea); m != nil {
				revision = m[1]
			}
			continue
		}
		c := strings.Split(linea, "\t")
		if len(c) != 5 {
			t.Fatalf("una fila de %s no tiene cinco columnas: %q", ruta, linea)
		}
		tema, tipo, clave, valor := c[1], c[2], c[3], c[4]
		// El contraste alto es otro sistema de medidas y de colores: no respalda nada
		// de la hoja normal.
		if tema == "contraste" || tipo == "Alias" || tipo == "Pincel" || tipo == "Color" {
			continue
		}
		if previo, hay := medidas[clave]; hay && previo != valor {
			distintos[clave] = true
		}
		medidas[clave] = valor
	}
	if err := lector.Err(); err != nil {
		t.Fatal(err)
	}
	for clave := range distintos {
		delete(medidas, clave)
	}
	return medidas, revision
}

// "4,4,4,4" son cuatro esquinas iguales y "32" es un alto: los dos son un número de
// píxeles. Lo que no sea eso —un relleno con cuatro lados distintos— no respalda un
// token de un solo número, y se dice en vez de adivinar.
func enPixeles(valor string) (string, bool) {
	partes := strings.Split(valor, ",")
	for _, p := range partes {
		if strings.TrimSpace(p) != strings.TrimSpace(partes[0]) {
			return "", false
		}
	}
	n := strings.TrimSpace(partes[0])
	if !regexp.MustCompile(`^[0-9]+(\.[0-9]+)?$`).MatchString(n) {
		return "", false
	}
	return n + "px", true
}

func TestLasMedidasDeWindowsSalenDeWinUI(t *testing.T) {
	winui, revision := leerMedidasDeWinUI(t)
	// Que haya leído de verdad: con el fichero vacío o cambiado de forma, lo de abajo
	// no encontraría ningún recurso y cada fallo parecería de la hoja.
	if revision == "" {
		t.Fatal("la tabla cosechada no dice de qué revisión de microsoft-ui-xaml sale")
	}
	if len(winui) < 300 {
		t.Fatalf("de la tabla cosechada solo salen %d medidas: no es la tabla entera", len(winui))
	}

	hoja, err := os.ReadFile(filepath.Join("..", "..", "frontend", "src", "sistema-windows.css"))
	if err != nil {
		t.Fatalf("no se puede leer la hoja de Windows: %v", err)
	}
	texto := string(hoja)
	ini := strings.Index(texto, `:root[data-sistema="windows"] {`)
	if ini < 0 {
		t.Fatal("la hoja de Windows ya no declara sus tokens en «:root[data-sistema=\"windows\"]»")
	}
	fin := strings.Index(texto[ini:], "\n}")
	if fin < 0 {
		t.Fatal("el bloque de tokens de Windows no se cierra")
	}
	bloque := texto[ini : ini+fin]

	vistos := 0
	for token, m := range medidasDeWindows {
		re := regexp.MustCompile(`(?m)^\s*` + regexp.QuoteMeta(token) + `:\s*([^;]+);`)
		enHoja := re.FindStringSubmatch(bloque)
		if enHoja == nil {
			t.Errorf("la hoja de Windows no declara %s, que la tabla fija en %s", token, m.valor)
			continue
		}
		vistos++
		if got := strings.TrimSpace(enHoja[1]); got != m.valor {
			t.Errorf("%s vale %s en la hoja y %s en la tabla.\n"+
				"Si la escala se ha replanteado, se cambia la tabla con su recurso; si no, es un desliz.",
				token, got, m.valor)
		}

		if m.recurso == "" {
			if m.porque == "" {
				t.Errorf("%s no nombra ningún recurso de WinUI ni dice por qué: un número sin fuente "+
					"es justo lo que esta tabla existe para no tener", token)
			}
			continue
		}
		crudo, hay := winui[m.recurso]
		if !hay {
			t.Errorf("%s dice salir de %s, y ese recurso no está en lo cosechado de WinUI @ %.7s "+
				"(o tiene un valor distinto en cada tema)", token, m.recurso, revision)
			continue
		}
		px, vale := enPixeles(crudo)
		if !vale {
			t.Errorf("%s dice salir de %s, que vale «%s»: eso no es un solo número de píxeles",
				token, m.recurso, crudo)
			continue
		}
		if px != m.valor {
			t.Errorf("%s vale %s y WinUI @ %.7s dice que %s vale %s.\n"+
				"O WinUI ha cambiado la medida o el token se ha apartado de ella: en los dos casos "+
				"se decide mirando, no cambiando el número para que cuadre.",
				token, m.valor, revision, m.recurso, px)
		}
	}
	if vistos != len(medidasDeWindows) {
		t.Errorf("solo se han comprobado %d de %d medidas", vistos, len(medidasDeWindows))
	}

	// Y al revés: un token de medida nuevo en la hoja entra en la tabla con su recurso.
	// Sin esto la tabla vigila los doce de hoy y el decimotercero nace sin fuente.
	deMedida := regexp.MustCompile(`(?m)^\s*(--[a-z-]+):\s*([0-9.]+px);`)
	for _, m := range deMedida.FindAllStringSubmatch(bloque, -1) {
		if _, hay := medidasDeWindows[m[1]]; !hay {
			t.Errorf("la hoja de Windows declara %s: %s y la tabla no dice de qué recurso de WinUI sale",
				m[1], m[2])
		}
	}
}
