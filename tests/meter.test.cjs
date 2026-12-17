'use strict';
const { test } = require('node:test');
const assert = require('node:assert/strict');
const vm = require('node:vm');
const { source } = require('../src/settings.cjs').load();
function fixture(pair) {
  const now = 1800000000;
  const week = { limit_window_seconds: 604800, reset_at: now + 302400, used_percent: 30 };
  const hour = { limit_window_seconds: 18000, reset_at: now + 4500, used_percent: 100 };
  const data = { primary_window: week, secondary_window: pair ? hour : null };
  const paths = [...source.matchAll(/const (?:single|upper|lower) = '([^']+)'/g)].map((m) => m[1]);
  assert.equal(paths.length, 3);
  let overlay, tick;
  const svg = {
    isConnected: true,
    querySelector: (s) => (s.includes('segment-') ? true : overlay),
    querySelectorAll: () =>
      (pair ? paths.slice(1) : paths.slice(0, 1)).map((d) => ({ getAttribute: () => d })),
    append: (g) => {
      overlay = g;
    },
  };
  const root = { stateNode: {} },
    meter = {
      return: root,
      memoizedProps: { menu: {}, source: { kind: 'included' }, usage: { rate_limit: data } },
    };
  root.stateNode.current = root;
  root.child = meter;
  meter.child = svg.__reactFiber$test = { return: meter, stateNode: svg };
  const window = { addEventListener() {} };
  const document = {
    addEventListener() {},
    querySelectorAll: () => [svg],
    createElementNS: () => ({
      setAttribute(k, v) {
        this[k] = v;
      },
      getAttribute(k) {
        return this[k];
      },
      append() {},
      replaceWith(g) {
        overlay = g;
      },
      remove() {
        overlay = undefined;
      },
    }),
  };
  vm.runInNewContext(source, {
    window,
    top: window,
    location: { protocol: 'app:', hostname: '-' },
    document,
    Date: { now: () => now * 1000 },
    setInterval: (fn) => {
      tick = fn;
    },
  });
  return {
    meter,
    data,
    week,
    hour,
    read() {
      tick();
      return overlay?.['data-local-time'];
    },
  };
}
test('weekly time follows new reset and disappears at expiry', () => {
  const f = fixture(false);
  assert.equal(f.read(), '50.00');
  f.week.reset_at += 60480;
  assert.equal(f.read(), '60.00');
  f.week.reset_at = 0;
  assert.equal(f.read(), undefined);
});
test('zero remaining five-hour quota still uses split meter', () => {
  const f = fixture(true);
  assert.equal(f.read(), '25.00/50.00');
  f.data.primary_window = f.hour;
  f.data.secondary_window = f.week;
  assert.equal(f.read(), '25.00/50.00');
  f.data.secondary_window = null;
  assert.equal(f.read(), undefined);
});
test('stop displaying after source or committed account changes', () => {
  const f = fixture(true);
  f.meter.memoizedProps.source.kind = 'reserve';
  assert.equal(f.read(), undefined);
  f.meter.memoizedProps.source.kind = 'included';
  assert.equal(f.read(), '25.00/50.00');
  f.meter.return.stateNode.current = { child: null };
  assert.equal(f.read(), undefined);
});
