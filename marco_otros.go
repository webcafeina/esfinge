//go:build !dev && (!linux || !cgo || !webkit2_41)

package main

// ponerElMarcoDeLinux no hace nada fuera de Linux.
//
// En Windows el marco lo conserva Wails con `ExtendFrameIntoClientArea` y en
// macOS lo pone el sistema. Esto es sólo de GTK: ver marco_linux.go.
func ponerElMarcoDeLinux(string) {}
