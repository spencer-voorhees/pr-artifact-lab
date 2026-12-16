import { execFileSync } from 'node:child_process';
import { mkdirSync, existsSync, readFileSync, writeFileSync } from 'node:fs';
import { resolve } from 'node:path';

export const git = (...args) => execFileSync('git', args, { encoding: 'utf8' }).trim();
const [, , a = 'origin/main', b = 'origin/demo/departure-board'] = process.argv;
export const base = git('rev-parse', '--verify', a + '^{commit}');
export const head = git('rev-parse', '--verify', b + '^{commit}');
export const pair = base.slice(0, 7) + ' → ' + head.slice(0, 7);
export const out = resolve('out', head.slice(0, 7));
export const read = (path) => readFileSync(path, 'utf8');
export const save = (name, value) => writeFileSync(out + '/' + name, value);
export const page = (name, fields) =>
  read('templates/' + name + '.html').replace(/@@(\w+)@@/g, (_, key) => {
    if (!(key in fields)) throw Error('Missing ' + key);
    return fields[key];
  });
export const stats = git('diff', '--numstat', base, head)
  .split('\n')
  .map((line) => {
    const [added, removed, path] = line.split('\t');
    return { path, added: Number(added), removed: Number(removed) };
  });
export const statSum = (key) => stats.reduce((sum, row) => sum + row[key], 0);
export const number = (n) => n.toLocaleString('en-US');
function snapshot(sha) {
  const folder = resolve('out/snapshots', sha);
  mkdirSync(folder, { recursive: true });
  execFileSync('tar', ['-xf', '-', '-C', folder], { input: execFileSync('git', ['archive', sha]) });
  return folder;
}
mkdirSync(out, { recursive: true });
export const before = snapshot(base),
  after = snapshot(head);
console.log(pair, out);
export const { days, routes, clock, minutes } = await import(before + '/src/routes.js');
export async function timetable(folder) {
  const mod = await import(folder + '/src/schedule.js');
  return existsSync(folder + '/data/departures.csv')
    ? mod.parseTable(read(folder + '/data/departures.csv'))
    : mod.expandSchedule();
}
export const [oldTrips, newTrips] = await Promise.all([timetable(before), timetable(after)]);
export const { departures: original } = await import(before + '/src/board.js');
export const { departures: proposed } = await import(after + '/src/board.js');
