import { chromium, webkit } from 'playwright';
import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import assert from 'node:assert/strict';
const [, , boardFolder, nightFolder] = process.argv;
const cases = {
  'board.html': async (f) => {
    assert.equal(await f.locator('.row').count(), 14);
    await f.locator('[data-route=G2][data-time]').click();
    assert.equal(await f.locator('.row').count(), 2);
    await f.locator('.row').last().click();
    assert.match(await f.locator('#detail').innerText(), /09:17/);
    await f.locator('[data-time="02:00"]').click();
    assert.equal(await f.locator('aside').isVisible(), false);
    await f.getByText('Reset', { exact: true }).click();
    assert.equal(await f.locator('.row').count(), 14);
  },
  'comparison.html': async (f) => {
    for (const mode of ['phone', 'desktop']) {
      await f.locator('[data-value=' + mode + ']').click();
      for (const scene of ['start', 'filter', 'empty']) {
        await f.locator('[data-value=' + scene + ']').click();
        for (const image of await f.locator('img').all()) {
          assert.equal(
            await image.evaluate(async (img) => {
              await img.decode();
              return img.naturalWidth;
            }),
            mode === 'desktop' ? 1100 : 390,
          );
        }
      }
    }
    await f.locator('[data-pos="100"]').click();
    assert.equal(await f.locator('#scrub').inputValue(), '100');
    await f.locator('#scrub').press('ArrowLeft');
    assert.equal(await f.locator('#scrub').inputValue(), '99');
    await f.locator('[data-pos="0"]').click();
    assert.equal(await f.locator('#handle').isHidden(), true);
  },
  'change-map.html': async (f) => {
    assert.equal(await f.locator('#grid button').count(), 42);
    await f.locator('#surfaces button').nth(2).click();
    await f.locator('#focus summary').click();
    assert.match(await f.locator('#focus').innerText(), /selection.js/);
    await f.locator('[data-id="5-3"]').click();
    assert.match(await f.locator('#inspect').innerText(), /No departures in the first hour/);
    await f.locator('[data-id="5-4"]').click();
    assert.match(await f.locator('#inspect').innerText(), /00:12 and 00:42/);
    await f.locator('#inspect summary').click();
    assert.match(await f.locator('#inspect').innerText(), /Proposed/);
  },
  'midnight.html': async (f) => {
    const count = async () => [
      await f.locator('#numA').textContent(),
      await f.locator('#numB').textContent(),
    ];
    assert.deepEqual(await count(), ['1', '4']);
    await f.locator('[data-at="5"]').click();
    assert.deepEqual(await count(), ['6', '6']);
    await f.locator('#next').click();
    assert.deepEqual(await count(), ['5', '6']);
    await f.locator('[data-at="50"]').click();
    await f.locator('#day').selectOption('3');
    assert.deepEqual(await count(), ['1', '6']);
    await f.locator('[data-at="60"]').click();
    assert.match(await f.locator('#window').innerText(), /Friday/);
    await f.locator('#play').click();
    await f.locator('#clock').filter({ hasText: '00:01' }).waitFor();
    await f.locator('#play').click();
    assert.match(await f.locator('#play').textContent(), /Play/);
  },
};
for (const engine of [chromium, webkit]) {
  const browser = await engine.launch();
  try {
    for (const width of [390, 1050]) {
      const p = await browser.newPage({ viewport: { width, height: 840 } });
      p.setDefaultTimeout(6000);
      const failures = [];
      p.on('pageerror', (e) => failures.push(e.message));
      await p.route('**/*', (r) => {
        failures.push(r.request().url().slice(0, 100));
        return r.abort();
      });
      for (const [file, verify] of Object.entries(cases)) {
        const html = readFileSync(
          resolve(file === 'midnight.html' ? nightFolder : boardFolder, file),
          'utf8',
        );
        await p.setContent(
          '<style>body{margin:0}iframe{width:100%;height:100vh;border:none}</style><iframe sandbox="allow-scripts"></iframe>',
        );
        await p.locator('iframe').evaluate((el, source) => (el.srcdoc = source), html);
        const f = p.frameLocator('iframe');
        await f.locator('h1').waitFor();
        await verify(f);
        assert.deepEqual(failures, []);
        assert.ok(await f.locator('html').evaluate((el) => el.scrollWidth <= el.clientWidth));
        console.log(engine.name(), width, file, 'passed');
      }
      await p.close();
    }
  } finally {
    await browser.close();
  }
}
