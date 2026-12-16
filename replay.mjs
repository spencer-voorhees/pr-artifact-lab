import './offline-replay.mjs';
import { sweep, badA, badB } from './week.mjs';
import { base, head, days, routes, page, pair, read, save, clock } from './context.mjs';
import { choice, label, active, controlsCSS } from './controls.mjs';

// Identical overnight service can share a panel. Determine that equivalence
// from the actual outputs on all seven nights, including next-day exceptions.
const nightsData = days.map((_, day) =>
  Array.from({ length: 120 }, (_, i) => {
    const { base: a, head: b, reference: ref } = sweep[(1440 * day + 1380 + i) % sweep.length];
    const normalize = (trips) => trips.map((t) => ({ ...t, day: (t.day + 7 - day) % 7 }));
    return [normalize(a), normalize(b), normalize(ref)];
  }),
);
let css = read('templates/common.css') + controlsCSS,
  inputs = '',
  nights = '',
  readouts = '',
  rail = '',
  stops = '',
  frames = '';
const selected = 'background:#80eacb;color:#0d1b2b;border-color:#80eacb';
const types = new Map();
days.forEach((name, day) => {
  const id = 'night' + day,
    next = days[(day + 1) % 7],
    key = JSON.stringify(nightsData[day]);
  if (!types.has(key)) types.set(key, day);
  nights += label(id, name.slice(0, 3));
  inputs += choice('night', id, name, day === 6);
  css += active(id, selected);
  css += '#' + id + ':checked ~ .frames .v' + types.get(key) + '{display:block}';
  css +=
    '#' +
    id +
    ':checked ~ *{--prior:"' +
    name.slice(0, 3) +
    '";--later:"' +
    next.slice(0, 3) +
    '"}';
});
function renderRows(items, original, expected, isAfter) {
  const contains = (list, t) =>
    list.some(
      (r) => r.day === t.day && r.minute === t.minute && r.route === t.route && r.wait === t.wait,
    );
  return (
    expected
      .map((t) => {
        const missing = !contains(items, t);
        const status = missing ? 'missing' : isAfter && !contains(original, t) ? 'found' : '';
        const line = routes.find((r) => r.code === t.route);
        const wait = missing ? 'Missing' : t.wait ? t.wait + ' min' : 'Now';
        return (
          '<div class="trip ' +
          status +
          '"><b>' +
          clock(t.minute) +
          '</b><div>' +
          line.name +
          ' <span class="' +
          (t.day ? 'later' : 'prior') +
          '"> · ' +
          t.route +
          '</span></div><em>' +
          wait +
          '</em></div>'
        );
      })
      .join('') || '<p class="zero">No sailings</p>'
  );
}
function panel(items, original, expected, isAfter) {
  const title = isAfter ? 'After' : 'Before',
    commit = (isAfter ? head : base).slice(0, 7);
  return (
    '<article><div class="top"><div><h2>' +
    title +
    '</h2><code>' +
    commit +
    '</code></div><strong>' +
    items.length +
    '</strong></div>' +
    renderRows(items, original, expected, isAfter) +
    '</article>'
  );
}
for (let i = 0; i < 120; i++) {
  const id = 'at' + i,
    now = 1380 + i,
    t = clock(now);
  inputs += choice('minute', id, t, i === 50);
  rail += label(id, '', 'title="' + t + '"');
  css +=
    '#' +
    id +
    ':checked ~ #panel .r' +
    i +
    '{display:flex}#' +
    id +
    ':checked ~ .frames .f' +
    i +
    '{display:block}';
  css +=
    '#' +
    id +
    ':checked ~ #panel label[for="' +
    id +
    '"]:before{height:30px;background:#80eacb;width:100%;box-shadow:0 0 0 2px #80eacb}';
  css +=
    '#' + id + ':focus-visible ~ #panel #rail label[for="' + id + '"]{outline:2px solid white}';
  const prev = i === 0 ? '<span>−1 min</span>' : label('at' + (i - 1), '−1 min', 'class="back"');
  const next = i === 119 ? '<span>+1 min</span>' : label('at' + (i + 1), '+1 min', 'class="next"');
  readouts +=
    '<div class="readout r' +
    i +
    '"><div class="flex current"><strong class="digits">' +
    t +
    '</strong><div class="until"><b class="' +
    (i < 60 ? 'prior' : 'later') +
    '"></b><br>Until ' +
    clock(now + 60) +
    '</div></div><div class="flex nudge">' +
    prev +
    next +
    '</div></div>';
  const note =
    i <= 5
      ? 'The 00:05 Glass Island boat is ' +
        (65 - i) +
        ' minutes away. At 60 minutes it is still outside the window. At 23:06 it enters.'
      : i >= 60
        ? 'The window is now inside one calendar day. Both boards show the same sailings.'
        : i === 50
          ? 'The 00:50 Westhaven boat is still 60 minutes away. Advance one minute to include it.'
          : 'The old board stops at midnight. The revised board counts departures on both days and orders them by wait time.';
  frames += '<div class="frame f' + i + '">';
  for (const variant of types.values()) {
    const [a, b, expected] = nightsData[variant][i];
    const n = expected.length - a.length;
    frames +=
      '<div class="variant v' +
      variant +
      '"><p class="caption">' +
      (n
        ? '<strong class="missed">' + n + ' missing before.</strong> '
        : '<strong class="clean">Both boards agree.</strong> ') +
      note +
      '</p><div class="boards">' +
      panel(a, a, expected, false) +
      panel(b, a, expected, true) +
      '</div></div>';
  }
  frames += '</div>';
}
for (const [i, note] of [
  [5, 'At cutoff'],
  [6, 'First miss'],
  [50, 'Last boats'],
  [51, 'Next boat'],
  [60, 'New day'],
]) {
  const id = 'at' + i;
  stops += label(id, clock(1380 + i) + ' · ' + note);
  css += active(id, selected);
}
save(
  'midnight.html',
  page('replay', {
    pair,
    css,
    inputs,
    nights,
    readouts,
    rail,
    stops,
    frames,
    badA: badA.length,
    badB: badB.length,
  }),
);
