package app

import (
	"crypto/rand"
	"encoding/hex"
	"encoding/json"
	"errors"
	"net/url"
	"os"
	"path/filepath"
	"slices"
	"sort"
	"strings"
	"sync"
	"time"

	"github.com/webcafeina/esfinge/internal/boveda"
	"github.com/webcafeina/esfinge/internal/codigos"
	"github.com/webcafeina/esfinge/internal/navegador"
)

// El canal con el navegador, visto desde la aplicación.
//
// Aquí hay dos cosas y conviene no mezclarlas:
//
//   - **Quién contesta** (`fuenteDelNavegador`), que es la única parte de la
//     bóveda que el navegador alcanza. Es corta a propósito y no puede crecer sin
//     tocar `navegador.Fuente`, que lleva su lista.
//   - **Quién tiene permiso** (`navegadoresPermitidos`), que se guarda aparte de
//     las preferencias por un motivo concreto: las preferencias **cruzan el puente
//     hacia la ventana**, y un testigo de emparejamiento no tiene nada que hacer
//     dentro del webview.

// EventoNavegadorPide avisa a la ventana de que un navegador quiere conectarse.
const EventoNavegadorPide = "navegador-pide"

// EventoBovedaCambiada avisa a la ventana de que **alguien que no es la lista ha
// escrito en la bóveda**: el navegador ha guardado o actualizado una cuenta, un
// agente ha creado una entrada, o ha apuntado un sitio en el que no ofrecer. Sin
// esto, la lista de la ventana se quedaba con lo de antes hasta que se buscara algo.
//
// **Y «de fuera» incluye a la propia ventana desde el 2026-12-11** (ADR 0079).
// Decía «alguien de fuera» de cuando lo único que escribía sin pasar por la lista
// era el navegador; al llevarse «Traer de otro gestor» a Ajustes, quien importa es
// la ventana y la lista sigue sin enterarse igual. Lo que decide si hay que avisar
// no es de dónde viene la escritura, es **si la lista estaba delante**.
const EventoBovedaCambiada = "boveda-cambiada"

// rutaNavegadores es donde se apunta a quién se le ha dado permiso.
func rutaNavegadores() string {
	dir, err := os.UserConfigDir()
	if err != nil {
		return ""
	}
	return filepath.Join(dir, "Esfinge", "navegadores.json")
}

// NavegadorPermitido es un navegador al que se le dijo que sí.
type NavegadorPermitido struct {
	// Testigo es lo que la extensión presenta después. No sale hacia la ventana.
	Testigo string `json:"testigo"`
	Quien   string `json:"quien"`
	Desde   string `json:"desde"`
}

// navegadoresPermitidos lleva la lista y su fichero.
type navegadoresPermitidos struct {
	mu    sync.Mutex
	ruta  string
	lista []NavegadorPermitido
	// porEntregar es un testigo recién aprobado que todavía no ha recogido nadie.
	//
	// **Se entrega una sola vez.** Si el permiso se pudiera reclamar cuando
	// quisiera cualquiera que preguntase, el emparejamiento no valdría nada: le
	// bastaría a un programa con pedir «emparejar» después de que la persona
	// hubiera permitido su navegador.
	porEntregar string
	// pendiente es quién ha pedido permiso y todavía no lo tiene.
	pendiente string
}

func abrirNavegadores(ruta string) *navegadoresPermitidos {
	n := &navegadoresPermitidos{ruta: ruta}
	datos, err := os.ReadFile(ruta)
	if err == nil {
		_ = json.Unmarshal(datos, &n.lista)
	}
	return n
}

func (n *navegadoresPermitidos) guardar() error {
	if n.ruta == "" {
		return nil
	}
	datos, err := json.MarshalIndent(n.lista, "", "  ")
	if err != nil {
		return err
	}
	if err := os.MkdirAll(filepath.Dir(n.ruta), 0o700); err != nil {
		return err
	}
	return os.WriteFile(n.ruta, datos, 0o600)
}

func (n *navegadoresPermitidos) vale(testigo string) bool {
	if testigo == "" {
		return false
	}
	n.mu.Lock()
	defer n.mu.Unlock()
	for _, p := range n.lista {
		if p.Testigo == testigo {
			return true
		}
	}
	return false
}

// permitir crea el testigo y lo deja listo para que lo recoja quien lo pidió.
func (n *navegadoresPermitidos) permitir(ahora time.Time) (NavegadorPermitido, error) {
	crudo := make([]byte, 32)
	if _, err := rand.Read(crudo); err != nil {
		return NavegadorPermitido{}, err
	}
	n.mu.Lock()
	defer n.mu.Unlock()
	p := NavegadorPermitido{
		Testigo: hex.EncodeToString(crudo),
		Quien:   n.pendiente,
		Desde:   ahora.UTC().Format(time.RFC3339),
	}
	if p.Quien == "" {
		p.Quien = "Un navegador"
	}
	n.lista = append(n.lista, p)
	n.porEntregar = p.Testigo
	n.pendiente = ""
	return p, n.guardar()
}

// recoger devuelve el testigo aprobado, **una sola vez**.
func (n *navegadoresPermitidos) recoger(quien string) (string, bool) {
	n.mu.Lock()
	defer n.mu.Unlock()
	if n.porEntregar == "" {
		n.pendiente = quien
		return "", false
	}
	t := n.porEntregar
	n.porEntregar = ""
	return t, true
}

func (n *navegadoresPermitidos) quienPide() string {
	n.mu.Lock()
	defer n.mu.Unlock()
	return n.pendiente
}

func (n *navegadoresPermitidos) olvidar(testigo string) error {
	n.mu.Lock()
	defer n.mu.Unlock()
	var quedan []NavegadorPermitido
	for _, p := range n.lista {
		if p.Testigo != testigo {
			quedan = append(quedan, p)
		}
	}
	n.lista = quedan
	return n.guardar()
}

func (n *navegadoresPermitidos) ver() []NavegadorPermitido {
	n.mu.Lock()
	defer n.mu.Unlock()
	return append([]NavegadorPermitido(nil), n.lista...)
}

// ---------------------------------------------------------------- la fuente

// fuenteDelNavegador es lo que el canal puede pedirle a esta aplicación.
//
// **Nada de aquí llama a `Actividad()`, y ésa es la regla que hay que no
// romper.** Una extensión pregunta sola: al cambiar de pestaña, al cargar una
// página, cada vez que el trabajador de MV3 revive. Si eso moviera el reloj del
// bloqueo, navegar mantendría la bóveda abierta para siempre y el «se cierra a
// los quince minutos» dejaría de ser verdad. Es la misma regla que el goteo de
// iconos y que el código de un solo uso, y ya van tres.
type fuenteDelNavegador struct{ a *App }

func (f fuenteDelNavegador) Estado() navegador.Estado {
	e := navegador.Estado{}
	if ruta := rutaBovedaPrincipal(); ruta != "" {
		if _, err := os.Stat(ruta); err == nil {
			e.Existe = true
		}
	}
	e.Abierta = f.a.boveda() != nil
	return e
}

func (f fuenteDelNavegador) CuentasDe(dominio string) ([]navegador.Cuenta, error) {
	b := f.a.boveda()
	if b == nil {
		return nil, boveda.ErrCerrada
	}
	var out []navegador.Cuenta
	for _, e := range b.Buscar("") {
		// Solo credenciales: una tarjeta o una nota no se rellenan en un formulario
		// de inicio de sesión, y ofrecerlas sería enseñar títulos por gusto.
		if e.Tipo != boveda.TipoCredencial || !leEncaja(e, dominio) {
			continue
		}
		// **Si tiene código hay que mirarlo en la entrada entera**, no en ésta:
		// `Buscar` devuelve las entradas pasadas por `SinSecretos`, que vacía la
		// semilla sin dejar marca de que la hubiera. Leyéndolo de aquí salía que
		// ninguna cuenta tenía segundo factor —lo cazó la prueba, no la vista—. Se
		// hace solo con las que ya encajan con el sitio, y lo único que sale de
		// esta función es el sí o el no.
		completa, _ := b.Ver(e.ID)
		out = append(out, navegador.Cuenta{
			ID: e.ID, Titulo: e.Titulo, Usuario: e.Usuario, TieneCodigo: completa.TOTP != "",
		})
	}
	return out, nil
}

// Buscar es el único de esta interfaz que **no filtra por sitio** (ADR 0075).
//
// Lo que sí filtra, y es deliberado: **sólo credenciales**, igual que [CuentasDe].
// Una nota segura o una tarjeta no se rellenan en un formulario y su secreto no es
// una contraseña, así que enseñarlas aquí sería ofrecer acciones que no existen.
// El día que el panel sepa hacer algo con ellas, esto se amplía y se dice.
//
// Y **se corta antes de mirar los códigos**, no después: saber si una entrada tiene
// segundo factor obliga a abrirla entera con `Ver`, y hacerlo con todo lo que casa
// con «a» sería leer la bóveda entera para tirar casi todo. El tope del protocolo
// sigue estando, porque esto es una implementación y aquello es la promesa.
func (f fuenteDelNavegador) Buscar(texto string) ([]navegador.Cuenta, error) {
	b := f.a.boveda()
	if b == nil {
		return nil, boveda.ErrCerrada
	}
	var out []navegador.Cuenta
	for _, e := range b.Buscar(texto) {
		if e.Tipo != boveda.TipoCredencial {
			continue
		}
		if len(out) >= navegador.TopeDeResultados {
			break
		}
		// El sitio va dentro porque es lo que el panel devolverá como origen al
		// copiar; sin él, esa entrada se puede enseñar y no se puede usar.
		sitio := ""
		if len(e.Sitios) > 0 {
			sitio = e.Sitios[0]
		}
		completa, _ := b.Ver(e.ID)
		out = append(out, navegador.Cuenta{
			ID: e.ID, Titulo: e.Titulo, Usuario: e.Usuario,
			TieneCodigo: completa.TOTP != "", Sitio: sitio,
		})
	}
	return out, nil
}

// CopiarSecreto y CopiarCodigo **copian por Go**, y ése es el motivo de que en
// esta entrega no salga ni un secreto hacia el navegador.
//
// De paso se hereda gratis lo que ya existe desde la 2.12.0: el portapapeles se
// borra solo pasado el plazo de Ajustes. Copiándolo la extensión, la contraseña
// se quedaría ahí para siempre —justo el agujero que aquella versión vino a
// tapar— y encima habría cruzado el canal para nada.
func (f fuenteDelNavegador) CopiarSecreto(id, dominio string) (navegador.Copiado, error) {
	e, err := f.entradaDe(id, dominio)
	if err != nil {
		return navegador.Copiado{}, err
	}
	if e.Secreto == "" {
		return navegador.Copiado{}, errors.New("Esa entrada no tiene contraseña")
	}
	// **Sin contar como actividad**, como todo lo que entra por aquí: desde este
	// lado no hay forma de distinguir el clic de una persona de la llamada de un
	// programa, y el reloj del bloqueo lo mueve quien está delante de la ventana.
	segundos, err := f.a.copiar(e.Secreto, false)
	if err != nil {
		return navegador.Copiado{}, err
	}
	return navegador.Copiado{Portapapeles: segundos}, nil
}

func (f fuenteDelNavegador) CopiarCodigo(id, dominio string) (navegador.Copiado, error) {
	e, err := f.entradaDe(id, dominio)
	if err != nil {
		return navegador.Copiado{}, err
	}
	if e.TOTP == "" {
		return navegador.Copiado{}, errors.New("Esa entrada no tiene código de un solo uso")
	}
	s, err := codigos.Leer(e.TOTP)
	if err != nil {
		return navegador.Copiado{}, err
	}
	ahora := time.Now()
	codigo, err := s.En(ahora)
	if err != nil {
		return navegador.Copiado{}, err
	}
	segundos, err := f.a.copiar(codigo, false)
	if err != nil {
		return navegador.Copiado{}, err
	}
	// Lo que le queda de vida al código, para no pegar uno que caduca antes de
	// llegar al formulario.
	return navegador.Copiado{
		Portapapeles: segundos,
		Quedan:       int(s.Quedan(ahora).Seconds()),
	}, nil
}

// Rellenar es **el único sitio de toda la aplicación por el que una contraseña
// sale hacia el navegador**, y merece leerse entero antes de tocarlo.
//
// Hasta la entrega 2 la propiedad del canal era fuerte y fácil de decir: por aquí
// no pasa ningún secreto, copia Esfinge. Escribir en un formulario no admite ese
// truco —para escribir la contraseña hay que tenerla—, así que lo que se puede
// hacer no es evitarlo sino acotarlo, y lo acotado es esto:
//
//   - **Pasa por `entradaDe`**, igual que copiar: testigo, origen que da el
//     navegador, dominio registrable y bóveda abierta. Una entrada de otro sitio
//     no sale por aquí, y esa comprobación vive en un solo sitio a propósito.
//   - **Una entrada, no una lista.** No existe «dame las de este dominio con sus
//     contraseñas».
//   - **Sin contar como actividad**, como todo lo que entra por el canal. Aquí
//     importa más que en los demás: si rellenar moviera el reloj, navegar por
//     sitios guardados mantendría la bóveda abierta indefinidamente.
//
// Y lo que **no** se puede acotar desde aquí, que hay que decirlo en vez de
// dejarlo implícito: lo que sale por esta función **no hereda el borrado del
// portapapeles**, porque no pasa por el portapapeles. Que se escriba en el campo
// y se olvide es una promesa de la extensión, y Esfinge no tiene forma de
// comprobarla. Está en `docs/seguridad.md` con esas palabras.
func (f fuenteDelNavegador) Rellenar(id, dominio string) (navegador.Relleno, error) {
	e, err := f.entradaDe(id, dominio)
	if err != nil {
		return navegador.Relleno{}, err
	}
	if e.Secreto == "" {
		return navegador.Relleno{}, errors.New("Esa entrada no tiene contraseña")
	}
	return navegador.Relleno{Usuario: e.Usuario, Secreto: e.Secreto}, nil
}

// RellenarCodigo es el código de un solo uso de una entrada, **para escribirlo en
// el formulario** y no en el portapapeles.
//
// Pasa por `entradaDe` como todo lo que sale hacia el navegador, así que tiene las
// mismas llaves que `Rellenar`, y como ella **no cuenta como actividad**: una
// página de segundo factor se rellena sola al cargar, y eso no es alguien delante
// de la ventana.
//
// Y lo mismo que se dice de `Rellenar` hay que decirlo aquí: lo que sale por esta
// función **no se borra solo**, porque no pasa por el portapapeles. Un código dura
// treinta segundos, que es poco, pero junto con la contraseña es la cuenta entera.
func (f fuenteDelNavegador) RellenarCodigo(id, dominio string) (navegador.CodigoParaRellenar, error) {
	e, err := f.entradaDe(id, dominio)
	if err != nil {
		return navegador.CodigoParaRellenar{}, err
	}
	if e.TOTP == "" {
		return navegador.CodigoParaRellenar{}, errors.New("Esa entrada no tiene código de un solo uso")
	}
	s, err := codigos.Leer(e.TOTP)
	if err != nil {
		return navegador.CodigoParaRellenar{}, err
	}
	ahora := time.Now()
	codigo, err := s.En(ahora)
	if err != nil {
		return navegador.CodigoParaRellenar{}, err
	}
	return navegador.CodigoParaRellenar{
		Codigo: codigo,
		Quedan: int(s.Quedan(ahora).Seconds()),
	}, nil
}

// ------------------------------------------------ guardar desde la página

// Lo de aquí es **lo primero que escribe en la bóveda desde el navegador** (ADR
// 0032), y hereda las reglas de lo que lee: todo pasa por el dominio del origen
// que pone el navegador, nada cuenta como actividad, y lo que se escribe es solo
// para ese sitio. Y una más, propia: **después de escribir se avisa a la ventana**,
// que si no se quedaría con la lista de antes.

// Ofrecer decide qué proponer después de un envío, **sin escribir nada**.
//
// La decisión vive aquí y no en la extensión a propósito: arreglarla es empujar
// una etiqueta, y en la tienda serían días. Las reglas, por orden:
//
//   - **Nada** si no hay contraseña, si la bóveda no admite escritura, si el sitio
//     está en la lista de «nunca aquí», o si la cuenta ya está con esa misma
//     contraseña.
//   - **Con usuario**: la misma cuenta es la del mismo usuario en ese sitio; si
//     está con otra contraseña, actualizar esa; si no está, guardar.
//   - **Sin usuario** —cambiar la contraseña, o entrar en dos pantallas—: las
//     cuentas del sitio con otra contraseña son candidatas a actualizar, y con
//     varias se elige en la tarjeta. Si no hay ninguna, guardar.
func (f fuenteDelNavegador) Ofrecer(origen, dominio string, e navegador.Envio) (navegador.Oferta, error) {
	b := f.a.boveda()
	if b == nil {
		return navegador.Oferta{}, boveda.ErrCerrada
	}
	host := hostDe(origen)
	nada := navegador.Oferta{Accion: navegador.OfertaNada, Sitio: host}
	// **Si no se puede escribir, no se ofrece**, y eso incluye una compartida de solo
	// ver: la tarjeta es iniciativa de Esfinge en la página de otro.
	if e.Secreto == "" || f.porQueNoSeEscribe(b) != "" || b.Excluido(dominio) {
		return nada, nil
	}

	// Las credenciales del sitio, **enteras**: para comparar la contraseña hace
	// falta la de verdad, y `Buscar` las devuelve vaciadas por `SinSecretos`.
	var delSitio []boveda.Entrada
	for _, x := range b.Buscar("") {
		if x.Tipo != boveda.TipoCredencial || !leEncaja(x, dominio) {
			continue
		}
		if completa, hay := b.Ver(x.ID); hay {
			delSitio = append(delSitio, completa)
		}
	}
	for _, x := range delSitio {
		if x.Secreto == e.Secreto && (e.Usuario == "" || mismoUsuario(x.Usuario, e.Usuario)) {
			return nada, nil
		}
	}

	if usuario := strings.TrimSpace(e.Usuario); usuario != "" {
		for _, x := range delSitio {
			if mismoUsuario(x.Usuario, usuario) {
				return navegador.Oferta{
					Accion: navegador.OfertaActualizar, Sitio: host,
					Cuentas: []navegador.Cuenta{cuentaDe(x)},
				}, nil
			}
		}
		return navegador.Oferta{
			Accion: navegador.OfertaGuardar, Sitio: host, Titulo: tituloDeSitio(dominio),
		}, nil
	}

	if len(delSitio) > 0 {
		var candidatas []navegador.Cuenta
		for _, x := range delSitio {
			candidatas = append(candidatas, cuentaDe(x))
		}
		return navegador.Oferta{
			Accion: navegador.OfertaActualizar, Sitio: host, Cuentas: candidatas,
		}, nil
	}
	return navegador.Oferta{
		Accion: navegador.OfertaGuardar, Sitio: host, Titulo: tituloDeSitio(dominio),
	}, nil
}

// GuardarCuenta crea una credencial con lo que se acaba de escribir.
//
// **El sitio es el del origen, y ningún otro**: lo pone el navegador al enviar el
// formulario, y la página no tiene forma de elegirlo. El título, el que se haya
// escrito en la tarjeta o el sugerido. Sin contar como actividad.
func (f fuenteDelNavegador) GuardarCuenta(origen, dominio string, e navegador.Envio) (navegador.Cuenta, error) {
	b, err := f.bovedaParaEscribir()
	if err != nil {
		return navegador.Cuenta{}, err
	}
	if e.Secreto == "" {
		return navegador.Cuenta{}, errors.New("No hay ninguna contraseña que guardar")
	}
	host := hostDe(origen)
	if host == "" {
		return navegador.Cuenta{}, navegador.ErrSinDominio
	}
	titulo := strings.TrimSpace(e.Titulo)
	if titulo == "" {
		titulo = tituloDeSitio(dominio)
	}
	if r := []rune(titulo); len(r) > 120 {
		titulo = string(r[:120])
	}

	nueva := boveda.Entrada{
		Tipo:    boveda.TipoCredencial,
		Titulo:  titulo,
		Usuario: strings.TrimSpace(e.Usuario),
		Sitios:  []string{"https://" + host},
	}
	nueva.CambiarSecreto(e.Secreto, time.Now())
	if err := b.Poner(nueva); err != nil {
		return navegador.Cuenta{}, err
	}
	f.a.sistema.Avisar(EventoBovedaCambiada, nil)
	return navegador.Cuenta{Titulo: nueva.Titulo, Usuario: nueva.Usuario}, nil
}

// ActualizarCuenta cambia la contraseña de una entrada **que sea de ese sitio**.
//
// Pasa por `entradaDe`, igual que rellenar: con el identificador de la cuenta del
// banco en la mano, pedir que se cambie desde otro sitio falla. La anterior pasa
// al historial de contraseñas anteriores con `CambiarSecreto`, que ya existía.
func (f fuenteDelNavegador) ActualizarCuenta(id, dominio string, e navegador.Envio) (navegador.Cuenta, error) {
	b, err := f.bovedaParaEscribir()
	if err != nil {
		return navegador.Cuenta{}, err
	}
	if e.Secreto == "" {
		return navegador.Cuenta{}, errors.New("No hay ninguna contraseña nueva")
	}
	x, err := f.entradaDe(id, dominio)
	if err != nil {
		return navegador.Cuenta{}, err
	}
	if x.Tipo != boveda.TipoCredencial {
		return navegador.Cuenta{}, errors.New("Esa entrada no es una cuenta")
	}
	x.CambiarSecreto(e.Secreto, time.Now())
	if x.Usuario == "" {
		x.Usuario = strings.TrimSpace(e.Usuario)
	}
	if err := b.Poner(x); err != nil {
		return navegador.Cuenta{}, err
	}
	f.a.sistema.Avisar(EventoBovedaCambiada, nil)
	return cuentaDe(x), nil
}

// NuncaAqui apunta el dominio entre los que no se ofrece guardar.
func (f fuenteDelNavegador) NuncaAqui(dominio string) error {
	b, err := f.bovedaParaEscribir()
	if err != nil {
		return err
	}
	if err := b.Excluir(dominio); err != nil {
		return err
	}
	f.a.sistema.Avisar(EventoBovedaCambiada, nil)
	return nil
}

// Llaves son las llaves de acceso que se pueden usar en ese origen (ADR 0048).
//
// **Aquí no se usa `leEncaja` ni el dominio registrable**, y ésa es toda la
// diferencia con el resto de este fichero: para ofrecer una contraseña vale que
// dos subdominios sean «el mismo sitio», y para firmar no. Manda `RPIDPermitido`,
// que es el anfitrión o un sufijo suyo separado por punto, y nunca un sufijo
// público.
func (f fuenteDelNavegador) Llaves(origen, rpID string, permitidas []string) ([]navegador.LlaveParaElBanner, error) {
	// **El freno de emergencia, y va aquí y no en la extensión**: apagado, no hay
	// ninguna llave para nadie, el `shim` cede y sale el diálogo del navegador. Se
	// contesta que no hay, no un error: un error haría que el banner dijera algo,
	// y lo que tiene que pasar es que Esfinge no se note.
	if !f.a.ajustes.Ver().LlavesDeAccesoEnElNavegador {
		return nil, nil
	}
	b := f.a.boveda()
	if b == nil {
		return nil, boveda.ErrCerrada
	}
	// Con `rpID` dado hay que comprobarlo; sin él, se contesta lo que este origen
	// podría usar, que es la pregunta de antes de que el sitio hable.
	pedido := ""
	if rpID != "" {
		pedido = navegador.RPIDPermitido(rpID, origen)
		if pedido == "" {
			return nil, errors.New("Ese sitio no puede pedir esa llave de acceso")
		}
	}
	quiere := map[string]bool{}
	for _, c := range permitidas {
		quiere[c] = true
	}

	var out []navegador.LlaveParaElBanner
	for _, e := range b.Buscar("") {
		if e.Tipo != boveda.TipoLlave {
			continue
		}
		if pedido != "" {
			if e.RPID != pedido {
				continue
			}
		} else if navegador.RPIDPermitido(e.RPID, origen) != e.RPID {
			continue
		}
		// **`Buscar` devuelve las entradas pasadas por `SinSecretos`**, que vacía la
		// clave privada y el identificador de credencial — que es justo por lo que hay
		// que filtrar. Se mira la entera, como manda la regla de siempre.
		entera, hay := b.Ver(e.ID)
		if !hay || entera.ClavePrivada == "" {
			continue
		}
		if len(quiere) > 0 && !quiere[entera.IDCredencial] {
			continue
		}
		// **Si el sitio la ha nombrado, queda confirmada** (ADR 0048): solo puede pedir
		// por su identificador una credencial que tenga registrada, así que esto es la
		// única señal fiable de que la llave no es huérfana.
		//
		// Es una escritura dentro de lo que parece una lectura, y se hace a sabiendas:
		// ocurre **una vez por llave** —si ya está confirmada no se vuelve a tocar— y
		// sin ella no habría forma de distinguir una llave que el sitio rechazó. Si la
		// bóveda no se puede escribir, se sigue como si nada: lo que se pierde es la
		// marca, no la firma.
		if len(quiere) > 0 && entera.Confirmada == "" && f.porQueNoSeEscribe(b) == "" {
			entera.Confirmada = time.Now().UTC().Format(time.RFC3339)
			if err := b.Poner(entera); err == nil {
				f.a.sistema.Avisar(EventoBovedaCambiada, nil)
			}
		}
		nombre := entera.NombreVisible
		if nombre == "" {
			nombre = entera.Titulo
		}
		out = append(out, navegador.LlaveParaElBanner{ID: entera.ID, Nombre: nombre})
	}
	return out, nil
}

// DominiosConLlave son los dominios que tienen alguna llave de acceso usable.
//
// Es lo único de la bóveda que el navegador se queda, y para lo que se queda:
// **saber, con la bóveda cerrada, si aquí merece la pena ofrecer abrirla**. Con la
// bóveda cerrada no hay a quién preguntar, así que sin esta lista el banner no
// podría salir nunca y la decisión del cliente —«sale y ofrece abrirla»— no se
// cumpliría.
//
// Va el `rpId` tal cual y no su dominio registrable, que es lo que decía el plan.
// Con el registrable, una llave de `accounts.google.com` haría salir el banner en
// `mail.google.com`, donde no sirve: la regla de WebAuthn es más estrecha. No es
// más información de la que se decidió guardar —sigue siendo un dominio, sin
// secretos ni identificadores— y evita ofrecer lo que luego no se puede dar.
//
// **Con la bóveda cerrada devuelve nada, no la lista de antes**: aquí no se
// recuerda nada entre aperturas. Quien recuerda es el navegador, y hasta que
// cierre.
func (f fuenteDelNavegador) DominiosConLlave() []string {
	// Apagado, tampoco se apunta nada: si no, con la bóveda cerrada el navegador
	// seguiría creyendo que aquí hay algo y sacaría el banner de «abre Esfinge».
	if !f.a.ajustes.Ver().LlavesDeAccesoEnElNavegador {
		return nil
	}
	b := f.a.boveda()
	if b == nil {
		return nil
	}
	visto := map[string]bool{}
	var out []string
	for _, e := range b.Buscar("") {
		if e.Tipo != boveda.TipoLlave || e.RPID == "" || visto[e.RPID] {
			continue
		}
		// La entera, por la razón de siempre: `Buscar` pasa por `SinSecretos` y una
		// entrada de tipo llave sin clave privada dentro no sirve para firmar, así que
		// tampoco para ofrecerse.
		entera, hay := b.Ver(e.ID)
		if !hay || entera.ClavePrivada == "" {
			continue
		}
		visto[e.RPID] = true
		out = append(out, e.RPID)
	}
	sort.Strings(out)
	return out
}

// PuedeCrearLlaves dice si crear una llave está disponible en este equipo.
//
// Hoy es solo el interruptor: la bóveda puede estar cerrada y aun así se puede crear,
// porque el banner ofrece abrirla igual que al firmar. Lo que no se hace es decir que
// sí y luego ceder, que es lo que pasaría sin esta pregunta.
func (f fuenteDelNavegador) PuedeCrearLlaves() bool {
	if !f.a.ajustes.Ver().LlavesDeAccesoEnElNavegador {
		return false
	}
	// **Y no en una bóveda ajena de solo ver** (ADR 0052). Aquí no vale el «la bóveda
	// puede estar cerrada y aun así se puede crear»: eso se arregla abriéndola, y esto
	// no se arregla con nada que pueda hacer quien está delante. Decir que sí y ceder al
	// final es justo lo que esta pregunta existe para no hacer — y en una llave de
	// acceso ceder al final es peor, porque el sitio ya ha sacado su diálogo.
	return !f.a.soloPuedoVerLaActiva()
}

// CrearLlave genera una llave de acceso, la guarda en la bóveda y devuelve lo que
// el sitio se queda (ADR 0048, P3).
//
// **Es la escritura más consecuente que el navegador puede pedir.** Lo que se guarda
// aquí es lo único con lo que se vuelve a entrar en esa cuenta: una contraseña
// perdida se recupera por correo, una llave de acceso perdida no se recupera. De ahí
// que la exportación cifrada se hiciera en la P1, antes de que se pudiera crear la
// primera.
//
// El orden de las comprobaciones es parte del diseño: **primero lo que no depende de
// la bóveda** —el interruptor, el sitio, el algoritmo, las excluidas— y solo al final
// se genera y se escribe. Así, lo que se va a rechazar se rechaza sin tocar nada.
func (f fuenteDelNavegador) CrearLlave(origen, rpID string, nueva navegador.LlaveNueva) (navegador.Atestacion, error) {
	if !f.a.ajustes.Ver().LlavesDeAccesoEnElNavegador {
		return navegador.Atestacion{}, errors.New("Las llaves de acceso están apagadas en los Ajustes de Esfinge")
	}
	pedido := navegador.RPIDPermitido(rpID, origen)
	if pedido == "" {
		return navegador.Atestacion{}, errors.New("Ese sitio no puede crear una llave de acceso para ese dominio")
	}
	suyo := navegador.OrigenDe(origen)
	if suyo == "" {
		return navegador.Atestacion{}, errors.New("Esa dirección no vale")
	}
	// **Sin `-7` no se crea nada.** Es el único algoritmo que Esfinge sabe firmar, y
	// crear una llave con otro sería guardar algo que no puede volver a usarse: el
	// sitio la registraría y la cuenta se quedaría con una llave muerta. Una lista
	// vacía es «me da igual», que sí vale.
	if len(nueva.Algoritmos) > 0 && !slices.Contains(nueva.Algoritmos, -7) {
		return navegador.Atestacion{}, errors.New("Ese sitio pide un tipo de llave que Esfinge no sabe hacer")
	}
	desafio, err := navegador.B64URL.DecodeString(nueva.Reto)
	if err != nil {
		return navegador.Atestacion{}, errors.New("El reto de ese sitio no se entiende")
	}

	b, err := f.bovedaParaEscribir()
	if err != nil {
		return navegador.Atestacion{}, err
	}
	// **Si el sitio dice que ya tiene una llave nuestra, no se hace otra.** Es lo que
	// pide WebAuthn con `excludeCredentials`, y el motivo es del sitio y no nuestro:
	// dos llaves de Esfinge para la misma cuenta son dos credenciales que él guarda
	// sin que nadie las haya pedido. Lo que hace el `shim` al recibir este error es
	// **ceder**, así que sale el diálogo del navegador.
	if len(nueva.Excluidas) > 0 {
		ya := map[string]bool{}
		for _, id := range nueva.Excluidas {
			ya[id] = true
		}
		for _, e := range b.Buscar("") {
			if e.Tipo != boveda.TipoLlave || e.RPID != pedido {
				continue
			}
			entera, hay := b.Ver(e.ID)
			if hay && ya[entera.IDCredencial] {
				return navegador.Atestacion{}, errors.New("Ya hay una llave de acceso de Esfinge para esa cuenta")
			}
		}
	}

	privada, publica, err := navegador.CrearLlave()
	if err != nil {
		return navegador.Atestacion{}, err
	}
	cose, err := navegador.PublicaEnCOSE(publica)
	if err != nil {
		return navegador.Atestacion{}, err
	}
	idCredencial, err := navegador.IDDeCredencial()
	if err != nil {
		return navegador.Atestacion{}, err
	}

	titulo := strings.TrimSpace(nueva.Titulo)
	if titulo == "" {
		titulo = tituloDeSitio(pedido)
	}
	if r := []rune(titulo); len(r) > 120 {
		titulo = string(r[:120])
	}
	nombre := strings.TrimSpace(nueva.Usuario)
	entrada := boveda.Entrada{
		Tipo:          boveda.TipoLlave,
		Titulo:        titulo,
		RPID:          pedido,
		IDCredencial:  navegador.B64URL.EncodeToString(idCredencial),
		IDUsuario:     nueva.IDUsuario,
		NombreVisible: nombre,
		Usuario:       nombre,
		Algoritmo:     -7,
		ClavePrivada:  navegador.B64URL.EncodeToString(privada),
		Sitios:        []string{"https://" + pedido},
	}
	if err := b.Poner(entrada); err != nil {
		return navegador.Atestacion{}, err
	}
	f.a.sistema.Avisar(EventoBovedaCambiada, nil)

	// **Los bytes se hacen al final y con lo guardado**, no antes: si guardar
	// fallara, lo que no puede pasar es que el sitio se quede con una llave que aquí
	// no existe. Eso sería una cuenta con una credencial registrada y sin forma de
	// firmar con ella.
	cliente := navegador.DatosDelCliente("webauthn.create", desafio, suyo)
	datos := navegador.DatosDelAutenticadorAlCrear(pedido, navegador.BanderasAlCrear, idCredencial, cose)
	return navegador.Atestacion{
		IDCredencial:         entrada.IDCredencial,
		DatosDelCliente:      navegador.B64URL.EncodeToString(cliente),
		Objeto:               navegador.B64URL.EncodeToString(navegador.ObjetoDeAtestacion(datos)),
		DatosDelAutenticador: navegador.B64URL.EncodeToString(datos),
		Publica:              navegador.B64URL.EncodeToString(publica),
	}, nil
}

// FirmarLlave firma una aserción con una llave de acceso.
//
// **El origen lo construye este lado**, del que puso el navegador, y jamás el que
// mande la página: es lo que va dentro del `clientDataJSON` y lo que el sitio
// compara byte a byte.
func (f fuenteDelNavegador) FirmarLlave(origen, rpID, id, reto string) (navegador.Afirmacion, error) {
	// Y apagado no se firma, aunque nadie deba llegar hasta aquí: el freno tiene que
	// frenar en el sitio donde se hace lo consecuente, no solo donde se ofrece.
	if !f.a.ajustes.Ver().LlavesDeAccesoEnElNavegador {
		return navegador.Afirmacion{}, errors.New("Las llaves de acceso están apagadas en los Ajustes de Esfinge")
	}
	b := f.a.boveda()
	if b == nil {
		return navegador.Afirmacion{}, boveda.ErrCerrada
	}
	pedido := navegador.RPIDPermitido(rpID, origen)
	if pedido == "" {
		return navegador.Afirmacion{}, errors.New("Ese sitio no puede pedir esa llave de acceso")
	}
	e, hay := b.Ver(id)
	if !hay || e.Papelera || e.Tipo != boveda.TipoLlave || e.RPID != pedido || e.ClavePrivada == "" {
		return navegador.Afirmacion{}, errors.New("Esa llave no es de este sitio")
	}
	privada, err := navegador.B64URL.DecodeString(e.ClavePrivada)
	if err != nil {
		return navegador.Afirmacion{}, errors.New("Esa llave está guardada de una forma que Esfinge no entiende")
	}
	desafio, err := navegador.B64URL.DecodeString(reto)
	if err != nil {
		return navegador.Afirmacion{}, errors.New("El reto de ese sitio no se entiende")
	}
	suyo := navegador.OrigenDe(origen)
	if suyo == "" {
		return navegador.Afirmacion{}, errors.New("Esa dirección no vale")
	}

	cliente := navegador.DatosDelCliente("webauthn.get", desafio, suyo)
	autenticador := navegador.DatosDelAutenticador(pedido, navegador.BanderasAlFirmar)
	firma, err := navegador.FirmarConLlave(privada, navegador.LoQueSeFirma(autenticador, cliente))
	if err != nil {
		return navegador.Afirmacion{}, err
	}
	// **Y se apunta cuándo se ha usado** (ADR 0048), que es la otra mitad de
	// `Confirmada` y dice algo distinto: esto solo prueba que alguien la eligió, no que
	// el sitio la tenga registrada. Va **después de firmar** porque antes no hay nada que
	// apuntar, y un fallo al guardar **no estropea la firma**: lo que se pierde es el
	// dato, no la entrada en el sitio.
	//
	// No se reescribe si la fecha no ha cambiado: las fechas tienen resolución de un
	// segundo y dos firmas seguidas no tienen por qué costar dos escrituras.
	if ahora := time.Now().UTC().Format(time.RFC3339); e.Usada != ahora && f.porQueNoSeEscribe(b) == "" {
		e.Usada = ahora
		if err := b.Poner(e); err == nil {
			f.a.sistema.Avisar(EventoBovedaCambiada, nil)
		}
	}
	return navegador.Afirmacion{
		IDCredencial:         e.IDCredencial,
		IDUsuario:            e.IDUsuario,
		DatosDelCliente:      navegador.B64URL.EncodeToString(cliente),
		DatosDelAutenticador: navegador.B64URL.EncodeToString(autenticador),
		Firma:                navegador.B64URL.EncodeToString(firma),
	}, nil
}

// bovedaParaEscribir es la bóveda abierta **y en la que se puede escribir**.
func (f fuenteDelNavegador) bovedaParaEscribir() (*boveda.Boveda, error) {
	b := f.a.boveda()
	if b == nil {
		return nil, boveda.ErrCerrada
	}
	if motivo := f.porQueNoSeEscribe(b); motivo != "" {
		return nil, errors.New(motivo)
	}
	return b, nil
}

// porQueNoSeEscribe dice por qué el navegador no puede escribir en la bóveda abierta, o
// vacío si sí puede. **Son dos razones y no la misma**, y por eso son dos frases:
//
//   - La bóveda la escribió **una versión más nueva** de Esfinge y se abrió en solo
//     lectura. Lo que hay que hacer es actualizar.
//   - La bóveda es **de otra persona y solo me dejó verla** (ADR 0052). No hay nada que
//     actualizar: la clave para descifrarla la tengo y escribir funcionaría, y se
//     quedaría en este equipo para siempre porque el servidor rechaza la subida con un
//     403. Es lo mismo que dice la pantalla de quién tiene acceso, con las mismas
//     palabras: lo impone el servidor, no el cifrado.
//
// Decirlo con la frase del otro no sería impreciso: **mandaría a mirar donde no hay
// nada**, que es lo que este proyecto ya aprendió con «esa no es la contraseña».
//
// **Y aquí el navegador es más estrecho que la ventana, a propósito.** En la ventana, con
// una compartida de solo ver se puede editar: lo eligió el cliente, la pantalla lo
// explica y lo que se pierde es visible. En una página de otro no hay pantalla donde
// explicar nada y la tarjeta la saca Esfinge por su cuenta, así que ofrecerse a guardar
// algo que no va a salir de este navegador sería media promesa — y en un gestor de
// contraseñas eso es peor que ninguna. **No se iguale esto "por consistencia" sin
// preguntar**: la diferencia es la pantalla, no un descuido.
// **La regla vive en `boveda.PorQueNoSeEscribe` desde la ADR 0058**, porque también
// la pregunta la línea de comandos y la misma regla en dos sitios se desalinea sola.
// Lo que se queda aquí es lo de la App: de quién es la bóveda abierta y con qué
// permiso, que es estado suyo y va detrás de su cerrojo.
func (f fuenteDelNavegador) porQueNoSeEscribe(b *boveda.Boveda) string {
	dueno, permiso := f.a.deQuienEsLaActiva()
	return boveda.PorQueNoSeEscribe(b, dueno, permiso)
}

func cuentaDe(x boveda.Entrada) navegador.Cuenta {
	return navegador.Cuenta{ID: x.ID, Titulo: x.Titulo, Usuario: x.Usuario, TieneCodigo: x.TOTP != ""}
}

func mismoUsuario(a, b string) bool {
	return strings.EqualFold(strings.TrimSpace(a), strings.TrimSpace(b))
}

// hostDe es el anfitrión de la dirección que da el navegador, en minúsculas.
func hostDe(origen string) string {
	u, err := url.Parse(strings.TrimSpace(origen))
	if err != nil {
		return ""
	}
	return strings.ToLower(u.Hostname())
}

// tituloDeSitio sugiere un título a partir del dominio registrable: «brevo.com» da
// «Brevo». Es solo una propuesta; en la tarjeta se puede cambiar.
func tituloDeSitio(dominio string) string {
	nombre, _, _ := strings.Cut(strings.TrimSpace(dominio), ".")
	r := []rune(nombre)
	if len(r) == 0 {
		return "Cuenta nueva"
	}
	return strings.ToUpper(string(r[0])) + string(r[1:])
}

// entradaDe busca una entrada **y comprueba que es de ese sitio**.
//
// La comprobación va aquí y no en quien llama, a propósito: es el único sitio por
// el que sale un secreto hacia el navegador, así que es donde tiene que estar la
// pregunta «¿esto es de ese sitio?». Con el identificador a mano y sin esto,
// pedir la contraseña del banco desde cualquier página sería una línea de código.
func (f fuenteDelNavegador) entradaDe(id, dominio string) (boveda.Entrada, error) {
	b := f.a.boveda()
	if b == nil {
		return boveda.Entrada{}, boveda.ErrCerrada
	}
	e, hay := b.Ver(id)
	if !hay || e.Papelera {
		return boveda.Entrada{}, errors.New("Esa entrada ya no está en la bóveda")
	}
	if !leEncaja(e, dominio) {
		return boveda.Entrada{}, errors.New("Esa entrada no es de ese sitio")
	}
	return e, nil
}

func leEncaja(e boveda.Entrada, dominio string) bool {
	for _, sitio := range e.Sitios {
		if navegador.Encaja(sitio, dominio) {
			return true
		}
	}
	return false
}

func (f fuenteDelNavegador) Emparejado(testigo string) bool {
	return f.a.navegadores.vale(testigo)
}

// Emparejar deja constancia de quién pide permiso y avisa a la ventana.
//
// **No espera a que alguien conteste**, y eso no es pereza: al otro lado hay un
// proceso que el navegador mata y relanza cada pocos minutos, así que un saludo
// que se queda esperando a una persona se cancela solo. Se pide, se avisa, y la
// extensión vuelve a preguntar cuando la persona ya haya contestado.
func (f fuenteDelNavegador) Emparejar(quien string) (string, error) {
	if testigo, hay := f.a.navegadores.recoger(quien); hay {
		return testigo, nil
	}
	f.a.sistema.Avisar(EventoNavegadorPide, quien)
	return "", errors.New("Permite este navegador en la ventana de Esfinge")
}

// ------------------------------------------------------- encender y apagar

// EstadoDelNavegador es lo que la ventana necesita saber del canal.
type EstadoDelNavegador struct {
	Encendido bool `json:"encendido"`
	// Escuchando dice si de verdad hay un socket abierto: el ajuste puede estar
	// encendido y el canal no haber podido arrancar, y eso hay que verlo.
	Escuchando bool   `json:"escuchando"`
	Donde      string `json:"donde"`
	Error      string `json:"error,omitempty"`
	// Pide es el nombre del navegador que está esperando permiso, si hay alguno.
	Pide string `json:"pide,omitempty"`
	// Avisados son los navegadores a los que se les ha dejado el manifiesto.
	//
	// **Se enseña, y es lo que convierte «no funciona» en «ya veo por qué».** Sin
	// esto, un navegador al que no se avisó y uno avisado se ven exactamente
	// igual desde la ventana: el interruptor puesto y nada más. Costó un viaje al
	// Mac descubrir que en macOS Firefox se detectaba mirando la carpeta
	// equivocada y no se le escribía nada.
	Avisados   []string             `json:"avisados"`
	Permitidos []NavegadorPermitido `json:"permitidos"`
}

// EstadoDelNavegador dice cómo está el canal. **Sin los testigos**: la ventana
// no los necesita para nada y no tienen por qué vivir en el webview.
func (a *App) EstadoDelNavegador() EstadoDelNavegador {
	a.mu.Lock()
	srv, fallo, avisados := a.canal, a.canalFallo, a.canalAvisados
	a.mu.Unlock()

	e := EstadoDelNavegador{
		Encendido:  a.ajustes.Ver().PuenteDelNavegador,
		Escuchando: srv != nil,
		Donde:      navegador.RutaDelCanal(),
		Error:      fallo,
		Avisados:   avisados,
		Pide:       a.navegadores.quienPide(),
	}
	for _, p := range a.navegadores.ver() {
		p.Testigo = ""
		e.Permitidos = append(e.Permitidos, p)
	}
	return e
}

// PermitirNavegador es el «sí» de la persona. Crea el testigo, que recogerá la
// extensión la próxima vez que pregunte.
func (a *App) PermitirNavegador() error {
	a.Actividad()
	_, err := a.navegadores.permitir(time.Now())
	return err
}

// OlvidarNavegador retira un permiso dado. Se identifica por cuándo se dio,
// porque es lo único que la ventana conoce: el testigo no cruza el puente.
func (a *App) OlvidarNavegador(desde string) error {
	a.Actividad()
	for _, p := range a.navegadores.ver() {
		if p.Desde == desde {
			return a.navegadores.olvidar(p.Testigo)
		}
	}
	return errors.New("Ese navegador ya no estaba permitido")
}

// aplicarCanal enciende o apaga el canal según el ajuste. Se llama al arrancar y
// cada vez que se guardan las preferencias, como los dos relojes de la bóveda.
func (a *App) aplicarCanal(p Preferencias) {
	a.mu.Lock()
	yaEsta := a.canal != nil
	a.mu.Unlock()

	if p.PuenteDelNavegador == yaEsta {
		return
	}
	if !p.PuenteDelNavegador {
		a.pararCanal()
		return
	}

	ruta := navegador.RutaDelCanal()
	srv, err := navegador.Servir(ruta, fuenteDelNavegador{a})
	fallo := ""
	if err != nil {
		fallo = err.Error()
	}

	// Y el manifiesto de cada navegador, que es la otra mitad de la puerta: sin
	// él, el socket está abierto y **nadie sabe que existe**.
	var avisados []string
	if err == nil {
		if puente, err := rutaDelPuente(); err != nil {
			fallo = err.Error()
		} else {
			var fallos []error
			avisados, fallos = escribirManifiestos(casaDelUsuario(), puente)
			if len(fallos) > 0 {
				fallo = fallos[0].Error()
			}
		}
	}

	a.mu.Lock()
	a.canal = srv
	a.canalFallo = fallo
	a.canalAvisados = avisados
	a.mu.Unlock()
}

// casaDelUsuario es donde cada navegador guarda lo suyo.
func casaDelUsuario() string {
	casa, err := os.UserHomeDir()
	if err != nil {
		return ""
	}
	return casa
}

func (a *App) pararCanal() {
	// Primero el manifiesto: apagar el canal y dejar puesto el fichero que dice
	// cómo llamar sería apagar media puerta.
	borrarManifiestos(casaDelUsuario())

	a.mu.Lock()
	srv := a.canal
	a.canal = nil
	a.canalFallo = ""
	a.mu.Unlock()
	if srv != nil {
		_ = srv.Parar()
	}
}
