import { save, read, out, pair, page } from './context.mjs';
save(
  'comparison.html',
  page('visual', { css: read('templates/common.css'), pair, shots: read(out + '/captures.json') }),
);
