export const days = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'];

export const routes = [
  { code: 'N1', name: 'Northbank', gate: 'A', duration: 18 },
  { code: 'G2', name: 'Glass Island', gate: 'B', duration: 32 },
  { code: 'P3', name: 'Old Port', gate: 'C', duration: 12 },
  { code: 'W4', name: 'Westhaven', gate: 'D', duration: 26 },
  { code: 'B5', name: 'Beacon Point', gate: 'E', duration: 41 },
  { code: 'S6', name: 'South Quay', gate: 'F', duration: 24 },
];

export function clock(minutes) {
  const m = minutes % 1440;
  return [Math.floor(m / 60), m % 60].map((n) => String(n).padStart(2, '0')).join(':');
}

export function minutes(value) {
  const [hours, rest] = value.split(':').map(Number);
  return 60 * hours + rest;
}
