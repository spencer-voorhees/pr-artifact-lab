import { days, minutes } from './routes.js';
import { services } from './services.js';

// Exceptions refer to calendar days. Every service repeats each week.
export function expandSchedule() {
  const trips = [];
  days.forEach((_, day) => {
    for (const [route, service] of Object.entries(services)) {
      const [first, close, frequency] = day < 5 ? service.weekday : service.weekend;
      for (let minute = minutes(first); minute < minutes(close); minute += frequency) {
        trips.push({ day, route, minute });
      }
      const extra = day === 4 || day === 5 ? (service.fridayAndSaturday ?? []) : [];
      for (const time of [...service.late, ...extra]) {
        trips.push({ day, route, minute: minutes(time) });
      }
    }
  });
  return trips;
}
