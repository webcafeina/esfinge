package navegador

import (
	"encoding/json"
	"errors"
	"fmt"
	"net"
	"path/filepath"
	"reflect"
	"slices"
	"sort"
	"strings"
	"testing"
	"time"
)

// bovedaFalsa es una bóveda de mentira con dos cuentas, una de cada sitio.
type bovedaFalsa struct {
	existe, abierta bool
	testigos        map[string]bool
	niega           bool       // la persona dice que no al emparejar
	pedidos         int        // cuántas veces se ha preguntado por un secreto
	portapapeles    string     // lo que Esfinge ha copiado
	escritas        int        // cuántas veces se ha escrito en la bóveda
	ultimoOrigen    string     // con qué origen llegó la última petición de llaves
	vecesDominios   int        // cuántas veces se ha pedido la lista de dominios
	buscadas        int        // cuántas veces se ha buscado en toda la bóveda
	vecesCrear      int        // cuántas veces se ha pedido crear una llave
	noPuedeCrear    bool       // para el caso en que crear no está disponible
	ultimaNueva     LlaveNueva // con qué llegó la última petición de crear
}

func nuevaFalsa() *bovedaFalsa {
	return &bovedaFalsa{existe: true, abierta: true, testigos: map[string]bool{"el-testigo": true}}
}

var lasEntradas = []struct {
	id, titulo, usuario, sitio, secreto, semilla string
}{
	{"1", "Banco", "yo@ejemplo.es", "https://banco.es", "s3cr3t0", "GEZDGNBVGY3TQOJQ"},
	{"2", "Correo", "otro@ejemplo.es", "https://correo.com", "otra clave", ""},
}

func (b *bovedaFalsa) Estado() Estado { return Estado{Existe: b.existe, Abierta: b.abierta} }

func (b *bovedaFalsa) CuentasDe(dominio string) ([]Cuenta, error) {
	var out []Cuenta
	for _, e := range lasEntradas {
		if Encaja(e.sitio, dominio) {
			out = append(out, Cuenta{ID: e.id, Titulo: e.titulo, Usuario: e.usuario})
		}
	}
	return out, nil
}

// Buscar mira en todas las entradas y **no filtra por sitio**, que es justo lo que
// la hace distinta de CuentasDe: devuelve el sitio de cada una para que quien la
// enseñe pueda volver a pedirla con él como origen (ADR 0075).
func (b *bovedaFalsa) Buscar(texto string) ([]Cuenta, error) {
	b.buscadas++
	var out []Cuenta
	for _, e := range lasEntradas {
		if strings.Contains(strings.ToLower(e.titulo+" "+e.usuario+" "+e.sitio), strings.ToLower(texto)) {
			out = append(out, Cuenta{ID: e.id, Titulo: e.titulo, Usuario: e.usuario, Sitio: e.sitio})
		}
	}
	return out, nil
}

func (b *bovedaFalsa) CopiarSecreto(id, dominio string) (Copiado, error) {
	b.pedidos++
	for _, e := range lasEntradas {
		if e.id == id && Encaja(e.sitio, dominio) {
			b.portapapeles = e.secreto
			return Copiado{Portapapeles: 30}, nil
		}
	}
	return Copiado{}, errors.New("Esa entrada no es de ese sitio")
}

func (b *bovedaFalsa) CopiarCodigo(id, dominio string) (Copiado, error) {
	for _, e := range lasEntradas {
		if e.id == id && Encaja(e.sitio, dominio) && e.semilla != "" {
			b.portapapeles = "123456"
			return Copiado{Portapapeles: 30, Quedan: 20}, nil
		}
	}
	return Copiado{}, errors.New("Esa entrada no es de ese sitio")
}

func (b *bovedaFalsa) Rellenar(id, dominio string) (Relleno, error) {
	b.pedidos++
	for _, e := range lasEntradas {
		if e.id == id && Encaja(e.sitio, dominio) {
			return Relleno{Usuario: e.usuario, Secreto: e.secreto}, nil
		}
	}
	return Relleno{}, errors.New("Esa entrada no es de ese sitio")
}

func (b *bovedaFalsa) RellenarCodigo(id, dominio string) (CodigoParaRellenar, error) {
	b.pedidos++
	for _, e := range lasEntradas {
		if e.id == id && Encaja(e.sitio, dominio) && e.semilla != "" {
			return CodigoParaRellenar{Codigo: "123456", Quedan: 20}, nil
		}
	}
	return CodigoParaRellenar{}, errors.New("Esa entrada no es de ese sitio, o no tiene código")
}

func (b *bovedaFalsa) Ofrecer(origen, dominio string, e Envio) (Oferta, error) {
	return Oferta{Accion: OfertaGuardar, Sitio: "banco.es", Titulo: "Banco"}, nil
}

func (b *bovedaFalsa) GuardarCuenta(origen, dominio string, e Envio) (Cuenta, error) {
	b.escritas++
	return Cuenta{Titulo: e.Titulo, Usuario: e.Usuario}, nil
}

func (b *bovedaFalsa) ActualizarCuenta(id, dominio string, e Envio) (Cuenta, error) {
	for _, x := range lasEntradas {
		if x.id == id && Encaja(x.sitio, dominio) {
			b.escritas++
			return Cuenta{ID: x.id}, nil
		}
	}
	return Cuenta{}, errors.New("Esa entrada no es de ese sitio")
}

func (b *bovedaFalsa) NuncaAqui(dominio string) error {
	b.escritas++
	return nil
}

// Las llaves de acceso (ADR 0048). El doble guarda **una sola**, y lo que
// comprueban las pruebas de aquí es el camino del servidor: que el verbo llega con
// el origen que puso el navegador. Quién puede firmar por quién lo decide
// `RPIDPermitido`, y eso tiene su propia tabla en `llaves_test.go`.
func (b *bovedaFalsa) Llaves(origen, rpID string, permitidas []string) ([]LlaveParaElBanner, error) {
	b.ultimoOrigen = origen
	if rpID != "" && RPIDPermitido(rpID, origen) == "" {
		return nil, errors.New("Ese sitio no puede pedir esa llave de acceso")
	}
	if len(permitidas) > 0 && permitidas[0] != "c1" {
		return nil, nil
	}
	return []LlaveParaElBanner{{ID: "l1", Nombre: "yo@ejemplo.com"}}, nil
}

// PuedeCrearLlaves: el doble siempre puede, salvo que se le diga lo contrario. Así lo
// que se prueba del interruptor se prueba donde vive, que es en `internal/app`.
func (b *bovedaFalsa) PuedeCrearLlaves() bool { return !b.noPuedeCrear }

// CrearLlave apunta lo que le llega y cuenta las veces: **es una escritura**, y lo
// que hay que poder comprobar es que no se llama cuando no debe.
func (b *bovedaFalsa) CrearLlave(origen, rpID string, nueva LlaveNueva) (Atestacion, error) {
	b.vecesCrear++
	b.ultimoOrigen = origen
	if RPIDPermitido(rpID, origen) == "" {
		return Atestacion{}, errors.New("Ese sitio no puede crear una llave de acceso para ese dominio")
	}
	b.ultimaNueva = nueva
	return Atestacion{IDCredencial: "c-nueva", DatosDelCliente: nueva.Reto, Objeto: "el-objeto"}, nil
}

// Cuenta las veces, que es lo único que distingue «no me han llamado» de «me han
// llamado y no había nada».
func (b *bovedaFalsa) DominiosConLlave() []string {
	b.vecesDominios++
	return []string{"ejemplo.com"}
}

func (b *bovedaFalsa) FirmarLlave(origen, rpID, id, reto string) (Afirmacion, error) {
	b.ultimoOrigen = origen
	if RPIDPermitido(rpID, origen) == "" || id != "l1" {
		return Afirmacion{}, errors.New("Esa llave no es de este sitio")
	}
	return Afirmacion{IDCredencial: "c1", DatosDelCliente: reto, DatosDelAutenticador: "a", Firma: "f"}, nil
}

func (b *bovedaFalsa) Emparejar(string) (string, error) {
	if b.niega {
		return "", errors.New("No se ha permitido")
	}
	b.testigos["nuevo"] = true
	return "nuevo", nil
}

func (b *bovedaFalsa) Emparejado(t string) bool { return b.testigos[t] }

func pedir(s *Servidor, p Peticion) Respuesta {
	p.Version = VersionDelProtocolo
	return s.Atender(p)
}

// El camino bueno, entero: preguntar qué hay para un sitio y sacar una
// contraseña.
func TestElCaminoDeUnRelleno(t *testing.T) {
	b := nuevaFalsa()
	s := &Servidor{fuente: b}

	r := pedir(s, Peticion{Que: QueEstado})
	if !r.OK || r.Estado == nil || !r.Estado.Abierta {
		t.Fatalf("estado: %+v", r)
	}

	r = pedir(s, Peticion{Que: QueCuentas, Testigo: "el-testigo", Origen: "https://www.banco.es/entrar"})
	if !r.OK || len(r.Cuentas) != 1 || r.Cuentas[0].Titulo != "Banco" {
		t.Fatalf("cuentas: %+v", r)
	}
	// **Y sin secretos.** No hay campo donde meterlos, que es la forma buena de
	// garantizarlo, pero se comprueba sobre el JSON de verdad por si alguien añade
	// uno algún día.
	crudo, _ := json.Marshal(r)
	if strings.Contains(string(crudo), "s3cr3t0") {
		t.Errorf("la lista de cuentas lleva la contraseña dentro: %s", crudo)
	}

	// **Copia Esfinge, y por el canal no vuelve el secreto**: solo cuánto tardará
	// en borrarse del portapapeles. Es lo que hace que en esta entrega no salga
	// ni un secreto hacia el navegador.
	r = pedir(s, Peticion{Que: QueCopiarSecreto, Testigo: "el-testigo", ID: "1", Origen: "https://banco.es"})
	if !r.OK || r.Copiado == nil || r.Copiado.Portapapeles != 30 {
		t.Fatalf("copiar la contraseña: %+v", r)
	}
	if b.portapapeles != "s3cr3t0" {
		t.Errorf("no ha copiado la contraseña: %q", b.portapapeles)
	}
	if crudo, _ := json.Marshal(r); strings.Contains(string(crudo), "s3cr3t0") {
		t.Errorf("la contraseña ha vuelto por el canal: %s", crudo)
	}

	r = pedir(s, Peticion{Que: QueCopiarCodigo, Testigo: "el-testigo", ID: "1", Origen: "https://banco.es"})
	if !r.OK || r.Copiado == nil || r.Copiado.Quedan != 20 {
		t.Fatalf("copiar el código: %+v", r)
	}
	if b.portapapeles != "123456" {
		t.Errorf("no ha copiado el código: %q", b.portapapeles)
	}
	if crudo, _ := json.Marshal(r); strings.Contains(string(crudo), "123456") {
		t.Errorf("el código ha vuelto por el canal: %s", crudo)
	}
}

// **La prueba que más vale de este fichero.** Cada uno de estos es una forma de
// sacarle a la bóveda algo que no toca, y todos tienen que fallar por el motivo
// que les corresponde: si uno falla por el motivo equivocado, el día que se
// arregle otra cosa dejará de fallar.
func TestLoQueElNavegadorNoPuedeConseguir(t *testing.T) {
	casos := []struct {
		nombre string
		p      Peticion
		motivo string
	}{
		{
			"sin haber emparejado",
			Peticion{Que: QueCuentas, Origen: "https://banco.es"},
			MotivoSinEmparejar,
		},
		{
			"con un testigo inventado",
			Peticion{Que: QueCuentas, Testigo: "me lo he inventado", Origen: "https://banco.es"},
			MotivoSinEmparejar,
		},
		{
			"pidiendo una contraseña sin decir de qué sitio",
			Peticion{Que: QueCopiarSecreto, Testigo: "el-testigo", ID: "1"},
			MotivoOrigenInvalido,
		},
		{
			"pidiendo la contraseña del banco desde otro sitio",
			Peticion{Que: QueCopiarSecreto, Testigo: "el-testigo", ID: "1", Origen: "https://malo.com"},
			MotivoNoEncaja,
		},
		{
			"pidiendo la contraseña del banco desde un dominio que se le parece",
			Peticion{Que: QueCopiarSecreto, Testigo: "el-testigo", ID: "1", Origen: "https://banco.es.malo.com"},
			MotivoNoEncaja,
		},
		{
			"pidiendo el código de un solo uso desde otro sitio",
			Peticion{Que: QueCopiarCodigo, Testigo: "el-testigo", ID: "1", Origen: "https://malo.com"},
			MotivoNoEncaja,
		},
		{
			"sobre texto claro",
			Peticion{Que: QueCuentas, Testigo: "el-testigo", Origen: "http://banco.es"},
			MotivoOrigenInvalido,
		},
		{
			"pidiendo algo que no existe",
			Peticion{Que: "dame la bóveda entera", Testigo: "el-testigo", Origen: "https://banco.es"},
			MotivoNoEntiendo,
		},
	}

	for _, c := range casos {
		t.Run(c.nombre, func(t *testing.T) {
			b := nuevaFalsa()
			s := &Servidor{fuente: b}
			r := pedir(s, c.p)
			if r.OK {
				t.Fatalf("ha funcionado, y no debería: %+v", r)
			}
			if r.Motivo != c.motivo {
				t.Errorf("falla por «%s» y debería fallar por «%s»", r.Motivo, c.motivo)
			}
			if r.Copiado != nil || len(r.Cuentas) > 0 {
				t.Errorf("ha soltado algo por el camino: %+v", r)
			}
		})
	}
}

// Una versión que no se entiende se dice, no se adivina. La extensión se
// actualiza por la tienda y la aplicación empujando una etiqueta: van a estar
// descompasadas casi siempre.
func TestUnaVersionQueNoSeEntiende(t *testing.T) {
	s := &Servidor{fuente: nuevaFalsa()}
	for _, v := range []int{0, 2, 99} {
		r := s.Atender(Peticion{Version: v, Que: QueEstado})
		if r.OK || r.Motivo != MotivoNoEntiendo {
			t.Errorf("con versión %d: %+v", v, r)
		}
	}
}

// Con la bóveda cerrada **no sale ni un título**, y se dice cuál de los dos casos
// es: no es lo mismo «no hay bóveda» que «está cerrada», y el arreglo tampoco.
func TestConLaBovedaCerradaNoSaleNada(t *testing.T) {
	b := nuevaFalsa()
	b.abierta = false
	s := &Servidor{fuente: b}

	r := pedir(s, Peticion{Que: QueCuentas, Testigo: "el-testigo", Origen: "https://banco.es"})
	if r.OK || r.Motivo != MotivoCerrada {
		t.Errorf("cerrada: %+v", r)
	}
	if len(r.Cuentas) > 0 {
		t.Error("ha enseñado cuentas con la bóveda cerrada")
	}

	b.existe = false
	r = pedir(s, Peticion{Que: QueCuentas, Testigo: "el-testigo", Origen: "https://banco.es"})
	if r.OK || r.Motivo != MotivoSinBoveda {
		t.Errorf("sin bóveda: %+v", r)
	}

	// Y el estado sí se contesta: es lo que la extensión necesita para saber qué
	// enseñar, y no dice nada de dentro.
	if r := pedir(s, Peticion{Que: QueEstado}); !r.OK {
		t.Errorf("el estado tiene que contestarse siempre: %+v", r)
	}
}

// **El límite existe por la enumeración**: preguntar por las cuentas de un
// dominio no devuelve secretos, pero con un diccionario de dominios se
// reconstruye la lista entera de sitios de la bóveda, que es justo lo que se
// cifra en el disco.
//
// **Y se prueba abriendo una conexión por pregunta**, que es el camino de verdad
// y no el cómodo. La versión anterior de esta prueba le pasaba un contador hecho
// a mano a sesenta llamadas seguidas; en producción ese contador vivía **en la
// conexión** y la extensión abre **una por petición**, así que el freno no
// frenaba nada y esto seguía en verde. Es la misma familia de fallo que los
// iconos, y la regla es la misma: lo que hay que ejercitar es lo que hace la
// extensión, no lo que es cómodo llamar.
func TestNoSePuedeEnumerarLaBovedaAPreguntas(t *testing.T) {
	ruta := filepath.Join(t.TempDir(), "puente.sock")
	s, err := Servir(ruta, nuevaFalsa())
	if err != nil {
		t.Fatal(err)
	}
	defer s.Parar()

	// Cada vuelta es lo que hace la extensión: puerto nuevo, una pregunta, adiós.
	unaPregunta := func() Respuesta {
		conn, err := net.Dial("unix", ruta)
		if err != nil {
			t.Fatal(err)
		}
		defer conn.Close()
		if err := json.NewEncoder(conn).Encode(Peticion{
			Version: VersionDelProtocolo, Que: QueCuentas,
			Testigo: "el-testigo", Origen: "https://banco.es",
		}); err != nil {
			t.Fatal(err)
		}
		var r Respuesta
		if err := json.NewDecoder(conn).Decode(&r); err != nil {
			t.Fatal(err)
		}
		return r
	}

	corta := 0
	for i := 0; i < preguntasPorMinuto+10; i++ {
		if r := unaPregunta(); !r.OK && r.Motivo == MotivoDemasiado {
			corta++
		}
	}
	if corta != 10 {
		t.Errorf("ha cortado %d veces de 10: una conexión por pregunta esquiva el freno", corta)
	}

	// Y pasada la ventana se vuelve a contestar: es un freno, no un castigo.
	s.frenos.preguntas.desde = time.Now().Add(-2 * ventanaDeCuenta)
	if r := unaPregunta(); !r.OK {
		t.Errorf("sigue cortando pasada la ventana: %+v", r)
	}
}

// Rellenar tiene su propio freno, más estrecho: preguntar de más enseña una
// lista, rellenar de más entrega contraseñas.
func TestRellenarTieneSuPropioFreno(t *testing.T) {
	s := &Servidor{fuente: nuevaFalsa(), frenos: nuevosFrenos()}
	uno := Peticion{
		Version: VersionDelProtocolo, Que: QueRellenar,
		Testigo: "el-testigo", ID: "1", Origen: "https://banco.es",
	}

	for i := 0; i < rellenosPorMinuto; i++ {
		if r := s.Atender(uno); !r.OK {
			t.Fatalf("el relleno %d ya cortaba: %+v", i, r)
		}
	}
	if r := s.Atender(uno); r.OK || r.Motivo != MotivoDemasiado {
		t.Errorf("el freno de rellenar no corta: %+v", r)
	}
	// Y corta **antes** que el de preguntar, que es lo que significa «más
	// estrecho»: si fuera al revés, este número no valdría para nada.
	if rellenosPorMinuto >= preguntasPorMinuto {
		t.Errorf("rellenar (%d) no es más estrecho que preguntar (%d)",
			rellenosPorMinuto, preguntasPorMinuto)
	}
}

// El verbo que sí entrega un secreto: que salga cuando toca, y que **no salga**
// cuando la entrada es de otro sitio, con el identificador correcto en la mano.
func TestRellenarSoloEntregaLoDeEseSitio(t *testing.T) {
	s := &Servidor{fuente: nuevaFalsa()}

	r := pedir(s, Peticion{
		Que: QueRellenar, Testigo: "el-testigo", ID: "1", Origen: "https://www.banco.es/entrar",
	})
	if !r.OK || r.Relleno == nil {
		t.Fatalf("no ha rellenado: %+v", r)
	}
	if r.Relleno.Usuario != "yo@ejemplo.es" || r.Relleno.Secreto != "s3cr3t0" {
		t.Errorf("relleno raro: %+v", r.Relleno)
	}

	// **La entrada del banco, pedida desde otro sitio.** Es el ataque de una sola
	// línea si esta comprobación no estuviera, porque los identificadores se
	// enumeran preguntando por cuentas.
	r = pedir(s, Peticion{
		Que: QueRellenar, Testigo: "el-testigo", ID: "1", Origen: "https://correo.com",
	})
	if r.OK || r.Relleno != nil {
		t.Fatalf("ha entregado la contraseña del banco a otro sitio: %+v", r)
	}

	// Sin testigo no se llega ni a preguntar.
	r = pedir(s, Peticion{Que: QueRellenar, ID: "1", Origen: "https://banco.es"})
	if r.OK || r.Motivo != MotivoSinEmparejar {
		t.Errorf("sin emparejar ha contestado: %+v", r)
	}

	// Y sobre http no se rellena, que es lo mismo que ya valía para copiar.
	r = pedir(s, Peticion{
		Que: QueRellenar, Testigo: "el-testigo", ID: "1", Origen: "http://banco.es",
	})
	if r.OK || r.Motivo != MotivoOrigenInvalido {
		t.Errorf("ha rellenado sobre http: %+v", r)
	}
}

// El emparejamiento lo contesta una persona, y si dice que no, no hay testigo.
func TestElEmparejamientoLoDecideUnaPersona(t *testing.T) {
	b := nuevaFalsa()
	b.niega = true
	s := &Servidor{fuente: b}

	r := pedir(s, Peticion{Que: QueEmparejar, Quien: "Chrome"})
	if r.OK || r.Motivo != MotivoSinEmparejar || r.Testigo != "" {
		t.Fatalf("con un «no» ha salido: %+v", r)
	}

	b.niega = false
	r = pedir(s, Peticion{Que: QueEmparejar, Quien: "Chrome"})
	if !r.OK || r.Testigo == "" {
		t.Fatalf("con un «sí» no ha salido testigo: %+v", r)
	}
	// Y ese testigo ya vale.
	if r := pedir(s, Peticion{
		Que: QueCuentas, Testigo: r.Testigo, Origen: "https://banco.es",
	}); !r.OK {
		t.Errorf("el testigo recién dado no vale: %+v", r)
	}
}

// La tubería entera, por un socket de verdad: es la prueba que este proyecto ya
// sabe que se le olvida, y la que habría cazado los dos fallos de los iconos.
func TestLaConversacionPorElSocketDeVerdad(t *testing.T) {
	ruta := filepath.Join(t.TempDir(), "puente.sock")
	s, err := Servir(ruta, nuevaFalsa())
	if err != nil {
		t.Fatal(err)
	}
	defer s.Parar()

	conn, err := net.Dial("unix", ruta)
	if err != nil {
		t.Fatal(err)
	}
	defer conn.Close()

	enc := json.NewEncoder(conn)
	dec := json.NewDecoder(conn)

	// Dos preguntas por la misma conexión, que es como habla una extensión.
	for _, p := range []Peticion{
		{Version: VersionDelProtocolo, Que: QueEstado},
		{Version: VersionDelProtocolo, Que: QueCuentas, Testigo: "el-testigo", Origen: "https://banco.es"},
	} {
		if err := enc.Encode(p); err != nil {
			t.Fatal(err)
		}
		var r Respuesta
		if err := dec.Decode(&r); err != nil {
			t.Fatal(err)
		}
		if !r.OK {
			t.Fatalf("«%s» ha fallado: %+v", p.Que, r)
		}
	}

	// Y al parar, el fichero del socket se va: dejarlo detrás impide arrancar la
	// próxima vez.
	if err := s.Parar(); err != nil {
		t.Fatal(err)
	}
	if _, err := net.Dial("unix", ruta); err == nil {
		t.Error("sigue contestando después de parar")
	}
}

// Dos Esfinges no pueden escuchar en el mismo sitio, y el segundo tiene que
// decirlo en vez de quitarle el canal al primero.
func TestDosEsfingesNoSePisan(t *testing.T) {
	ruta := filepath.Join(t.TempDir(), "puente.sock")
	uno, err := Servir(ruta, nuevaFalsa())
	if err != nil {
		t.Fatal(err)
	}
	defer uno.Parar()

	if _, err := Servir(ruta, nuevaFalsa()); err == nil {
		t.Fatal("el segundo ha escuchado encima del primero")
	} else if !strings.Contains(err.Error(), "otro Esfinge") {
		t.Errorf("no dice qué pasa: %v", err)
	}

	// Y el primero sigue vivo.
	c, err := net.Dial("unix", ruta)
	if err != nil {
		t.Fatalf("le han quitado el canal al primero: %v", err)
	}
	c.Close()
}

// Un socket que quedó de un cierre sucio no puede impedir arrancar para siempre.
func TestUnSocketHuerfanoNoBloqueaParaSiempre(t *testing.T) {
	ruta := filepath.Join(t.TempDir(), "puente.sock")
	uno, err := Servir(ruta, nuevaFalsa())
	if err != nil {
		t.Fatal(err)
	}
	// Se cierra el oyente **sin limpiar**, que es lo que pasa cuando el proceso
	// muere de golpe: el fichero se queda ahí.
	uno.oyente.Close()

	dos, err := Servir(ruta, nuevaFalsa())
	if err != nil {
		t.Fatalf("un socket huérfano ha dejado a Esfinge sin canal: %v", err)
	}
	dos.Parar()
}

// La lista de lo que se puede pedir se mantiene a mano, como la del puente con la
// ventana. Esta prueba es lo que obliga a que añadir un verbo sea una decisión.
func TestLoQueSePuedePedirEstaEnLaLista(t *testing.T) {
	s := &Servidor{fuente: nuevaFalsa()}

	var contestados []string
	for _, que := range append([]string{}, LoQueSePuedePedir...) {
		r := s.Atender(Peticion{
			Version: VersionDelProtocolo, Que: que,
			Testigo: "el-testigo", Origen: "https://banco.es", ID: "1", Quien: "Chrome",
		})
		if r.Motivo == MotivoNoEntiendo {
			t.Errorf("«%s» está en la lista y el servidor no lo conoce", que)
			continue
		}
		contestados = append(contestados, que)
	}

	esperados := append([]string{}, LoQueSePuedePedir...)
	sort.Strings(esperados)
	sort.Strings(contestados)
	if !reflect.DeepEqual(esperados, contestados) {
		t.Errorf("contestados %v, en la lista %v", contestados, esperados)
	}
}

// El código para rellenar sale solo en su sitio, solo de una entrada con semilla,
// y **gasta del mismo freno que rellenar la contraseña**: los dos juntos son la
// cuenta entera, así que no pueden tener dos márgenes.
func TestRellenarElCodigoSoloEnSuSitioYConElMismoFreno(t *testing.T) {
	s := &Servidor{fuente: nuevaFalsa(), frenos: nuevosFrenos()}
	pide := func(que, id, origen string) Respuesta {
		return s.Atender(Peticion{
			Version: VersionDelProtocolo, Que: que,
			Testigo: "el-testigo", ID: id, Origen: origen,
		})
	}

	r := pide(QueRellenarCodigo, "1", "https://www.banco.es/verificar")
	if !r.OK || r.Codigo == nil || r.Codigo.Codigo != "123456" || r.Codigo.Quedan != 20 {
		t.Fatalf("no ha dado el código: %+v", r)
	}
	if r := pide(QueRellenarCodigo, "1", "https://correo.com"); r.OK || r.Codigo != nil {
		t.Fatalf("ha dado el código del banco a otro sitio: %+v", r)
	}
	if r := pide(QueRellenarCodigo, "2", "https://correo.com"); r.OK || r.Codigo != nil {
		t.Errorf("una entrada sin semilla ha dado un código: %+v", r)
	}

	// Se gasta el freno rellenando contraseñas, y el código ya no sale.
	for i := 0; i < rellenosPorMinuto; i++ {
		pide(QueRellenar, "1", "https://banco.es")
	}
	if r := pide(QueRellenarCodigo, "1", "https://banco.es"); r.OK || r.Motivo != MotivoDemasiado {
		t.Errorf("rellenar el código tiene un freno aparte del de la contraseña: %+v", r)
	}
}

// **Escribir tiene su propio freno**, más estrecho que el de rellenar: un programa
// que guardara sin parar llenaría la bóveda de cuentas falsas. Y lo gastan los tres
// verbos que escriben, no uno cada uno.
func TestEscribirEnLaBovedaTieneSuPropioFreno(t *testing.T) {
	b := nuevaFalsa()
	s := &Servidor{fuente: b, frenos: nuevosFrenos()}
	pide := func(que string) Respuesta {
		return s.Atender(Peticion{
			Version: VersionDelProtocolo, Que: que, Testigo: "el-testigo",
			ID: "1", Origen: "https://banco.es", Secreto: "nueva", Usuario: "yo",
		})
	}
	verbos := []string{QueGuardarCuenta, QueActualizarCuenta, QueNuncaAqui}
	for i := 0; i < escriturasPorMinuto; i++ {
		if r := pide(verbos[i%len(verbos)]); !r.OK {
			t.Fatalf("la escritura %d ya cortaba: %+v", i, r)
		}
	}
	if r := pide(QueGuardarCuenta); r.OK || r.Motivo != MotivoDemasiado {
		t.Errorf("el freno de escribir no corta: %+v", r)
	}
	// Y preguntar qué ofrecer no gasta de él: no escribe.
	if r := pide(QueOfrecer); !r.OK {
		t.Errorf("ofrecer gasta del freno de escribir: %+v", r)
	}
	if escriturasPorMinuto >= rellenosPorMinuto {
		t.Errorf("escribir (%d) no es más estrecho que rellenar (%d)", escriturasPorMinuto, rellenosPorMinuto)
	}
}

// Con la bóveda cerrada, ni se ofrece ni se escribe, y se dice por qué: la tarjeta
// enseña «abre la bóveda».
func TestConLaBovedaCerradaNoSeOfreceNiSeEscribe(t *testing.T) {
	b := nuevaFalsa()
	b.abierta = false
	s := &Servidor{fuente: b}
	for _, que := range []string{QueOfrecer, QueGuardarCuenta, QueActualizarCuenta, QueNuncaAqui} {
		r := pedir(s, Peticion{Que: que, Testigo: "el-testigo", ID: "1", Origen: "https://banco.es", Secreto: "x"})
		if r.OK || r.Motivo != MotivoCerrada {
			t.Errorf("«%s» con la bóveda cerrada: %+v", que, r)
		}
	}
	if b.escritas != 0 {
		t.Errorf("se ha escrito con la bóveda cerrada %d veces", b.escritas)
	}
}

// Actualizar una entrada desde un sitio que no es el suyo falla, con el
// identificador correcto en la mano. Es la misma regla que rellenar.
func TestActualizarSoloDesdeSuSitio(t *testing.T) {
	b := nuevaFalsa()
	s := &Servidor{fuente: b}
	r := pedir(s, Peticion{Que: QueActualizarCuenta, Testigo: "el-testigo", ID: "1", Origen: "https://correo.com", Secreto: "x"})
	if r.OK || b.escritas != 0 {
		t.Errorf("ha actualizado la cuenta del banco desde otro sitio: %+v", r)
	}
	// Y sobre http tampoco llega a la bóveda.
	r = pedir(s, Peticion{Que: QueGuardarCuenta, Testigo: "el-testigo", Origen: "http://banco.es", Secreto: "x"})
	if r.OK || r.Motivo != MotivoOrigenInvalido || b.escritas != 0 {
		t.Errorf("ha guardado sobre http: %+v", r)
	}
}

// **Las llaves de acceso no pasan por el dominio registrable** (ADR 0048), y eso es
// lo que hay que ver aquí: todo lo demás del canal compara dominio contra dominio
// —`mail.google.com` y `accounts.google.com` son «el mismo sitio»—, y para firmar
// eso es demasiado ancho. Lo decide `RPIDPermitido` con **el origen que puso el
// navegador**, que es el que llega hasta la fuente sin tocar.
func TestLasLlavesLleganConElOrigenDelNavegador(t *testing.T) {
	b := nuevaFalsa()
	s := Servidor{fuente: b}

	r := s.Atender(Peticion{Version: VersionDelProtocolo, Que: QueLlaves,
		Origen: "https://github.com/login", RPID: "github.com", Testigo: "el-testigo"})
	if !r.OK || len(r.Llaves) != 1 {
		t.Fatalf("no ha contestado con la llave: %+v", r)
	}
	if b.ultimoOrigen != "https://github.com/login" {
		t.Errorf("a la fuente le ha llegado el origen %q, y tiene que llegar entero", b.ultimoOrigen)
	}
	// **Y lo que sale es lo que se enseña, y nada más.** Ni el identificador de
	// credencial ni el de usuario: no hacen falta para elegir.
	if r.Llaves[0].ID == "" || r.Llaves[0].Nombre == "" {
		t.Errorf("la llave sale sin nada por lo que reconocerla: %+v", r.Llaves[0])
	}

	// Un sitio pidiendo la llave de otro no pasa, ni para listar ni para firmar.
	for _, c := range []struct{ origen, rpID string }{
		{"https://malo.com/", "github.com"},
		{"https://github.com.malo.com/", "github.com"},
		{"https://malogithub.com/", "github.com"},
	} {
		listar := s.Atender(Peticion{Version: VersionDelProtocolo, Que: QueLlaves,
			Origen: c.origen, RPID: c.rpID, Testigo: "el-testigo"})
		if listar.OK {
			t.Errorf("listar desde %q pidiendo %q ha contestado que sí", c.origen, c.rpID)
		}
		firmar := s.Atender(Peticion{Version: VersionDelProtocolo, Que: QueFirmarLlave,
			Origen: c.origen, RPID: c.rpID, ID: "l1", Reto: "AAAA", Testigo: "el-testigo"})
		if firmar.OK {
			t.Errorf("firmar desde %q pidiendo %q ha contestado que sí", c.origen, c.rpID)
		}
	}

	// Y firmar contesta la afirmación, **sin nada de la clave dentro**.
	f := s.Atender(Peticion{Version: VersionDelProtocolo, Que: QueFirmarLlave,
		Origen: "https://github.com/login", RPID: "github.com", ID: "l1", Reto: "cmV0bw", Testigo: "el-testigo"})
	if !f.OK || f.Afirmacion == nil || f.Afirmacion.IDCredencial != "c1" {
		t.Fatalf("no ha firmado: %+v", f)
	}
}

// La lista de dominios viaja **solo en la pregunta de antes de que el sitio hable**
// (ADR 0048).
//
// Es la que el guion de la página hace una vez al cargar, y la que le permite saber
// con la bóveda cerrada si aquí hay algo. En la de firmar no tiene nada que hacer: el
// sitio ya está dicho, y mandarla sería repetir la lista entera de la bóveda en cada
// firma. Las dos mitades hacen falta, y por eso se miran las dos: quitar la
// condición pone en rojo la segunda, y quitar la llamada, la primera.
func TestLaListaDeDominiosSoloVaEnLaPreguntaDeAntes(t *testing.T) {
	b := nuevaFalsa()
	s := Servidor{fuente: b}

	sin := s.Atender(Peticion{Version: VersionDelProtocolo, Que: QueLlaves,
		Origen: "https://ejemplo.com/entrar", Testigo: "el-testigo"})
	if !sin.OK {
		t.Fatalf("no ha contestado: %+v", sin)
	}
	if len(sin.Dominios) != 1 || sin.Dominios[0] != "ejemplo.com" {
		t.Errorf("sin rpId tienen que venir los dominios, y han venido %v", sin.Dominios)
	}
	if b.vecesDominios != 1 {
		t.Errorf("la lista se ha pedido %d veces y tenía que pedirse una", b.vecesDominios)
	}

	con := s.Atender(Peticion{Version: VersionDelProtocolo, Que: QueLlaves,
		Origen: "https://ejemplo.com/entrar", RPID: "ejemplo.com", Testigo: "el-testigo"})
	if !con.OK {
		t.Fatalf("no ha contestado: %+v", con)
	}
	if len(con.Dominios) != 0 {
		t.Errorf("con rpId no tienen que venir los dominios, y han venido %v", con.Dominios)
	}
	if b.vecesDominios != 1 {
		t.Errorf("la lista se ha pedido %d veces; con rpId no se pide", b.vecesDominios)
	}
}

// **Y están en la lista blanca**, que es lo que hace que añadir un verbo sea una
// decisión y no el efecto de haber escrito un `case` más.
func TestLosVerbosDeLasLlavesEstanEnLaLista(t *testing.T) {
	for _, q := range []string{QueLlaves, QueFirmarLlave, QueCrearLlave} {
		if !slices.Contains(LoQueSePuedePedir, q) {
			t.Errorf("%q se atiende y no está en LoQueSePuedePedir", q)
		}
	}
}

// **Crear una llave gasta del freno de escrituras, no del de preguntas** (ADR 0048,
// P3), y eso es lo que hay que comprobar aquí y no en la fuente.
//
// Es la escritura más cara que el navegador puede pedir: cada una deja en la bóveda
// una credencial nueva y la registra en un sitio. Si contara como pregunta, el tope
// sería el de sesenta por minuto, que para esto es no tener ninguno.
//
// Se mira también que **lo que el sitio dice llega entero** a la fuente: el `user.id`
// son bytes opacos que hay que devolver tal cual al firmar, y perderlos por el camino
// daría una llave que el sitio no reconoce como de esa cuenta.
func TestCrearUnaLlaveEsUnaEscritura(t *testing.T) {
	if !esEscritura(QueCrearLlave) {
		t.Error("crear una llave no cuenta como escritura, así que gasta del freno equivocado")
	}

	b := nuevaFalsa()
	s := Servidor{fuente: b}
	r := s.Atender(Peticion{Version: VersionDelProtocolo, Que: QueCrearLlave,
		Origen: "https://github.com/registro", RPID: "github.com", Testigo: "el-testigo",
		Usuario: "yo@ejemplo.com", IDUsuario: "dXN1YXJpbw", Titulo: "GitHub",
		Reto: "cmV0bw", Algoritmos: []int{-7}})
	if !r.OK || r.Atestacion == nil {
		t.Fatalf("no ha creado la llave: %+v", r)
	}
	if b.ultimaNueva.IDUsuario != "dXN1YXJpbw" || b.ultimaNueva.Usuario != "yo@ejemplo.com" ||
		b.ultimaNueva.Titulo != "GitHub" || b.ultimaNueva.Reto != "cmV0bw" ||
		len(b.ultimaNueva.Algoritmos) != 1 {
		t.Errorf("a la fuente no le ha llegado entero lo que dijo el sitio: %+v", b.ultimaNueva)
	}

	// **Y un sitio pidiendo para otro dominio no llega a escribir.** Se cuentan las
	// veces: comprobar solo que contesta que no pasaría en verde si la comprobación
	// viviera después de haber guardado.
	antes := b.vecesCrear
	mal := s.Atender(Peticion{Version: VersionDelProtocolo, Que: QueCrearLlave,
		Origen: "https://malo.com/", RPID: "github.com", Testigo: "el-testigo", Reto: "cmV0bw"})
	if mal.OK {
		t.Error("ha dejado crear una llave de github.com desde malo.com")
	}
	if b.vecesCrear != antes+1 {
		t.Errorf("la fuente se ha llamado %d veces más de lo esperado", b.vecesCrear-antes-1)
	}
}

// El camino entero del buscador (ADR 0075): se busca algo de **otro** sitio, y lo
// que se encuentra se puede copiar.
//
// **Lo que de verdad prueba esto no es que encuentre**, que es lo fácil: es que
// copiar un resultado de otro sitio funcione **sin relajar ninguna comprobación de
// origen**. El panel vuelve a llamar con el sitio que el propio buscador le ha
// dado, y `copiar-secreto` se queda exactamente como estaba. Si alguien quita el
// `Sitio` de la respuesta, esto se cae: no habría con qué volver a pedirla.
func TestElCaminoDelBuscador(t *testing.T) {
	b := nuevaFalsa()
	s := &Servidor{fuente: b}

	// Estando en un sitio, se busca algo que no es de ese sitio.
	r := pedir(s, Peticion{
		Que: QueBuscar, Testigo: "el-testigo", Texto: "correo",
		Origen: "https://www.banco.es/entrar",
	})
	if !r.OK || len(r.Cuentas) != 1 || r.Cuentas[0].Titulo != "Correo" {
		t.Fatalf("buscar: %+v", r)
	}
	if r.Cuentas[0].Sitio != "https://correo.com" {
		t.Fatalf("el resultado no trae su sitio, así que no se puede volver a pedir: %+v", r.Cuentas[0])
	}
	// Y sin secretos, igual que `cuentas`.
	crudo, _ := json.Marshal(r)
	if strings.Contains(string(crudo), "otra clave") {
		t.Errorf("el buscador devuelve la contraseña dentro: %s", crudo)
	}

	// Con el sitio que ha dicho el buscador, copiar funciona. **Éste es el punto.**
	r = pedir(s, Peticion{
		Que: QueCopiarSecreto, Testigo: "el-testigo",
		ID: r.Cuentas[0].ID, Origen: r.Cuentas[0].Sitio,
	})
	if !r.OK {
		t.Fatalf("copiar lo que el buscador encontró: %+v", r)
	}
	if b.portapapeles != "otra clave" {
		t.Errorf("portapapeles = %q", b.portapapeles)
	}

	// Y lo que sigue sin poder pasar: rellenar en el sitio donde estás una cuenta
	// de otro. No hace falta una guarda nueva —la de siempre lo impide—, y esta
	// línea existe para que se note si alguien la quita.
	r = pedir(s, Peticion{
		Que: QueRellenar, Testigo: "el-testigo", ID: "2",
		Origen: "https://www.banco.es/entrar",
	})
	if r.OK {
		t.Error("ha rellenado en banco.es una cuenta de correo.com")
	}
}

// Buscar **no exige origen**, que es lo que lo hace útil justo donde más se quiere:
// una pestaña en blanco, donde no hay dirección que valga.
func TestBuscarNoExigeOrigen(t *testing.T) {
	s := &Servidor{fuente: nuevaFalsa()}
	r := pedir(s, Peticion{Que: QueBuscar, Testigo: "el-testigo", Texto: "banco"})
	if !r.OK || len(r.Cuentas) != 1 {
		t.Fatalf("buscar sin origen: %+v", r)
	}
	// Pero sí testigo: es lo único que no se relaja.
	if r2 := pedir(s, Peticion{Que: QueBuscar, Texto: "banco"}); r2.OK {
		t.Error("ha buscado sin estar emparejado")
	}
}

// Lo que acota el daño, junto: sin estas tres, buscar es volcar la bóveda.
func TestBuscarEstaAcotado(t *testing.T) {
	// **Una letra no es una búsqueda, es un volcado en veintisiete peticiones.**
	s := &Servidor{fuente: nuevaFalsa()}
	if r := pedir(s, Peticion{Que: QueBuscar, Testigo: "el-testigo", Texto: "b"}); r.OK {
		t.Error("ha buscado con una sola letra")
	}
	// Y los espacios no cuentan como letras.
	if r := pedir(s, Peticion{Que: QueBuscar, Testigo: "el-testigo", Texto: " b "}); r.OK {
		t.Error("ha buscado con una letra y espacios alrededor")
	}

	// **El tope de resultados**, y el número va **escrito y no leído de la
	// constante**. La primera versión decía `cuantas: TopeDeResultados + 5` y
	// comparaba contra `TopeDeResultados`: los dos lados salían del mismo sitio, así
	// que subir la constante a 9999 movía la bóveda falsa con ella y **la prueba
	// pasaba en verde** — comprobado mutándola. Es la trampa de la casa, la de
	// comparar algo consigo mismo. Si el tope se cambia a propósito, este 20 se
	// cambia a mano, que es lo que lo convierte en una decisión.
	muchas := &falsaConMuchas{bovedaFalsa: nuevaFalsa(), cuantas: 50}
	s = &Servidor{fuente: muchas}
	r := pedir(s, Peticion{Que: QueBuscar, Testigo: "el-testigo", Texto: "cuenta"})
	if !r.OK || len(r.Cuentas) != 20 {
		t.Fatalf("tope: salieron %d de 20, con %d en la bóveda", len(r.Cuentas), muchas.cuantas)
	}

	// **Y su propio freno, más estrecho que el de preguntar.** Se gastan las
	// búsquedas y se comprueba que `cuentas` sigue contestando: si buscar gastara
	// del freno general, esta línea se caería y el fallo sería del tamaño
	// equivocado —se quedaría sin panel quien sólo ha buscado—.
	s = &Servidor{fuente: nuevaFalsa(), frenos: nuevosFrenos()}
	for i := 0; i < busquedasPorMinuto; i++ {
		if r := pedir(s, Peticion{Que: QueBuscar, Testigo: "el-testigo", Texto: "banco"}); !r.OK {
			t.Fatalf("la búsqueda %d ya no cabe: %+v", i, r)
		}
	}
	if r := pedir(s, Peticion{Que: QueBuscar, Testigo: "el-testigo", Texto: "banco"}); r.OK {
		t.Error("ha buscado por encima de su freno")
	}
	if r := pedir(s, Peticion{
		Que: QueCuentas, Testigo: "el-testigo", Origen: "https://www.banco.es/x",
	}); !r.OK {
		t.Errorf("gastar las búsquedas ha dejado sin panel: %+v", r)
	}
}

// falsaConMuchas tiene más entradas que el tope, para poder verlo.
type falsaConMuchas struct {
	*bovedaFalsa
	cuantas int
}

func (b *falsaConMuchas) Buscar(string) ([]Cuenta, error) {
	var out []Cuenta
	for i := 0; i < b.cuantas; i++ {
		out = append(out, Cuenta{ID: fmt.Sprint(i), Titulo: "Cuenta", Sitio: "https://ejemplo.com"})
	}
	return out, nil
}
