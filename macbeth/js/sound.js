// A low harp and a few small noises, all made in the browser. No sound files.
import { VOICES } from './voices.js';

let ctx, out, lute, on = true, timer;
const NOTES = [110, 131, 147, 165, 196, 220, 262, 294, 330, 392];
function pluck(freq, when = 0, vol = .22) {
  const n = ctx.sampleRate * 2.4 | 0, b = ctx.createBuffer(1, n, ctx.sampleRate), d = b.getChannelData(0), p = Math.round(ctx.sampleRate / freq);
  for (let i = 0; i < p; i++) d[i] = Math.random() * 2 - 1;
  for (let i = p; i < n; i++) d[i] = (d[i - p] + d[i - p + 1 < i ? i - p + 1 : i - p]) * .4985;
  const s = ctx.createBufferSource(), g = ctx.createGain(), f = ctx.createBiquadFilter();
  s.buffer = b; f.type = 'lowpass'; f.frequency.value = 2100; g.gain.value = vol; s.connect(f).connect(g).connect(lute); s.start(ctx.currentTime + when);
}
function phrase() {
  if (on && ctx.state === 'running' && !document.hidden) { let i = 2 + Math.random() * 5 | 0; pluck(NOTES[i % 3] / 2, 0, .2); for (let k = 0; k < 4 + Math.random() * 3; k++) { pluck(NOTES[i], .35 + k * .46 + (k % 2) * .06, .13); i = Math.max(0, Math.min(9, i + [-2, -1, -1, 1, 1, 2][Math.random() * 6 | 0])); } }
  timer = setTimeout(phrase, 5200 + Math.random() * 3200);
}
export function wake() {
  if (ctx) return;
  try { ctx = new (window.AudioContext || window.webkitAudioContext)(); out = ctx.createGain(); out.gain.value = on ? .8 : 0; out.connect(ctx.destination); lute = ctx.createGain(); lute.connect(out); ctx.resume()?.catch?.(() => {}); timer = setTimeout(phrase, 600); } catch { ctx = null; }
}
export const chime = () => { if (ctx) [294, 440, 587].forEach((f, i) => pluck(f, i * .09, .22)); };
export const thud = () => { if (ctx) pluck(73, 0, .4); };
export const click = () => { if (ctx) pluck(880, 0, .05); };
export function toggle() { on = !on; wake(); if (ctx) out.gain.value = on ? .8 : 0; return on; }

/* ---------- the characters' voices: recordings in audio/, made by tools/make-voices.py ---------- */
let voices = true, turn = 0, playing = null;
const files = {};
const fileFor = (who, text) => VOICES[`${who}|${text}`];
export const hasVoice = (who, text) => !!fileFor(who, text);
// Fetch a line before it is needed, so that it starts without a gap.
export function ready(who, text) {
  const f = fileFor(who, text); if (!f) return null;
  return files[f] ||= fetch(`audio/${f}.mp3`).then(r => { if (!r.ok) throw new Error(r.status); return r.arrayBuffer(); }).catch(() => { delete files[f]; return null; });
}
export function hush() { turn++; if (playing) { try { playing.stop(); } catch { /* already over */ } playing = null; } if (ctx) lute.gain.setTargetAtTime(1, ctx.currentTime, .4); }
// `asked` is true when the player tapped "Hear it", which works even with voices switched off.
export async function speak(who, text, asked = false) {
  hush(); if (!(voices || asked) || !fileFor(who, text)) return; wake(); if (!ctx) return;
  const mine = turn, data = await ready(who, text); if (!data || mine !== turn) return;
  const sound = await ctx.decodeAudioData(data.slice(0)).catch(() => null); if (!sound || mine !== turn) return;
  playing = ctx.createBufferSource(); playing.buffer = sound; const g = ctx.createGain(); g.gain.value = 1.15; playing.connect(g).connect(out);
  playing.onended = () => { if (mine === turn) hush(); }; lute.gain.setTargetAtTime(.25, ctx.currentTime, .15); playing.start();
}
export const isSpeaking = () => !!playing;
export function setVoices(v) { voices = v; if (!v) hush(); }
addEventListener('pointerdown', () => { if (ctx?.state === 'suspended') ctx.resume(); }, true);
document.addEventListener('visibilitychange', () => { if (document.hidden) hush(); });
// The small bell in the family's chamber, and the breath of a memory opening.
export function bell() { if (!ctx) return; for (const [f, v] of [[830, .12], [1245, .06], [2210, .03]]) { const o = ctx.createOscillator(), g = ctx.createGain(); o.frequency.value = f; g.gain.setValueAtTime(v, ctx.currentTime); g.gain.exponentialRampToValueAtTime(.0001, ctx.currentTime + 2.6); o.connect(g).connect(out); o.start(); o.stop(ctx.currentTime + 2.7); } }
export function breath() {
  if (!ctx) return; const n = ctx.sampleRate * 2 | 0, b = ctx.createBuffer(1, n, ctx.sampleRate), d = b.getChannelData(0); for (let i = 0; i < n; i++) d[i] = (Math.random() * 2 - 1) * Math.sin(i / n * Math.PI) ** 2;
  const s = ctx.createBufferSource(), f = ctx.createBiquadFilter(), g = ctx.createGain(); s.buffer = b; f.type = 'bandpass'; f.Q.value = 3; f.frequency.setValueAtTime(260, ctx.currentTime); f.frequency.linearRampToValueAtTime(620, ctx.currentTime + 1.8); g.gain.value = .5; s.connect(f).connect(g).connect(out); s.start();
}
export const clang = () => { if (ctx) for (const f of [523, 787, 1420]) pluck(f, 0, .3); };
