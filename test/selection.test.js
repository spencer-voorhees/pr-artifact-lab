import { test } from 'node:test';
import assert from 'node:assert/strict';
import { byDestination } from '../src/selection.js';
import { expandSchedule } from '../src/schedule.js';

const trips = expandSchedule();
test('filtering keeps both Glass Island departures and drops the simultaneous South Quay boat', () => {
  const all = byDestination(trips, 0, 490);
  assert.equal(all.length, 14);
  const visible = byDestination(trips, 0, 490, 'G2');
  assert.deepEqual(
    visible.map((t) => t.wait),
    [5, 35],
  );
  assert.ok(visible.every((t) => t.route === 'G2'));
  assert.deepEqual(byDestination(trips, 0, 490), all);
});

test('Friday and Saturday have two extra early South Quay boats', () => {
  const counts = [0, 1, 2, 3, 4, 5, 6].map((day) => byDestination(trips, day, 0, 'S6').length);
  assert.deepEqual(counts, [0, 0, 0, 0, 2, 2, 0]);
});

test('the overnight service gap leaves no stale selection', () => {
  assert.deepEqual(byDestination(trips, 3, 120, 'N1'), []);
});
