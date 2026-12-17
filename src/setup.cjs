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
    { encoding: 'utf8', windowsHide: true, env: { ...process.env, ...vars } },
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
function install(info, base, desktop) {
  const dest = path.join(base, 'ChatGPT Display Tools'),
    link = path.join(desktop, 'ChatGPT Display Tools.lnk');
  if (fs.existsSync(dest) || fs.existsSync(link))
    throw Error('已存在同名目录或快捷方式，未覆盖。请看 docs/installation.md 的更新说明。');
  const files = require('./settings.cjs').runtime;
  const launch =
    '\uFEFF' +
    fs
      .readFileSync(path.join(__dirname, 'Launch.vbs.in'), 'utf8')
      .replace(/^\uFEFF/, '')
      .replace('@NODE@', () => process.execPath);
  fs.mkdirSync(base, { recursive: true });
  fs.mkdirSync(dest);
  fs.mkdirSync(path.join(dest, 'modules'));
  for (const file of files)
    fs.copyFileSync(path.join(__dirname, file), path.join(dest, file), fs.constants.COPYFILE_EXCL);
  fs.writeFileSync(path.join(dest, 'Launch.vbs'), launch, 'utf16le');
  require(path.join(dest, 'launcher.cjs')).load();
  ps(
    `
 $w=New-Object -ComObject WScript.Shell
 $l=$w.CreateShortcut($env:CDT_LINK)
 $l.TargetPath=Join-Path $env:SystemRoot 'System32\\wscript.exe'
 $l.Arguments=[char]34+(Join-Path $env:CDT_DIR 'Launch.vbs')+[char]34
 $l.WorkingDirectory=$env:CDT_DIR
 $l.IconLocation=$env:CDT_ICON+',0'
 $l.Description='ChatGPT Display Tools'
 $l.Save()
 $saved=$w.CreateShortcut($env:CDT_LINK)
 if($saved.Arguments -ne $l.Arguments -or !(Test-Path -LiteralPath $saved.Arguments.Trim([char]34))){throw 'Shortcut check failed'}
 `,
    { CDT_LINK: link, CDT_DIR: dest, CDT_ICON: info.exe },
  );
  console.log(
    '已安装到',
    dest,
    '\n请从托盘完全退出 ChatGPT，然后打开桌面上的 ChatGPT Display Tools。',
  );
}
if (require.main === module)
  try {
    if (process.platform !== 'win32' || Number(process.versions.node.split('.')[0]) < 18)
      throw Error('需要 Windows 和 Node.js 18 或更高版本，建议使用 LTS。');
    const info = inspect();
    if (!process.argv.includes('--check'))
      install(info, path.join(process.env.LOCALAPPDATA, 'Programs'), info.desktop);
  } catch (e) {
    console.error('安装检查或写入失败。请阅读 README.md。', e.message);
    process.exitCode = 1;
  }
module.exports = { inspect, install };
