// A slow lute and a few small noises, all made in the browser. No sound files.
let ctx, out, on = true, timer;
const NOTES = [147, 175, 196, 220, 247, 262, 294, 349, 392, 440];
function pluck(freq, when = 0, vol = .22) {
  const n = ctx.sampleRate * 2.4 | 0, b = ctx.createBuffer(1, n, ctx.sampleRate), d = b.getChannelData(0), p = Math.round(ctx.sampleRate / freq);
  for (let i = 0; i < p; i++) d[i] = Math.random() * 2 - 1;
  for (let i = p; i < n; i++) d[i] = (d[i - p] + d[i - p + 1 < i ? i - p + 1 : i - p]) * .4985;
  const s = ctx.createBufferSource(), g = ctx.createGain(), f = ctx.createBiquadFilter();
  s.buffer = b; f.type = 'lowpass'; f.frequency.value = 2100; g.gain.value = vol; s.connect(f).connect(g).connect(out); s.start(ctx.currentTime + when);
}
function phrase() {
  if (on && ctx.state === 'running' && !document.hidden) { let i = 2 + Math.random() * 5 | 0; pluck(NOTES[i % 3] / 2, 0, .2); for (let k = 0; k < 4 + Math.random() * 3; k++) { pluck(NOTES[i], .35 + k * .46 + (k % 2) * .06, .13); i = Math.max(0, Math.min(9, i + [-2, -1, -1, 1, 1, 2][Math.random() * 6 | 0])); } }
  timer = setTimeout(phrase, 5200 + Math.random() * 3200);
}
export function wake() {
  if (ctx) return;
  try { ctx = new (window.AudioContext || window.webkitAudioContext)(); out = ctx.createGain(); out.gain.value = on ? .8 : 0; out.connect(ctx.destination); ctx.resume()?.catch?.(() => {}); timer = setTimeout(phrase, 600); } catch { ctx = null; }
}
export const chime = () => { if (ctx) [294, 440, 587].forEach((f, i) => pluck(f, i * .09, .22)); };
export const thud = () => { if (ctx) pluck(73, 0, .4); };
export const click = () => { if (ctx) pluck(880, 0, .05); };
export function toggle() { on = !on; wake(); if (ctx) out.gain.value = on ? .8 : 0; return on; }
