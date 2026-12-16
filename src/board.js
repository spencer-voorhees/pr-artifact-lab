// Compare waits on the passenger's clock so that 00:05 follows 23:55.
// Times are local minutes in a seven-day repeating timetable.
export function departures(trips, day, now) {
  const tomorrow = (day + 1) % 7;
  const visible = [];
  for (const trip of trips) {
    if (trip.day !== day && trip.day !== tomorrow) continue;
    const wait = trip.minute - now + (trip.day === tomorrow ? 1440 : 0);
    if (wait >= 0 && wait < 60) visible.push({ ...trip, wait });
  }
  return visible.sort((a, b) => a.wait - b.wait || a.route.localeCompare(b.route));
}
