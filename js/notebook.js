// The detective's notebook, for any play. It draws itself inside an element you give it and keeps everything in `state`.
//
// data (from the play's story file):
//   clues      id: { name, kind, text, play?: [who, line, ref], from?: memory id }
//   questions  [{ id, ask, pairs: [[clue, clue], ...], answer, trade? }]          two clues that belong together answer one
//   suspects   id: { name, role, facts: [{ c: clue id, or q: question id, t }] }  a fact shows once its clue or answer is found
//   theory     { parts: ['text', slot id, 'text', ...], slots: { id: { ask, options: { id: { t, for: [refs], against: [[ref, why]] } } } } }
//              a ref is a clue id, or 'q:' and a question id. Nothing here assumes one culprit: a slot can be about anything.
// state (saved with the game): { found: [], answers: [], stamps: {}, notes: {}, theory: {}, tab }
// hooks: save(), quote(who, line, ref) -> element, face(canvas, id), replay(memory id), answered(question id), right(), wrong(), click(), hint() -> text
export const freshNotebook = () => ({ found: [], answers: [], stamps: {}, notes: {}, theory: {}, tab: 'theory' });

const el = (tag, cls, text) => { const e = document.createElement(tag); if (cls) e.className = cls; if (text != null) e.textContent = text; return e; };
const STAMPS = [['trust', 'Trust'], ['unsure', 'Unsure'], ['suspect', 'Suspect']];

export function createNotebook(data, state, hooks) {
  const { clues, suspects, theory } = data;
  const has = ref => ref.startsWith('q:') ? state.answers.includes(ref.slice(2)) : state.found.includes(ref);
  const question = id => data.questions.find(q => q.id === id);
  const label = ref => ref.startsWith('q:') ? question(ref.slice(2)).ask : clues[ref].name;
  // A question is ready when the player holds a pair that answers it.
  const ready = q => !state.answers.includes(q.id) && q.pairs.some(p => p.every(c => state.found.includes(c)));

  /* ---------- theory ---------- */
  // Also used on its own, when the player finally says what happened.
  function sentence(box, changed) {
    let open = null;
    const say = el('p', 'nb-say'), under = el('div', 'nb-under');
    const draw = () => {
      say.textContent = ''; under.textContent = '';
      for (const part of theory.parts) {
        const slot = theory.slots[part]; if (!slot) { say.append(part); continue; }
        const v = state.theory[part], b = el('button', 'nb-gap' + (v ? '' : ' empty') + (open === part ? ' open' : ''), v ? slot.options[v].t : 'choose'); b.type = 'button';
        b.setAttribute('aria-expanded', open === part); b.setAttribute('aria-label', `${slot.ask} ${v ? slot.options[v].t : 'Not chosen yet'}`);
        b.onclick = () => { hooks.click(); open = open === part ? null : part; draw(); }; say.append(b);
      }
      if (!open) return;
      const slot = theory.slots[open], v = state.theory[open], row = el('div', 'nb-options'); under.append(el('h3', '', slot.ask), row);
      for (const [id, o] of Object.entries(slot.options)) { const b = el('button', id === v ? 'on' : '', o.t); b.setAttribute('aria-pressed', id === v); b.onclick = () => { hooks.click(); state.theory[open] = id; hooks.save(); changed?.(); draw(); }; row.append(b); }
      if (!v) return;
      const o = slot.options[v], yes = o.for.filter(has), no = o.against.filter(([ref]) => has(ref));
      const side = (cls, title, list) => { const d = el('div', cls); d.append(el('h4', '', title)); if (list.length) { const ul = el('ul'); list.forEach(t => ul.append(el('li', '', t))); d.append(ul); } return d; };
      under.append(side('nb-for', yes.length ? 'What supports it' : 'Nothing you have found supports it yet', yes.map(r => r.startsWith('q:') ? question(r.slice(2)).answer : `${label(r)}. ${clues[r].text}`)));
      if (no.length) under.append(side('nb-against', 'What speaks against it', no.map(([, why]) => why)));
    };
    draw(); box.append(say, under); return { draw };
  }
  function theoryPage(box) {
    box.append(el('p', 'nb-lead', 'What do you think happened? Tap a gap to fill it. You can change your mind whenever you like.'));
    sentence(box); box.append(note('theory', 'In your own words', 'Anything that bothers you, or that you want to remember', 4));
  }
  function note(id, title, hint, rows = 2) {
    const l = el('label', 'nb-note', title), t = el('textarea'); t.rows = rows; t.placeholder = hint; t.maxLength = 1500; t.value = state.notes[id] || ''; t.oninput = () => { state.notes[id] = t.value; hooks.save(); }; l.append(t); return l;
  }

  /* ---------- people ---------- */
  function peoplePage(box) {
    for (const [id, p] of Object.entries(suspects)) {
      const card = el('section', 'nb-person'), head = el('div', 'nb-head'), face = el('canvas'), who = el('div'); face.width = face.height = 132; hooks.face(face, id);
      who.append(el('h3', '', p.name), el('p', '', p.role)); head.append(face, who); card.append(head);
      const facts = p.facts.filter(f => f.c ? has(f.c) : has('q:' + f.q)); if (facts.length) { const ul = el('ul'); facts.forEach(f => ul.append(el('li', '', f.t))); card.append(ul); } else card.append(el('p', 'nb-none', 'You know nothing for certain yet.'));
      const row = el('div', 'nb-stamps'); row.setAttribute('role', 'group'); row.setAttribute('aria-label', `What you think of ${p.name}`);
      const draw = () => { row.textContent = ''; for (const [k, t] of STAMPS) { const on = state.stamps[id] === k, b = el('button', on ? 'on ' + k : k, t); b.setAttribute('aria-pressed', on); b.onclick = () => { hooks.click(); if (on) delete state.stamps[id]; else state.stamps[id] = k; hooks.save(); draw(); }; row.append(b); } }; draw();
      card.append(row, note('p:' + id, 'Your notes', `What about ${p.name}?`)); box.append(card);
    }
  }

  /* ---------- clues ---------- */
  function cluesPage(box) {
    if (!state.found.length) return void box.append(el('p', 'nb-lead', 'Nothing yet. Look around, and ask people questions.'));
    for (const id of [...state.found].reverse()) {
      const c = clues[id], card = el('section', 'nb-clue'); card.append(el('p', 'nb-kind', c.kind), el('h3', '', c.name), el('p', '', c.text)); if (c.play) card.append(hooks.quote(...c.play));
      const links = data.questions.filter(q => state.answers.includes(q.id) && q.pairs.some(p => p.includes(id) && p.every(x => state.found.includes(x))));
      for (const q of links) { const other = q.pairs.find(p => p.includes(id) && p.every(x => state.found.includes(x))).find(x => x !== id); card.append(el('p', 'nb-link', `With “${clues[other].name}”: ${q.answer}`)); }
      if (c.from) { const b = el('button', 'nb-again', 'See the memory again'); b.onclick = () => hooks.replay(c.from); card.append(b); }
      box.append(card);
    }
  }

  /* ---------- questions ---------- */
  function questionsPage(box, redraw) {
    const list = data.questions.filter(q => !q.trade || q.trade === hooks.trade), open = list.filter(q => !state.answers.includes(q.id)), done = list.filter(q => state.answers.includes(q.id));
    box.append(el('p', 'nb-lead', open.length ? 'Choose a question, then the two clues that answer it together.' : 'You have answered everything. What does it add up to?'));
    for (const q of open) {
      const d = el('section', 'nb-q'), b = el('button', 'nb-ask', q.ask), inside = el('div', 'nb-pick'); inside.hidden = true; b.setAttribute('aria-expanded', false); d.append(b, inside); box.append(d);
      b.onclick = () => { hooks.click(); const was = !inside.hidden; box.querySelectorAll('.nb-pick').forEach(x => { x.hidden = true; }); box.querySelectorAll('.nb-ask').forEach(x => x.setAttribute('aria-expanded', false)); if (was) return; inside.hidden = false; b.setAttribute('aria-expanded', true); fill(); };
      const fill = () => {
        inside.textContent = ''; if (state.found.length < 2) return void inside.append(el('p', 'nb-none', 'You need at least two clues first.'));
        let picked = []; const msg = el('p', 'nb-msg'), chips = el('div', 'nb-chips'); msg.setAttribute('role', 'status'); inside.append(chips, msg);
        for (const c of state.found) { const k = el('button', '', clues[c].name); k.setAttribute('aria-pressed', false); chips.append(k);
          k.onclick = () => { hooks.click(); msg.textContent = ''; if (picked.includes(c)) { picked = picked.filter(x => x !== c); k.classList.remove('on'); k.setAttribute('aria-pressed', false); return; }
            picked.push(c); k.classList.add('on'); k.setAttribute('aria-pressed', true); if (picked.length < 2) { msg.textContent = `“${clues[c].name}”, and what else?`; return; }
            if (q.pairs.some(p => p.every(x => picked.includes(x)))) { state.answers.push(q.id); hooks.right(); hooks.save(); if (hooks.answered(q.id)) return; redraw(q.id); return; }
            hooks.wrong(); const half = q.pairs.some(p => p.some(x => picked.includes(x))), waiting = !q.pairs.some(p => p.every(x => state.found.includes(x)));
            msg.textContent = half ? waiting ? 'One of those matters here. The other half is something you have not found yet.' : 'One of those matters here. The other does not.' : 'Those two do not answer it.'; picked = []; chips.querySelectorAll('.on').forEach(x => { x.classList.remove('on'); x.setAttribute('aria-pressed', false); }); }; }
      };
    }
    for (const q of done.reverse()) { const d = el('section', 'nb-q done'); d.dataset.q = q.id; d.append(el('h3', '', q.ask), el('p', '', q.answer)); box.append(d); }
    const h = el('button', 'nb-again', 'Give me a hint'), t = el('p', 'nb-msg'); h.onclick = () => { t.textContent = hooks.hint(); }; box.append(h, t);
  }

  const PAGES = { theory: ['Theory', theoryPage], people: ['People', peoplePage], clues: ['Clues', cluesPage], questions: ['Questions', questionsPage] };
  function open(host) {
    const tabs = el('div', 'nb-tabs'), page = el('div', 'nb-page'); tabs.setAttribute('role', 'tablist'); page.setAttribute('role', 'tabpanel'); host.append(tabs, page);
    const draw = fresh => {
      tabs.textContent = ''; page.textContent = '';
      for (const [id, [name]] of Object.entries(PAGES)) { const b = el('button', '', name), on = state.tab === id; b.setAttribute('role', 'tab'); b.setAttribute('aria-selected', on); if (id === 'questions' && data.questions.some(q => (!q.trade || q.trade === hooks.trade) && ready(q))) b.classList.add('news'); b.onclick = () => { hooks.click(); state.tab = id; hooks.save(); draw(); }; tabs.append(b); }
      PAGES[state.tab][1](page, draw); page.scrollTop = 0; if (fresh) page.querySelector(`[data-q="${fresh}"]`)?.scrollIntoView({ block: 'center' });
    };
    draw();
  }
  const mine = () => data.questions.filter(q => !q.trade || q.trade === hooks.trade);
  return { open, sentence, has, total: () => mine().length, answered: () => mine().filter(q => state.answers.includes(q.id)).length, waiting: () => mine().some(ready), full: () => Object.keys(theory.slots).every(k => state.theory[k]) };
}
