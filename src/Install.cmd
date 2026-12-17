@echo off
setlocal
pushd "%~dp0" || exit /b 1
set "MODE=install"
if /i "%~1"=="--check" set "MODE=--check"
"%SystemRoot%\System32\WindowsPowerShell\v1.0\powershell.exe" -NoProfile -NonInteractive -Command "$pkg=Get-AppxPackage -Name OpenAI.Codex | Select-Object -First 1; if(!$pkg){Write-Host 'OpenAI.Codex not found';exit 1}; $bin=Join-Path $pkg.InstallLocation 'app\resources\cua_node\bin\node.exe'; if(!(Test-Path -LiteralPath $bin)){$bin=(Get-Command node.exe -CommandType Application -ErrorAction SilentlyContinue | Select-Object -First 1).Source}; if(!$bin){Write-Host 'Node.js not found. Install Node.js LTS from https://nodejs.org/';exit 1}; & $bin '.\setup.cjs' $env:MODE;exit $LASTEXITCODE"
set "RC=%ERRORLEVEL%"
popd
if /i not "%~1"=="--check" pause
exit /b %RC%
