import assert from 'node:assert/strict';
import { matrix, capture, choose } from './browser.mjs';
import { save } from './context.mjs';

const shots = {};
await matrix(async (a, b, check, device) => {
  const record = async (state) => {
    if (!device) return;
    const images = await Promise.all([capture(a), capture(b)]);
    shots[device + state] = images.map((buf) => 'data:image/png;base64,' + buf.toString('base64'));
    if (device === 'desktop' && state === 'filter') save('glass-island.png', images[1]);
  };
  const rows = b.locator('.row');
  await check('Default board', async () => {
    assert.equal(await a.locator('tbody tr').count(), 14);
    assert.equal(await rows.count(), 14);
    assert.deepEqual(
      await a.locator('tbody tr td:nth-child(2)').allTextContents(),
      await b.locator('.destination').allTextContents(),
    );
    assert.deepEqual(
      await a.locator('tbody tr td:first-child').allTextContents(),
      await b.locator('.row b').allTextContents(),
    );
    assert.equal(await b.locator('h2').textContent(), 'Northbank');
  });
  await record('start');
  await check('Destination filter', async () => {
    await b.locator('#route').selectOption('G2');
    assert.equal(await rows.count(), 2);
    assert.deepEqual(await b.locator('.row b').allTextContents(), ['08:15', '08:45']);
  });
  await check('Trip details', async () => {
    await rows.last().click();
    assert.equal(await b.locator('h2').textContent(), 'Glass Island');
    assert.equal(await b.locator('#detail').getAttribute('data-route'), 'G2');
    assert.match(await b.locator('#detail').textContent(), /09:17/);
    assert.match(await b.locator('#detail').textContent(), /Gate B/);
    assert.equal(await b.locator('button[aria-pressed=true]').count(), 1);
  });
  await record('filter');
  await check('Empty window', async () => {
    await b.locator('#route').selectOption('');
    for (const p of [a, b]) await choose(p, 0, '02:00');
    assert.equal(await a.locator('tbody tr').count(), 0);
    assert.equal(await rows.count(), 0);
    assert.equal(await b.locator('#detail').isVisible(), false);
    assert.match(await b.locator('.empty').textContent(), /No sailings/);
  });
  await record('empty');
  await check('Friday exceptions', async () => {
    await choose(b, 4, '00:00');
    await b.locator('#route').selectOption('S6');
    assert.deepEqual(await b.locator('.row b').allTextContents(), ['00:12', '00:42']);
  });
  await check('Return to Monday', async () => {
    await choose(b, 0, '08:10');
    await b.locator('#route').selectOption('');
    assert.equal(await rows.count(), 14);
    assert.equal(await b.locator('h2').textContent(), 'Northbank');
  });
});
save('captures.json', JSON.stringify(shots));
