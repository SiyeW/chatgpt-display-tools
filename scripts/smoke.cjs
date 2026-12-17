'use strict';
const fs = require('node:fs');
const path = require('node:path');
const os = require('node:os');
const assert = require('node:assert/strict');
const { execFileSync } = require('node:child_process');
const { name, version } = require('../package.json');
const folder = name + '-' + version + '-windows';
const zip = path.resolve(__dirname, '../dist', folder + '.zip');
// Windows runners may expose TEMP via an 8.3 alias. Use one canonical path
// for Node, PowerShell and the shortcut target.
const parent = fs.realpathSync.native(os.tmpdir());
const temp = fs.mkdtempSync(path.join(parent, 'cdt-'));
let stage = 'extract package';
function report(error) {
  if (process.env.GITHUB_ACTIONS !== 'true') return;
  const detail = error.stderr?.toString().trim() || error.message;
  const message = String(detail).slice(0, 800).replaceAll('%', '%25').replaceAll('\r', '%0D').replaceAll('\n', '%0A');
  console.error('::error title=Installer smoke test::' + stage + ' - ' + message);
}
try {
  execFileSync('powershell.exe', ['-NoProfile','-NonInteractive','-Command',
    "$ErrorActionPreference='Stop'; Add-Type -AssemblyName System.IO.Compression.FileSystem; [IO.Compression.ZipFile]::ExtractToDirectory($env:CDT_ZIP,$env:CDT_TEMP)"],
    {env: {...process.env, CDT_ZIP:zip, CDT_TEMP:temp}});
  stage = 'verify packaged files';
  const unpacked = path.join(temp, folder);
  const readme = fs.readFileSync(path.join(unpacked, 'README.md'), 'utf8');
  for (const [, image] of readme.matchAll(/!\[[^\]]*\]\((docs\/images\/[^)]+)\)/g)) {
    assert.deepEqual(fs.readFileSync(path.join(unpacked, image)), fs.readFileSync(path.join(__dirname, '..', image)));
  }
  const { install } = require(path.join(unpacked,'setup.cjs'));
  const desktop = path.join(temp,'模拟 Desktop');
  const base = path.join(temp,'模拟 Programs');
  fs.mkdirSync(desktop);
  const run = () => install({exe:process.execPath}, base, desktop);
  stage = 'install to temporary desktop';
  run();
  stage = 'reject duplicate installation';
  assert.throws(run, /未覆盖/);
  stage = 'verify installed shortcut and launcher';
  const dir = path.join(base,'ChatGPT Display Tools');
  assert(fs.existsSync(path.join(desktop,'ChatGPT Display Tools.lnk')));
  assert(fs.readFileSync(path.join(dir,'Launch.vbs'),'utf16le').includes(process.execPath));
  stage = 'compare installed modules';
  assert.deepEqual(require(path.join(dir,'launcher.cjs')).load(),require('../src/settings.cjs').load());
  console.log('OK: isolated install, shortcut, duplicate protection and module parity');
} catch (error) {
  report(error);
  throw error;
} finally {
  stage = 'remove temporary files';
  try {
    if (path.dirname(temp) === parent && path.basename(temp).startsWith('cdt-'))
      fs.rmSync(temp, { recursive: true, maxRetries: 4, retryDelay: 200 });
  } catch (error) {
    report(error);
    throw error;
  }
}
