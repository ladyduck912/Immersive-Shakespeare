// The Macbeth game itself: taps, conversations, memories, the satchel, the notebook, the puzzles and saving.
import { createScene } from './scene.js';
import { paintPortrait } from './art.js';
import * as sound from './sound.js';
import { createNotebook, freshNotebook } from './notebook.js';
import { ROOMS, PEOPLE, ITEMS, CALLINGS, PLACES, MAP, MEMORIES, CLUES, QUESTIONS, SUSPECTS, THEORY, NEEDED, TALK, PROLOGUE, INTRO, WRONG_USE, CLOCK, WALK, LETTER, CHARM, OBJECT, TOLD, HEATH, VISIONS, END, hint, G } from './story.js';

const $ = id => document.getElementById(id), KEY = 'immersive-shakespeare-macbeth-1';
const el = (tag, cls, text) => { const e = document.createElement(tag); if (cls) e.className = cls; if (text != null) e.textContent = text; return e; };
let S = null, scene = null, book = null, held = null, steps = [], after = null, busy = false, home = null;

/* ---------- saving ---------- */
const fresh = () => ({ name: '', calling: 'scribe', look: { skin: '#c68a62', hair: '#3a2118', style: 'curls', cloak: '#2f5d50', tunic: '#7d6b4c', hat: '', beard: '' }, stage: 'make', room: 'hall', flags: {}, items: [], seen: [], asked: [], recalled: [], lines: [], nb: freshNotebook() });
const save = () => { try { localStorage.setItem(KEY, JSON.stringify(S)); } catch { /* private browsing: play on without saving */ } };
const load = () => { try { const d = JSON.parse(localStorage.getItem(KEY)); return d && d.look ? { ...fresh(), ...d, nb: { ...freshNotebook(), ...d.nb } } : null; } catch { return null; } };

// what the story file can see and do
const api = {
  get name() { return S.name; }, get calling() { return S.calling; },
  flag: k => !!S.flags[k], set: k => { S.flags[k] = 1; }, has: k => S.items.includes(k), found: k => S.nb.found.includes(k), knows: k => S.nb.answers.includes(k), recalled: k => S.recalled.includes(k),
  give(k) { if (!S.items.includes(k)) S.items.push(k); sound.chime(); toast(`Added to your satchel: ${ITEMS[k].name}`); drawBag(k); },
  take(k) { S.items = S.items.filter(i => i !== k); drawBag(); },
  clue(k) { if (S.nb.found.includes(k)) return; S.nb.found.push(k); sound.chime(); toast(`New clue: ${CLUES[k].name}`); count(); },
  open(room) { if (S.flags[PLACES[room]]) return; S.flags[PLACES[room]] = 1; setTimeout(() => { sound.chime(); toast(`New on your map: ${ROOMS[room].name}`); $('mapB').classList.add('news'); }, 900); },
  ready: () => book.answered() >= NEEDED && ['man', 'woman', 'why'].every(k => S.nb.answers.includes(k)),
  hint() { steps.unshift(G(hint(api))); }, go: room => { after = () => goRoom(room); }, puzzle: k => { after = PUZZLES[k]; }, accuse: () => { after = accuse; }, finish: () => { after = ending; }
};
const count = () => { $('jn').textContent = `${book.answered()}/${book.total()}`; $('jB').classList.toggle('news', book.waiting() || (api.ready() && !S.flags.told)); };

/* ---------- who is who: a voice keeps its hood until the player has worked out whose it is ---------- */
const veiled = who => PEOPLE[who].until && !S.nb.answers.includes(PEOPLE[who].until);
const person = who => PEOPLE[who].until && !veiled(who) ? PEOPLE[PEOPLE[who].is] : PEOPLE[who];
const speaker = who => PEOPLE[who].is || who;

/* ---------- the talking panel ---------- */
function rich(node, text) {
  node.textContent = '';
  for (const part of text.split(/(\{[^}]+\})/)) {
    const m = part.match(/^\{(.+)\|(.+)\}$/);
    if (!m) { // keep a comma or full stop on the same line as the word before it
      const lead = node.lastChild?.className === 'keep' && part.match(/^[,.;:!?’]+/); if (lead) node.lastChild.append(lead[0]); node.append(lead ? part.slice(lead[0].length) : part); continue; }
    const b = el('button', 'word', m[1]); b.type = 'button'; b.onclick = e => { e.stopPropagation(); $('gloss').hidden = false; $('gloss').textContent = `“${m[1]}” means ${m[2]}.`; };
    const k = el('span', 'keep'); k.append(b); node.append(k);
  }
}
const plain = t => t.replace(/\{([^|}]+)\|[^}]+\}/g, '$1');
const cite = ref => `Act ${ref.split('.')[0]}, scene ${ref.split('.')[1]}`;
function show(s) {
  const p = $('talk'); p.className = 'sheet ' + (s.ref ? 'play' : 'game'); p.hidden = false; p.scrollTop = 0;
  const me = s.who === 'me', line = plain(s.t), voiced = !me && !!s.ref && !!s.who && sound.hasVoice(speaker(s.who), line);
  $('src').textContent = s.ref ? `From the play. ${cite(s.ref)}` : 'Written for this game';
  $('who').textContent = me ? S.name : s.who ? person(s.who).name : ''; $('who').hidden = !s.who; $('face').hidden = !me; rich($('text'), s.t); $('gloss').hidden = true; $('opts').textContent = ''; $('next').hidden = false;
  $('again2').hidden = !voiced; $('again2').onclick = () => sound.speak(speaker(s.who), line, true); if (voiced) sound.speak(speaker(s.who), line); else sound.hush();
  const soon = steps.find(x => x.ref && x.who); if (soon) sound.ready(speaker(soon.who), plain(soon.t));
  if (s.who && !me) { if (scene.remembering) scene.speak(s.who); else scene.face(s.who); }
  if (s.ref && !S.lines.includes(s.t)) S.lines.push(s.t);
}
function next() {
  while (steps.length) {
    const s = steps.shift();
    if (!s) continue;
    if (s.run) { s.run(api); save(); continue; }
    if (s.see) { open(s.see); return; }
    if (s.shut) { shut(); continue; }
    if (s.move) { scene.walkTo(...s.move); continue; }
    if (s.clash) { clash(...s.clash); return; }
    if (s.ask || s.pick) return choices(s);
    show(s); const n = steps[0]; if (n?.pick || n?.ask) choices(steps.shift()); return;
  }
  endTalk();
}
// ask: every question stays until it has been asked. pick: choose one.
function choices(step) {
  const all = (step.ask || step.pick).filter(Boolean), list = step.pick ? all : all.filter(o => !step.done?.has(o)); if (!list.length) return next();
  $('talk').hidden = false; $('next').hidden = true; $('opts').textContent = '';
  for (const o of list) {
    const old = o.id && !o.again && S.asked.includes(step.who + o.id), b = el('button', (o.ref ? 'opt play' : 'opt game') + (old ? ' old' : '')); b.append(el('span', '', plain(o.t)));
    if (o.ref || old) b.append(el('small', o.ref ? '' : 'plain', [o.ref && `From the play. ${cite(o.ref)}`, old && 'You have asked this.'].filter(Boolean).join(' ')));
    b.onclick = () => { sound.click(); if (step.pick) { steps = [...o.then, ...steps]; if (step.quiet || !o.ref && !o.say) return next(); return show({ who: 'me', t: o.t, ref: o.ref }); }
      (step.done ||= new Set()).add(o); if (o.id && !S.asked.includes(step.who + o.id)) S.asked.push(step.who + o.id);
      steps = o.last ? [...o.then] : [...o.then, step.live ? { ...step, ask: step.live(), done: undefined, gone: step.gone.add(o.id) } : step, ...steps]; show({ who: 'me', t: o.t, ref: o.ref }); };
    $('opts').append(b);
  }
  if (step.live) { const b = el('button', 'leave', 'That is all'); b.onclick = () => { sound.click(); steps = []; next(); }; $('opts').append(b); }
  $('talk').scrollTop = 0;
}
// A conversation. Its questions are worked out again after each answer, because an answer can open a new one.
function converse(who) {
  const t = TALK[who], gone = new Set(), live = () => t.asks(api).filter(o => o && !gone.has(o.id));
  return [...t.hello(api), { ask: live(), live, gone, who: who + ':' }];
}
function run(list, spot, done) { steps = [...list]; after = done || null; busy = true; document.body.classList.add('talking'); if (spot) scene.lookAt(spot); setHeld(null); $('talk').hidden = false; next(); if (!$('talk').hidden) $('talk').focus({ preventScroll: true }); }
function endTalk() {
  if (scene.remembering) shut(); sound.hush(); $('talk').hidden = true; busy = false; document.body.classList.remove('talking'); scene.release(); refresh(); save();
  if (after) { const f = after; after = null; f(); }
}

/* ---------- memories ---------- */
function open(id) {
  const m = MEMORIES[id], stage = () => { scene.remember(m, who => veiled(who) ? PEOPLE[who].look : person(who).look); $('when').hidden = false; $('when').className = m.vision ? 'vision' : ''; $('whenT').textContent = m.when; $('whereT').textContent = m.where; setTimeout(next, 1100); };
  steps = [...m.say, { shut: 1 }, ...steps]; $('talk').hidden = true; sound.hush(); sound.breath(); if (!S.recalled.includes(id)) S.recalled.push(id);
  const here = scene.room, there = ROOMS[here].paint || here; if (there === m.place && !m.vision) return stage();
  home ??= here; fadeTo('', () => { scene.setRoom(m.place, m.cast.reduce((a, c) => a + c.x, 0) / m.cast.length); stage(); });
}
function shut() { const more = steps.find(x => x)?.see; scene.forget(); $('when').hidden = true; if (home && !more) { const h = home; home = null; scene.setRoom(h); } }
function clash(a, b) { // steel on steel, and one of them goes out
  $('talk').hidden = true; scene.walkTo(a, 1010); scene.walkTo(b, 1130); const ring = n => { sound.clang(); $('flash').classList.remove('on'); void $('flash').offsetWidth; $('flash').classList.add('on'); if (n) setTimeout(ring, 420, n - 1); else { scene.vanish(b); setTimeout(next, 1500); } }; setTimeout(ring, 650, 3);
}

/* ---------- the room ---------- */
const spots = () => ROOMS[S.room].spots.filter(s => !s.gone?.(api));
function refresh() {
  if (S?.stage !== 'play' || scene.room !== S.room) return;
  scene.setGlints(spots().map(spot => ({ spot, seen: S.seen.includes(S.room + spot.id) }))); count(); $('place').textContent = ROOMS[S.room].name; $('spots').textContent = '';
  for (const s of spots()) { const b = el('button', '', s.label); b.onfocus = () => { if (!busy) { const r = scene.rect(s); scene.panTo(r[0] + r[2] / 2); } }; b.onclick = () => touch(s); $('spots').append(b); }
}
function touch(spot) {
  if (busy) return;
  const key = S.room + spot.id; if (!S.seen.includes(key)) S.seen.push(key);
  if (held) { const item = held, use = TALK[spot.who]?.use?.[item]; return run(use ? use(api) : WRONG_USE(), use ? spot : null); }
  sound.click(); if (spot.id === 'bell') sound.bell(); const list = spot.who ? converse(spot.who) : spot.say(api);
  if (list.length === 1 && list[0].run) { list[0].run(api); const f = after; after = null; refresh(); return f?.(); }
  run(list, spot);
}
function fadeTo(title, then) { $('veil').textContent = title; $('veil').classList.add('on'); setTimeout(() => { then(); setTimeout(() => $('veil').classList.remove('on'), 350); }, 420); }
function goRoom(id) { closeAll(); if (id === 'heath' && S.flags.told) id = 'charm'; busy = true; fadeTo(ROOMS[id].name, () => { busy = false; arrive(id); save(); }); }
function arrive(id) { S.room = id; scene.setRoom(id); setHeld(null); refresh(); if (id === 'charm') setTimeout(() => { if (!busy) run(HEATH(api), ROOMS.charm.spots[0]); }, 900); }

let press = null, tapped = false;
const cv = $('view');
cv.addEventListener('pointerdown', e => { if (busy || S?.stage !== 'play') return; press = { x: e.clientX, y: e.clientY, last: e.clientX, t: e.timeStamp, v: 0, far: false }; try { cv.setPointerCapture(e.pointerId); } catch { /* already gone */ } });
cv.addEventListener('pointermove', e => {
  if (!press) return;
  if (!press.far && Math.hypot(e.clientX - press.x, e.clientY - press.y) > 9) { press.far = true; scene.dragging = true; }
  if (press.far) { const d = scene.drag(e.clientX - press.last), dt = Math.max(.008, (e.timeStamp - press.t) / 1000); press.v = press.v * .6 + d / dt * .4; } press.last = e.clientX; press.t = e.timeStamp;
});
const lift = e => { if (!press) return; const p = press; press = null; scene.dragging = false; if (p.far) { scene.speed = e.timeStamp - p.t < 80 ? Math.max(-1800, Math.min(1800, p.v)) : 0; return; } if (e.type !== 'pointercancel') tapped = true; };
cv.addEventListener('pointerup', lift); cv.addEventListener('pointercancel', lift);
// Act on the click, not on the finger lifting. Otherwise the same tap also lands on the panel it has just opened.
cv.addEventListener('click', e => {
  if (!tapped || busy) return; tapped = false;
  const b = cv.getBoundingClientRect(), [x, y] = scene.toRoom(e.clientX - b.left, e.clientY - b.top); let best = null, size = 1e9;
  for (const s of spots()) { const [a, c, w, h] = scene.rect(s), m = 16; if (x > a - m && x < a + w + m && y > c - m && y < c + h + m && w * h < size) { best = s; size = w * h; } }
  if (best) touch(best); else if (held) setHeld(null);
});
addEventListener('keydown', e => { const d = { ArrowLeft: -1, ArrowRight: 1 }[e.key]; if (d && S?.stage === 'play' && !busy && !/INPUT|TEXTAREA/.test(e.target.tagName)) scene.turn = d; if (e.key === 'Escape') { closeAll(); setHeld(null); } });
addEventListener('keyup', () => { if (scene) scene.turn = 0; });

/* ---------- satchel ---------- */
const icon = k => `<svg viewBox="0 0 48 48" aria-hidden="true">${ITEMS[k].icon}</svg>`;
function drawBag(latest) {
  $('bag').textContent = '';
  for (let i = 0; i < 4; i++) { const k = S.items[i]; if (!k) { $('bag').append(el('span', 'slot')); continue; } const b = el('button', 'slot' + (k === latest ? ' new' : '') + (k === held ? ' held' : '')); b.innerHTML = icon(k); b.setAttribute('aria-label', ITEMS[k].name); b.onclick = () => held === k ? setHeld(null) : openItem(k); $('bag').append(b); }
}
function setHeld(k) { held = k; $('using').hidden = !k; if (k) $('usingT').textContent = `Tap who or what to use the ${ITEMS[k].name.toLowerCase().replace(/^the /, '')} on.`; drawBag(); }
function openItem(k) {
  if (busy) return; const it = ITEMS[k], d = dialog(it.name), pic = el('div', 'bigicon'); pic.innerHTML = icon(k); d.append(pic); if (it.play) d.append(quote(...it.play)); d.append(el('p', '', it.text));
  const b = el('button', 'main', 'Use this'); b.onclick = () => { closeAll(); setHeld(k); }; d.append(b);
}

/* ---------- pop-up pages ---------- */
function quote(who, t, ref) {
  const q = el('blockquote', 'play'), p = el('p'), line = plain(t); p.textContent = line; q.append(p, el('small', '', `${who === '*' ? '' : person(who).name + '. '}${cite(ref)}`));
  if (who !== '*' && sound.hasVoice(speaker(who), line)) { const b = el('button', 'hear', 'Hear it'); b.type = 'button'; b.onclick = () => sound.speak(speaker(who), line, true); q.append(b); } return q;
}
let opener = null;
function dialog(title) { opener = document.activeElement; const d = $('page'); d.textContent = ''; const h = el('header'), x = el('button', 'x', 'Close'); x.onclick = closeAll; h.append(el('h2', '', title), x); d.append(h); $('pageWrap').hidden = false; d.scrollTop = 0; d.focus({ preventScroll: true }); return d; }
function closeAll() { if ($('pageWrap').hidden) return; sound.hush(); $('pageWrap').hidden = true; if (S?.stage === 'play') count(); opener?.focus?.({ preventScroll: true }); }
let backdrop = false; $('pageWrap').onpointerdown = e => { backdrop = e.target === $('pageWrap'); };
$('pageWrap').onclick = e => { if (backdrop && e.target === $('pageWrap')) closeAll(); backdrop = false; };

function openMap() {
  if (busy) return; $('mapB').classList.remove('news'); const d = dialog(MAP.name), m = el('div', 'map');
  m.innerHTML = `<svg viewBox="0 0 320 340" aria-hidden="true"><rect width="320" height="340" fill="#cdbb90"/><path d="M0 262C70 246 120 270 180 256S270 240 320 252V340H0z" fill="#a39d6c"/><path d="M34 236C30 120 60 34 160 28S296 130 288 236C230 262 90 262 34 236z" fill="#b59a68" stroke="#5b4327" stroke-width="3"/>${Array.from({ length: 34 }, (_, i) => { const a = Math.PI * (1 + i / 33), x = 160 + Math.cos(a) * 128, y = 196 + Math.sin(a) * 166; return `<path d="M${x.toFixed(1)} ${y.toFixed(1)}v-14l4-6l4 6v14z" fill="#6d4d30"/>`; }).join('')}<path d="M62 92H150V152H62zM92 160H238V222H92zM186 46H262V104H186z" fill="#8a6440" stroke="#4a321e" stroke-width="3"/><path d="M62 122H150M92 191H238M186 75H262" stroke="#4a321e" stroke-width="2"/><path d="M150 238C140 270 110 290 100 330" fill="none" stroke="#7d6a45" stroke-width="12"/><path d="M196 300q8-34 20 0z" fill="#6f7674" stroke="#3b4042" stroke-width="2"/></svg>`;
  for (const [id, [x, y]] of Object.entries(MAP.pins)) { if (PLACES[id] && !S.flags[PLACES[id]]) continue; const here = id === (ROOMS[S.room].paint || S.room), b = el('button', 'pin' + (here ? ' here' : ''), ROOMS[id].name); b.style.left = x + '%'; b.style.top = y + '%'; if (here) b.append(el('small', '', 'You are here')); b.onclick = () => here ? closeAll() : goRoom(id); m.append(b); }
  d.append(m); if (Object.values(PLACES).some(f => f && !S.flags[f])) d.append(el('p', 'hint', MAP.more));
  const r = el('button', 'quiet', 'Start the game again'); r.onclick = () => { if (r.dataset.sure) restart(); else { r.dataset.sure = 1; r.textContent = 'Tap again to erase your progress'; } }; d.append(r);
}
function makeBook() {
  const faces = { grooms: { skin: '#c99a78', hair: '#5a4030', style: 'short', cloak: '#6d6a60', beard: 'moustache' } };
  book = createNotebook({ clues: CLUES, questions: QUESTIONS, suspects: SUSPECTS, theory: THEORY }, S.nb, {
    get trade() { return S.calling; }, save, quote, click: sound.click, right: sound.chime, wrong: sound.thud, hint: () => hint(api),
    face: (c, id) => paintPortrait(c, faces[id] || PEOPLE[{ princes: 'malcolm' }[id] || id].look),
    replay: id => { closeAll(); run([{ see: id === 'voices' && api.knows('man') && api.knows('woman') ? 'named' : id }], null, openBook); },
    answered(id) { count(); if (!['man', 'woman'].includes(id) || !api.knows('man') || !api.knows('woman') || api.recalled('named')) return false; closeAll(); run([{ see: 'named' }], null, openBook); return true; }
  });
}
function openBook() { if (busy) return; const d = dialog(`${S.name}’s notebook`); book.open(d); }
function accuse() {
  const d = dialog('Tell Macduff'); d.append(el('p', '', 'He will want all of it. Say it the way it happened.')); const box = el('div', 'nb-page'), msg = el('p', 'hint'), b = el('button', 'main', 'This is what happened'); msg.setAttribute('role', 'status');
  book.sentence(box, () => { msg.textContent = ''; }); d.append(box, b, msg);
  b.onclick = () => { if (!book.full()) { msg.textContent = 'Fill every gap first.'; return; } const bad = Object.entries(THEORY.slots).filter(([k, s]) => S.nb.theory[k] !== s.right).map(([k]) => k); if (bad.length) { sound.thud(); msg.textContent = OBJECT[bad[0]]; return; }
    closeAll(); sound.chime(); run(TOLD(api), ROOMS.hall.spots.find(s => s.id === 'macduff')); };
}

/* ---------- puzzles ---------- */
const spot = id => ROOMS[S.room].spots.find(s => s.id === id);
function inOrder(P, at, button) { // tap lines in the order they belong
  const d = dialog(P.title), pick = [], list = el('div', 'chain lines'), msg = el('p', 'hint'), n = P.lines.length; msg.setAttribute('role', 'status'); d.append(el('p', '', P.intro));
  const draw = () => list.querySelectorAll('button').forEach(b => { const i = pick.indexOf(+b.dataset.k); b.firstChild.textContent = i < 0 ? '' : i + 1; b.classList.toggle('on', i >= 0); b.setAttribute('aria-pressed', i >= 0); });
  for (const k of P.mix) { const t = P.lines[k], b = el('button', 'play'); b.dataset.k = k; const w = el('span', '', Array.isArray(t) ? t[0] : t); b.append(el('i'), w); b.onclick = () => { const i = pick.indexOf(k); if (i >= 0) pick.splice(i, 1); else pick.push(k); sound.click(); msg.textContent = ''; draw(); }; list.append(b); }
  const go = el('button', 'main', button); d.append(el('p', 'from', P.from)); go.onclick = () => { if (pick.length < n) { msg.textContent = `Choose all ${['', '', '', '', 'four', 'five', 'six'][n]} first.`; return; } const right = pick.filter((k, i) => k === i).length; if (right < n) { sound.thud(); msg.textContent = P.wrong(Math.min(right, n - 2)); return; } closeAll(); sound.chime(); run(P.done, spot(at)); };
  d.append(list, go, msg); draw();
}
const SYMBOL = { // carved signs, drawn in one stroke colour
  sun: '<circle cx="30" cy="30" r="11"/><path d="M30 6v8M30 46v8M6 30h8M46 30h8M13 13l6 6M41 41l6 6M47 13l-6 6M19 41l-6 6"/>', half: '<circle cx="30" cy="30" r="20"/><path d="M30 10a20 20 0 0 1 0 40z" class="full"/>', tree: '<path d="M30 54V22M30 34L16 22M30 40l16-14M30 26l-9-12M30 26l9-14"/>',
  bed: '<path d="M10 52V10h40v42M10 42h40M10 12q16 12 4 28M50 12q-16 12-4 28"/>', horse: '<path d="M10 44q2-18 16-18h14l6-14l6 8l-4 12v14M16 32v20M26 36v16M42 36v16M10 44l-4 6"/>', eye: '<path d="M6 30q24-24 48 0q-24 24-48 0z"/><circle cx="30" cy="30" r="7"/>', cross: '<path d="M30 6v48M14 22h32"/><circle cx="30" cy="22" r="10"/>', moon: '<path d="M38 8a22 22 0 1 0 0 44a26 26 0 0 1 0-44z"/>',
  boar: '<path d="M6 36q4-18 24-18q18 0 24 14l-8 6q-4 6-10 4v10M16 40v12M24 42v10M44 42v8M20 18l4-6l4 6l4-6l4 7"/>', wolf: '<path d="M4 30q12-10 28-8l6-12l4 8l6 1l8 9l-10 3q-2 6-6 8v13M14 34v18M22 36v16M34 36v16M4 30q-1 8 2 14"/>', raven: '<path d="M6 42q14-6 18-20q6-10 16-6l14 6l-12 3q-2 16-18 18l-6 9M24 43l-8 9M24 28q6 8 14 6"/>', ghost: '<path d="M16 54V26q0-16 14-16t14 16v28l-7-7l-7 7l-7-7z"/><path d="M25 26v5M35 26v5"/>'
};
function openWalk() {
  const d = dialog(WALK.title); d.append(el('p', '', WALK.intro)); let row = 0; const said = el('div'), floor = el('div', 'floor'), msg = el('p', 'hint'); msg.setAttribute('role', 'status');
  const draw = () => { said.textContent = ''; said.append(quote('voice1', WALK.rows[row][0], '2.1')); floor.querySelectorAll('.row').forEach(r => { const i = +r.dataset.i; r.className = 'row' + (i === row ? ' now' : i < row ? ' past' : ''); r.querySelectorAll('button').forEach(b => { b.disabled = i !== row; }); }); };
  [...WALK.rows.keys()].reverse().forEach(i => { const r = el('div', 'row'); r.dataset.i = i; for (const k of WALK.rows[i][2]) { const b = el('button'); b.dataset.k = k; b.setAttribute('aria-label', WALK.names[k]); b.innerHTML = `<svg viewBox="0 0 60 60" aria-hidden="true">${SYMBOL[k]}</svg>`;
    b.onclick = () => { if (k !== WALK.rows[row][1]) { sound.thud(); b.classList.add('bad'); setTimeout(() => b.classList.remove('bad'), 700); said.textContent = ''; said.append(quote('voice1', ...WALK.wrong)); msg.textContent = 'The stone groans under you. You step back.'; setTimeout(() => { if (said.isConnected) draw(); }, 2400); return; }
      sound.click(); b.classList.add('trod'); msg.textContent = ''; row++; if (row === WALK.rows.length) { sound.chime(); setTimeout(() => { closeAll(); run(WALK.done, spot('stones')); }, 500); return; } draw(); }; r.append(b); } floor.append(r); });
  d.append(said, floor, msg); draw();
}
function openCharm() {
  const d = dialog(CHARM.title), said = el('div'), pot = el('div', 'bowl pot'), msg = el('p', 'hint'), jars = el('div', 'jars'); let step = 0, turns = 0, ready = false; msg.setAttribute('role', 'status');
  d.append(el('p', '', CHARM.intro)); pot.innerHTML = '<svg viewBox="0 0 300 170" role="img" aria-label="An iron pot"><path d="M44 44q-14 116 70 120h72q84-4 70-120z" fill="#1f2023"/><path d="M52 60q-6 76 44 96q-24-40-24-96z" fill="#43454b"/><ellipse cx="150" cy="44" rx="108" ry="28" fill="#54565c"/><ellipse class="mix" cx="150" cy="47" rx="94" ry="21"/><g class="swirl"><path d="M86 47q30-16 64-10t58 14M210 52q-40 14-78 8" fill="none" stroke="#fff" stroke-opacity=".28" stroke-width="4" stroke-linecap="round"/></g><path class="pestle" d="M146-34h9l3 88q-8 7-15 0z" fill="#a8855a"/></svg><span class="grind"><i></i></span>';
  const mix = pot.querySelector('.mix'), spoon = pot.querySelector('.pestle'), bar = pot.querySelector('.grind i'); let colour = '#2d5a48'; mix.style.fill = colour;
  const draw = () => { said.textContent = ''; said.append(quote(CHARM.steps[step][2], CHARM.steps[step][1], '4.1')); if (!ready) sound.speak(CHARM.steps[step][2], plain(CHARM.steps[step][1])); jars.classList.toggle('off', ready); };
  const stir = by => { if (!ready) return; turns = Math.min(1, turns + by); bar.style.width = turns * 100 + '%'; if (turns < 1) return; ready = false; turns = 0; step++; bar.style.width = 0; sound.chime(); button.hidden = true; if (step === CHARM.steps.length) { closeAll(); return run(VISIONS, null); } msg.textContent = `That is ${step} of ${CHARM.steps.length}.`; draw(); };
  const button = el('button', 'quiet', 'Stir'); button.hidden = true; button.onclick = () => { sound.click(); stir(.26); };
  let last = null; const at = e => { const b = pot.getBoundingClientRect(); return [e.clientX - b.left, e.clientY - b.top, b.width]; };
  pot.onpointerdown = e => { last = at(e); pot.setPointerCapture?.(e.pointerId); }; pot.onpointerup = pot.onpointercancel = () => { last = null; };
  pot.onpointermove = e => { if (!last) return; const p = at(e), far = Math.hypot(p[0] - last[0], p[1] - last[1]); last = p; spoon.setAttribute('transform', `translate(${Math.max(-76, Math.min(76, (p[0] / p[2] - .5) * 240))} ${Math.max(-10, Math.min(10, (p[1] - 60) / 5))})`); stir(far / 900); };
  for (const k of CHARM.order) { const [name, what, c] = CHARM.jars[k], b = el('button'), s = el('i'), t = el('span'); b.dataset.k = k; s.style.background = c; t.append(el('b', '', name), what); b.append(s, t);
    b.onclick = () => { if (ready) { msg.textContent = 'Stir this one in first.'; return; } if (k !== CHARM.steps[step][0]) { sound.thud(); msg.textContent = CHARM.wrong; return; }
      sound.click(); sound.speak('w1', CHARM.chant[0]); colour = c; mix.style.fill = c; ready = true; button.hidden = false; b.disabled = true; said.textContent = ''; said.append(quote('w1', ...CHARM.chant)); msg.textContent = 'Now stir. Move your finger round the pot, or tap Stir.'; jars.classList.add('off'); d.scrollTop = 0; }; jars.append(b); }
  d.append(said, pot, button, msg, jars); draw();
}
const PUZZLES = { clock: () => inOrder(CLOCK, 'candle', 'That was the night'), letter: () => inOrder(LETTER, 'casket', 'Join the strips'), walk: openWalk, charm: openCharm };

function ending() {
  S.stage = 'end'; save(); stage(); scene.setRoom('heath'); paintPortrait($('endFace'), S.look); $('endName').textContent = `${S.name}, ${CALLINGS[S.calling].name.toLowerCase()}, who listened in the dark`;
  const q = $('endQuote'); q.textContent = ''; q.append(...quote(...END.quote).childNodes);
  $('endCount').textContent = `You answered ${book.answered()} of ${book.total()} questions, saw ${S.recalled.length} of ${Object.keys(MEMORIES).length} memories and visions, and met ${S.lines.length} passages of Shakespeare. The other trades see things you did not.`;
}
let toastT; function toast(t) { $('toast').textContent = t; $('toast').classList.add('on'); clearTimeout(toastT); toastT = setTimeout(() => $('toast').classList.remove('on'), 3200); }

/* ---------- making a character ---------- */
const CHOICES = {
  skin: ['Skin', [['#f0cdb0', 'Pale'], ['#dfab84', 'Light'], ['#c68a62', 'Tan'], ['#a2683f', 'Brown'], ['#79492e', 'Deep brown'], ['#4f2f22', 'Dark']]],
  style: ['Hair', [['short', 'Short'], ['curls', 'Curls'], ['long', 'Long'], ['braids', 'Braids'], ['hood', 'Hood up']]],
  hair: ['Hair colour', [['#1c1311', 'Black'], ['#3a2118', 'Dark brown'], ['#7a4a2a', 'Brown'], ['#a8472a', 'Red'], ['#d6ab62', 'Fair'], ['#b9b3a8', 'Grey']]],
  beard: ['Face', [['', 'Clean'], ['moustache', 'Moustache'], ['short', 'Short beard'], ['full', 'Full beard'], ['forked', 'Forked beard']]],
  hat: ['Head', [['', 'Bare'], ['cap', 'Wool cap'], ['veil', 'Linen veil']]],
  cloak: ['Cloak', [['#2f5d50', 'Green'], ['#2f4f7a', 'Blue'], ['#8e2f3c', 'Red'], ['#6a4058', 'Heather'], ['#a8752e', 'Ochre'], ['#4a474c', 'Grey']]]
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
  const note = el('p', 'calling'), say = () => { note.textContent = CALLINGS[S.calling].text; };
  group('calling', 'Trade', Object.entries(CALLINGS).map(([k, v]) => [k, v.name]), () => S.calling, v => { S.calling = v; say(); }).append(note, el('p', 'calling', 'Each trade finds clues and memories that the others cannot.')); say();
}
$('surprise').onclick = () => { const any = a => a[Math.random() * a.length | 0]; for (const k in CHOICES) S.look[k] = any(CHOICES[k][1])[0]; if (S.look.style === 'hood') S.look.hat = ''; S.calling = any(Object.keys(CALLINGS)); buildMaker(); preview(); save(); };
$('name').oninput = e => { S.name = e.target.value; save(); };
$('makeForm').onsubmit = e => { e.preventDefault(); S.name = $('name').value.trim() || 'Stranger'; sound.wake(); enter(); };

/* ---------- moving between the title, the creator, the game and the end ---------- */
function stage() { const g = S?.stage; $('title').hidden = g !== undefined; $('make').hidden = g !== 'make'; $('hud').hidden = $('dock').hidden = g !== 'play'; $('end').hidden = g !== 'end'; document.body.dataset.stage = g || 'title'; if (scene) scene.drift = g !== 'play'; }
function enter() {
  S.stage = 'play'; makeBook(); stage(); paintPortrait($('face'), S.look); drawBag(); save(); home = null;
  if (S.flags.begun) return arrive(S.room);
  S.room = 'hall'; scene.setRoom('omen'); count(); run(PROLOGUE, null, () => { busy = true; fadeTo('Inverness', () => { scene.setRoom('hall'); refresh(); run(INTRO(api), null); }); });
}
function make() { S = S && S.stage === 'make' ? S : fresh(); stage(); $('name').value = S.name; buildMaker(); preview(); $('make').scrollTop = 0; }
function restart() { closeAll(); const { look, name, calling } = S; S = fresh(); Object.assign(S, { look, name, calling }); setHeld(null); make(); save(); }

$('talk').onclick = e => { if (!e.target.closest('button') && !$('next').hidden) next(); }; $('next').onclick = next;
$('mapB').onclick = openMap; $('jB').onclick = openBook; $('lookB').onclick = () => { if (!busy) { scene.flash(); sound.click(); } };
$('cancelUse').onclick = () => setHeld(null); $('sndB').onclick = () => { const on = sound.toggle(); $('sndB').setAttribute('aria-pressed', on); $('sndB').setAttribute('aria-label', on ? 'Sound is on' : 'Sound is off'); };
const VKEY = KEY + '-voices'; let voicesOn = true; try { voicesOn = localStorage.getItem(VKEY) !== 'off'; } catch { /* no storage */ }
const drawVoices = () => { sound.setVoices(voicesOn); $('vocB').setAttribute('aria-pressed', voicesOn); $('vocB').setAttribute('aria-label', voicesOn ? 'Voices are on' : 'Voices are off'); };
$('vocB').onclick = () => { voicesOn = !voicesOn; drawVoices(); toast(voicesOn ? 'Voices on' : 'Voices off'); try { localStorage.setItem(VKEY, voicesOn ? 'on' : 'off'); } catch { /* no storage */ } }; drawVoices();
$('begin').onclick = () => { sound.wake(); make(); }; $('again').onclick = restart;

function boot() {
  try { scene = createScene(cv); } catch (e) { console.error(e); $('begin').hidden = true; $('wait').textContent = 'This game needs WebGL, and this browser has it switched off. Try opening it in Chrome.'; return; }
  setTimeout(() => {
    scene.setRoom('omen'); scene.drift = true; $('wait').hidden = true; $('begin').hidden = false; const old = load();
    if (old?.stage === 'play') { $('resume').hidden = false; $('resume').textContent = `Continue as ${old.name}`; $('begin').textContent = 'New game'; $('begin').className = 'quiet'; $('resume').onclick = () => { sound.wake(); S = old; enter(); }; }
    else if (old?.stage === 'make') $('begin').onclick = () => { sound.wake(); S = old; make(); };
    // when the page is updated while someone is playing, put them straight back
    const hot = window.claude?.hot; hot?.snapshot?.(() => S ? { stage: S.stage } : {}); const back = d => { if (d?.stage === 'play' && load()?.stage === 'play') { S = load(); enter(); } }; hot?.ready ? hot.ready(back) : back(hot?.data);
    for (const id of ['hall', 'king', 'lady']) (window.requestIdleCallback || setTimeout)(() => scene.prepare(id));
  }, 60);
}
stage(); boot();
window.game = { get S() { return S; }, get scene() { return scene; }, get book() { return book; }, touch: id => touch(spots().find(s => s.id === id)), get busy() { return busy; }, spots, setHeld, goRoom };
