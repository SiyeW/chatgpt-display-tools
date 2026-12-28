'use strict';
const { spawn, spawnSync } = require('node:child_process');
const path = require('node:path');
const delay = (ms) => new Promise((r) => setTimeout(r, ms));
const { load } = require('./settings.cjs');
function connection(proc, onEvent) {
  const pending = new Map();
  let seq = 0,
    buf = '',
    closed = false;
  const send = (method, params = {}, sessionId) =>
    new Promise((resolve, reject) => {
      if (closed) return reject(Error('管道不可用'));
      const id = ++seq;
      const timer = setTimeout(() => {
        pending.delete(id);
        reject(Error(method + ' 未响应'));
      }, 12000);
      pending.set(id, (m) => {
        clearTimeout(timer);
        m.error ? reject(Error(method + ' ' + m.error.message)) : resolve(m.result);
      });
      proc.stdio[3].write(JSON.stringify({ id, method, params, sessionId }) + '\0');
    });
  function end() {
    closed = true;
    for (const f of pending.values()) f({ error: { message: '管道已断开' } });
    pending.clear();
  }
  proc.stdio[3].on('error', end);
  proc.stdio[4]
    .on('error', end)
    .on('end', end)
    .setEncoding('utf8')
    .on('data', (chunk) => {
      buf += chunk;
      let i;
      while ((i = buf.indexOf('\0')) >= 0) {
        const line = buf.slice(0, i);
        buf = buf.slice(i + 1);
        if (!line) continue;
        let m;
        try {
          m = JSON.parse(line);
        } catch {
          continue;
        }
        if (!m.id) {
          onEvent?.(m);
          continue;
        }
        if (pending.has(m.id)) {
          pending.get(m.id)(m);
          pending.delete(m.id);
        }
      }
    });
  return send;
}
async function install(proc, accept, notify, { css, source } = load()) {
  let session,
    frame,
    closed = false,
    timer,
    queue = Promise.resolve();
  const send = connection(proc, (event) => {
    if (!session || event.sessionId !== session || event.method !== 'Page.frameNavigated') return;
    const f = event.params.frame;
    if (f.parentId) return;
    frame = f;
    clearTimeout(timer);
    if (accept(f.url)) timer = setTimeout(() => apply(), 400);
  });
  proc.once('exit', () => {
    closed = true;
    clearTimeout(timer);
  });
  const call = (method, params) => send(method, params, session);
  function apply() {
    queue = queue.then(async () => {
      if (!css.trim()) return;
      for (let i = 0; i < 3 && !closed; i++) {
        try {
          const tree = await call('Page.getFrameTree');
          frame = tree.frameTree.frame;
          if (!accept(frame.url)) return;
          const { styleSheetId } = await call('CSS.createStyleSheet', { frameId: frame.id });
          await call('CSS.setStyleSheetText', { styleSheetId, text: css });
          const result = await call('CSS.getStyleSheetText', { styleSheetId });
          if (result.text.trim() !== css.trim()) throw Error('CSS mismatch');
          notify('applied');
          return;
        } catch {
          await delay(700);
        }
      }
      if (!closed) notify('failed');
    });
    return queue;
  }
  const deadline = Date.now() + 90000;
  while (!closed && Date.now() < deadline) {
    await delay(750);
    if (closed) return;
    const { targetInfos } = await send('Target.getTargets');
    const pages = targetInfos.filter((t) => t.type === 'page' && accept(t.url));
    if (pages.length !== 1) continue;
    session = (await send('Target.attachToTarget', { targetId: pages[0].targetId, flatten: true }))
      .sessionId;
    await call('DOM.enable');
    await call('CSS.enable');
    await call('Page.enable');
    await apply();
    if (source)
      try {
        await call('Page.addScriptToEvaluateOnNewDocument', { source, runImmediately: true });
      } catch {
        /* Keep the stock meter and reading styles. */
      }
    return;
  }
  if (!closed) notify('failed');
}
function main() {
  const lookup = spawnSync(
    path.join(process.env.SystemRoot, 'System32', 'WindowsPowerShell', 'v1.0', 'powershell.exe'),
    [
      '-NoProfile',
      '-Command',
      `
      $ErrorActionPreference='Stop'
      [Console]::OutputEncoding=[Text.UTF8Encoding]::new($false)
      if(Get-Process -Name ChatGPT -ErrorAction SilentlyContinue){exit 7}
      $pkg=Get-AppxPackage -Name OpenAI.Codex | Select-Object -First 1
      if(!$pkg){exit 1}
      $aliasPath=Join-Path $env:LOCALAPPDATA 'Microsoft\\WindowsApps\\chatgpt-desktop.exe'
      if(!([IO.File]::GetAttributes($aliasPath) -band [IO.FileAttributes]::ReparsePoint)){exit 1}
      $pkg.InstallLocation
      `,
    ],
    { encoding: 'utf8', windowsHide: true },
  );
  if (lookup.status === 7) {
    process.exitCode = 7;
    return;
  }
  const dir = lookup.stdout?.trim();
  if (lookup.status !== 0 || !dir || !path.isAbsolute(dir)) throw Error('No package');
  // Use the registered execution alias for package identity. Node's existsSync
  // can report false for this Windows reparse point. Never resolve it to the EXE.
  const exe = path.join(process.env.LOCALAPPDATA, 'Microsoft', 'WindowsApps', 'chatgpt-desktop.exe');
  const cwd = path.join(dir, 'app');
  let done = false,
    alerted = false;
  let options;
  try {
    options = load();
  } catch {
    process.exitCode = 8;
    return;
  }
  if (!options.args.includes('--remote-debugging-pipe')) {
    const plain = spawn(exe, options.args, {
      cwd,
      stdio: 'ignore',
      detached: true,
    });
    plain.once('error', () => {
      process.exitCode = 1;
    });
    plain.unref();
    return;
  }
  const proc = spawn(exe, options.args, {
    cwd,
    stdio: ['ignore', 'ignore', 'ignore', 'pipe', 'pipe'],
  });
  proc.once('error', () => {
    process.exitCode = 1;
  });
  proc.once('exit', () => {
    done = true;
  });
  function notify(status) {
    if (status !== 'failed' || done || alerted) return;
    alerted = true;
    if (process.argv.includes('--portable')) {
      console.error('Could not confirm that the styles loaded. Quit ChatGPT and retry.');
      return;
    }
    spawn(
      path.join(process.env.SystemRoot, 'System32', 'wscript.exe'),
      [path.join(__dirname, 'Launch.vbs'), 'failed'],
      { stdio: 'ignore' },
    ).on('error', () => {});
  }
  proc.once('spawn', () => {
    install(proc, (url) => url.startsWith('app://-/'), notify, options).catch(() => notify('failed'));
  });
}
if (require.main === module) main();
module.exports = { install, load };
