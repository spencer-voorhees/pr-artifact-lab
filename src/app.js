import { days, routes, minutes, clock } from './routes.js';
import { expandSchedule } from './schedule.js';
import { byDestination } from './selection.js';
import { map } from './map.js';

const trips = expandSchedule();
const day = document.querySelector('#day');
const time = document.querySelector('#time');
const route = document.querySelector('#route');
const list = document.querySelector('#trips');
const detail = document.querySelector('#detail');
const summary = document.querySelector('.summary');

day.replaceChildren(...days.map((name, index) => new Option(name, index)));
route.replaceChildren(
  new Option('All destinations', ''),
  ...routes.map((r) => new Option(r.name, r.code)),
);

function showTrip(trip) {
  const line = routes.find((item) => item.code === trip.route);
  const arrival = trip.minute + line.duration;
  detail.dataset.route = line.code;
  detail.innerHTML = `
    <div class="ticket">
      <div class="waypoint"><span class="mark">${line.code}</span> Selected sailing</div>
      <h2>${line.name}</h2>
      <div class="times"><b>${clock(trip.minute)}</b>
        <div class="crossing">${line.duration} min</div>
        <b>${clock(arrival)}${arrival >= 1440 ? '<small> +1d</small>' : ''}</b>
      </div>
      <div class="ticket-meta"><span>Pier 8 · Gate ${line.gate}</span><span>Arrival</span></div>
    </div>${map(line.code)}`;
}

function showBoard() {
  const now = minutes(time.value);
  const visible = time.value ? byDestination(trips, Number(day.value), now, route.value) : [];
  summary.innerHTML = time.value
    ? `<strong>${visible.length} ${visible.length === 1 ? 'sailing' : 'sailings'}</strong> <span>${clock(now)} – ${clock(now + 60)}</span>`
    : 'Choose a departure time';
  detail.hidden = !visible.length;
  if (!visible.length) {
    detail.replaceChildren();
    list.innerHTML =
      '<div class="empty">No sailings in this window.<br>Try another time or destination.</div>';
    return;
  }
  const buttons = visible.map((trip, index) => {
    const line = routes.find((item) => item.code === trip.route);
    const button = document.createElement('button');
    button.className = 'row';
    button.dataset.route = trip.route;
    button.setAttribute('aria-pressed', index === 0);
    button.innerHTML = `<b>${clock(trip.minute)}</b><span class="mark">${line.code}</span>
      <span class="destination">${line.name}</span>
      <span class="gate">Gate ${line.gate}</span>
      <span class="wait${trip.wait <= 5 ? ' soon' : ''}">${trip.wait ? trip.wait + ' min' : 'Now'}</span>
      <span aria-hidden="true" class="arrow">›</span>`;
    button.addEventListener('click', () => {
      buttons.forEach((item) => item.setAttribute('aria-pressed', item === button));
      showTrip(trip);
    });
    return button;
  });
  list.replaceChildren(...buttons);
  list.scrollTop = 0;
  showTrip(visible[0]);
}

for (const control of [day, time, route]) control.addEventListener('input', showBoard);
showBoard();
