import {
  days,
  oldTrips,
  newTrips,
  original,
  proposed,
  save,
  pair,
  clock,
  routes,
  number,
} from './context.mjs';

// Independent oracle. For each sailing, walk backwards from its departure,
// adding it to the 60 distinct board minutes on which it ought to appear.
const total = days.length * 1440;
const expected = Array.from({ length: total }, () => []);
for (const trip of oldTrips) {
  for (let wait = 0; wait < 60; wait++) {
    const slot = (trip.day * 1440 + trip.minute - wait + total) % total;
    expected[slot].push({ ...trip, wait });
  }
}
const key = (t) => [t.day, t.route, t.minute, t.wait].join('/');
const canonical = (trips) => trips.map(key).join(' ');
export const sweep = expected.map((rows, i) => {
  rows.sort((a, b) => a.wait - b.wait || a.route.localeCompare(b.route));
  const reference = canonical(rows);
  const day = Math.floor(i / 1440),
    now = i % 1440;
  const a = original(oldTrips, day, now),
    b = proposed(newTrips, day, now);
  return {
    day,
    now,
    reference: rows,
    base: a,
    head: b,
    failA: canonical(a) !== reference,
    failB: canonical(b) !== reference,
  };
});
export const badA = sweep.filter((r) => r.failA),
  badB = sweep.filter((r) => r.failB);
export const regressed = sweep.filter((r) => !r.failA && r.failB);
const first = badA[0];
const sample = sweep[6 * 1440 + 1430];
export const results = `# Every minute of the week

**${number(badB.length)} incorrect board windows out of ${number(total)} on the PR** · \`${pair}\`

At Sunday 23:50 the timetable calls for **${sample.reference.length} boats**. The original board reports **${sample.base.length}** and the proposed board reports **${sample.head.length}**.

| Sailing | Destination | Wait | Original | Proposed |
|---|---|---:|---|---|
${sample.reference.map((t) => `| ${days[t.day]} ${clock(t.minute)} | ${routes.find((r) => r.code === t.route).name} | ${t.wait} min | ${sample.base.some((a) => key(a) === key(t)) ? 'Shown' : 'Missing'} | ${sample.head.some((a) => key(a) === key(t)) ? 'Shown' : 'Missing'} |`).join('\n')}

## Where the behavior changes

| Start day | Original failures | Proposed failures | Newly failing | First affected time |
|---|---:|---:|---:|---|
${days
  .map((d, i) => {
    const errors = badA.filter((row) => row.day === i);
    return `| ${d} | ${errors.length} | ${badB.filter((row) => row.day === i).length} | ${regressed.filter((row) => row.day === i).length} | ${errors.length ? clock(errors[0].now) : '—'} |`;
  })
  .join('\n')}
| **All days** | **${badA.length}** | **${badB.length}** | **${regressed.length}** | |

${badB.length ? '**Reproduced.** The earliest mismatch is ' + days[first.day] + ' ' + clock(first.now) + '. The missing 00:05 ferry is 59 minutes away. At 23:05 it is still exactly 60 minutes away and should be excluded.' : '**Verified.** Every expected departure appears in order with the right day, route, time and wait. At 23:05 the 00:05 ferry is still outside the window. At 23:06 it must appear.'}

## How to check the result

For each scheduled sailing, the reference puts it on the board for its departure minute and the 59 previous minutes, wrapping back through Sunday. Both app revisions are queried once for each possible start minute and compared to this independent expectation. A single wrong or missing row fails that entire window.

Run \`node --test test/midnight.test.js\` at the proposed revision to repeat the boundary checks. This weekly model has no dated holidays, time zones, daylight-saving changes or live delays. Counts measure board states, not affected passengers.`;
save('week.md', results + '\n');
console.log({
  windows: total,
  originalFailures: badA.length,
  proposedFailures: badB.length,
  regressions: regressed.length,
});
