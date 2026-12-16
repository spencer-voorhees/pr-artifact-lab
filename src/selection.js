import { departures } from './board.js';

export function byDestination(trips, day, now, route = '') {
  return departures(trips, day, now).filter((trip) => !route || trip.route === route);
}
