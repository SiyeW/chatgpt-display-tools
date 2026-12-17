(() => {
  'use strict';
  if (window !== top || location.protocol !== 'app:' || location.hostname !== '-') return;
  const key = Symbol.for('local.weekly.clock.v1');
  if (window[key]) return;
  window[key] = true;
  const selector = 'svg[viewBox="2.5 2.5 27 27"]';
  const ns = 'http://www.w3.org/2000/svg';
  const single = 'M16 3.5 A12.5 12.5 0 1 1 16 28.5 A12.5 12.5 0 1 1 16 3.5';
  const upper = 'M6.4244 7.9652 A12.5 12.5 0 0 1 25.5756 7.9652';
  const lower = 'M3.6899 13.8294 A12.5 12.5 0 1 0 28.3101 13.8294';
  // Follow only the mounted meter's parent chain. Reconcile alternate fibers
  // against the committed root so a previous account's props aren't reused.
  function windows(svg) {
    let node = svg[Object.keys(svg).find((k) => k.startsWith('__reactFiber$'))];
    const chain = [];
    while (node && chain.length < 512) {
      chain.push(node);
      node = node.return;
    }
    if (node || !chain.length) return;
    let current = chain.pop().stateNode?.current;
    let source;
    while (current && chain.length) {
      const target = chain.pop();
      let child = current.child;
      while (child && child !== target && child !== target.alternate) child = child.sibling;
      if (!child) return;
      current = child;
      const props = child.memoizedProps;
      if (props?.usage?.rate_limit && props.source?.kind === 'included' && props.menu)
        source = props.usage.rate_limit;
    }
    if (current?.stateNode === svg) return source;
  }
  function plan(svg) {
    const paths = Array.from(
      svg.querySelectorAll(':scope > g:not([data-local-time]) > path'),
      (p) => p.getAttribute('d'),
    );
    const pair = paths.length === 2 && paths[0] === upper && paths[1] === lower;
    if (!pair && !(paths.length === 1 && paths[0] === single)) return;
    const data = windows(svg);
    if (!data?.primary_window) return;
    const ws = [data.primary_window, data.secondary_window].filter((w) => w != null);
    if (ws.length !== paths.length) return;
    const now = Date.now() / 1000,
      rows = [];
    for (const d of paths) {
      const seconds = d === upper ? 18000 : 604800;
      const w = ws.find(
        (w) =>
          Number.isFinite(w.limit_window_seconds) &&
          Math.abs(w.limit_window_seconds - seconds) <= 60,
      );
      if (!w || !Number.isFinite(w.used_percent) || !Number.isFinite(w.reset_at)) return;
      const left = w.reset_at - now;
      if (left <= 0 || left > w.limit_window_seconds + 60) return;
      rows.push([d, Math.min(100, (100 * left) / w.limit_window_seconds).toFixed(2)]);
    }
    return rows;
  }
  function render(svg) {
    const old = svg.querySelector(':scope > g[data-local-time]');
    let rows;
    try {
      rows = plan(svg);
    } catch {}
    if (!rows) {
      old?.remove();
      return false;
    }
    const signature = rows.map((r) => r[1]).join('/');
    if (old?.getAttribute('data-local-time') === signature) return true;
    const group = document.createElementNS(ns, 'g');
    group.setAttribute('data-local-time', signature);
    group.setAttribute('transform', 'translate(16 16) scale(.7) translate(-16 -16)');
    group.setAttribute('pointer-events', 'none');
    group.setAttribute('aria-hidden', 'true');
    for (const [d, value] of rows) {
      for (const fill of [false, true]) {
        const path = document.createElementNS(ns, 'path');
        path.setAttribute('d', d);
        path.setAttribute('fill', 'none');
        path.setAttribute('stroke', 'currentColor');
        path.setAttribute('stroke-width', '2');
        path.setAttribute('stroke-opacity', fill ? '.66' : '.14');
        path.setAttribute('stroke-linecap', 'butt');
        if (fill) {
          path.setAttribute('pathLength', '100');
          path.setAttribute('stroke-dasharray', value + ' 100');
        }
        group.append(path);
      }
    }
    if (old) old.replaceWith(group);
    else svg.append(group);
    return true;
  }
  let meters = [],
    scan = 0;
  function tick() {
    if (document.hidden) return;
    if (meters.some((s) => !s.isConnected) || Date.now() >= scan) {
      meters = Array.from(document.querySelectorAll(selector)).filter((s) =>
        s.querySelector(':scope > g.segment-DiCMsT'),
      );
      scan = Date.now() + (meters.length ? 15000 : 5000);
    }
    for (const svg of meters) {
      try {
        render(svg);
      } catch {
        svg.querySelector('g[data-local-time]')?.remove();
      }
    }
  }
  document.addEventListener('visibilitychange', tick);
  window.addEventListener('focus', tick);
  setInterval(tick, 2000);
  tick();
})();
