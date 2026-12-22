// Draws a room in 2D with Three.js: flat painted layers, an orthographic camera and lamplight in a shader.
// It also plays memories: the lamps sink, the living step out, and pale figures act where it happened.
import * as THREE from '../vendor/three.module.min.js';
import { ROOM_W, ROOM_H, FIG_W, FIG_H, paintRoom, paintFront, paintFigure, paintWood, paintCauldron, paintDagger } from './art.js';
import { ROOMS, PEOPLE } from './story.js';

const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
const MAX = 6, OWN = 5; // light number OWN belongs to the memory
const TINT = { fire: [1.05, .68, .36], day: [.5, .62, .72], moon: [.36, .56, .8] };
const lamp = { amb: { value: new THREE.Vector3(.5, .5, .5) }, pos: { value: Array.from({ length: MAX }, () => new THREE.Vector4(0, 0, 1, 0)) }, col: { value: Array.from({ length: MAX }, () => new THREE.Vector3()) } };
const clock = { value: 0 };

function painted(canvas, w, h, dim = 1, ghost = 0) {
  const map = new THREE.CanvasTexture(canvas);
  map.generateMipmaps = false; map.minFilter = THREE.LinearFilter; map.premultiplyAlpha = true; map.colorSpace = THREE.NoColorSpace;
  const m = new THREE.ShaderMaterial({
    transparent: true, premultipliedAlpha: true, depthTest: false, depthWrite: false,
    uniforms: { map: { value: map }, amb: lamp.amb, pos: lamp.pos, col: lamp.col, dim: { value: dim }, fade: { value: 1 }, ghost: { value: ghost }, lift: { value: 0 }, time: clock, hue: { value: new THREE.Vector3(.62, .88, 1.05) } },
    vertexShader: 'varying vec2 u,p;void main(){u=uv;vec4 w=modelMatrix*vec4(position,1.);p=w.xy;gl_Position=projectionMatrix*viewMatrix*w;}',
    fragmentShader: `uniform sampler2D map;uniform vec3 amb,hue;uniform vec4 pos[${MAX}];uniform vec3 col[${MAX}];uniform float dim,fade,ghost,lift,time;varying vec2 u,p;
      void main(){vec2 q=u;q.x+=ghost*sin(p.y*.022+time*1.3)*.006;vec4 t=texture2D(map,q);vec3 l=amb;for(int i=0;i<${MAX};i++){float d=max(0.,1.-distance(p,pos[i].xy)/pos[i].z);l+=col[i]*pos[i].w*d*d*(3.-2.*d);}
      vec3 lit=t.rgb*l*dim;float y=dot(t.rgb,vec3(.3,.59,.11));vec3 pale=mix(t.rgb,vec3(y)*hue*1.25,.62)*(.82+.3*lift);pale=pale/(1.+max(0.,y-.45)*1.1);
      float a=fade*mix(1.,(.9+.06*sin(p.y*.03-time*2.))*smoothstep(0.,.24,u.y),ghost);gl_FragColor=vec4(mix(lit,pale,ghost)*a,t.a*a);}`
  });
  return new THREE.Mesh(new THREE.PlaneGeometry(w, h), m);
}
function glowMaterial(rgb, star) { // star: the glint on things you can tap. Otherwise a flame with a halo.
  return new THREE.ShaderMaterial({
    transparent: true, depthTest: false, depthWrite: false, blending: THREE.AdditiveBlending, uniforms: { c: { value: new THREE.Vector3(...rgb) }, a: { value: 1 } },
    vertexShader: 'varying vec2 u;void main(){u=uv*2.-1.;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
    fragmentShader: star
      ? 'uniform vec3 c;uniform float a;varying vec2 u;void main(){float r=length(u);float s=max(0.,1.-abs(u.x)*9.)*max(0.,1.-abs(u.y))+max(0.,1.-abs(u.y)*9.)*max(0.,1.-abs(u.x));gl_FragColor=vec4(c,a*(s*.9+pow(max(0.,1.-r),3.)*.8));}'
      : 'uniform vec3 c;uniform float a;varying vec2 u;void main(){float r=length(u);float f=max(0.,1.-length(vec2(u.x*11.,(u.y-.01)*5.2+abs(u.x)*6.)));gl_FragColor=vec4(mix(c,vec3(1.,.93,.7),f),a*(pow(max(0.,1.-r),2.6)*.5+smoothstep(0.,.35,f)));}'
  });
}
const plane = new THREE.PlaneGeometry(1, 1), Y = y => -y, TOP = 330;
const free = m => { m.material.uniforms.map?.value.dispose(); m.material.dispose(); m.geometry !== plane && m.geometry.dispose(); };

export function createScene(canvas) {
  const gl = new THREE.WebGLRenderer({ canvas, antialias: false, powerPreference: 'low-power' });
  gl.setClearColor(0x0a0d11, 1); gl.outputColorSpace = THREE.LinearSRGBColorSpace;
  const scene = new THREE.Scene(), cam = new THREE.OrthographicCamera(-1, 1, 1, -1, -10, 10);
  const cache = {}, prints = {}, view = { x: 700, y: 500, z: 1 }, goal = { x: 700, y: 500, z: 1 };
  let room = null, roomId = null, group = null, front = null, flames = [], glints = [], people = {}, dust, focus = null, speed = 0, flashUntil = 0, vw = 1, vh = 1, base = 1, now = 0, dragging = false, drift = false, turn = 0;
  let mem = null, sink = 0; // the memory being played, and how far the room has sunk into it (0 to 1)

  { const n = 60, a = new Float32Array(n * 3); for (let i = 0; i < n; i++) { a[i * 3] = Math.random() * ROOM_W; a[i * 3 + 1] = -Math.random() * ROOM_H; } // floating dust
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(a, 3));
    dust = new THREE.Points(g, new THREE.PointsMaterial({ color: 0xffd9a0, size: 2.5, sizeAttenuation: false, transparent: true, opacity: .3, depthTest: false })); dust.renderOrder = 8; dust.frustumCulled = false; scene.add(dust); }

  function resize() { vw = canvas.clientWidth || 1; vh = canvas.clientHeight || 1; gl.setPixelRatio(Math.min(devicePixelRatio || 1, 2)); gl.setSize(vw, vh, false); base = Math.max(1, vw / vh * ROOM_H / ROOM_W); }
  const halfW = z => ROOM_H / z * vw / vh / 2, halfH = z => ROOM_H / z / 2, clampX = (x, z) => Math.max(halfW(z), Math.min(ROOM_W - halfW(z), x));

  function art(id) {
    if (cache[id]) return cache[id];
    const g = new THREE.Group(), r = ROOMS[id], paint = r.paint || id, pic = prints[paint] ||= paintRoom(paint), bg = painted(pic, ROOM_W, ROOM_H); bg.position.set(ROOM_W / 2, Y(ROOM_H / 2), 0); g.add(bg);
    const f = painted(paintFront(paint), 2100, ROOM_H, .5); f.renderOrder = 6; f.position.y = Y(ROOM_H / 2); g.add(f);
    const ppl = {}; for (const [who, x] of r.cast) { const m = painted(paintFigure(PEOPLE[who].look), FIG_W, FIG_H); m.position.set(x, Y(TOP + FIG_H / 2), 0); m.renderOrder = 2; g.add(m); ppl[who] = m; }
    const fl = r.flames.map(([x, y, s = 150], i) => { const m = new THREE.Mesh(plane, glowMaterial([1, .56, .2])); m.position.set(x, Y(y), 0); m.renderOrder = 4; m.userData = { s, i }; g.add(m); return m; });
    if (r.pot) { const p = painted(paintCauldron(), 324, 288); p.position.set(r.pot[0], Y(r.pot[1]), 0); p.renderOrder = 3; g.add(p); }
    return cache[id] = { g, f, ppl, fl };
  }
  function setRoom(id, x) {
    if (group) scene.remove(group); const a = art(id); room = ROOMS[id]; roomId = id; group = a.g; front = a.f; people = a.ppl; flames = a.fl; scene.add(group); setGlints([]);
    for (let i = 0; i < MAX; i++) { const l = room.lights[i]; if (!l || i === OWN) { lamp.pos.value[i].set(0, 0, 1, 0); continue; } lamp.pos.value[i].set(l[0], Y(l[1]), l[2], l[3]); lamp.col.value[i].set(...TINT[l[4] || 'fire']); }
    focus = null; view.z = goal.z = base; view.x = goal.x = clampX(x ?? room.start, base); view.y = goal.y = 500; speed = 0;
  }
  function rect(s) { if (s.r) return s.r; const x = room.cast.find(c => c[0] === s.who)[1]; return [x - 100, 345, 200, 500]; } // where a hotspot is, in room units
  function setGlints(spots) {
    glints.forEach(m => { scene.remove(m); m.material.dispose(); });
    glints = spots.map(({ spot, seen }, i) => { const [x, y, w, h] = rect(spot), m = new THREE.Mesh(plane, glowMaterial([1, .86, .55], true)); m.position.set(x + w / 2, Y(spot.who ? 610 : y + h * .4), 0); m.renderOrder = 7; m.userData = { i, seen }; scene.add(m); return m; });
  }
  function lookAt(spot) { const [x, y, w, h] = rect(spot), z = base * (spot.who ? 1.45 : Math.min(1.7, Math.max(1.1, 420 / Math.max(w, h)))); focus = { x: x + w / 2, cy: spot.who ? 440 : y + h / 2, z }; }
  const face = who => { if (!people[who]) return; const x = people[who].position.x; focus = { x, cy: 440, z: base * 1.45 }; };

  /* ---------- memories ---------- */
  function remember(m, lookOf) {
    forget(true); const hue = m.vision ? [.8, .98, .8] : [.62, .88, 1.05];
    const cast = {}; for (const c of m.cast) { const g = painted(paintFigure(lookOf(c.who)), FIG_W, FIG_H, 1, 1); g.material.uniforms.hue.value.set(...hue); g.material.uniforms.fade.value = 0; g.renderOrder = 5; g.position.set(c.x, Y(TOP + FIG_H / 2), 0); g.userData = { x: c.x, to: c.x, out: 0 }; scene.add(g); cast[c.who] = g; }
    const extra = [];
    if (m.dagger) { const d = painted(paintDagger(), 220, 80, 1, 1); d.position.set(m.dagger[0], Y(m.dagger[1]), 0); d.renderOrder = 5; d.material.uniforms.fade.value = 0; d.userData = { dagger: m.dagger }; scene.add(d); extra.push(d); }
    if (m.wood) for (let i = 0; i < 10; i++) { const t = painted(prints['wood' + i % 4] ||= paintWood(i % 4 + 1), 336, 512); const s = i % 2 ? 1 : -1; t.position.set(850 + s * (1050 + i * 70), Y(620 + i % 3 * 40), 0); t.renderOrder = i % 3 + 3; t.userData = { wood: 850 + s * (330 + (i >> 1) * 105), i }; scene.add(t); extra.push(t); }
    mem = { ...m, cast, extra, born: now, speaker: m.cast[0].who }; const mid = m.cast.reduce((a, c) => a + c.x, 0) / m.cast.length;
    lamp.pos.value[OWN].set(mid, Y(560), 760, 0); lamp.col.value[OWN].set(...(m.bright ? [1, .82, .56] : m.vision ? [.34, .62, .42] : TINT.moon)); focus = { x: mid, cy: 470, z: base * 1.12 };
  }
  function speak(who) { if (!mem?.cast[who]) return; mem.speaker = who; const all = Object.values(mem.cast), mid = all.reduce((a, g) => a + g.userData.to, 0) / all.length, x = mem.cast[who].userData.to; focus = { x: Math.abs(x - mid) > halfW(base) * .7 ? x : x * .7 + mid * .3, cy: 455, z: base * 1.2 }; }
  function walkTo(who, x) { const g = mem?.cast[who]; if (g) g.userData.to = x; }
  function vanish(who) { const g = mem?.cast[who]; if (g) g.userData.out = 1; }
  function forget(now_) { if (!mem) return; const old = mem; mem = null; focus = null; const end = () => { for (const g of [...Object.values(old.cast), ...old.extra]) { scene.remove(g); if (!g.userData.wood) free(g); } dying = dying.filter(d => d !== old); }; if (now_) end(); else { old.end = end; dying.push(old); } }
  let dying = [];

  function tick(t) {
    const dt = Math.min(.05, (t - now) / 1000 || 0); now = t; clock.value = calm ? 0 : t / 1000;
    if (vw !== canvas.clientWidth || vh !== canvas.clientHeight) resize();
    if (!room) return;
    if (focus) { goal.z = focus.z; goal.x = clampX(focus.x, focus.z); goal.y = Math.max(halfH(focus.z), Math.min(focus.cy + halfH(focus.z) * .5, ROOM_H - halfH(focus.z) * .62)); }
    else {
      goal.z = base; goal.y = 500;
      if (turn) goal.x += turn * 700 * dt; else if (!dragging && Math.abs(speed) > 5) { goal.x += speed * dt; speed *= Math.pow(.03, dt); }
      if (drift && !calm) goal.x = 850 + Math.sin(t / 9000) * 320;
      goal.x = clampX(goal.x, goal.z);
    }
    const k = dragging && !focus ? 1 : 1 - Math.pow(mem ? .03 : .004, dt); view.x += (goal.x - view.x) * k; view.y += (goal.y - view.y) * k; view.z += (goal.z - view.z) * k;
    const w = halfW(view.z), h = halfH(view.z); cam.left = view.x - w; cam.right = view.x + w; cam.top = -view.y + h; cam.bottom = -view.y - h; cam.updateProjectionMatrix();
    front.position.x = ROOM_W / 2 - (view.x - ROOM_W / 2) * .22; front.visible = view.z < base * 1.1;

    sink += ((mem ? 1 : 0) - sink) * (1 - Math.pow(.02, dt)); if (sink < .002) sink = 0;
    const deep = mem?.bright ? [.62, .56, .5] : mem?.vision ? [.16, .24, .2] : [.15, .19, .28]; room.ambient.forEach((a, i) => lamp.amb.value.setComponent(i, a + (deep[i] - a) * sink));
    lamp.pos.value[OWN].w = sink * (mem?.bright ? .8 : .75);
    room.lights.forEach((l, i) => { lamp.pos.value[i].w = l[3] * (1 - .86 * sink) * (l[4] || calm ? 1 : 1 + .06 * Math.sin(t / 97 + i * 5) + .05 * Math.sin(t / 61 + i * 9)); });
    for (const m of flames) { const { s, i } = m.userData, q = calm ? 1 : 1 + .07 * Math.sin(t / 83 + i * 4) + .05 * Math.sin(t / 47 + i * 7), z = 1 - .6 * sink; m.scale.set(s * (2 - q) * z, s * q * z, 1); }
    let i = 0; for (const who in people) { people[who].scale.y = calm ? 1 : 1 + .004 * Math.sin(t / 900 + i++ * 2); people[who].material.uniforms.fade.value = 1 - sink; }

    for (const m of mem ? [mem, ...dying] : dying) {
      const live = m === mem; let left = 0;
      for (const [who, g] of Object.entries(m.cast)) {
        const d = g.userData, f = g.material.uniforms.fade, gap = d.to - d.x, walking = Math.abs(gap) > 2, step = 330 * dt; d.x += Math.abs(gap) < step ? gap : Math.sign(gap) * step;
        const bob = walking && !calm ? Math.abs(Math.sin(t / 130)) * 9 : 0, on = live && !d.out ? (m.speaker === who ? 1 : .74) : 0; f.value += (on - f.value) * (1 - Math.pow(.03, dt)); if (!live && f.value < .02) f.value = 0; left += f.value;
        g.material.uniforms.lift.value = m.speaker === who ? 1 : 0; g.position.set(d.x, Y(TOP + FIG_H / 2 - bob - (calm ? 0 : Math.sin(t / 1100 + d.to) * 4)), 0); g.rotation.z = walking ? -Math.sign(gap) * .03 : 0; const s = m.speaker === who ? 1.03 : 1; g.scale.set(s, s, 1);
      }
      for (const g of m.extra) { const d = g.userData, f = g.material.uniforms.fade; f.value += ((live ? 1 : 0) - f.value) * (1 - Math.pow(.05, dt)); if (!live && f.value < .02) f.value = 0; left += f.value;
        if (d.dagger) { const a = (t - m.born) / 1000; g.position.set(d.dagger[0] - Math.max(0, a - 1) * 7, Y(d.dagger[1] + (calm ? 0 : Math.sin(a * 1.4) * 12)), 0); g.rotation.z = Math.PI + (calm ? 0 : Math.sin(a * .9) * .12); }
        if (d.wood) { const gap = d.wood - g.position.x; g.position.x += gap * Math.min(1, dt * .22); if (!calm) g.rotation.z = Math.sin(t / 420 + d.i) * .03; } }
      if (!live && left === 0) m.end();
    }
    const flash = t < flashUntil;
    for (const m of glints) { const { i, seen } = m.userData, p = calm ? .7 : Math.pow(Math.max(0, Math.sin(t / 750 + i * 1.9)), 3); m.visible = !focus && !drift && !mem; m.material.uniforms.a.value = flash ? 1 : seen ? 0 : .25 + p * .75; const s = flash ? 84 : 46 + p * 26; m.scale.set(s, s, 1); }
    if (!calm) { const a = dust.geometry.attributes.position, up = mem ? 26 : 4; for (let n = 0; n < a.count; n++) { a.array[n * 3] += Math.sin(t / 2600 + n) * 7 * dt; a.array[n * 3 + 1] += (up + n % 5) * dt; if (a.array[n * 3 + 1] > 0) a.array[n * 3 + 1] = -ROOM_H; } a.needsUpdate = true; }
    gl.render(scene, cam);
  }
  resize(); gl.setAnimationLoop(tick);
  return {
    setRoom, setGlints, lookAt, face, release() { focus = null; }, rect, prepare: art, remember, speak, walkTo, vanish, forget, get room() { return roomId; }, get remembering() { return !!mem; },
    toRoom: (px, py) => [view.x + (px / vw - .5) * 2 * halfW(view.z), view.y + (py / vh - .5) * 2 * halfH(view.z)],
    toScreen: (x, y) => [((x - view.x) / halfW(view.z) / 2 + .5) * vw, ((y - view.y) / halfH(view.z) / 2 + .5) * vh],
    drag(dx) { const d = -dx / vw * 2 * halfW(view.z); goal.x = clampX(goal.x + d, goal.z); return d; },
    set dragging(v) { dragging = v; if (v) speed = 0; }, set speed(v) { speed = v; }, set drift(v) { drift = v; }, set turn(v) { turn = v; },
    panTo(x) { speed = 0; goal.x = clampX(x, base); }, flash() { flashUntil = now + 2200; }, get x() { return goal.x; }
  };
}
