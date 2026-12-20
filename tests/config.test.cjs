'use strict';
const { test } = require('node:test');
const assert = require('node:assert/strict');
const { load } = require('../src/launcher.cjs');
const config = require('../src/config.json');

test('all 128 switch combinations are independent', () => {
  const keys = Object.keys(config).filter((k) => typeof config[k] === 'boolean');
  assert.equal(keys.length, 7);
  for (let bits = 0; bits < 128; bits++) {
    const c = { ...config };
    keys.forEach((key, i) => (c[key] = Boolean(bits & (1 << i))));
    const { css, source, args } = load(c);
    assert.equal(!!source, c['usage-rings']);
    assert.equal(css.includes('stroke-linecap'), c['usage-rings']);
    assert.equal(css.includes('--lcd-bg:var(--app-color-background-surface,'), c.cleartype);
    assert.equal(css.includes('strong,b,th,h1,h2,h3,h4,h5,h6'), c['serif-weights']);
    assert.equal(css.includes('[data-theme="light"] .ComposerLayoutRoot-'), c.composer);
    assert.doesNotMatch(css, /background-color:\s*#111/);
    assert.equal(css.includes('--lcd-editor:'), c.composer);
    assert.equal(css.includes('padding-inline-end:0'), c.composer);
    assert.equal(css.includes('--codex-chat-font-size:'), c['message-size']);
    assert.equal(css.includes('--thread-content-max-width:'), c.typography);
    assert.equal(css.includes('--font-content:CDTLatin,CDTHan'), c['serif-weights']);
    assert.equal(css.includes('--font-content:var(--font-sans,system-ui)'), c['serif-weights']);
    assert.equal(css.includes('CDTHan'), c['serif-weights']);
    assert.equal(args.includes('--disable-smooth-scrolling'), c['disable-smooth-scrolling']);
    assert.equal(args.includes('--remote-debugging-pipe'), !!css);
  }
});
test('invalid configuration is rejected', () => {
  for (const bad of [{}, null, { ...config, composer: 'off' }, { ...config, extra: true }])
    assert.throws(() => load(bad));
});
test('reading options map to real faces and validated lengths', () => {
  const opts = {
    ...config,
    reading: { hanRegular: 300, hanBold: 700, latinBold: 900, lineHeight: 1.6, columns: 52 },
  };
  const { css } = load(opts);
  for (const s of [
    'SourceHanSerifSC-Light',
    'SourceHanSerifSC-Bold',
    'AnthropicSerif-Black',
    'line-height:1.6',
    'calc(52 *',
  ])
    assert(css.includes(s), s);
  assert(!css.includes('{{'));
  for (const reading of [
    { columns: '0);url(x)' },
    { hanBold: 800 },
    { latinRegular: 250 },
    { latinBold: 400 },
    { lineHeight: 0 },
    null,
  ])
    assert.throws(() => load({ ...config, reading }));
});

test('both README languages use the shipped defaults and valid layout examples', () => {
  const readme = require('node:fs').readFileSync(require.resolve('../README.md'), 'utf8');
  const sections = [...readme.matchAll(/<div lang="([^"]+)">([\s\S]*?)<\/div>/g)];
  assert.deepEqual(sections.map(s => s[1]), ['zh-CN', 'en-US']);
  for (const [, , text] of sections) {
    const examples = [...text.matchAll(/```json\s+([\s\S]*?)```/g)].map(m => JSON.parse(m[1]));
    assert.equal(examples.length, 2);
    assert.deepEqual(examples[0], config);
    const { css, source } = load(examples[1]);
    assert.equal(source, '');
    assert(css.includes('52 *') && css.includes('1.6 !important') && css.includes('0.8em'));
    assert(!css.includes('@font-face'));
  }
});

test('sidebar paint and padding stay inside the thread list', () => {
  const { css } = load(config);
  assert.match(css, /[.]threadScroller-deqDIC button [.]min-w-0[.]truncate/);
  assert.doesNotMatch(css, /\[data-sidebar-navigation-root\][^{]*\{[^}]*(?:--lcd-sidebar|padding-inline)/);
});

test('Dot bubbles keep their own backgrounds even when they reuse reply Markdown', () => {
  const scope = '@scope (:root) to (.messaging-root, .message-row[data-message-id], [data-dot-selectable-message])';
  for (const key of ['cleartype', 'composer']) {
    const single = Object.fromEntries(Object.entries(config).map(([k, v]) =>
      [k, typeof v === 'boolean' ? k === key : v]));
    const { css } = load(single);
    assert(css.startsWith(scope));
    assert(css.includes(':scope[data-theme='));
    assert(!css.replaceAll(scope, '').includes(':root'));
    assert.equal(css.split(scope).length - 1, key === 'cleartype' ? 4 : 2);
  }
  const { css } = load(config);
  assert(css.includes('.messaging-root .message-row.self .message-text'));
});
