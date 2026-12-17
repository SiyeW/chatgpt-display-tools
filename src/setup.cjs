'use strict';
const fs = require('node:fs'),
  path = require('node:path'),
  { execFileSync } = require('node:child_process');
const shell = path.join(
  process.env.SystemRoot,
  'System32',
  'WindowsPowerShell',
  'v1.0',
  'powershell.exe',
);
const ps = (cmd, vars = {}) =>
  execFileSync(
    shell,
    [
      '-NoProfile',
      '-NonInteractive',
      '-Command',
      "$ErrorActionPreference='Stop';[Console]::OutputEncoding=[Text.UTF8Encoding]::new($false);" +
        cmd,
    ],
    { encoding: 'utf8', windowsHide: true, stdio: 'pipe', env: { ...process.env, ...vars } },
  ).trim();
function inspect() {
  const info = JSON.parse(
    ps(`
 $pkg=Get-AppxPackage -Name OpenAI.Codex | Select-Object -First 1
 if(!$pkg){throw 'OpenAI.Codex not found'}
 $exe=Join-Path $pkg.InstallLocation 'app\\ChatGPT.exe'
 if(!(Test-Path -LiteralPath $exe -PathType Leaf)){throw 'Unsupported app layout'}
 $fonts=foreach($root in 'HKLM:','HKCU:'){
  $k=Get-Item -LiteralPath ($root+'\\SOFTWARE\\Microsoft\\Windows NT\\CurrentVersion\\Fonts') -ErrorAction SilentlyContinue
  if($k){foreach($n in $k.GetValueNames()){[IO.Path]::GetFileName([string]$k.GetValue($n))}}
 }
 [pscustomobject]@{exe=$exe;version=[string]$pkg.Version;desktop=[Environment]::GetFolderPath('Desktop');
 han=($fonts -contains 'SourceHanSerifSC-Regular.otf' -and $fonts -contains 'SourceHanSerifSC-Heavy.otf');
 latin=($fonts -contains 'AnthropicSerif-Regular.ttf' -and $fonts -contains 'AnthropicSerif-Bold.ttf')} | ConvertTo-Json -Compress`),
  );
  if (!info.desktop || !path.isAbsolute(info.desktop)) throw Error('无法定位桌面');
  require('./launcher.cjs').load();
  console.log('ChatGPT', info.version, ' / Node.js', process.version);
  console.log(
    '字体文件名检查（仅供参考）',
    '思源宋体',
    info.han ? '已发现' : '未确认',
    ' / Anthropic Serif',
    info.latin ? '已发现' : '未确认',
  );
  if (!info.han || !info.latin)
    console.log('可继续安装。未找到的字体会回退，若要完全保留原字体，可关闭 serif-weights。');
  return info;
}
const { createHash, randomUUID } = require('node:crypto');
const { runtime, load, configPath } = require('./settings.cjs');
const files = runtime.filter((name) => name !== 'config.json').sort();
const title = 'ChatGPT Display Tools';
const marker = '.cdt-install.json';
const script = 'Launch.vbs';
const template = fs.readFileSync(path.join(__dirname, 'Launch.vbs.in'), 'utf8').replace(/^\uFEFF/, '');
const launch = (node) => Buffer.from('\uFEFF' + template.replace('@NODE@', () => node), 'utf16le');

function regular(file, directory = false) {
  const stat = fs.lstatSync(file, { throwIfNoEntry: false });
  if (!stat) return false;
  if (directory ? !stat.isDirectory() : !stat.isFile()) throw Error('Unexpected path: ' + file);
  return true;
}
function digest(dir, names) {
  const hash = createHash('sha256');
  for (const name of names) hash.update(name).update(fs.readFileSync(path.join(dir, name)));
  return hash.digest('hex');
}
function checkFiles(dir) {
  if (!regular(dir, true)) return false;
  regular(path.join(dir, 'modules'), true);
  const present = [...files, script, marker].filter((name) => regular(path.join(dir, name)));
  if (!present.length) {
    if (!regular(path.join(dir, 'config.json')) && fs.readdirSync(dir).length) throw Error('Unrecognized folder: ' + dir);
    return false;
  }
  const manifest = path.join(dir, marker);
  if (present.includes(marker)) {
    const record = JSON.parse(fs.readFileSync(manifest, 'utf8'));
    if (record.product === title && record.sha256 === digest(dir, [...files, script])) return true;
  } else {
    // The first main-branch installer (0a777a9) did not write a manifest.
    const vbs = fs.readFileSync(path.join(dir, script));
    const node = vbs.toString('utf16le').match(/^node = "([^"\r\n]+)"/m)?.[1];
    if (node && vbs.equals(launch(node)) &&
        digest(dir, files) === '2186f0886d9b8411557565380779573c73d0f1c9c8b29d3c9ac71b243a6457e8') return true;
  }
  throw Error('Unrecognized or modified installation: ' + dir);
}

function deploy(info, base, desktop, remove) {
  const dir = path.join(base, title);
  const link = path.join(desktop, title + '.lnk');
  const existing = checkFiles(dir);
  const config = path.join(dir, 'config.json');
  const keep = regular(config);
  if (remove && !existing) throw Error('No installation found.');
  if (!remove) {
    // Validate the actual settings that will survive the update.
    load(JSON.parse(fs.readFileSync(keep ? config : configPath, 'utf8').replace(/^\uFEFF/, '')));
  }
  const linked = regular(link);
  if (linked) {
    if (!existing) throw Error('Shortcut already exists: ' + link);
    ps(`
      $l=(New-Object -ComObject WScript.Shell).CreateShortcut($env:CDT_LINK)
      if($l.TargetPath -ne (Join-Path ([Environment]::SystemDirectory) 'wscript.exe') -or
         $l.Arguments -ne ('"'+$env:CDT_SCRIPT+'"')){throw 'Unrecognized shortcut'}
    `, { CDT_LINK: link, CDT_SCRIPT: path.join(dir, script) });
  }

  // Move only known files. Keep a rollback copy on each destination volume.
  fs.mkdirSync(base, { recursive: true });
  const backup = fs.mkdtempSync(path.join(base, '.cdt-backup-'));
  const savedLink = path.join(desktop, '.cdt-' + randomUUID() + '.lnk');
  const undo = [];
  let cleanup = true;
  try {
    if (linked) {
      fs.renameSync(link, savedLink);
      undo.push(() => fs.renameSync(savedLink, link));
    }
    if (existing) {
      fs.mkdirSync(path.join(backup, 'modules'));
      for (const file of [...files, script, marker]) {
        const old = path.join(dir, file), saved = path.join(backup, file);
        if (!regular(old)) continue;
        fs.renameSync(old, saved);
        undo.push(() => fs.renameSync(saved, old));
      }
    }
    if (!remove) {
      for (const folder of [dir, path.join(dir, 'modules')]) {
        if (regular(folder, true)) continue;
        fs.mkdirSync(folder);
        undo.push(() => fs.rmdirSync(folder));
      }
      const write = (file, data) => {
        const out = path.join(dir, file);
        const fd = fs.openSync(out, 'wx');
        undo.push(() => fs.unlinkSync(out));
        try { fs.writeFileSync(fd, data); } finally { fs.closeSync(fd); }
      };
      for (const file of files) write(file, fs.readFileSync(path.join(__dirname, file)));
      if (!keep) write('config.json', fs.readFileSync(configPath));
      write(script, launch(process.execPath));
      write(marker, JSON.stringify({ product: title, sha256: digest(dir, [...files, script]) }));
      checkFiles(dir);
      const pending = path.join(desktop, '.cdt-' + randomUUID() + '.lnk');
      try {
        ps('Add-Type -LiteralPath $env:CDT_HELPER; [DesktopShortcut]::Create($env:CDT_LINK, $env:CDT_DIR, $env:CDT_ICON)', {
          CDT_HELPER: path.join(__dirname, 'DesktopShortcut.cs'),
          CDT_LINK: pending, CDT_DIR: dir, CDT_ICON: info.exe,
        });
        fs.renameSync(pending, link);
      } finally {
        if (fs.existsSync(pending)) fs.unlinkSync(pending);
      }
    }
  } catch (error) {
    for (const restore of undo.reverse()) {
      try { restore(); } catch (e) { cleanup = false; console.error(e.message); }
    }
    if (!cleanup) console.error('Recovery files:', backup, savedLink);
    throw error;
  } finally {
    if (cleanup) {
      try {
        if (linked && fs.existsSync(savedLink)) fs.unlinkSync(savedLink);
        fs.rmSync(backup, { recursive: true, maxRetries: 3 });
      } catch (e) {
        console.warn('Could not clear backup:', e.message);
      }
    }
  }
  if (remove) {
    for (const folder of [path.join(dir, 'modules'), dir])
      if (regular(folder, true) && !fs.readdirSync(folder).length) fs.rmdirSync(folder);
    console.log('已卸载。', keep ? '保留配置 ' + config : '');
  } else {
    console.log(existing ? '已更新' : '已安装', dir, keep ? '已保留原配置' : '');
    console.log('从托盘完全退出 ChatGPT 后打开桌面上的 ChatGPT Display Tools。');
  }
}
const install = (info, base, desktop) => deploy(info, base, desktop, false);
const uninstall = (base, desktop) => deploy(null, base, desktop, true);
if (require.main === module) {
  try {
    if (process.platform !== 'win32' || Number(process.versions.node.split('.')[0]) < 18)
      throw Error('需要 Windows 和 Node.js 18 或更高版本。');
    const base = path.join(process.env.LOCALAPPDATA, 'Programs');
    const mode = process.argv[2];
    if (mode === 'uninstall') {
      const desktop = ps("[Environment]::GetFolderPath('Desktop')");
      if (!path.isAbsolute(desktop)) throw Error('无法定位桌面');
      uninstall(base, desktop);
    } else if (mode === '--check') inspect();
    else if (!mode || mode === 'install') {
      const info = inspect();
      install(info, base, info.desktop);
    } else throw Error('Unknown command');
  } catch (e) {
    console.error('操作失败。请阅读 docs/installation.md。', e.message);
    process.exitCode = 1;
  }
}
module.exports = { inspect, install, uninstall };
