//go:build darwin && cgo && !dev

package main

// El vidrio de verdad en los controles, desde macOS 26 (ADR 0085).
//
// WebKit tiene una propiedad de CSS propia de Apple,
// `-apple-visual-effect: -apple-system-glass-material`, que pinta debajo de un
// elemento el material de vidrio del sistema, con su refracción. Viene apagada,
// detrás de una preferencia privada de WKPreferences. Aquí se enciende, si
// existe, y se apunta si se ha podido: con un sí, la interfaz carga
// `vidrio-macos.css`; sin él se queda la imitación de `sistema-macos.css`.
//
// Es la técnica que Apolo lleva desde su v0.14.1, vista en el Mac del cliente.
// Es API privada, así que vale fuera de la Mac App Store, que es como se
// distribuye Esfinge.
//
// **Este fichero no se puede ejecutar aquí, y lo peor que puede pasar tiene que
// ser que no haya vidrio.** Por eso va aparte de `vidrio_darwin.go`, pregunta
// antes de cada paso, envuelve el bloque en `@try` y a Go solo le devuelve un
// entero: las reglas que dejó la 2.9.1, que no arrancaba.

/*
#cgo CFLAGS: -x objective-c
#cgo LDFLAGS: -framework Cocoa -framework WebKit

#import <Cocoa/Cocoa.h>
#import <WebKit/WebKit.h>
#import <stdatomic.h>

// Solo la declaración, para que el compilador sepa la forma del mensaje: quien
// lo implementa es WebKit, y se pregunta si está antes de mandarlo.
@interface WKPreferences (EsfingeVidrio)
- (void)_setUseSystemAppearance:(BOOL)si;
@end

// 0, todavía no se sabe; 1, encendido; -1, no se ha podido.
static atomic_int estadoDelVidrioDeControles = 0;

// encenderEn busca el WKWebView en el árbol y le enciende la preferencia.
static BOOL encenderEn(NSView *vista) {
	if (vista == nil) {
		return NO;
	}
	if ([vista isKindOfClass:[WKWebView class]]) {
		WKPreferences *preferencias = [[(WKWebView *)vista configuration] preferences];
		if (![preferencias respondsToSelector:@selector(_setUseSystemAppearance:)]) {
			return NO;
		}
		[preferencias _setUseSystemAppearance:YES];
		return YES;
	}
	for (NSView *hija in [vista subviews]) {
		if (encenderEn(hija)) {
			return YES;
		}
	}
	return NO;
}

static void EncenderElVidrioDeLosControles(void) {
	dispatch_async(dispatch_get_main_queue(), ^{
		int resultado = -1;
		@try {
			// La clase que trae Liquid Glass. Antes de macOS 26 la preferencia
			// existe y el material no, así que encenderla no daría nada.
			if (NSClassFromString(@"NSGlassEffectView") != nil) {
				for (NSWindow *ventana in [NSApp windows]) {
					if (encenderEn([ventana contentView])) {
						resultado = 1;
					}
				}
			}
		} @catch (NSException *fallo) {
			resultado = -1;
		}
		atomic_store(&estadoDelVidrioDeControles, resultado);
	});
}

static int EstadoDelVidrioDeControles(void) {
	return atomic_load(&estadoDelVidrioDeControles);
}
*/
import "C"

func encenderElVidrioDeLosControles() { C.EncenderElVidrioDeLosControles() }

func estadoDelVidrioDeControles() int { return int(C.EstadoDelVidrioDeControles()) }
