import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { departures } from '../src/board.js';
import { parseTable } from '../src/schedule.js';

const trips = parseTable(readFileSync(new URL('../data/departures.csv', import.meta.url), 'utf8'));

test('Sunday 23:50 includes Monday boats in chronological order through 00:49', () => {
  const actual = departures(trips, 6, 1430);
  assert.deepEqual(
    actual.map((t) => [t.day, t.route, t.wait]),
    [
      [6, 'N1', 5],
      [0, 'G2', 15],
      [0, 'N1', 30],
      [0, 'P3', 45],
    ],
  );
});

test('the 00:05 boat enters at 23:06, one minute after the exclusive edge', () => {
  const boat = [{ day: 1, route: 'G2', minute: 5 }];
  assert.deepEqual(departures(boat, 0, 1385), []);
  assert.equal(departures(boat, 0, 1386)[0]?.wait, 59);
});

test('Thursday night uses Friday exceptions, not the Thursday morning schedule', () => {
  const late = departures(trips, 3, 1430).filter((t) => t.route === 'S6');
  assert.deepEqual(
    late.map((t) => t.wait),
    [22, 52],
  );
});

test('midnight is included once and the previous day is gone', () => {
  const sample = [
    { day: 0, route: 'N1', minute: 1439 },
    { day: 1, route: 'G2', minute: 0 },
    { day: 1, route: 'W4', minute: 60 },
  ];
  assert.deepEqual(
    departures(sample, 0, 1439).map((t) => t.wait),
    [0, 1],
  );
  assert.deepEqual(
    departures(sample, 1, 0).map((t) => t.wait),
    [0],
  );
});

test('every weekly board matches an index built backward from each sailing', () => {
  const week = 7 * 1440;
  const expected = Array.from({ length: week }, () => []);
  for (const trip of trips) {
    for (let wait = 0; wait < 60; wait++) {
      const i = (trip.day * 1440 + trip.minute - wait + week) % week;
      expected[i].push({ ...trip, wait });
    }
  }
  for (let i = 0; i < week; i++) {
    expected[i].sort((a, b) => a.wait - b.wait || a.route.localeCompare(b.route));
    assert.deepEqual(
      departures(trips, Math.floor(i / 1440), i % 1440),
      expected[i],
      'week minute ' + i,
    );
  }
});
