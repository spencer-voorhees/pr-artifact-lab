// Show departures in the next hour. Include a boat scheduled for this exact minute.
export function departures(trips, day, now) {
  return trips
    .filter((trip) => trip.day === day && trip.minute >= now && trip.minute < now + 60)
    .map((trip) => ({ ...trip, wait: trip.minute - now }))
    .sort((a, b) => a.wait - b.wait || a.route.localeCompare(b.route));
}
