//go:build !dev && (!darwin || !cgo)

package main

// Fuera de macOS no hay material que encender: ver vidrio_controles_darwin.go.
func encenderElVidrioDeLosControles() {}

func estadoDelVidrioDeControles() int { return -1 }
