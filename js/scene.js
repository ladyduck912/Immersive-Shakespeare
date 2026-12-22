// Draws a room in 2D with Three.js: flat painted layers, an orthographic camera and candlelight in a shader.
import * as THREE from '../vendor/three.module.min.js';
import { ROOM_W, ROOM_H, FIG_W, FIG_H, paintRoom, paintFront, paintFigure, paintArm, ARM_W, ARM_H, paintCovers, COVERS } from './art.js';
import { ROOMS, SETS, PEOPLE } from './story.js';

const place = id => ROOMS[id] || SETS[id];

// Memories that happened in the room you are standing in are acted out there by ghosts.
// Set this to false to show every memory as a dream in its own painted place instead.
export const GHOSTS = true;

const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
const MAX = 6;
const TINT = { fire: [1.05, .66, .34], day: [.5, .66, .74], moon: [.36, .56, .8] };
const dream = { value: 0 }, clock = { value: 0 };   // dream is 1 inside a memory
const lamp = { amb: { value: new THREE.Vector3(.5, .5, .5) }, pos: { value: Array.from({ length: MAX }, () => new THREE.Vector4(0, 0, 1, 0)) }, col: { value: Array.from({ length: MAX }, () => new THREE.Vector3()) } };

function painted(canvas, w, h, dim = 1) {
  const map = new THREE.CanvasTexture(canvas);
  map.generateMipmaps = false; map.minFilter = THREE.LinearFilter; map.premultiplyAlpha = true; map.colorSpace = THREE.NoColorSpace;
  const m = new THREE.ShaderMaterial({
    transparent: true, premultipliedAlpha: true, depthTest: false, depthWrite: false,
    uniforms: { map: { value: map }, amb: lamp.amb, pos: lamp.pos, col: lamp.col, dim: { value: dim }, floor: { value: -1e5 }, ghost: { value: 0 }, gold: { value: 0 }, fade: { value: 1 }, dream, clock },
    vertexShader: 'varying vec2 u,p;void main(){u=uv;vec4 w=modelMatrix*vec4(position,1.);p=w.xy;gl_Position=projectionMatrix*viewMatrix*w;}',
    fragmentShader: `uniform sampler2D map;uniform vec3 amb;uniform vec4 pos[${MAX}];uniform vec3 col[${MAX}];uniform float dim,floor,dream,clock,ghost,gold,fade;varying vec2 u,p;
      void main(){vec4 t=texture2D(map,u+(dream*.0028+ghost*.005)*vec2(sin(p.y*.013+clock),cos(p.x*.011+clock*.8)));if(p.y<floor)t*=0.;vec3 l=amb;for(int i=0;i<${MAX};i++){float d=max(0.,1.-distance(p,pos[i].xy)/pos[i].z);l+=col[i]*pos[i].w*d*d*(3.-2.*d);}vec3 c=t.rgb*l*dim;float g=dot(c,vec3(.3,.59,.11));c=mix(c,g*vec3(1.16,1.04,.92)*1.12+t.a*vec3(.075,.06,.07),dream*.5);
        if(gold>0.){float q=dot(t.rgb,vec3(.3,.59,.11));c=mix(c,q*vec3(1.35,.92,.34)+t.a*vec3(.1,.05,.0),gold);}
        if(ghost>0.){ // a pale figure that gives off its own light, thinning out towards the floor
          float q=dot(t.rgb,vec3(.3,.59,.11)),h=0.;for(int i=0;i<4;i++){float a=float(i)*1.5708;h+=texture2D(map,u+vec2(cos(a)*.034,sin(a)*.018)).a;}
          float k=smoothstep(.0,.3,u.y)*(.9+.1*sin(clock*1.7+p.x*.01));vec3 e=mix(q*vec3(.8,1.02,1.12)*1.3,t.rgb*1.15,.42)+t.a*vec3(.03,.075,.1);
          c=(e*.94+(h*.25)*(1.-t.a)*vec3(.2,.36,.42))*k;t.a*=.8*k;}
        gl_FragColor=vec4(c,t.a)*fade;}`
  });
  return new THREE.Mesh(new THREE.PlaneGeometry(w, h), m);
}
function glowMaterial(rgb, star) { // star: the glint on things you can tap. Otherwise a flame with a halo.
  return new THREE.ShaderMaterial({
    transparent: true, depthTest: false, depthWrite: false, blending: THREE.AdditiveBlending,
    uniforms: { c: { value: new THREE.Vector3(...rgb) }, a: { value: 1 } },
    vertexShader: 'varying vec2 u;void main(){u=uv*2.-1.;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
    fragmentShader: star
      ? 'uniform vec3 c;uniform float a;varying vec2 u;void main(){float r=length(u);float s=max(0.,1.-abs(u.x)*9.)*max(0.,1.-abs(u.y))+max(0.,1.-abs(u.y)*9.)*max(0.,1.-abs(u.x));gl_FragColor=vec4(c,a*(s*.9+pow(max(0.,1.-r),3.)*.8));}'
      : 'uniform vec3 c;uniform float a;varying vec2 u;void main(){float r=length(u);float f=max(0.,1.-length(vec2(u.x*11.,(u.y-.01)*5.2+abs(u.x)*6.)));gl_FragColor=vec4(mix(c,vec3(1.,.93,.7),f),a*(pow(max(0.,1.-r),2.6)*.5+smoothstep(0.,.35,f)));}'
  });
}
const plane = new THREE.PlaneGeometry(1, 1), Y = y => -y;

export function createScene(canvas) {
  const gl = new THREE.WebGLRenderer({ canvas, antialias: false, powerPreference: 'low-power' });
  gl.setClearColor(0x0f080b, 1); gl.outputColorSpace = THREE.LinearSRGBColorSpace;
  const scene = new THREE.Scene(), cam = new THREE.OrthographicCamera(-1, 1, 1, -1, -10, 10);
  const cache = {}, view = { x: 700, y: 500, z: 1 }, goal = { x: 700, y: 500, z: 1 };
  let room = null, group = null, front = null, flames = [], glints = [], people = {}, dust, focus = null, speed = 0, dimmed = 0, dimTo = 0, flashUntil = 0, vw = 1, vh = 1, base = 1, now = 0, dragging = false, drift = false, turn = 0;

  // floating dust
  { const n = 60, a = new Float32Array(n * 3); for (let i = 0; i < n; i++) { a[i * 3] = Math.random() * ROOM_W; a[i * 3 + 1] = -Math.random() * ROOM_H; }
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(a, 3));
    dust = new THREE.Points(g, new THREE.PointsMaterial({ color: 0xffd9a0, size: 2.5, sizeAttenuation: false, transparent: true, opacity: .32, depthTest: false })); dust.renderOrder = 8; dust.frustumCulled = false; scene.add(dust); }

  function resize() {
    vw = canvas.clientWidth || 1; vh = canvas.clientHeight || 1;
    gl.setPixelRatio(Math.min(devicePixelRatio || 1, 2)); gl.setSize(vw, vh, false);
    base = Math.max(1, vw / vh * ROOM_H / ROOM_W);
  }
  const halfW = z => ROOM_H / z * vw / vh / 2, halfH = z => ROOM_H / z / 2;
  const clampX = (x, z) => Math.max(halfW(z), Math.min(ROOM_W - halfW(z), x));

  function art(id) {
    if (cache[id]) return cache[id];
    const g = new THREE.Group(), bg = painted(paintRoom(id), ROOM_W, ROOM_H);
    bg.position.set(ROOM_W / 2, Y(ROOM_H / 2), 0); g.add(bg);
    const f = painted(paintFront(id), 2100, ROOM_H, .5); f.renderOrder = 6; f.position.y = Y(ROOM_H / 2); g.add(f);
    const ppl = {};
    for (const [who, x] of place(id).cast || []) { const m = painted(paintFigure(PEOPLE[who].look), FIG_W, FIG_H); m.position.set(x, Y(330 + FIG_H / 2), 0); m.renderOrder = 2; g.add(m); ppl[who] = m; }
    const fl = place(id).flames.map(([x, y], i) => { const m = new THREE.Mesh(plane, glowMaterial([1, .56, .2])); m.position.set(x, Y(y), 0); m.renderOrder = 4; m.userData = { s: 150, i }; g.add(m); return m; });
    let cover = null; if (id === 'orchard') { const b = cover = painted(paintCovers(), ROOM_W, ROOM_H); b.renderOrder = 5; b.position.set(ROOM_W / 2, Y(ROOM_H / 2), 0); g.add(b); }
    return cache[id] = { g, f, ppl, fl, cover };
  }
  function setRoom(id, memory, back) {
    if (group) scene.remove(group); if (!memory && !back) endSneak(); clearCast();
    const a = art(id); room = place(id); group = a.g; for (const w in a.ppl) a.ppl[w].visible = !memory; if (a.cover) a.cover.visible = !memory; front = a.f; dream.value = memory ? 1 : 0; front = a.f; people = a.ppl; flames = a.fl; scene.add(group);
    ambient = (memory?.ambient || room.ambient).slice(); lit3 = ambient.slice(); dimTo = dimmed = 0;
    for (let i = 0; i < MAX; i++) { const l = room.lights[i]; if (!l) { lamp.pos.value[i].set(0, 0, 1, 0); continue; } lamp.pos.value[i].set(l[0], Y(l[1]), l[2], l[3]); lamp.col.value[i].set(...TINT[l[4] || 'fire']); }
    focus = null; view.z = goal.z = base; view.x = goal.x = clampX(room.start || 700, base); view.y = goal.y = 500; speed = 0;
  }
  /* ---------- actors: ghosts, people in dreams, and the families at the end ---------- */
  let actors = [], kept = null, away = false, ambient = [.5, .5, .5], lit3 = [.5, .5, .5];
  const DARK = new THREE.Vector3(.13, .15, .23), looks = {}, armPlane = new THREE.PlaneGeometry(ARM_W, ARM_H); armPlane.translate(ARM_W / 2 - 20, 0, 0);
  // Paint each look once, and keep it. A fighter's sleeve is painted on its own, so that the arm can move.
  const texture = (id, paint) => looks[id] ||= paint().material.uniforms.map.value;
  const bodyOf = (who, bare) => texture(who + (bare ? '-bare' : ''), () => painted(paintFigure({ ...PEOPLE[who].look, fight: bare }), FIG_W, FIG_H));
  const armOf = (who, sword) => texture(`${who}-arm${sword ? '-sword' : ''}`, () => painted(paintArm(PEOPLE[who].look, sword), ARM_W, ARM_H));
  function make({ who, key = who, x, y = 330, size = 1, cut, ghost = 0, gold = 0, behind, flip, ...pose }) {
    const body = painted(document.createElement('canvas'), FIG_W, FIG_H), arm = painted(document.createElement('canvas'), ARM_W, ARM_H), g = new THREE.Group();
    arm.geometry = armPlane; g.add(body, arm); g.scale.set(size, size, 1); body.renderOrder = behind ? 1 : 4.2; arm.renderOrder = behind ? 1.5 : 4.4;
    for (const m of [body, arm]) { const u = m.material.uniforms; u.ghost.value = ghost; u.gold.value = gold; u.fade.value = 0; u.floor.value = cut ? Y(cut) : -1e5; }
    const a = { who, key, g, body, arm, x, y, size, at: x, flip, lean: 0, leaning: 0, angle: 0, aim: null, fade: 0, show: 1 }; pose_(a, pose); a.angle = a.aim ?? 0; a.leaning = a.lean; scene.add(g); return a;
  }
  function pose_(a, { x = a.x, lean = 0, arm, sword = 0, gone = 0 }) {
    a.x = x; a.lean = lean; a.show = gone ? 0 : 1; if (arm !== undefined) a.aim = arm;
    a.arm.visible = a.aim != null; a.body.material.uniforms.map.value = bodyOf(a.who, a.aim != null); if (a.aim != null) a.arm.material.uniforms.map.value = armOf(a.who, sword);
  }
  function actorTick(a, dt, t) {
    const d = a.x - a.at, step = 330 * dt, walking = Math.abs(d) > 2; a.at += Math.abs(d) < step ? d : Math.sign(d) * step;
    a.leaning += (a.lean - a.leaning) * (1 - Math.pow(.02, dt)); a.angle += ((a.aim ?? 0) - a.angle) * (1 - Math.pow(.01, dt)); a.fade += (a.show - a.fade) * (1 - Math.pow(.06, dt));
    const left = a.flip ?? a.at > middle(), bob = walking && !calm ? Math.abs(Math.sin(t / 130)) * 9 : 0, sway = calm ? 0 : Math.sin(t / 420 + a.x) * 2;
    a.g.position.set(a.at, Y(a.y + FIG_H * a.size / 2 - bob), 0); a.g.rotation.z = -(a.leaning * (left ? -1 : 1) + (walking && !calm ? Math.sin(t / 130) * 1.2 : 0)) * Math.PI / 180;
    a.arm.position.set(left ? -58 : 58, 62, 0); a.arm.scale.x = left ? -1 : 1; a.arm.rotation.z = (a.angle + sway) * (left ? -1 : 1) * Math.PI / 180;
    a.body.material.uniforms.fade.value = a.arm.material.uniforms.fade.value = a.fade;
  }
  const middle = () => { const xs = actors.filter(a => a.show).map(a => a.x); return (Math.min(...xs) + Math.max(...xs)) / 2 + 1; };
  function bring(list, add) { if (!add) { clearCast(); away = true; } actors.push(...list.map(make)); }
  function move(list) { for (const m of list) { const a = actors.find(n => n.key === m.who); if (a) pose_(a, m); } }
  function hide(keys) { actors.forEach(a => { if (keys.includes(a.key)) a.show = 0; }); }
  function clearCast() { actors.forEach(a => { scene.remove(a.g); a.body.material.dispose(); a.arm.material.dispose(); a.body.geometry.dispose(); }); actors = []; away = false; }
  const still = () => actors.every(a => Math.abs(a.x - a.at) < 3);
  const dim = on => { dimTo = on ? 1 : 0; }, light = rgb => { ambient = rgb.slice(); };
  const actorRect = key => { const a = actors.find(n => n.key === key); return a && [a.at - 110, a.y, 220, 560]; };
  // Frame these people, as close as the screen allows.
  function watch(keys, panel = .5) {
    const list = actors.filter(a => keys.includes(a.key)); if (!list.length) return;
    const xs = list.map(a => a.x), lo = Math.min(...xs), hi = Math.max(...xs), one = list.length === 1, s = list[0].size, fit = ROOM_H * vw / vh / (hi - lo + 250);
    focus = { x: (lo + hi) / 2, cy: Math.min(...list.map(a => a.y)) + 110 * s, z: Math.max(base, one ? base * Math.min(2, 1.32 / Math.pow(s, .7)) : Math.min(fit, base * 1.32)), off: s < .7 ? .3 : panel };
  }

  /* ---------- memories ---------- */
  const here = m => GHOSTS && room === place(m.place);
  function enterMemory(m) {
    const ghosts = here(m); kept ||= { x: goal.x }; const old = kept;
    if (run) { run.hero.visible = false; run.men.forEach(n => { n.mesh.visible = n.pool.visible = false; }); }
    if (ghosts) dimTo = 1; else { setRoom(m.place, m); glints.forEach(n => { n.visible = false; }); }
    bring(m.cast.map(a => ({ ...a, ghost: ghosts ? 1 : 0 }))); kept = old; watchCast();
    if (!ghosts) { view.x = goal.x = clampX(focus.x, focus.z); view.z = focus.z * .94; actors.forEach(a => { a.fade = 1; }); }
    return ghosts;
  }
  // Move the camera to whoever is speaking, or back far enough to see everyone.
  function watchCast(who) {
    const a = actors.find(n => n.who === who && n.show); if (a) return watch([a.key]);
    const small = actors[0]?.size < 1; watch(actors.map(n => n.key), .4); if (small && focus) focus = { ...focus, cy: 330, z: base * 1.15, off: .1 };
  }
  function leaveMemory(id) {
    if (dream.value) setRoom(id, null, true); else { clearCast(); focus = null; } dimTo = 0;
    if (run) { run.hero.visible = true; run.men.forEach(n => { n.mesh.visible = n.pool.visible = true; }); lamp.col.value.slice(1, 4).forEach(c => c.set(...TINT.fire)); }
    view.x = goal.x = clampX(kept?.x ?? view.x, base); kept = null;
  }
  // where a hotspot is, in room units
  function rect(s) { if (s.r) return s.r; const x = room.cast.find(c => c[0] === s.who)[1]; return [x - 100, 345, 200, 500]; }
  function setGlints(spots) {
    glints.forEach(m => scene.remove(m));
    glints = spots.map(({ spot, seen }, i) => { const [x, y, w, h] = rect(spot), m = new THREE.Mesh(plane, glowMaterial([1, .86, .55], true)); m.position.set(x + w / 2, Y(spot.who ? 610 : y + h * .4), 0); m.renderOrder = 7; m.userData = { i, seen }; scene.add(m); return m; });
  }
  // `cover` is the share of the view hidden by the dialogue panel
  function lookAt(spot) { const [x, y, w, h] = rect(spot), z = base * (spot.who ? 1.45 : Math.min(1.8, Math.max(1.15, 420 / Math.max(w, h)))); const cy = spot.who ? 440 : y + h / 2; focus = { x: x + w / 2, cy, z }; }
  function release() { focus = null; }

  /* ---------- the orchard: run from bush to bush, out of the lantern light ---------- */
  let run = null;
  const SIZE = .62, FOOT = 905, SPEED = 430, REACH = 170, REST = 1.1;
  const hiddenAt = (x, from, to) => Math.min(Math.abs(x - COVERS[from]), to < COVERS.length - 1 ? Math.abs(x - COVERS[to]) : 1e9) < 62;
  const lit = (m, x) => { if (m.fooled > 0) return false; const ahead = (x - m.x) * m.dir; return ahead > -30 && ahead < REACH; };
  function walk(m, dt) { if (m.fooled > 0) { m.fooled -= dt; m.x = Math.max(m.from, Math.min(m.to, m.x + m.dir * m.pace * dt)); return; } if (m.rest > 0) { m.rest -= dt; if (m.rest <= 0) m.dir *= -1; } else { m.x += m.dir * m.pace * dt; if (m.x > m.to || m.x < m.from) { m.x = Math.max(m.from, Math.min(m.to, m.x)); m.rest = REST; } } }
  // Would a run to the next bush, started now, get there unseen?
  function clear() {
    if (!run || run.to !== run.at || run.at >= COVERS.length - 1) return false;
    const men = run.men.map(({ x, dir, rest, pace, from, to, fooled }) => ({ x, dir, rest, pace, from, to, fooled })), end = COVERS[run.at + 1]; let x = COVERS[run.at];
    while (x < end) { x += SPEED / 30; men.forEach(m => walk(m, 1 / 30)); if (!hiddenAt(x, run.at, run.at + 1) && men.some(m => lit(m, x))) return false; }
    return true;
  }
  function startSneak(look, at, hooks) {
    endSneak();
    const make = l => { const m = painted(paintFigure(l, .9), FIG_W, FIG_H); m.scale.set(SIZE, SIZE, 1); m.renderOrder = 3; scene.add(m); return m; };
    const hero = make(look), men = room.guards.map((g, i) => { const mesh = make(PEOPLE.guard.look), pool = new THREE.Mesh(plane, glowMaterial([1, .7, .3])); pool.renderOrder = 4; scene.add(pool); return { ...g, x: g.from + (g.to - g.from) * (.25 + i * .3), dir: i % 2 ? -1 : 1, rest: 0, mesh, pool, light: i + 1 }; });
    run = { hero, men, at, to: at, x: COVERS[at], hooks, paused: false, seen: 0 };
    lamp.col.value.slice(1, 4).forEach(c => c.set(...TINT.fire));
    view.x = goal.x = clampX(run.x + 120, base);
  }
  function endSneak() { if (!run) return; scene.remove(run.hero); run.men.forEach(m => scene.remove(m.mesh, m.pool)); run = null; }
  function stepTo(dir) { if (!run || run.paused || run.to !== run.at) return; const n = run.at + dir; if (n >= 0 && n < COVERS.length) { run.to = n; goal.x = clampX(COVERS[n] + 120, base); speed = 0; } }
  // A player can throw their voice. The nearest guard ahead turns away and goes to look.
  function throwVoice() { if (!run || run.paused) return false; const m = run.men.filter(n => n.x > run.x - 60).sort((a, b) => a.x - b.x)[0] || run.men[2]; m.rest = 0; m.dir = 1; m.fooled = 3.2; return true; }
  function sneakTick(dt, t) {
    const { hero, men } = run, moving = run.to !== run.at;
    if (!run.paused) {
      for (const m of men) walk(m, dt);
      if (moving) {
        const goalX = COVERS[run.to], d = goalX - run.x, s = SPEED * dt; run.x += Math.abs(d) < s ? d : Math.sign(d) * s;
        // a glimpse is forgiven: he has to see you for a moment
        run.seen = !hiddenAt(run.x, run.at, run.to) && men.some(m => lit(m, run.x)) ? run.seen + dt : 0;
        if (run.seen > .1) { run.seen = 0; run.to = run.at; run.x = COVERS[run.at]; run.paused = true; goal.x = clampX(run.x + 120, base); run.hooks.caught(); }
        else if (run.x === goalX) { run.at = run.to; if (run.at === COVERS.length - 1) { run.paused = true; run.hooks.home(); } }
      }
    }
    const bob = moving ? Math.abs(Math.sin(t / 80)) * 12 : 0, low = !moving && run.at < 6 ? 96 : 0;
    hero.position.set(run.x, Y(FOOT - FIG_H * SIZE / 2 - bob + low), 0); hero.rotation.z = moving ? (run.to > run.at ? -.09 : .09) : 0;
    men.forEach(m => { const sway = m.rest > 0 ? 0 : Math.abs(Math.sin(t / 190 + m.light)) * 6; m.mesh.position.set(m.x, Y(FOOT - 30 - FIG_H * SIZE / 2 - sway), 0); m.mesh.rotation.z = m.rest > 0 ? 0 : -.035 * m.dir; const px = m.x + m.dir * 78; m.pool.position.set(px, Y(862), 0); m.pool.scale.set(270, 120, 1); m.pool.material.uniforms.a.value = 1; lamp.pos.value[m.light].set(m.x + m.dir * 85, Y(790), 250, 1.25); });
  }

  function tick(t) {
    const dt = Math.min(.05, (t - now) / 1000 || 0); now = t; clock.value = calm ? 0 : t / 1300;
    if (vw !== canvas.clientWidth || vh !== canvas.clientHeight) { resize(); }
    if (room) {
      if (focus) { goal.z = focus.z; goal.x = clampX(focus.x, focus.z); goal.y = Math.max(halfH(focus.z), Math.min(focus.cy + halfH(focus.z) * (focus.off ?? .5), ROOM_H - halfH(focus.z) * .62)); }
      else {
        goal.z = base; goal.y = 500;
        if (turn) goal.x += turn * 700 * dt; else if (!dragging && Math.abs(speed) > 5) { goal.x += speed * dt; speed *= Math.pow(.03, dt); }
        if (drift && !calm) goal.x = 850 + Math.sin(t / 9000) * 320;
        goal.x = clampX(goal.x, goal.z);
      }
      const k = dragging && !focus ? 1 : 1 - Math.pow(.004, dt);
      view.x += (goal.x - view.x) * k; view.y += (goal.y - view.y) * k; view.z += (goal.z - view.z) * k;
      const w = halfW(view.z), h = halfH(view.z);
      cam.left = view.x - w; cam.right = view.x + w; cam.top = -view.y + h; cam.bottom = -view.y - h; cam.updateProjectionMatrix();
      front.position.x = ROOM_W / 2 - (view.x - ROOM_W / 2) * .22; front.visible = view.z < base * 1.1;
      dimmed += (dimTo - dimmed) * (1 - Math.pow(.05, dt));
      ambient.forEach((v, i) => { lit3[i] += (v - lit3[i]) * (1 - Math.pow(.3, dt)); }); lamp.amb.value.set(...lit3).lerp(DARK, dimmed);
      room.lights.forEach((l, i) => { if (run && !dream.value && !dimmed && i > 0 && i < 4) return; lamp.pos.value[i].w = (1 - dimmed * .72) * l[3] * (l[4] || calm ? 1 : 1 + .06 * Math.sin(t / 97 + i * 5) + .05 * Math.sin(t / 61 + i * 9)); });
      for (const m of flames) { const { s, i } = m.userData, q = calm ? 1 : 1 + .07 * Math.sin(t / 83 + i * 4) + .05 * Math.sin(t / 47 + i * 7); m.scale.set(s * (2 - q), s * q, 1); m.material.uniforms.a.value = 1 - dimmed * .6; }
      if (run && !dream.value && !kept) sneakTick(dt, t);
      actors.forEach(a => actorTick(a, dt, t));
      let i = 0; for (const who in people) { const f = people[who].material.uniforms.fade; f.value += ((away ? 0 : 1) - f.value) * (1 - Math.pow(.01, dt)); people[who].scale.y = calm ? 1 : 1 + .004 * Math.sin(t / 900 + i++ * 2); }
      const flash = t < flashUntil;
      for (const m of glints) { const { i, seen } = m.userData, p = calm ? .7 : Math.pow(Math.max(0, Math.sin(t / 750 + i * 1.9)), 3); m.visible = !focus && !drift && !dream.value && !away; m.material.uniforms.a.value = flash ? 1 : seen ? .0 : .25 + p * .75; const s = (flash ? 84 : 46 + p * 26); m.scale.set(s, s, 1); }
      if (!calm) { const a = dust.geometry.attributes.position; for (let n = 0; n < a.count; n++) { a.array[n * 3] += Math.sin(t / 2600 + n) * 7 * dt; a.array[n * 3 + 1] += (4 + n % 5) * dt; if (a.array[n * 3 + 1] > 0) a.array[n * 3 + 1] = -ROOM_H; } a.needsUpdate = true; }
      gl.render(scene, cam);
    }
  }
  resize(); gl.setAnimationLoop(tick);
  return {
    enterMemory, watchCast, leaveMemory, bring, move, hide, watch, still, dim, light, clearCast, actorRect, throwVoice, startSneak, endSneak, stepTo, resumeSneak() { if (run) run.paused = false; }, pauseSneak() { if (run) run.paused = true; }, get sneak() { return run; }, get clear() { return clear(); }, tapped(x) { if (!run) return; const back = COVERS[run.at - 1]; stepTo(run.at > 0 && Math.abs(x - back) < 110 ? -1 : 1); },
    setRoom, setGlints, lookAt, release, rect, prepare: art,
    toRoom: (px, py) => [view.x + (px / vw - .5) * 2 * halfW(view.z), view.y + (py / vh - .5) * 2 * halfH(view.z)],
    toScreen: (x, y) => [((x - view.x) / halfW(view.z) / 2 + .5) * vw, ((y - view.y) / halfH(view.z) / 2 + .5) * vh],
    drag(dx) { const d = -dx / vw * 2 * halfW(view.z); goal.x = clampX(goal.x + d, goal.z); return d; },
    set dragging(v) { dragging = v; if (v) speed = 0; }, set speed(v) { speed = v; }, set drift(v) { drift = v; }, set turn(v) { turn = v; },
    panTo(x) { speed = 0; goal.x = clampX(x, base); }, flash() { flashUntil = now + 2200; }, get x() { return goal.x; }
  };
}
