import { minutes } from './routes.js';

export function parseTable(csv) {
  return csv
    .trim()
    .split(/\r?\n/)
    .slice(1)
    .map((row) => {
      const [day, route, time] = row.split(',');
      return { day: Number(day), route, minute: minutes(time) };
    });
}

export async function loadTrips() {
  const response = await fetch('./data/departures.csv');
  if (!response.ok) throw new Error('Unable to load timetable');
  return parseTable(await response.text());
}
