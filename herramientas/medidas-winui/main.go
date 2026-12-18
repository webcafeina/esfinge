// medidas-winui saca del fuente de WinUI las medidas con las que se dibuja un
// control de Windows, y las deja en una tabla que se puede leer y comparar.
//
//	go run ./herramientas/medidas-winui -fuente carpeta-con-los-xaml -revision <sha> \
//	    > internal/tema/testdata/winui/medidas.tsv
//	go run ./herramientas/medidas-winui -origen CommunityToolkit/Windows -fuente … -revision <sha> \
//	    > internal/tema/testdata/winui/ajustes.tsv
//
// **Por qué existe.** La hoja de Windows se escribió en noviembre de 2026 mirando
// la de Apolo y las guías, y de ahí salieron tres rondas de correcciones. La regla
// que dejó KDE es que los números salen del fuente del sistema y no de una hoja de
// referencia, y en Windows el fuente es `microsoft/microsoft-ui-xaml`: sus
// `*_themeresources.xaml` son los recursos con los que WinUI pinta cada control.
//
// **Qué se cosecha y qué no.** Los recursos con valor escrito —números, rellenos,
// radios, colores— y los dos que solo nombran a otro: un pincel que apunta a un
// color y un alias que apunta a otro recurso. Lo demás —plantillas, estados,
// animaciones— no es una medida. Y cada fila dice **en qué tema** vale, porque el
// mismo nombre lleva un color en claro y otro en oscuro.
//
// La carpeta se baja aparte, de una revisión fijada, y no se guarda en el
// repositorio: es un megaoctete de XAML. Lo que se guarda es esta tabla, con la
// revisión en su primera línea.
package main

import (
	"encoding/xml"
	"flag"
	"fmt"
	"io"
	"os"
	"path/filepath"
	"sort"
	"strings"
)

// Lo que lleva su valor escrito dentro de la etiqueta.
var conValor = map[string]bool{
	"Double": true, "Thickness": true, "CornerRadius": true, "Int32": true,
	"String": true, "GridLength": true, "FontWeight": true, "Boolean": true,
	"Color": true, "FontFamily": true, "TimeSpan": true,
}

// Los nombres con los que WinUI llama a sus tres diccionarios de tema. «Default»
// es el oscuro, y no al revés: se dice aquí porque es justo lo que se confunde.
var temas = map[string]string{"Default": "oscuro", "Light": "claro", "HighContrast": "contraste"}

type fila struct{ fichero, tema, tipo, clave, valor string }

func main() {
	fuente := flag.String("fuente", "", "carpeta con los XAML bajados")
	revision := flag.String("revision", "", "revisión del repositorio de la que salen")
	// Las tarjetas de ajustes no están en WinUI: viven en el Windows Community Toolkit,
	// que es otro repositorio con su propia revisión. Mismo cosechador, otra tabla.
	origen := flag.String("origen", "microsoft/microsoft-ui-xaml", "repositorio del que salen")
	licencia := flag.String("licencia", "MIT", "su licencia, leída de su repositorio")
	flag.Parse()
	if *fuente == "" || *revision == "" {
		fmt.Fprintln(os.Stderr, "Hacen falta -fuente y -revision.")
		os.Exit(2)
	}
	rutas, err := filepath.Glob(filepath.Join(*fuente, "*.xaml"))
	if err != nil || len(rutas) == 0 {
		fmt.Fprintf(os.Stderr, "No hay ningún XAML en %s.\n", *fuente)
		os.Exit(1)
	}
	sort.Strings(rutas)

	var filas []fila
	for _, ruta := range rutas {
		suyas, err := cosechar(ruta)
		if err != nil {
			fmt.Fprintf(os.Stderr, "%s: %v\n", ruta, err)
			os.Exit(1)
		}
		// Un fichero del que no sale nada es una pregunta, no un cero: o no es de
		// recursos o ha cambiado de forma, y las dos cosas hay que mirarlas.
		if len(suyas) == 0 {
			fmt.Fprintf(os.Stderr, "aviso: de %s no ha salido ninguna medida\n", filepath.Base(ruta))
		}
		filas = append(filas, suyas...)
	}
	if len(filas) == 0 {
		fmt.Fprintln(os.Stderr, "No ha salido ninguna medida: no se escribe una tabla vacía.")
		os.Exit(1)
	}

	fmt.Printf("# %s @ %s · licencia %s\n", *origen, *revision, *licencia)
	fmt.Println("# Lo escribe herramientas/medidas-winui. No se edita a mano: se vuelve a cosechar.")
	fmt.Println("# fichero\ttema\ttipo\tclave\tvalor")
	for _, f := range filas {
		fmt.Printf("%s\t%s\t%s\t%s\t%s\n", f.fichero, f.tema, f.tipo, f.clave, f.valor)
	}
}

func cosechar(ruta string) ([]fila, error) {
	f, err := os.Open(ruta)
	if err != nil {
		return nil, err
	}
	defer f.Close()
	nombre := filepath.Base(ruta)

	var (
		filas []fila
		pila  []string // el tema de cada diccionario abierto; "" si no es de tema
		dec   = xml.NewDecoder(f)
	)
	temaDeAhora := func() string {
		for i := len(pila) - 1; i >= 0; i-- {
			if pila[i] != "" {
				return pila[i]
			}
		}
		return "-"
	}
	for {
		tok, err := dec.Token()
		if err == io.EOF {
			break
		}
		if err != nil {
			return nil, err
		}
		switch t := tok.(type) {
		case xml.StartElement:
			local := t.Name.Local
			clave := atributo(t, "Key")
			switch {
			case local == "ResourceDictionary":
				pila = append(pila, temas[clave])
			case conValor[local] && clave != "":
				var valor string
				if err := dec.DecodeElement(&valor, &t); err != nil {
					return nil, err
				}
				filas = append(filas, fila{nombre, temaDeAhora(), local, clave, limpio(valor)})
			case local == "SolidColorBrush" && clave != "":
				valor := atributo(t, "Color")
				if op := atributo(t, "Opacity"); op != "" {
					valor += " · opacidad " + op
				}
				filas = append(filas, fila{nombre, temaDeAhora(), "Pincel", clave, limpio(valor)})
			case local == "StaticResource" && clave != "":
				filas = append(filas, fila{nombre, temaDeAhora(), "Alias", clave, limpio(atributo(t, "ResourceKey"))})
			}
		case xml.EndElement:
			if t.Name.Local == "ResourceDictionary" && len(pila) > 0 {
				pila = pila[:len(pila)-1]
			}
		}
	}
	return filas, nil
}

func atributo(e xml.StartElement, nombre string) string {
	for _, a := range e.Attr {
		if a.Name.Local == nombre {
			return a.Value
		}
	}
	return ""
}

// Una fila es una línea: sin tabuladores ni saltos dentro del valor.
func limpio(s string) string {
	return strings.Join(strings.Fields(s), " ")
}
