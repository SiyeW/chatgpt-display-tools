@echo off
setlocal
pushd "%~dp0" || exit /b 1
if exist "runtime\dispatch.cmd" (cd runtime || exit /b 1)
set "MODE=launch"
if /i "%~1"=="--check" set "MODE=--check"
call .\dispatch.cmd
set "RC=%ERRORLEVEL%"
popd
if not "%RC%"=="0" if /i not "%~1"=="--check" pause
exit /b %RC%
