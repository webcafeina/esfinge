# ¿Esfinge arranca en este Windows? Lo corre «Compilar» en las máquinas de GitHub.
#
#   herramientas/arranca-en-windows.ps1 -Exe ruta\Esfinge.exe -Salida carpeta [-ConCDP]
#
# Es la pareja de `arranca-en-mac.sh`, y existe por lo mismo con más motivo: Esfinge
# estuvo **trece versiones sin abrirse en Windows** (de la 2.72.0 a la 2.86.0) con
# todo en verde, porque compilar no es arrancar y aquí no hay ningún Windows. Esto
# la abre, comprueba que sigue viva a los quince segundos y que la ventana ha
# terminado de cargar, y deja el rastro del arranque y una captura de la pantalla.
#
# **La captura es lo que no se sabe si se puede** en una máquina de GitHub: si no
# hay escritorio que retratar, avisa y sigue. Que la ventana cargó lo dice el
# rastro, no la foto.
#
# `-ConCDP` arranca el webview con el puerto de depuración abierto, para saber si
# un Playwright puede llevar la aplicación de verdad y retratar sus pantallas. **Es
# una sonda y no la comprobación**: con ese puerto abierto ya no es el arranque que
# tendrá nadie, así que va en una segunda pasada y nunca en la que decide.
param(
    [Parameter(Mandatory)][string]$Exe,
    [Parameter(Mandatory)][string]$Salida,
    [switch]$ConCDP
)
$ErrorActionPreference = 'Stop'

New-Item -ItemType Directory -Force $Salida | Out-Null

# Con el modo ya elegido, para que salga la ventana de trabajo y no la bienvenida.
$config = Join-Path $env:APPDATA 'Esfinge'
New-Item -ItemType Directory -Force $config | Out-Null
$cuenta = Join-Path $config 'cuenta.json'
if (-not (Test-Path $cuenta)) { '{"modo":"local"}' | Set-Content -Encoding utf8NoBOM $cuenta }
foreach ($viejo in 'rastro.log', 'arranque.log') {
    Remove-Item -Force -ErrorAction SilentlyContinue (Join-Path $config $viejo)
}

$so = Get-CimInstance Win32_OperatingSystem
Write-Host "── $($so.Caption) · $($so.Version) · $env:PROCESSOR_ARCHITECTURE"

# **La máquina de Windows 11 de GitHub arranca con la bienvenida de Windows delante**
# —«Choose privacy settings for your device»—, a pantalla completa y por encima de
# todo: la ventana de Esfinge existe y es visible, y en la foto no sale. Se cierra
# quien la pinta, y solo allí: en el equipo de una persona no se mata nada.
if ($env:GITHUB_ACTIONS -eq 'true') {
    foreach ($estorbo in 'CloudExperienceHost', 'WWAHost', 'UserOOBEBroker') {
        Get-Process -Name $estorbo -ErrorAction SilentlyContinue | ForEach-Object {
            Write-Host "cerrando $($_.Name) ($($_.Id)), que tapa el escritorio"
            Stop-Process -Id $_.Id -Force -ErrorAction SilentlyContinue
        }
    }
}

$env:ESFINGE_DIAGNOSTICO = '1'
if ($ConCDP) {
    # Por dos caminos, porque el primero no bastó: Wails ya le pasa argumentos suyos al
    # webview y con eso la variable de entorno no llegó. La política del registro es la
    # que WebView2 documenta para depurar una aplicación ya instalada, por nombre de
    # ejecutable. Las dos se quitan al acabar.
    $argumentos = '--remote-debugging-port=9222 --remote-allow-origins=*'
    $env:WEBVIEW2_ADDITIONAL_BROWSER_ARGUMENTS = $argumentos
    $politica = 'HKCU:\Software\Policies\Microsoft\Edge\WebView2\AdditionalBrowserArguments'
    New-Item -Path $politica -Force | Out-Null
    Set-ItemProperty -Path $politica -Name (Split-Path -Leaf $Exe) -Value $argumentos
}
$proceso = Start-Process -FilePath $Exe -PassThru
Start-Sleep -Seconds 15
$viva = -not $proceso.HasExited

# La sonda, antes de la foto: si el puerto contesta, qué páginas enseña. Y si no
# contesta, **con qué argumentos arrancó el webview**, que es lo que separa «no le
# llegó el argumento» de «le llegó y no abre el puerto».
if ($ConCDP) {
    $contesta = $false
    foreach ($sitio in '127.0.0.1', 'localhost') {
        try {
            $version = Invoke-RestMethod -TimeoutSec 5 "http://${sitio}:9222/json/version"
            Write-Host "puerto de depuración: contesta en $sitio · $($version.Browser)"
            Invoke-RestMethod -TimeoutSec 5 "http://${sitio}:9222/json/list" |
                ConvertTo-Json -Depth 4 | Set-Content -Encoding utf8NoBOM (Join-Path $Salida 'cdp.json')
            $contesta = $true
            break
        } catch {
            Write-Host "puerto de depuración: no contesta en $sitio · $($_.Exception.Message)"
        }
    }
    if (-not $contesta) {
        Get-CimInstance Win32_Process -Filter "name='msedgewebview2.exe'" |
            Where-Object { $_.CommandLine -notmatch '--type=' } |
            ForEach-Object { Write-Host "webview: $($_.CommandLine)" }
    }
    Remove-Item -Path $politica -Force -ErrorAction SilentlyContinue
    Remove-Item Env:WEBVIEW2_ADDITIONAL_BROWSER_ARGUMENTS -ErrorAction SilentlyContinue
}

# Qué hay encima: si la foto no enseña Esfinge, esto dice quién la tapa.
Get-Process | Where-Object { $_.MainWindowTitle } |
    ForEach-Object { Write-Host "ventana a la vista: $($_.Name) · «$($_.MainWindowTitle)»" }

try {
    Add-Type -AssemblyName System.Windows.Forms, System.Drawing
    $pantalla = [System.Windows.Forms.SystemInformation]::VirtualScreen
    $mapa = New-Object System.Drawing.Bitmap $pantalla.Width, $pantalla.Height
    $lienzo = [System.Drawing.Graphics]::FromImage($mapa)
    $lienzo.CopyFromScreen($pantalla.Left, $pantalla.Top, 0, 0, $mapa.Size)
    $mapa.Save((Join-Path $Salida 'ventana.png'), [System.Drawing.Imaging.ImageFormat]::Png)
    $lienzo.Dispose(); $mapa.Dispose()
    Write-Host "captura: $($pantalla.Width)×$($pantalla.Height)"
} catch {
    Write-Host "::warning::No se ha podido capturar la pantalla: $($_.Exception.Message)"
}

Copy-Item (Join-Path $config '*.log') $Salida -ErrorAction SilentlyContinue
if ($viva) { Stop-Process -Id $proceso.Id -Force -ErrorAction SilentlyContinue }

$rastro = Join-Path $Salida 'rastro.log'
Write-Host "── viva a los quince segundos: $(if ($viva) { 'sí' } else { 'no' })"
if (Test-Path $rastro) { Get-Content $rastro | Write-Host } else { Write-Host '(no ha dejado rastro)' }

if (-not $viva) {
    Write-Host '::error::Esfinge se ha cerrado sola al arrancar'
    $panico = Join-Path $Salida 'arranque.log'
    if (Test-Path $panico) { Get-Content $panico | Write-Host }
    exit 1
}
# Vivir no es haberse pintado, y en Windows menos que en ningún sitio: lo que costó
# trece versiones era un proceso vivo con la ventana sin enseñar. Esa línea la
# escribe Wails justo donde la enseña.
if (-not (Test-Path $rastro) -or -not (Select-String -Quiet -SimpleMatch 'OnDomReady' $rastro)) {
    Write-Host '::error::Esfinge vive, pero la ventana no ha terminado de cargar'
    exit 1
}
exit 0
