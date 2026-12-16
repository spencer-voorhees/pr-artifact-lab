// Render choices at build time. The GitHub preview can display the HTML
// without executing the script blocks that a normal web page would run.
export const choice = (group, id, text, checked = false) =>
  `<input class="switch" type="radio" name="${group}" id="${id}" aria-label="${text}"${checked ? ' checked' : ''}>`;
export const label = (id, text, extra = '') => `<label for="${id}" ${extra}>${text}</label>`;
export const active = (id, style) =>
  `#${id}:checked ~ * label[for="${id}"]{${style}}
   #${id}:focus-visible ~ * label[for="${id}"]{outline:3px solid #3f9cff;outline-offset:2px}`;
export const controlsCSS = `
.switch{position:absolute;opacity:0;height:1px;width:1px;margin:0;clip-path:inset(50%);pointer-events:none}
label[for]{cursor:pointer;user-select:none;touch-action:manipulation}
.group label{font-weight:620;font-size:13px;border-radius:8px;color:var(--muted);padding:7px 11px}
.group label:hover{background:#e3efed;color:var(--accent)}
@media(max-width:560px){.group label{font-size:12px;padding:7px 8px}}`;
