// Generates assets/map.svg: a dot-matrix world map (navy panel, cream
// land dots) with numbered pins for the 13 illustrated stories on the
// front page. Pin numbers match the number chips on the stories.
// Run: node gen_map.mjs   (from the entry directory)
import { writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const W = 988;
const H = 156;
const COLS = 124;
const ROWS = 46;
// Land ranges per row (inclusive column pairs), row 0 = lat ~76.5N,
// row 45 = lat ~58.5S, col 0 = lon 180W, col 123 = lon ~177E.
const LAND = [
  [[20, 24], [27, 31], [42, 49], [67, 68], [72, 74], [77, 79], [88, 91], [95, 98], [103, 106], [8, 9]],
  [[3, 10], [16, 22], [25, 32], [41, 50], [68, 75], [80, 90], [95, 105], [108, 115]],
  [[2, 12], [15, 35], [42, 49], [62, 66], [68, 80], [85, 100], [105, 118]],
  [[3, 13], [14, 36], [43, 48], [55, 55], [61, 68], [69, 90], [95, 110], [112, 119]],
  [[4, 13], [13, 37], [44, 47], [54, 55], [60, 69], [70, 95], [100, 120]],
  [[5, 14], [12, 38], [45, 46], [59, 66], [70, 121]],
  [[8, 12], [12, 38], [59, 60], [60, 66], [69, 100], [104, 118]],
  [[13, 39], [59, 61], [62, 64], [68, 100], [104, 115], [114, 117]],
  [[14, 26], [31, 40], [59, 61], [62, 70], [71, 100], [104, 112]],
  [[15, 39], [60, 72], [73, 78], [79, 95], [98, 108]],
  [[15, 37], [59, 74], [76, 95], [98, 110]],
  [[15, 37], [59, 66], [72, 76], [78, 95], [98, 108], [110, 113]],
  [[14, 37], [58, 61], [64, 68], [71, 77], [80, 84], [88, 108], [110, 112]],
  [[14, 36], [58, 60], [64, 66], [67, 68], [71, 76], [78, 86], [90, 107], [109, 111]],
  [[14, 35], [57, 72], [74, 82], [82, 88], [88, 92], [92, 97], [95, 108], [109, 110]],
  [[14, 33], [56, 74], [76, 84], [84, 92], [92, 98], [96, 107]],
  [[15, 27], [31, 32], [55, 75], [75, 84], [91, 98], [99, 106], [107, 109]],
  [[16, 26], [54, 74], [76, 83], [91, 97], [99, 103], [107, 109]],
  [[17, 25], [30, 33], [53, 74], [77, 82], [91, 96], [99, 103], [106, 109]],
  [[18, 24], [31, 35], [52, 73], [91, 96], [99, 102]],
  [[20, 24], [51, 72], [74, 79], [92, 95], [99, 102], [107, 108]],
  [[24, 28], [35, 41], [52, 66], [73, 77], [92, 94], [99, 110]],
  [[35, 44], [58, 64], [72, 77], [95, 95], [99, 102], [105, 110]],
  [[36, 46], [59, 63], [73, 77], [99, 103], [104, 110], [108, 111], [113, 118]],
  [[36, 47], [60, 72], [100, 110], [112, 119]],
  [[36, 47], [60, 70], [71, 74], [101, 111], [112, 118]],
  [[36, 47], [59, 72], [102, 110], [112, 117]],
  [[36, 48], [59, 72], [102, 108], [113, 118]],
  [[36, 48], [59, 72], [74, 76], [102, 109], [110, 113]],
  [[36, 48], [59, 71], [74, 76], [104, 116]],
  [[37, 48], [59, 71], [74, 75], [102, 117]],
  [[37, 48], [59, 70], [74, 75], [101, 117]],
  [[37, 47], [59, 70], [101, 118]],
  [[37, 47], [59, 69], [102, 118]],
  [[38, 47], [59, 68], [103, 118]],
  [[38, 46], [60, 67], [104, 118]],
  [[38, 46], [60, 66], [104, 117]],
  [[38, 45], [105, 117], [121, 123]],
  [[38, 44], [106, 116], [120, 123]],
  [[38, 43], [119, 122]],
  [[38, 42], [118, 120]],
  [[38, 41]],
  [[38, 41]],
  [[38, 40]],
  [[38, 40]],
  [],
];
// [num, lon, lat, nudgeX, nudgeY, label, labelDX, labelDY, anchor]
const PINS = [
  [1, -74.0, 40.7, 0, 0, 'NEW YORK · 06:10 EST', -12, 3, 'end'],
  [2, 34.3, 31.5, -6, -3, 'GAZA · ~05:00', -11, 3, 'end'],
  [3, 31.5, 49.7, 0, 0, 'KANIV · UKRAINE', 12, 3, 'start'],
  [4, -16.6, 13.5, -7, -4, 'BANJUL · 10:00 GMT', -12, -2, 'end'],
  [5, 35.2, 31.8, 7, 4, 'JERUSALEM · 23:59', 11, -8, 'start'],
  [6, 149.1, -35.3, -5, -3, 'CANBERRA', -2, -10, 'end'],
  [7, -17.2, 14.7, 7, 5, 'BARGNY · SENEGAL', 12, 10, 'start'],
  [8, 46.7, 24.6, 0, 0, 'RIYADH', 11, 13, 'start'],
  [9, 2.35, 48.9, -5, 5, 'PARIS', -12, 10, 'end'],
  [10, 1.4, 50.1, 6, -5, 'THE CHANNEL', -12, -6, 'end'],
  [11, 150.1, -36.2, 6, 4, 'NAROOMA · NSW', 2, 15, 'start'],
  [12, 29.1, -3.4, 0, 0, 'UVIRA · DR CONGO', 12, 3, 'start'],
  [13, 54.4, 24.5, 0, 0, 'ABU DHABI · 17:00', 12, 3, 'start'],
];

const px = (lon) => ((lon + 180) / 360) * W;
const py = (lat) => ((78 - lat) / 138) * H;

let dots = '';
for (let r = 0; r < ROWS; r++) {
  for (const [a, b] of LAND[r]) {
    for (let c = a; c <= b; c++) {
      const x = ((c + 0.5) * W) / COLS;
      const y = ((r + 0.5) * H) / ROWS;
      dots += `<circle cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="1.5"/>`;
    }
  }
}

let pins = '';
for (const [n, lon, lat, nx, ny, label, dx, dy, anchor] of PINS) {
  const x = px(lon) + nx;
  const y = py(lat) + ny;
  pins += `<circle cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="8.5" fill="#c8501e" stroke="#f4ead6" stroke-width="1.2"/>`;
  pins += `<text x="${x.toFixed(1)}" y="${(y + 3).toFixed(1)}" font-family="Arial, Helvetica, sans-serif" font-size="8.5" font-weight="800" fill="#f4ead6" text-anchor="middle">${n}</text>`;
  pins += `<text x="${(x + dx).toFixed(1)}" y="${(y + dy).toFixed(1)}" font-family="Arial, Helvetica, sans-serif" font-size="8.5" font-weight="700" fill="#f4ead6" text-anchor="${anchor}">${label}</text>`;
}

const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}">
<rect width="${W}" height="${H}" fill="#14213d"/>
<g fill="#cfc39f" opacity="0.75">${dots}</g>
${pins}
</svg>
`;

const out = join(dirname(fileURLToPath(import.meta.url)), 'assets', 'map.svg');
writeFileSync(out, svg);
console.log('wrote', out, svg.length, 'bytes');
