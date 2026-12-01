//go:build linux && cgo && webkit2_41 && !dev

package main

// El marco de la ventana en Linux (ADR 0074): lo dibuja GTK y la barra de
// Esfinge va dentro.
//
// # Por qué GNOME salió bien a la primera y KDE costó tres intentos
//
// No es cosa de Esfinge: **es una regla de GTK**, y está escrita en
// `gtk_window_should_use_csd` (`gtk/gtkwindow.c`, línea 6174 de la rama 3.24):
//
//	if (GDK_IS_WAYLAND_DISPLAY (...))
//	  return !gdk_wayland_display_prefers_ssd (gdk_display);
//
// O sea que en Wayland GTK **le pregunta al compositor si prefiere decorar él**.
// Mutter no ofrece ese protocolo —el `org_kde_kwin_server_decoration` de KDE— y
// KWin sí, así que en GNOME GTK dibuja el marco y **en KDE le pide la barra a
// KWin a propósito**. Al realizar la ventana, `gtk_window_realize` anuncia
// `announce_ssd` si la ventana no es de decoración de cliente, y ahí es donde
// KWin se entera de que le toca.
//
// De ahí las dos barras que vio el cliente: la de KWin por fuera y la de
// Esfinge por dentro. Y de ahí que `Frameless` tampoco valiera —una ventana sin
// decorar no usa decoraciones de cliente, no anuncia nada y KWin decora igual—.
//
// # Lo único que lo cambia, y por qué
//
// `gtk_window_set_titlebar` llama a `gtk_window_enable_csd`, que pone
// `client_decorated`. Con eso, al realizar, GTK anuncia `announce_csd` y **KWin
// deja de decorar**, mientras GTK dibuja su sombra, sus esquinas y su borde de
// redimensionado. Es lo mismo que consigue Apolo, donde la barra vacía la pone
// tao al crear la ventana.
//
// Así que hay **dos casos, y antes sólo se trataba uno**:
//
//   - **GNOME**: GTK ya ha creado su propia barra. Se le cambia por una vacía, y
//     eso **no deshace la ventana** —`set_titlebar` sólo la deshace al pasar de
//     no tener barra a tener una, o al revés—.
//   - **KDE**: GTK **no ha creado ninguna**, porque decidió que decora KWin. Hay
//     que ponerle una, y eso sí deshace la ventana: GTK avisa, la vuelve a
//     realizar y la vuelve a mapear él mismo. Es el precio de que el webview ya
//     esté dentro cuando llegamos, y no hay momento anterior donde ponerse:
//     Wails llama a `OnStartup` **en una goroutine**, a la vez que muestra la
//     ventana, y el bucle de GTK no empieza hasta después.
//
// Mi versión anterior exigía la clase `csd` para tocar nada, y en KDE esa clase
// **no está** justamente porque GTK no va a decorar: así que no hacía nada y el
// fallo seguía igual. La guarda describía el caso que ya funcionaba.
//
// # Y por qué sólo en Wayland
//
// En X11, `should_use_csd` mira otra cosa —si el gestor de ventanas entiende
// `_GTK_FRAME_EXTENTS`— y ahí GTK ya dibuja el marco solo. Lo decide
// `entorno.WaylandDeAqui()` antes de crear la ventana, y donde no se cumple
// Esfinge se queda con la barra del sistema, igual que Apolo.
//
// # Deja dicho lo que ha hecho
//
// Nada de esto se puede ejecutar aquí, así que **escribe una línea** en
// `marco.log`, al lado de la configuración: si vuelve a salir mal, esa línea
// dice en cuál de los dos casos entró y qué encontró, en vez de haber que
// deducirlo de una captura. Es la regla de «un fallo mudo no se depura».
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
  gchar *registro;
  guint  intentos;
} EsfingeMarco;

// Deja una línea en el registro del marco. Es lo único que va a poder mirar
// quien tenga el escritorio delante: aquí no hay GTK con el que reproducir esto.
static void esfinge_apunte(const char *ruta, const char *texto) {
  if (ruta == NULL || *ruta == '\0') return;
  FILE *f = fopen(ruta, "a");
  if (f == NULL) return;
  fprintf(f, "%s\n", texto);
  fclose(f);
}

static gboolean esfinge_poner_marco(gpointer datos) {
  EsfingeMarco *m = (EsfingeMarco *)datos;

  GtkWindow *v = esfinge_ventana();
  if (v == NULL) {
    // Todavía no está: se vuelve a intentar. Wails la muestra desde otro sitio,
    // así que esto puede llegar antes. Con tope, para no quedarse girando.
    if (++m->intentos < 200) return G_SOURCE_CONTINUE;
    esfinge_apunte(m->registro, "marco: la ventana no apareció en 200 intentos");
    g_free(m->css);
    g_free(m->registro);
    g_free(m);
    return G_SOURCE_REMOVE;
  }

  GtkStyleContext *ctx = gtk_widget_get_style_context(GTK_WIDGET(v));
  gboolean csd = gtk_style_context_has_class(ctx, GTK_STYLE_CLASS_CSD);
  GtkWidget *habia = gtk_window_get_titlebar(v);

  // **Una barra vacía, pase lo que pase.** Si GTK ya puso la suya se la
  // cambiamos —y no deshace nada—; si no puso ninguna, que es lo que hace KDE,
  // se la ponemos: eso enciende `client_decorated`, GTK le dice a KWin que
  // decora él, y de paso deshace y vuelve a montar la ventana por su cuenta.
  //
  // Y se muestra: un widget sin mostrar no entra en el reparto de sitio. Vacío y
  // con lo que dice la hoja —`min-height: 0` y sin relleno— mide cero.
  GtkWidget *barra = gtk_event_box_new();
  gtk_widget_show(barra);
  gtk_window_set_titlebar(v, barra);

  GtkCssProvider *hoja = gtk_css_provider_new();
  gboolean cargada = gtk_css_provider_load_from_data(hoja, m->css, -1, NULL);
  if (cargada) {
    GdkScreen *pantalla = gtk_widget_get_screen(GTK_WIDGET(v));
    if (pantalla != NULL) {
      // **Para la pantalla y no para la ventana**: es lo que permite hacerlo sin
      // tener el puntero de la ventana desde Go, que Wails no expone.
      gtk_style_context_add_provider_for_screen(
          pantalla, GTK_STYLE_PROVIDER(hoja), GTK_STYLE_PROVIDER_PRIORITY_APPLICATION);
    }
  }
  g_object_unref(hoja);

  {
    GdkDisplay *d = gtk_widget_get_display(GTK_WIDGET(v));
    char *linea = g_strdup_printf(
        "marco: pantalla=%s · barra que había=%s · clase csd antes=%s · hoja=%s · intentos=%u",
        d != NULL ? G_OBJECT_TYPE_NAME(d) : "?",
        habia != NULL ? G_OBJECT_TYPE_NAME(habia) : "ninguna",
        csd ? "sí" : "no",
        cargada ? "puesta" : "NO SE PUDO LEER",
        m->intentos);
    esfinge_apunte(m->registro, linea);
    g_free(linea);
  }

  g_free(m->css);
  g_free(m->registro);
  g_free(m);
  return G_SOURCE_REMOVE;
}

static void esfinge_marco(const char *css, const char *registro) {
  EsfingeMarco *m = g_new0(EsfingeMarco, 1);
  m->css = g_strdup(css);
  m->registro = g_strdup(registro);
  // `g_idle_add` se puede llamar desde cualquier hilo y **ejecuta en el bucle
  // de GTK**, que es lo único que admite tocar widgets. Desde la goroutine de
  // `OnStartup` no se puede llamar a GTK directamente.
  g_idle_add(esfinge_poner_marco, m);
}
*/
import "C"

import (
	"os"
	"path/filepath"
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
	r := C.CString(registroDelMarco())
	defer C.free(unsafe.Pointer(r))
	C.esfinge_marco(c, r)
}

// registroDelMarco es dónde queda dicho qué se encontró y qué se hizo.
//
// Al lado de la configuración, no de la bóveda: aquí no va nada de dentro —ni
// la ventana, ni el título, ni qué bóveda hay abierta—, sólo la forma de la
// ventana. Si no hay dónde escribir, se calla: esto no puede impedir arrancar.
func registroDelMarco() string {
	dir, err := os.UserConfigDir()
	if err != nil {
		return ""
	}
	dir = filepath.Join(dir, "esfinge")
	if err := os.MkdirAll(dir, 0o700); err != nil {
		return ""
	}
	return filepath.Join(dir, "marco.log")
}
