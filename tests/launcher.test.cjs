'use strict';
const { test } = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path').win32;
const vm = require('node:vm');
const { EventEmitter } = require('node:events');
const code = fs.readFileSync(require.resolve('../src/launcher.cjs'), 'utf8');

// Run the actual entry point without starting ChatGPT or touching the desktop.
function simulate(args, status = 0) {
  const calls = [];
  const module = {};
  const env = { SystemRoot: 'C:\\Windows', LOCALAPPDATA: 'C:\\Users\\测试 User\\AppData\\Local' };
  const process = { env, argv: [] };
  const dir = 'C:\\Program Files\\WindowsApps\\OpenAI.Codex_test';
  const child = {
    spawnSync(exe, command) {
      assert.match(command.at(-1), /Microsoft\\WindowsApps\\chatgpt-desktop\.exe/);
      return { status, stdout: dir };
    },
    spawn(exe, flags, options) {
      calls.push({ exe, flags, options });
      return Object.assign(new EventEmitter(), { unref() {} });
    },
  };
  const modules = {
    'node:child_process': child,
    'node:path': path,
    './settings.cjs': { load: () => ({ args }) },
  };
  const load = Object.assign((name) => modules[name], { main: module });
  vm.runInNewContext(code, { module, process, require: load });
  return { calls, process, env, dir };
}

test('both launch modes use the Windows alias and preserve arguments', () => {
  for (const pipe of [true, false]) {
    const args = ['--disable-smooth-scrolling'];
    if (pipe) args.unshift('--remote-debugging-pipe');
    const { calls, dir, env } = simulate([...args]);
    assert.equal(calls.length, 1);
    const { exe, flags, options } = calls[0];
    assert.equal(exe, path.join(env.LOCALAPPDATA, 'Microsoft', 'WindowsApps', 'chatgpt-desktop.exe'));
    assert.equal(options.cwd, path.join(dir, 'app'));
    assert.deepEqual(flags, args);
    if (pipe) assert.deepEqual(Array.from(options.stdio).slice(3), ['pipe', 'pipe']);
    else assert.equal(options.stdio, 'ignore');
  }
});

test('an existing instance or failed alias lookup prevents a direct launch', () => {
  const busy = simulate([], 7);
  assert.equal(busy.process.exitCode, 7);
  assert.equal(busy.calls.length, 0);
  assert.throws(() => simulate([], 1), /No package/);
});
