@echo off
setlocal
pushd "%~dp0" || exit /b 1
if exist "runtime\dispatch.cmd" (cd runtime || exit /b 1)
set "MODE=install"
if /i "%~1"=="--check" set "MODE=--check"
call .\dispatch.cmd
set "RC=%ERRORLEVEL%"
popd
if /i not "%~1"=="--check" pause
exit /b %RC%
