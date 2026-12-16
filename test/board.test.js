import { test } from 'node:test';
import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { expandSchedule } from '../src/schedule.js';
import { days, routes, clock, minutes } from '../src/routes.js';
import { departures } from '../src/board.js';

const trips = expandSchedule();

test('all 1,686 weekday, route and time triples match the original timetable', () => {
  // SHA-256 of the sorted day/route/minute lines parsed from the baseline CSV.
  const canonical = trips
    .map((t) => [t.day, t.route, t.minute].join('/'))
    .sort()
    .join('\n');
  assert.equal(trips.length, 1686);
  assert.equal(
    createHash('sha256').update(canonical).digest('hex'),
    '2eff529bd3917877dd8779e7b068708886b419f6b8cd550ee6b6318202185330',
  );
});

test('each sailing has a known route, weekday and minute', () => {
  assert.ok(trips.length > 0);
  for (const trip of trips) {
    assert.ok(routes.some((route) => route.code === trip.route));
    assert.ok(days[trip.day]);
    assert.equal(minutes(clock(trip.minute)), trip.minute);
  }
});

test('sailings are unique by weekday, route and departure minute', () => {
  const keys = trips.map((t) => [t.day, t.route, t.minute].join('/'));
  assert.equal(new Set(keys).size, trips.length);
});

test('includes now, excludes the end of the hour and orders by wait', () => {
  const sample = [540, 480, 539, 479, 500].map((minute) => ({ day: 2, route: 'N1', minute }));
  assert.deepEqual(
    departures(sample, 2, 480).map((t) => t.wait),
    [0, 20, 59],
  );
  assert.deepEqual(departures(sample, 3, 480), []);
});
