import { execFileSync } from 'node:child_process';
import { after, save, pair, out, read } from './context.mjs';

export function evidence() {
  const output = execFileSync(process.execPath, ['--test', '--test-reporter=tap'], {
    cwd: after,
    encoding: 'utf8',
  });
  const tests = Number(output.match(/^# pass (\d+)$/m)[1]);
  const checks = JSON.parse(read(out + '/checks.json'));
  const count = checks.reduce((n, row) => n + row.passed.length, 0);
  const table = [
    '| Engine | Viewport | Completed scenarios |',
    '|---|---|---:|',
    ...checks.map(
      (r) =>
        '| ' +
        r.name +
        ' ' +
        r.version +
        ' | ' +
        r.width +
        ' × ' +
        r.height +
        ' | ' +
        r.passed.length +
        ' / ' +
        checks[0].passed.length +
        ' |',
    ),
  ].join('\n');
  return { tests, count, table, scenarios: checks[0].passed.join(' · ') };
}
export function boardBrief() {
  const { tests, count, table, scenarios } = evidence();
  save(
    'review.md',
    `# Can a passenger pick the right 08:15 boat?

**${tests} Node tests passed** · **${count} browser scenarios passed** · \`${pair}\`

Two ferries leave at 08:15 on Monday. Glass Island uses gate B. South Quay uses gate F. A filter based only on time would mix them up.

## Try it in Board playground

1. Start at **Monday 08:10**. Check for 14 sailings, including both 08:15 departures.
2. Choose **Glass Island**. Only 08:15 and 08:45 should remain.
3. Pick **08:45**. The selection should move, the gate should stay B and the arrival should advance to **09:17**.
4. Choose **Service gap**. The list, previous sailing and map should clear together. **Reset** brings the original 14 boats back.

![The filtered board shows two sailings with 08:45 selected. The arrival reads 09:17.](./glass-island.png)

## What ran

${table}

${scenarios}

Each scenario also checks horizontal fit. Playwright ran against both Git snapshots at desktop and phone viewport sizes. These are local browser runs. The Checks tab shows the separate Node test job.

## What to review by eye

On a phone, the selected sailing sits above the list and shows the gate. Is it easy to spot when two boats share a departure time? In Visual comparison, check the phone layout and the empty state.

The Change map verifies the 1,686 route, weekday and time combinations. The original late-night display bug remains in this branch. The independent fix is demonstrated in PR #2.
`,
  );
}
