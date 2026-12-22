package tema

import (
	"fmt"
	"math"
	"testing"
)

// pareja es una combinación de colores que la interfaz usa de verdad, con el
// mínimo que le toca y para qué sirve. La lista es explícita a propósito: medir
// todas las combinaciones posibles de la paleta daría fallos en parejas que nunca
// se pintan juntas, y acabaría enseñando a ignorar el resultado.
//
// Mismo modelo que apps/web/scripts/contraste.mjs de Tempero, que corre en cada
// lint. Aquí corre en cada `go test`, así que una paleta que no cumple no llega a
// compilar un binario.
type pareja struct {
	frente, fondo RGB
	minimo        float64
	proposito     string
}

func parejasDe(t Tema) []pareja {
	p := []pareja{
		// Texto sobre las cuatro superficies.
		{t.Tinta, t.Lienzo, AANormal, "títulos sobre el lienzo"},
		{t.Cuerpo, t.Lienzo, AANormal, "texto corriente sobre el lienzo"},
		{t.Apagado, t.Lienzo, AANormal, "ayudas y pies sobre el lienzo"},
		{t.Tinta, t.Tarjeta, AANormal, "títulos dentro de un panel"},
		{t.Cuerpo, t.Tarjeta, AANormal, "texto dentro de un panel"},
		{t.Apagado, t.Tarjeta, AANormal, "etiquetas dentro de un panel"},
		{t.Cuerpo, t.Suave, AANormal, "texto sobre la superficie suave"},
		{t.Tinta, t.Elevada, AANormal, "texto sobre la superficie elevada"},
		{t.Cuerpo, t.Elevada, AANormal, "texto secundario sobre la elevada"},

		// El acento como texto: el resultado cifrado, el foco, los enlaces.
		{t.Acento, t.Lienzo, AANormal, "el resultado cifrado sobre el lienzo"},
		{t.Acento, t.Tarjeta, AANormal, "el acento dentro de un panel"},

		// El acento como relleno: botón activo, cabecera de marca.
		{t.SobreAcento, t.Relleno, AANormal, "texto sobre el relleno de acento"},
		{t.SobreAcento, t.RellenoVivo, AANormal, "texto sobre el acento pulsado"},

		// Estados, que siempre se pintan como texto.
		{t.Exito, t.Lienzo, AANormal, "«cifrado» sobre el lienzo"},
		{t.Aviso, t.Lienzo, AANormal, "avisos sobre el lienzo"},
		{t.Error, t.Lienzo, AANormal, "«clave incorrecta» sobre el lienzo"},
		{t.Exito, t.Tarjeta, AANormal, "estado correcto dentro de un panel"},
		{t.Aviso, t.Tarjeta, AANormal, "aviso dentro de un panel"},
		{t.Error, t.Tarjeta, AANormal, "error dentro de un panel"},

		// Y cuando el estado es una barra con su fondo (ADR 0089). **El mensaje va en
		// la tinta del tema**, que es lo que tiene que leerse, y el color del estado se
		// queda en el icono. Se le pide el suelo del texto igualmente: el icono es un
		// carácter, y así el día que alguien escriba una palabra en ese color sobre su
		// barra la pareja ya está medida.
		{t.Tinta, t.FondoExito, AANormal, "el mensaje de una barra de éxito"},
		{t.Tinta, t.FondoAviso, AANormal, "el mensaje de una barra de aviso"},
		{t.Cuerpo, t.FondoAviso, AANormal, "lo secundario dentro de la tarjeta que pide algo"},
		{t.Tinta, t.FondoError, AANormal, "el mensaje de una barra de error"},
		{t.Exito, t.FondoExito, AANormal, "el icono de una barra de éxito"},
		{t.Aviso, t.FondoAviso, AANormal, "el icono de una barra de aviso"},
		{t.Error, t.FondoError, AANormal, "el icono de una barra de error"},

		// La marca de «hecho» que enseña un botón de dibujo dentro de un campo, un
		// momento después de copiar (ADR 0089). Es un indicador y no texto.
		{t.Exito, t.Campo, AAGrande, "la marca de «copiado», dentro de un campo"},

		// Y en la banda de lo que pide un agente, que vive sobre la superficie suave
		// y no sobre una tarjeta (2026-10-13). Son dos parejas que antes no existían:
		// esos textos estaban dentro de Ajustes, sobre `Tarjeta`, y al sacarlos de ahí
		// cambió el fondo de debajo. Es la regla de siempre —una pareja que no está
		// medida no se usa—, y aquí entra entera porque el fondo lo cambió un
		// movimiento, no un color.
		{t.Aviso, t.Suave, AANormal, "lo que pide un agente, en su banda"},
		{t.Apagado, t.Suave, AANormal, "el contador de la válvula, en su banda"},

		// Botones. El primario es el amarillo como fondo, que es para lo que sirve;
		// el secundario vive sobre la superficie de tarjeta, y al pasar el puntero
		// sube un escalón en la escala de superficies en vez de estrenar un color.
		{t.SobreAcento, t.Relleno, AANormal, "botón primario"},
		{t.SobreAcento, t.RellenoVivo, AANormal, "botón primario con el puntero encima"},
		{t.Cuerpo, t.Tarjeta, AANormal, "botón secundario"},
		{t.Tinta, t.Elevada, AANormal, "botón secundario con el puntero encima"},
		{t.Acento, t.Tarjeta, AANormal, "botón secundario en la pantalla activa"},

		// Teclas dibujadas como teclas en el pie de ayuda.
		{t.Cuerpo, t.Elevada, AANormal, "nombre de una tecla"},

		// Migas de pan: el tramo actual en acento, los anteriores apagados.
		{t.Apagado, t.Lienzo, AANormal, "tramo anterior de las migas"},
		{t.Acento, t.Lienzo, AANormal, "tramo actual de las migas"},

		// Superficies con nombre propio del sistema.
		{t.Tinta, t.Barra, AANormal, "texto en la barra de herramientas"},
		{t.Apagado, t.Barra, AANormal, "texto secundario en la barra"},
		{t.Tinta, t.Campo, AANormal, "lo que se teclea en un campo"},
		{t.Apagado, t.Campo, AANormal, "el texto de ejemplo de un campo"},
		{t.Tinta, t.Boton, AANormal, "texto de un botón normal"},
		{t.Tinta, t.BotonEncima, AANormal, "texto de un botón con el puntero encima"},
		{t.Acento, t.Boton, AANormal, "botón discreto"},

		// Elementos que no son texto: les basta 3:1.
		//
		// El foco de un campo lo marca el acento y no un gris más fuerte. Es lo que
		// hace ClickHouse, y además es lo único que funciona: su filete fuerte
		// #3a3a3a sobre el lienzo da 1,74:1, invisible como señal de foco.
		{t.Acento, t.Lienzo, AAGrande, "borde de un campo con el foco"},
		{t.Acento, t.Tarjeta, AAGrande, "borde con foco dentro de un panel"},
		{t.Acento, t.Lienzo, AAGrande, "barra de marca ▍ y medidores"},
		{t.Filete, t.Lienzo, 1.2, "filete de separación sobre el lienzo"},
		{t.FileteFuerte, t.Lienzo, 1.5, "separador de sección, más presente que el filete"},

		// La marca en la ventana (ADR 0021).
		//
		// **Estas parejas no se miden por gusto: son los sitios donde el oro no
		// vale.** Un indicador fino sobre fondo claro necesita 3:1 y el oro da
		// 1,37-1,68:1, así que lo pintan el acento —la piedra— y no el relleno. Si
		// alguien devuelve alguno de estos sitios a «--relleno», la interfaz seguirá
		// compilando y el foco será invisible en tema claro.
		{t.SobreAcento, t.Relleno, AANormal, "la fila activa de la barra lateral"},
		{t.Tinta, t.Barra, AANormal, "el nombre «Esfinge» del lockup"},
		{t.Acento, t.Barra, AAGrande, "el glifo ▍ de la firma de webcafeína"},
		{t.Apagado, t.Barra, AANormal, "el wordmark «webcafeína» de la firma"},
		{t.Acento, t.Elevada, AAGrande, "el relleno de la barra de progreso"},
		{t.Acento, t.Elevada, AAGrande, "la barra de acento de la fila activa en Windows"},
		{t.Acento, t.Suave, AAGrande, "el borde de la zona de soltar al arrastrar encima"},
		// **El punto de la bóveda de proyecto abierta** (deuda del 2026-10-07). Es un
		// componente gráfico y no texto, así que el umbral es el de 3:1; y va contra
		// `Suave`, que es el fondo de la fila activa y no el del lienzo. El verde no se
		// inventó: es el `Exito` que ya estaba generado.
		{t.Exito, t.Suave, AAGrande, "el punto de la bóveda de proyecto que está abierta"},
		{t.Filete, t.Lienzo, 1.2, "la esfinge tenue del historial vacío"},
	}

	// **El oro de los iconos de la barra lateral, que sólo existe en macOS**
	// (ADR 0068). Allí la fila elegida es gris —la gramática de macOS 27— y lo que
	// lleva la marca son los iconos. Se mide contra **la fila elegida**, que es el
	// gris más oscuro de la barra y por tanto el peor fondo que le toca.
	//
	// **Y el umbral es 1,6 y no los 3:1 de un objeto gráfico, a propósito.** Dos
	// razones, y la segunda es la que lo sostiene. Una: el oro oscurecido hasta 3:1
	// **se vuelve verde oliva** y deja de parecer la marca —el cliente lo descartó
	// sobre capturas, primero en Apolo y aquí el 2026-11-20—. Dos, y es la que
	// importa: **cada icono lleva su nombre escrito al lado**, así que no es él quien
	// carga el significado; si desapareciera, la fila se seguiría leyendo entera. Eso
	// es lo que lo distingue del foco de un campo o de la barra de acento, que **sí**
	// son la única señal y por eso están ahí arriba a 3:1.
	//
	// Lo que este umbral sí protege: que el oro no se diluya hasta no verse. Si
	// alguien lo sube o lo baja, que sea mirando este comentario.
	if t.Nombre == "macos-claro" || t.Nombre == "macos-oscuro" {
		p = append(p, pareja{t.OroLateral, t.BarraEncima, 1.6, "el icono de la fila elegida en macOS"})
		p = append(p, pareja{t.OroLateral, t.Barra, 1.6, "el icono de una fila cualquiera en macOS"})
	}

	// **La banda de versión nueva** (ADR 0084): texto sobre el oro diluido en el lienzo. En
	// Windows y en GNOME la banda es gris, como la de sus sistemas.
	_, tenue := alfasDe(t)
	banda := diluido(t.Relleno, t.Lienzo, tenue)
	p = append(p,
		pareja{t.Tinta, banda, AANormal, "el texto de la banda de versión nueva"},
		pareja{t.Acento, banda, AANormal, "«Qué cambia» y «Ahora no», en esa banda"},
		pareja{t.SobreAcento, t.Relleno, AANormal, "el número del paso en el que se está"},
	)

	// **El botón que borra algo** (ADR 0082): el rojo del tema sobre el fondo de un botón.
	// No en la base, que no viste `button.peligro`: en oscuro daría 3,67 con el puntero
	// encima, así que quien se lo ponga allí tiene que pasar por aquí.
	if t.Nombre != "claro" && t.Nombre != "oscuro" {
		p = append(p,
			pareja{t.Error, t.Boton, AANormal, "un botón que borra algo"},
			pareja{t.Error, t.BotonEncima, AANormal, "un botón que borra algo, con el puntero encima"},
		)
	}

	// **Los ocho cuadros de la bóveda, uno a uno.**
	//
	// Es el único color propio que hay en una pantalla de trabajo, y entra con la
	// condición de estar medido: la inicial del sitio se lee encima de cada tinte,
	// o el tinte no vale. Un tinte que no cumpla no se «ajusta a ojo», se cambia.
	for i, tinte := range t.TintesDeIcono {
		p = append(p, pareja{
			t.TintaDeIcono, tinte, AANormal,
			fmt.Sprintf("la inicial del sitio sobre el cuadro %d", i+1),
		})
	}

	// Y el propio cuadro contra el fondo de la lista: tiene que verse **que hay un
	// cuadro**, o los de los tintes más pálidos desaparecen sobre el lienzo y la
	// fila se queda con una letra suelta flotando.
	for i, tinte := range t.TintesDeIcono {
		p = append(p, pareja{
			tinte, t.Lienzo, SeNotaElCuadro,
			fmt.Sprintf("el borde del cuadro %d contra la lista", i+1),
		})
	}

	return p
}

// Y se miden **todas las paletas**, no las dos del tema base.
//
// La lista de parejas es una sola —`parejasDe` la devuelve para el tema que se
// le dé— y por eso esto no se vuelve inmantenible al añadir sistemas: cada juego
// de neutros nuevo son las mismas parejas medidas otra vez, no una lista nueva
// que alguien tenga que acordarse de ampliar. Con Windows dentro son el doble de
// medidas; cuando estén los cuatro sistemas, cinco veces.
//
// El nombre del tema entra en el mensaje de error a propósito: un fallo tiene
// que decir **en qué sistema** se queda corto un color.
func TestContrasteDeTodosLosTemas(t *testing.T) {
	for _, tema := range Temas() {
		t.Run(tema.Nombre, func(t *testing.T) {
			for _, p := range parejasDe(tema) {
				ratio := Contraste(p.frente, p.fondo)
				if ratio < p.minimo {
					t.Errorf("MAL  %s sobre %s = %.2f:1, hace falta %.1f:1 — %s",
						p.frente.Hex(), p.fondo.Hex(), ratio, p.minimo, p.proposito)
					continue
				}
				t.Logf("ok   %s sobre %s = %5.2f:1 — %s",
					p.frente.Hex(), p.fondo.Hex(), ratio, p.proposito)
			}
		})
	}
}

// Sobre el oro escribe la piedra, y esto es lo que impide deshacerlo.
//
// El instinto de cualquiera que toque esto es poner texto blanco sobre el botón
// de acción, porque es lo que hacen todos los botones de acción del mundo y es lo
// que hacía éste hasta la 2.11.0. Sobre el oro, el blanco da **1,68:1**.
func TestSobreElOroEscribeLaPiedra(t *testing.T) {
	for _, tm := range Temas() {
		if r := Contraste(tm.SobreAcento, tm.Relleno); r < AANormal {
			t.Errorf("tema %s: el texto del botón de acción da %.2f:1", tm.Nombre, r)
		}
	}

	// El supuesto que sostiene la decisión: el blanco sobre el oro **no llega**.
	// Si algún día llegara sería porque alguien ha cambiado el oro, y entonces
	// habría que volver a mirar de qué color se escribe encima.
	if r := Contraste(blanco, oroMarca); r >= AANormal {
		t.Errorf("el supuesto ha cambiado: blanco sobre el oro da %.2f:1", r)
	}

	// Y el porqué de haber movido la tinta en vez del fondo: ajustar el oro hasta
	// que admita blanco lo deja en un marrón que ya no es la marca.
	if ajustado := RellenoLegible(oroMarca, blanco, AANormal); ajustado == oroMarca {
		t.Error("RellenoLegible no ha tenido que tocar el oro para el blanco; el supuesto ha cambiado")
	} else if r := Contraste(oroMarca, ajustado); r < 1.5 {
		t.Errorf("oscurecer el oro para el blanco lo dejó en %s, que apenas se distingue del oro; se esperaba que se alejara", ajustado.Hex())
	}
}

// El azul del sistema ya no es el acento (ADR 0021), pero su problema sigue
// siendo el porqué de RellenoLegible. Se queda medido para que la función no
// parezca un adorno el día que alguien se pregunte para qué existe.
func TestElAzulDelSistemaSeguiriaSinCumplir(t *testing.T) {
	if r := Contraste(blanco, azulClaro); r >= AANormal {
		t.Errorf("blanco sobre #007aff da %.2f:1: si ahora cumple, RellenoLegible sobra", r)
	}
	if r := Contraste(blanco, RellenoLegible(azulClaro, blanco, AANormal)); r < AANormal {
		t.Errorf("RellenoLegible ya no arregla el azul del sistema: %.2f:1", r)
	}
}

func TestRellenoLegible(t *testing.T) {
	blanco := RGB{255, 255, 255}
	for _, base := range []string{"#007aff", "#0a84ff", "#34c759", "#ff3b30"} {
		fondo := RellenoLegible(MustParseHex(base), blanco, AANormal)
		if r := Contraste(blanco, fondo); r < AANormal {
			t.Errorf("sobre %s ajustado a %s, el blanco da %.2f:1", base, fondo.Hex(), r)
		}
	}

	// El caso que de verdad se usa hoy: el oro con la piedra encima ya cumple, así
	// que la función tiene que devolverlo **sin tocar**. Si empezara a oscurecerlo,
	// el acento se iría apagando sin que nadie lo pidiera.
	if got := RellenoLegible(oroMarca, piedra, AANormal); got != oroMarca {
		t.Errorf("el oro con la piedra encima ya cumple y aun así se ajustó a %s", got.Hex())
	}
}

func TestAcentoLegible(t *testing.T) {
	blanco, negro := RGB{255, 255, 255}, RGB{10, 10, 10}

	casos := []struct {
		acento, fondo RGB
		nombre        string
	}{
		{MustParseHex("#faff69"), blanco, "un amarillo sobre blanco"},
		{MustParseHex("#b1f100"), blanco, "lima de Webcafeína sobre blanco"},
		{rojoSistema, blanco, "el rojo del sistema sobre blanco"},
		{azulClaro, blanco, "el azul del sistema sobre blanco"},
		{MustParseHex("#5a3519"), negro, "marrón de Webcafeína sobre negro"},
		{MustParseHex("#171009"), negro, "tinta de Webcafeína sobre negro"},
	}
	for _, c := range casos {
		got := AcentoLegible(c.acento, c.fondo, AANormal)
		if r := Contraste(got, c.fondo); r < AANormal {
			t.Errorf("%s: AcentoLegible dio %s, que da %.2f:1", c.nombre, got.Hex(), r)
		}
	}
}

// Un color que ya cumple no se toca: corregir de más aguaría la identidad del
// sistema sin motivo.
func TestAcentoLegibleNoTocaLoQueYaCumple(t *testing.T) {
	amarillo := MustParseHex("#faff69")
	if got := AcentoLegible(amarillo, MustParseHex("#0a0a0a"), AANormal); got != amarillo {
		t.Errorf("un amarillo sobre negro ya cumple y lo ha cambiado a %s", got.Hex())
	}
}

func TestLuminanciaRelativa(t *testing.T) {
	casos := []struct {
		hex    string
		quiero float64
	}{
		{"#000000", 0},
		{"#ffffff", 1},
		{"#808080", 0.2159},
	}
	for _, c := range casos {
		got := LuminanciaRelativa(MustParseHex(c.hex))
		if math.Abs(got-c.quiero) > 0.001 {
			t.Errorf("LuminanciaRelativa(%s) = %.4f, quiero %.4f", c.hex, got, c.quiero)
		}
	}

	// Los extremos de la escala, que es donde se ve si la fórmula está bien.
	if r := Contraste(RGB{0, 0, 0}, RGB{255, 255, 255}); math.Abs(r-21) > 0.01 {
		t.Errorf("negro sobre blanco = %.2f:1, tiene que ser 21", r)
	}
}

func TestParseHex(t *testing.T) {
	for _, s := range []string{"#faff69", "faff69", "  #FAFF69  "} {
		if c, err := ParseHex(s); err != nil || c != MustParseHex("#faff69") {
			t.Errorf("ParseHex(%q) = %v, %v", s, c, err)
		}
	}
	for _, s := range []string{"", "#fff", "#gggggg", "faff6"} {
		if _, err := ParseHex(s); err == nil {
			t.Errorf("ParseHex(%q) debería fallar", s)
		}
	}
}

// diluido es lo que se ve al pintar un color translúcido encima de otro.
func diluido(encima, debajo RGB, alfa float64) RGB {
	mezcla := func(a, b uint8) uint8 { return uint8(float64(a)*alfa + float64(b)*(1-alfa) + 0.5) }
	return RGB{mezcla(encima.R, debajo.R), mezcla(encima.G, debajo.G), mezcla(encima.B, debajo.B)}
}
