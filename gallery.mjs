import { readFileSync, writeFileSync, mkdirSync } from 'node:fs';
import { resolve } from 'node:path';

const [, , board, night] = process.argv;
const sources = ['change-map', 'comparison', 'full-app', 'offline-replay'].map((name, i) =>
  readFileSync(resolve(i === 3 ? night : board, name + '.html'), 'base64'),
);
const movie = readFileSync(resolve(night, 'midnight.mp4'), 'base64');
mkdirSync('out', { recursive: true });
writeFileSync(
  'out/Wake.html',
  `<!doctype html>
<html lang="en">
<meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>Wake · Pull request artifact lab</title>
<style>
*{box-sizing:border-box}
body{margin:0;font:14px/1.4 system-ui,sans-serif;height:100vh;height:100dvh;display:flex;flex-direction:column;color:#142d43;background:#fff}
nav{display:flex;align-items:center;flex-wrap:wrap;gap:7px;padding:13px 20px;border-bottom:1px solid #d4dee3;background:#f3f6f8}
b{margin-right:12px;letter-spacing:-.02em;font-size:16px}
button,a{font:600 13px system-ui;background:transparent;border:1px solid transparent;border-radius:8px;cursor:pointer;padding:9px;color:#2d5365}
button:hover,a:hover{border-color:#b4c9d0}
button[aria-pressed=true]{background:#123448;color:white}
a{margin-left:auto;white-space:nowrap}
iframe,video{border:none;flex:1;min-height:0;width:100%;display:block}
video{background:#0d1b2b;object-fit:contain}
[hidden]{display:none}
@media(max-width:650px){nav{gap:4px;padding:8px}b{width:100%}button,a{font-size:12px;padding:6px}}
</style>
<nav><b>Wake &nbsp;·&nbsp; PR artifacts</b>
<button>1 · Change map</button><button>Comparison</button><button>Playground</button><button>2 · Midnight replay</button><button>Video</button>
<a target="_blank" rel="noopener noreferrer">View PR ↗</a></nav>
<iframe sandbox="allow-scripts" title="Review artifact"></iframe>
<video controls playsinline hidden aria-label="Captioned before and after comparison" src="data:video/mp4;base64,${movie}"></video>
<script>
const sources=${JSON.stringify(sources)};
const frame=document.querySelector('iframe'),video=document.querySelector('video');
const buttons=Array.from(document.querySelectorAll('button'));
function show(i) {
  video.pause();frame.hidden=i===4;video.hidden=i!==4;
  buttons.forEach((b,n)=>b.setAttribute('aria-pressed',n===i));
  frame.srcdoc=i===4?'':new TextDecoder().decode(Uint8Array.from(atob(sources[i]),c=>c.charCodeAt(0)));
  frame.title=buttons[i].textContent;
  const link=document.querySelector('a');
  const pr=i<3?1:2;
  link.href='https://github.com/spencer-voorhees/pr-artifact-lab/pull/'+pr;
  link.textContent='View PR #'+pr+' ↗';
}
buttons.forEach((b,i)=>b.onclick=()=>show(i));
show(0);
</script></html>`,
);
