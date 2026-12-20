'use strict';
const fs = require('node:fs');
const path = require('node:path');

// Order matters for rules that touch the same element.
const styles = [
  ['cleartype', 'cleartype'],
  ['composer', 'composer'],
  ['cleartype', 'interface'],
  ['message-size', 'message-size'],
  ['cleartype', 'activity'],
  ['cleartype', 'tables'],
  ['typography', 'typography'],
  ['serif-weights', 'serif-weights'],
  ['composer', 'composer-scroll'],
  ['usage-rings', 'usage-rings'],
];
const runtime = [
  'launcher.cjs',
  'settings.cjs',
  'config.json',
  ...styles.map(([, file]) => 'modules/' + file + '.css'),
  'modules/usage-rings.js',
];
const switches = new Set([...styles.map(([key]) => key), 'disable-smooth-scrolling']);
const defaults = {
  columns: 60,
  lineHeight: 1.43,
  paragraphGap: 0.714,
  hanRegular: 400,
  hanBold: 900,
  latinRegular: 400,
  latinBold: 700,
};
const names = {
  250: 'ExtraLight',
  300: 'Light',
  400: 'Regular',
  500: 'Medium',
  600: 'SemiBold',
  700: 'Bold',
  800: 'ExtraBold',
  900: 'Black',
};

function validate(config) {
  if (!config || Object.keys(config).some((k) => !switches.has(k) && k !== 'reading'))
    throw Error('Unknown configuration field');
  for (const k of switches)
    if (typeof config[k] !== 'boolean') throw Error('Expected boolean for ' + k);
  const opts = config.reading === undefined ? {} : config.reading;
  if (
    !opts ||
    typeof opts !== 'object' ||
    Array.isArray(opts) ||
    Object.keys(opts).some((k) => !Object.hasOwn(defaults, k))
  )
    throw Error('Invalid reading options');
  const r = { ...defaults, ...opts };
  for (const [key, lo, hi] of [
    ['columns', 24, 120],
    ['lineHeight', 1, 2.5],
    ['paragraphGap', 0, 3],
  ]) {
    if (!Number.isFinite(r[key]) || r[key] < lo || r[key] > hi) throw Error('Invalid ' + key);
  }
  for (const language of ['han', 'latin']) {
    const normal = r[language + 'Regular'],
      bold = r[language + 'Bold'];
    const allowed = (n) =>
      Number.isInteger(n) && Object.hasOwn(names, n) && n !== (language === 'han' ? 800 : 250);
    if (!allowed(normal) || !allowed(bold) || normal >= bold)
      throw Error('Invalid ' + language + ' weights');
  }
  return r;
}

// The ZIP keeps the editable configuration next to the three entry points.
const configPath = path.join(__dirname, path.basename(__dirname) === 'runtime' ? '..' : '.', 'config.json');

function load(
  config = JSON.parse(
    fs.readFileSync(configPath, 'utf8').replace(/^\uFEFF/, ''),
  ),
) {
  const r = validate(config);
  const read = (name) => fs.readFileSync(path.join(__dirname, 'modules', name), 'utf8');
  const css = styles
    .filter(([key]) => config[key])
    .map(([key, file]) => {
      const css = read(file + '.css');
      // Dot reuses assistant Markdown on both sides of its colored message bubbles.
      // Leave background painting and compositing to the messaging view.
      if (key === 'cleartype' || key === 'composer') {
        // In a scope, :root would implicitly select a descendant of the document root.
        const scoped = css.replaceAll(':root', ':scope');
        return `@scope (:root) to (.messaging-root, .message-row[data-message-id], [data-dot-selectable-message]) {\n${scoped}\n}`;
      }
      return css;
    })
    .join('\n')
    .replace(/\{\{(\w+)\}\}/g, (_, k) => {
      if (!Object.hasOwn(r, k)) throw Error('Unknown style token ' + k);
      if (!/^(han|latin)/.test(k)) return String(r[k]);
      return k.startsWith('han') && r[k] === 900 ? 'Heavy' : names[r[k]];
    });
  if (/url\s*\(|@import/i.test(css)) throw Error('External resources disallowed');
  const source = config['usage-rings'] ? read('usage-rings.js') : '';
  const args = config['disable-smooth-scrolling'] ? ['--disable-smooth-scrolling'] : [];
  if (css.trim() || source) args.unshift('--remote-debugging-pipe');
  return { css, source, args };
}
module.exports = { load, runtime, defaults, configPath };
