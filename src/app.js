import { routes, days, clock, minutes } from './routes.js';
import { loadTrips } from './schedule.js';
import { departures } from './board.js';

const day = document.querySelector('#day');
day.replaceChildren(...days.map((name, index) => new Option(name, index)));
const time = document.querySelector('#time');
const status = document.querySelector('.summary');

function showBoard(trips) {
  if (!time.value) return;
  const visible = departures(trips, Number(day.value), minutes(time.value));
  status.textContent = visible.length === 1 ? '1 departure' : visible.length + ' departures';
  document.querySelector('tbody').innerHTML = visible
    .map((trip) => {
      const line = routes.find((item) => item.code === trip.route);
      return `<tr>
      <td>${clock(trip.minute)}</td>
      <td>${line.name}</td>
      <td>${line.gate}</td>
      <td>${trip.wait} min</td>
    </tr>`;
    })
    .join('');
}

loadTrips()
  .then((trips) => {
    showBoard(trips);
    document.querySelector('form').addEventListener('input', () => showBoard(trips));
  })
  .catch(() => {
    status.textContent = 'Could not load departures.';
  });
