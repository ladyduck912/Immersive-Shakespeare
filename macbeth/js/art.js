// All the artwork for Macbeth. Everything is painted onto canvases, then given to Three.js as textures.
// Rooms are 1700 x 1000. Figures are 320 x 620, with the face centred near (160, 104).
// The setting is Scotland around 1040: timber halls, wool, bronze and carved stone. No glass, chimneys, tartan or paper.
export const ROOM_W = 1700, ROOM_H = 1000, FIG_W = 320, FIG_H = 620;

const path = (g, fill, d) => { g.fillStyle = fill; g.fill(new Path2D(d)); };
const line = (g, stroke, w, d) => { g.strokeStyle = stroke; g.lineWidth = w; g.lineCap = 'round'; g.lineJoin = 'round'; g.stroke(new Path2D(d)); };
const oval = (g, fill, x, y, rx, ry = rx, a = 0) => { g.fillStyle = fill; g.beginPath(); g.ellipse(x, y, rx, ry, a, 0, 7); g.fill(); };
const box = (g, fill, x, y, w, h) => { g.fillStyle = fill; g.fillRect(x, y, w, h); };
const fade = (g, x0, y0, x1, y1, ...stops) => { const f = g.createLinearGradient(x0, y0, x1, y1); stops.forEach((s, i) => f.addColorStop(i / (stops.length - 1), s)); return f; };
const random = seed => () => (seed = seed * 16807 % 2147483647) / 2147483647;

function canvas(w, h, scale) {
  const c = document.createElement('canvas');
  c.width = Math.round(w * scale); c.height = Math.round(h * scale);
  const g = c.getContext('2d', { willReadFrequently: true });
  g.scale(scale, scale);
  return [c, g];
}

// Goes over a finished drawing with many short strokes of its own colours, so it looks brushed.
function brush(c, g, w, h, passes, seed = 5) {
  const r = random(seed), px = g.getImageData(0, 0, c.width, c.height).data, s = c.width / w;
  g.save(); g.globalCompositeOperation = 'source-atop'; g.lineCap = 'round';
  for (const [count, length, width, alpha] of passes) {
    g.globalAlpha = alpha; g.lineWidth = width;
    for (let i = 0; i < count; i++) {
      const x = r() * w, y = r() * h, at = ((y * s | 0) * c.width + (x * s | 0)) * 4;
      if (px[at + 3] < 200) continue;
      const v = (r() - .5) * 26, a = Math.sin(x * .006) * 1.3 + Math.cos(y * .008) * 1.2 + (r() - .5) * .8;
      const l = length * (.5 + r()), dx = Math.cos(a) * l / 2, dy = Math.sin(a) * l / 2;
      g.strokeStyle = `rgb(${px[at] + v + 3 | 0},${px[at + 1] + v | 0},${px[at + 2] + v - 3 | 0})`;
      g.beginPath(); g.moveTo(x - dx, y - dy); g.quadraticCurveTo(x + dy * .3, y - dx * .3, x + dx, y + dy); g.stroke();
    }
  }
  g.restore();
}

/* ---------- things that appear in more than one room ---------- */
function stones(g, r, x0, y0, x1, y1, base, dark, light) {
  box(g, base, x0, y0, x1 - x0, y1 - y0);
  let row = 0;
  for (let y = y0; y < y1; y += 54, row++) for (let x = x0 - (row % 2 ? 60 : 0); x < x1; x += 120) {
    const w = 118, q = r();
    g.globalAlpha = .12 + q * .3; box(g, q > .5 ? light : dark, x + 2, y + 2, w, 50);
    g.globalAlpha = .55; line(g, dark, 3, `M${x} ${y + 53}h120M${x} ${y}v53`);
    g.globalAlpha = .25; line(g, light, 2, `M${x + 5} ${y + 5}h108`);
  }
  g.globalAlpha = 1;
}
function candle(g, x, y, h, w = 16) {
  path(g, '#efe2bd', `M${x - w / 2} ${y}V${y - h}Q${x} ${y - h - 5} ${x + w / 2} ${y - h}V${y}z`);
  box(g, '#b99c6b', x + w * .15, y - h, w * .35, h);
  path(g, '#fbf3d6', `M${x - w / 2 - 2} ${y - h * .5}Q${x - w / 2 - 1} ${y - h} ${x} ${y - h - 3}L${x - 2} ${y - h * .7}z`);
  line(g, '#2a1a12', 2.5, `M${x} ${y - h}v-9`);
}
function flags(g, r, y, a, b, joint) {
  g.fillStyle = fade(g, 0, y, 0, 1000, a, b); g.fillRect(0, y, ROOM_W, 1000 - y);
  g.globalAlpha = .5;
  for (let i = -30; i < 60; i++) line(g, joint, 3, `M${850 + i * 62} ${y}L${850 + i * 210} 1000`);
  for (let k = y + 14, d = 26; k < 1000; k += d, d *= 1.5) line(g, joint, 3, `M0 ${k}H1700`);
  g.globalAlpha = 1;
}
const shade = (g, x, y, rx, ry, a = .45) => { g.globalAlpha = a; oval(g, '#0a0507', x, y, rx, ry); g.globalAlpha = 1; };

const glow = (g, x, y, r, c, a = .5) => { const f = g.createRadialGradient(x, y, 0, x, y, r); f.addColorStop(0, c); f.addColorStop(1, c + '00'); g.globalAlpha = a; g.fillStyle = f; g.fillRect(x - r, y - r, r * 2, r * 2); g.globalAlpha = 1; };
// upright planks, for walls and doors
function planks(g, r, x0, y0, x1, y1, w, base, dark, light) {
  box(g, base, x0, y0, x1 - x0, y1 - y0);
  for (let x = x0; x < x1; x += w) {
    const ww = Math.min(w, x1 - x); g.globalAlpha = .1 + r() * .3; box(g, r() > .5 ? light : dark, x, y0, ww, y1 - y0);
    g.globalAlpha = .4; for (let k = 0; k < 4; k++) { const q = x + 6 + r() * (ww - 12), t = y0 + r() * (y1 - y0) * .6; line(g, dark, 1.6, `M${q} ${t}q${r() * 8 - 4} ${60 + r() * 60} 0 ${120 + r() * 120}`); }
    g.globalAlpha = .75; box(g, dark, x, y0, 4, y1 - y0); g.globalAlpha = .35; box(g, light, x + 5, y0, 3, y1 - y0);
  }
  g.globalAlpha = 1;
}
// a carved post with a plaited pattern
function post(g, x, y0, y1, w = 54) {
  box(g, '#3a261b', x - w / 2, y0, w, y1 - y0); box(g, '#6b4830', x - w / 2 + 4, y0, w * .55, y1 - y0); box(g, '#8a6040', x - w / 2 + 4, y0, 5, y1 - y0);
  g.save(); g.beginPath(); g.rect(x - w / 2 + 8, y0, w - 16, y1 - y0); g.clip();
  for (const s of [0, 1, 2]) { let d = ''; for (let y = y0 - 20; y < y1 + 20; y += 6) d += (d ? 'L' : 'M') + (x + Math.sin(y / 17 + s * 2.09) * (w * .27)).toFixed(1) + ' ' + y; line(g, '#26170f', 10, d); line(g, ['#a87a4c', '#946a42', '#b98a58'][s], 5.5, d); }
  g.restore(); line(g, '#26170f', 3, `M${x - w / 2} ${y0}V${y1}M${x + w / 2} ${y0}V${y1}`);
}
function lampBowl(g, x, y) { // a hanging bronze bowl of oil
  line(g, '#2a1d14', 3, `M${x} 0V${y - 60}M${x} ${y - 60}L${x - 44} ${y}M${x} ${y - 60}L${x + 44} ${y}M${x} ${y - 60}V${y}`);
  path(g, '#7a5428', `M${x - 52} ${y - 4}H${x + 52}Q${x + 44} ${y + 34} ${x} ${y + 38}Q${x - 44} ${y + 34} ${x - 52} ${y - 4}z`); path(g, '#b98a48', `M${x - 52} ${y - 4}H${x + 10}Q${x - 6} ${y + 24} ${x - 14} ${y + 36}Q${x - 46} ${y + 28} ${x - 52} ${y - 4}z`); line(g, '#e0b56a', 3, `M${x - 52} ${y - 4}H${x + 52}`);
}
function shield(g, x, y, r, a, b) {
  shade(g, x + 8, y + 10, r, r, .4); oval(g, '#2a1a14', x, y, r + 5); oval(g, a, x, y, r); for (let i = 0; i < 4; i += 2) { g.fillStyle = b; g.beginPath(); g.moveTo(x, y); g.arc(x, y, r, i * Math.PI / 2 + .4, (i + 1) * Math.PI / 2 + .4); g.fill(); }
  g.globalAlpha = .4; for (let k = -2; k < 3; k++) line(g, '#1d120d', 2, `M${x + k * r / 2.6} ${y - r * .85}V${y + r * .85}`); g.globalAlpha = 1; g.strokeStyle = '#5d4630'; g.lineWidth = 6; g.beginPath(); g.arc(x, y, r, 0, 7); g.stroke(); oval(g, '#6d7478', x, y, r * .27); oval(g, '#b9c3c4', x - 4, y - 5, r * .13);
}
// a wool hanging with a beast on it
const BOAR = 'M-70 8C-66-26-30-38 4-34C30-40 52-26 62-8L82-2L78 12L56 16C46 30 30 30 26 34L24 60H12L10 34H-30L-34 60H-46L-48 28C-62 26-70 20-70 8zM-40-34L-34-50L-26-36L-16-52L-10-38L2-54L6-36z';
const RAVEN = 'M-60 22C-40 2-24-20 0-24C6-40 30-44 40-28L62-22L42-14C40 8 22 24-4 28L-14 48L-20 48L-14 30C-34 34-50 34-78 46z';
const WOLF = 'M-78-2C-60-28-20-26 6-24L20-46L30-30L44-28L70-10L64 2L44 2C40 16 34 20 32 26L36 60H24L16 30H-26L-24 60H-36L-44 24C-60 18-70 34-92 36C-84 24-84 10-78-2z';
const stamp = (g, d, x, y, s, fill, flip = 1) => { g.save(); g.translate(x, y); g.scale(s * flip, s); path(g, fill, d); g.restore(); };
function hanging(g, r, x, y, w, h, base, trim, beast, colour) {
  line(g, '#2a1a12', 10, `M${x - 14} ${y}H${x + w + 14}`); shade(g, x + w / 2 + 10, y + h / 2 + 10, w * .52, h * .52, .3);
  box(g, base, x, y, w, h); for (let i = 0; i < w / 26; i++) { g.globalAlpha = .18; box(g, i % 2 ? '#000000' : '#ffffff', x + i * 26, y, 13, h); } g.globalAlpha = 1;
  for (const yy of [y + 18, y + h - 36]) { box(g, trim, x, yy, w, 18); for (let i = 0; i < w / 18; i++) path(g, base, `M${x + i * 18} ${yy + 18}l9-14l9 14z`); }
  stamp(g, beast, x + w / 2, y + h / 2, w / 210, colour); for (let i = 4; i < w; i += 11) line(g, i % 2 ? trim : base, 4, `M${x + i} ${y + h}v${12 + r() * 6}`);
}
const rushes = (g, r, y, n) => { for (let i = 0; i < n; i++) { const x = r() * 1700, yy = y + r() * (1000 - y), a = r() * 3.1, l = 14 + r() * 26; line(g, ['#a88c54', '#7f6a40', '#c0a468', '#5f4e30'][i % 4], 3, `M${x} ${yy}l${Math.cos(a) * l} ${Math.sin(a) * l * .4}`); } };
const earthFloor = (g, r, y) => { g.fillStyle = fade(g, 0, y, 0, 1000, '#5a4634', '#1e1712'); g.fillRect(0, y, 1700, 1000 - y); for (let i = 0; i < 120; i++) { g.globalAlpha = .12; oval(g, r() > .5 ? '#8a6c4c' : '#1a120d', r() * 1700, y + r() * (1000 - y), 40 + r() * 90, 8 + r() * 14); } g.globalAlpha = 1; };
const beams = (g, step = 280) => { box(g, '#1c130f', 0, 0, 1700, 60); for (let x = -40; x < 1700; x += step) { path(g, '#2a1c14', `M${x} 0H${x + 60}L${x + 170} 120H${x + 116}z`); path(g, '#4a3324', `M${x} 0H${x + 16}L${x + 130} 120H${x + 116}z`); } box(g, '#33221a', 0, 100, 1700, 34); box(g, '#6b4a32', 0, 100, 1700, 8); };
// two people under one heavy cloth, kept plain on purpose
const covered = (g, x, y, w, base, dark) => { path(g, base, `M${x} ${y}C${x + 4} ${y - 46} ${x + w * .1} ${y - 62} ${x + w * .17} ${y - 60}C${x + w * .24} ${y - 58} ${x + w * .26} ${y - 40} ${x + w * .34} ${y - 42}C${x + w * .56} ${y - 54} ${x + w * .74} ${y - 36} ${x + w * .86} ${y - 40}C${x + w * .94} ${y - 48} ${x + w} ${y - 26} ${x + w} ${y}z`); path(g, dark, `M${x + w * .3} ${y}C${x + w * .5} ${y - 26} ${x + w * .8} ${y - 22} ${x + w} ${y}z`); line(g, dark, 3, `M${x + w * .22} ${y - 48}q-8 24 2 46M${x + w * .5} ${y - 42}q10 18 0 40M${x + w * .74} ${y - 38}q-8 18 4 36`); };
const dagger = (g, x, y, a, s = 1, blood = 1) => { g.save(); g.translate(x, y); g.rotate(a); g.scale(s, s); path(g, '#aab4b6', 'M0-6L64-5L84 3L64 7L0 7z'); path(g, '#6d777b', 'M0 1L82 3L64 7L0 7z'); if (blood) { path(g, '#8e1d22', 'M18-6L64-5L84 3L64 7L30 7Q24 0 18-6z'); path(g, '#5c1016', 'M40 1L82 3L64 7L36 7z'); } box(g, '#7a5a32', -6, -11, 7, 23); path(g, '#3c2618', 'M-44-7H-6V8H-44q-6-7 0-15z'); for (let i = 0; i < 4; i++) box(g, '#a87c42', -40 + i * 9, -7, 3, 15); g.restore(); };

/* ---------- the hall at Inverness ---------- */
function hall(g) {
  const r = random(17);
  planks(g, r, 0, 60, 1700, 790, 74, '#5a4030', '#22160f', '#8d6847'); beams(g);
  stones(g, r, 0, 700, 1700, 800, '#6a6660', '#25262a', '#9a978c'); earthFloor(g, r, 796); rushes(g, r, 800, 520);
  // the great gate, with its bar
  path(g, '#2a1c14', 'M0 230H352V800H0z'); planks(g, r, 14, 250, 170, 796, 40, '#6d4c34', '#2a1a11', '#97704c'); planks(g, r, 178, 250, 334, 796, 40, '#6d4c34', '#2a1a11', '#97704c');
  for (const y of [320, 700]) for (const [x, d] of [[14, 1], [334, -1]]) { path(g, '#3a3c40', `M${x} ${y}h${d * 116}q${d * 18} -16 ${d * 6} -26q${d * 26} 4 ${d * 22} 34q${d * -2} 26 ${d * -24} 30q${d * 14} -12 ${d * -6} -22H${x}z`); }
  for (const x of [40, 300]) box(g, '#3a3c40', x - 14, 486, 28, 62); box(g, '#8a6240', 4, 498, 340, 34); box(g, '#b98a5c', 4, 498, 340, 8); box(g, '#4d3222', 4, 526, 340, 6);
  post(g, 380, 130, 800);
  // shields and spears
  for (const [x, a] of [[462, -.05], [610, .05]]) { line(g, '#6b4a2f', 9, `M${x - 30} 640L${x + 30} 190`); path(g, '#a3adb0', `M${x + 26} 196l4-54l12 54z`); }
  shield(g, 535, 330, 74, '#8a2b2a', '#d3b57a');
  post(g, 700, 130, 800);
  // the door to the King's chamber
  path(g, '#24170f', 'M766 800V330Q858 268 950 330V800z'); path(g, '#140d0b', 'M786 800V344Q858 296 930 344V800z'); path(g, fade(g, 786, 0, 930, 0, '#3a2219', '#140d0b'), 'M850 800V312Q904 318 930 344V800z');
  planks(g, r, 786, 344, 846, 800, 30, '#6a4830', '#26170f', '#8f6a46'); box(g, '#3a3c40', 786, 420, 60, 13); box(g, '#3a3c40', 786, 700, 60, 13); glow(g, 890, 620, 110, '#d9823c', .5);
  path(g, '#7a5538', 'M752 324Q858 246 964 324L950 344Q858 276 766 344z'); line(g, '#d0a068', 4, 'M768 318Q858 256 948 318');
  // the marked candle on its stand
  line(g, '#241915', 10, 'M1012 800V610'); line(g, '#4a372b', 7, 'M984 800Q1012 756 1012 720Q1012 756 1040 800'); path(g, '#8a5f34', 'M976 602H1048L1036 622H988z'); path(g, '#e8d9b0', 'M992 602V566Q1012 558 1032 566V602z'); box(g, '#b79d6c', 1016, 564, 14, 38); path(g, '#efe3c0', 'M980 602q6-20 14-26v26zM1032 574q12 10 14 28h-14z'); box(g, '#8e2f2a', 992, 582, 40, 5); line(g, '#2a1a12', 3, 'M1012 562v-9');
  post(g, 1090, 130, 800);
  // the high seat, under its hanging
  hanging(g, r, 1130, 170, 270, 300, '#5a2126', '#c79a54', BOAR, '#d3ae68');
  path(g, '#3d281c', 'M1170 800V430L1196 400H1330L1356 430V800z'); path(g, '#6d4a31', 'M1186 660V440H1340V660z'); path(g, '#8a2f2e', 'M1180 640H1346V690H1180z'); path(g, '#5a1c20', 'M1180 668H1346V690H1180z'); box(g, '#4c3222', 1170, 690, 186, 110); for (const x of [1178, 1348]) { path(g, '#8a6040', `M${x - 14} 430q-8-40 14-56q22 16 14 56z`); oval(g, '#2a1a12', x + 2, 398, 4); } line(g, '#b08250', 4, 'M1180 720H1346M1196 736l24 40l24-40l24 40l24-40l24 40');
  // the stair to the family's rooms, and the dark under it
  path(g, '#0f0b0c', 'M1440 800V640L1700 300V800z'); for (let i = 0; i < 9; i++) { const x = 1424 + i * 34, y = 770 - i * 52; path(g, '#8a6344', `M${x} ${y}H${x + 120}V${y + 16}H${x}z`); path(g, '#3b271b', `M${x} ${y + 16}H${x + 120}V${y + 34}H${x + 8}z`); line(g, '#c0925f', 2.5, `M${x} ${y + 1}H${x + 120}`); }
  line(g, '#5d402b', 16, 'M1420 700L1660 330'); line(g, '#946b48', 5, 'M1418 694L1658 324'); for (let i = 0; i < 5; i++) line(g, '#5d402b', 9, `M${1436 + i * 52} ${672 - i * 80}v${70}`); glow(g, 1660, 250, 160, '#c98a4a', .35);
  // where you slept
  shade(g, 600, 962, 150, 20, .5); path(g, '#a68a50', 'M462 950C470 902 520 888 600 890S736 906 742 950Q600 982 462 950z'); for (let i = 0; i < 90; i++) { const x = 470 + r() * 262, y = 896 + r() * 62; line(g, i % 2 ? '#d0b070' : '#7d6638', 3, `M${x} ${y}l${r() * 30 - 15} ${r() * 12 - 6}`); } path(g, '#4a5a5e', 'M500 940C520 890 600 880 670 904C700 916 700 940 676 950Q590 964 500 940z'); path(g, '#2d3a3f', 'M590 958C620 930 650 920 690 926C696 940 690 948 676 950Q630 962 590 958z'); oval(g, '#c9ced0', 720, 962, 9, 5);
  // the long hearth
  shade(g, 960, 965, 190, 26, .5); for (let i = 0; i < 9; i++) oval(g, i % 2 ? '#6d6a66' : '#55534f', 800 + i * 38, 966 + (i % 2) * 5, 26, 14); oval(g, '#2a1410', 952, 944, 150, 18); line(g, '#5a3622', 16, 'M850 944L1040 930M870 926L1060 946'); line(g, '#c25a24', 6, 'M860 941L1030 929M890 929L1040 943'); for (let i = 0; i < 9; i++) { const x = 850 + i * 25, h = 26 + r() * 40; path(g, '#d9672a', `M${x - 13} 940Q${x - 10} ${925 - h * .5} ${x} ${930 - h}Q${x + 14} ${920 - h * .4} ${x + 13} 940z`); path(g, '#f7c65c', `M${x - 6} 940Q${x - 4} ${930 - h * .3} ${x} ${934 - h * .6}Q${x + 7} ${926 - h * .2} ${x + 6} 940z`); }
  // carved stones set in the floor
  for (let i = 0; i < 4; i++) { const x = 1176 + i * 92, y = 908 + (i % 2) * 12; path(g, '#7c7f7c', `M${x} ${y}h78l12 46h-88z`); path(g, '#4b4e50', `M${x - 2} ${y + 46}h92v8h-92z`); stamp(g, [WOLF, RAVEN, BOAR, WOLF][i], x + 44, y + 22, .3, '#454a4c', i > 2 ? -1 : 1); }
  lampBowl(g, 640, 210); lampBowl(g, 1430, 230);
}

/* ---------- the King's chamber ---------- */
function king(g) {
  const r = random(29);
  planks(g, r, 0, 60, 1700, 790, 82, '#4f3b34', '#1c1210', '#7d5f4c'); beams(g, 330); stones(g, r, 0, 716, 1700, 800, '#5f5a58', '#221f23', '#8d877e'); earthFloor(g, r, 796); rushes(g, r, 800, 420);
  // the way back to the hall
  path(g, '#1d130f', 'M0 280H150Q176 280 176 320V800H0z'); path(g, fade(g, 0, 0, 160, 0, '#a35f30', '#3a2119'), 'M0 306H130Q150 306 150 336V800H0z'); glow(g, 40, 560, 160, '#f0a050', .5);
  post(g, 214, 130, 800);
  // the King's chest, with his mantle and a sealed writ on it
  shade(g, 508, 852, 120, 14); path(g, '#6a452d', 'M412 720H606V846H412z'); path(g, '#8c6040', 'M404 690H614V722H404z'); path(g, '#3f281b', 'M540 722H606V846H540z'); for (const x of [436, 566]) box(g, '#3a3c40', x, 690, 14, 156); line(g, '#c89a62', 3, 'M462 744h92v78h-92zM462 744l92 78M554 744l-92 78');
  path(g, '#7b2230', 'M404 692C420 652 470 648 520 656C560 652 600 664 612 692L620 742C590 730 570 752 548 730C520 748 500 722 470 738C450 726 424 744 410 728z'); path(g, '#4e1420', 'M520 656C560 652 600 664 612 692L620 742C590 730 570 752 548 730C540 700 536 680 520 656z'); line(g, '#d8b066', 5, 'M408 700C470 676 560 676 614 700');
  path(g, '#eadcb8', 'M452 652l74-14l10 30l-74 14z'); line(g, '#8d6f4a', 2, 'M464 656l52-10M466 664l52-10M470 672l40-8'); line(g, '#d9c69a', 5, 'M500 678l4 14'); oval(g, '#8a6a3c', 505, 698, 10);
  // the bed
  shade(g, 860, 880, 300, 26, .55); line(g, '#3a261b', 14, 'M588 176H1136'); line(g, '#8a6040', 4, 'M588 171H1136'); for (const x of [640, 1080]) line(g, '#2a1c14', 5, `M${x} 120V176`);
  path(g, '#2f3b46', 'M614 190H1106V640H614z'); for (let i = 0; i < 9; i++) line(g, i % 2 ? '#42525f' : '#1e2831', 10, `M${640 + i * 56} 190q${i % 2 ? 8 : -8} 220 0 450`);
  path(g, '#5a3b29', 'M622 600H1100V850H622z'); path(g, '#38241a', 'M900 600H1100V850H900z'); line(g, '#a87b4e', 4, 'M640 780h440M660 800l30 34l30-34l30 34l30-34l30 34l30-34l30 34l30-34l30 34l30-34l30 34l30-34'); path(g, '#c9bb9c', 'M622 610H1100V690Q1060 716 1010 694Q950 726 880 698Q800 728 730 698Q670 716 622 694z'); covered(g, 650, 640, 420, '#e5dac0', '#a99c84');
  path(g, '#6f1a24', 'M762 590q34-12 66 2q10 26-6 40q-34 10-62-4q-10-20 2-38z'); // the only blood on the bed
  path(g, '#33424e', 'M596 190C640 380 604 480 640 580C606 660 630 780 612 860H584C578 600 580 400 582 190z'); path(g, '#26323c', 'M1124 190C1084 380 1118 480 1084 580C1116 660 1092 780 1110 860H1140C1146 600 1142 400 1140 190z');
  // the posset cups
  line(g, '#4a3022', 9, 'M1176 716L1160 850M1248 716L1264 850M1212 716V850'); path(g, '#80583a', 'M1146 700H1278L1270 720H1154z'); for (const [x, y] of [[1182, 700], [1240, 700]]) { path(g, '#a9794a', `M${x - 24} ${y - 34}H${x + 24}Q${x + 22} ${y - 4} ${x + 10} ${y}H${x - 10}Q${x - 22} ${y - 4} ${x - 24} ${y - 34}z`); path(g, '#6a4527', `M${x + 6} ${y - 34}H${x + 24}Q${x + 22} ${y - 4} ${x + 10} ${y}H${x + 4}z`); oval(g, '#efe2bd', x, y - 34, 22, 6); line(g, '#d9ae62', 3, `M${x - 24} ${y - 34}a24 7 0 0 1 48 0`); }
  hanging(g, r, 1300, 200, 220, 330, '#2f4a4a', '#c79a54', RAVEN, '#c9b27a');
  // a narrow window, shutter open
  path(g, '#2a1b14', 'M1580 220H1680V460H1580z'); path(g, fade(g, 0, 230, 0, 450, '#5b7182', '#9aa39a'), 'M1592 232H1668V448H1592z'); stamp(g, RAVEN, 1630, 424, .5, '#0f1216'); path(g, '#6a4830', 'M1548 214h32v252h-32z');
  // the two grooms, covered, on their pallets, and their daggers
  for (const [x, y] of [[560, 938], [930, 962]]) { shade(g, x + 160, y + 6, 200, 18, .5); path(g, '#9a8150', `M${x - 20} ${y}q180-34 372 0l-8 22h-356z`); covered(g, x + 60, y, 280, '#8b8478', '#57514b'); path(g, '#cfc3a4', `M${x - 16} ${y - 6}q0-34 34-34q40-2 46 30q0 14-40 14q-38 0-40-10z`); path(g, '#7e1c24', `M${x + 4} ${y - 30}q20-8 34 6q-2 14-22 14q-16-6-12-20z`); }
  dagger(g, 560, 902, .1, 1.25); dagger(g, 930, 926, .06, 1.25);
  lampBowl(g, 440, 230); lampBowl(g, 1210, 250);
}

/* ---------- the family's chamber, up the stair ---------- */
function lady(g) {
  const r = random(41);
  planks(g, r, 0, 60, 1700, 790, 90, '#57443a', '#1f1714', '#86695a'); beams(g, 300); planks(g, r, 0, 790, 1700, 820, 300, '#3a281e', '#1d130e', '#6d4d36');
  g.fillStyle = fade(g, 0, 806, 0, 1000, '#6b4d38', '#241812'); g.fillRect(0, 806, 1700, 194); for (let i = 0; i < 8; i++) line(g, '#22160f', 3, `M0 ${814 + i * i * 3.6}H1700`); for (let i = 0; i < 26; i++) line(g, '#22160f', 2, `M${r() * 1700} ${816 + r() * 60}v${10 + r() * 20}`);
  // the bed in its alcove, still made
  path(g, '#2b1c15', 'M60 220H560V840H60z'); path(g, '#1a1112', 'M92 260H528V640H92z'); path(g, '#6d4a34', 'M60 200H560V262Q310 300 60 262z'); line(g, '#c1925c', 4, 'M74 250Q310 288 546 250'); for (const x of [76, 544]) post(g, x, 200, 840, 40);
  path(g, '#5c2430', 'M96 268C150 380 120 480 140 640H96z'); path(g, '#421723', 'M524 268C470 380 500 480 480 640H524z'); path(g, '#e7dcc3', 'M110 610C118 566 200 562 240 584C246 606 242 622 236 634H110z'); path(g, '#cdbfa3', 'M262 612C270 568 350 564 390 586C396 606 392 622 386 634H262z'); path(g, '#6d7f84', 'M92 640Q310 606 528 640V800H92z'); path(g, '#4a5a61', 'M330 622Q440 622 528 640V800H350Q318 710 330 622z'); path(g, '#d9ccb0', 'M92 640Q310 606 528 640V664Q310 632 92 664z'); for (let i = 0; i < 6; i++) stamp(g, i % 2 ? WOLF : BOAR, 136 + i * 72, 736, .3, '#c9b27a'); box(g, '#7a5438', 70, 796, 480, 40);
  // the window over the battlements, before a late dawn
  path(g, '#2a1b14', 'M640 230H850V560H640z'); path(g, fade(g, 0, 246, 0, 546, '#22303f', '#4c6473', '#a08d7c'), 'M656 246H834V546H656z'); path(g, '#1d242c', 'M656 474Q740 446 834 452V546H656z'); for (let i = 0; i < 12; i++) path(g, '#12181e', `M${656 + i * 15} 546V${494 - i * 1.5}l7-14l7 14V546z`); stamp(g, RAVEN, 740, 414, .62, '#0c0f13'); path(g, '#6a4830', 'M604 224h40v346h-40zM846 224h40v346h-40z'); line(g, '#2a1b14', 4, 'M604 300h40M604 490h40M846 300h40M846 490h40'); box(g, '#8a6244', 628, 556, 234, 18);
  // table, basin, cloth
  shade(g, 1000, 880, 160, 18); box(g, '#4b3122', 886, 720, 24, 156); box(g, '#4b3122', 1106, 720, 24, 156); path(g, '#936a48', 'M866 696H1150L1160 722H856z'); box(g, '#5d3f2b', 856, 722, 304, 14);
  path(g, '#8c6432', 'M910 640H1056Q1050 690 1010 698H956Q916 690 910 640z'); path(g, '#5a3d1c', 'M1000 640H1056Q1050 690 1010 698H984z'); oval(g, '#d3a45a', 983, 640, 74, 15); oval(g, '#7c2a2a', 983, 641, 64, 11); path(g, '#a84a44', 'M930 640q30-10 60-6q-20 8-60 6z'); path(g, '#d8cdb4', 'M1066 694C1070 660 1100 656 1124 670C1144 680 1140 700 1150 732L1120 740C1116 716 1090 706 1066 694z'); path(g, '#9b4a48', 'M1090 676q20-8 32 6q-4 14-20 12q-14-4-12-18z');
  // the casket
  shade(g, 1270, 876, 110, 14); box(g, '#4b3122', 1190, 756, 160, 116); box(g, '#7a5538', 1182, 742, 176, 18); path(g, '#d9cba6', 'M1206 690H1334V744H1206z'); path(g, '#efe4c4', 'M1200 690L1220 656H1320L1340 690z'); path(g, '#a5936c', 'M1290 690H1334V744H1290z'); line(g, '#8a734c', 3, 'M1214 700h112v36h-112zM1236 718a10 10 0 1 0 20 0a10 10 0 1 0-20 0M1284 718a10 10 0 1 0 20 0a10 10 0 1 0-20 0'); box(g, '#a87a3a', 1262, 684, 16, 26); oval(g, '#2a1a12', 1270, 700, 3);
  path(g, '#e6d7b1', 'M1214 654l36-14l20 12l-30 14zM1286 650l30-12l18 14l-30 10z');
  // two nightgowns on pegs
  box(g, '#6d4a34', 1390, 330, 200, 18); for (const [x, c, d] of [[1440, '#d9ceb6', '#a39880'], [1540, '#c9c4b8', '#8f8a80']]) { oval(g, '#a87c50', x, 350, 8); path(g, c, `M${x - 26} 356q26 18 52 0l34 90l-24 16l-10-26l12 260h-76l12-260l-10 26l-24-16z`); path(g, d, `M${x + 8} 366q12-2 18-10l34 90l-24 16l-10-26l12 260h-24z`); }
  // the small bell on its bracket
  line(g, '#3a261a', 12, 'M1640 470V360H1600'); path(g, '#5b5a58', 'M1614 404h52l20 94h-92z'); path(g, '#8f8c84', 'M1614 404h20l-8 94h-32z'); path(g, '#3f3e3e', 'M1624 404q0-22 16-22t16 22h-8q0-12-8-12t-8 12z'); oval(g, '#2a2828', 1640, 502, 9); line(g, '#77746c', 3, 'M1606 480h68'); line(g, '#a87c50', 6, 'M1600 540l70-20'); oval(g, '#7a5538', 1602, 540, 12);
  // embroidery on the wall, and a stool
  hanging(g, r, 920, 200, 240, 260, '#6b5a34', '#7a2a30', WOLF, '#2a2320');
  shade(g, 1460, 900, 60, 10); path(g, '#80583a', 'M1410 820H1510L1500 838H1420z'); line(g, '#4b3122', 10, 'M1428 838L1416 896M1492 838L1504 896');
  lampBowl(g, 590, 200); lampBowl(g, 1240, 260);
}

/* ---------- outside the walls ---------- */
function heath(g) {
  const r = random(53);
  g.fillStyle = fade(g, 0, 0, 0, 620, '#1b222c', '#3d4a55', '#a2957f'); g.fillRect(0, 0, 1700, 640);
  for (let i = 0; i < 130; i++) { g.globalAlpha = .16; oval(g, ['#0f151c', '#6f7b80', '#2b3640'][i % 3], r() * 1700, r() * 420, 110 + r() * 180, 18 + r() * 40, r() * .3 - .15); } g.globalAlpha = 1;
  oval(g, '#b9ab8c', 1010, 330, 30); g.globalAlpha = .55; oval(g, '#2b3640', 1020, 336, 90, 24); g.globalAlpha = 1; // the strangled sun
  path(g, '#43545a', 'M0 560C200 480 330 520 520 500S880 440 1060 500S1420 470 1700 520V700H0z'); path(g, '#33433f', 'M0 620C260 570 420 600 640 580S1120 600 1700 560V760H0z');
  for (let i = 0; i < 40; i++) { const x = 560 + r() * 560, y = 592 + r() * 16, h = 34 + r() * 24; line(g, '#2a2420', 3.5, `M${x} ${y}q${r() * 6 - 3} ${-h / 2} 0 ${-h}`); for (const [dx, dy, w] of [[-7, 4, 12], [8, 1, 13], [0, -6, 14]]) oval(g, i % 2 ? '#1f2f2a' : '#2a3d33', x + dx, y - h + dy, w, 7); }
  // the castle: a timber hall on its mound, inside a stake wall
  path(g, '#2c332c', 'M1080 660C1160 560 1240 500 1330 480H1700V700H1080z'); path(g, '#3f4a3a', 'M1130 640C1200 560 1270 510 1340 492L1400 490C1320 540 1260 600 1230 660z');
  path(g, '#1f1814', 'M1370 470V330L1530 210L1690 330V470z'); path(g, '#3c2c22', 'M1390 470V340L1530 232V470z'); path(g, '#5c4632', 'M1350 344L1530 196L1700 336V310L1530 170L1350 318z'); line(g, '#86694a', 4, 'M1352 322L1530 176L1700 314'); line(g, '#5c4632', 8, 'M1530 186L1506 152M1530 186L1554 152'); path(g, '#e09a48', 'M1470 380h24v44h-24z'); path(g, '#0f0b0a', 'M1560 470V390h54v80z');
  for (let i = 0; i < 24; i++) { const x = 1236 + i * 20, y = 520 - Math.min(40, i * 5); path(g, i % 2 ? '#4a3728' : '#3a2a1f', `M${x} 580V${y}l9-18l9 18V580z`); } line(g, '#6d523a', 6, 'M1236 548L1330 512H1700');
  for (const [x, y] of [[1408, 356], [1436, 336], [1640, 340]]) { path(g, '#8a7a64', `M${x} ${y}q12 20 26 0q2 22-13 24q-14-2-13-24z`); oval(g, '#14100e', x + 13, y + 6, 4); } // martlets' nests
  // ground
  g.fillStyle = fade(g, 0, 640, 0, 1000, '#5a5a3e', '#171b17'); g.fillRect(0, 650, 1700, 350); path(g, '#5a5a3e', 'M0 660C300 630 700 670 1000 646S1500 640 1700 660V700H0z');
  for (let i = 0; i < 700; i++) { const x = r() * 1700, y = 660 + r() * 340, h = 8 + (y - 640) * .06; line(g, ['#7a4a63', '#5d6640', '#8b8354', '#33402e', '#94587a'][i % 5], 3, `M${x} ${y}q${r() * 8 - 4} ${-h} ${r() * 12 - 6} ${-h - 6}`); }
  path(g, '#7c6d52', 'M1330 660C1220 740 1040 800 900 1000H1180C1230 850 1320 740 1420 660z'); path(g, '#5d5140', 'M1390 660C1290 760 1220 880 1180 1000H1130C1180 850 1290 740 1370 660z');
  // a standing stone, carved long before anyone here was born
  shade(g, 300, 856, 130, 22, .55); path(g, '#6f7674', 'M206 850C196 640 214 420 246 316C270 280 340 286 362 326C388 440 396 660 390 850z'); path(g, '#454c4e', 'M330 296C352 304 358 316 362 326C388 440 396 660 390 850H326C344 660 348 440 330 296z'); path(g, '#949b94', 'M246 316C262 292 290 288 306 290C270 330 246 480 236 640C222 520 232 380 246 316z');
  g.strokeStyle = '#363d40'; g.lineWidth = 8; for (const [x, y, q] of [[300, 372, 27], [300, 470, 33]]) { g.beginPath(); g.arc(x, y, q, 0, 7); g.stroke(); g.beginPath(); g.arc(x, y, 13, 0, 7); g.stroke(); } line(g, '#363d40', 8, 'M292 398V438M308 398V438M240 402L262 446L342 394L364 438'); stamp(g, WOLF, 300, 580, .78, '#363d40'); path(g, '#363d40', 'M240 690q60-60 120 0l-12 12q-48-46-96 0z'); line(g, '#363d40', 6, 'M262 640L300 740L338 640'); for (let i = 0; i < 26; i++) oval(g, i % 2 ? '#8a9160' : '#b0a470', 210 + r() * 170, 640 + r() * 200, 9, 5);
  // the black pool
  oval(g, '#2a3230', 620, 862, 170, 34); oval(g, '#0f1619', 620, 860, 154, 27); g.globalAlpha = .6; line(g, '#6d8288', 3, 'M520 852q60-12 120-4M600 872q50 8 110-4'); g.globalAlpha = 1; for (const [x, y, q] of [[580, 858, 11], [604, 866, 7], [668, 854, 14], [690, 864, 6]]) { oval(g, '#33474d', x, y, q, q * .8); oval(g, '#a9bcbc', x - q * .3, y - q * .3, q * .3); } for (let i = 0; i < 24; i++) line(g, '#5d6640', 4, `M${450 + i * 4 + (i % 2) * 240} 876q${r() * 14 - 7}-40 ${r() * 16 - 8}-70`);
  // hoofprints going two ways
  for (let i = 0; i < 9; i++) for (const s of [-1, 1]) { const x = 1090 + s * (14 + i * 13), y = 975 - i * 21, q = 1 - i * .07; g.save(); g.translate(x, y); g.scale(q, q * .7); line(g, '#2a231b', 8, 'M-11 10C-16-12 16-12 11 10'); g.restore(); }
  // the broken stalls
  for (const [x, a] of [[1440, -.12], [1530, .05], [1626, .2]]) { g.save(); g.translate(x, 850); g.rotate(a); box(g, '#4a3526', -11, -170, 22, 176); box(g, '#7a5a40', -11, -170, 7, 176); g.restore(); }
  line(g, '#6a4d36', 18, 'M1420 730L1500 760M1560 722L1700 700'); line(g, '#8f6c4c', 5, 'M1422 724L1498 753M1560 716L1700 694'); line(g, '#6a4d36', 16, 'M1410 872L1560 838M1540 890L1660 868'); path(g, '#a88c54', 'M1450 868q70-34 170 0q-80 20-170 0z');
  // bare thorn trees
  for (const [x, s] of [[60, 1], [860, .62]]) { g.save(); g.translate(x, 800); g.scale(s, s); path(g, '#1b1a19', 'M-22 60C-10-60-26-160-4-260L14-262C8-160 20-60 30 60z'); line(g, '#1b1a19', 13, 'M2-200Q-60-250-90-340M4-240Q50-300 40-400M8-150Q70-190 120-280'); line(g, '#1b1a19', 6, 'M-60-270Q-110-280-130-330M-78-310Q-60-360-80-400M36-330Q80-360 80-410M90-230Q140-240 160-290M24-290Q0-340 6-390'); g.restore(); }
}

const ROOMS = { hall, king, lady, heath };
export function paintRoom(id) {
  const [c, g] = canvas(ROOM_W, ROOM_H, 1.25);
  ROOMS[id](g);
  brush(c, g, ROOM_W, ROOM_H, [[3800, 22, 9, .24], [9000, 12, 4.5, .38], [7000, 8, 2.4, .5]], 7);
  return c;
}
// Dark shapes close to the viewer. They slide faster than the room, which gives it depth.
export function paintFront(id) {
  const [c, g] = canvas(2100, ROOM_H, .5), r = random(3);
  if (id === 'hall' || id === 'king') for (const x of [0, 2010]) { box(g, '#120d0c', x, 0, 92, 1000); box(g, '#2c1f18', x + (x ? 0 : 80), 0, 12, 1000); }
  if (id === 'lady') for (const s of [0, 1]) { g.save(); if (s) { g.translate(2100, 0); g.scale(-1, 1); } path(g, '#170f12', 'M0 0H140C110 220 60 320 54 540C70 720 40 860 60 1000H0z'); g.restore(); }
  if (id === 'heath') for (let i = 0; i < 150; i++) { const x = r() * 2100; line(g, '#0e120f', 7, `M${x} 1010q${r() * 20 - 10} -40 ${r() * 40 - 20} ${-50 - r() * 60}`); }
  return c;
}
// Branches carried by men, for the wood that walks.
export function paintWood(seed) {
  const [c, g] = canvas(420, 640, 1), r = random(seed * 97 + 5);
  path(g, '#231a14', 'M196 640C204 480 190 330 206 200L222 200C224 330 230 480 236 640z');
  for (let i = 0; i < 130; i++) { const t = r(), y = 40 + t * 470, w = 20 + t * 170; oval(g, ['#1d2e25', '#2b4232', '#3d5a40', '#527050'][i % 4], 210 + (r() - .5) * 2 * w, y + r() * 30, 34, 20, r() * 3); }
  path(g, '#5d646a', 'M170 640C166 580 180 540 210 540S256 580 252 640z'); oval(g, '#b08968', 210, 528, 19, 22); path(g, '#777f84', 'M188 524Q190 492 210 484Q232 492 233 524z');
  brush(c, g, 420, 640, [[1500, 12, 5, .35]], 9); return c;
}
export function paintCauldron() {
  const [c, g] = canvas(360, 320, 1.3);
  for (let i = 0; i < 8; i++) { const x = 90 + i * 25; path(g, '#d9672a', `M${x - 16} 306Q${x - 12} 262 ${x} ${240 - (i % 3) * 14}Q${x + 16} 264 ${x + 16} 306z`); path(g, '#f7c65c', `M${x - 7} 306Q${x - 5} 280 ${x} ${266 - (i % 2) * 8}Q${x + 8} 280 ${x + 7} 306z`); }
  line(g, '#3a2718', 14, 'M70 306L170 286M290 306L190 286'); path(g, '#1d1d20', 'M66 110C40 200 90 280 180 280S320 200 294 110z'); path(g, '#3f4044', 'M78 120C56 200 96 262 150 272C100 230 92 170 104 116z'); oval(g, '#54565a', 180, 108, 126, 28); oval(g, '#2d5a48', 180, 110, 108, 21); path(g, '#5f9a72', 'M110 108q40-14 80-4q-30 12-80 4z'); for (const [x, y, q] of [[150, 104, 12], [206, 110, 15], [232, 102, 8], [176, 116, 8]]) { oval(g, '#6fae82', x, y, q, q * .7); oval(g, '#cfe8c8', x - q * .3, y - q * .25, q * .25); }
  line(g, '#2b2b2e', 9, 'M58 120Q30 40 180 24T302 120'); for (let i = 0; i < 9; i++) oval(g, '#5b5d62', 82 + i * 24, 178 + Math.sin(i / 8 * 3.14) * 16, 3); return c;
}
// The dagger of the mind.
export function paintDagger() { const [c, g] = canvas(220, 80, 2); dagger(g, 82, 40, 0, 1.4); return c; }

/* ---------- people ---------- */
// look: skin, hair, style, cloak, tunic, trim, beard, hat, age, sad, holds, veil (no face, for ghosts not yet named)
const tint = (hex, k) => '#' + [1, 3, 5].map(i => Math.max(0, Math.min(255, Math.round(parseInt(hex.slice(i, i + 2), 16) * k))).toString(16).padStart(2, '0')).join('');
export function drawFigure(g, o) {
  if (o.veil) o = { ...o, style: 'hood', hat: '', beard: '', cloak: '#59666b', tunic: '#454f55', trim: '#77858a', holds: '', skin: '#59666b', hair: '#30383c' };
  const s = o.skin, sd = tint(s, .72), sl = tint(s, 1.13), h = o.hair, hd = tint(h, .62), hl = tint(h, 1.45), k = o.cloak, kd = tint(k, .58), kl = tint(k, 1.3), t = o.trim || '#c99f58', u = o.tunic || '#6a5a44', ud = tint(u, .62);
  const st = o.style;
  // hair behind the head
  if (st === 'long') path(g, hd, 'M104 90C92 160 84 230 96 280C130 262 190 262 224 280C236 230 228 160 216 90z');
  if (st === 'wild') { path(g, hd, 'M98 80C70 130 74 190 56 250L84 240L78 290L108 262L112 300L140 262H184L206 304L212 262L244 288L238 240L266 248C246 190 250 130 222 80z'); }
  if (st === 'curls') for (const [x, y, q] of [[106, 110, 26], [100, 146, 24], [112, 176, 20], [214, 110, 26], [220, 146, 24], [208, 176, 20], [160, 60, 50]]) oval(g, hd, x, y, q);
  if (st === 'hood') path(g, kd, 'M160 14C96 14 84 84 88 140C90 180 104 200 124 214H196C216 200 230 180 232 140C236 84 224 14 160 14z');
  if (o.hat === 'veil') path(g, '#b9ae98', 'M160 22C98 22 92 96 98 140C96 190 84 230 70 270C110 286 210 286 250 270C236 230 224 190 222 140C228 96 222 22 160 22z');
  // tunic, belt, and a cloak pinned at one shoulder
  path(g, ud, 'M100 200H222L250 620H76z'); path(g, u, 'M104 200H176L172 620H80z'); line(g, ud, 5, 'M130 430L118 616M162 430V616M196 430L212 616');
  path(g, t, 'M88 566H244L246 584H86z'); for (let i = 0; i < 11; i++) path(g, ud, `M${90 + i * 14} 584l7-12l7 12z`);
  path(g, '#3c281b', 'M94 392H232V414H94z'); box(g, '#c99f58', 154, 388, 24, 30); box(g, '#3c281b', 160, 395, 12, 16); path(g, '#3c281b', 'M170 414l14 78l-16 4l-10-80z');
  path(g, kd, 'M160 178C100 186 58 214 44 290C30 380 28 500 20 620H96C104 500 108 380 126 300C160 270 200 250 214 204z'); path(g, k, 'M150 180C100 188 60 216 48 292C36 380 34 500 28 620H78C88 480 92 380 112 296C146 262 186 244 206 200z');
  path(g, kd, 'M206 192C250 204 266 230 278 290C290 380 292 500 300 620H238C238 500 236 380 226 300C216 262 206 230 206 192z'); g.globalAlpha = .55; path(g, kl, 'M112 194C76 212 60 246 54 300C46 380 42 470 40 560C60 480 66 400 78 330C86 270 96 230 112 194z'); g.globalAlpha = 1;
  line(g, t, 5, 'M126 300C160 270 200 250 214 206M126 300C108 380 104 500 96 616'); line(g, tint(k, .75), 5, 'M66 330C58 420 56 520 50 616M254 320C264 420 266 520 272 616');
  // sleeves and hands
  path(g, u, 'M96 300C90 356 104 410 134 424L152 398C132 380 124 340 128 296z'); path(g, ud, 'M226 300C232 356 216 410 188 424L170 398C190 380 198 340 194 296z'); path(g, t, 'M128 426L148 392L158 402L140 434zM194 426L174 392L164 402L182 434z');
  path(g, s, 'M138 418C142 396 156 392 168 398C182 400 188 412 180 424C170 436 146 436 138 418z'); line(g, sd, 3, 'M152 400Q148 414 156 428M164 400Q160 414 168 428');
  if (o.holds === 'candle') { path(g, '#efe2bd', 'M152 400V340Q160 336 168 340V400z'); box(g, '#b99c6b', 162, 340, 6, 60); line(g, '#2a1a12', 2.5, 'M160 340v-8'); path(g, '#f7c65c', 'M160 304Q174 326 160 336Q146 326 160 304z'); path(g, '#fff6d8', 'M160 316Q167 328 160 334Q153 328 160 316z'); path(g, s, 'M142 410C146 394 172 392 178 404C182 420 150 426 142 410z'); }
  if (o.holds === 'sword' || o.holds === 'bloodsword') { path(g, '#9aa5a8', 'M152 440H170L168 604L161 618L154 604z'); path(g, '#6a7478', 'M161 440H170L168 604L161 618z'); if (o.holds === 'bloodsword') path(g, '#8e1d22', 'M153 500q9 10 16-4L168 604L161 618L154 604z'); box(g, '#b98a48', 132, 430, 58, 11); box(g, '#3c2618', 154, 396, 14, 36); oval(g, '#b98a48', 161, 392, 12, 9); path(g, s, 'M142 416C146 402 172 400 178 410C180 424 150 432 142 416z'); }
  if (o.holds === 'staff') { line(g, '#4a3322', 12, 'M206 620Q214 420 206 250'); line(g, '#86623f', 4, 'M203 616Q211 420 203 254'); path(g, s, 'M190 400C196 386 220 388 222 402C222 418 194 420 190 400z'); }
  if (o.holds === 'crown') { crown(g, 160, 398, .8); path(g, s, 'M130 416C134 402 146 402 150 412C148 426 132 428 130 416zM172 412C178 402 190 404 192 416C188 428 174 426 172 412z'); }
  // neck, collar, brooch
  path(g, sd, 'M136 146H184V204Q160 224 136 204z'); path(g, tint(u, .8), 'M122 200C128 184 138 180 138 190Q160 214 182 190C182 180 192 184 198 200C188 230 134 230 122 200z'); line(g, t, 4, 'M126 206Q160 238 194 206');
  g.strokeStyle = t; g.lineWidth = 7; g.beginPath(); g.arc(212, 212, 14, .9, 6.6); g.stroke(); line(g, tint(t, 1.25), 4, 'M196 226L232 196'); oval(g, t, 222, 224, 5); oval(g, t, 225, 214, 5);
  if (o.veil) { // a dark, empty hood
    path(g, k, 'M160 14C96 14 82 84 88 144C92 180 106 206 130 218H190C214 206 228 180 232 144C238 84 224 14 160 14z'); path(g, '#0b1013', 'M160 48C120 50 106 90 110 128C114 170 138 196 160 198S206 170 210 128C214 90 200 50 160 48z'); g.globalAlpha = .5; oval(g, '#24323a', 160, 120, 30, 44); g.globalAlpha = 1; line(g, kl, 3, 'M150 18C110 24 94 70 94 130'); return;
  }
  // head
  oval(g, sd, 106, 112, 9, 15); oval(g, sd, 214, 112, 9, 15); path(g, s, 'M108 92C106 44 214 44 212 92C214 134 190 174 160 174S106 134 108 92z'); path(g, sd, 'M176 60C206 62 214 78 212 92C214 134 190 174 160 174C188 158 198 128 194 96C192 80 186 68 176 60z');
  g.globalAlpha = .5; path(g, sl, 'M118 84C118 66 136 58 150 58C132 70 124 92 124 118C118 106 116 96 118 84z'); if (!o.eerie) { oval(g, '#b8453c', 128, 126, 11, 7); oval(g, '#b8453c', 190, 126, 9, 7); } g.globalAlpha = 1;
  // features
  for (const x of [138, 182]) { oval(g, o.eerie ? '#d9e4dc' : '#f4ecdc', x, 106, 10.5, 6.6); if (!o.blank) { oval(g, o.eyes || '#3d2f22', x + 1, 106, 5.6, 6.2); oval(g, '#0f0808', x + 1, 106, 2.8); } oval(g, '#fff', x - 1, 103.5, 1.6); line(g, '#2a1613', 3.4, `M${x - 12} 105Q${x} 94 ${x + 12} 104`); line(g, sd, 2, `M${x - 9} 113Q${x} 117 ${x + 9} 113`); }
  line(g, hd, 5.5, o.sad ? 'M124 92Q136 82 150 82M170 82Q184 82 196 92' : o.stern ? 'M122 84Q138 82 152 92M168 92Q182 82 198 84' : 'M123 88Q136 80 151 86M169 86Q184 80 197 88');
  line(g, sd, 3.6, o.eerie ? 'M163 104C168 122 176 130 170 138Q160 142 152 134' : 'M163 106C166 120 172 128 168 133Q160 138 153 133'); line(g, sl, 3, 'M157 108V126'); line(g, '#7c2b2a', 4, o.sad ? 'M145 152Q160 146 175 152' : 'M144 149Q160 154 176 149'); g.globalAlpha = .6; line(g, '#b4574c', 4, 'M151 155Q160 158 169 155'); g.globalAlpha = 1;
  if (o.age || o.eerie) line(g, sd, o.eerie ? 3 : 2, 'M132 72Q160 66 188 72M136 64Q160 59 184 64M144 134Q136 142 138 150M176 134Q184 142 182 150M122 116L114 120M198 116L206 120');
  if (o.eerie) line(g, h, 2, 'M140 160l-6 22M148 164l-3 26M158 166v28M168 165l4 26M178 160l7 22M150 144l-12 6M170 144l12 6'); // "your beards forbid me"
  if (o.beard === 'full') { path(g, h, 'M107 104C112 126 126 138 142 136Q160 128 178 136C194 138 208 126 213 104C216 150 196 206 160 210S104 150 107 104z'); path(g, hd, 'M178 136C194 138 208 126 213 104C216 150 196 206 160 210C184 190 190 160 178 136z'); line(g, hl, 2.5, 'M128 150Q136 180 152 198M142 158Q148 182 158 200'); line(g, '#6d2726', 4, 'M148 151Q160 147 172 151'); }
  if (o.beard === 'forked') { path(g, h, 'M107 104C112 126 126 138 142 136Q160 128 178 136C194 138 208 126 213 104C218 160 204 214 186 246Q172 220 160 212Q148 220 134 246C116 214 102 160 107 104z'); path(g, hd, 'M178 136C194 138 208 126 213 104C218 160 204 214 186 246Q172 220 160 212C184 190 190 160 178 136z'); line(g, hl, 2.5, 'M128 150Q132 200 138 226M182 160Q186 200 184 230'); line(g, '#6d2726', 4, 'M148 151Q160 147 172 151'); }
  if (o.beard === 'moustache') path(g, h, 'M160 138C148 132 136 142 126 160C140 158 152 150 160 145C168 150 180 158 194 160C184 142 172 132 160 138z');
  if (o.beard === 'short') { g.globalAlpha = .8; path(g, h, 'M108 108C114 130 126 140 144 138Q160 132 176 138C194 140 206 130 212 108C212 146 192 182 160 184S108 146 108 108z'); g.globalAlpha = 1; line(g, '#6d2726', 4, 'M148 151Q160 148 172 151'); }
  // hair in front
  const cap = 'M103 108C92 40 124 28 160 28S228 40 217 108C212 92 208 78 196 70C176 78 140 78 124 70C112 78 108 92 103 108z';
  if (st === 'tonsure') { path(g, h, 'M102 112C92 80 98 62 110 56C108 74 112 86 112 104zM218 112C228 80 222 62 210 56C212 74 208 86 208 104z'); path(g, h, 'M110 62Q160 78 210 62Q200 54 160 60Q120 54 110 62z'); }
  if (st === 'bald') path(g, h, 'M102 118C90 84 96 70 108 62C106 80 112 90 112 110zM218 118C230 84 224 70 212 62C214 80 208 90 208 110z');
  if (st === 'short') { path(g, h, cap); line(g, hl, 3, 'M120 56Q140 38 168 38M112 78Q116 58 128 50'); }
  if (st === 'long' || st === 'wild') { path(g, h, 'M160 28C112 26 94 60 98 116C92 170 88 210 100 250C116 220 112 170 114 120C116 90 140 78 158 44C172 78 204 90 206 120C208 170 204 220 220 250C232 210 228 170 222 116C226 60 208 26 160 28z'); line(g, hl, 3, 'M150 36C118 44 106 80 106 120C102 170 98 200 102 232M172 40C196 54 210 80 212 116'); }
  if (st === 'curls') { const q = [[112, 82, 18], [120, 58, 20], [142, 42, 21], [166, 38, 21], [190, 48, 20], [206, 68, 18], [210, 90, 14], [108, 102, 13]]; for (const [x, y, z] of q) oval(g, h, x, y, z); for (const [x, y, z] of q) { g.globalAlpha = .5; line(g, hl, 2.6, `M${x - z * .5} ${y}a${z * .5} ${z * .5} 0 0 1 ${z * .7} ${-z * .5}`); g.globalAlpha = 1; } }
  if (st === 'braids' && o.hat === 'veil') path(g, h, cap);
  else if (st === 'braids') { path(g, h, cap); line(g, hd, 2.5, 'M160 30V72'); for (const x of [102, 218]) for (let i = 0; i < 11; i++) oval(g, i % 2 ? h : tint(h, .85), x + (i % 2 ? 4 : -4), 118 + i * 17, 11, 11); for (const x of [102, 218]) oval(g, t, x, 306, 8, 6); line(g, hl, 3, 'M122 58Q136 40 154 38'); }
  if (st === 'hood') { path(g, k, 'M160 14C96 14 82 84 88 144C92 180 106 200 126 212C106 170 102 120 110 92C118 62 140 54 160 54S202 62 210 92C218 120 214 170 194 212C214 200 228 180 232 144C238 84 224 14 160 14z'); path(g, kd, 'M168 14C224 16 238 84 232 144C228 180 214 200 194 212C214 170 218 120 210 92C204 70 192 60 178 56C186 40 180 24 168 14z'); path(g, h, 'M112 94C118 66 140 56 160 56S202 66 208 94C194 74 180 70 160 72S126 74 112 94z'); line(g, kl, 3, 'M150 18C110 24 94 70 94 130'); }
  if (o.hat === 'veil') { path(g, '#d9cfb8', 'M160 22C102 22 92 80 98 150C108 120 108 92 122 74C140 62 180 62 198 74C212 92 212 120 222 150C228 80 218 22 160 22z'); path(g, '#a99e86', 'M176 23C218 28 228 84 222 150C212 120 212 92 198 74C196 52 190 36 176 23z'); line(g, t, 6, 'M106 82Q124 60 160 60T214 82'); }
  if (o.hat === 'helm') { path(g, '#5c676d', 'M100 92C100 50 134 16 160 4C186 16 220 50 220 92C190 80 130 80 100 92z'); path(g, '#96a3a7', 'M102 90C104 50 136 18 160 6C140 36 130 60 130 82z'); path(g, '#434c52', 'M100 82H220V96H100zM153 92H167V130Q160 136 153 130z'); for (let i = 0; i < 6; i++) oval(g, '#c99f58', 110 + i * 20, 89, 3); }
  if (o.hat === 'cap') { path(g, kd, 'M100 80C92 30 228 30 220 80Q160 58 100 80z'); path(g, k, 'M102 76C98 34 150 32 176 40C146 44 128 56 124 70z'); path(g, tint('#8a7458', .9), 'M98 84Q160 58 222 84L222 70Q160 44 98 70z'); for (let i = 0; i < 12; i++) line(g, '#5a4934', 3, `M${102 + i * 10.5} ${80 - Math.sin(i / 11 * 3.14) * 18}l3-12`); }
  if (o.hat === 'crown') crown(g, 160, 62, 1);
}
function crown(g, x, y, s) { g.save(); g.translate(x, y); g.scale(s, s); path(g, '#c99a44', 'M-59 16Q0-14 59 16V-10Q0-42-59-10z'); path(g, '#8a6424', 'M12 0Q42 4 59 16V-10Q42-22 12-25z'); line(g, '#f0d08a', 3, 'M-57-8Q0-39 57-8M-57 12Q0-17 57 12'); for (let i = -4; i < 5; i++) oval(g, '#8a6424', i * 12, -13 + i * i * .9, 3); g.restore(); }
export function paintFigure(look, scale = 1.3) {
  const [c, g] = canvas(FIG_W, FIG_H, scale);
  drawFigure(g, look);
  brush(c, g, FIG_W, FIG_H, [[900, 20, 6, .2], [1500, 9, 2.6, .28]], 13);
  return c;
}
export function paintPortrait(target, look, wide = false) {
  const g = target.getContext('2d'), w = target.width, h = target.height;
  g.clearRect(0, 0, w, h);
  const src = paintFigure(look, 2), sw = wide ? 320 : 216, sh = sw * h / w;
  g.drawImage(src, (160 - sw / 2) * 2, 0, sw * 2, sh * 2, 0, 0, w, h);
}
