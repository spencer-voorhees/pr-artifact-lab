// Coordinates for the six routes in the illustrated harbor.
const paths = {
  N1: [264, 41, 'C139 167 143 65 264 41'],
  G2: [304, 120, 'C149 125 206 162 304 120'],
  P3: [58, 90, 'Q150 151 58 90'],
  W4: [182, 47, 'Q190 154 182 47'],
  B5: [368, 63, 'C95 101 243 62 368 63'],
  S6: [322, 198, 'C152 150 270 207 322 198'],
};

export function map(route) {
  const [x, y, path] = paths[route];
  return `<svg class="map" viewBox="0 0 420 254" aria-hidden="true">
    <defs>
      <pattern id="ripples" width="39" height="29" patternUnits="userSpaceOnUse">
        <path d="M3 7q4-3 8 0t8 0" fill="none" stroke="#91c8c8" stroke-width="1"/>
      </pattern>
      <pattern id="blocks" width="34" height="50" patternUnits="userSpaceOnUse" patternTransform="rotate(26)">
        <rect width="34" height="50" fill="#faf5dc"/>
        <path d="M0 0H34V50H0Z M0 31H34 M17 0V31" fill="none" stroke="#e4d8b9" stroke-width="2"/>
      </pattern>
    </defs>
    <rect width="420" height="254" fill="#bfe4e0"/>
    <rect width="420" height="254" fill="url(#ripples)"/>
    <g fill="url(#blocks)" stroke="#fffdf4" stroke-width="4" stroke-linejoin="round">
      <path d="M-6 -6H124L101 31 72 47 58 90 19 111 -5 104Z"/>
      <path d="M172 -5L159 15 182 47 212 38 251 45 288 30 299 4 334 11 354 49 368 63 425 74V-5Z"/>
      <path d="M-5 144L32 151 47 135 76 156 69 171 98 183 103 199 115 206 105 224 139 231 148 259H-5Z"/>
      <path d="M274 259L303 222 322 198 341 209 380 179 392 159 426 145V259Z"/>
      <path d="M288 114Q292 89 317 93L357 113 337 136 318 131Z"/>
    </g>
    <g fill="#b5cf9e"><path d="M12 58L27 27 56 41 39 71Z"/><path d="M364 224L399 202 410 239 376 242Z"/><path d="M222 6L260 3 247 30 222 26Z"/></g>
    <g fill="none" stroke-linecap="round"><path d="M90 181${path}" stroke="#fff" stroke-width="8"/>
      <path d="M90 181${path}" stroke="#113652" stroke-width="4" stroke-dasharray="6 7"/>
    </g>
    <circle cx="90" cy="181" r="8" fill="#113652" stroke="white" stroke-width="4"/>
    <circle cx="${x}" cy="${y}" r="13" fill="var(--route)" stroke="white" stroke-width="4"/>
    <g font-family="system-ui" font-size="12" font-weight="700" fill="#113652">
      <rect x="39" y="195" width="58" height="23" rx="5" fill="#113652"/>
      <text x="68" y="211" text-anchor="middle" fill="white">Pier 8</text>
      <text x="${x}" y="${y + 4}" fill="white" font-size="10" text-anchor="middle">${route}</text>
      <path d="M388 39L395 16 402 39 395 35Z" fill="#113652"/>
      <text x="395" y="52" font-size="10" text-anchor="middle">N</text>
    </g>
  </svg>`;
}
