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
    assert.equal(css.includes('--lcd-bg: #111111'), c.cleartype);
    assert.equal(css.includes('--lcd-editor:'), c.composer);
    assert.equal(css.includes('padding-inline-end:0'), c.composer);
    assert.equal(css.includes('--codex-chat-font-size:'), c['message-size']);
    assert.equal(css.includes('--thread-content-max-width:'), c.typography);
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
