#Requires -Version 5.1
<#
    SystemMonitor - подготовка окружения разработки (PowerShell).
    Локальный вспомогательный скрипт, в репозиторий не публикуется.
    Запуск:
        powershell -NoProfile -ExecutionPolicy Bypass -File .\setup_dev.ps1
#>

[CmdletBinding()]
param(
    [switch]$SkipInno
)

$ErrorActionPreference = 'Stop'
try { [Console]::OutputEncoding = [System.Text.Encoding]::UTF8 } catch {}

$Repo = if ($PSScriptRoot) { $PSScriptRoot } else { (Get-Location).Path }
Set-Location -LiteralPath $Repo

function Write-Section($t) { Write-Host ""; Write-Host "------------------------------------------------------------"; Write-Host "  $t"; Write-Host "------------------------------------------------------------" }
function Write-Ok($t)   { Write-Host "[OK] $t" -ForegroundColor Green }
function Write-Warn2($t){ Write-Host "[!]  $t" -ForegroundColor Yellow }
function Write-Info($t) { Write-Host "[i]  $t" -ForegroundColor Cyan }
function Write-Bad($t)  { Write-Host "[X]  $t" -ForegroundColor Red }

function Test-PyCandidate {
    param([string]$Exe, [string[]]$PreArgs = @())
    $code = 'import sys,struct;raise SystemExit(0 if struct.calcsize("P")*8==64 and (3,11)<=sys.version_info[:2]<=(3,12) else 1)'
    $argList = @()
    $argList += $PreArgs
    $argList += @('-c', $code)
    try {
        & $Exe @argList *> $null
        return ($LASTEXITCODE -eq 0)
    } catch {
        return $false
    }
}

function Find-Python {
    $candidates = @(
        @{ Exe = 'py';     PreArgs = @('-3.12') },
        @{ Exe = 'py';     PreArgs = @('-3.11') },
        @{ Exe = "$env:LOCALAPPDATA\Programs\Python\Python312\python.exe"; PreArgs = @() },
        @{ Exe = "$env:ProgramFiles\Python312\python.exe";                 PreArgs = @() },
        @{ Exe = "$env:LOCALAPPDATA\Python\pythoncore-3.12-64\python.exe"; PreArgs = @() },
        @{ Exe = "$env:LOCALAPPDATA\Programs\Python\Python311\python.exe"; PreArgs = @() },
        @{ Exe = "$env:ProgramFiles\Python311\python.exe";                 PreArgs = @() },
        @{ Exe = "$env:LOCALAPPDATA\Python\pythoncore-3.11-64\python.exe"; PreArgs = @() },
        @{ Exe = 'python'; PreArgs = @() }
    )
    foreach ($c in $candidates) {
        if (Test-PyCandidate -Exe $c.Exe -PreArgs $c.PreArgs) { return $c }
    }
    return $null
}

function Invoke-Step {
    param([string]$Exe, [string[]]$ArgList, [string]$FailMessage)
    & $Exe @ArgList
    if ($LASTEXITCODE -ne 0) {
        Write-Bad $FailMessage
        exit 1
    }
}

Write-Host ""
Write-Host "============================================================"
Write-Host "  SystemMonitor - подготовка окружения разработки"
Write-Host "  Проект: $Repo"
Write-Host "============================================================"

# ---------- 1. Python 3.11/3.12 x64 ----------
Write-Section "1. Python 3.11/3.12 x64"

$py = Find-Python
if (-not $py) {
    Write-Warn2 "Подходящий Python 3.11/3.12 x64 не найден. Установленные новые версии не подходят для pythonnet/PyInstaller."

    $hasWinget = $null -ne (Get-Command winget -ErrorAction SilentlyContinue)
    if ($hasWinget) {
        Write-Info "Ставлю Python 3.12 через winget..."
        & winget install -e --id Python.Python.3.12 --accept-package-agreements --accept-source-agreements
    }
    $py = Find-Python

    if (-not $py -and (Get-Command py -ErrorAction SilentlyContinue)) {
        Write-Info "Пробую Python install manager: py install 3.12 ..."
        & py install 3.12 *> $null
        $py = Find-Python
    }

    if (-not $py) {
        Write-Bad "Не удалось найти или установить Python 3.12 x64."
        Write-Host "    Скачай вручную: https://www.python.org/downloads/release/python-3129/"
        Write-Host "    Установи x64, отметь Add python.exe to PATH, затем запусти скрипт снова."
        exit 1
    }
}
$pyLabel = (@($py.Exe) + $py.PreArgs) -join ' '
Write-Ok "Python x64 3.11/3.12: $pyLabel"

# ---------- 2. Git ----------
Write-Section "2. Git"
if (Get-Command git -ErrorAction SilentlyContinue) {
    Write-Ok "Git найден"
} else {
    Write-Warn2 "Git не найден."
    if (Get-Command winget -ErrorAction SilentlyContinue) {
        & winget install -e --id Git.Git --accept-package-agreements --accept-source-agreements
    }
    if (-not (Get-Command git -ErrorAction SilentlyContinue)) {
        Write-Info "Поставь вручную: https://git-scm.com/download/win"
    }
}

# ---------- 3. Виртуальное окружение ----------
Write-Section "3. Виртуальное окружение .venv"

$venvPy = Join-Path $Repo '.venv\Scripts\python.exe'
$needCreate = $true

if (Test-Path -LiteralPath $venvPy) {
    & $venvPy -c "import sys" *> $null
    if ($LASTEXITCODE -eq 0) {
        $needCreate = $false
        Write-Ok "Существующий .venv рабочий"
    } else {
        Write-Warn2 "Существующий .venv сломан - пересоздаю..."
        Remove-Item -LiteralPath (Join-Path $Repo '.venv') -Recurse -Force
    }
}

if ($needCreate) {
    Write-Info "Создаю .venv ..."
    $venvArgs = @()
    $venvArgs += $py.PreArgs
    $venvArgs += @('-m', 'venv', '.venv')
    Invoke-Step -Exe $py.Exe -ArgList $venvArgs -FailMessage "Не удалось создать .venv"
}

if (-not (Test-Path -LiteralPath $venvPy)) {
    Write-Bad "После создания нет $venvPy"
    exit 1
}
& $venvPy -c "import sys;print('venv Python:',sys.version.split()[0])"
Write-Ok "venv: $venvPy"

# ---------- 4. Зависимости ----------
Write-Section "4. Зависимости"

Invoke-Step -Exe $venvPy -ArgList @('-m','pip','install','--upgrade','pip','wheel','setuptools') `
            -FailMessage "Не удалось обновить pip/wheel/setuptools"

$req = Join-Path $Repo 'requirements.txt'
if (-not (Test-Path -LiteralPath $req)) {
    Write-Bad "В корне нет requirements.txt. Запусти скрипт из корня репозитория."
    exit 1
}
Invoke-Step -Exe $venvPy -ArgList @('-m','pip','install','-r','requirements.txt') `
            -FailMessage "Установка requirements.txt завершилась с ошибкой"

Invoke-Step -Exe $venvPy -ArgList @('-m','pip','install','pytest','ruff','pyinstaller') `
            -FailMessage "Установка инструментов разработки завершилась с ошибкой"

Write-Ok "Зависимости установлены"

# ---------- 5. Системные компоненты ----------
Write-Section "5. Проверка системных компонентов"

$netKey = 'HKLM:\SOFTWARE\Microsoft\NET Framework Setup\NDP\v4\Full'
$netRel = $null
try { $netRel = (Get-ItemProperty -Path $netKey -Name Release -ErrorAction Stop).Release } catch {}
if ($netRel) { Write-Ok ".NET Framework 4.x присутствует (Release=$netRel)" }
else { Write-Warn2 ".NET Framework 4.x не найден - нужен для LibreHardwareMonitorLib" }

$csc = Join-Path $env:WINDIR 'Microsoft.NET\Framework64\v4.0.30319\csc.exe'
if (Test-Path -LiteralPath $csc) { Write-Ok "Компилятор C# csc.exe найден - LhmVisitorAdapter.dll соберётся" }
else { Write-Warn2 "csc.exe не найден - поставь .NET Framework или .NET SDK" }

if (Test-Path -LiteralPath (Join-Path $Repo 'PresentMon-2.6.0-x64.exe')) { Write-Ok "PresentMon на месте" }
else { Write-Warn2 "PresentMon-2.6.0-x64.exe отсутствует в корне проекта" }

if (Test-Path -LiteralPath (Join-Path $Repo 'PawnIO_setup.exe')) {
    Write-Ok "PawnIO_setup.exe найден локально"
} else {
    Write-Warn2 "PawnIO_setup.exe отсутствует - без него не будет низкоуровневых датчиков."
    Write-Host "    Скачай PawnIO.Setup v2.1.0 с официального релиза и положи в корень проекта:"
    Write-Host "    https://github.com/namazso/PawnIO.Setup/releases/tag/2.1.0"
    Write-Host "    Ставится отдельно, от имени администратора. Скрипт его не скачивает."
}

$pf86 = ${env:ProgramFiles(x86)}
$wv2 = Join-Path $pf86 'Microsoft\EdgeWebView\Application'
if (Test-Path -LiteralPath $wv2) { Write-Ok "WebView2 Runtime найден" }
else { Write-Info "WebView2 не найден - окно приложения может открыться в браузере" }

$iscc = Join-Path $pf86 'Inno Setup 6\ISCC.exe'
if (Test-Path -LiteralPath $iscc) {
    Write-Ok "Inno Setup 6 найден"
} elseif ($SkipInno) {
    Write-Info "Inno Setup 6 пропущен (-SkipInno)"
} else {
    Write-Info "Inno Setup 6 не найден - нужен только для сборки установщика."
    $ans = Read-Host "Установить Inno Setup 6 через winget? [y/N]"
    if ($ans -eq 'y') {
        & winget install -e --id JRSoftware.InnoSetup --accept-package-agreements --accept-source-agreements
    }
}

# ---------- 6. Контроль ----------
Write-Section "6. Контроль окружения"
& $venvPy -m pip check
& $venvPy -m pytest --version
& $venvPy -m ruff --version
& $venvPy -m PyInstaller --version

Write-Host ""
Write-Host "============================================================"
Write-Host "  ГОТОВО. Окружение разработки подготовлено."
Write-Host "============================================================"
Write-Host ""
Write-Host "  Дальше:"
Write-Host "    1. Активировать:   .\.venv\Scripts\Activate.ps1"
Write-Host "    2. Запустить:      python main.py"
Write-Host "    3. Дашборд:        http://localhost:5000/dashboard"
Write-Host "    4. Тесты:          python run_autotests.py"
Write-Host "    5. Линтер:         ruff check ."
Write-Host "    6. Сборка exe:     build.bat"
Write-Host ""
Write-Host "  ВАЖНО: для полного набора датчиков и FPS запускай консоль"
Write-Host "  от имени администратора. PawnIO ставится отдельно вручную."
Write-Host ""