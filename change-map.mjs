import {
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
const data = { days, routes, matrix, surfaces, total };
save(
  'change-map.html',
  page('map', {
    css: read('templates/common.css'),
    pair,
    count: number(oldTrips.length),
    match: number(oldTrips.length - removed),
    removed,
    added,
    total: number(total),
    fileCount: stats.length,
    ins: statSum('added'),
    del: number(statSum('removed')),
    data: JSON.stringify(data),
  }),
);
