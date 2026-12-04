package tema

import (
	"os"
	"regexp"
	"strings"
	"testing"
)

// **Los colores de la extensión del navegador que no son tokens**, medidos.
//
// El panel usa los tokens de la ventana y ésos ya se miden en
// `contraste_test.go`. Pero hay tres sitios de la extensión donde el fondo no es
// nuestro (ADR 0031):
//
//   - **El icono de la barra**, sobre la barra de cada navegador, clara u oscura.
//   - **La insignia del icono**, que la dibuja el navegador con el color que se le
//     pase.
//   - **El aviso «Rellenado por Esfinge»**, dentro de la página de otro.
//
// Una regla de esta máquina es que el contraste se mide siempre, y que el sistema
// de origen cumpla no dice nada de la combinación. Así que se miden aquí, con las
// barras de Chrome y de Firefox como constantes, y **se comprueba que los colores
// medidos son los que usan los ficheros**: si alguien cambia un color en el
// TypeScript o en el SVG sin cambiarlo aquí, esto se pone rojo en vez de seguir
// midiendo el color viejo.
func TestLaExtensionSeVeDondeLaPintanOtros(t *testing.T) {
	var (
		oro          = MustParseHex("#f2c14e")
		piedra       = MustParseHex("#2b2b31")
		grisApagado  = MustParseHex("#a1a1a8")
		blanco       = MustParseHex("#ffffff")
		verdeExito   = MustParseHex("#1d6f31")
		ambarDeAviso = MustParseHex("#8f5300")
	)

	// Las barras de herramientas por defecto de los dos navegadores.
	claras := map[string]RGB{
		"Chrome claro":  MustParseHex("#ffffff"),
		"Firefox claro": MustParseHex("#f9f9fb"),
	}
	oscuras := map[string]RGB{
		"Chrome oscuro":  MustParseHex("#3c3c3c"),
		"Firefox oscuro": MustParseHex("#2b2a33"),
	}

	mide := func(frente, fondo RGB, minimo float64, que string) {
		t.Helper()
		if r := Contraste(frente, fondo); r < minimo {
			t.Errorf("MAL  %s sobre %s = %.2f:1, hace falta %.1f:1 — %s",
				frente.Hex(), fondo.Hex(), r, minimo, que)
		} else {
			t.Logf("ok   %s sobre %s = %5.2f:1 — %s", frente.Hex(), fondo.Hex(), r, que)
		}
	}

	// **La silueta: la piedra la sostiene en las barras claras y el relleno en las
	// oscuras.** No es texto, así que basta 3:1. Sin el contorno, el oro sobre una
	// barra clara no llega, y por eso existe el contorno.
	for nombre, barra := range claras {
		mide(piedra, barra, AAGrande, "contorno de la silueta en la barra, "+nombre)
	}
	for nombre, barra := range oscuras {
		mide(oro, barra, AAGrande, "silueta activa en la barra, "+nombre)
		mide(grisApagado, barra, AAGrande, "silueta apagada en la barra, "+nombre)
	}

	// **Y la cara de la esfinge apagada, que llevaba sin medirse desde que existe.**
	// En el icono normal la cara es la crema `#e8dcc4` y está medida abajo, con el
	// aviso; en las dos variantes apagadas —la gris y la del candado— ese mismo
	// dibujo va en `#d8d8de` y nadie lo había medido. Mismo papel, otro color, y la
	// medición se quedó con el del icono que sí se miró. Lo encontró
	// TestLosColoresDeLaExtensionEstanTodosMedidos el día que se escribió.
	mide(MustParseHex("#d8d8de"), piedra, AAGrande, "la cara de la esfinge apagada, sobre su contorno")

	// Las insignias: texto blanco sobre su color.
	mide(blanco, piedra, AANormal, "número de cuentas en la insignia")
	mide(blanco, verdeExito, AANormal, "✓ de rellenado en la insignia")
	mide(blanco, ambarDeAviso, AANormal, "! de aviso en la insignia")
	// El candado va dibujado en el icono, en su placa naranja: la insignia del
	// navegador solo admite texto (2.20.2).
	mide(blanco, MustParseHex("#c2410c"), AANormal, "candado blanco en su placa naranja")

	// El aviso en la página: texto blanco y marca de oro sobre piedra.
	mide(blanco, piedra, AANormal, "«Rellenado por Esfinge»")
	mide(oro, piedra, AAGrande, "el tocado de la esfinge del aviso")
	// La cara, que en la 2.20.0 era un hueco y se veía negra sobre la piedra.
	mide(MustParseHex("#e8dcc4"), piedra, AAGrande, "la cara de la esfinge del aviso")

	// La tarjeta de guardar (ADR 0032): texto blanco y secundario sobre piedra, el
	// botón de oro con la piedra encima, y el campo del título en blanco con piedra.
	mide(blanco, piedra, AANormal, "el texto de la tarjeta de guardar")
	mide(MustParseHex("#d8d8de"), piedra, AANormal, "el texto secundario de la tarjeta")
	mide(piedra, oro, AANormal, "el botón «Guardar» de la tarjeta")
	mide(piedra, blanco, AANormal, "lo que se escribe en el título de la tarjeta")
	mide(oro, piedra, AAGrande, "el foco de los botones de la tarjeta")

	// **El banner de las llaves de acceso** (ADR 0048) usa las mismas cuatro, y eso
	// es la decisión: no estrena ninguna pareja. Se mide igual porque su pie va a 11
	// píxeles —el texto más pequeño de toda la extensión— y ahí el secundario sobre
	// la piedra tiene que seguir cumpliendo, que es lo que dice esta línea.
	mide(MustParseHex("#d8d8de"), piedra, AANormal, "el pie del banner de la llave de acceso")

	// Y que lo medido es lo que se usa.
	for fichero, colores := range coloresMedidosPorFichero {
		datos, err := os.ReadFile(fichero)
		if err != nil {
			t.Errorf("no se puede leer %s: %v", fichero, err)
			continue
		}
		for _, c := range colores {
			if !strings.Contains(strings.ToLower(string(datos)), c) {
				t.Errorf("%s ya no usa %s, que es lo que se mide aquí: mide el color nuevo", fichero, c)
			}
		}
	}
}

// **Y los correos, que los pinta el cliente de correo de otro.** Van con los
// colores escritos a mano: en un correo no hay hoja de estilos, ni variables, ni
// clases que sobrevivan.
//
// Aquí se mide lo mismo que en la ventana y por la misma regla —el contraste se
// mide siempre, y que el sistema de origen cumpla no dice nada de la combinación
// resultante—, y se comprueba que los colores medidos son los que están en el
// fichero: si alguien cambia uno allí y no aquí, esto se pone rojo en vez de
// seguir midiendo el color viejo.
func TestLosCorreosSeLeen(t *testing.T) {
	var (
		oro    = MustParseHex("#f2c14e")
		piedra = MustParseHex("#2b2b31")
		tinta  = MustParseHex("#1c1c1e")
		cuerpo = MustParseHex("#3c3c43")
		lienzo = MustParseHex("#ffffff")
		fondo  = MustParseHex("#f2f2f7")
		filete = MustParseHex("#d8d8de")
	)

	mide := func(frente, atras RGB, minimo float64, que string) {
		t.Helper()
		if r := Contraste(frente, atras); r < minimo {
			t.Errorf("MAL  %s sobre %s = %.2f:1, hace falta %.1f:1 — %s", frente.Hex(), atras.Hex(), r, minimo, que)
		} else {
			t.Logf("ok   %s sobre %s = %5.2f:1 — %s", frente.Hex(), atras.Hex(), r, que)
		}
	}

	// La banda de marca de arriba: el icono y, al lado, el nombre escrito.
	mide(lienzo, piedra, AANormal, "«Esfinge» en la banda de la cabecera")
	// El código y el recuadro de aviso, que van sobre el gris del propio correo.
	mide(tinta, fondo, AANormal, "el código de seis cifras")
	mide(cuerpo, fondo, AANormal, "el texto de un recuadro de aviso")
	mide(piedra, fondo, AAGrande, "el filete del recuadro de aviso")
	mide(tinta, lienzo, AANormal, "el titular de un correo")
	mide(cuerpo, lienzo, AANormal, "el texto de un correo")
	mide(tinta, lienzo, AANormal, "un enlace dentro de un párrafo")
	// **El oro rellena y la piedra escribe**, como en toda la aplicación: sobre el
	// oro, el blanco daría 1,68:1 (ADR 0021).
	mide(piedra, oro, AANormal, "«Crear mi cuenta de Esfinge», el botón")
	mide(filete, fondo, 1.0, "la línea de la tarjeta sobre el fondo del correo")
	mide(lienzo, fondo, 1.0, "la tarjeta sobre el fondo del correo")

	// **Y que todos los correos van con formato desde el 2026-09-24**, que lo pidió
	// el cliente: hasta entonces solo lo llevaba la invitación. Uno que se quede en
	// texto pelado no se nota —llega igual— así que se cuenta aquí.
	crudo, err := os.ReadFile("../../servidor/src/correo.ts")
	if err != nil {
		t.Fatalf("no se puede leer el correo: %v", err)
	}
	conTexto := strings.Count(string(crudo), "\n\t\ttexto: ")
	conFormato := strings.Count(string(crudo), "html: hoja(")
	if conTexto == 0 || conTexto != conFormato {
		t.Errorf("hay %d cartas con texto y %d con formato: todas llevan las dos cosas", conTexto, conFormato)
	}

	texto := strings.ToLower(string(crudo))
	for _, c := range []string{"#f2c14e", "#2b2b31", "#1c1c1e", "#3c3c43", "#ffffff", "#f2f2f7", "#d8d8de"} {
		if !strings.Contains(texto, c) {
			t.Errorf("el correo ya no usa %s, que es lo que se mide aquí: mide el color nuevo", c)
		}
	}
	// **El icono de la cabecera puede faltar, y la cabecera tiene que seguir ahí.**
	// Lo eligió el cliente sabiendo lo que cuesta (2026-09-24), y lo que no se
	// negocia es que el correo dependa de una imagen: casi ningún cliente las enseña
	// de entrada, así que el nombre va escrito al lado.
	if strings.Contains(texto, "<img") && !strings.Contains(texto, `>esfinge</td>`) {
		t.Error("la cabecera del correo es solo la imagen: con las imágenes bloqueadas queda un hueco")
	}
	// **El botón va en una celda con `bgcolor`, no en un enlace con fondo.** Con un
	// `<a style="background:…">` Gmail no lo pinta, y eso solo se vio mandándolo a un
	// buzón de verdad (2026-09-24).
	if !strings.Contains(texto, `bgcolor="#f2c14e"`) {
		t.Error("el botón de la invitación ya no lleva bgcolor: en Gmail se queda sin fondo")
	}
	if strings.Contains(texto, "background:#") {
		t.Error("el correo usa la forma abreviada `background:`, que Gmail tira: va `background-color:`")
	}
}

// coloresMedidosPorFichero es **la única lista** de qué color se mide en qué
// fichero, y la leen las dos pruebas de aquí: la que mide —para comprobar que lo
// medido sigue estando— y la que exige que **todo** lo que hay esté medido. Con dos
// listas se desalinean solas, que en este proyecto ya ha costado ocho veces.
var coloresMedidosPorFichero = map[string][]string{
	"../../navegador/src/insignia.ts":     {"#2b2b31", "#1d6f31", "#8f5300", "#ffffff"},
	"../../navegador/src/tarjeta.ts":      {"#2b2b31", "#ffffff", "#f2c14e", "#d8d8de"},
	"../../navegador/src/banner.ts":       {"#2b2b31", "#ffffff", "#f2c14e", "#d8d8de"},
	"../../navegador/src/marcas.ts":       {"#f2c14e", "#2b2b31", "#ffffff"},
	"../../build/icono-barra.svg":         {"#f2c14e", "#2b2b31", "#e8dcc4"},
	"../../build/icono-barra-apagado.svg": {"#a1a1a8", "#2b2b31", "#d8d8de"},
	"../../build/icono-barra-cerrado.svg": {"#a1a1a8", "#2b2b31", "#ffffff", "#c2410c", "#d8d8de"},
}

// **Y lo que se mide es todo lo que hay, no una muestra.**
//
// # Por qué existe
//
// La prueba de arriba comprueba que cada color medido **sigue apareciendo** en su
// fichero, y eso caza un borrado o una sustitución: si alguien cambia el oro, se
// pone roja en vez de seguir midiendo el color viejo. Lo que no caza es **una
// adición**. Un color nuevo en `tarjeta.ts` dejando los cuatro de antes dentro pasa
// en verde, y el color nuevo se pinta en la página de otro **sin que nadie lo haya
// medido**.
//
// Y no era un riesgo teórico: al escribir esto, `#d8d8de` se pintaba **tres veces
// en `icono-barra-apagado.svg` y tres en `icono-barra-cerrado.svg`** sin estar
// medido en ninguno de los dos. Cumple de sobra —9,91:1 sobre la piedra—, así que
// el arreglo fue una línea por fichero y ni un píxel tocado. El agujero existía
// igual.
//
// # La exigencia es por fichero, no por color
//
// `#d8d8de` **sí** estaba medido: como el texto secundario de la tarjeta, sobre la
// piedra. Un conjunto global de «colores medidos» daría verde en los dos iconos y
// se perdería justo el fallo que esto existe para no tener, porque **el contraste es
// del par y no del color**: el mismo gris sobre otro fondo es otra pregunta.
//
// # Qué se puede medir y qué no
//
// La frontera no es «hexadecimal sí, `rgb()` no» —`rgb(242 193 78)` es el oro con
// otra sintaxis—: es **la opacidad**. Un color translúcido no se puede medir, porque
// el resultado depende de lo que haya debajo, y debajo está la página de otro. Esos
// se cuentan y se dicen, en vez de callarlos.
//
// Y la regla que ninguna máquina puede comprobar, por si alguien añade uno: **un
// color translúcido vale como refuerzo, nunca como la única señal.** El halo del
// campo rellenado es correcto precisamente por eso —el anillo opaco de oro de 2 px
// es la señal y está medido; los 5 px difusos de alrededor son el halo—.
func TestLosColoresDeLaExtensionEstanTodosMedidos(t *testing.T) {
	for fichero, medidos := range coloresMedidosPorFichero {
		crudo, err := os.ReadFile(fichero)
		if err != nil {
			t.Errorf("no se puede leer %s: %v", fichero, err)
			continue
		}
		seMide := map[string]bool{}
		for _, c := range medidos {
			seMide[strings.ToLower(c)] = true
		}

		opacos, translucidos := coloresDe(fichero, string(crudo))
		for _, c := range opacos {
			if !seMide[c] {
				t.Errorf("%s: %s se pinta aquí y no está medido.\n"+
					"  Mídelo contra su fondo en esta prueba, o quítalo del dibujo. El contraste es\n"+
					"  del par, así que medirlo en otro fichero no vale para éste.", fichero, c)
			}
		}
		t.Logf("ok   %s: %d opacos, todos medidos; %d translúcidos, que no se pueden medir",
			fichero, len(opacos), translucidos)
	}
}

// coloresDe saca los colores de un fichero de la extensión, **por posición y no
// buscando en el texto**, que es lo que elimina de raíz los falsos positivos: las
// cabeceras de estos ficheros son comentarios largos que explican por qué un color
// **no** se usa, y nombran colores. Devuelve los opacos en minúsculas y cuántos
// translúcidos se han saltado.
func coloresDe(fichero, crudo string) (opacos []string, translucidos int) {
	vistos := map[string]bool{}
	apuntar := func(valor string, conOpacidad bool) {
		v := strings.ToLower(strings.TrimSpace(valor))
		switch {
		case v == "" || v == "none" || v == "transparent" || v == "currentcolor" || v == "inherit":
			return
		case conOpacidad || esTranslucido(v):
			translucidos++
		case vistos[v]:
			return
		default:
			vistos[v] = true
			opacos = append(opacos, v)
		}
	}

	if strings.HasSuffix(fichero, ".svg") {
		// **Sólo los atributos que pintan.** Y la opacidad del propio elemento
		// cuenta: en el icono apagado hay un `fill="#2b2b31" opacity="0.5"`, que es
		// un color opaco pintado translúcido. No se compone el resultado —componer
		// en una prueba es reimplementar el renderizador—: se cuenta y se dice.
		for _, etiqueta := range unaEtiqueta.FindAllString(sinComentariosDeXML(crudo), -1) {
			conOpacidad := unaOpacidadParcial.MatchString(etiqueta)
			for _, m := range unAtributoQuePinta.FindAllStringSubmatch(etiqueta, -1) {
				apuntar(m[2], conOpacidad)
			}
		}
		return opacos, translucidos
	}

	// **En los `.ts`, todo color opaco va declarado como constante al principio del
	// módulo.** Hoy eso ya se cumple en los cuatro ficheros —once declaraciones y
	// ningún color fuera de una—, así que no es una convención nueva: es la que hay,
	// escrita. Lo que se saca de ahí es la paleta que se exige medida; los colores
	// que aparezcan dentro de las plantillas de estilo ya han pasado por una de esas
	// constantes.
	for _, m := range unaConstanteDeColor.FindAllStringSubmatch(sinComentariosDeTS(crudo), -1) {
		apuntar(m[1], false)
	}
	return opacos, translucidos
}

// esTranslucido dice si un color lleva su propia transparencia dentro: un
// hexadecimal de 4 u 8 cifras cuyo último par no es opaco, o una función con barra.
func esTranslucido(v string) bool {
	if strings.HasPrefix(v, "#") {
		switch len(v) {
		case 5:
			return v[4] != 'f'
		case 9:
			return v[7:] != "ff"
		}
		return false
	}
	return strings.Contains(v, "/")
}

var (
	unaEtiqueta        = regexp.MustCompile(`<[^>]*>`)
	unAtributoQuePinta = regexp.MustCompile(`\b(fill|stroke|stop-color|flood-color)\s*=\s*"([^"]*)"`)
	unaOpacidadParcial = regexp.MustCompile(`\b(?:fill|stroke|)-?opacity\s*=\s*"0?\.`)

	// Una constante de color del módulo. El valor se exige entre comillas y en una
	// sola línea, que es como están las once que hay.
	unaConstanteDeColor = regexp.MustCompile(`(?m)^(?:export\s+)?const\s+[A-Z_][A-Z0-9_]*\s*=\s*"(#[0-9a-fA-F]{3,8}|rgba?\([^"]*\))"\s*;`)
)

func sinComentariosDeXML(s string) string {
	for {
		i := strings.Index(s, "<!--")
		if i < 0 {
			return s
		}
		j := strings.Index(s[i:], "-->")
		if j < 0 {
			return s[:i]
		}
		s = s[:i] + s[i+j+3:]
	}
}

// sinComentariosDeTS quita los de bloque y los de línea. Los de bloque reusan el
// mismo recorrido que el CSS, que es la misma sintaxis.
func sinComentariosDeTS(s string) string {
	s = sinComentarios(s)
	var b strings.Builder
	for _, linea := range strings.Split(s, "\n") {
		if i := strings.Index(linea, "//"); i >= 0 {
			linea = linea[:i]
		}
		b.WriteString(linea)
		b.WriteByte('\n')
	}
	return b.String()
}
