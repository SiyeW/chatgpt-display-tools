'use strict';
const fs = require('node:fs');
const path = require('node:path');
const os = require('node:os');
const assert = require('node:assert/strict');
const { execFileSync } = require('node:child_process');
const { name, version } = require('../package.json');
const folder = name + '-' + version + '-windows';
const zip = path.resolve(__dirname, '../dist', folder + '.zip');
const temp = fs.mkdtempSync(path.join(os.tmpdir(), 'cdt-'));
try {
  execFileSync('powershell.exe', ['-NoProfile','-NonInteractive','-Command',
    "$ErrorActionPreference='Stop'; Add-Type -AssemblyName System.IO.Compression.FileSystem; [IO.Compression.ZipFile]::ExtractToDirectory($env:CDT_ZIP,$env:CDT_TEMP)"],
    {env: {...process.env, CDT_ZIP:zip, CDT_TEMP:temp}});
  const unpacked = path.join(temp, folder);
  const readme = fs.readFileSync(path.join(unpacked, 'README.md'), 'utf8');
  for (const [, image] of readme.matchAll(/!\[[^\]]*\]\((docs\/images\/[^)]+)\)/g)) {
    assert.deepEqual(fs.readFileSync(path.join(unpacked, image)), fs.readFileSync(path.join(__dirname, '..', image)));
  }
  const { install } = require(path.join(unpacked,'setup.cjs'));
  const desktop = path.join(temp,'模拟 Desktop');
  const base = path.join(temp,'Programs');
  fs.mkdirSync(desktop);
  const run = () => install({exe:process.execPath}, base, desktop);
  run();
  assert.throws(run, /未覆盖/);
  const dir = path.join(base,'ChatGPT Display Tools');
  assert(fs.existsSync(path.join(desktop,'ChatGPT Display Tools.lnk')));
  assert(fs.readFileSync(path.join(dir,'Launch.vbs'),'utf16le').includes(process.execPath));
  assert.deepEqual(require(path.join(dir,'launcher.cjs')).load(),require('../src/settings.cjs').load());
  console.log('OK: isolated install, shortcut, duplicate protection and module parity');
} finally {
  if (path.dirname(temp)===os.tmpdir() && path.basename(temp).startsWith('cdt-'))
    fs.rmSync(temp,{recursive:true});
}
