package main

import (
	"archive/zip"
	"os"
	"path/filepath"
	"testing"
)

// Saca un zip con una carpeta dentro y comprueba lo que queda en el disco.
func TestSacaElArbolEntero(t *testing.T) {
	zipPath := armar(t, map[string]string{
		"nsis-3.10/makensis.exe":         "no es un exe de verdad",
		"nsis-3.10/Include/Sections.nsh": "cabeceras",
	})
	destino := t.TempDir()
	if err := sacar(zipPath, destino); err != nil {
		t.Fatalf("no ha sacado el zip: %v", err)
	}
	for ruta, quiero := range map[string]string{
		"nsis-3.10/makensis.exe":         "no es un exe de verdad",
		"nsis-3.10/Include/Sections.nsh": "cabeceras",
	} {
		b, err := os.ReadFile(filepath.Join(destino, filepath.FromSlash(ruta)))
		if err != nil {
			t.Fatalf("falta %s: %v", ruta, err)
		}
		if string(b) != quiero {
			t.Errorf("%s: tiene %q y esperaba %q", ruta, b, quiero)
		}
	}
}

// Un zip puede traer un nombre que sube de carpeta y escribir fuera del destino. Lo que
// se baja aquí viene con su suma comprobada, así que esto es un cinturón; pero el día
// que esta herramienta se use para otra cosa, el cinturón es lo único que queda.
func TestUnNombreQueSeSaleNoSeEscribe(t *testing.T) {
	zipPath := armar(t, map[string]string{"../fuera.txt": "esto no debería escribirse"})
	padre := t.TempDir()
	destino := filepath.Join(padre, "dentro")

	if err := sacar(zipPath, destino); err == nil {
		t.Fatal("ha dicho que todo bien con una ruta que se sale")
	}
	if _, err := os.Stat(filepath.Join(padre, "fuera.txt")); err == nil {
		t.Error("ha escrito fuera del destino")
	}
}

func armar(t *testing.T, ficheros map[string]string) string {
	t.Helper()
	ruta := filepath.Join(t.TempDir(), "prueba.zip")
	f, err := os.Create(ruta)
	if err != nil {
		t.Fatal(err)
	}
	w := zip.NewWriter(f)
	for nombre, cuerpo := range ficheros {
		dentro, err := w.Create(nombre)
		if err != nil {
			t.Fatal(err)
		}
		if _, err := dentro.Write([]byte(cuerpo)); err != nil {
			t.Fatal(err)
		}
	}
	if err := w.Close(); err != nil {
		t.Fatal(err)
	}
	if err := f.Close(); err != nil {
		t.Fatal(err)
	}
	return ruta
}
