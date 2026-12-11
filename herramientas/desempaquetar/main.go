// Saca un zip en una carpeta.
//
//	go run ./herramientas/desempaquetar <fichero.zip> <carpeta>
//
// **Y está en Go y no en `sh` por la misma razón que `armar-mcpb`: la máquina Windows
// de GitHub no trae `unzip`.** Es la tercera vez que esto cuesta algo aquí —antes fue
// `zip` armando el `.mcpb`— y la regla ya está escrita: una herramienta de línea de
// órdenes que está en los tres sistemas de desarrollo puede no estar en los tres de la
// publicación. Lo que sí hay en los tres trabajos es Go, porque los tres compilan
// Esfinge.
//
// Las dos alternativas son peores. `Compress-Archive`/`Expand-Archive` de PowerShell
// serían **un camino aparte sólo para Windows**, o sea el que nadie prueba desde aquí.
// Y `tar -xf` es una trampa: el `tar` de Windows es bsdtar y sabe leer un zip, pero el
// que encuentra `bash` en esa máquina es **el de Git for Windows, que es GNU tar y no
// sabe**, así que habría fallado por un motivo que no se parece a la causa.
//
// Esto no conserva el permiso de ejecución, y da igual: lo que se saca aquí es NSIS en
// Windows. Si algún día hace falta en macOS o en Linux, se añade **y se afirma**, que es
// lo que faltó la vez del `.mcpb`.
package main

import (
	"archive/zip"
	"fmt"
	"io"
	"os"
	"path/filepath"
	"strings"
)

func main() {
	if len(os.Args) != 3 {
		fmt.Fprintln(os.Stderr, "uso: desempaquetar <fichero.zip> <carpeta>")
		os.Exit(2)
	}
	if err := sacar(os.Args[1], os.Args[2]); err != nil {
		fmt.Fprintln(os.Stderr, "no se ha podido desempaquetar:", err)
		os.Exit(1)
	}
}

func sacar(zipPath, destino string) error {
	r, err := zip.OpenReader(zipPath)
	if err != nil {
		return err
	}
	defer r.Close()

	raiz, err := filepath.Abs(destino)
	if err != nil {
		return err
	}
	for _, f := range r.File {
		// Un nombre de dentro del zip puede subir de carpeta («../..») y escribir donde
		// le dé la gana: se comprueba que lo que sale cae dentro del destino.
		ruta := filepath.Join(raiz, filepath.FromSlash(f.Name))
		if !strings.HasPrefix(ruta, raiz+string(os.PathSeparator)) && ruta != raiz {
			return fmt.Errorf("el zip trae una ruta que se sale: %q", f.Name)
		}
		if f.FileInfo().IsDir() {
			if err := os.MkdirAll(ruta, 0o755); err != nil {
				return err
			}
			continue
		}
		if err := os.MkdirAll(filepath.Dir(ruta), 0o755); err != nil {
			return err
		}
		if err := copiar(f, ruta); err != nil {
			return fmt.Errorf("%s: %w", f.Name, err)
		}
	}
	return nil
}

func copiar(f *zip.File, ruta string) error {
	dentro, err := f.Open()
	if err != nil {
		return err
	}
	defer dentro.Close()

	fuera, err := os.OpenFile(ruta, os.O_WRONLY|os.O_CREATE|os.O_TRUNC, 0o644)
	if err != nil {
		return err
	}
	if _, err := io.Copy(fuera, dentro); err != nil {
		fuera.Close()
		return err
	}
	return fuera.Close()
}
