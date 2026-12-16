import { chromium, webkit } from 'playwright';
import { before, after, out, save } from './context.mjs';
import { resolve, extname } from 'node:path';
import assert from 'node:assert/strict';
import sharp from 'sharp';

export async function loadApp(browser, dir, width, height) {
  const p = await browser.newPage({
    viewport: { width, height },
    locale: 'en-GB',
    timezoneId: 'UTC',
  });
  const errors = [];
  p.on('pageerror', (e) => errors.push(e.message));
  // Serve only the chosen git snapshot, including its own CSV and ES modules.
  await p.route('**/*', async (route) => {
    const url = new URL(route.request().url());
    const path = resolve(dir, url.pathname === '/' ? 'index.html' : url.pathname.substring(1));
    if (url.host !== 'wake.test' || !path.startsWith(dir + '/')) return route.abort();
    const types = {
      '.js': 'text/javascript',
      '.html': 'text/html',
      '.css': 'text/css',
      '.csv': 'text/csv',
    };
    await route.fulfill({ path, contentType: types[extname(path)] });
  });
  await p.goto('https://wake.test/');
  await p.waitForFunction(() => document.querySelector('.summary').textContent.length > 0);
  assert.deepEqual(errors, []);
  p.setDefaultTimeout(5000);
  return p;
}

export async function choose(p, day, time) {
  await p.locator('#day').selectOption(String(day));
  await p.locator('#time').fill(time);
}
export async function fits(p) {
  assert.equal(
    await p.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth),
    true,
  );
}
export const sizes = { desktop: [1100, 850], phone: [390, 844] };
export const checks = [];
export async function matrix(test) {
  for (const engine of [chromium, webkit]) {
    const browser = await engine.launch();
    try {
      for (const [device, [width, height]] of Object.entries(sizes)) {
        const a = await loadApp(browser, before, width, height),
          b = await loadApp(browser, after, width, height);
        const passed = [];
        await test(
          a,
          b,
          async (label, fn) => {
            await fn();
            await fits(a);
            await fits(b);
            passed.push(label);
          },
          engine === chromium ? device : null,
        );
        const row = { name: engine.name(), version: browser.version(), width, height, passed };
        console.log(row);
        checks.push(row);
        await a.close();
        await b.close();
      }
    } finally {
      await browser.close();
    }
  }
  save('checks.json', JSON.stringify(checks, null, 2));
}

export const capture = async (p) =>
  sharp(await p.screenshot({ animations: 'disabled' }))
    .png({ palette: true, colours: 256, effort: 5 })
    .toBuffer();
