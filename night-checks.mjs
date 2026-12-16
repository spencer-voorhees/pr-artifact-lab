import { matrix, choose } from './browser.mjs';
import assert from 'node:assert/strict';

await matrix(async (a, b, check) => {
  const both = async (day, time) => {
    for (const p of [a, b]) await choose(p, day, time);
  };
  const rows = async (p) => p.locator('tbody tr').count();
  const times = async (p) =>
    p
      .locator('tbody tr td:first-child')
      .evaluateAll((cells) => cells.map((c) => c.firstChild.textContent));
  await check('Daytime control', async () => {
    assert.equal(await rows(a), 14);
    assert.equal(await a.locator('tbody').innerText(), await b.locator('tbody').innerText());
  });
  await check('Exclusive end', async () => {
    await both(6, '23:05');
    assert.deepEqual(await times(a), await times(b));
    assert.ok(!(await times(b)).includes('00:05'));
  });
  await check('First mismatch', async () => {
    await both(6, '23:06');
    assert.equal(await rows(b), (await rows(a)) + 1);
    assert.equal((await times(b)).at(-1), '00:05');
  });
  await check('Sunday rollover', async () => {
    await both(6, '23:50');
    assert.deepEqual(await times(a), ['23:55']);
    assert.deepEqual(await times(b), ['23:55', '00:05', '00:20', '00:35']);
    assert.deepEqual(await b.locator('tbody small').allTextContents(), Array(3).fill('Monday'));
    assert.deepEqual(await b.locator('tbody tr td:last-child').allTextContents(), [
      '5 min',
      '15 min',
      '30 min',
      '45 min',
    ]);
  });
  await check('Friday exceptions', async () => {
    await both(3, '23:50');
    assert.equal(await rows(a), 1);
    assert.equal(await rows(b), 6);
    assert.deepEqual(await b.locator('tbody small').allTextContents(), Array(5).fill('Friday'));
  });
  await check('New day control', async () => {
    await both(0, '00:00');
    assert.equal(await a.locator('tbody').innerText(), await b.locator('tbody').innerText());
    assert.equal(await b.locator('tbody small').count(), 0);
  });
});
