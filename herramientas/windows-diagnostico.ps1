# Acota por qué Esfinge no abre en Windows, en una sentada y sin recompilar.
#
# **Este fichero va con marca de orden de bytes (BOM), y no es un adorno.**
# PowerShell 5.1 —el que trae Windows— sólo sabe que esto es UTF-8 si la lleva;
# sin ella lo lee en la codificación del sistema y se come las tildes y el «¿»,
# que es exactamente lo que le pasó al guion del instalador. Hay editores que la
# quitan al guardar: lo vigila `TestElGuionDelInstaladorLlevaBOM`.
#
# Esfinge no abre en Windows desde la 2.72.0 y aquí no hay ningún Windows donde
# ejecutarla: lo que decide es una medición en la máquina de quien lo sufre, nunca
# lo que parezca razonable desde el servidor de desarrollo. Esto es esa medición,
# escrita para que cueste una pegada en PowerShell en vez de doce pasos a mano.
#
# Hace cuatro arranques —uno normal y uno por interruptor—, con el rastro
# encendido, matando los procesos que queden entre uno y otro, y se lleva los tres
# registros de cada arranque a su carpeta. Lo que queda al final es un `.zip` que
# contesta dos preguntas: **por dónde se queda** y **cuál de los tres es**.
#
# Cómo se usa, desde la carpeta donde esté `Esfinge.exe`:
#
#     powershell -ExecutionPolicy Bypass -File .\windows-diagnostico.ps1
#
# **Y aquí no hay PowerShell, así que esto se comprobó en un contenedor.** Un
# guion de medir que no parsea cuesta otra ida y vuelta con quien lo sufre, y
# PowerShell 5.1 —el que trae Windows— es más estricto que el 7: `if` como
# expresión, por ejemplo, allí ni parsea. Se comprueba así, y lo que vale es que
# **imprima la versión del analizador**: sin eso, el módulo puede no cargar y el
# «nada que objetar» es falso —pasó a la primera—.
#
#     docker run --rm -v "$PWD/herramientas/windows-diagnostico.ps1:/g.ps1:ro" \
#       mcr.microsoft.com/powershell:7.5-ubuntu-24.04 pwsh -NoProfile -Command '
#         $ErrorActionPreference = "Stop"
#         Install-Module PSScriptAnalyzer -Force -Scope CurrentUser | Out-Null
#         Import-Module PSScriptAnalyzer
#         "analizador: " + (Get-Module PSScriptAnalyzer).Version
#         $r = Invoke-ScriptAnalyzer -Path /g.ps1 -IncludeRule UseCompatibleSyntax -Settings @{
#           Rules = @{ UseCompatibleSyntax = @{ Enable = $true; TargetVersions = @("5.1","7.0") } } }
#         if ($r) { $r | Format-List RuleName,Line,Message; exit 1 }
#         "sintaxis compatible con 5.1"'
#
# No va en `make comprobar`: pide contenedor y red, y la puerta de aquí no los
# tiene. Se corre a mano al tocar este fichero. El 2026-12-04 salió limpio con el
# analizador 1.25.0.
#
# **No toca nada de la bóveda.** Lo único que aparta son los tres ficheros de
# registro de `%APPDATA%\Esfinge`; las preferencias y las bóvedas se quedan donde
# están, y Esfinge no abre ninguna sin su contraseña maestra.

$ErrorActionPreference = 'Stop'

# **El `.exe` tiene que estar aquí, y se dice antes de nada.** Un guion de
# diagnóstico que falla a la mitad deja medias mediciones, que es lo que no se
# puede distinguir de un fallo del programa.
$exe = Join-Path (Get-Location) 'Esfinge.exe'
if (-not (Test-Path $exe)) {
    Write-Host "No encuentro Esfinge.exe en esta carpeta." -ForegroundColor Red
    Write-Host "Descomprime el artefacto y lanza esto desde dentro de esa carpeta."
    exit 1
}

$carpetaDatos = Join-Path $env:APPDATA 'Esfinge'
$registros    = @('rastro.log', 'diagnostico.log', 'arranque.log')
$salida       = Join-Path (Get-Location) 'diagnostico-windows'

if (Test-Path $salida) { Remove-Item $salida -Recurse -Force }
New-Item -ItemType Directory -Path $salida | Out-Null

$escenarios = @(
    @{ nombre = 'normal';     variable = $null;                  dice = 'tal cual, para ver por donde se queda' },
    @{ nombre = 'sin-vidrio'; variable = 'ESFINGE_SIN_VIDRIO';   dice = 'ventana opaca, sin Mica' },
    @{ nombre = 'sin-snap';   variable = 'ESFINGE_SIN_SNAP';     dice = 'sin el menu de Snap' },
    @{ nombre = 'sin-clase';  variable = 'ESFINGE_SIN_CLASE';    dice = 'sin nombre de clase propio' }
)

function Matar {
    foreach ($nombre in @('Esfinge', 'msedgewebview2')) {
        Get-Process -Name $nombre -ErrorAction SilentlyContinue | Stop-Process -Force -ErrorAction SilentlyContinue
    }
    # Los procesos del motor se quedan el bloqueo de su carpeta de datos, y con
    # uno vivo el arranque siguiente mide otra cosa.
    Start-Sleep -Seconds 2
}

$respuestas = @()

foreach ($e in $escenarios) {
    Write-Host ''
    Write-Host "=== $($e.nombre) — $($e.dice)" -ForegroundColor Cyan

    Matar
    foreach ($r in $registros) {
        $f = Join-Path $carpetaDatos $r
        if (Test-Path $f) { Remove-Item $f -Force }
    }

    $env:ESFINGE_DIAGNOSTICO = '1'
    foreach ($v in @('ESFINGE_SIN_VIDRIO', 'ESFINGE_SIN_SNAP', 'ESFINGE_SIN_CLASE')) {
        Remove-Item "env:$v" -ErrorAction SilentlyContinue
    }
    if ($e.variable) { Set-Item "env:$($e.variable)" '1' }

    Start-Process -FilePath $exe
    Write-Host "Esperando 15 segundos..."
    Start-Sleep -Seconds 15

    # **Se mira y se pregunta, y las dos cosas valen.** Lo que diga Windows de sus
    # ventanas no basta —una ventana sin barra de titulo puede no tener titulo que
    # enseñar— y lo que vale de verdad es si se ha visto algo en la pantalla.
    # **Y nada de `if` como expresion**: eso es de PowerShell 7 y aqui manda el
    # 5.1 que trae Windows, donde revienta con un error de sintaxis — o sea que el
    # guion de medir no llegaria a medir.
    $p = Get-Process -Name 'Esfinge' -ErrorAction SilentlyContinue
    $estadoProceso = 'muerto'
    $handle = ''
    if ($p) {
        $estadoProceso = 'vivo'
        $handle = $p.MainWindowHandle
        Write-Host ("Proceso vivo · MainWindowHandle = {0} · titulo = «{1}»" -f $p.MainWindowHandle, $p.MainWindowTitle)
    } else {
        Write-Host "El proceso ya no esta: se ha muerto o no ha arrancado." -ForegroundColor Yellow
    }

    $visto = Read-Host "¿Has visto la ventana de Esfinge en la pantalla? (s/n)"

    Matar

    $destino = Join-Path $salida $e.nombre
    New-Item -ItemType Directory -Path $destino | Out-Null
    foreach ($r in $registros) {
        $f = Join-Path $carpetaDatos $r
        if (Test-Path $f) { Copy-Item $f $destino }
    }

    $respuestas += [PSCustomObject]@{
        Escenario = $e.nombre
        Ventana   = $visto
        Proceso   = $estadoProceso
        Handle    = $handle
    }
}

Remove-Item 'env:ESFINGE_DIAGNOSTICO' -ErrorAction SilentlyContinue
foreach ($v in @('ESFINGE_SIN_VIDRIO', 'ESFINGE_SIN_SNAP', 'ESFINGE_SIN_CLASE')) {
    Remove-Item "env:$v" -ErrorAction SilentlyContinue
}

$respuestas | Format-Table -AutoSize
$respuestas | Format-Table -AutoSize | Out-File (Join-Path $salida 'respuestas.txt')

$zip = Join-Path (Get-Location) 'diagnostico-windows.zip'
if (Test-Path $zip) { Remove-Item $zip -Force }
# `Compress-Archive` es un cmdlet, asi que su fallo lo recoge `try` y no
# `$LASTEXITCODE` —esa variable solo habla de programas—. Y si no comprime, se dice
# que mande la carpeta: lo medido ya esta ahi y perderlo por el envoltorio seria
# tonto.
try {
    Compress-Archive -Path "$salida\*" -DestinationPath $zip
    Write-Host ''
    Write-Host "Listo. Manda este fichero: $zip" -ForegroundColor Green
} catch {
    Write-Host "No se ha podido comprimir ($_); manda la carpeta $salida tal cual." -ForegroundColor Yellow
}
