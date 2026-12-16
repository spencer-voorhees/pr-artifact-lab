import { choice, label, active, controlsCSS } from './controls.mjs';
import {
  clock,
  oldTrips,
  newTrips,
  days,
  routes,
  stats,
  page,
  pair,
  read,
  statSum,
  number,
  save,
} from './context.mjs';
const surfaces = [
  {
    title: 'Timetable',
    files: ['data/departures.csv', 'src/services.js', 'src/schedule.js'],
    note: 'The CSV becomes six sets of service rules. Look at South Quay just after midnight on Friday, then compare Thursday. Only Friday and Saturday have the two extra sailings.',
  },
  {
    title: 'Board and map',
    files: ['index.html', 'src/app.js', 'app.css', 'src/map.js'],
    note: 'A selected sailing now has a gate, crossing time and map. In the playground, select Glass Island at 08:45 on Monday. The next arrival should read 09:17. Check the same selection in the phone comparison.',
  },
  {
    title: 'Filtering',
    files: ['src/selection.js'],
    note: 'The destination filter acts on the next hour. Glass Island and South Quay both leave at 08:15 on Monday. Filtering for Glass Island must remove only the South Quay boat at that minute.',
  },
  {
    title: 'Tests',
    files: ['test/board.test.js', 'test/selection.test.js'],
    note: 'The test suite checks a fingerprint of the original schedule, collisions, weekend service and empty results. The comparison below also matches each individual time across both versions.',
  },
].map(({ files, ...rest }) => {
  const changed = stats.filter((s) => files.includes(s.path));
  return { ...rest, changed, lines: changed.reduce((sum, s) => sum + s.added + s.removed, 0) };
});
if (surfaces.flatMap((s) => s.changed).length !== stats.length)
  throw Error('Classify all changed files first');
const matrix = routes.map((route) =>
  days.map((_, day) => {
    const times = (items) =>
      items
        .filter((t) => t.route === route.code && t.day === day)
        .map((t) => t.minute)
        .sort((a, b) => a - b);
    const a = times(oldTrips),
      b = times(newTrips);
    const unmatched = b.slice(),
      removed = [];
    for (const time of a) {
      const index = unmatched.indexOf(time);
      if (index < 0) removed.push(time);
      else unmatched.splice(index, 1);
    }
    return { a, b, removed, added: unmatched };
  }),
);
const cells = matrix.flat();
for (const [key, records] of [
  ['a', oldTrips],
  ['b', newTrips],
]) {
  if (cells.reduce((sum, cell) => sum + cell[key].length, 0) !== records.length)
    throw Error('Unknown service day or route');
}
const removed = cells.flatMap((c) => c.removed).length,
  added = cells.flatMap((c) => c.added).length;
const total = statSum('added') + statSum('removed');
let radios = '',
  css = read('templates/common.css') + controlsCSS,
  bar = '',
  categories = '',
  focus = '',
  inspect = '';
const colors = ['#075f62', '#41af97', '#4266ba', '#e4a049'];
surfaces.forEach((s, i) => {
  const id = 'area-' + i;
  radios += choice('area', id, s.title, i === 0);
  css += active(id, 'border-color:var(--color);box-shadow:inset 0 0 0 1px var(--color)');
  css += '#' + id + ':checked ~ #focus .' + id + '{display:block}';
  bar += '<span style="flex-grow:' + s.lines + ';background:' + colors[i] + '"></span>';
  categories += label(
    id,
    s.title +
      '<small>' +
      number(s.lines) +
      ' lines · ' +
      ((100 * s.lines) / total).toFixed(1) +
      '%</small>',
    'style="--color:' + colors[i] + '"',
  );
  focus +=
    '<section class="' +
    id +
    '"><p>' +
    s.note +
    '</p><details><summary>Show ' +
    s.changed.length +
    ' changed ' +
    (s.changed.length === 1 ? 'file' : 'files') +
    '</summary>' +
    s.changed
      .map(
        (f) =>
          '<div class="file"><code>' +
          f.path +
          '</code><span>+' +
          number(f.added) +
          ' &nbsp; −' +
          number(f.removed) +
          '</span></div>',
      )
      .join('') +
    '</details></section>';
});
let grid = '<div></div>' + days.map((d) => '<span>' + d.slice(0, 3) + '</span>').join('');
const max = Math.max(...cells.map((c) => c.b.length));
routes.forEach((route, i) => {
  grid += '<b>' + route.name + '</b>';
  matrix[i].forEach((c, j) => {
    const id = 'cell-' + i + '-' + j;
    const mismatch = c.added.length + c.removed.length;
    const text =
      route.name + ' on ' + days[j] + ', ' + c.b.length + ' departures, ' + mismatch + ' changes';
    radios += choice('line', id, text, i === 5 && j === 4);
    css +=
      active(id, 'background:#093e44;color:white') +
      '#' +
      id +
      ':checked ~ #inspect .' +
      id +
      '{display:block}';
    const color = 'hsl(164 49% ' + (98 - (35 * c.b.length) / max) + '%)';
    grid += label(
      id,
      c.b.length + (mismatch ? '*' : ''),
      'title="' + text + '" style="--cell:' + color + '"' + (mismatch ? ' class="problem"' : ''),
    );
    const bins = Array.from(
      { length: 24 },
      (_, h) => c.b.filter((t) => Math.floor(t / 60) === h).length,
    );
    const peak = Math.max(...bins, 1);
    const chart = bins
      .map(
        (n, h) =>
          '<i title="' +
          clock(h * 60) +
          ' · ' +
          n +
          ' departures" style="height:' +
          (100 * n) / peak +
          '%"></i>',
      )
      .join('');
    const status = mismatch
      ? c.removed.length + ' removed · ' + c.added.length + ' added'
      : c.b.length + ' of ' + c.a.length + ' matched';
    const times = c.b.filter((n) => n < 60).map(clock);
    inspect +=
      '<section class="' +
      id +
      '"><div class="pair"><h3>' +
      route.name +
      ' · ' +
      days[j] +
      '</h3><strong>' +
      status +
      '</strong></div>' +
      '<div class="ticks">' +
      chart +
      '</div><div class="hours"><span>00:00</span><span>06:00</span><span>12:00</span><span>18:00</span></div>' +
      '<p>Departures per hour. ' +
      (times.length
        ? 'The first hour includes ' + times.join(' and ') + '.'
        : 'No departures in the first hour.') +
      '</p>' +
      '<details><summary>Compare exact times</summary><div class="times"><b>Original</b>' +
      c.a.map(clock).join(' ') +
      '<b>Proposed</b>' +
      c.b.map(clock).join(' ') +
      '</div></details></section>';
  });
});
save(
  'change-map.html',
  page('map', {
    css,
    pair,
    radios,
    bar,
    categories,
    focus,
    grid,
    inspect,
    count: number(oldTrips.length),
    match: number(oldTrips.length - removed),
    removed,
    added,
    total: number(total),
    fileCount: stats.length,
    ins: statSum('added'),
    del: number(statSum('removed')),
  }),
);
