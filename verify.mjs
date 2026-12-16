import { chromium, webkit } from 'playwright';
import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import assert from 'node:assert/strict';

const [, , boardFolder, nightFolder] = process.argv;
const pick = (f, id) =>
  f
    .locator('label[for="' + id + '"]:visible')
    .first()
    .click();
const cases = {
  'board.html': async (f) => {
    const rows = f.locator('.row:visible');
    assert.equal(await rows.count(), 14);
    await pick(f, 'view-G2');
    assert.equal(await rows.count(), 2);
    await rows.last().click();
    assert.match(await f.locator('aside:visible').innerText(), /09:17/);
    await pick(f, 'view-gap');
    assert.equal(await f.locator('aside:visible').count(), 0);
    assert.equal(await rows.count(), 0);
    await pick(f, 'view-extra');
    assert.equal(await rows.count(), 2);
    await f.locator('.reset').click();
    assert.equal(await rows.count(), 14);
    assert.match(await f.locator('aside:visible').innerText(), /Northbank/);
  },
  'comparison.html': async (f) => {
    for (const device of ['phone', 'desktop']) {
      await pick(f, device);
      for (const scene of ['start', 'filter', 'empty']) {
        await pick(f, scene);
        const showing = f.locator('.shot:visible');
        assert.equal(
          await showing.getAttribute('class'),
          'shot ' + scene + '-' + device + ' ' + device,
        );
        assert.equal(await f.locator('img:visible').count(), 2);
        for (const image of await f.locator('img:visible').all()) {
          assert.equal(
            await image.evaluate(async (img) => {
              await img.decode();
              return img.naturalWidth;
            }),
            device === 'desktop' ? 1100 : 390,
          );
        }
      }
    }
    await pick(f, 'base');
    assert.equal(await f.locator('.new:visible').count(), 0);
    await pick(f, 'head');
    assert.equal(await f.locator('.old:visible').count(), 0);
    await pick(f, 'wipe');
    await pick(f, 'pct20');
    const edge = f.locator('.edge:visible');
    assert.equal(
      await edge.evaluate((el) => getComputedStyle(el).getPropertyValue('--divider').trim()),
      '20%',
    );
  },
  'change-map.html': async (f) => {
    assert.equal(await f.locator('#grid label').count(), 42);
    await pick(f, 'area-2');
    await f.locator('#focus summary:visible').click();
    assert.match(await f.locator('#focus').innerText(), /selection.js/);
    await pick(f, 'cell-5-3');
    assert.match(await f.locator('#inspect').innerText(), /No departures in the first hour/);
    await pick(f, 'cell-5-4');
    assert.match(await f.locator('#inspect').innerText(), /00:12 and 00:42/);
    await f.locator('#inspect summary:visible').click();
    assert.match(await f.locator('#inspect').innerText(), /Proposed/);
  },
  'midnight.html': async (f) => {
    const count = () => f.locator('.variant:visible .top strong').allTextContents();
    assert.deepEqual(await count(), ['1', '4']);
    await f.locator('.stops [for=at5]').click();
    assert.deepEqual(await count(), ['6', '6']);
    await f.locator('.next:visible').click();
    assert.deepEqual(await count(), ['5', '6']);
    assert.match(await f.locator('.variant:visible').innerText(), /59 min/);
    await f.locator('.stops [for=at50]').click();
    await pick(f, 'night3');
    assert.deepEqual(await count(), ['1', '6']);
    await f.locator('#rail [for=at60]').click();
    assert.deepEqual(await count(), ['6', '6']);
    await f.locator('.back:visible').click();
    assert.equal(await f.locator('.digits:visible').textContent(), '23:59');
  },
};

for (const engine of [chromium, webkit]) {
  const browser = await engine.launch();
  try {
    for (const width of [390, 1050]) {
      const p = await browser.newPage({ viewport: { width, height: 840 } });
      p.setDefaultTimeout(5000);
      const failures = [];
      p.on('pageerror', (e) => failures.push(e.message));
      await p.route('**/*', (r) => {
        failures.push(r.request().url().slice(0, 100));
        return r.abort();
      });
      for (const [file, verify] of Object.entries(cases)) {
        const folder = file === 'midnight.html' ? nightFolder : boardFolder;
        const html = readFileSync(resolve(folder, file), 'utf8');
        // A script-enabled frame hid a broken first render in the original reports.
        assert.doesNotMatch(html, /<script\b|\son(?:click|input|load|change)=/i);
        await p.setContent(
          '<style>body{margin:0}iframe{width:100%;height:100vh;border:none}</style><iframe sandbox=""></iframe>',
        );
        await p.locator('iframe').evaluate((el, source) => (el.srcdoc = source), html);
        const f = p.frameLocator('iframe');
        await f.locator('h1').waitFor();
        await verify(f);
        assert.deepEqual(failures, []);
        assert.ok(await f.locator('html').evaluate((el) => el.scrollWidth <= el.clientWidth));
        console.log(engine.name(), width, file, 'passed without scripts');
      }
      await p.close();
    }
  } finally {
    await browser.close();
  }
}
