// All the artwork. Everything is painted onto canvases, then given to Three.js as textures.
// Rooms are 1700 x 1000. Figures are 320 x 620, with the face centred near (160, 104).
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

/* ---------- room one: the Capulet tomb ---------- */
function tomb(g) {
  const r = random(11);
  stones(g, r, 0, 0, 1700, 800, '#6a5a58', '#2c2128', '#a08c7e');
  // three alcoves with vaulting ribs
  for (const [x, w] of [[330, 330], [870, 470], [1400, 330]]) {
    const a = x - w / 2, b = x + w / 2;
    path(g, '#8f7c70', `M${a - 34} 800V430C${a - 30} 250 ${x - 40} 130 ${x} 90C${x + 40} 130 ${b + 30} 250 ${b + 34} 430V800z`);
    path(g, '#5b4a4a', `M${a - 12} 800V432C${a - 8} 268 ${x - 30} 160 ${x} 122C${x + 30} 160 ${b + 8} 268 ${b + 12} 432V800z`);
    path(g, fade(g, 0, 120, 0, 800, '#1d151d', '#3a2a30'), `M${a} 800V434C${a + 4} 280 ${x - 24} 180 ${x} 146C${x + 24} 180 ${b - 4} 280 ${b} 434V800z`);
    line(g, '#b8a48e', 4, `M${a - 30} 780V430C${a - 26} 255 ${x - 40} 138 ${x} 98`);
  }
  // stairs up to the churchyard, with grey morning coming down
  path(g, '#3f5560', 'M0 170C90 170 190 250 196 400V800H0z');
  path(g, fade(g, 0, 180, 0, 640, '#c3d0c8', '#61777c'), 'M0 200C70 205 152 270 158 400V560H0z');
  for (let i = 0; i < 60; i++) { const v = r(); oval(g, i % 3 ? '#223a35' : '#34524a', 100 + (r() - .5) * (30 + v * 90), 240 + v * 220, 20, 11, r() * 3); }
  path(g, '#26343a', 'M96 230C86 300 104 330 90 420L100 560H112C104 450 118 330 104 236zM98 330C70 320 52 290 40 296C58 306 74 340 96 350zM102 300C126 290 132 262 146 262C138 280 132 310 104 320z');
  for (let i = 0; i < 7; i++) { box(g, '#9fa39a', 0, 540 + i * 40, 176 + i * 20, 12); box(g, '#5d5b5c', 0, 552 + i * 40, 176 + i * 20, 30); }
  flags(g, r, 800, '#6b5953', '#2a1d22', '#1f151a');
  // old tombs in the wall
  for (const x of [225, 1305]) { box(g, '#8a776a', x, 560, 210, 34); box(g, '#5d4c4b', x + 10, 594, 190, 206); line(g, '#a8937f', 3, `M${x + 30} 620h150v150h-150z`); path(g, '#a8937f', `M${x + 70} 640h70v44q0 40-35 58q-35-18-35-58z`); path(g, '#7a3038', `M${x + 78} 648h54v36q0 32-27 48q-27-16-27-48z`); path(g, '#d1ab62', `M${x + 86} 690q2-28 19-28t19 28h8v8h-54v-8z`); line(g, '#d1ab62', 4, `M${x + 92} 708h26`); }
  // weeping angel
  path(g, '#a7988a', 'M870 230C850 230 842 250 846 268C826 278 812 310 812 360L796 560H944L928 360C928 310 914 278 894 268C898 250 890 230 870 230z');
  path(g, '#77686a', 'M874 232C892 234 898 250 894 268C914 278 928 310 928 360L944 560H892C900 440 896 320 874 232z');
  path(g, '#c0b09c', 'M826 290C760 230 748 340 756 500C780 440 800 400 816 380z'); path(g, '#8a7a76', 'M914 290C980 230 992 340 984 500C960 440 940 400 924 380z');
  line(g, '#5c4d50', 4, 'M850 300C846 380 836 460 830 550M884 300C890 390 900 470 906 550M868 320V550');
  path(g, '#c9bba6', 'M842 318C856 306 876 306 890 318L880 334H852z');
  // the bier, two covered figures side by side. Kept plain on purpose.
  shade(g, 870, 846, 350, 34, .6);
  box(g, '#a8947e', 560, 690, 620, 30); box(g, '#7a6760', 580, 720, 580, 122); box(g, '#5c4a4b', 580, 806, 580, 40); box(g, '#b5a088', 552, 684, 636, 10);
  for (let i = 0; i < 5; i++) { path(g, '#54434a', `M${604 + i * 112} 800V756a40 40 0 0 1 80 0V800z`); line(g, '#a08b78', 3, `M${604 + i * 112} 800V756a40 40 0 0 1 80 0V800`); }
  path(g, '#7d2430', 'M610 690C612 634 640 612 680 616C730 622 770 600 850 612C950 622 1030 616 1096 640C1130 652 1136 676 1138 690z');
  path(g, '#4f1722', 'M700 690C760 650 900 648 1138 690z');
  path(g, '#eee3cf', 'M590 690C592 640 612 606 650 604C684 604 690 632 720 634C800 628 880 634 960 640C1010 634 1024 616 1046 622C1070 632 1076 668 1082 690L1090 740C1070 752 1052 728 1030 742C1000 754 980 730 950 742C900 756 860 730 810 744C760 754 730 730 690 744C650 752 620 734 584 742z');
  path(g, '#b9a593', 'M700 690C790 664 900 668 1082 690L1090 740C1070 752 1052 728 1030 742C1000 754 980 730 950 742C900 756 860 730 810 744C770 752 740 734 700 742z');
  line(g, '#a18c7e', 3, 'M640 616C630 650 640 690 632 736M760 640C750 680 770 700 756 738M880 640C890 680 876 700 890 738M1000 640C990 680 1010 700 1000 738');
  // flowers Paris brought
  const petals = ['#c43c4b', '#e9a9a2', '#efe0c4', '#a72c44'];
  for (let i = 0; i < 46; i++) { const x = 560 + r() * 250, y = 852 + r() * 58; line(g, '#4e6238', 3, `M${x} ${y}q8 8 20 6`); for (let k = 0; k < 5; k++) oval(g, petals[i % 4], x + Math.cos(k * 1.26) * 6, y + Math.sin(k * 1.26) * 4, 5, 4); oval(g, '#e8c46a', x, y, 3); }
  // cup, on the step
  shade(g, 1080, 888, 44, 9); path(g, '#c79a4a', 'M1040 806C1042 850 1066 862 1078 862V876C1062 878 1054 882 1052 888H1110C1108 882 1100 878 1086 876V862C1100 862 1122 850 1122 806z');
  path(g, '#7d5524', 'M1084 806C1086 840 1088 862 1086 876C1100 878 1108 882 1110 888H1080V862C1100 862 1122 850 1122 806z'); oval(g, '#3a1a1c', 1081, 806, 41, 9); line(g, '#f2d58d', 3, 'M1040 806a41 9 0 0 1 82 0M1050 822c4 18 10 26 18 32');
  // ring
  shade(g, 938, 910, 26, 6); g.save(); g.translate(936, 900); g.scale(1, .5); line(g, '#e0b255', 7, 'M-20 0a20 20 0 1 0 40 0a20 20 0 1 0-40 0'); g.restore(); oval(g, '#d83c4c', 936, 889, 8, 7); oval(g, '#ffd6cf', 933, 886, 2.5);
  // mattock and spade
  line(g, '#6c4b30', 13, 'M1200 850L1246 470'); path(g, '#8d9696', 'M1196 480C1220 452 1270 446 1312 474C1280 474 1262 480 1250 492L1236 490C1222 480 1210 478 1196 480z');
  line(g, '#7d5a3a', 12, 'M1252 850L1276 520'); path(g, '#7a8486', 'M1232 780L1276 784L1266 860Q1250 880 1236 858z');
  // candle stand
  for (const x of [560, 1190]) { line(g, '#2c2024', 9, `M${x} 690V560`); line(g, '#4b3838', 6, `M${x - 34} 566Q${x} 596 ${x + 34} 566`); for (const d of [-34, 0, 34]) candle(g, x + d, 562, 40 + (d ? 0 : 16), 13); }
  for (const [x, h] of [[232, 34], [258, 52], [284, 28]]) candle(g, x, 562, h, 18);
}

/* ---------- room two: Friar Laurence's cell ---------- */
function cell(g) {
  const r = random(23);
  box(g, '#a58a6b', 0, 0, 1700, 800);
  for (let i = 0; i < 160; i++) { g.globalAlpha = .1; oval(g, r() > .5 ? '#d9bf94' : '#5a4030', r() * 1700, r() * 800, 40 + r() * 100, 16 + r() * 40, r() * 3); } g.globalAlpha = 1;
  stones(g, r, 0, 640, 1700, 806, '#84695a', '#40302c', '#bfa384');
  for (let i = 0; i < 9; i++) { const x = i * 210 - 10; path(g, '#4c3324', `M${x} 0H${x + 54}V84H${x}z`); box(g, '#6f4d35', x, 0, 15, 84); } box(g, '#4c3324', 0, 76, 1700, 30); box(g, '#7a563a', 0, 76, 1700, 7);
  // window over the garden
  path(g, '#5d463a', 'M96 560V300C96 190 176 150 230 150S364 190 364 300V560z');
  path(g, fade(g, 0, 170, 0, 540, '#7fa0a6', '#d3c9a8', '#8e9c74'), 'M120 540V304C120 214 184 176 230 176S340 214 340 304V540z');
  path(g, '#5c7358', 'M120 540V440C150 420 166 450 190 430C214 404 240 440 268 428C300 412 316 436 340 424V540z'); path(g, '#3b523f', 'M120 540V490C160 470 210 500 250 482C290 470 312 490 340 480V540z');
  path(g, '#2f4538', 'M286 480C276 420 280 330 294 290C308 330 314 420 304 480z');
  for (const [x, d] of [[34, 1], [346, -1]]) { path(g, '#5a3c2a', `M${x} ${d > 0 ? 250 : 236}h80v${d > 0 ? 286 : 300}h-80z`); for (let i = 0; i < 3; i++) box(g, i % 2 ? '#7a553a' : '#6b4830', x + 5 + i * 25, 256, 21, 276); box(g, '#38261d', x, 300, 80, 12); box(g, '#38261d', x, 470, 80, 12); }
  box(g, '#c2a583', 84, 540, 292, 26);
  for (const [x, c] of [[130, '#a34e3a'], [300, '#8c5a3c']]) { path(g, c, `M${x} 496h50l-8 46h-34z`); for (let k = 0; k < 9; k++) oval(g, k % 2 ? '#56703f' : '#7e9650', x + 25 + (k - 4) * 6, 486 - (k % 3) * 9, 10, 5, k); }
  flags(g, r, 806, '#8e6d52', '#33211d', '#2b1b18');
  // shelves of jars
  path(g, '#4e3324', 'M640 170H1090V560H640z'); path(g, '#2e1c17', 'M656 186H1074V544H656z');
  const glaze = ['#3f6a94', '#b9793a', '#4f7d5c', '#8a4550', '#3d5f86', '#c09a45'];
  [300, 420, 540].forEach((y, row) => {
    box(g, '#7d583b', 650, y, 430, 14); box(g, '#3c261c', 650, y + 14, 430, 6);
    for (let x = 672, i = row * 2; x < 1050; i++) { const w = 36 + r() * 18, h = 56 + r() * 34, c = glaze[i % 6], t = y - h;
      const jar = (l, q) => `M${x + w * l} ${t}H${x + w * q}Q${x + w * (q > .9 ? .8 : q)} ${y - h * .5} ${x + w * q} ${y}H${x + w * l}Q${x + w * (l < .1 ? .2 : l)} ${y - h * .5} ${x + w * l} ${t}z`;
      path(g, '#e8dcc0', jar(0, 1)); path(g, '#b7a88c', jar(.68, 1)); box(g, c, x + 2, t + 6, w - 4, 6); box(g, c, x + 2, y - 11, w - 4, 6);
      path(g, '#f7edd2', `M${x + w * .1} ${y - h * .6}q${w * .4} -9 ${w * .8} 0v${h * .24}q${-w * .4} -9 ${-w * .8} 0z`); line(g, c, 2.4, `M${x + w * .1} ${y - h * .6}q${w * .4} -9 ${w * .8} 0M${x + w * .1} ${y - h * .36}q${w * .4} -9 ${w * .8} 0M${x + w * .26} ${y - h * .48}q${w * .24} -6 ${w * .48} 0`);
      path(g, '#e3cf9f', `M${x - 4} ${t + 5}Q${x + w / 2} ${t - 15} ${x + w + 4} ${t + 5}l-3 6q${-w / 2} -7 ${-w - 2} 0z`); line(g, '#8a5a34', 2.4, `M${x - 1} ${t + 3}q${w / 2} -6 ${w + 2} 0`); x += w + 12 + r() * 10; }
  });
  // drying herbs
  for (let i = 0; i < 12; i++) { const x = 440 + i * 108 + r() * 20, c = ['#6f7f46', '#8a7a48', '#7c5a6c', '#55703f'][i % 4]; line(g, '#3a2a20', 3, `M${x} 100v28`); for (let k = 0; k < 17; k++) { const a = (k - 8) * .11; line(g, k % 3 ? c : '#b9a35e', 5, `M${x} 122q${a * 40} 34 ${a * 78} ${64 + r() * 34}`); } }
  // cross
  path(g, '#4a2f22', 'M1206 236h22v52h44v22h-44v110h-22V310h-44v-22h44z'); line(g, '#8b6546', 3, 'M1208 238v180M1164 290h42');
  // table, herbal, pestle, skull
  shade(g, 880, 900, 290, 26, .5);
  box(g, '#5a3c29', 640, 700, 32, 200); box(g, '#5a3c29', 1088, 700, 32, 200); path(g, '#a87c50', 'M600 640H1160L1180 676H580z'); box(g, '#6a452d', 580, 676, 600, 30); line(g, '#cfa470', 3, 'M604 643H1156');
  path(g, '#5b2a22', 'M664 648L690 594H880L900 648z'); path(g, '#f0e3c0', 'M676 640L698 590Q750 574 784 594L782 642Q730 624 676 640z'); path(g, '#d8c69c', 'M784 594Q820 574 868 590L888 640Q830 624 782 642z');
  for (let i = 0; i < 5; i++) line(g, '#7a6446', 2, `M${702 - i * 4} ${602 + i * 7}q36-10 70 0`); path(g, '#8e4a5c', 'M826 594q12-8 18 4q12 4 4 14q-2 12-14 8q-14 2-12-10q-6-10 4-16z'); line(g, '#4e6a3e', 3, 'M836 612q4 14 0 22'); path(g, '#3b1b1a', 'M846 640l12-26l10 24z');
  path(g, '#b9ab97', 'M930 592h82q-2 50-26 54h-30q-24-4-26-54z'); path(g, '#7d6f64', 'M980 592h32q-2 50-26 54h-14z'); oval(g, '#54483f', 971, 592, 41, 9); line(g, '#d9c9ae', 12, 'M984 590L1016 536');
  path(g, '#e3d5b4', 'M1052 646C1050 636 1040 628 1042 608C1046 580 1112 580 1114 612C1114 628 1106 634 1104 646z'); oval(g, '#3a2722', 1062, 614, 8, 9); oval(g, '#3a2722', 1088, 614, 8, 9); path(g, '#3a2722', 'M1075 624l-4 9h8z');
  candle(g, 624, 646, 52, 20); candle(g, 1144, 646, 36, 20);
  // strongbox on its stand
  shade(g, 1330, 880, 130, 16); box(g, '#54382a', 1236, 748, 190, 26); box(g, '#3f281f', 1252, 774, 22, 104); box(g, '#3f281f', 1388, 774, 22, 104);
  path(g, '#6e4a30', 'M1244 640H1418V748H1244z'); path(g, '#8b6242', 'M1244 640Q1250 596 1290 592H1372Q1412 596 1418 640z'); for (const x of [1262, 1384]) { box(g, '#39343a', x, 594, 16, 154); box(g, '#7d7a80', x, 594, 4, 154); } box(g, '#39343a', 1244, 636, 174, 9);
  oval(g, '#c79a4a', 1331, 688, 30); oval(g, '#6e4c1f', 1331, 688, 22); box(g, '#f0dfb3', 1316, 677, 13, 22); box(g, '#f0dfb3', 1333, 677, 13, 22);
  // osier basket
  shade(g, 1560, 880, 100, 16); path(g, '#a67c4a', 'M1474 780H1646L1622 880H1498z'); line(g, '#6d4b2a', 5, 'M1478 800H1642M1484 824H1636M1490 850H1628M1500 782l14 96M1540 782l6 96M1580 782l-4 96M1620 782l-14 96'); line(g, '#8c643a', 11, 'M1490 780C1500 660 1620 660 1630 780');
  for (let i = 0; i < 34; i++) { const x = 1488 + r() * 144, y = 742 + r() * 40; oval(g, ['#5c7a48', '#8fa25c', '#75507e', '#c9a4c0', '#e6d9a6'][i % 5], x, y, 13, 7, r() * 3); }
  // cot in the corner
  path(g, '#6b4a36', 'M1500 560h200v90h-200z'); path(g, '#c9b795', 'M1500 556q60-30 200-16v70h-200z'); path(g, '#8b7c74', 'M1500 600h200v40h-200z');
}

/* ---------- room three: Juliet's chamber ---------- */
function chamber(g) {
  const r = random(37);
  box(g, '#7d2f35', 0, 0, 1700, 800);
  g.globalAlpha = .5; for (let y = 60; y < 700; y += 92) for (let x = (y / 92 % 2 | 0) * 60 + 20; x < 1700; x += 120) { path(g, '#a9493f', `M${x} ${y - 30}q22 14 16 34q-4 18-16 26q-12-8-16-26q-6-20 16-34z`); path(g, '#c98a53', `M${x} ${y - 14}q8 8 5 18l-5 9l-5-9q-3-10 5-18z`); } g.globalAlpha = 1;
  box(g, '#4c2a22', 0, 640, 1700, 164); for (let x = 0; x < 1700; x += 130) { box(g, '#6d4030', x + 8, 656, 112, 130); line(g, '#a86f48', 3, `M${x + 10} 786V658h108`); } box(g, '#8f5e3e', 0, 632, 1700, 14); box(g, '#5a3024', 0, 0, 1700, 34); line(g, '#c98a53', 7, 'M0 44H1700'); line(g, '#d8a865', 6, 'M0 618H1700'); for (let x = 4; x < 1700; x += 13) line(g, x % 2 ? '#c98a53' : '#a3503f', 5, `M${x} 620v20`);
  // balcony arch, moon, orchard
  path(g, '#c6ad90', 'M20 806V330C20 150 150 90 262 90S504 150 504 330V806z'); path(g, '#8e7566', 'M262 90C374 90 504 150 504 330V806H470V336C470 180 370 120 262 118z');
  path(g, fade(g, 0, 120, 0, 700, '#16304a', '#44748a', '#c2b595'), 'M54 806V336C54 180 160 124 262 124S470 180 470 336V806z');
  for (let i = 0; i < 40; i++) { const x = 80 + r() * 370, y = 170 + r() * 220; oval(g, '#e9efe0', x, y, r() < .2 ? 2.6 : 1.4); }
  oval(g, '#dfe8d0', 352, 252, 42); oval(g, '#bac9b8', 366, 242, 9); oval(g, '#c6d2be', 340, 266, 7);
  path(g, '#40646a', 'M54 560C90 520 120 540 150 516C190 490 220 530 260 520C310 500 340 530 380 512C420 500 440 520 470 516V806H54z');
  path(g, '#6f6a66', 'M54 600H470V640H54z'); for (let x = 54; x < 470; x += 52) box(g, '#8f8980', x, 588, 34, 14);
  path(g, '#234640', 'M54 700C80 610 130 640 150 660C170 600 230 610 250 660C280 620 330 620 350 668C390 620 440 630 470 690V806H54z'); path(g, '#173330', 'M54 806V360C80 380 104 430 98 500C120 540 112 620 90 660L84 806z');
  for (let i = 0; i < 30; i++) oval(g, i % 3 ? '#c9584f' : '#e8b0a0', 70 + r() * 390, 650 + r() * 60, 5);
  box(g, '#d9c4a5', 40, 694, 444, 20); for (let i = 0; i < 9; i++) path(g, '#c9b192', `M${62 + i * 47} 714h26q-10 16-4 32q8 24-4 44h-10q-12-20-4-44q6-16-4-32z`); box(g, '#ad957c', 40, 788, 444, 20);
  for (const [x, w] of [[0, 62], [464, 78]]) { box(g, '#5a3a28', x, 150, w, 666); for (let k = 0; k < 3; k++) box(g, k % 2 ? '#8a6243' : '#7a5439', x + 5 + k * (w - 6) / 3, 158, (w - 18) / 3, 650); for (const y of [230, 480, 720]) { box(g, '#38261d', x, y, w, 14); oval(g, '#9a8468', x + w / 2, y + 7, 4); } }
  flags(g, r, 806, '#8a5540', '#301a1b', '#2a1516');
  path(g, '#8e2f34', 'M560 850H1240L1330 960H500z'); path(g, '#c98a53', 'M584 862H1218L1284 944H556zM600 872L580 934H1258L1204 872z'); 
  // the bed
  shade(g, 1020, 880, 290, 24, .5);
  box(g, '#3d2019', 776, 130, 26, 730); box(g, '#3d2019', 1238, 130, 26, 730); box(g, '#6f3f2c', 776, 130, 7, 730); box(g, '#6f3f2c', 1238, 130, 7, 730);
  path(g, '#5a1c2a', 'M802 200H1238V620H802z'); line(g, '#7c2f3a', 8, 'M850 200V620M910 200V620M980 200V620M1060 200V620M1130 200V620M1190 200V620');
  path(g, '#6f4330', 'M850 620V500C860 440 960 430 1020 396C1080 430 1180 440 1190 500V620z'); path(g, '#9b6a45', 'M1020 416C1000 440 980 446 960 450Q1020 470 1080 450C1060 446 1040 440 1020 416z');
  path(g, '#efe3cb', 'M856 600C866 550 950 546 1010 566C1020 590 1016 610 1010 626H856z'); path(g, '#d2bfa4', 'M1030 600C1040 552 1130 546 1184 570C1192 594 1190 612 1186 626H1030z');
  path(g, '#e6d6ba', 'M802 640C880 606 1160 606 1238 640V700H802z'); path(g, '#9d3038', 'M802 676C900 640 1140 640 1238 676V850H802z'); path(g, '#6c1c2a', 'M1040 652C1120 650 1200 660 1238 676V850H1080C1060 780 1064 710 1040 652z'); line(g, '#d29a58', 6, 'M806 690C900 656 1140 656 1234 690'); line(g, '#701f2a', 5, 'M880 670C870 740 890 790 876 846M960 660C950 730 970 790 958 846M1140 664C1150 740 1130 790 1146 846');
  path(g, '#7a2433', 'M752 120H1288V200Q1262 236 1236 200Q1208 240 1178 200Q1148 240 1120 200Q1090 240 1062 200Q1032 240 1004 200Q974 240 946 200Q916 240 888 200Q858 240 830 200Q800 236 752 200z'); line(g, '#dba65c', 5, 'M752 200Q800 236 830 200Q858 240 888 200Q916 240 946 200Q974 240 1004 200Q1032 240 1062 200Q1090 240 1120 200Q1148 240 1178 200Q1208 240 1236 200Q1262 236 1288 200'); box(g, '#4a2219', 744, 104, 552, 24);
  path(g, '#8c2b38', 'M760 200C800 380 764 480 800 560C770 640 790 760 776 850H748C740 600 744 400 744 200z'); path(g, '#5f1a29', 'M1280 200C1240 380 1276 480 1240 560C1270 640 1250 760 1264 850H1292C1300 600 1296 400 1296 200z');
  // bedside candle
  box(g, '#5d3726', 1300, 640, 96, 14); box(g, '#432519', 1338, 654, 20, 80); candle(g, 1332, 640, 48, 18); candle(g, 1364, 640, 28, 18);
  // chest
  shade(g, 1400, 884, 150, 18, .55); path(g, '#6d4229', 'M1284 760H1520V880H1284z'); path(g, '#92603a', 'M1276 760C1280 706 1306 696 1330 696H1476C1500 696 1524 706 1528 760z'); path(g, '#4a2a1c', 'M1440 760H1520V880H1470z');
  for (const x of [1310, 1476]) { box(g, '#c4954c', x, 698, 16, 182); box(g, '#7e5a28', x + 11, 698, 5, 182); } box(g, '#c4954c', 1276, 754, 252, 10); path(g, '#d8ab5a', 'M1382 744h40v44q-20 16-40 0z'); oval(g, '#2b1610', 1402, 768, 6); box(g, '#2b1610', 1399, 768, 6, 14);
  // dressing table, mirror, mask
  path(g, '#6a3d2a', 'M1550 700H1700V726H1550z'); box(g, '#4b291d', 1566, 726, 20, 150); oval(g, '#c4954c', 1636, 540, 62, 88); oval(g, '#6c8a8c', 1636, 540, 50, 75); path(g, '#a9c0b8', 'M1604 586C1590 540 1604 490 1636 472C1620 510 1612 550 1604 586z'); box(g, '#8e6430', 1626, 624, 20, 78);
  path(g, '#e9d9b4', 'M1564 640C1564 604 1638 604 1638 640C1640 676 1622 704 1601 706C1580 704 1562 676 1564 640z'); path(g, '#c0a67c', 'M1612 614C1632 618 1638 628 1638 640C1640 676 1622 704 1601 706C1618 690 1624 650 1612 614z'); oval(g, '#2a1512', 1585, 646, 9, 5); oval(g, '#2a1512', 1617, 646, 9, 5); path(g, '#c0a67c', 'M1599 648l-5 20h13z'); line(g, '#9d3038', 4, 'M1588 684Q1601 690 1614 684'); line(g, '#c98a53', 4, 'M1568 626Q1601 600 1634 626'); line(g, '#9d3038', 5, 'M1564 646q-14 30-6 54M1638 646q14 30 8 54');
  candle(g, 1678, 700, 44, 18);
}

/* ---------- outside: the Capulet orchard at night ---------- */
export const COVERS = [90, 370, 640, 900, 1150, 1400, 1600];
function orchard(g) {
  const r = random(51);
  g.fillStyle = fade(g, 0, 0, 0, 640, '#1a2f4c', '#3f6a82', '#9db4a4'); g.fillRect(0, 0, 1700, 700);
  for (let i = 0; i < 110; i++) oval(g, '#e9efe0', r() * 1700, r() * 380, r() < .15 ? 2.6 : 1.3);
  oval(g, '#e3ead2', 300, 190, 62); oval(g, '#c0cdb8', 322, 176, 13); oval(g, '#c9d3bd', 282, 212, 10);
  path(g, '#456a72', 'M0 520C160 440 300 470 460 450S800 480 960 440S1300 470 1700 430V700H0z');
  for (const [x, h] of [[210, 250], [520, 210], [790, 260], [1040, 220]]) path(g, '#28484c', `M${x} ${600 - h}C${x + 34} ${650 - h} ${x + 40} 560 ${x + 26} 640H${x - 26}C${x - 40} 560 ${x - 34} ${650 - h} ${x} ${600 - h}z`);
  // garden wall
  stones(g, r, 0, 560, 1240, 790, '#7f7a72', '#3a3c42', '#b4ab98'); box(g, '#a59d8c', 0, 548, 1240, 20); box(g, '#5f5c5b', 0, 568, 1240, 8);
  for (let i = 0; i < 90; i++) oval(g, i % 3 ? '#33563f' : '#5d7d4c', r() * 1240, 560 + Math.pow(r(), 2) * 190, 16, 9, r() * 3);
  // the house, with Juliet's balcony
  stones(g, r, 1220, 60, 1700, 800, '#a3705c', '#5d3635', '#d09a78'); box(g, '#c9a184', 1206, 60, 20, 740); box(g, '#c9a184', 1200, 40, 500, 24);
  for (const [x, y] of [[1270, 190], [1290, 560]]) { path(g, '#4a2a2a', `M${x} ${y + 120}V${y + 30}a34 34 0 0 1 68 0v90z`); path(g, '#e8b060', `M${x + 8} ${y + 114}V${y + 32}a26 26 0 0 1 52 0v82z`); g.save(); g.clip(new Path2D(`M${x + 8} ${y + 114}V${y + 32}a26 26 0 0 1 52 0v82z`)); for (let k = -8; k < 14; k++) line(g, '#5b3a2c', 2.2, `M${x + k * 11} ${y}l70 118M${x + k * 11 + 60} ${y}l-70 118`); g.restore(); }
  path(g, '#d8b897', 'M1450 440V240C1450 130 1660 130 1660 240V440z'); path(g, '#f0bf6e', 'M1472 440V246C1472 160 1638 160 1638 246V440z'); for (const x of [1424, 1642]) { box(g, '#5a3c2a', x, 226, 44, 190); box(g, '#7a553a', x + 4, 232, 16, 178); box(g, '#7a553a', x + 24, 232, 16, 178); box(g, '#38261d', x, 262, 44, 9); box(g, '#38261d', x, 370, 44, 9); }
  box(g, '#dcc6a6', 1420, 392, 270, 16); for (let i = 0; i < 9; i++) path(g, '#c9b192', `M${1430 + i * 29} 408h18q-8 12-3 24q6 16-3 28h-6q-9-12-3-28q5-12-3-24z`); box(g, '#dcc6a6', 1410, 458, 290, 20); path(g, '#8c6f5c', 'M1430 478h40l-14 50h-20zM1650 478h40l-10 50h-18z');
  g.fillStyle = fade(g, 0, 780, 0, 1000, '#5d7250', '#1c2c2a'); g.fillRect(0, 786, 1700, 214);
  for (let i = 0; i < 500; i++) { const x = r() * 1700, y = 800 + r() * 200; line(g, r() > .5 ? '#7f9360' : '#344a38', 3, `M${x} ${y}q3-10 ${r() * 10 - 5}-16`); }
  path(g, '#a59a7c', 'M0 880C400 850 900 900 1700 862V900C900 940 400 890 0 922z');
  // fruit trees behind the hiding places
  for (const x of COVERS.slice(1, 6)) {
    path(g, '#4d382e', `M${x - 16} 850C${x - 6} 740 ${x - 22} 640 ${x - 8} 520H${x + 14}C${x + 10} 640 ${x + 26} 740 ${x + 30} 850z`); line(g, '#7a5a44', 5, `M${x - 8} 840C${x + 2} 740 ${x - 12} 640 ${x} 530`); line(g, '#4d382e', 13, `M${x} 600Q${x - 40} 540 ${x - 60} 480M${x + 6} 580Q${x + 50} 520 ${x + 62} 470`);
    for (let i = 0; i < 46; i++) { const a = r() * 6.3, d = Math.sqrt(r()) * 104; oval(g, ['#2c4a38', '#3f6446', '#567a50', '#35573f'][i % 4], x + Math.cos(a) * d, 440 + Math.sin(a) * d * .78, 32, 24, r() * 3); }
    for (let i = 0; i < 11; i++) { const a = r() * 6.3, d = r() * 96; const px = x + Math.cos(a) * d, py = 445 + Math.sin(a) * d * .75; oval(g, '#b02a34', px, py, 10); path(g, '#8a1f2c', `M${px - 5} ${py + 8}l-1 7l6-3l6 3l-1-7z`); oval(g, '#e0696a', px - 3, py - 3, 3); }
  }
}
// bushes, painted on their own so that a runner can crouch behind them
export function paintCovers() {
  const [c, g] = canvas(ROOM_W, ROOM_H, 1.25), r = random(9);
  // the rope ladder, which was not there on Sunday
  line(g, '#d8c69a', 6, 'M1574 470C1570 600 1580 700 1574 830M1618 470C1622 600 1612 700 1618 830'); for (let y = 510; y < 820; y += 44) line(g, '#d8c69a', 6, `M1573 ${y}H1619`);
  for (const x of COVERS.slice(0, 6)) { shade(g, x, 902, 116, 14, .5); for (let i = 0; i < 74; i++) { const u = r() * 2 - 1, y = 890 - r() * 190 * Math.sqrt(1 - u * u); oval(g, y < 760 ? ['#55794f', '#6d9158'][i % 2] : ['#1f3a30', '#2c4e3a', '#3a6144'][i % 3], x + u * 92, y, 26, 18, r() * 3); } for (let i = 0; i < 12; i++) { const px = x + (r() - .5) * 130, py = 750 + r() * 110; for (let k = 0; k < 5; k++) oval(g, '#e8b8ae', px + Math.cos(k * 1.26) * 6, py + Math.sin(k * 1.26) * 6, 5); oval(g, '#d8903c', px, py, 3); } }
  brush(c, g, ROOM_W, ROOM_H, [[9000, 13, 5, .4]], 3);
  return c;
}

/* ---------- the square, roped off by the Watch ---------- */
function square(g) {
  const r = random(97);
  g.fillStyle = fade(g, 0, 0, 0, 560, '#1c3350', '#456f86', '#a9b9a6'); g.fillRect(0, 0, 1700, 640);
  for (let i = 0; i < 80; i++) oval(g, '#e9efe0', r() * 1700, r() * 260, r() < .15 ? 2.4 : 1.2);
  oval(g, '#e3ead2', 250, 150, 50); oval(g, '#c6d2be', 268, 140, 10);
  // a tall bell tower, then houses round the square
  box(g, '#8a5a48', 330, 60, 110, 742); box(g, '#5f3a36', 412, 60, 28, 742); box(g, '#5f3a36', 440, 560, 8, 242); for (let y = 90; y < 640; y += 62) box(g, '#c9a184', 330, y, 110, 9); path(g, '#c9a184', 'M320 60h130v-14h-130z'); path(g, '#4b2f30', 'M352 190v-62a33 33 0 0 1 66 0v62z'); path(g, '#6d3a30', 'M326 46L385-30L444 46z');
  const house = (x, w, y, c, roof) => { box(g, c, x, y, w, 800 - y); g.globalAlpha = .3; box(g, '#24101c', x + w * .76, y, w * .24, 800 - y); g.globalAlpha = 1; path(g, roof, `M${x - 14} ${y + 8}l22-44h${w - 16}l22 44z`); for (let i = 0; i < w / 26; i++) { g.globalAlpha = .35; line(g, '#2a1218', 3, `M${x + 6 + i * 26} ${y - 34}l${(i - w / 52) * 1.4} 40`); } g.globalAlpha = 1;
    for (let a = x + 32; a < x + w - 44; a += 76) for (let b = y + 40; b < 520; b += 112) { path(g, '#d9bd9a', `M${a - 7} ${b + 74}V${b + 18}a24 24 0 0 1 48 0v56z`); const on = r() > .82; path(g, on ? '#eebb62' : '#2c2028', `M${a} ${b + 68}V${b + 20}a17 17 0 0 1 34 0v48z`); if (on) for (let k = -3; k < 6; k++) { g.save(); g.clip(new Path2D(`M${a} ${b + 68}V${b + 20}a17 17 0 0 1 34 0v48z`)); line(g, '#6d4430', 1.8, `M${a + k * 9} ${b}l40 70M${a + k * 9 + 30} ${b}l-40 70`); g.restore(); } } };
  house(-20, 230, 250, '#a5644c', '#7a4034'); house(200, 160, 330, '#b98660', '#81483a'); house(446, 240, 220, '#b0785a', '#7a4034'); house(676, 200, 300, '#94543f', '#6d3a30'); house(866, 250, 200, '#bd9068', '#81483a'); house(1106, 220, 290, '#a66a50', '#7a4034'); house(1316, 400, 170, '#8f5442', '#6d3a30');
  // arcade
  for (let i = 0; i < 6; i++) { const x = 446 + i * 145; path(g, '#cfae88', `M${x} 800V600h145v200z`); path(g, '#2a1c22', `M${x + 22} 800V680a50 52 0 0 1 101 0v120z`); line(g, '#e6cfa6', 4, `M${x + 22} 790V680a50 52 0 0 1 101 0`); box(g, '#8d6e58', x + 128, 680, 17, 120); } box(g, '#e0c59c', 440, 590, 880, 16);
  // the doorway
  path(g, '#d9bd9a', 'M1476 800V500a84 84 0 0 1 168 0v300z'); path(g, '#4a2c22', 'M1496 800V506a64 64 0 0 1 128 0v294z'); for (let x = 1512; x < 1624; x += 28) line(g, '#2f1a16', 3, `M${x} 470V800`); for (const y of [560, 700]) box(g, '#2c2226', 1496, y, 128, 10); oval(g, '#1c1518', 1602, 634, 5); g.strokeStyle = '#1c1518'; g.lineWidth = 4; g.beginPath(); g.arc(1602, 648, 12, 0, 7); g.stroke();
  flags(g, r, 800, '#94806f', '#30282e', '#2a2228');
  // the column with the winged lion of Venice, and the notices
  shade(g, 1290, 830, 100, 14); box(g, '#b8a68e', 1210, 796, 160, 34); box(g, '#d1c0a4', 1226, 770, 128, 28); box(g, '#c3b196', 1246, 250, 84, 524); box(g, '#8c7c6c', 1306, 250, 24, 524); box(g, '#e0d1b4', 1252, 250, 10, 524); path(g, '#c3b196', 'M1226 250h124l-14-30h-96z');
  // the lion of Saint Mark: raised wing, mane, paw on an open book
  line(g, '#8b7448', 7, 'M1238 210C1212 212 1204 196 1212 180'); oval(g, '#c4ad78', 1212, 178, 6, 9);
  path(g, '#a08a5e', 'M1234 220V198C1232 172 1262 164 1300 168L1318 220H1302L1294 198H1262L1254 220z'); path(g, '#c4ad78', 'M1238 194C1240 172 1266 166 1304 170L1306 184C1280 178 1254 180 1238 194z');
  for (let i = 0; i < 5; i++) path(g, i % 2 ? '#d9c48f' : '#b59d68', `M1288 178C${1262 - i * 6} ${150 - i * 4} ${1246 - i * 9} ${128 + i * 10} ${1232 - i * 7} ${100 + i * 17}C${1262 - i * 4} ${112 + i * 14} ${1290 - i * 2} ${140 + i * 8} 1300 178z`);
  for (let i = 0; i < 10; i++) { const a = i / 10 * 6.28; oval(g, i % 2 ? '#8b7448' : '#a08a5e', 1318 + Math.cos(a) * 19, 156 + Math.sin(a) * 21, 11, 11); }
  oval(g, '#d0ba86', 1322, 156, 15, 17); path(g, '#d0ba86', 'M1326 154l18 6l-2 12h-16z'); oval(g, '#4a3a2a', 1326, 152, 2.6); oval(g, '#4a3a2a', 1343, 162, 3.2, 2.6); line(g, '#4a3a2a', 2, 'M1330 169h11');
  path(g, '#c4ad78', 'M1306 184L1334 196L1350 194V204L1328 208L1300 200z'); path(g, '#e8dcc0', 'M1334 220V204Q1346 198 1356 206Q1366 198 1378 204V220Q1366 214 1356 221Q1346 214 1334 220z'); line(g, '#8b7448', 2, 'M1356 206V220');
  box(g, '#e6d5ae', 1246, 512, 78, 62); box(g, '#f0e3c2', 1240, 384, 90, 124); for (let y = 404; y < 470; y += 11) line(g, '#6d5540', 2.4, `M${1250 + r() * 6} ${y}h${58 + r() * 12}`); oval(g, '#a82833', 1286, 488, 10); for (const [x, y] of [[1246, 390], [1324, 390]]) oval(g, '#3a2c2c', x, y, 3.5);
  // the well
  shade(g, 875, 830, 120, 16); path(g, '#a7968a', 'M790 700H960L950 824H800z'); path(g, '#6f6262', 'M905 700H960L950 824H900z'); oval(g, '#c9baa8', 875, 700, 88, 22); oval(g, '#1c161c', 875, 700, 68, 15); for (const x of [806, 944]) line(g, '#4a3830', 11, `M${x} 700V566`); line(g, '#4a3830', 12, 'M796 566H954'); line(g, '#cbb58c', 4, 'M875 570V650'); path(g, '#7d5a3a', 'M856 650h38l-5 36h-28z'); line(g, '#3a2c2c', 3, 'M856 656h38');
  // the Watch's lantern, hung from a bracket on the arcade
  line(g, '#2a2226', 6, 'M598 572H624M598 572V600'); line(g, '#2a2226', 3, 'M620 572V580'); path(g, '#2a2226', 'M590 606l30-26 30 26v8h-60zM592 676h56v12h-56z'); path(g, '#ffd98a', 'M598 614h44v62h-44z');
  // ropes and posts round the place
  const posts = [[540, 850], [760, 836], [1010, 838], [1250, 860]]; for (const [x, y] of posts) { shade(g, x, y + 4, 18, 5); line(g, '#5a4030', 10, `M${x} ${y}v-86`); } line(g, '#d8c69a', 5, 'M540 776Q650 816 760 762M760 762Q885 806 1010 764M1010 764Q1130 812 1250 786');
  // straw, in two places
  for (const [x, y, n] of [[908, 886, 70], [1400, 880, 46]]) { for (let i = 0; i < n; i++) { const a = r() * 6.3, d = r(); line(g, ['#c9a75c', '#a5823f', '#e0c680'][i % 3], 3.5, `M${x + Math.cos(a) * d * 62} ${y + Math.sin(a) * d * 20}l${r() * 36 - 18} ${r() * 12 - 6}`); } }
  // Mercutio's cap under a stone
  shade(g, 712, 876, 52, 9); path(g, '#7a3a22', 'M664 868C660 838 700 824 742 836C764 846 762 868 752 874C722 882 690 882 664 868z'); path(g, '#b5722c', 'M668 860C670 838 704 828 738 838C712 842 690 850 680 870z'); path(g, '#efe2c4', 'M738 846C762 818 782 812 798 822C780 826 764 842 750 856z'); line(g, '#a08b68', 2.5, 'M742 850C760 828 776 820 794 822'); path(g, '#8d857e', 'M694 846q20-14 36 2l4 14q-24 10-44-2z');
  // three swords on a cloth
  path(g, '#e0d3bb', 'M966 838L1218 826L1246 886L950 898z'); path(g, '#b3a48e', 'M950 898L1246 886L1244 894L952 906z'); for (let i = 0; i < 3; i++) { const y = 848 + i * 16; line(g, '#9fadae', 4.5, `M1010 ${y}L1222 ${y - 8}`); line(g, '#e9efec', 1.6, `M1012 ${y - 1}L1220 ${y - 9}`); line(g, '#c79a4a', 5, `M1008 ${y - 10}l3 20`); line(g, '#4a2d1f', 7, `M984 ${y + 1}L1006 ${y}`); box(g, '#f0e3c2', 966, y - 5, 14, 10); }
  // scuffed stones
  for (let i = 0; i < 12; i++) line(g, '#c2b29c', 2.5, `M${566 + r() * 100} ${906 + r() * 36}q${10 + r() * 14} ${r() * 8 - 4} ${22 + r() * 16} ${r() * 10 - 5}`);
}

/* ---------- places seen only in memories ---------- */
// A wall torch in an iron ring. Its flame is drawn by the light code.
function torch(g, x, y) { path(g, '#6b4228', `M${x - 8} ${y}h16l-5 104h-6z`); path(g, '#a9713e', `M${x - 8} ${y}h6l1 104h-2z`); path(g, '#2a1a16', `M${x - 13} ${y - 8}h26l-4 24h-18z`); line(g, '#2a2024', 6, `M${x - 16} ${y + 46}h32`); }
function hall(g) {   // the Capulet feast
  const r = random(71);
  box(g, '#5e2430', 0, 0, 1700, 808);
  for (let i = 0; i < 10; i++) { box(g, '#43201c', i * 190, 0, 46, 96); box(g, '#6d3a2a', i * 190, 0, 12, 96); } box(g, '#43201c', 0, 92, 1700, 26); box(g, '#8d5a38', 0, 92, 1700, 6);
  for (const x of [250, 850, 1450]) { path(g, '#b79a78', `M${x - 190} 800V430C${x - 190} 180 ${x + 190} 180 ${x + 190} 430V800z`); path(g, fade(g, 0, 240, 0, 800, '#2a1524', '#7c3a34'), `M${x - 158} 800V430C${x - 158} 222 ${x + 158} 222 ${x + 158} 430V800z`); line(g, '#dcc19a', 5, `M${x - 178} 790V430C${x - 178} 196 ${x + 178} 196 ${x + 178} 430`); }
  for (const x of [550, 1150]) { path(g, '#2f4a5c', `M${x - 74} 210h148v400l-37 34l-37-34l-37 34l-37-34z`); path(g, '#4a6c7c', `M${x - 74} 210h30v434l-30-34z`); path(g, '#d1a558', `M${x - 34} 330h68v50q0 44-34 62q-34-18-34-62z`); path(g, '#8e2f3c', `M${x - 24} 340h48v40q0 34-24 48q-24-14-24-48z`); path(g, '#d1ab62', `M${x - 18} 384q2-26 18-26t18 26h7v7h-50v-7z`); line(g, '#d1ab62', 4, `M${x - 12} 402h24`); line(g, '#d1a558', 7, `M${x - 90} 206h180`); }
  for (const x of [60, 445, 655, 1045, 1255, 1640]) torch(g, x, 400);
  // guests dancing, far off
  const gowns = ['#9d3a44', '#3c6470', '#b5803c', '#6a4470', '#4f6b4a', '#a85a48'];
  for (let i = 0; i < 17; i++) { const x = 110 + i * 92 + r() * 24, y = 800 + r() * 16, h = 214 + r() * 34, c = gowns[i % 6]; path(g, c, `M${x - 14} ${y - h + 44}Q${x} ${y - h + 30} ${x + 14} ${y - h + 44}L${x + 20} ${y - h * .52}L${x + (i % 2 ? 48 : 24)} ${y}H${x - (i % 2 ? 48 : 24)}L${x - 20} ${y - h * .52}z`); g.globalAlpha = .3; path(g, '#1a0a10', `M${x} ${y - h + 36}Q${x + 10} ${y - h + 36} ${x + 14} ${y - h + 44}L${x + 20} ${y - h * .52}L${x + (i % 2 ? 48 : 24)} ${y}H${x + 6}z`); g.globalAlpha = 1; oval(g, ['#d9a07a', '#a86b48', '#e0ab88'][i % 3], x, y - h + 18, 14, 17); path(g, ['#2a1a14', '#6b3a20', '#c9a35c'][i % 3], `M${x - 15} ${y - h + 16}Q${x} ${y - h - 12} ${x + 15} ${y - h + 16}Q${x} ${y - h + 4} ${x - 15} ${y - h + 16}z`); line(g, c, 10, `M${x + 14} ${y - h + 54}Q${x + 36} ${y - h + 70} ${x + 46} ${y - h + 52}`); if (i % 3 === 0) { oval(g, '#f0e4c8', x, y - h + 19, 13, 16); for (const d of [-5, 5]) oval(g, '#3a2020', x + d, y - h + 16, 2.6, 1.9); line(g, '#8a4a44', 2, `M${x - 4} ${y - h + 27}h8`); } }
  flags(g, r, 806, '#a5744f', '#3d1d1c', '#4a2820');
  for (const x of [120, 700, 1000, 1580]) { line(g, '#33201c', 10, `M${x} 830V540`); line(g, '#33201c', 7, `M${x - 40} 546Q${x} 578 ${x + 40} 546`); for (const d of [-40, 0, 40]) candle(g, x + d, 542, 44, 14); }
}
function mantua(g) {   // a street under an arcade, in the morning
  const r = random(83);
  g.fillStyle = fade(g, 0, 0, 0, 640, '#6fa0b4', '#c9d3bd', '#f0d3a0'); g.fillRect(0, 0, 1700, 800);
  for (const [x, w, h, c] of [[-20, 300, 520, '#b8704e'], [270, 250, 420, '#d09a68'], [510, 200, 480, '#a9604a'], [700, 260, 360, '#c98a5c'], [950, 220, 500, '#bd7a56'], [1160, 280, 430, '#cf9c70'], [1430, 300, 540, '#ab6148']]) { const y = 800 - h; box(g, c, x, y, w, h); g.globalAlpha = .28; box(g, '#3a1a1c', x + w * .72, y, w * .28, h); g.globalAlpha = 1; path(g, '#8a4433', `M${x - 14} ${y + 6}l24-40h${w - 20}l24 40z`); line(g, '#c06a4a', 4, `M${x + 8} ${y - 30}h${w - 16}`); for (let a = x + 34; a < x + w - 40; a += 68) for (let b = y + 46; b < 482; b += 104) { path(g, '#4a2a2a', `M${a} ${b + 58}V${b + 16}a16 16 0 0 1 32 0v42z`); for (const d of [a - 14, a + 34]) { box(g, '#7a5236', d, b + 6, 12, 52); line(g, '#573722', 1.6, `M${d + 6} ${b + 7}v50`); } } }
  box(g, '#c9a87c', 0, 540, 1700, 262);
  for (let i = 0; i < 6; i++) { const x = i * 300 + 20; path(g, '#d9bd92', `M${x - 40} 800V600C${x + 10} 600 ${x - 6} 560 ${x - 6} 560H${x + 300}V640C${x + 240} 520 ${x + 60} 520 ${x + 26} 660V800z`); path(g, '#4b2c28', `M${x + 34} 800V664C${x + 66} 546 ${x + 226} 546 ${x + 258} 664V800z`); box(g, '#ead2a8', x - 46, 596, 78, 14); g.globalAlpha = .35; box(g, '#6b4030', x + 8, 610, 18, 190); g.globalAlpha = 1; }
  box(g, '#c9a87c', 0, 540, 1700, 24); line(g, '#f0dcb4', 4, 'M0 541H1700');
  // the poor apothecary's shop, as Romeo describes it in 5.1: a tortoise, a stuffed alligator, fish skins, empty boxes, green clay pots
  g.save(); g.translate(172, 0);
  line(g, '#8a7058', 3, 'M1110 640H1272'); line(g, '#8a7058', 2, 'M1140 612V640M1212 606V636M1250 606V636M1120 640V654M1272 640V650');
  oval(g, '#6b5a34', 1140, 656, 23, 16); oval(g, '#8f7a48', 1137, 652, 17, 11); line(g, '#5a4a2c', 2, 'M1126 648L1150 660M1148 646L1130 662'); oval(g, '#8f8050', 1166, 658, 6, 5); for (const x of [1126, 1154]) oval(g, '#8f8050', x, 670, 5, 6);
  path(g, '#5c6b44', 'M1180 646Q1206 630 1232 640L1268 636L1282 642L1268 648L1232 652Q1206 660 1180 652L1164 662z'); line(g, '#8a9660', 2, 'M1184 644q22-10 46 0M1240 645h36'); for (const x of [1204, 1226]) line(g, '#5c6b44', 5, `M${x} 652l-5 10`);
  for (const x of [1096, 1290]) { path(g, '#b7ab8c', `M${x} 640q12 20 0 40q-12-20 0-40zM${x - 8} 690l8-12l8 12z`); line(g, '#857a60', 1.6, `M${x} 646v30`); }
  box(g, '#6d4a34', 1090, 716, 200, 14); box(g, '#4a3024', 1104, 730, 172, 74); line(g, '#33201a', 3, 'M1150 732V800M1206 732V800');
  for (const [x, w] of [[1104, 34], [1142, 26]]) { box(g, '#8d6a48', x, 696, w, 20); box(g, '#3a2620', x + 4, 696, w - 8, 6); }
  for (const x of [1186, 1220, 1254]) { path(g, '#5d7350', `M${x} 716q-13-14-5-30h20q8 16-5 30z`); path(g, '#7f966c', `M${x} 712q-8-12-3-24h5q-3 12 2 24z`); box(g, '#465a3e', x - 7, 682, 24, 5); }
  g.restore();
  flags(g, r, 800, '#d3b083', '#7d5a48', '#8f6a50');
}

const ROOMS = { tomb, cell, chamber, orchard, square, hall, mantua };
export function paintRoom(id) {
  const [c, g] = canvas(ROOM_W, ROOM_H, 1.25);
  ROOMS[id](g);
  brush(c, g, ROOM_W, ROOM_H, [[3800, 22, 9, .26], [9000, 12, 4.5, .4], [7000, 8, 2.4, .5]], 7);
  return c;
}
// Dark shapes close to the viewer. They slide faster than the room, which gives it depth.
export function paintFront(id) {
  const [c, g] = canvas(2100, ROOM_H, .5), r = random(3);
  if (id === 'tomb') for (const x of [0, 2010]) { box(g, '#1b1216', x, 0, 96, 1000); box(g, '#33252a', x + (x ? 0 : 84), 0, 12, 1000); }
  if (id === 'cell') for (let i = 0; i < 11; i++) { const x = i * 200 + 20, n = 40 + r() * 50; for (let k = 0; k < 11; k++) line(g, '#241a16', 8, `M${x} -10q${(k - 5) * 5} 40 ${(k - 5) * 9} ${n + r() * 34}`); }
  if (id === 'chamber') for (const s of [0, 1]) { g.save(); if (s) { g.translate(2100, 0); g.scale(-1, 1); } path(g, '#250d14', 'M0 0H150C120 200 60 300 50 520C70 700 40 860 60 1000H0z'); line(g, '#4a1c26', 7, 'M100 0C90 200 40 320 34 520'); g.restore(); }
  return c;
}

/* ---------- people ---------- */
// look: skin, hair, style, cloak, trim, beard, hat, age, holds
const tint = (hex, k) => '#' + [1, 3, 5].map(i => Math.max(0, Math.min(255, Math.round(parseInt(hex.slice(i, i + 2), 16) * k))).toString(16).padStart(2, '0')).join('');
export function drawFigure(g, o) {
  const s = o.skin, sd = tint(s, .72), sl = tint(s, 1.13), h = o.hair, hd = tint(h, .62), hl = tint(h, 1.45), k = o.cloak, kd = tint(k, .58), kl = tint(k, 1.3), t = o.trim || '#d8b46a';
  const st = o.style;
  // hair behind the head
  if (st === 'long') path(g, hd, 'M104 90C92 160 84 230 100 262C130 250 190 250 220 262C236 230 228 160 216 90z');
  if (st === 'curls') for (const [x, y, q] of [[106, 110, 26], [100, 146, 24], [112, 176, 20], [214, 110, 26], [220, 146, 24], [208, 176, 20], [160, 60, 50]]) oval(g, hd, x, y, q);
  if (st === 'hood' || o.hat === 'cowl') path(g, kd, 'M160 14C96 14 84 84 88 140C90 180 104 200 124 214H196C216 200 230 180 232 140C236 84 224 14 160 14z');
  if (o.hat === 'coif') path(g, '#d9cdb6', 'M160 22C98 22 92 96 98 140C96 190 80 220 70 244C110 262 210 262 250 244C240 220 224 190 222 140C228 96 222 22 160 22z');
  // body
  path(g, kd, 'M160 178C100 186 58 214 44 290C30 380 28 500 20 620H300C292 500 290 380 276 290C262 214 220 186 160 178z');
  path(g, k, 'M150 180C100 188 60 216 48 292C36 380 34 500 28 620H196C206 460 200 300 150 180z');
  g.globalAlpha = .55; path(g, kl, 'M112 194C76 212 60 246 54 300C46 380 42 470 40 560C60 480 66 400 78 330C86 270 96 230 112 194z'); g.globalAlpha = 1;
  line(g, kd, 6, 'M112 320C104 420 104 520 96 616M206 330C216 430 216 520 226 616M150 400C150 480 146 550 146 616');
  if (o.front) { path(g, o.front, 'M132 196L160 214L188 196L206 616H118z'); g.globalAlpha = .35; path(g, '#120a0a', 'M164 214L188 196L206 616H166z'); g.globalAlpha = 1; line(g, t, 5, 'M132 200L118 616M188 200L206 616'); for (let y = 250; y < 380; y += 26) oval(g, t, 160, y, 5); }
  else { line(g, t, 6, 'M118 204Q160 262 202 204'); if (!o.rope) oval(g, t, 160, 238, 10); }
  if (o.rope) { line(g, '#d6c39a', 9, 'M74 398Q160 420 250 398'); line(g, '#d6c39a', 6, 'M184 412C190 470 180 520 188 580'); }
  if (o.chain) for (let i = 0; i < 15; i++) { const a = i / 14 * Math.PI; oval(g, i % 2 ? '#d9a94c' : '#a87a30', 160 - Math.cos(a) * 66, 206 + Math.sin(a) * 74, 7, 6); }
  // neck, collar
  path(g, sd, 'M136 146H184V204Q160 224 136 204z');
  if (o.ruff) { for (let i = -5; i < 6; i++) { oval(g, i % 2 ? '#f1ead8' : '#cfc3ae', 160 + i * 13, 198 - Math.abs(i) * 2.4, 11, 14); } }
  else path(g, tint(k, .8), 'M118 200C126 180 138 178 138 188Q160 214 182 188C182 178 194 180 202 200C190 232 130 232 118 200z');
  // sleeves and hands. Fighters have theirs painted separately, so that they can move.
  if (!o.fight) {
  path(g, k, 'M52 300C44 360 70 420 128 420L150 396C120 380 104 340 100 290z'); path(g, kd, 'M268 300C278 360 250 420 192 420L170 396C200 380 216 340 220 290z'); path(g, t, 'M122 422L146 390L156 400L134 430zM198 422L174 390L164 400L186 430z');
  path(g, s, 'M138 418C142 396 156 392 168 398C182 400 188 412 180 424C170 436 146 436 138 418z'); line(g, sd, 3, 'M152 400Q148 414 156 428M164 400Q160 414 168 428');
  }
  if (o.holds === 'letter') { g.save(); g.translate(160, 392); g.rotate(-.14); box(g, '#efe2c2', -36, -36, 74, 50); box(g, '#d3c097', -36, -36, 74, 17); line(g, '#a58d63', 2.5, 'M-36 -19H38M-14 -19V14M16 -19V14'); oval(g, '#a82833', 1, -17, 9); oval(g, '#cf5a5c', -1, -19, 3); g.restore(); path(g, s, 'M138 418C146 400 158 400 166 406C172 420 160 434 138 418z'); }
  if (o.holds === 'lantern') { line(g, '#2a2226', 5, 'M160 410V438'); path(g, '#2a2226', 'M134 446L160 426L186 446V452H134zM136 512H184V522H136z'); path(g, '#ffd98a', 'M140 452H180V512H140z'); path(g, '#fff6d8', 'M160 466Q174 490 160 506Q146 490 160 466z'); line(g, '#2a2226', 4, 'M140 452V512M180 452V512'); }
  // head
  oval(g, sd, 106, 112, 9, 15); oval(g, sd, 214, 112, 9, 15);
  path(g, s, 'M108 92C106 44 214 44 212 92C214 134 190 174 160 174S106 134 108 92z');
  path(g, sd, 'M176 60C206 62 214 78 212 92C214 134 190 174 160 174C188 158 198 128 194 96C192 80 186 68 176 60z');
  g.globalAlpha = .5; path(g, sl, 'M118 84C118 66 136 58 150 58C132 70 124 92 124 118C118 106 116 96 118 84z'); oval(g, '#c2453c', 128, 126, 11, 7); oval(g, '#c2453c', 190, 126, 9, 7); g.globalAlpha = 1;
  // features
  for (const x of [138, 182]) { oval(g, '#f4ecdc', x, 106, 10.5, 6.6); oval(g, o.eyes || '#3d2618', x + 1, 106, 5.6, 6.2); oval(g, '#0f0808', x + 1, 106, 2.8); oval(g, '#fff', x - 1, 103.5, 1.6); line(g, '#2a1613', 3.4, `M${x - 12} 105Q${x} 94 ${x + 12} 104`); line(g, sd, 2, `M${x - 9} 113Q${x} 117 ${x + 9} 113`); }
  line(g, hd, 5.5, o.sad ? 'M124 92Q136 82 150 82M170 82Q184 82 196 92' : 'M123 88Q136 80 151 86M169 86Q184 80 197 88');
  line(g, sd, 3.6, 'M163 106C166 120 172 128 168 133Q160 138 153 133'); line(g, sl, 3, 'M157 108V126');
  line(g, '#7c2b2a', 4, o.sad ? 'M145 152Q160 146 175 152' : 'M144 149Q160 155 176 149'); g.globalAlpha = .6; line(g, '#b4574c', 4, 'M151 155Q160 158 169 155'); g.globalAlpha = 1;
  if (o.age) line(g, sd, 2, 'M132 72Q160 66 188 72M136 64Q160 59 184 64M144 134Q136 142 138 150M176 134Q184 142 182 150M122 116L114 120M198 116L206 120');
  if (o.beard === 'full') { path(g, h, 'M107 104C112 126 126 138 142 136Q160 128 178 136C194 138 208 126 213 104C216 150 196 206 160 210S104 150 107 104z'); path(g, hd, 'M178 136C194 138 208 126 213 104C216 150 196 206 160 210C184 190 190 160 178 136z'); line(g, hl, 2.5, 'M128 150Q136 180 152 198M142 158Q148 182 158 200'); line(g, '#6d2726', 4, 'M148 151Q160 147 172 151'); }
  if (o.beard === 'moustache' || o.beard === 'point') { path(g, h, 'M160 138C148 132 138 142 128 142C138 152 152 150 160 145C168 150 182 152 192 142C182 142 172 132 160 138z'); if (o.beard === 'point') path(g, h, 'M147 160Q160 156 173 160Q170 190 160 198Q150 190 147 160z'); }
  // hair in front
  const cap = 'M103 108C92 40 124 28 160 28S228 40 217 108C212 92 208 78 196 70C176 78 140 78 124 70C112 78 108 92 103 108z';
  if (st === 'tonsure') { path(g, h, 'M102 112C92 80 98 62 110 56C108 74 112 86 112 104zM218 112C228 80 222 62 210 56C212 74 208 86 208 104z'); path(g, h, 'M110 62Q160 78 210 62Q200 54 160 60Q120 54 110 62z'); }
  if (st === 'short') { path(g, h, cap); line(g, hl, 3, 'M120 56Q140 38 168 38M112 78Q116 58 128 50'); }
  if (st === 'long') { path(g, h, 'M160 28C112 26 94 60 98 116C92 170 88 210 100 250C116 220 112 170 114 120C116 90 140 78 158 44C172 78 204 90 206 120C208 170 204 220 220 250C232 210 228 170 222 116C226 60 208 26 160 28z'); line(g, hl, 3, 'M150 36C118 44 106 80 106 120C102 170 98 200 102 232M172 40C196 54 210 80 212 116'); }
  if (st === 'curls') { const q = [[112, 82, 18], [120, 58, 20], [142, 42, 21], [166, 38, 21], [190, 48, 20], [206, 68, 18], [210, 90, 14], [108, 102, 13]]; for (const [x, y, z] of q) oval(g, h, x, y, z); for (const [x, y, z] of q) { g.globalAlpha = .5; line(g, hl, 2.6, `M${x - z * .5} ${y}a${z * .5} ${z * .5} 0 0 1 ${z * .7} ${-z * .5}`); g.globalAlpha = 1; } }
  if (st === 'braids') { path(g, h, cap); line(g, hd, 2.5, 'M160 30V72'); for (const x of [102, 218]) for (let i = 0; i < 8; i++) { oval(g, i % 2 ? h : tint(h, .85), x + (i % 2 ? 4 : -4), 118 + i * 17, 11, 11); } for (const x of [102, 218]) oval(g, t, x, 254, 8, 6); line(g, hl, 3, 'M122 58Q136 40 154 38'); }
  if (st === 'hood') { path(g, k, 'M160 14C96 14 82 84 88 144C92 180 106 200 126 212C106 170 102 120 110 92C118 62 140 54 160 54S202 62 210 92C218 120 214 170 194 212C214 200 228 180 232 144C238 84 224 14 160 14z'); path(g, kd, 'M168 14C224 16 238 84 232 144C228 180 214 200 194 212C214 170 218 120 210 92C204 70 192 60 178 56C186 40 180 24 168 14z'); path(g, h, 'M112 94C118 66 140 56 160 56S202 66 208 94C194 74 180 70 160 72S126 74 112 94z'); line(g, kl, 3, 'M150 18C110 24 94 70 94 130'); }
  if (o.hat === 'cowl') { path(g, k, 'M84 190C100 176 118 190 130 204Q160 224 190 204C202 190 220 176 236 190C240 226 200 246 160 246S80 226 84 190z'); path(g, kd, 'M190 204C202 190 220 176 236 190C240 226 200 246 160 246C184 236 192 222 190 204z'); }
  if (o.hat === 'net') { for (const x of [104, 216]) { oval(g, h, x, 114, 13, 28); line(g, hl, 2.4, `M${x - 5} 96q-3 18 3 36`); } path(g, h, 'M104 104C94 40 126 26 160 26S226 40 216 104C208 82 188 72 160 72S112 82 104 104z'); g.save(); g.clip(new Path2D('M108 78C104 38 130 26 160 26S216 38 212 78C196 58 180 54 160 54S124 58 108 78z')); for (let i = -4; i < 14; i++) line(g, t, 1.8, `M${90 + i * 14} 20l60 66M${90 + i * 14} 86l60-66`); g.restore(); line(g, t, 5, 'M106 82Q124 54 160 54T214 82'); for (const [x, y] of [[126, 62], [160, 54], [194, 62]]) oval(g, '#f4ead6', x, y, 5); }
  if (o.hat === 'cap') { path(g, kd, 'M92 66C84 20 236 14 232 64C228 78 200 60 160 62S98 82 92 66z'); path(g, k, 'M96 60C92 26 170 14 206 28C170 30 120 40 108 66z'); line(g, t, 5, 'M96 68Q160 50 228 66'); path(g, '#efe2c4', 'M212 58C240 20 268 18 282 30C262 36 246 54 226 66z'); line(g, '#a08b68', 2, 'M218 60C240 36 258 28 278 30'); }
  if (o.hat === 'helm') { path(g, '#59656c', 'M100 88C96 14 224 14 220 88C190 74 130 74 100 88z'); path(g, '#96a6aa', 'M100 88C96 30 130 22 156 24C130 38 122 60 122 80z'); path(g, '#434d55', 'M78 96C100 70 220 70 242 96C200 84 120 84 78 96z'); }
  if (o.hat === 'coif') { path(g, '#efe5d0', 'M160 22C102 22 92 80 98 150C108 120 108 92 122 74C140 62 180 62 198 74C212 92 212 120 222 150C228 80 218 22 160 22z'); path(g, '#c4b59c', 'M176 23C218 28 228 84 222 150C212 120 212 92 198 74C196 52 190 36 176 23z'); path(g, '#f7eedb', 'M100 158Q112 186 130 200Q160 222 190 200Q208 186 220 158Q232 210 206 226Q160 250 114 226Q88 210 100 158z'); }
  if (o.hat === 'toque') { path(g, '#4a1628', 'M100 70C78 20 120 6 160 8S244 18 220 70Q160 50 100 70z'); path(g, '#7a2440', 'M102 66C84 26 120 12 158 13C136 26 128 46 130 58z'); path(g, '#d9a94c', 'M98 74Q160 48 222 74L221 60Q160 36 99 60z'); path(g, '#8e6526', 'M176 52Q204 58 222 74L221 60Q200 48 176 44z'); for (const [x, y, c] of [[128, 58, '#2f6d72'], [160, 52, '#b3263a'], [192, 58, '#2f6d72']]) { oval(g, c, x, y, 6.5); oval(g, '#ffffff99', x - 2, y - 2, 1.8); } }
}
export function paintFigure(look, scale = 1.3) {
  const [c, g] = canvas(FIG_W, FIG_H, scale);
  drawFigure(g, look);
  brush(c, g, FIG_W, FIG_H, [[900, 20, 6, .2], [1500, 9, 2.6, .28]], 13);
  return c;
}
// One outstretched arm, shoulder at (20, 40), with or without a sword.
export const ARM_W = 330, ARM_H = 80;
export function paintArm(look, sword) {
  const [c, g] = canvas(ARM_W, ARM_H, 1.3), k = look.cloak, t = look.trim || '#d8b46a';
  if (sword) { path(g, '#dfe6e2', 'M150 37L326 40L150 44z'); path(g, '#8b9a9c', 'M150 41L326 40L150 44z'); line(g, '#c79a4a', 5, 'M150 22V60'); line(g, '#c79a4a', 4, 'M150 26Q128 20 126 40M150 58Q134 62 128 46M150 30Q166 40 150 54'); line(g, '#4a2d1f', 7, 'M126 40H150'); }
  path(g, tint(k, .58), 'M4 40C4 14 40 12 60 20L122 30V52L56 66C30 72 4 66 4 40z'); path(g, k, 'M6 36C8 14 40 14 60 21L122 30V42L58 50C32 54 8 52 6 36z'); path(g, t, 'M114 28h11v25h-11z');
  oval(g, look.skin, 134, 41, 13, 10); line(g, tint(look.skin, .72), 2.5, 'M130 36h12M130 42h13M131 47h10');
  brush(c, g, ARM_W, ARM_H, [[260, 12, 3, .25]], 5);
  return c;
}
export function paintPortrait(target, look, wide = false) {
  const g = target.getContext('2d'), w = target.width, h = target.height;
  g.clearRect(0, 0, w, h);
  const src = paintFigure(look, 2), sw = wide ? 320 : 216, sh = sw * h / w;
  g.drawImage(src, (160 - sw / 2) * 2, 0, sw * 2, sh * 2, 0, 0, w, h);
}
