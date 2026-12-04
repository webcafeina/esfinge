//go:build !windows

package ventana

// Estado no mira nada aquí. Existe por lo mismo que `Montar`: una etiqueta de
// compilación que excluye un sistema es una promesa, y si la pareja no está, el
// día que alguien la llame desde `main.go` lo que falla es la compilación de un
// sistema que aquí no se cruza.
func Estado(clase string) string {
	return "estado de la ventana: sólo se mira en Windows"
}
