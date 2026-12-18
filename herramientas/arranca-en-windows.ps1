# ¿Esfinge arranca en este Windows? Lo corre «Compilar» en las máquinas de GitHub.
#
#   herramientas/arranca-en-windows.ps1 -Exe ruta\Esfinge.exe -Salida carpeta [-Oscuro]
#
# Es la pareja de `arranca-en-mac.sh`, y existe por lo mismo con más motivo: Esfinge
# estuvo **trece versiones sin abrirse en Windows** (de la 2.72.0 a la 2.86.0) con
# todo en verde, porque compilar no es arrancar y aquí no hay ningún Windows.
#
# Hace dos cosas, y **solo la primera decide**:
#
#   1. La abre, comprueba que sigue viva a los quince segundos y que la ventana ha
#      terminado de cargar. Si no, falla.
#   2. La retrata y **la recorre**: pulsa cada fila de la barra lateral y cada pestaña
#      de Ajustes y guarda una imagen de cada pantalla. Es lo único con lo que se ve
#      la aplicación de verdad —la letra de Windows, la barra de título, el material—
#      sin pedirle a nadie que la abra. Si algo de esto no sale, **avisa y sigue**.
#
# **Cómo se recorre, y por qué no de otra forma.** Lo cómodo sería abrirle al webview
# el puerto de depuración y llevarlo con Playwright. No se puede, y está bien que no
# se pueda: el cargador de WebView2 de Wails **vacía a propósito**
# `WEBVIEW2_ADDITIONAL_BROWSER_ARGUMENTS` y con eso anula también la política del
# registro (`preventEnvAndRegistryOverrides`, en su `webviewloader/env_create.go`). Se
# probó por los dos caminos el 2026-12-18 y el webview arrancó sin el argumento. En un
# gestor de contraseñas eso es una virtud: nadie de fuera le abre un puerto. Así que se
# recorre como lo haría un lector de pantalla, por **UI Automation**, que no necesita
# nada de la aplicación.
#
# **Y la foto se le pide a la ventana, no a la pantalla** (`PrintWindow`): la máquina de
# Windows 11 de GitHub arranca con la bienvenida de Windows delante y, al quitarla, deja
# el menú Inicio abierto encima. Una copia de la pantalla retrata lo que esté arriba; la
# ventana se retrata a sí misma esté donde esté. La pantalla se guarda también, aparte:
# es la única que enseña la sombra y lo que hay detrás.
#
# `-Oscuro` pone Windows en tema oscuro mientras dura y lo devuelve al acabar.
param(
    [Parameter(Mandatory)][string]$Exe,
    [Parameter(Mandatory)][string]$Salida,
    [switch]$Oscuro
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
Write-Host "── $($so.Caption) · $($so.Version) · $env:PROCESSOR_ARCHITECTURE · tema $(if ($Oscuro) { 'oscuro' } else { 'claro' })"

$personalizar = 'HKCU:\Software\Microsoft\Windows\CurrentVersion\Themes\Personalize'
if ($Oscuro) {
    New-Item -Path $personalizar -Force | Out-Null
    Set-ItemProperty -Path $personalizar -Name AppsUseLightTheme -Value 0 -Type DWord
}

# **La máquina de Windows 11 de GitHub arranca con la bienvenida de Windows delante**
# —«Choose privacy settings for your device»—. Se cierra quien la pinta, y solo allí:
# en el equipo de una persona no se mata nada.
if ($env:GITHUB_ACTIONS -eq 'true') {
    foreach ($estorbo in 'CloudExperienceHost', 'WWAHost', 'UserOOBEBroker') {
        Get-Process -Name $estorbo -ErrorAction SilentlyContinue | ForEach-Object {
            Write-Host "cerrando $($_.Name) ($($_.Id)), que tapa el escritorio"
            Stop-Process -Id $_.Id -Force -ErrorAction SilentlyContinue
        }
    }
}

$env:ESFINGE_DIAGNOSTICO = '1'
$proceso = Start-Process -FilePath $Exe -PassThru
Start-Sleep -Seconds 15
$viva = -not $proceso.HasExited

# ── De aquí al veredicto, nada puede tirar el guion: es retratar, no comprobar. ──
$retratadas = 0
try {
    Add-Type -AssemblyName System.Windows.Forms, System.Drawing
    Add-Type -Namespace Esfinge -Name Win -MemberDefinition @'
[DllImport("user32.dll", CharSet = CharSet.Unicode)] public static extern IntPtr FindWindow(string clase, IntPtr titulo);
[DllImport("user32.dll")] public static extern bool PrintWindow(IntPtr h, IntPtr hdc, uint banderas);
[DllImport("user32.dll")] public static extern bool GetWindowRect(IntPtr h, out RECT r);
[DllImport("user32.dll")] public static extern bool SetForegroundWindow(IntPtr h);
[DllImport("user32.dll")] public static extern bool ShowWindow(IntPtr h, int como);
[DllImport("user32.dll")] public static extern void keybd_event(byte tecla, byte scan, uint banderas, UIntPtr extra);
[StructLayout(LayoutKind.Sequential)] public struct RECT { public int Izq, Arriba, Der, Abajo; }
'@

    # La clase de la ventana es nuestra (`claseDeLaVentana`, en main.go). **El título va
    # como puntero nulo y no como `$null`**: PowerShell convierte un `$null` en cadena
    # vacía al pasarlo a un parámetro de texto, y entonces se busca una ventana *sin
    # título*, que no es ésta. Costó una pasada entera sin una sola imagen.
    $ventana = [Esfinge.Win]::FindWindow('EsfingeVentana', [IntPtr]::Zero)
    if ($ventana -eq [IntPtr]::Zero) { throw 'no hay ninguna ventana de la clase EsfingeVentana' }

    function Retratar([string]$nombre) {
        $r = New-Object Esfinge.Win+RECT
        [void][Esfinge.Win]::GetWindowRect($ventana, [ref]$r)
        $mapa = New-Object System.Drawing.Bitmap ($r.Der - $r.Izq), ($r.Abajo - $r.Arriba)
        $lienzo = [System.Drawing.Graphics]::FromImage($mapa)
        $dc = $lienzo.GetHdc()
        # 2 = PW_RENDERFULLCONTENT: sin eso, un webview sale en negro.
        $salio = [Esfinge.Win]::PrintWindow($ventana, $dc, 2)
        $lienzo.ReleaseHdc($dc); $lienzo.Dispose()
        if ($salio) {
            $mapa.Save((Join-Path $Salida "$nombre.png"), [System.Drawing.Imaging.ImageFormat]::Png)
            $script:retratadas++
        } else {
            Write-Host "::warning::La ventana no se ha dejado retratar ($nombre)"
        }
        $mapa.Dispose()
    }

    Retratar 'ventana'

    # La pantalla, con Esfinge delante si se deja: Escape cierra el menú Inicio, y la
    # tecla Alt es lo que hace que Windows acepte que otro proceso traiga una ventana
    # al frente.
    try {
        [System.Windows.Forms.SendKeys]::SendWait('{ESC}')
        [Esfinge.Win]::keybd_event(0x12, 0, 0, [UIntPtr]::Zero)
        [void][Esfinge.Win]::ShowWindow($ventana, 9)
        [void][Esfinge.Win]::SetForegroundWindow($ventana)
        [Esfinge.Win]::keybd_event(0x12, 0, 2, [UIntPtr]::Zero)
        Start-Sleep -Milliseconds 800
        $pantalla = [System.Windows.Forms.SystemInformation]::VirtualScreen
        $mapa = New-Object System.Drawing.Bitmap $pantalla.Width, $pantalla.Height
        $lienzo = [System.Drawing.Graphics]::FromImage($mapa)
        $lienzo.CopyFromScreen($pantalla.Left, $pantalla.Top, 0, 0, $mapa.Size)
        $mapa.Save((Join-Path $Salida 'escritorio.png'), [System.Drawing.Imaging.ImageFormat]::Png)
        $lienzo.Dispose(); $mapa.Dispose()
        Write-Host "escritorio: $($pantalla.Width)×$($pantalla.Height)"
    } catch {
        Write-Host "::warning::No se ha podido capturar la pantalla: $($_.Exception.Message)"
    }
    Get-Process | Where-Object { $_.MainWindowTitle } |
        ForEach-Object { Write-Host "ventana a la vista: $($_.Name) · «$($_.MainWindowTitle)»" }

    # ── El recorrido, por UI Automation ──
    Add-Type -AssemblyName UIAutomationClient, UIAutomationTypes
    $AE = [System.Windows.Automation.AutomationElement]
    $TIPO = [System.Windows.Automation.ControlType]
    $raiz = $AE::FromHandle($ventana)
    $todo = [System.Windows.Automation.TreeScope]::Descendants

    function Buscar([string]$nombre, $tipo) {
        $porNombre = New-Object System.Windows.Automation.PropertyCondition($AE::NameProperty, $nombre)
        $porTipo = New-Object System.Windows.Automation.PropertyCondition($AE::ControlTypeProperty, $tipo)
        $raiz.FindFirst($todo, (New-Object System.Windows.Automation.AndCondition($porNombre, $porTipo)))
    }
    function Pulsar($pieza) {
        $patron = $null
        if ($pieza.TryGetCurrentPattern([System.Windows.Automation.InvokePattern]::Pattern, [ref]$patron)) {
            $patron.Invoke(); return $true
        }
        if ($pieza.TryGetCurrentPattern([System.Windows.Automation.SelectionItemPattern]::Pattern, [ref]$patron)) {
            $patron.Select(); return $true
        }
        return $false
    }
    function Fichero([string]$texto) {
        ($texto.ToLowerInvariant() -replace '[^a-z0-9áéíóúñü]+', '-').Trim('-')
    }

    # Chromium no arma su árbol de accesibilidad hasta que alguien pregunta: la primera
    # búsqueda puede volver vacía sin que falte nada.
    $ajustes = $null
    foreach ($intento in 1..12) {
        $ajustes = Buscar 'Ajustes' $TIPO::Button
        if ($ajustes) { break }
        Start-Sleep -Milliseconds 500
    }
    if (-not $ajustes) { throw 'UI Automation no encuentra la barra lateral: no hay recorrido' }

    # Qué se alcanza por aquí, escrito: es lo que dice si un recorrido más largo es posible.
    $nombrables = New-Object System.Windows.Automation.OrCondition(
        (New-Object System.Windows.Automation.PropertyCondition($AE::ControlTypeProperty, $TIPO::Button)),
        (New-Object System.Windows.Automation.PropertyCondition($AE::ControlTypeProperty, $TIPO::TabItem)),
        (New-Object System.Windows.Automation.PropertyCondition($AE::ControlTypeProperty, $TIPO::Edit)),
        (New-Object System.Windows.Automation.PropertyCondition($AE::ControlTypeProperty, $TIPO::CheckBox)))
    $raiz.FindAll($todo, $nombrables) | Select-Object -First 200 | ForEach-Object {
        "$($_.Current.ControlType.ProgrammaticName)`t$($_.Current.Name)"
    } | Set-Content -Encoding utf8NoBOM (Join-Path $Salida 'alcanzable.txt')

    $orden = 0
    foreach ($fila in 'Cifrar o descifrar', 'Generar', 'Historial', 'Proyectos', 'Ajustes', 'Personal') {
        $boton = Buscar $fila $TIPO::Button
        if (-not $boton -or -not (Pulsar $boton)) {
            Write-Host "::warning::No se ha podido ir a «$fila»"
            continue
        }
        Start-Sleep -Milliseconds 900
        $orden++
        Retratar ('{0:d2}-{1}' -f $orden, (Fichero $fila))

        if ($fila -eq 'Ajustes') {
            $pestanas = $raiz.FindAll($todo,
                (New-Object System.Windows.Automation.PropertyCondition($AE::ControlTypeProperty, $TIPO::TabItem)))
            foreach ($pestana in $pestanas) {
                $rotulo = $pestana.Current.Name
                if (-not (Pulsar $pestana)) { continue }
                Start-Sleep -Milliseconds 700
                $orden++
                Retratar ('{0:d2}-ajustes-{1}' -f $orden, (Fichero $rotulo))
            }
        }
    }

    # ── Y la bóveda, que es donde se vive ──
    # Se puede porque **React se entera de un valor puesto por accesibilidad**: se
    # comprobó el 2026-12-18 —el botón de seguir se activó—. Va en su propio intento:
    # si se tuerce, lo retratado hasta aquí ya está en el disco.
    function Esperar([scriptblock]$que, [int]$segundos = 10) {
        $hasta = (Get-Date).AddSeconds($segundos)
        do {
            $pieza = & $que
            if ($pieza) { return $pieza }
            Start-Sleep -Milliseconds 300
        } while ((Get-Date) -lt $hasta)
        return $null
    }
    function BuscarComo([string]$patron, $tipo) {
        $porTipo = New-Object System.Windows.Automation.PropertyCondition($AE::ControlTypeProperty, $tipo)
        foreach ($pieza in $raiz.FindAll($todo, $porTipo)) {
            if ($pieza.Current.Name -like $patron) { return $pieza }
        }
        return $null
    }
    function Escribir([string]$patron, [string]$texto) {
        $campo = Esperar { BuscarComo $patron $TIPO::Edit }
        if (-not $campo) { throw "no está el campo «$patron»" }
        $valor = $null
        if (-not $campo.TryGetCurrentPattern([System.Windows.Automation.ValuePattern]::Pattern, [ref]$valor)) {
            throw "el campo «$patron» no se deja escribir"
        }
        $valor.SetValue($texto)
    }
    function Ir([string]$patron, [int]$segundos = 10) {
        $boton = Esperar { BuscarComo $patron $TIPO::Button } $segundos
        if (-not $boton -or -not (Pulsar $boton)) { throw "no se ha podido pulsar «$patron»" }
        Start-Sleep -Milliseconds 900
    }
    function Foto([string]$nombre) {
        $script:orden++
        Retratar ('{0:d2}-{1}' -f $script:orden, $nombre)
    }
    $script:orden = $orden

    try {
        # No es la contraseña de nadie: la bóveda la crea este guion en una máquina que
        # se tira al acabar.
        $maestra = 'una frase larga solo para esta foto 2026'
        if (BuscarComo 'Repítela' $TIPO::Edit) {
            Escribir 'Contraseña maestra' $maestra
            Escribir 'Repítela' $maestra
            Start-Sleep -Milliseconds 700
            Foto 'crear-la-boveda'
            Ir 'Seguir'
            Foto 'la-clave-de-recuperacion'
            $casilla = Esperar { BuscarComo 'La he apuntado*' $TIPO::CheckBox }
            if (-not $casilla) { throw 'no está la casilla de la clave de recuperación' }
            $marca = $null
            [void]$casilla.TryGetCurrentPattern([System.Windows.Automation.TogglePattern]::Pattern, [ref]$marca)
            $marca.Toggle()
            Start-Sleep -Milliseconds 500
            Ir 'Abrir mi bóveda'
        } else {
            # La segunda pasada se la encuentra creada: lo que sale es la puerta.
            Foto 'la-puerta'
            Escribir 'Contraseña maestra*' $maestra
            Start-Sleep -Milliseconds 500
            Ir 'Abrir la bóveda'
        }
        # Derivar la clave tarda: se espera a lo que solo existe con la bóveda abierta.
        if (-not (Esperar { BuscarComo 'Nueva' $TIPO::Button } 30)) { throw 'la bóveda no se ha abierto' }
        Start-Sleep -Milliseconds 900
        Foto 'la-boveda'

        if (-not (BuscarComo 'Brevo*' $TIPO::Button)) {
            Ir 'Nueva'
            Escribir 'Título' 'Brevo'
            Escribir 'Usuario' 'alguien@example.com'
            Escribir 'Contraseña' 'una contraseña larga de mentira'
            Start-Sleep -Milliseconds 700
            Foto 'el-editor'
            Ir 'Guardar'
        }
        if (-not (Esperar { BuscarComo 'Brevo*' $TIPO::Button } 15)) { throw 'la entrada no ha llegado a la lista' }
        Start-Sleep -Milliseconds 700
        Foto 'la-lista'
        Ir 'Brevo*'
        if (-not (Esperar { BuscarComo 'Editar' $TIPO::Button })) { throw 'la ficha no se ha abierto' }
        Start-Sleep -Milliseconds 700
        Foto 'una-ficha'
    } catch {
        Write-Host "::warning::La bóveda no se ha podido recorrer entera: $($_.Exception.Message)"
        # Lo que hubiera delante cuando se torció, que es lo que dice por qué.
        try { Foto 'donde-se-quedo' } catch { }
        $raiz.FindAll($todo, $nombrables) | Select-Object -First 200 | ForEach-Object {
            "$($_.Current.ControlType.ProgrammaticName)`t$($_.Current.Name)"
        } | Set-Content -Encoding utf8NoBOM (Join-Path $Salida 'alcanzable-donde-se-quedo.txt')
    }
} catch {
    Write-Host "::warning::El retrato se ha quedado a medias: $($_.Exception.Message)"
}
Write-Host "── imágenes guardadas: $retratadas"

Copy-Item (Join-Path $config '*.log') $Salida -ErrorAction SilentlyContinue
if ($viva) { Stop-Process -Id $proceso.Id -Force -ErrorAction SilentlyContinue }
if ($Oscuro) { Set-ItemProperty -Path $personalizar -Name AppsUseLightTheme -Value 1 -Type DWord }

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
