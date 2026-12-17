'use strict';
const fs = require('node:fs'),
  path = require('node:path'),
  crypto = require('node:crypto');
const { execFileSync } = require('node:child_process');
const { runtime, load } = require('../src/settings.cjs');
const { name, version } = require('../package.json');
const root = path.resolve(__dirname, '..');
const files = [...runtime, 'Install.cmd', 'Launch.cmd', 'Uninstall.cmd', 'dispatch.cmd', 'Launch.vbs.in', 'setup.cjs', 'DesktopShortcut.cs'];
const docs = [
  'README.md',
  'docs/images/cleartype-zh.png',
  'docs/images/cleartype-en.png',
  'docs/images/usage-zh.png',
  'docs/images/usage-en.png',
  'docs/installation.md',
  'docs/assistant-install.txt',
  'LICENSE',
  'SECURITY.md',
  'CHANGELOG.md',
];
const folder = name + '-' + version + '-windows';
const dist = path.join(root, 'dist');
fs.mkdirSync(dist, { recursive: true });
load();
const temp = fs.mkdtempSync(path.join(dist, 'stage-'));
const zip = path.join(dist, folder + '.zip');
try {
  for (const file of [...files, ...docs]) {
    const source = path.join(root, docs.includes(file) ? '' : 'src', file);
    if (!/^[a-z0-9./_-]+$/i.test(file) || file.includes('..') || !fs.lstatSync(source).isFile())
      throw Error(file);
    const top = docs.includes(file) || ['Install.cmd', 'Launch.cmd', 'Uninstall.cmd', 'config.json'].includes(file);
    const out = path.join(temp, folder, top ? '' : 'runtime', file);
    fs.mkdirSync(path.dirname(out), { recursive: true });
    if (file.endsWith('.png')) {
      const data = fs.readFileSync(source);
      if (data.subarray(0, 8).toString('hex') !== '89504e470d0a1a0a') throw Error(file);
      fs.writeFileSync(out, data);
      continue;
    }
    let text = fs.readFileSync(source, 'utf8');
    if (/\x00|[a-z]:[\\/]Users[\\/]|BEGIN PRIVATE KEY|Bearer [a-z0-9_.-]{16}/i.test(text))
      throw Error('Check file ' + file);
    if (file.endsWith('.cmd')) text = text.replace(/\r?\n/g, '\r\n');
    fs.writeFileSync(out, text);
  }
  execFileSync(
    'powershell.exe',
    [
      '-NoProfile',
      '-NonInteractive',
      '-Command',
      "$ErrorActionPreference='Stop'; Add-Type -AssemblyName System.IO.Compression.FileSystem; [IO.Compression.ZipFile]::CreateFromDirectory($env:STAGE_DIR,$env:STAGE_FILE)",
    ],
    { env: { ...process.env, STAGE_DIR: temp, STAGE_FILE: zip + '.tmp' } },
  );
  fs.renameSync(zip + '.tmp', zip);
  const sha = crypto.createHash('sha256').update(fs.readFileSync(zip)).digest('hex');
  fs.writeFileSync(zip + '.sha256', sha + '  ' + path.basename(zip) + '\n');
  console.log(zip, sha);
} finally {
  if (path.dirname(temp) === dist && path.basename(temp).startsWith('stage-'))
    fs.rmSync(temp, { recursive: true });
}
