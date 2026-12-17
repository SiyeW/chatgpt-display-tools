@echo off
setlocal
pushd "%~dp0" || exit /b 1
if exist "runtime\dispatch.cmd" (cd runtime || exit /b 1)
set "MODE=uninstall"
if /i "%~1"=="--check" set "MODE=--check"
if "%MODE%"=="--check" goto run
choice /c YN /n /m "Remove the installed ChatGPT Display Tools and its shortcut? Your settings will be kept. [Y/N] "
if not "%ERRORLEVEL%"=="1" (popd & exit /b 0)
:run
call .\dispatch.cmd
set "RC=%ERRORLEVEL%"
popd
if /i not "%~1"=="--check" pause
exit /b %RC%
