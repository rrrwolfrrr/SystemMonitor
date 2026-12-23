@echo off
setlocal EnableExtensions
chcp 65001 >nul
title SystemMonitor - setup dev environment

rem ============================================================
rem  SystemMonitor - установка окружения разработки.
rem  Локальный вспомогательный скрипт. Запускать из корня проекта.
rem ============================================================

set "REPO=%~dp0"
set "PF86=%ProgramFiles(x86)%"
cd /d "%REPO%"

echo.
echo ============================================================
echo   SystemMonitor - подготовка окружения разработки
echo   Проект: %REPO%
echo ============================================================
echo.

rem ---------- 1. Python 3.11/3.12 x64 ----------
set "PY="
call :try_py "py -3.12"
if not defined PY call :try_py "py -3.11"
if not defined PY call :try_py "python"
if defined PY goto :py_ok

echo [!] Python 3.11/3.12 x64 не найден.
where winget >nul 2>&1
if errorlevel 1 goto :py_manual
echo Пробую установить Python 3.12 через winget...
winget install -e --id Python.Python.3.12 --accept-package-agreements --accept-source-agreements
call :try_py "py -3.12"
if not defined PY call :try_py "python"
if defined PY goto :py_ok

:py_manual
echo.
echo Установи Python 3.12 x64 вручную: https://www.python.org/downloads/windows/
echo Отметь "Add python.exe to PATH" и запусти этот скрипт снова.
goto :end

:py_ok
echo [OK] Python x64: %PY%

rem ---------- 2. Git ----------
git --version >nul 2>&1
if not errorlevel 1 goto :git_ok
where winget >nul 2>&1
if errorlevel 1 goto :git_manual
echo Устанавливаю Git через winget...
winget install -e --id Git.Git --accept-package-agreements --accept-source-agreements
git --version >nul 2>&1
if not errorlevel 1 goto :git_ok
:git_manual
echo [!] Git не найден. Установи: https://git-scm.com/download/win
goto :git_done
:git_ok
echo [OK] Git найден
:git_done

rem ---------- 3. Виртуальное окружение ----------
if exist ".venv\Scripts\python.exe" goto :venv_ok
echo Создаю .venv ...
%PY% -m venv ".venv"
if errorlevel 1 goto :fail_venv
:venv_ok
set "VPY=%REPO%.venv\Scripts\python.exe"
echo [OK] venv: %VPY%

rem ---------- 4. Зависимости ----------
echo.
echo Обновляю pip / wheel / setuptools ...
"%VPY%" -m pip install --upgrade pip wheel setuptools
if errorlevel 1 goto :fail_pip

if not exist "requirements.txt" goto :fail_req
echo.
echo Ставлю зависимости из requirements.txt ...
"%VPY%" -m pip install -r requirements.txt
if errorlevel 1 goto :fail_pip

echo.
echo Ставлю инструменты разработки: pytest, ruff, pyinstaller ...
"%VPY%" -m pip install pytest ruff pyinstaller
if errorlevel 1 goto :fail_pip
echo [OK] Зависимости установлены

rem ---------- 5. Проверка системных компонентов ----------
echo.
echo ------------------------------------------------------------
echo  Проверка системных компонентов
echo ------------------------------------------------------------

reg query "HKLM\SOFTWARE\Microsoft\NET Framework Setup\NDP\v4\Full" /v Release >nul 2>&1
if errorlevel 1 (echo [!] .NET Framework 4.x не найден - нужен для LibreHardwareMonitorLib) else (echo [OK] .NET Framework 4.x присутствует)

if exist "%WINDIR%\Microsoft.NET\Framework64\v4.0.30319\csc.exe" (echo [OK] Компилятор C# csc.exe найден - LhmVisitorAdapter.dll соберётся) else (echo [!] csc.exe не найден - поставь .NET SDK или .NET Framework)

if exist "PresentMon-2.6.0-x64.exe" (echo [OK] PresentMon на месте) else (echo [!] PresentMon-2.6.0-x64.exe отсутствует в корне проекта)

if exist "PawnIO_setup.exe" (
  echo [OK] PawnIO_setup.exe найден локально
) else (
  echo [!] PawnIO_setup.exe отсутствует - без него не будет низкоуровневых датчиков.
  echo     СкачайPawnIO.Setup v2.1.0 с официального релиза и положи в корень проекта:
  echo     https://github.com/namazso/PawnIO.Setup/releases/tag/2.1.0
  echo     Устанавливается отдельно, от имени администратора.
)

if exist "%PF86%\Microsoft\EdgeWebView\Application" (echo [OK] WebView2 Runtime найден) else (echo [i] WebView2 не найден - окно приложения может открыться в браузере)

if exist "%PF86%\Inno Setup 6\ISCC.exe" goto :inno_ok
echo [i] Inno Setup 6 не найден - нужен только для сборки установщика.
set "ANS="
set /p "ANS=Установить Inno Setup 6 через winget? [y/N]: "
if /i not "%ANS%"=="y" goto :inno_skip
winget install -e --id JRSoftware.InnoSetup --accept-package-agreements --accept-source-agreements
goto :inno_skip
:inno_ok
echo [OK] Inno Setup 6 найден
:inno_skip

rem ---------- 6. Контроль окружения ----------
echo.
echo ------------------------------------------------------------
echo  Контроль окружения
echo ------------------------------------------------------------
"%VPY%" -m pip check
"%VPY%" -m pytest --version
"%VPY%" -m ruff --version
"%VPY%" -m PyInstaller --version

echo.
echo ============================================================
echo  ГОТОВО. Окружение разработки подготовлено.
echo ============================================================
echo.
echo  Дальше:
echo    1. Активировать окружение:   .venv\Scripts\activate
echo    2. Запустить программу:      python main.py
echo    3. Дашборд:                  http://localhost:5000/dashboard
echo    4. Тесты:                    python run_autotests.py
echo    5. Линтер:                   ruff check .
echo    6. Сборка exe:               build.bat
echo.
echo  ВАЖНО: для полного набора датчиков и FPS запускай консоль
echo  от имени администратора. PawnIO ставится отдельно вручную.
echo.
goto :end

:fail_cd
echo [ОШИБКА] Не удалось перейти в папку проекта.
goto :end
:fail_venv
echo [ОШИБКА] Не удалось создать .venv. Проверь установку Python x64.
goto :end
:fail_req
echo [ОШИБКА] В корне нет requirements.txt. Запусти скрипт из корня репозитория.
goto :end
:fail_pip
echo [ОШИБКА] Установка зависимостей завершилась с ошибкой. Смотри лог выше.
goto :end

:try_py
%~1 -c "import struct;raise SystemExit(0 if struct.calcsize('P')*8==64 else 1)" >nul 2>&1
if not errorlevel 1 set "PY=%~1"
goto :eof

:end
echo.
pause
endlocal