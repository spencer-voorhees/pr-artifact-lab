import { save, read, out, pair, page } from './context.mjs';
import { choice, label, active, controlsCSS } from './controls.mjs';
const shots = JSON.parse(read(out + '/captures.json'));
const groups = {
  scene: { start: 'Departures', filter: 'Glass Island', empty: 'Service gap' },
  size: { desktop: 'Desktop', phone: 'Phone' },
  mode: { both: 'Both', base: 'Before', head: 'After', wipe: 'Wipe' },
};
const notes = {
  start:
    '<b>Monday, 08:10.</b> Both boards list the same 14 sailings in the same order. The new board shows the gate, arrival time and map for the first boat.',
  filter:
    '<b>Monday, 08:10.</b> Only the new board can filter. Glass Island leaves at 08:15 and 08:45. The later boat from gate B arrives at 09:17.',
  empty:
    '<b>Monday, 02:00.</b> Compare an empty timetable with the new guidance. No map or previous boat should remain.',
};
let inputs = '',
  css = read('templates/common.css') + controlsCSS,
  pictures = '',
  captions = '';
const controls = {};
for (const [name, options] of Object.entries(groups)) {
  controls[name] = '';
  for (const [i, [id, text]] of Object.entries(options).entries()) {
    inputs += choice(name, id, text, i === 0);
    controls[name] += label(id, text);
    css += active(id, 'background:#12384a;color:white');
  }
}
for (const [scene, name] of Object.entries(groups.scene)) {
  captions += `<p class="${scene}">${notes[scene]}</p>`;
  css += `#${scene}:checked ~ #note .${scene}{display:block}`;
  for (const [size, device] of Object.entries(groups.size)) {
    const [a, b] = shots[size + scene];
    css += `#${scene}:checked ~ #${size}:checked ~ .views .${scene}-${size}{display:grid}`;
    pictures += `<div class="shot ${scene}-${size} ${size}">
   <figure class="old"><figcaption>Before</figcaption><img src="${a}" alt="${name} before, ${device}"></figure>
   <figure class="new"><figcaption>After</figcaption><img src="${b}" alt="${name} after, ${device}"></figure>
   <div class="edge" aria-hidden="true"></div></div>`;
  }
}
let steps = '';
for (let p = 0; p <= 100; p += 5) {
  const id = 'pct' + p;
  inputs += choice('divider', id, p + ' percent before', p === 45);
  steps += label(id, '', 'title="' + p + '% before"');
  css += active(id, 'background:#075f60;outline:2px solid #075f60');
  css += `#${id}:checked ~ .views{--divider:${p}%}`;
}
save(
  'comparison.html',
  page('visual', { pair, css, inputs, steps, pictures, captions, ...controls }),
);
