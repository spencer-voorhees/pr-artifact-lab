import './full-app.mjs';
import { chromium } from 'playwright';
import { after, head, days, read, routes, save, page } from './context.mjs';
import { loadApp, choose } from './browser.mjs';
import { choice, label, controlsCSS, active } from './controls.mjs';

// Render every route and every selectable ticket in the real app at build time.
// Keep the original ticket HTML, map, row labels, CSS and route colors.
// Radio groups provide native selection even when the viewer skips scripts.
const scenes = [
  ['all', 'All destinations', 0, '08:10', ''],
  ...routes.map((r) => [r.code, r.name, 0, '08:10', r.code]),
  ['gap', 'Service gap', 0, '02:00', ''],
  ['extra', 'Friday extras', 4, '00:00', 'S6'],
  ['weekend', 'Weekend', 5, '08:10', ''],
];
let inputs = '',
  filters = '',
  windows = '',
  css = read(after + '/app.css').replaceAll('#trips', '.trips') + controlsCSS;
let brand = '';
const browser = await chromium.launch();
try {
  const app = await loadApp(browser, after, 1100, 850);
  brand = await app.locator('.brand').evaluate((node) => node.outerHTML);
  for (const [scene, title, day, time, route] of scenes) {
    await choose(app, day, time);
    await app.locator('#route').selectOption(route);
    const group = 'view-' + scene;
    inputs += choice('view', group, title, scene === 'all');
    filters += label(group, title);
    css +=
      active(group, 'color:white;background:#12384a;border-color:#12384a') +
      '#' +
      group +
      ':checked ~ .' +
      group +
      '{display:block}';
    const items = app.locator('.row');
    const summary = await app.locator('.summary').innerHTML();
    const count = await items.count();
    let choices = '',
      rows = '',
      tickets = '';
    for (let i = 0; i < count; i++) {
      await items.nth(i).click();
      const id = 'ride-' + scene + '-' + i;
      const code = await items.nth(i).getAttribute('data-route');
      const text = (await items.nth(i).textContent())
        .trim()
        .replace(/\s+/g, ' ')
        .replace('›', '')
        .trim();
      choices += choice('ticket-' + scene, id, text, i === 0);
      rows += label(id, await items.nth(i).innerHTML(), 'class="row" data-route="' + code + '"');
      const html = (await app.locator('#detail').innerHTML())
        .replaceAll('ripples', id + '-ripples')
        .replaceAll('blocks', id + '-blocks');
      tickets +=
        '<aside class="' +
        id +
        '" data-route="' +
        code +
        '" aria-label="Selected sailing">' +
        html +
        '</aside>';
      css +=
        active(id, 'background:#def5ed;box-shadow:inset 4px 0 var(--sea)') +
        '#' +
        id +
        ':checked ~ .' +
        id +
        '{display:grid}';
    }
    if (!count) rows = await app.locator('#trips').innerHTML();
    const heading =
      days[day] +
      ' · ' +
      time +
      ' &nbsp; / &nbsp; ' +
      (route ? routes.find((r) => r.code === route).name : 'All destinations');
    windows +=
      '<div class="scene ' +
      group +
      '"><div class="period">' +
      heading +
      '</div>' +
      '<div class="grid">' +
      choices +
      '<section><div class="summary">' +
      summary +
      '</div><div class="trips">' +
      rows +
      '</div></section>' +
      tickets +
      '</div></div>';
  }
} finally {
  await browser.close();
}
save(
  'board.html',
  page('board', { brand, css, inputs, filters, windows, revision: head.slice(0, 7) }),
);
