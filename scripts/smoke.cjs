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
  assert.deepEqual(fs.readFileSync(path.join(unpacked, 'LICENSE')),
    fs.readFileSync(path.join(__dirname, '..', 'LICENSE')));
  const readme = fs.readFileSync(path.join(unpacked, 'README.md'), 'utf8');
  for (const [, image] of readme.matchAll(/!\[[^\]]*\]\((docs\/images\/[^)]+)\)/g)) {
    assert.deepEqual(fs.readFileSync(path.join(unpacked, image)), fs.readFileSync(path.join(__dirname, '..', image)));
  }
  const runtime = path.join(unpacked, 'runtime');
  for (const file of ['Install.cmd', 'Launch.cmd', 'Uninstall.cmd', 'config.json', 'runtime/dispatch.cmd'])
    assert(fs.statSync(path.join(unpacked, file)).isFile());
  const { install, uninstall } = require(path.join(runtime, 'setup.cjs'));
  const portable = require(path.join(runtime, 'launcher.cjs'));
  const defaults = require('../src/settings.cjs');
  assert.deepEqual(portable.load(), defaults.load());
  const portableConfig = path.join(unpacked, 'config.json');
  const original = fs.readFileSync(portableConfig);
  const custom = JSON.parse(original);
  custom.reading.columns = 48;
  custom['usage-rings'] = false;
  fs.writeFileSync(portableConfig, JSON.stringify(custom));
  assert.deepEqual(portable.load(), defaults.load(custom));

  const desktop = path.join(temp, '模拟 Desktop');
  const base = path.join(temp, '模拟 Programs');
  const dir = path.join(base, 'ChatGPT Display Tools');
  const link = path.join(desktop, 'ChatGPT Display Tools.lnk');
  const config = path.join(dir, 'config.json');
  const app = path.join(dir, 'launcher.cjs');
  fs.mkdirSync(desktop);
  const run = () => install({ exe: process.execPath }, base, desktop);
  stage = 'reject unrelated files';
  fs.writeFileSync(link, 'foreign');
  assert.throws(run, /Shortcut already exists/);
  assert.equal(fs.readFileSync(link, 'utf8'), 'foreign');
  fs.unlinkSync(link);
  fs.mkdirSync(dir, {recursive:true});
  fs.writeFileSync(app, 'foreign');
  assert.throws(run);
  assert.equal(fs.readFileSync(app, 'utf8'), 'foreign');
  fs.unlinkSync(app);
  stage = 'first installation';
  run();
  assert.deepEqual(require(app).load(), defaults.load(custom));
  assert(fs.readFileSync(path.join(dir,'Launch.vbs'),'utf16le').includes(process.execPath));
  fs.writeFileSync(portableConfig, original);
  const personal = path.join(dir, 'modules', 'notes.txt');
  fs.writeFileSync(personal, 'keep');
  const linkBytes = fs.readFileSync(link);
  const appBytes = fs.readFileSync(app);
  const helper = path.join(runtime, 'DesktopShortcut.cs');
  stage = 'rollback after shortcut creation fails';
  const helperText = fs.readFileSync(helper, 'utf8');
  // Fail only during Create, after the original link has been verified and saved.
  fs.writeFileSync(helper, helperText.replace('var link = (IShellLinkW)',
    'if (File.Exists(script)) throw new IOException("Simulated failure"); var link = (IShellLinkW)'));
  assert.throws(run, (error) => error.stderr?.toString().includes('Simulated failure'));
  fs.writeFileSync(helper, helperText);
  assert.deepEqual(fs.readFileSync(link), linkBytes);
  assert.deepEqual(fs.readFileSync(app), appBytes);
  assert.deepEqual(JSON.parse(fs.readFileSync(config)), custom);
  stage = 'update without overwriting local settings';
  run();
  assert.deepEqual(JSON.parse(fs.readFileSync(config)), custom);
  assert.deepEqual(portable.load(), defaults.load());
  fs.appendFileSync(app, '// changed');
  assert.throws(run, /modified/);
  assert.throws(() => uninstall(base, desktop), /modified/);
  fs.writeFileSync(app, appBytes);
  stage = 'uninstall and reinstall';
  uninstall(base, desktop);
  assert(!fs.existsSync(link) && !fs.existsSync(app));
  assert.equal(fs.readFileSync(personal, 'utf8'), 'keep');
  assert.deepEqual(JSON.parse(fs.readFileSync(config)), custom);
  run();
  assert.equal(fs.readFileSync(personal, 'utf8'), 'keep');
  fs.unlinkSync(personal);
  assert.deepEqual(JSON.parse(fs.readFileSync(config)), custom);
  uninstall(base, desktop);
  assert.deepEqual(fs.readdirSync(dir), ['config.json']);
  console.log('OK: portable settings, install, update, rollback, ownership, uninstall and reinstall');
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
