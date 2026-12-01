//go:build linux && cgo && webkit2_41 && !dev

package main

// El marco de la ventana en Linux (ADR 0074): lo dibuja GTK y la barra de
// Esfinge va dentro.
//
// # Por qué no vale `Frameless`, que es lo que se intentó dos veces
//
// `Frameless` hace que Wails llame a `SetDecorated(false)`. **GNOME lo respeta y
// KDE no**, y la razón está en el fuente de GTK: `_gtk_window_request_csd` sale
// sin hacer nada si la ventana no va decorada, así que **una ventana sin decorar
// no usa decoraciones de cliente**, no le dice nada al compositor y KWin le pone
// la suya. El cliente lo vio en Kubuntu con la 2.81.1: **dos ventanas**, la de
// KWin por fuera y la nuestra por dentro.
//
// # Lo que se hace, que es lo que hace Apolo
//
// Dejar que GTK decore —así enciende las decoraciones de cliente, con su sombra,
// sus esquinas y su borde de redimensionado— y **cambiarle la barra por una
// vacía**, para que la nuestra quede donde tiene que quedar.
//
// Lo que permite hacerlo con la ventana ya abierta es un detalle de
// `gtk_window_set_titlebar`, leído en su fuente y no supuesto: deshace la
// ventana **sólo** si pasa de no tener barra a tener una, o al revés. Cambiar
// la que ya hay por otra no la deshace, y por eso no se lleva por delante el
// webview. Con la ventana sin abrir no se podría: Wails llama a `OnStartup`
// **en una goroutine**, a la vez que muestra la ventana, así que no hay un
// momento anterior del que fiarse.
//
// # Y por qué sólo en Wayland
//
// En X11 lo normal es que el marco lo dibuje el gestor de ventanas y GTK no
// ponga ninguno: ahí la ventana no tiene barra que cambiar, y pedírselo **sí**
// la desharía. Lo decide `entorno.WaylandDeAqui()` antes de crear la ventana, y
// donde no se cumple Esfinge se queda con la barra del sistema.
//
// # Lo que no se puede comprobar aquí
//
// Esto es cgo contra GTK y **en este VPS no hay cabeceras de GTK ni pantalla**,
// igual que pasa con `vidrio_darwin.go` y AppKit. Lo compila la máquina de la
// publicación y se mira en una máquina con escritorio.
//
// Por eso cuelga de **`webkit2_41`**, que es la etiqueta con la que se compila
// la aplicación de Linux —`wails build … -tags webkit2_41`, porque Ubuntu ya no
// trae la 4.0—: aquí no está puesta, así que `go vet ./...` y los seis objetivos
// de `make comprobar` se llevan el sustituto y no se topan con que falta
// `pkg-config`. Con `darwin && cgo` bastaba porque esta máquina no es un Mac; en
// Linux hace falta decir **qué** compilación es. Por eso **se puede apagar
// desde fuera** con `ESFINGE_SIN_MARCO`, que es lo mismo que se hizo con el menú
// de Snap: lo que no se puede ejecutar aquí tiene que poder descartarse sin
// recompilar.

/*
#cgo pkg-config: gtk+-3.0
#include <gtk/gtk.h>
#include <stdlib.h>

// La ventana de Esfinge: la única de nivel superior que hay al arrancar. Los
// menús emergentes también son «toplevels» de GTK, así que se filtra por tipo.
static GtkWindow *esfinge_ventana(void) {
  GList *todas = gtk_window_list_toplevels();
  GtkWindow *cual = NULL;
  for (GList *n = todas; n != NULL; n = n->next) {
    GtkWidget *w = GTK_WIDGET(n->data);
    if (!GTK_IS_WINDOW(w)) continue;
    if (gtk_window_get_window_type(GTK_WINDOW(w)) != GTK_WINDOW_TOPLEVEL) continue;
    if (!gtk_widget_get_realized(w)) continue;
    cual = GTK_WINDOW(w);
    break;
  }
  g_list_free(todas);
  return cual;
}

typedef struct {
  gchar *css;
  guint  intentos;
} EsfingeMarco;

static gboolean esfinge_poner_marco(gpointer datos) {
  EsfingeMarco *m = (EsfingeMarco *)datos;

  GtkWindow *v = esfinge_ventana();
  if (v == NULL) {
    // Todavía no está: se vuelve a intentar. Wails la muestra desde otro sitio,
    // así que esto puede llegar antes. Con tope, para no quedarse girando.
    if (++m->intentos < 200) return G_SOURCE_CONTINUE;
    g_free(m->css);
    g_free(m);
    return G_SOURCE_REMOVE;
  }

  // **Y sólo si GTK ya la decora él**, que es lo que dice que hay una barra que
  // cambiar. Sin eso, `gtk_window_set_titlebar` desharía la ventana y se
  // llevaría el webview por delante. La clase `csd` es lo que GTK pone cuando
  // enciende las decoraciones de cliente.
  GtkStyleContext *ctx = gtk_widget_get_style_context(GTK_WIDGET(v));
  if (gtk_style_context_has_class(ctx, GTK_STYLE_CLASS_CSD)) {
    // **Y se muestra**: un widget sin mostrar no entra en el reparto de sitio y
    // GTK se queja. Mostrado y vacío, con lo que dice la hoja —`min-height: 0`
    // y sin relleno— mide cero, que es lo que se busca.
    GtkWidget *barra = gtk_event_box_new();
    gtk_widget_show(barra);
    gtk_window_set_titlebar(v, barra);
  }

  GtkCssProvider *hoja = gtk_css_provider_new();
  if (gtk_css_provider_load_from_data(hoja, m->css, -1, NULL)) {
    GdkScreen *pantalla = gtk_widget_get_screen(GTK_WIDGET(v));
    if (pantalla != NULL) {
      // **Para la pantalla y no para la ventana**: es lo que permite hacerlo sin
      // tener el puntero de la ventana desde Go, que Wails no expone.
      gtk_style_context_add_provider_for_screen(
          pantalla, GTK_STYLE_PROVIDER(hoja), GTK_STYLE_PROVIDER_PRIORITY_APPLICATION);
    }
  }
  g_object_unref(hoja);

  g_free(m->css);
  g_free(m);
  return G_SOURCE_REMOVE;
}

static void esfinge_marco(const char *css) {
  EsfingeMarco *m = g_new0(EsfingeMarco, 1);
  m->css = g_strdup(css);
  // `g_idle_add` se puede llamar desde cualquier hilo y **ejecuta en el bucle
  // de GTK**, que es lo único que admite tocar widgets. Desde la goroutine de
  // `OnStartup` no se puede llamar a GTK directamente.
  g_idle_add(esfinge_poner_marco, m);
}
*/
import "C"

import (
	"os"
	"unsafe"
)

// ponerElMarcoDeLinux le pide a GTK que dibuje el marco y le quita su barra.
//
// Se llama desde `OnStartup`, que en Linux corre en una goroutine a la vez que
// la ventana se muestra: por eso el trabajo de verdad se encola en el bucle de
// GTK y se reintenta hasta que la ventana existe.
func ponerElMarcoDeLinux(css string) {
	if os.Getenv("ESFINGE_SIN_MARCO") != "" || css == "" {
		return
	}
	c := C.CString(css)
	defer C.free(unsafe.Pointer(c))
	C.esfinge_marco(c)
}
