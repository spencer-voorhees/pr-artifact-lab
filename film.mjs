import { chromium } from 'playwright';
import { execFileSync } from 'node:child_process';
import { loadApp, choose } from './browser.mjs';
import { before, after, base, head, out, save } from './context.mjs';

// Captioned sequence of synchronized screenshots. The app pages stay mounted
// across the whole sequence. Only the normal day and clock controls change.
const steps = [
  [
    6,
    '23:50',
    'One ferry or four?',
    'Set both boards to Sunday at 23:50. Three Monday sailings are missing on the left.',
  ],
  [
    6,
    '23:05',
    'Find the boundary',
    'Rewind to 23:05. The 00:05 Glass Island boat is a full hour away, so neither board includes it.',
  ],
  [
    6,
    '23:06',
    'Advance by one minute',
    'At 23:06 the wait drops to 59 minutes. Only the fixed board adds Glass Island.',
  ],
  [
    6,
    '23:50',
    'Check the weekly rollover',
    'At 23:50 the fix shows Northbank, Glass Island, Northbank and Old Port in departure order.',
  ],
  [
    6,
    '23:51',
    'Check the far edge',
    'At 23:51 the 00:50 Westhaven boat enters the window. It was correctly excluded a minute ago.',
  ],
  [
    0,
    '00:00',
    'Both boards agree again',
    'At Monday 00:00 every departure falls on the same day. The two schedules match.',
  ],
];
const browser = await chromium.launch();
try {
  const a = await loadApp(browser, before, 560, 850),
    b = await loadApp(browser, after, 560, 850);
  const film = await browser.newPage({ viewport: { width: 1240, height: 840 } });
  for (const [i, [day, time, title, note]] of steps.entries()) {
    const images = await Promise.all(
      [a, b].map(async (p) => {
        await choose(p, day, time);
        await p.locator('#time').blur();
        const top = Math.floor((await p.locator('form').boundingBox()).y) - 18;
        const table = await p.locator('table').boundingBox();
        if (table.y + table.height - top > 534) throw Error('Review table crop');
        return (await p.screenshot({ clip: { x: 0, y: top, width: 560, height: 534 } })).toString(
          'base64',
        );
      }),
    );
    await film.setContent(`<!doctype html><style>
    *{box-sizing:border-box}
    body{margin:0;background:#0d1b2b;color:white;font:20px/1.4 system-ui;padding:32px 46px}
    header,section,.pair{display:flex;justify-content:space-between;align-items:center}
    header{color:#85ebce;font-size:16px;font-weight:650;letter-spacing:2px}
    h1{font-size:43px;letter-spacing:-1.3px;margin:9px 0 0}
    p{color:#dae3ed;font-size:21px;margin:4px 0 22px}
    .pair{height:57px;padding:0 18px;background:#26394c;border-radius:14px 14px 0 0}
    article+article .pair{background:#124339}
    small{font:15px monospace;color:#b7c7d5}
    img{display:block;border-radius:0 0 14px 14px}
    .time{color:white;font-variant-numeric:tabular-nums}
    </style>
    <header><span>WAKE &nbsp; / &nbsp; MIDNIGHT REPLAY &nbsp; · &nbsp; 0${i + 1} OF 06</span>
    <span class="time">${day === 6 ? 'SUNDAY' : 'MONDAY'} &nbsp; ${time}</span></header>
    <h1>${title}</h1><p>${note}</p>
    <section>${images
      .map(
        (img, j) => `<article>
      <div class="pair"><b>${j ? 'After' : 'Before'}</b><small>${(j ? head : base).slice(0, 7)}</small></div>
      <img src="data:image/png;base64,${img}" alt="Pier 8">
      </article>`,
      )
      .join('')}</section>`);
    const capture = await film.screenshot({ path: out + '/step-' + i + '.png' });
    if (i === 0) save('rollover.png', capture);
  }
} finally {
  await browser.close();
}
save(
  'frames.txt',
  steps.map((_, i) => `file 'step-${i}.png'\nduration 3.5\n`).join('') +
    `file 'step-${steps.length - 1}.png'\n`,
);
execFileSync(
  'ffmpeg',
  [
    '-v',
    'error',
    '-y',
    '-f',
    'concat',
    '-safe',
    '1',
    '-i',
    'frames.txt',
    '-filter_complex',
    'color=c=0x7de8cb:s=1240x6:r=24[bar];[0:v]fps=24[v];[v][bar]overlay=x=-W+W*t/21:y=H-h:shortest=1',
    '-t',
    '21',
    '-an',
    '-c:v',
    'libx264',
    '-pix_fmt',
    'yuv420p',
    '-crf',
    '16',
    '-movflags',
    '+faststart',
    'midnight.mp4',
  ],
  { cwd: out },
);
