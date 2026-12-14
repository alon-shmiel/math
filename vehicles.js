/* vehicles.js – realistic-looking vehicles drawn in SVG (no image files needed).
   Used by car-wash.html and bus-numbers.html */
/* ============================================================
   Realistic-looking vehicles (pure SVG, no image files needed)
   ============================================================ */
const PAINTS = {
  red:    ['#ff6b6b', '#d61f1f', '#7d0b0b'],
  blue:   ['#6cb6ff', '#1f6fd6', '#0b3a7d'],
  silver: ['#ffffff', '#b9c2cc', '#5f6b78'],
  green:  ['#7be495', '#1fa84a', '#0b5a26'],
  yellow: ['#ffe680', '#ffbf00', '#b36b00'],
};

function wheel(cx, cy, r, id) {
  const holes = [0, 1, 2, 3, 4].map(k => {
    const a = (k * 72 - 90) * Math.PI / 180;
    return `<ellipse cx="${cx + Math.cos(a) * r * .38}" cy="${cy + Math.sin(a) * r * .38}" rx="${r * .14}" ry="${r * .2}" transform="rotate(${k * 72} ${cx + Math.cos(a) * r * .38} ${cy + Math.sin(a) * r * .38})" fill="#2a2a2a"/>`;
  }).join('');
  return `
    <circle cx="${cx}" cy="${cy}" r="${r}" fill="#151515"/>
    <circle cx="${cx}" cy="${cy}" r="${r * .92}" fill="none" stroke="#2c2c2c" stroke-width="${r * .08}"/>
    <circle cx="${cx}" cy="${cy}" r="${r * .64}" fill="url(#${id}rim)"/>
    ${holes}
    <circle cx="${cx}" cy="${cy}" r="${r * .15}" fill="url(#${id}rim)" stroke="#888" stroke-width="2"/>
    <path d="M${cx - r * .55} ${cy - r * .3} A ${r * .64} ${r * .64} 0 0 1 ${cx + r * .1} ${cy - r * .63}" stroke="#fff" stroke-width="3" fill="none" opacity=".6"/>`;
}

function commonDefs(id, paint) {
  const p = PAINTS[paint] || PAINTS.red;
  return `
    <linearGradient id="${id}body" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0" stop-color="${p[0]}"/><stop offset=".45" stop-color="${p[1]}"/><stop offset="1" stop-color="${p[2]}"/>
    </linearGradient>
    <linearGradient id="${id}glass" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0" stop-color="#7fa6c4"/><stop offset=".5" stop-color="#2d4a63"/><stop offset="1" stop-color="#14222f"/>
    </linearGradient>
    <radialGradient id="${id}rim" cx=".35" cy=".35" r=".75">
      <stop offset="0" stop-color="#ffffff"/><stop offset=".5" stop-color="#c9ced4"/><stop offset="1" stop-color="#6d747c"/>
    </radialGradient>
    <linearGradient id="${id}chrome" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0" stop-color="#fff"/><stop offset=".5" stop-color="#a7b0ba"/><stop offset="1" stop-color="#e8ecef"/>
    </linearGradient>
    <filter id="${id}blur" x="-20%" y="-200%" width="140%" height="500%"><feGaussianBlur stdDeviation="7"/></filter>`;
}

function carSVG({ id = 'c', paint = 'red', mask = false } = {}) {
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 600 360">
  <defs>${commonDefs(id, paint)}</defs>
  ${mask ? '' : `<ellipse cx="305" cy="326" rx="270" ry="14" fill="rgba(0,0,0,.45)" filter="url(#${id}blur)"/>`}
  <!-- body -->
  <path d="M40 250 C40 214 56 200 92 194 L172 184 C202 140 238 110 292 104 L382 104 C424 106 452 130 484 174 L544 188 C572 195 582 214 582 240 L582 262 C582 272 574 280 562 280 L522 280 A57 57 0 0 0 408 280 L198 280 A57 57 0 0 0 84 280 L60 280 C48 280 40 272 40 260 Z"
        fill="url(#${id}body)" stroke="rgba(0,0,0,.35)" stroke-width="2"/>
  <!-- glass -->
  <path d="M196 183 C220 147 248 124 292 119 L313 119 L313 183 Z" fill="url(#${id}glass)"/>
  <path d="M327 119 L374 119 C404 121 430 142 452 181 L327 183 Z" fill="url(#${id}glass)"/>
  <path d="M215 175 L262 128 L282 126 L230 178 Z" fill="#fff" opacity=".28"/>
  <path d="M345 178 L392 124 L410 128 L362 180 Z" fill="#fff" opacity=".22"/>
  <!-- shoulder highlight + gloss -->
  <path d="M60 212 C150 200 360 196 570 214" stroke="#fff" stroke-width="4" fill="none" opacity=".35"/>
  <path d="M100 196 C200 186 420 182 540 196 L540 204 C420 192 200 196 100 206 Z" fill="#fff" opacity=".18"/>
  <!-- doors -->
  <path d="M320 186 L318 272" stroke="rgba(0,0,0,.4)" stroke-width="2.5" fill="none"/>
  <path d="M188 190 C184 230 190 255 200 272" stroke="rgba(0,0,0,.35)" stroke-width="2.5" fill="none"/>
  <path d="M458 184 C466 220 462 250 452 272" stroke="rgba(0,0,0,.35)" stroke-width="2.5" fill="none"/>
  <rect x="280" y="206" width="28" height="7" rx="3.5" fill="url(#${id}chrome)"/>
  <rect x="414" y="206" width="28" height="7" rx="3.5" fill="url(#${id}chrome)"/>
  <!-- mirror -->
  <path d="M452 176 C460 166 476 166 480 176 L476 186 L456 186 Z" fill="url(#${id}body)" stroke="rgba(0,0,0,.35)" stroke-width="1.5"/>
  <!-- lights -->
  <path d="M548 204 C566 206 578 214 580 226 L556 224 C548 220 544 212 548 204 Z" fill="#fff8d6" stroke="#c9b26b" stroke-width="1.5"/>
  <path d="M42 222 C44 210 54 204 70 202 L70 222 Z" fill="#e01010" stroke="#7a0000" stroke-width="1.5"/>
  <!-- bumpers / sills -->
  <path d="M198 270 L408 270 L408 280 L198 280 Z" fill="rgba(0,0,0,.35)"/>
  <path d="M522 262 L582 262 L582 268 C582 274 576 280 566 280 L522 280 Z" fill="rgba(0,0,0,.4)"/>
  <path d="M40 262 L84 262 L84 280 L60 280 C48 280 40 272 40 266 Z" fill="rgba(0,0,0,.4)"/>
  <!-- wheels -->
  <circle cx="141" cy="282" r="54" fill="#0c0c0c"/>
  <circle cx="465" cy="282" r="54" fill="#0c0c0c"/>
  ${wheel(141, 282, 48, id)}
  ${wheel(465, 282, 48, id)}
</svg>`;
}

function busSVG({ id = 'b', paint = 'yellow', number = 12, mask = false, bigDisplay = false } = {}) {
  const win = [0, 1, 2, 3, 4].map(k => {
    const x = 50 + k * 72;
    return `<rect x="${x}" y="96" width="62" height="74" rx="8" fill="url(#${id}glass)"/>
            <path d="M${x + 6} ${164} L${x + 36} ${100} L${x + 50} ${100} L${x + 18} ${166} Z" fill="#fff" opacity=".22"/>`;
  }).join('');
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 600 360">
  <defs>${commonDefs(id, paint)}</defs>
  ${mask ? '' : `<ellipse cx="300" cy="328" rx="280" ry="14" fill="rgba(0,0,0,.45)" filter="url(#${id}blur)"/>`}
  <!-- body -->
  <path d="M40 56 C40 42 52 34 66 34 L548 34 C566 34 578 44 582 60 L590 250 C590 268 580 282 562 282 L526 282 A52 52 0 0 0 422 282 L184 282 A52 52 0 0 0 80 282 L56 282 C46 282 38 274 38 262 Z"
        fill="url(#${id}body)" stroke="rgba(0,0,0,.35)" stroke-width="2"/>
  <!-- roof strip -->
  <path d="M44 48 C44 40 54 36 66 36 L548 36 C562 36 572 42 576 52 Z" fill="#fff" opacity=".35"/>
  <!-- white stripe -->
  <rect x="40" y="186" width="548" height="14" fill="#fff" opacity=".85"/>
  <!-- side LED display -->
  ${bigDisplay
    ? `<rect x="56" y="40" width="250" height="54" rx="8" fill="#111" stroke="#444" stroke-width="2"/>
       <text x="181" y="86" text-anchor="middle" font-family="Courier New, monospace" font-weight="700" font-size="54" fill="#ffb300">${number}</text>`
    : `<rect x="58" y="46" width="160" height="42" rx="6" fill="#111" stroke="#444" stroke-width="2"/>
       <text x="138" y="80" text-anchor="middle" font-family="Courier New, monospace" font-weight="700" font-size="38" fill="#ffb300">${number}</text>`}
  <!-- windows -->
  ${win}
  <!-- door -->
  <rect x="418" y="96" width="76" height="176" rx="6" fill="#333"/>
  <rect x="424" y="102" width="31" height="164" rx="4" fill="url(#${id}glass)"/>
  <rect x="459" y="102" width="31" height="164" rx="4" fill="url(#${id}glass)"/>
  <path d="M428 180 L446 106 L452 106 L434 182 Z" fill="#fff" opacity=".25"/>
  <!-- front windshield -->
  <path d="M510 60 L566 60 C574 60 578 66 579 74 L584 196 L510 196 Z" fill="url(#${id}glass)"/>
  <path d="M520 180 L548 66 L560 66 L532 182 Z" fill="#fff" opacity=".22"/>
  <!-- front number display -->
  <rect x="512" y="40" width="62" height="18" rx="3" fill="#111"/>
  <text x="543" y="55" text-anchor="middle" font-family="Courier New, monospace" font-weight="700" font-size="16" fill="#ffb300">${number}</text>
  <!-- mirror -->
  <path d="M584 70 L600 74 L600 110 L592 112 L590 76 Z" fill="#222"/>
  <!-- lights -->
  <rect x="572" y="222" width="16" height="22" rx="4" fill="#fff8d6" stroke="#c9b26b"/>
  <rect x="40" y="222" width="10" height="26" rx="3" fill="#e01010"/>
  <!-- skirt -->
  <path d="M38 250 L590 250 L590 256 C590 270 580 282 562 282 L526 282 A52 52 0 0 0 422 282 L184 282 A52 52 0 0 0 80 282 L56 282 C46 282 38 274 38 262 Z" fill="rgba(0,0,0,.35)"/>
  <!-- wheels -->
  <circle cx="132" cy="284" r="50" fill="#0c0c0c"/>
  <circle cx="474" cy="284" r="50" fill="#0c0c0c"/>
  ${wheel(132, 284, 44, id)}
  ${wheel(474, 284, 44, id)}
</svg>`;
}

function ballSVG({ id = 'r', mask = false } = {}) {
  const cx = 300, cy = 172, R = 150;
  const pent = (x, y, s, rot) => {
    let d = '';
    for (let k = 0; k < 5; k++) {
      const a = (rot + k * 72 - 90) * Math.PI / 180;
      d += (k ? 'L' : 'M') + (x + Math.cos(a) * s).toFixed(1) + ' ' + (y + Math.sin(a) * s).toFixed(1) + ' ';
    }
    return d + 'Z';
  };
  let patches = `<path d="${pent(cx, cy, 44, 0)}" fill="#1b1b1b"/>`;
  let seams = '';
  for (let k = 0; k < 5; k++) {
    const a = (k * 72 - 90) * Math.PI / 180;
    const px = cx + Math.cos(a) * 44, py = cy + Math.sin(a) * 44;
    const ox = cx + Math.cos(a) * 128, oy = cy + Math.sin(a) * 128;
    seams += `<line x1="${px}" y1="${py}" x2="${ox}" y2="${oy}" stroke="#555" stroke-width="3"/>`;
    const b = (k * 72 - 54) * Math.PI / 180;
    patches += `<path d="${pent(cx + Math.cos(b) * 150, cy + Math.sin(b) * 150, 50, k * 72 + 36)}" fill="#1b1b1b"/>`;
  }
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 600 360">
  <defs>
    <radialGradient id="${id}ball" cx=".38" cy=".32" r=".75">
      <stop offset="0" stop-color="#ffffff"/><stop offset=".6" stop-color="#e9edf1"/><stop offset="1" stop-color="#9aa3ad"/>
    </radialGradient>
    <radialGradient id="${id}shade" cx=".38" cy=".32" r=".8">
      <stop offset=".55" stop-color="rgba(0,0,0,0)"/><stop offset="1" stop-color="rgba(0,0,0,.45)"/>
    </radialGradient>
    <clipPath id="${id}clip"><circle cx="${cx}" cy="${cy}" r="${R}"/></clipPath>
    <filter id="${id}blur" x="-20%" y="-200%" width="140%" height="500%"><feGaussianBlur stdDeviation="8"/></filter>
  </defs>
  ${mask ? '' : `<ellipse cx="${cx}" cy="334" rx="130" ry="14" fill="rgba(0,0,0,.45)" filter="url(#${id}blur)"/>`}
  <circle cx="${cx}" cy="${cy}" r="${R}" fill="url(#${id}ball)"/>
  <g clip-path="url(#${id}clip)">${seams}${patches}</g>
  <circle cx="${cx}" cy="${cy}" r="${R}" fill="url(#${id}shade)"/>
  <ellipse cx="${cx - 55}" cy="${cy - 70}" rx="45" ry="26" fill="#fff" opacity=".55" transform="rotate(-30 ${cx - 55} ${cy - 70})"/>
</svg>`;
}

