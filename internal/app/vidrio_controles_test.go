package app

import (
	"sync/atomic"
	"testing"
	"time"
)

// TestElVidrioDeLosControlesSeEsperaPeroNoMucho prueba las cuatro respuestas que
// puede dar el hilo de la ventana, porque ese hilo aquí no existe.
//
// La que importa es la segunda: la interfaz pregunta **antes** de que AppKit haya
// contestado, y sin espera eso sería un «no» en un Mac que sí tiene vidrio. Y la
// tercera es la que impide que la espera deje a alguien sin ventana.
func TestElVidrioDeLosControlesSeEsperaPeroNoMucho(t *testing.T) {
	const plazo = 300 * time.Millisecond

	t.Run("ya encendido", func(t *testing.T) {
		a := &App{}
		MarcarVidrioDeControles(a, func() int { return 1 }, plazo)
		if !a.Plataforma().VidrioControles {
			t.Error("está encendido y la ventana no se entera")
		}
	})

	t.Run("se enciende mientras se pregunta", func(t *testing.T) {
		a := &App{}
		var estado atomic.Int32
		MarcarVidrioDeControles(a, func() int { return int(estado.Load()) }, 10*time.Second)
		go func() {
			time.Sleep(40 * time.Millisecond)
			estado.Store(1)
		}()
		if !a.Plataforma().VidrioControles {
			t.Error("AppKit ha contestado que sí un momento después y se ha dado por un no")
		}
	})

	t.Run("no contesta nunca", func(t *testing.T) {
		a := &App{}
		MarcarVidrioDeControles(a, func() int { return 0 }, plazo)
		antes := time.Now()
		if a.Plataforma().VidrioControles {
			t.Error("nadie ha contestado y se ha dado por un sí: las cápsulas saldrían sin fondo")
		}
		if d := time.Since(antes); d < plazo || d > 20*plazo {
			t.Errorf("ha esperado %v, y el plazo es %v", d, plazo)
		}
	})

	t.Run("no se ha podido", func(t *testing.T) {
		a := &App{}
		MarcarVidrioDeControles(a, func() int { return -1 }, time.Minute)
		antes := time.Now()
		if a.Plataforma().VidrioControles {
			t.Error("AppKit ha dicho que no y se ha dado por un sí")
		}
		if d := time.Since(antes); d > 5*time.Second {
			t.Errorf("ya había contestado que no y aun así ha esperado %v", d)
		}
	})

	t.Run("sin nadie a quien preguntar", func(t *testing.T) {
		if (&App{}).Plataforma().VidrioControles {
			t.Error("fuera de macOS no hay vidrio de los controles")
		}
	})
}

// El plazo va delante del primer pintado, así que no puede crecer sin que nadie lo
// note: pasado de ahí, una ventana lenta se lee como una ventana que no abre.
func TestElPlazoDelVidrioEsCorto(t *testing.T) {
	if PlazoDelVidrio <= 0 || PlazoDelVidrio > time.Second {
		t.Errorf("el plazo del vidrio es %v: va delante del primer pintado", PlazoDelVidrio)
	}
}
