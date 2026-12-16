import { buildSync } from 'esbuild';
import { after, head, read, save } from './context.mjs';

// Inline the same JS entry point and stylesheet the PR serves. The only extra
// controls set the app's native inputs, so the demo uses the real event path.
const js = buildSync({
  entryPoints: [after + '/src/app.js'],
  bundle: true,
  minify: true,
  write: false,
  format: 'iife',
  target: 'es2020',
}).outputFiles[0].text;
const panel = `<div id="scenes">
  <span>Try the board <code>· ${head.slice(0, 7)}</code></span>
  <button data-time="08:10" data-route="G2">Glass Island</button>
  <button data-time="02:00">Service gap</button>
  <button data-time="08:10">Reset</button>
</div>`;
const style = `
#scenes { display:flex; align-items:center; justify-content:center; flex-wrap:wrap; gap:8px; background:#e3ece9; padding:12px; font-size:13px }
#scenes span { font-weight:650; margin-right:10px }
#scenes code {font-size:12px; font-weight:400}
#scenes button { padding:7px 12px; background:white; border:1px solid #c2d3ce; border-radius:99px; font-weight:600 }
#scenes button:hover {background:#f0fff9; border-color:#308678}
@media(max-width:600px) { #scenes span {width:100%;text-align:center} }
`;
const scenes = `
document.querySelectorAll('#scenes button').forEach(button=>button.addEventListener('click',()=>{
  document.querySelector('#day').value='0';
  document.querySelector('#time').value=button.dataset.time;
  const filter=document.querySelector('#route');
  filter.value=button.dataset.route||'';
  filter.dispatchEvent(new Event('input',{bubbles:true}));
}));`;
const result = read(after + '/index.html')
  .replace(
    /<link [^>]*app.css[^>]*>/,
    () => '<style>' + read(after + '/app.css') + style + '</style>',
  )
  .replace('<body>', '<body>' + panel)
  .replace(
    /<script type="module"[^>]*><\/script>/,
    () => '<script>' + js + '\n' + scenes + '</script>',
  );
if (!result.includes(scenes) || result.includes('src="./')) throw Error('Incomplete bundle');
save('full-app.html', result);
