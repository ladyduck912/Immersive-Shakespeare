// The game itself: taps, conversations, the satchel, the puzzles, the character creator and saving.
import { createScene } from './scene.js';
import { paintPortrait } from './art.js';
import * as sound from './sound.js';
import { ROOMS, PEOPLE, ITEMS, PROOF, ORDER, CALLINGS, PLACES, TALK, PROLOGUE, INTRO, WRONG_USE, SNEAK, HERBS, DRAUGHT, DRAUGHT_WRONG, DRAUGHT_DONE, finale, hint, G } from './story.js';

const $ = id => document.getElementById(id), KEY = 'immersive-shakespeare-1';
const el = (tag, cls, text) => { const e = document.createElement(tag); if (cls) e.className = cls; if (text != null) e.textContent = text; return e; };
let S = null, scene = null, held = null, steps = [], after = null, busy = false;

/* ---------- saving ---------- */
const fresh = () => ({ name: '', calling: 'scribe', look: { skin: '#c68a62', hair: '#3a2118', style: 'curls', cloak: '#2f5d50', hat: '', beard: '' }, stage: 'make', room: 'tomb', flags: {}, items: [], proof: [], seen: [], lines: [] });
const save = () => { try { localStorage.setItem(KEY, JSON.stringify(S)); } catch { /* private browsing: play on without saving */ } };
const load = () => { try { const d = JSON.parse(localStorage.getItem(KEY)); return d && d.look ? { ...fresh(), ...d } : null; } catch { return null; } };

// what the story file can see and do
const api = {
  get name() { return S.name; }, get calling() { return S.calling; },
  flag: k => !!S.flags[k], set: k => { S.flags[k] = 1; }, has: k => S.items.includes(k), proved: k => S.proof.includes(k),
  give(k) { if (!S.items.includes(k)) S.items.push(k); sound.chime(); toast(`Added to your satchel: ${ITEMS[k].name}`); drawBag(k); },
  take(k) { S.items = S.items.filter(i => i !== k); drawBag(); },
  prove(k) { if (S.proof.includes(k)) return; S.proof.push(k); sound.chime(); toast(`Journal: ${PROOF[k].name} (${S.proof.length} of 5)`); $('jn').textContent = S.proof.length; },
  open(room) { if (S.flags[PLACES[room]]) return; S.flags[PLACES[room]] = 1; setTimeout(() => { sound.chime(); toast(`New on your map: ${ROOMS[room].name}`); $('mapB').classList.add('news'); }, 900); },
  ready: () => S.proof.length === 5 && !!S.flags.confess,
  hint() { steps.unshift(G(hint(api))); }, map: () => { after = openMap; }, lock: () => { after = openLock; }, mix: () => { after = openMix; }, chain: () => { after = openChain; }, finish: () => { after = ending; }
};

/* ---------- the talking panel ---------- */
function rich(node, text) {
  node.textContent = '';
  for (const part of text.split(/(\{[^}]+\})/)) {
    const m = part.match(/^\{(.+)\|(.+)\}$/);
    if (!m) { // keep a comma or full stop on the same line as the word before it
      const lead = node.lastChild?.className === 'keep' && part.match(/^[,.;:!?’]+/); if (lead) node.lastChild.append(lead[0]); node.append(lead ? part.slice(lead[0].length) : part); continue; }
    const b = el('button', 'word', m[1]); b.type = 'button';
    b.onclick = e => { e.stopPropagation(); $('gloss').hidden = false; $('gloss').textContent = `“${m[1]}” means ${m[2]}.`; };
    const k = el('span', 'keep'); k.append(b); node.append(k);
  }
}
const plain = t => t.replace(/\{([^|}]+)\|[^}]+\}/g, '$1');
const cite = ref => ref === 'Prologue' ? 'Prologue' : `Act ${ref.split('.')[0]}, scene ${ref.split('.')[1]}`;
function show(s) {
  const p = $('talk'); p.className = 'sheet ' + (s.ref ? 'play' : 'game'); p.hidden = false; p.scrollTop = 0;
  $('src').textContent = s.ref ? `From the play. ${cite(s.ref)}` : 'Written for this game';
  const me = s.who === 'me'; $('who').textContent = me ? S.name : s.who ? PEOPLE[s.who].name : ''; $('who').hidden = !s.who;
  const line = plain(s.t), voiced = !me && !!s.ref && sound.hasVoice(s.who, line); $('again2').hidden = !voiced; $('again2').onclick = () => sound.speak(s.who, line, true); if (voiced) sound.speak(s.who, line); else sound.hush();
  $('face').hidden = !me; rich($('text'), s.t); $('gloss').hidden = true; $('opts').textContent = ''; $('next').hidden = false;
  if (s.ref && !S.lines.includes(s.t)) S.lines.push(s.t);
}
function next() {
  while (steps.length) {
    const s = steps.shift();
    if (s.run) { s.run(api); save(); continue; }
    if (s.ask) return choices(s.ask);
    if (steps[0]?.ask) { show(s); return choices(steps.shift().ask); }
    return show(s);
  }
  endTalk();
}
function choices(list) {
  $('talk').hidden = false; $('next').hidden = true; $('opts').textContent = '';
  for (const o of list) {
    const b = el('button', o.ref ? 'opt play' : 'opt game'); b.append(el('span', '', plain(o.t)));
    if (o.ref) b.append(el('small', '', `From the play. ${cite(o.ref)}`));
    b.onclick = () => { sound.click(); steps = [...o.then, ...steps]; if (/^(Go out|Stay|Set out|Not yet|Where should|Mix|Leave it)/.test(o.t)) return next(); show({ who: 'me', t: o.t, ref: o.ref }); };
    $('opts').append(b);
  }
}
function run(list, spot, done) { steps = [...list]; list.forEach(s => s.ref && sound.ready(s.who, plain(s.t))); after = done || null; busy = true; $('talk').hidden = false; document.body.classList.add('talking'); if (spot) scene.lookAt(spot); setHeld(null); next(); if (!$('talk').hidden) $('talk').focus({ preventScroll: true }); }
function endTalk() {
  sound.hush();
  $('talk').hidden = true; busy = false; document.body.classList.remove('talking'); scene.release(); refresh(); save();
  if (after) { const f = after; after = null; f(); }
}

/* ---------- the room ---------- */
const spots = () => ROOMS[S.room].spots.filter(s => !s.gone?.(api));
function refresh() {
  if (!S || S.stage !== 'play') return;
  scene.setGlints(spots().map(spot => ({ spot, seen: S.seen.includes(S.room + spot.id) })));
  $('jn').textContent = S.proof.length; $('place').textContent = ROOMS[S.room].name;
  $('spots').textContent = '';
  for (const s of spots()) { const b = el('button', '', s.label); b.onfocus = () => { if (!busy) { const r = scene.rect(s); scene.panTo(r[0] + r[2] / 2); } }; b.onclick = () => touch(s); $('spots').append(b); }
}
function touch(spot) {
  if (busy) return;
  const key = S.room + spot.id; if (!S.seen.includes(key)) S.seen.push(key);
  const t = spot.who ? TALK[spot.who] : spot;
  if (held) { const item = held, use = t.use?.[item]; return run(use ? use(api) : WRONG_USE(), use ? spot : null); }
  sound.click(); const list = t.say(api);
  if (list.length === 1 && list[0].run) { list[0].run(api); const f = after; after = null; refresh(); return f?.(); }
  run(list, spot);
}
function goRoom(id) {
  closeAll(); $('veil').textContent = ROOMS[id].name; $('veil').classList.add('on');
  setTimeout(() => { arrive(id); save(); setTimeout(() => $('veil').classList.remove('on'), 350); }, 420);
}
function arrive(id) { S.room = id; scene.setRoom(id); setHeld(null); $('creep').hidden = id !== 'orchard'; $('dock').hidden = id === 'orchard'; refresh(); if (id === 'orchard') startSneak(); }

/* ---------- the orchard ---------- */
let watching;
function startSneak() {
  clearInterval(watching);
  watching = setInterval(() => { // say when it is safe to go
    if (S?.room !== 'orchard' || !scene.sneak) return clearInterval(watching); if (busy) return;
    const s = scene.sneak, go = scene.clear, last = s.at === 5; $('fwd').classList.toggle('go', go);
    $('creepT').textContent = s.to !== s.at ? 'Running…' : go ? (last ? 'Clear. Run to the ladder!' : 'Clear. Run!') : last ? 'Wait. The ladder is next.' : 'Wait for the lantern.';
  }, 90);
  let caught = 0; $('skip').hidden = true;
  const go = () => scene.resumeSneak();
  const home = () => { S.flags.orchard = 1; run(SNEAK.after, null, () => goRoom('chamber')); };
  scene.startSneak(S.look, 0, { home, caught() { sound.thud(); caught++; if (caught >= 2) $('skip').hidden = false; run(SNEAK.caught[(caught - 1) % 2], null, go); } });
  scene.pauseSneak(); run(SNEAK.before, null, go); $('skip').onclick = () => { if (!busy) { scene.pauseSneak(); home(); } };
}
$('fwd').onclick = () => { if (!busy) scene.stepTo(1); }; $('bck').onclick = () => { if (!busy) scene.stepTo(-1); }; $('leave').onclick = () => { if (!busy) goRoom('tomb'); };
let press = null;
const cv = $('view');
cv.addEventListener('pointerdown', e => { if (busy || S?.stage !== 'play') return; press = { x: e.clientX, y: e.clientY, last: e.clientX, t: e.timeStamp, v: 0, far: false }; try { cv.setPointerCapture(e.pointerId); } catch { /* already gone */ } });
cv.addEventListener('pointermove', e => {
  if (!press) return;
  if (!press.far && Math.hypot(e.clientX - press.x, e.clientY - press.y) > 9) { press.far = true; scene.dragging = true; }
  if (press.far) { const d = scene.drag(e.clientX - press.last), dt = Math.max(.008, (e.timeStamp - press.t) / 1000); press.v = press.v * .6 + d / dt * .4; } press.last = e.clientX; press.t = e.timeStamp;
});
const lift = e => {
  if (!press) return; const p = press; press = null; scene.dragging = false;
  if (p.far) { scene.speed = e.timeStamp - p.t < 80 ? Math.max(-1800, Math.min(1800, p.v)) : 0; return; }
  if (e.type !== 'pointercancel') tapped = true;
};
// Act on the click, not on the finger lifting. Otherwise the same tap also lands on the panel it has just opened.
let tapped = false;
cv.addEventListener('click', e => {
  if (!tapped || busy) return; tapped = false;
  const b = cv.getBoundingClientRect(), [x, y] = scene.toRoom(e.clientX - b.left, e.clientY - b.top);
  if (S.room === 'orchard') { scene.tapped(x); return; }
  let best = null, size = 1e9;
  for (const s of spots()) { const [a, c, w, h] = scene.rect(s), m = 16; if (x > a - m && x < a + w + m && y > c - m && y < c + h + m && w * h < size) { best = s; size = w * h; } }
  if (best) touch(best); else if (held) setHeld(null);
});
cv.addEventListener('pointerup', lift); cv.addEventListener('pointercancel', lift);
addEventListener('keydown', e => { const d = { ArrowLeft: -1, ArrowRight: 1 }[e.key]; if (d && S?.stage === 'play' && !busy && !/INPUT/.test(e.target.tagName)) { if (S.room === 'orchard') { if (!e.repeat) scene.stepTo(d); } else scene.turn = d; } if (e.key === 'Escape') { closeAll(); setHeld(null); } });
addEventListener('keyup', () => { if (scene) scene.turn = 0; });

/* ---------- satchel ---------- */
const icon = k => `<svg viewBox="0 0 48 48" aria-hidden="true">${ITEMS[k].icon}</svg>`;
function drawBag(fresh) {
  $('bag').textContent = '';
  for (let i = 0; i < 4; i++) { const k = S.items[i]; if (!k) { $('bag').append(el('span', 'slot')); continue; } const b = el('button', 'slot' + (k === fresh ? ' new' : '') + (k === held ? ' held' : '')); b.innerHTML = icon(k); b.setAttribute('aria-label', ITEMS[k].name); b.onclick = () => held === k ? setHeld(null) : openItem(k); $('bag').append(b); }
}
function setHeld(k) { held = k; $('using').hidden = !k; if (k) $('usingT').textContent = `Tap who or what to use the ${ITEMS[k].name.toLowerCase()} on.`; drawBag(); }
function openItem(k) {
  if (busy) return; const it = ITEMS[k], d = dialog(it.name); const pic = el('div', 'bigicon'); pic.innerHTML = icon(k); d.append(pic);
  if (it.play) d.append(quote(...it.play)); d.append(el('p', '', it.text));
  const b = el('button', 'main', 'Use this'); b.onclick = () => { closeAll(); setHeld(k); }; d.append(b);
}

/* ---------- pop-up pages ---------- */
function quote(who, t, ref) { const q = el('blockquote', 'play'); const p = el('p'); p.textContent = plain(t); q.append(p, el('small', '', `${PEOPLE[who].name}. ${cite(ref)}`)); if (sound.hasVoice(who, plain(t))) { const b = el('button', 'hear', 'Hear it'); b.type = 'button'; b.onclick = () => sound.speak(who, plain(t), true); q.append(b); } return q; }
let opener = null;
function dialog(title) { opener = document.activeElement; const d = $('page'); d.textContent = ''; const h = el('header'), x = el('button', 'x', 'Close'); x.onclick = closeAll; h.append(el('h2', '', title), x); d.append(h); $('pageWrap').hidden = false; d.scrollTop = 0; d.focus({ preventScroll: true }); return d; }
function closeAll() { if ($('pageWrap').hidden) return; sound.hush(); $('pageWrap').hidden = true; opener?.focus?.({ preventScroll: true }); }
let backdrop = false; $('pageWrap').onpointerdown = e => { backdrop = e.target === $('pageWrap'); };
$('pageWrap').onclick = e => { if (backdrop && e.target === $('pageWrap')) closeAll(); backdrop = false; };

function openMap() {
  if (busy) return; $('mapB').classList.remove('news'); const d = dialog('Verona'), m = el('div', 'map');
  m.innerHTML = '<svg viewBox="0 0 320 300" aria-hidden="true"><rect width="320" height="300" fill="#e6d3a8"/><path d="M-10 70C70 20 90 130 150 120S210 20 260 60S300 190 200 210S90 220 60 310" fill="none" stroke="#7fa09a" stroke-width="26"/><path d="M-10 70C70 20 90 130 150 120S210 20 260 60S300 190 200 210S90 220 60 310" fill="none" stroke="#a9c0b0" stroke-width="10"/><g fill="#b5583f" stroke="#6b3527" stroke-width="2">' + [[30, 130], [58, 150], [92, 168], [40, 190], [120, 156], [170, 150], [196, 128], [226, 150], [160, 180], [205, 172], [250, 110], [120, 40], [170, 60], [200, 36], [110, 258], [160, 250], [210, 256], [280, 240]].map(([x, y]) => `<path d="M${x} ${y}l13-12 13 12v14h-26z"/>`).join('') + '</g><path d="M150 138l0-34 8-12 8 12v34z" fill="#8a4a38" stroke="#6b3527" stroke-width="2"/></svg>';
  for (const [id, x, y] of [['tomb', 78, 20], ['cell', 24, 40], ['chamber', 62, 76]]) { if (PLACES[id] && !S.flags[PLACES[id]]) continue; const b = el('button', 'pin' + (id === S.room ? ' here' : ''), ROOMS[id].name); b.style.left = x + '%'; b.style.top = y + '%'; if (id === S.room) b.append(el('small', '', 'You are here')); b.onclick = () => id === S.room ? closeAll() : goRoom(id === 'chamber' && !S.flags.orchard ? 'orchard' : id); m.append(b); }
  d.append(m); if (Object.values(PLACES).some(f => f && !S.flags[f])) d.append(el('p', 'hint', 'More of Verona opens as you learn more.'));
}
function openJournal() {
  if (busy) return; const d = dialog(`${S.name}’s journal`);
  d.append(el('p', 'lead', 'Juliet was buried two days ago, and died last night. Five things led to it.'));
  const ol = el('ol', 'proof');
  const found = ORDER.filter(k => S.proof.includes(k)); [...S.proof].forEach(k => { const li = el('li'); li.append(el('h3', '', PROOF[k].name), el('p', '', PROOF[k].text), quote(...PROOF[k].play)); ol.append(li); });
  for (let i = found.length; i < 5; i++) ol.append(el('li', 'blank', 'Still to find')); d.append(ol);
  const h = el('button', 'main', 'Give me a hint'), t = el('p', 'hint'); h.onclick = () => { t.textContent = hint(api); }; d.append(h, t);
  const k = el('div', 'keyrow'); k.append(el('p', 'play', 'Words on parchment are Shakespeare’s, from the play. Some speeches are shortened.'), el('p', 'game', 'Words on the dark panel were written for this game.')); d.append(k);
  const r = el('button', 'quiet', 'Start again from the beginning'); r.onclick = () => { if (r.dataset.sure) restart(); else { r.dataset.sure = 1; r.textContent = 'Tap again to erase your progress'; } }; d.append(r);
}
function openLock() {
  const d = dialog('The strongbox'), n = [0, 0]; d.append(el('p', '', 'Two brass wheels, and a line scratched above them in the Friar’s hand: “the hours of a borrowed death”.'));
  const row = el('div', 'dials'), msg = el('p', 'hint');
  n.forEach((_, i) => { const w = el('div', 'dial'), v = el('output', '', '0'), turn = by => () => { n[i] = (n[i] + by + 10) % 10; v.textContent = n[i]; sound.click(); }; const u = el('button', '', '▲'), q = el('button', '', '▼'); u.setAttribute('aria-label', `Wheel ${i + 1} up`); q.setAttribute('aria-label', `Wheel ${i + 1} down`); u.onclick = turn(1); q.onclick = turn(-1); w.append(u, v, q); row.append(w); });
  const b = el('button', 'main', 'Try the lid'); b.onclick = () => {
    if (n[0] !== 4 || n[1] !== 2) { sound.thud(); msg.textContent = S.items.includes('page') ? 'It holds. Your torn page may have the number.' : S.flags.herbal ? 'It holds. The number must be on the piece torn from the book.' : 'It holds. The Friar must have written the number down somewhere.'; return; }
    closeAll(); S.flags.box = 1;
    run([G('Forty-two. The lid lifts. Inside is one letter, sealed, addressed to Romeo in Mantua, and grubby from being carried about by someone who never got there.'), { who: 'friar', t: 'In the {meantime|meanwhile}, {against|by the time} thou shalt awake, shall Romeo by my letters know our {drift|plan}, and hither shall he come.', ref: '4.1' }, G('That was the plan. Romeo would have known she was only sleeping. He never read it.'), { run: s => { s.give('letter'); s.prove('letter'); } }], ROOMS.cell.spots.find(s => s.id === 'box'));
  };
  d.append(row, b, msg);
}
function openMix() {
  const d = dialog('The sleeping draught'); let step = 0, heard = -1, turns = 0, ready = false, colour = '#cfe0d6';
  d.append(el('p', '', 'Find the plant that does what each line says, and grind it in.'));
  const said = el('div'), bowl = el('div', 'bowl'), msg = el('p', 'hint'), jars = el('div', 'jars');
  bowl.innerHTML = '<svg viewBox="0 0 300 150" role="img" aria-label="A stone bowl"><path d="M50 40h200q-4 88-66 100h-68Q54 128 50 40z" fill="#a89a88"/><path d="M190 40h60q-4 88-66 100h-20q34-30 26-100z" fill="#74675d"/><ellipse cx="150" cy="40" rx="100" ry="24" fill="#4f453f"/><ellipse class="mix" cx="150" cy="44" rx="86" ry="17"/><g class="pestle"><path d="M143-30h16l4 74q-12 12-24 0z" fill="#e0d2b8"/><path d="M153-30h6l4 74q-4 6-10 6z" fill="#a8987f"/></g></svg><span class="grind"><i></i></span>';
  const mix = bowl.querySelector('.mix'), pestle = bowl.querySelector('.pestle'), bar = bowl.querySelector('.grind i'); mix.style.fill = colour;
  const draw = () => { said.textContent = ''; said.append(quote('friar', DRAUGHT[step][1], '4.1')); bar.style.width = turns * 100 + '%'; jars.classList.toggle('off', ready); if (step !== heard) { heard = step; sound.speak('friar', plain(DRAUGHT[step][1])); } };
  const grind = by => { if (!ready) return; turns = Math.min(1, turns + by); bar.style.width = turns * 100 + '%'; if (turns < 1) return;
    ready = false; turns = 0; step++; sound.chime(); if (step === DRAUGHT.length) { closeAll(); return run(DRAUGHT_DONE, ROOMS.cell.spots.find(s => s.id === 'mortar')); } msg.textContent = `That is ${step} of 4. Read the next line.`; button.hidden = true; draw(); };
  const button = el('button', 'quiet', 'Grind'); button.hidden = true; button.onclick = () => { sound.click(); grind(.26); };
  let last = null; const at = e => { const b = bowl.getBoundingClientRect(); return [e.clientX - b.left, e.clientY - b.top, b.width]; };
  bowl.onpointerdown = e => { last = at(e); bowl.setPointerCapture?.(e.pointerId); }; bowl.onpointerup = bowl.onpointercancel = () => { last = null; };
  bowl.onpointermove = e => { if (!last) return; const p = at(e), move = Math.hypot(p[0] - last[0], p[1] - last[1]); last = p; pestle.setAttribute('transform', `translate(${Math.max(-62, Math.min(62, (p[0] / p[2] - .5) * 220))} ${Math.max(-8, Math.min(8, (p[1] - 60) / 6))})`); grind(move / 900); };
  for (const k of ['fire', 'lily', 'poppy', 'wolf', 'dawn', 'still']) { const [name, does, c] = HERBS[k], b = el('button'); b.dataset.k = k; const s = el('i'); s.style.background = c; const t = el('span'); t.append(el('b', '', name), does); b.append(s, t);
    b.onclick = () => { if (ready) { msg.textContent = 'Grind this one in first.'; return; }
      if (k !== DRAUGHT[step][0]) { sound.thud(); mix.style.fill = '#1a1216'; said.textContent = ''; said.append(quote('friar', DRAUGHT_WRONG.t, DRAUGHT_WRONG.ref)); sound.speak('friar', plain(DRAUGHT_WRONG.t)); msg.textContent = 'The bowl turns black. You pour that away.'; setTimeout(() => { if (!ready && said.isConnected) { mix.style.fill = colour; draw(); } }, 2600); return; }
      sound.click(); colour = c; mix.style.fill = c; ready = true; button.hidden = false; msg.textContent = 'Now grind it. Stir the bowl with your finger, or tap Grind.'; draw(); }; jars.append(b); }
  d.append(said, bowl, button, msg, jars); draw();
}
function openChain() {
  const d = dialog('Their true descent'), pick = []; d.append(el('p', '', 'What happened first? Tap the five links in the order they happened.'));
  const list = el('div', 'chain'), msg = el('p', 'hint'), mix = ['news', 'poison', 'marriage', 'letter', 'potion'];
  const draw = () => list.querySelectorAll('button').forEach(b => { const i = pick.indexOf(b.dataset.k); b.firstChild.textContent = i < 0 ? '' : i + 1; b.classList.toggle('on', i >= 0); b.setAttribute('aria-pressed', i >= 0); });
  for (const k of mix) { const b = el('button'); b.dataset.k = k; b.append(el('i'), el('span', '', PROOF[k].name)); b.onclick = () => { const i = pick.indexOf(k); if (i >= 0) pick.splice(i, 1); else pick.push(k); sound.click(); msg.textContent = ''; draw(); }; list.append(b); }
  const b = el('button', 'main', 'Tell the Prince'); b.onclick = () => {
    if (pick.length < 5) { msg.textContent = 'Choose all five first.'; return; }
    const right = pick.filter((k, i) => k === ORDER[i]).length;
    if (right < 5) { sound.thud(); msg.textContent = `The Prince frowns. ${right === 0 ? 'None of them is' : right === 1 ? 'One is' : right + ' are'} in the right place. Tap a link to take it back.`; return; }
    closeAll(); sound.chime(); run(finale(api), ROOMS.tomb.spots[0]);
  };
  d.append(list, b, msg); draw();
}
function ending() {
  S.stage = 'end'; save(); stage(); paintPortrait($('endFace'), S.look);
  $('endName').textContent = `${S.name}, ${CALLINGS[S.calling].name.toLowerCase()}, who found the true descent`;
  const all = Object.entries(ROOMS).flatMap(([r, v]) => v.spots.map(s => r + s.id)); $('endCount').textContent = `You looked at ${S.seen.filter(k => all.includes(k)).length} of ${all.length} things in Verona, and met ${S.lines.length} passages of Shakespeare.`;
}
let toastT; function toast(t) { $('toast').textContent = t; $('toast').classList.add('on'); clearTimeout(toastT); toastT = setTimeout(() => $('toast').classList.remove('on'), 3200); }

/* ---------- making a character ---------- */
const CHOICES = {
  skin: ['Skin', [['#f0cdb0', 'Pale'], ['#dfab84', 'Light'], ['#c68a62', 'Tan'], ['#a2683f', 'Brown'], ['#79492e', 'Deep brown'], ['#4f2f22', 'Dark']]],
  style: ['Hair', [['short', 'Short'], ['curls', 'Curls'], ['long', 'Long'], ['braids', 'Braids'], ['hood', 'Hood up']]],
  hair: ['Hair colour', [['#1c1311', 'Black'], ['#3a2118', 'Dark brown'], ['#7a4a2a', 'Brown'], ['#a8472a', 'Red'], ['#d6ab62', 'Fair'], ['#b9b3a8', 'Grey']]],
  beard: ['Face', [['', 'Clean'], ['moustache', 'Moustache'], ['point', 'Pointed beard'], ['full', 'Full beard']]],
  hat: ['Hat', [['', 'No hat'], ['cap', 'Feathered cap']]],
  cloak: ['Cloak', [['#2f5d50', 'Green'], ['#2f4f7a', 'Blue'], ['#8e2f3c', 'Red'], ['#6a3f66', 'Plum'], ['#b57a2e', 'Ochre'], ['#4a474c', 'Grey']]]
};
let paintT; const preview = () => { cancelAnimationFrame(paintT); paintT = requestAnimationFrame(() => paintPortrait($('makeFace'), S.look, true)); };
function buildMaker() {
  const box = $('makeOpts'); box.textContent = '';
  const group = (name, label, list, get, set, swatch) => {
    const f = el('fieldset', swatch ? 'sw' : ''); f.append(el('legend', '', label));
    for (const [v, text] of list) { const l = el('label'), i = el('input'); i.type = 'radio'; i.name = name; i.value = v; i.id = `${name}-${text.replace(/\W/g, '')}`; i.checked = get() === v; i.onchange = () => { set(v); preview(); save(); }; const s = el('span', '', swatch ? '' : text); if (swatch) { s.style.background = v; i.setAttribute('aria-label', text); } l.append(i, s); f.append(l); }
    box.append(f); return f;
  };
  for (const k in CHOICES) group(k, CHOICES[k][0], CHOICES[k][1], () => S.look[k], v => { S.look[k] = v; if (k === 'style' && v === 'hood' && S.look.hat) { S.look.hat = ''; buildMaker(); } if (k === 'hat' && v && S.look.style === 'hood') { S.look.style = 'short'; buildMaker(); } }, k === 'skin' || k === 'hair' || k === 'cloak');
  const note = el('p', 'calling'); const say = () => { note.textContent = CALLINGS[S.calling].text; };
  group('calling', 'Trade', Object.entries(CALLINGS).map(([k, v]) => [k, v.name]), () => S.calling, v => { S.calling = v; say(); }).append(note); say();
}
$('surprise').onclick = () => { const any = a => a[Math.random() * a.length | 0]; for (const k in CHOICES) S.look[k] = any(CHOICES[k][1])[0]; if (S.look.style === 'hood') S.look.hat = ''; S.calling = any(Object.keys(CALLINGS)); buildMaker(); preview(); save(); };
$('name').oninput = e => { S.name = e.target.value; save(); };
$('makeForm').onsubmit = e => { e.preventDefault(); S.name = $('name').value.trim() || 'Stranger'; sound.wake(); enter(); };

/* ---------- moving between the title, the creator, the game and the end ---------- */
function stage() { const g = S?.stage; $('title').hidden = g !== undefined; $('make').hidden = g !== 'make'; $('hud').hidden = $('dock').hidden = g !== 'play'; if (g !== 'play') $('creep').hidden = true; $('end').hidden = g !== 'end'; document.body.dataset.stage = g || 'title'; if (scene) scene.drift = g !== 'play'; }
function enter() {
  S.stage = 'play'; stage(); paintPortrait($('face'), S.look); drawBag(); save();
  if (S.flags.begun) arrive(S.room); else { S.room = 'tomb'; scene.setRoom('tomb'); refresh(); run(PROLOGUE, null, () => run(INTRO(api), ROOMS.tomb.spots[0])); }
}
function make() { S = S && S.stage === 'make' ? S : fresh(); stage(); $('name').value = S.name; buildMaker(); preview(); $('make').scrollTop = 0; }
function restart() { closeAll(); const look = S.look, name = S.name, calling = S.calling; S = fresh(); Object.assign(S, { look, name, calling }); setHeld(null); make(); save(); }

$('talk').onclick = e => { if (!e.target.closest('button') && !$('next').hidden) next(); }; $('next').onclick = next;
$('mapB').onclick = openMap; $('jB').onclick = openJournal; $('lookB').onclick = () => { if (!busy) { scene.flash(); sound.click(); } };
$('cancelUse').onclick = () => setHeld(null); $('sndB').onclick = () => { const on = sound.toggle(); $('sndB').setAttribute('aria-pressed', on); $('sndB').setAttribute('aria-label', on ? 'Sound is on' : 'Sound is off'); };
const VKEY = KEY + '-voices'; let voicesOn = true; try { voicesOn = localStorage.getItem(VKEY) !== 'off'; } catch { /* no storage */ }
const drawVoices = () => { sound.setVoices(voicesOn); $('vocB').setAttribute('aria-pressed', voicesOn); $('vocB').setAttribute('aria-label', voicesOn ? 'Voices are on' : 'Voices are off'); };
$('vocB').onclick = () => { voicesOn = !voicesOn; drawVoices(); toast(voicesOn ? 'Voices on' : 'Voices off'); try { localStorage.setItem(VKEY, voicesOn ? 'on' : 'off'); } catch { /* no storage */ } }; drawVoices();
$('begin').onclick = () => { sound.wake(); make(); }; $('again').onclick = restart;

function boot() {
  try { scene = createScene(cv); } catch (e) { $('begin').hidden = true; $('wait').textContent = 'This game needs WebGL, and this browser has it switched off. Try opening it in Chrome.'; return; }
  setTimeout(() => {
    scene.setRoom('tomb'); scene.drift = true; $('wait').hidden = true; $('begin').hidden = false;
    const old = load();
    if (old?.stage === 'play') { $('resume').hidden = false; $('resume').textContent = `Continue as ${old.name}`; $('begin').textContent = 'New game'; $('begin').className = 'quiet'; $('resume').onclick = () => { sound.wake(); S = old; enter(); }; }
    else if (old?.stage === 'make') S = null, $('begin').onclick = () => { sound.wake(); S = old; make(); };
    // when the page is updated while someone is playing, put them straight back
    const hot = window.claude?.hot; hot?.snapshot?.(() => S ? { stage: S.stage } : {}); const back = d => { if (d?.stage === 'play' && load()?.stage === 'play') { S = load(); enter(); } }; hot?.ready ? hot.ready(back) : back(hot?.data);
    for (const id of ['cell', 'chamber']) (window.requestIdleCallback || setTimeout)(() => scene.prepare(id));
  }, 60);
}
stage(); boot();
window.game = { sound, get S() { return S; }, get scene() { return scene; }, touch: id => touch(spots().find(s => s.id === id)), get busy() { return busy; }, spots };
