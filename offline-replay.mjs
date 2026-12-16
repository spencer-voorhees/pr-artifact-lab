import { sweep, badA, badB } from './week.mjs';
import { base, head, days, routes, page, pair, read, save } from './context.mjs';
const frames = days.map((_, day) =>
  Array.from({ length: 120 }, (_, offset) => {
    const row = sweep[(day * 1440 + 1380 + offset) % sweep.length];
    // Preserve exact program outputs including service day and wait.
    const tidy = (trips) => trips.map((t) => [t.day, t.route, t.minute, t.wait]);
    return [tidy(row.base), tidy(row.head), tidy(row.reference)];
  }),
);
save(
  'offline-replay.html',
  page('offline-replay', {
    script: read('templates/replay.js'),
    pair,
    from: base.slice(0, 7),
    to: head.slice(0, 7),
    css: read('templates/common.css'),
    badA: badA.length,
    badB: badB.length,
    data: JSON.stringify({ days, routes, frames }),
  }),
);
