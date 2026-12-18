# Esfinge — compilación y comprobaciones.
#
# Go no está en el PATH del sistema: se instaló en ~/.local/go para no tocar
# nada fuera del $HOME.
GO    ?= $(HOME)/.local/go/bin/go
GOFMT ?= $(dir $(GO))gofmt
PNPM  ?= pnpm

VERSION ?= $(shell git describe --tags --always --dirty 2>/dev/null || echo dev)
LDFLAGS := -s -w -X main.version=$(VERSION)
DIST    := dist
FRONT   := frontend

.PHONY: todo
todo: comprobar esfinge

## comprobar: vet, los tests de Go y los tipos de la interfaz
.PHONY: comprobar
comprobar:
	@# **Que esté formateado, y que pare.**
	@#
	@# Es lo único de esta lista que no se nota nunca solo: un bloque de campos
	@# desalineado compila, pasa los tests y solo lo ve quien abra el fichero —
	@# `internal/agente/protocolo.go` llevaba así quién sabe cuánto y lo encontró una
	@# lectura por casualidad, y el 2026-11-10 volvió a pasar con un fichero de pruebas.
	@# Va **primero** porque es la comprobación más rápida de todas, y **para**, que es la
	@# lección de las seis versiones con los tests en rojo: un aviso que no detiene nada
	@# deja de leerse.
	@#
	@# `gofmt -l` y no `go fmt`: el segundo **reescribe**, y una puerta informa, no toca.
	@sin_formato=$$($(GOFMT) -l $$(git ls-files '*.go') 2>/dev/null); \
	if [ -n "$$sin_formato" ]; then \
		echo "Estos ficheros no están formateados (pásales '$(GOFMT) -w'):"; \
		echo "$$sin_formato"; \
		exit 1; \
	fi
	$(GO) vet ./...
	$(GO) vet -tags dev ./...
	@# **Y que compile para los seis objetivos, no solo para esta máquina.**
	@# Una etiqueta `//go:build` que excluye un sistema deja un agujero que aquí no
	@# se ve: la C1 dejó a Windows sin `delSistema` y no lo dijo nadie, porque la
	@# línea de comandos se cruza **en `make publicar`**, o sea en medio de una
	@# publicación. Es rápido, va sin cgo, y por eso **no comprueba los ficheros de
	@# cgo** —`vidrio_darwin.go`, `llavero_darwin.go`—: ésos solo los ve el trabajo
	@# de macOS, y aun así solo dicen que compilan.
	@for objetivo in darwin/amd64 darwin/arm64 windows/amd64 windows/arm64 linux/amd64 linux/arm64; do \
		os=$${objetivo%%/*}; arch=$${objetivo##*/}; \
		CGO_ENABLED=0 GOOS=$$os GOARCH=$$arch $(GO) build ./... || exit 1; \
	done
	@# **Con `-count=1`, que no es cosmético: sin él Go reutiliza resultados en caché y
	@# esta puerta da verdes de pruebas que no ha ejecutado.** El 2026-10-19 eso tapó una
	@# prueba que se había puesto roja sola —un fichero fijo con una papelera que caducó
	@# a los treinta días— y la cazó la puerta de la publicación, con caché frío, en vez
	@# de ésta. Es la lección de las seis versiones con los tests en rojo: lo que hay que
	@# respetar tiene que **parar** algo, y para parar hay que haber mirado.
	$(GO) test -count=1 ./...
	cd $(FRONT) && $(PNPM) exec tsc -b --noEmit
	@# Y la extensión: tipos, que el manifiesto declare lo que el código usa, y
	@# qué campo se rellena en una página de verdad.
	@# Lo segundo no lo dice el compilador, y su ausencia no da un error: da
	@# silencio en tiempo de ejecución. Costó cinco versiones publicadas. Lo
	@# tercero es lo único de la entrega 2 que puede hacer daño: escribir una
	@# contraseña en el campo equivocado.
	cd navegador && $(PNPM) run comprobar
	@# Y la bóveda, la fusión, los códigos y las claves de la cuenta, **cruzados**:
	@# desde la fase E existen en Go y en la extensión, y tienen que dar los mismos
	@# bytes (ADR 0040). Van aquí porque necesitan navegador/ instalado.
	ESFINGE_CRUZADA=1 $(GO) test -count=1 -run Cruzada ./internal/boveda ./internal/codigos ./internal/cuenta ./internal/navegador
	@# Y el servidor de cuentas: tipos y sus pruebas, dentro del motor de Workers
	@# de verdad. Sin conexión con Cloudflare: todo corre en local.
	cd servidor && $(PNPM) run comprobar
	@# Y la extensión cargada de verdad, con cuenta y sin la aplicación, contra ese
	@# servidor levantado aquí (ADR 0040).
	cd navegador && $(PNPM) exec playwright test -c pruebas-reales
	@# Y el cliente y la sincronización contra ese mismo servidor, levantado en
	@# local: la tubería entera, de la bóveda de un equipo a la de otro.
	@# Y la línea de comandos, que desde la ADR 0057 también da de alta una cuenta y
	@# sincroniza —lo que un servidor necesita para recibir las bóvedas que se le
	@# marquen—: eso solo se puede probar contra el servidor de verdad.
	herramientas/con-servidor.sh $(GO) test -race -count=1 ./internal/cuenta ./internal/sincro ./internal/app ./internal/cli

## servidor: levanta el servidor de cuentas en local, con el buzón de pruebas
.PHONY: servidor
servidor:
	cd servidor && $(PNPM) install --frozen-lockfile && $(PNPM) exec wrangler d1 migrations apply BD --local --env pruebas
	@# En el 8790: el 8787 de siempre lo tiene ocupado otro programa en la máquina de desarrollo.
	cd servidor && $(PNPM) exec wrangler dev --env pruebas --port 8790 --var JURISDICCION: --var PIMIENTA:pimienta-local-de-desarrollo-0123456789 --var SECRETO_PRELOGIN:secreto-local-de-desarrollo-0123456789

## contraste: mide las parejas de color de los dos temas y las lista
.PHONY: contraste
contraste:
	$(GO) test ./internal/tema/ -run TestContrasteDeTodosLosTemas -v

## tokens: regenera los colores y medidas que consume la interfaz
.PHONY: tokens
tokens:
	$(GO) run ./cmd/tokens

## icono: rasteriza los SVG a los PNG que piden los sistemas y la portada
.PHONY: icono
icono:
	cd $(FRONT) && $(PNPM) run icono

## descargas: reescribe la tabla de descargas del README para una versión
.PHONY: descargas
descargas:
	@herramientas/actualizar-descargas.sh "$(VERSION)"

## ventana-dmg: dibuja cómo quedará la ventana del DMG, sin necesidad de un Mac
.PHONY: ventana-dmg
ventana-dmg:
	cd $(FRONT) && node herramientas/ventana-dmg.mjs

## dmg: la imagen de disco de macOS. Solo funciona en un Mac con create-dmg
.PHONY: dmg
dmg: app
	@empaquetado/macos/armar-dmg.sh "$(VERSION)"

## e2e: mueve la interfaz de verdad contra el Go de verdad, en los dos temas
.PHONY: e2e
e2e:
	cd $(FRONT) && $(PNPM) exec playwright test

## capturas-windows: retrata la interfaz con el aspecto de Windows, en los dos temas
##
## Lo único con lo que se puede mirar Windows desde aquí (ADR 0064). Se borra la
## carpeta antes a propósito: la captura que se mira tiene que ser la que se acaba
## de sacar, y un fichero viejo que se queda ahí ya costó una vuelta entera.
.PHONY: capturas-windows
capturas-windows:
	@rm -rf $(FRONT)/capturas/windows $(FRONT)/capturas/windows-vidrio
	cd $(FRONT) && CAPTURAS=1 CAPTURAS_SISTEMA=windows $(PNPM) exec playwright test capturas
	cd $(FRONT) && CAPTURAS=1 CAPTURAS_SISTEMA=windows CAPTURAS_VIDRIO=si $(PNPM) exec playwright test capturas
	@echo "En $(FRONT)/capturas/windows y windows-vidrio"

## capturas-macos: retrata la interfaz con el aspecto de macOS, en los dos temas
##
## Con vidrio y sin él: en macOS la ventana es translúcida siempre, pero el
## material sólo se ve en un Mac, así que lo que se mira aquí es que el CSS pinte
## el fondo donde no hay material (ADR 0017). Se borra la carpeta antes: la
## captura que se mira tiene que ser la que se acaba de sacar.
.PHONY: capturas-macos
capturas-macos:
	@rm -rf $(FRONT)/capturas/darwin $(FRONT)/capturas/darwin-vidrio
	cd $(FRONT) && CAPTURAS=1 CAPTURAS_SISTEMA=darwin $(PNPM) exec playwright test capturas
	cd $(FRONT) && CAPTURAS=1 CAPTURAS_SISTEMA=darwin CAPTURAS_VIDRIO=si $(PNPM) exec playwright test capturas
	@echo "En $(FRONT)/capturas/darwin y darwin-vidrio"

## galeria-macos: monta la galeria de la ventana con lo que haya en capturas/darwin
##
## No dispara nada: lee los PNG y escribe un index.html. La lista de pantallas sale
## del mismo catalogo que usa el recorrido, y **para si falta alguna** de las que el
## catalogo da por retratadas: una galeria a la que le falta media ventana y no lo
## dice es peor que no tenerla.
.PHONY: galeria-macos
galeria-macos:
	cd $(FRONT) && node --experimental-strip-types herramientas/galeria.mjs

## candidatas-macos: retrata las candidatas del rediseno y monta su galeria
##
## Cada candidata vive en frontend/herramientas/variantes-macos, una por fichero:
## la hoja se inyecta despues de cargar y el guion corre sobre el DOM ya pintado,
## asi que **nada experimental entra en sistema-macos.css** hasta que se elija. El
## recorrido afirma que cada una cambia el DOM: una que no enganche daria una
## captura identica a la de hoy, y se estaria decidiendo sobre algo que no esta.
.PHONY: candidatas-macos
candidatas-macos:
	@rm -rf $(FRONT)/capturas/variantes-darwin
	cd $(FRONT) && VARIANTES=1 CAPTURAS_SISTEMA=darwin $(PNPM) exec playwright test variantes
	cd $(FRONT) && node --experimental-strip-types herramientas/galeria-variantes.mjs

## galeria-windows: monta la galeria de la ventana con lo que haya en capturas/windows
##
## La misma que galeria-macos, con las tandas del rediseno de Windows (ADR 0086).
.PHONY: galeria-windows
galeria-windows:
	cd $(FRONT) && GALERIA_SISTEMA=windows node --experimental-strip-types herramientas/galeria.mjs

## candidatas-windows: retrata las candidatas del rediseno de Windows y monta su galeria
##
## El mismo arnes que candidatas-macos: cada candidata vive en
## frontend/herramientas/variantes-windows, y **nada experimental entra en
## sistema-windows.css** hasta que se elija. La ronda se pide con GALERIA_RONDA.
.PHONY: candidatas-windows
candidatas-windows:
	@rm -rf $(FRONT)/capturas/variantes-windows
	cd $(FRONT) && VARIANTES=1 CAPTURAS_SISTEMA=windows $(PNPM) exec playwright test variantes
	cd $(FRONT) && GALERIA_SISTEMA=windows node --experimental-strip-types herramientas/galeria-variantes.mjs

## medir-windows: compara la ventana de Windows con las medidas de WinUI
##
## Un instrumento, no una puerta: recorre las pantallas y dice que pieza se aparta
## de las tablas cosechadas del fuente de WinUI. El informe queda en
## frontend/capturas/auditoria-windows.md.
.PHONY: medir-windows
medir-windows:
	cd $(FRONT) && MEDIR=1 CAPTURAS_SISTEMA=windows $(PNPM) exec playwright test medir-windows --project=claro

## capturas-gnome: retrata la interfaz con el aspecto de GNOME, en los dos temas
##
## Lo único con lo que se puede mirar GNOME desde aquí (ADR 0067). **Sin variante
## de vidrio**: en GNOME la ventana es opaca y el marco lo dibuja GTK, así que no
## hay material que enseñar. Se borra la carpeta antes a propósito: la captura
## que se mira tiene que ser la que se acaba de sacar.
.PHONY: capturas-gnome
capturas-gnome:
	@rm -rf $(FRONT)/capturas/linux-gnome
	cd $(FRONT) && CAPTURAS=1 CAPTURAS_SISTEMA=linux CAPTURAS_ESCRITORIO=gnome $(PNPM) exec playwright test capturas
	@echo "En $(FRONT)/capturas/linux-gnome"

## capturas-kde: las pantallas con el aspecto de KDE Plasma, en los dos temas
.PHONY: capturas-kde
capturas-kde:
	@rm -rf $(FRONT)/capturas/linux-kde
	cd $(FRONT) && CAPTURAS=1 CAPTURAS_SISTEMA=linux CAPTURAS_ESCRITORIO=kde $(PNPM) exec playwright test capturas
	@echo "En $(FRONT)/capturas/linux-kde"

## frontend: construye la interfaz y la deja donde la aplicación la embebe
.PHONY: frontend
frontend: tokens
	cd $(FRONT) && $(PNPM) install --frozen-lockfile && $(PNPM) run build
	@rm -rf internal/interfaz/dist && mkdir -p internal/interfaz/dist
	@cp -r $(FRONT)/dist/. internal/interfaz/dist/

## app: la aplicación con ventana, para este sistema
##
## Necesita la herramienta wails y, en Linux, webkit2gtk y pkg-config. En la
## máquina de desarrollo no están, así que esto se ejecuta en integración
## continua o en el Mac. La parte de Go sí compila en cualquier sitio.
.PHONY: app
app: frontend
	wails build -ldflags "$(LDFLAGS)"

## esfinge: la línea de comandos, para este sistema
.PHONY: esfinge
esfinge:
	CGO_ENABLED=0 $(GO) build -ldflags "$(LDFLAGS)" -o esfinge ./cmd/esfinge

## puente: el proceso que lanza el navegador para hablar con la bóveda
##
## En Windows va con «-H windowsgui», que **no le quita la entrada y la salida
## estándar** —los descriptores los pasa quien lanza el proceso— y sí le quita la
## ventana de consola que si no parpadearía cada pocos minutos mientras se navega.
.PHONY: puente
puente:
	CGO_ENABLED=0 $(GO) build -ldflags "$(LDFLAGS)" -o esfinge-puente ./cmd/esfinge-puente

## mcp: el servidor MCP que lanza un agente de IA para hablar con la bóveda
##
## **Con «-H windowsgui» por lo mismo que el puente** (ADR 0054): lo lanza otro
## programa, conserva la entrada y la salida estándar —que ahí *son* el protocolo— y
## no abre una ventana de consola al arrancar.
.PHONY: mcp
mcp:
	CGO_ENABLED=0 $(GO) build -ldflags "$(LDFLAGS)" -o esfinge-mcp ./cmd/esfinge-mcp

## extension: construye la extensión del navegador, para Chrome y para Firefox
##
## Salen dos porque **los manifiestos no son el mismo**: Chrome quiere un
## service_worker y Firefox una lista de scripts, y el identificador lo elige uno
## en Firefox y lo asigna la tienda en Chrome.
.PHONY: extension
extension:
	cd navegador && $(PNPM) install --frozen-lockfile && VERSION="$(VERSION)" $(PNPM) run build
	cd navegador && NAVEGADOR=firefox VERSION="$(VERSION)" $(PNPM) run build
	@ls -la navegador/dist/*/

## dev: levanta el Go de verdad para poder mover la interfaz en el navegador
.PHONY: dev
dev:
	@echo "Interfaz en http://127.0.0.1:5173 — en otra terminal: cd frontend && pnpm dev"
	$(GO) run -tags dev ./cmd/dev

PLATAFORMAS := \
	linux/amd64 linux/arm64 \
	darwin/amd64 darwin/arm64 \
	windows/amd64 windows/arm64

## publicar: comprueba y compila la línea de comandos para los seis objetivos
.PHONY: publicar
publicar: comprobar publicar-cli

## publicar-cli: los seis binarios de la línea de comandos, sin comprobar antes
##
## Sin cgo no hay nada que enlazar del sistema, y por eso estos sí cruzan de
## plataforma desde aquí. La aplicación con ventana no puede: necesita el webview
## de cada sistema. Va separado de «publicar» para que la publicación automática
## no repita las comprobaciones, que ya corren en su propio flujo.
.PHONY: publicar-cli
publicar-cli:
	@mkdir -p $(DIST)
	@rm -f $(DIST)/esfinge-*-linux-* $(DIST)/esfinge-*-darwin-* \
	       $(DIST)/esfinge-*-windows-* $(DIST)/SHA256SUMS
	@for p in $(PLATAFORMAS); do \
		os=$${p%/*}; arch=$${p#*/}; \
		ext=""; [ "$$os" = "windows" ] && ext=".exe"; \
		nombre="esfinge-$(VERSION)-$$os-$$arch$$ext"; \
		echo "  $$nombre"; \
		CGO_ENABLED=0 GOOS=$$os GOARCH=$$arch $(GO) build -ldflags "$(LDFLAGS)" \
			-o "$(DIST)/$$nombre" ./cmd/esfinge || exit 1; \
		puente="esfinge-puente-$(VERSION)-$$os-$$arch$$ext"; \
		echo "  $$puente"; \
		enlazador="$(LDFLAGS)"; \
		[ "$$os" = "windows" ] && enlazador="$$enlazador -H windowsgui"; \
		CGO_ENABLED=0 GOOS=$$os GOARCH=$$arch $(GO) build -ldflags "$$enlazador" \
			-o "$(DIST)/$$puente" ./cmd/esfinge-puente || exit 1; \
		servidor="esfinge-mcp-$(VERSION)-$$os-$$arch$$ext"; \
		echo "  $$servidor"; \
		CGO_ENABLED=0 GOOS=$$os GOARCH=$$arch $(GO) build -ldflags "$$enlazador" \
			-o "$(DIST)/$$servidor" ./cmd/esfinge-mcp || exit 1; \
	done
	@cd $(DIST) && sha256sum esfinge-* > SHA256SUMS
	@ls -lh $(DIST)

## instalar: compila e instala la línea de comandos en esta máquina Linux
.PHONY: instalar
instalar: esfinge
	@chmod +x empaquetado/linux/instalar.sh
	@cp esfinge empaquetado/linux/esfinge
	@empaquetado/linux/instalar.sh; estado=$$?; rm -f empaquetado/linux/esfinge; exit $$estado

## limpiar: borra lo construido
.PHONY: limpiar
limpiar:
	rm -rf $(DIST) esfinge $(FRONT)/dist internal/interfaz/dist/assets
	rm -rf $(FRONT)/test-results $(FRONT)/playwright-report

## ayuda: esta lista
.PHONY: ayuda
ayuda:
	@grep -E '^## ' $(MAKEFILE_LIST) | sed 's/^## /  /'
