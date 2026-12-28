// Hu Tao's own moves: fire that sweeps round the cover, butterflies that fly and settle,
// petals on the wind. On the light side she wears Cherries Snow-Laden: pearl silk, snow, red berries.
// It keeps to ready-made pictures and one way of drawing them, and to about 60 of them at once (35 on a phone).
// Tap, change tab, the pointer's trail and the opening stay as written in theme.json.
const { dark, phone, screen, random: rnd, pick, ease, sprites } = serene;
const TAU = Math.PI * 2, DEG = 180 / Math.PI, few = phone ? 0.58 : 1;
// How many of something: fewer on a phone, and fewer still when the device says it cannot keep up.
const some = (n) => Math.max(1, Math.round(n * few * (serene.room || 1)));
const clamp = (v, a = 0, b = 1) => (v < a ? a : v > b ? b : v);
const part = (t, a, b) => clamp((t - a) / (b - a)); // how far t is from a to b
const seen = (t, a = 0.08, b = 0.7) => (t < a ? t / a : t > b ? Math.max(0, (1 - t) / (1 - b)) : 1);
const FLY = dark ? ['flyFire', 'flyFire', 'flyGold'] : ['flyRed', 'flyPearl', 'flyRed'];
const SIT = { flyFire: 'sitFire', flyGold: 'sitGold', flyRed: 'sitRed', flyPearl: 'sitPearl' };
const PETAL = dark ? ['petR', 'petR', 'petB'] : ['petR', 'petR', 'petW'];
// Every effect has its own pace, so that the big part is over in about 0.7 s.
let pace = 1;
// And its own size, about the middle of what was pressed.
let whole = null;
const on = (name, k, what, size = 1) => serene.on(name, (e) => { const b = name === 'song' ? e : e.box || e; pace = k; whole = size === 1 ? null : { x: b.x, y: b.y, scale: size }; what(e); });
const animate = (seconds, draw) => {
  const k = pace, g = whole, back = g && { x: -g.x, y: -g.y };
  return serene.animate(seconds / k, (pen, t, age, dt) => {
    const go = () => draw(pen, t, age * k, dt * k);
    if (g) pen.group(g, () => pen.group(back, go)); else go();
  });
};
// Soft light is a picture too; never wider than 200.
const light = (pen, x, y, w, o) => { if (o > 0.01) pen.sprite('halo', x, y, Math.min(200, w), { opacity: Math.min(1, o) }); };
const box = (e, w = 40) => e.box || { x: e.x, y: e.y, width: w, height: w };

// ---- butterflies. A path is four points; the wings beat faster on the way up.
const at = (p, t, k) => {
  const u = 1 - t;
  return u * u * u * p[k] + 3 * u * u * t * p[k + 2] + 3 * u * t * t * p[k + 4] + t * t * t * p[k + 6];
};
const slope = (p, t, k) => {
  const u = 1 - t;
  return u * u * (p[k + 2] - p[k]) + 2 * u * t * (p[k + 4] - p[k + 2]) + t * t * (p[k + 6] - p[k + 4]);
};
function butterfly(path, o) {
  const b = { p: path, wait: o.wait || 0, life: o.life || 1, w: o.size || 30, kind: o.kind || pick(FLY), beat: rnd(2.6, 3.8), ph: rnd(0, 1), wob: rnd(4, 9), side: rnd(0, TAU), grow: o.grow || 1, sit: o.sit || 0, soft: o.soft || 0.72, turn: null };
  return b;
}
function drawFly(pen, b, age, dt) {
  const s = age - b.wait;
  if (s < 0 || s > b.life + b.sit) return;
  const t = clamp(s / b.life);
  if (b.sit && t >= 1) return settle(pen, b, s - b.life, b.sit);
  const e = b.sit ? ease.out(t) * 0.5 + t * 0.5 : t;
  const calm = b.sit ? 1 - t : 1, flutter = Math.sin(s * 9 + b.side) * b.wob * calm;
  const dx = slope(b.p, e, 0), dy = slope(b.p, e, 1), l = Math.hypot(dx, dy) || 1;
  const x = at(b.p, e, 0) - (dy / l) * flutter, y = at(b.p, e, 1) + (dx / l) * flutter;
  let want = Math.atan2(dy, dx) * DEG + 90 + Math.sin(s * 7 + b.side) * 10 * calm;
  if (b.sit) want = want * (1 - ease.in(t)) + 14 * ease.in(t);
  if (b.turn === null) b.turn = want;
  let d = (want - b.turn) % 360;
  if (d > 180) d -= 360;
  if (d < -180) d += 360;
  b.turn += d * Math.min(1, dt * 14);
  const w = b.w * (0.55 + 0.45 * ease.out(Math.min(1, t * 5))) * (1 + (b.grow - 1) * t);
  const o = b.sit ? Math.min(1, t / 0.08) : seen(t, 0.06, b.soft);
  pen.sprite(b.kind, x, y, w, { turn: b.turn, opacity: o, frame: Math.floor((s * b.beat + b.ph) * 10) % 10 });
}
// Landed: the wings close, open once more, and it goes out like a spark.
function settle(pen, b, s, stay) {
  const t = s / stay, x = b.p[6], y = b.p[7], f = Math.round((0.5 - 0.5 * Math.cos(clamp(t / 0.9) * TAU * 1.5)) * 7);
  pen.sprite(SIT[b.kind], x + b.w * 0.10, y - b.w * 0.12 - 5 * ease.in(part(t, 0.72, 1)), b.w * 0.92, { turn: 14, opacity: 1 - part(t, 0.72, 1), frame: f });
}
const flock = (seconds, list) => animate(seconds, (pen, t, age, dt) => { for (const b of list) drawFly(pen, b, age, dt); });

// ---- loose petals: each one turns over in the air and goes where the wind blows
function petals(list, wind, o = {}) {
  const life = o.life || 0.9, end = life + (o.window || 0.2);
  for (const p of list) {
    p.s = 0; p.life = (p.life || life) * rnd(0.82, 1.08); p.rate = rnd(13, 24); p.f = rnd(0, 16); p.rot = p.rot === undefined ? rnd(0, 360) : p.rot; p.spin = rnd(-150, 150);
    p.kind = p.kind || pick(PETAL); p.vx = p.vx || 0; p.vy = p.vy || 0; p.wait = p.wait || 0; p.hold = rnd(3.4, 6.5); p.sw = rnd(0, TAU);
  }
  return animate(end, (pen, t, age, dt) => {
    for (const p of list) {
      if (age < p.wait) continue;
      p.s += dt;
      const q = p.s / p.life;
      if (q >= 1) continue;
      const v = wind(p.x, p.y, age, p), k = Math.min(1, p.hold * dt);
      p.vx += (v[0] - p.vx) * k;
      p.vy += (v[1] - p.vy) * k;
      p.x += (p.vx + Math.sin(p.s * 6 + p.sw) * 22) * dt;
      p.y += p.vy * dt;
      p.rot += p.spin * dt;
      pen.sprite(p.kind, p.x, p.y, p.w * (1 - 0.3 * q), { turn: p.rot, opacity: seen(q, o.now ? 0 : 0.06, 0.66), frame: Math.floor(p.f + p.s * p.rate) % 16 });
    }
  });
}
// Round (x, y) one way first, then off to the side: the wind of a song going by.
const whirl = (x, y, r, way, speed, until, off, lift = -40) => (px, py, age) => {
  const dx = px - x, dy = py - y, d = Math.hypot(dx, dy) || 1, k = 1 - part(age, until, until + 0.22), pull = (r - d) * 4.5;
  return [(-dy / d) * speed * way * k + (dx / d) * pull * k + off * (1 - k), (dx / d) * speed * way * k + (dy / d) * pull * k + lift * (1 - k)];
};

// ---- embers that curl as they rise; on the light side, snow and specks of gold
function sparks(list, o = {}) {
  const life = o.life || 0.7;
  for (const p of list) { p.s = 0; p.life = (p.life || life) * rnd(0.7, 1.15); p.wait = p.wait || 0; p.curl = rnd(2.5, 6.5) * (Math.random() < 0.5 ? -1 : 1); p.a = p.a === undefined ? rnd(0, TAU) : p.a; p.v = p.v || rnd(40, 120); p.w = p.w || (dark ? rnd(6, 13) : rnd(4, 9)); p.gold = !dark && Math.random() < 0.34; }
  const lift = o.lift === undefined ? (dark ? -70 : 46) : o.lift;
  return animate(life * 1.15 + (o.window || 0.3), (pen, t, age, dt) => {
    for (const p of list) {
      if (age < p.wait) continue;
      p.s += dt;
      const q = p.s / p.life;
      if (q >= 1) continue;
      p.a += p.curl * dt * (0.4 + q * 1.6);
      p.v *= 1 - Math.min(1, 1.5 * dt);
      p.x += Math.cos(p.a) * p.v * dt;
      p.y += (Math.sin(p.a) * p.v + lift * (0.3 + q)) * dt;
      if (dark) pen.sprite('ember', p.x, p.y, p.w * (1.15 - 0.7 * q), { opacity: seen(q, 0.05, 0.45) });
      else pen.sprite(p.gold ? 'fleck' : 'snow', p.x, p.y, p.w * (1 - 0.35 * q), { opacity: seen(q, 0.05, 0.5), turn: p.gold ? p.s * 160 : 0 });
    }
  });
}
const film = (name, x, y, w, frames, pace, o = {}) => animate(frames * pace + (o.stay || 0) + (o.gone || 0), (pen, t, age) => {
  const i = Math.min(frames - 1, Math.floor(age / pace)), left = frames * pace + (o.stay || 0);
  pen.sprite(name, x, y, w, { frame: o.back ? frames - 1 - i : i, scaleX: o.flip ? -1 : 1, opacity: (o.opacity || 1) * (age > left ? Math.max(0, 1 - (age - left) / (o.gone || 1)) : 1) });
});

// ---- next and back: her ring of fire (or pearl silk) runs round the cover and carries everything with it
function sweep(e, way) {
  const b = box(e, 200), r = Math.min(b.width, b.height) / 2, { x, y } = b;
  film('ring', x, y, r * 4.7, 14, 0.052, { flip: way < 0 });
  // Butterflies leave the ring one after another and fly off in a bow.
  const list = [];
  for (let i = 0, n = some(8); i < n; i++) {
    const a = (-2.7 + (i / n) * 4.6 + rnd(-0.2, 0.2)), c = Math.cos(a), s = Math.sin(a), far = r * rnd(1.9, 2.9), up = r * rnd(-1.5, 0.35);
    const x0 = x + way * c * r * 1.12, y0 = y + s * r * 1.12, tx = -s * way, ty = c;
    list.push(butterfly([x0, y0, x0 + tx * r * 0.8, y0 + ty * r * 0.8, x + way * r * 1.25, y + up * 0.35, x + way * far, y + up], { wait: 0.06 + i * 0.03, life: rnd(0.62, 0.84), size: Math.min(80, r * rnd(0.32, 0.56)), grow: 1.18, soft: 0.66 }));
  }
  // One stays behind and settles on the rim.
  const g = -0.95, sx = x + way * Math.cos(g) * r * 1.02, sy = y + Math.sin(g) * r * 1.02;
  list.push(butterfly([x - way * r * 1.05, y + r * 0.5, x - way * r * 0.9, y - r * 1.5, sx + way * r * 0.55, sy - r * 0.95, sx, sy], { wait: 0.08, life: 0.56, size: Math.min(60, r * 0.36), sit: 0.55, kind: FLY[0] }));
  flock(1.22, list);
  const p = [];
  for (let i = 0, n = some(17); i < n; i++) {
    const a = rnd(0, TAU), d = r * rnd(0.95, 1.4);
    p.push({ x: x + Math.cos(a) * d, y: y + Math.sin(a) * d, w: Math.min(34, r * rnd(0.15, 0.28)), wait: rnd(0, 0.16) });
  }
  petals(p, whirl(x, y, r * 1.22, way, r * 7.5, 0.36, way * r * 4.2, -r * 0.5), { life: 0.78 });
  const s = [];
  for (let i = 0, n = some(16); i < n; i++) {
    const k = i / n, a = way > 0 ? -Math.PI + k * TAU : -k * TAU;
    s.push({ x: x + Math.cos(a) * r * 1.15, y: y + Math.sin(a) * r * 1.15, a: a + way * 1.9, v: r * rnd(0.8, 2), wait: 0.06 + k * 0.32, w: (dark ? 1.15 : 0.75) * Math.min(120, r) * rnd(0.08, 0.17) });
  }
  sparks(s, { life: 0.55, window: 0.4 });
}
on('next', 1.2, (e) => sweep(e, 1));
on('prev', 1.2, (e) => sweep(e, -1));

// ---- play: a double blossom opens round the button like a lantern being lit, and the wind takes it
on('play', 1.25, (e) => {
  const b = box(e), { x, y } = b, r = Math.min(b.width, b.height) / 2;
  animate(0.7, (pen, t) => light(pen, x, y, r * (5 + 2.6 * ease.out(t)), 0.9 * seen(t, 0.12, 0.3)));
  film('wreath', x, y, r * 4.9, 13, 0.024, { stay: 0.1, gone: 0.1 });
  const p = [];
  for (let i = 0; i < 10; i++) {
    const a = (i / 10) * TAU - Math.PI / 2;
    p.push({ x: x + Math.cos(a) * r * 1.42, y: y + Math.sin(a) * r * 1.42, w: r * 1.12, rot: a * DEG + 90, kind: i % 2 ? (dark ? 'petB' : 'petW') : 'petR', wait: 0.38 + (i % 5) * 0.012, life: 0.62, vx: Math.cos(a) * 60 - Math.sin(a) * 90, vy: Math.sin(a) * 60 + Math.cos(a) * 90 });
  }
  petals(p, whirl(x, y, r * 2.5, 1, r * 7, 0.62, 60, -90), { life: 0.62, window: 0.5, now: true });
  const s = [];
  for (let i = 0, n = some(12); i < n; i++) { const a = rnd(0, TAU); s.push({ x: x + Math.cos(a) * r * 1.1, y: y + Math.sin(a) * r * 1.1, a, v: rnd(40, 110), wait: 0.16 + rnd(0, 0.24) }); }
  sparks(s, { life: 0.6, window: 0.4 });
  const f = [];
  for (const k of phone ? [1] : [1, -1]) f.push(butterfly([x + k * r * 0.9, y + r * 0.4, x + k * r * 3.4, y + r * 0.2, x + k * r * 2.6, y - r * 3.2, x - k * r * 1.2, y - r * 4.4], { wait: 0.22 + (k < 0 ? 0.08 : 0), life: 0.82, size: r * 1.35 }));
  flock(1.15, f);
}, 0.75);

// ---- pause: the blossom folds back in, and a butterfly comes down to rest on the button
on('pause', 1.15, (e) => {
  const b = box(e), { x, y } = b, r = Math.min(b.width, b.height) / 2;
  animate(0.4, (pen, t) => light(pen, x, y, r * (7 - 4 * ease.out(t)), 0.85 * (1 - t)));
  animate(0.3, (pen, t) => pen.sprite('wreath', x, y, r * 4.9 * (1 - 0.12 * t), { frame: Math.round((1 - t) * 12), turn: -50 * ease.in(t), opacity: 1 - part(t, 0.7, 1) }));
  const p = [];
  for (let i = 0, n = some(9); i < n; i++) { const a = (i / n) * TAU; p.push({ x: x + Math.cos(a) * r * 3, y: y + Math.sin(a) * r * 3, w: r * rnd(0.45, 0.62), wait: rnd(0, 0.06), life: 0.44 }); }
  petals(p, (px, py) => { const dx = x - px, dy = y - py, d = Math.hypot(dx, dy) || 1; return [dx / d * r * 7 - dy / d * r * 6, dy / d * r * 7 + dx / d * r * 6]; }, { life: 0.44, window: 0.1 });
  const ty = y - r * 1.02;
  flock(1.5, [butterfly([x + r * 4.6, y - r * 3.4, x + r * 3, y - r * 5, x - r * 1.8, y - r * 4.2, x, ty], { life: 0.6, sit: 0.85, size: r * 1.75, kind: dark ? 'flyGold' : 'flyPearl' })]); // light wings show up on the red button
}, 0.75);

// ---- like: a blossom opens over the heart, butterflies rise from it, and it goes down into the heart
on('like', 1.3, (e) => {
  const b = box(e), { x, y } = b, w = phone ? 104 : 116, side = x > screen.width - 150 ? -1 : 1;
  animate(1.05, (pen, t, age) => {
    const i = Math.min(15, Math.floor(age / 0.026)), g = ease.both(part(age, 0.8, 1.05)), beat = 1 + 0.07 * Math.sin(part(age, 0.44, 0.72) * Math.PI);
    light(pen, x, y, w * 1.6, seen(t, 0.15, 0.6));
    if (!dark) for (const [dx, dy, tn, q] of [[-0.4, 0.3, 18, 0.24], [0.42, 0.28, -16, 0.3]]) { // red berries under the snow
      const k = ease.back(part(age, q, q + 0.2)) * (1 - g);
      if (k > 0.02) pen.sprite('berry', x + dx * w * k, y + dy * w * k, w * 0.42 * k, { turn: tn + Math.sin(age * 9) * 5 });
    }
    pen.sprite('bloom', x, y, w * beat * (1 - 0.82 * g), { frame: i, opacity: 1 - part(g, 0.7, 1), turn: 10 * ease.out(t) });
  });
  const f = [];
  for (let i = 0, n = Math.max(3, some(phone ? 7 : 6)); i < n; i++) {
    const k = i % 2 ? 1 : -1, a = -Math.PI / 2 + k * rnd(0.1, 0.9), far = rnd(110, 190), bow = k * rnd(50, 110);
    f.push(butterfly([x, y, x + Math.cos(a) * 40 + bow, y - 18, x + Math.cos(a) * far - bow * 0.9, y - far * 0.5, x + Math.cos(a) * far * 0.9 + (side < 0 ? -40 : 0), y - far], { wait: 0.32 + i * 0.045, life: rnd(0.8, 1.05), size: rnd(26, 42), soft: 0.62 }));
  }
  flock(1.75, f);
  const s = [], p = [];
  for (let i = 0, n = some(14); i < n; i++) { const a = rnd(0, TAU); s.push({ x: x + Math.cos(a) * w * 0.32, y: y + Math.sin(a) * w * 0.32, a, v: rnd(70, 190), wait: 0.3 + rnd(0, 0.12) }); }
  sparks(s, { life: 0.72, window: 0.42 });
  for (let i = 0, n = some(7); i < n; i++) { const a = rnd(0, TAU); p.push({ x: x + Math.cos(a) * w * 0.4, y: y + Math.sin(a) * w * 0.4, w: rnd(11, 18), wait: 0.34 + rnd(0, 0.2), vx: Math.cos(a) * 130, vy: Math.sin(a) * 130 - 40 }); }
  petals(p, (px, py, age) => [Math.sin(age * 5) * 40, 70], { life: 0.85, window: 0.5 });
}, 0.75);

// ---- unlike: the blossom closes and its petals rock down like leaves
on('unlike', 1.25, (e) => {
  const { x, y } = box(e), w = phone ? 74 : 82;
  animate(0.34, (pen, t) => pen.sprite('bloom', x, y, w * (1 - 0.35 * t), { frame: Math.round(12 * (1 - ease.both(t))), turn: -34 * t, opacity: 1 - part(t, 0.72, 1) }));
  const list = [];
  for (let i = 0; i < 5; i++) list.push({ dx: (i - 2) * 8 + rnd(-3, 3), wait: 0.1 + i * 0.045, w: rnd(16, 23), ph: rnd(0, TAU), k: PETAL[i % 3], f: rnd(0, 16), swing: rnd(16, 26), v: rnd(58, 84) });
  animate(1.25, (pen, t, age) => {
    for (const p of list) {
      const s = age - p.wait, q = s / 0.95;
      if (s < 0 || q >= 1) continue;
      const sw = Math.sin(s * 5.2 + p.ph) - Math.sin(p.ph);
      pen.sprite(p.k, x + p.dx + sw * p.swing * Math.min(1, s * 3), y + 4 + p.v * s + Math.abs(Math.cos(s * 5.2 + p.ph)) * 7, p.w, { turn: Math.cos(s * 5.2 + p.ph) * 38, opacity: seen(q, 0.05, 0.6), frame: Math.floor(p.f + s * 7) % 16 });
    }
  });
  sparks([{ x, y, a: -1.2, v: 40 }, { x, y, a: -2, v: 55 }, { x, y, a: -1.6, v: 30 }], { life: 0.55 });
}, 0.8);

// ---- shuffle: the little ghost pops up and deals her charms round itself
on('shuffle', 1.12, (e) => {
  const b = box(e), x = clamp(b.x, 84, Math.max(84, screen.width - 84)), y = b.y - 30, n = Math.max(5, some(phone ? 10 : 8)), first = rnd(0, TAU), long = 0.98;
  animate(long, (pen, t, age) => {
    const open = ease.back(part(age, 0, 0.24)) * (1 - ease.both(part(age, 0.68, long))), a0 = first + ease.both(part(age, 0.02, 0.9)) * TAU * 1.5, up = open * 12;
    if (open < 0.03) return;
    light(pen, x, y, 170 * open, 0.85 * open);
    const all = [];
    for (let i = 0; i < n; i++) {
      const a = a0 + (i / n) * TAU, z = Math.sin(a), h = Math.sin(i * 2.4 + age * 8) * 4;
      all.push([z, x + Math.cos(a) * 66 * open, y - up * 0.3 + z * 17 * open + h, (17 + 5 * z) * (0.45 + 0.55 * open), Math.floor((((a / TAU) * 12 + i * 5) % 12 + 12) % 12), Math.cos(a) * 14]);
    }
    all.sort((p, q) => p[0] - q[0]);
    let ghost = false;
    const boo = () => {
      const k = ease.back(part(age, 0.03, 0.27)) * (1 - ease.in(part(age, 0.72, 0.95)));
      if (k > 0.02) pen.sprite('boo', x, y + 24 - 34 * k + Math.sin(age * 17) * 2, 64 * k, { turn: Math.sin(age * 12) * 7, frame: Math.floor(age * 17) % 8 });
      ghost = true;
    };
    for (const p of all) {
      if (!ghost && p[0] > 0) boo();
      pen.sprite('charm', p[1], p[2], p[3], { frame: p[4], turn: p[5], opacity: Math.min(1, open * 2.4) * (0.72 + 0.28 * (p[0] + 1) / 2) });
    }
    if (!ghost) boo();
  });
  const s = [], q = [];
  for (let i = 0, m = some(10); i < m; i++) { const a = rnd(0, TAU); s.push({ x, y: y + 12, a, v: rnd(90, 190), wait: rnd(0, 0.1) }); }
  sparks(s, { life: 0.6 });
  for (let i = 0, m = some(7); i < m; i++) { const a = rnd(0, TAU); q.push({ x: x + Math.cos(a) * 60, y: y + Math.sin(a) * 26, w: rnd(9, 14), wait: 0.06 + rnd(0, 0.2) }); }
  petals(q, whirl(x, y, 74, 1, 330, 0.5, 60, -60), { life: 0.72 });
}, 0.8);

// ---- a song: a sky lantern lights on its row and floats up, a butterfly round it, petals along the row
on('song', 1.2, (e) => {
  const { x, y } = e, w = phone ? 40 : 46;
  animate(0.98, (pen, t, age) => {
    const k = ease.back(part(age, 0, 0.2)), rise = 74 * ease.both(part(age, 0.12, 0.98)), sway = Math.sin(age * 5) * 6 * t, o = 1 - part(age, 0.7, 0.98);
    light(pen, x + sway, y - rise - 8, w * 3.4, o * Math.min(1, age * 8));
    pen.sprite('lantern', x + sway, y - 12 - rise, w * k, { frame: Math.floor(age * 15) % 6, turn: Math.cos(age * 5) * 6, opacity: o });
  });
  flock(1.2, [butterfly([x - 34, y + 6, x - 66, y - 60, x + 70, y - 44, x + 64, y - 128], { wait: 0.12, life: 0.95, size: phone ? 28 : 32 })]);
  const p = [];
  for (let i = 0, n = some(11); i < n; i++) p.push({ x: x + rnd(-30, 10), y: y + rnd(-9, 9), w: rnd(10, 17), wait: i * 0.014, vx: rnd(120, 420), vy: rnd(-30, 14) });
  petals(p, (px, py, age, q) => [230, Math.sin(age * 9 + q.sw) * 60 - 26], { life: 0.78 });
  const s = [];
  for (let i = 0, n = some(8); i < n; i++) s.push({ x: x + rnd(-14, 14), y: y - rnd(0, 20), wait: 0.1 + rnd(0, 0.35), v: rnd(20, 70) });
  sparks(s, { life: 0.6, window: 0.4 });
}, 0.8);

// ---- a page: a plum branch grows across it and comes into flower, then the wind shakes it bare
on('page', 1.5, (e) => {
  const b = box(e, 150), w = clamp(b.width * 1.12, 170, 270), wide = b.width > 200;
  // On a long row it grows on the empty right side, clear of the words.
  const x = clamp(b.x + (wide ? b.width * 0.4 : 0), w * 0.42, Math.max(w * 0.42, screen.width - w * 0.42)), y = b.y - (phone && !wide ? 16 : 2);
  animate(0.72, (pen, t, age) => {
    const i = Math.min(14, Math.floor(age / 0.024)), go = part(age, 0.5, 0.72);
    pen.sprite('branch', x + 10 * go, y, w, { frame: i, opacity: 1 - go, turn: Math.sin(age * 16) * 1.6 * part(age, 0.36, 0.5) });
  });
  // Where the flowers are on the picture, as parts of its width.
  const at = [[-0.32, 0.05], [-0.27, -0.10], [-0.14, -0.15], [0, 0.01], [0.10, 0.14], [0.13, -0.11], [0.22, -0.01], [0.36, 0.06], [0.44, -0.06]], p = [], s = [];
  for (let i = 0, n = some(17); i < n; i++) { const q = at[i % 9]; p.push({ x: x + q[0] * w + rnd(-5, 5), y: y + q[1] * w + rnd(-5, 5), w: rnd(9, 15), wait: 0.4 + (q[0] + 0.32) * 0.2 + rnd(0, 0.06) }); }
  petals(p, (px, py, age, q) => [360, Math.sin(age * 8 + q.sw) * 90 - 30], { life: 0.66, window: 0.56 });
  for (let i = 0, n = some(8); i < n; i++) { const q = pick(at); s.push({ x: x + q[0] * w, y: y + q[1] * w, wait: 0.2 + rnd(0, 0.35), v: rnd(20, 60) }); }
  sparks(s, { life: 0.55, window: 0.55 });
  flock(1.45, [butterfly([x + w * 0.2, y - w * 0.04, x + w * 0.42, y - 46, x + w * 0.62, y + 16, x + w * 0.62 + 120, y - 66], { wait: 0.42, life: 0.9, size: 30 }), butterfly([x - w * 0.27, y - w * 0.1, x - w * 0.2, y - 66, x + w * 0.2, y - 70, x + w * 0.62, y - 118], { wait: 0.48, life: 0.92, size: 26 })]);
}, 0.62);

// ---- dragging: a small flame runs along the bar with sparks curling off it; pearl silk and snow on the light side
let trail = null;
on('drag', 1, (e) => {
  if (!trail) {
    const me = trail = { pts: [], bits: [], still: 0, x: e.x, y: e.y, lean: 0, way: 1 };
    const run = animate(12, (pen, t, age, dt) => {
      me.still += dt;
      const left = 1 - part(me.still, 0.14, 0.4);
      if (left <= 0 || t > 0.985) { run.stop(); if (trail === me) trail = null; return; }
      for (const q of me.pts) q[2] += dt;
      while (me.pts.length && (me.pts[0][2] > 0.32 || me.pts.length > (phone ? 9 : 13))) me.pts.shift();
      for (const [i, q] of me.pts.entries()) { // the trail is laid from soft dots, big at the flame, small behind it
        const k = (i + 1) / me.pts.length, h = Math.sin(q[0] * 0.09 + age * 13) * 3 * (1 - k);
        if (dark) pen.sprite('ember', q[0], q[1] + h - 1, 10 + 15 * k, { scaleX: 1.5, opacity: 0.85 * k * left });
        else pen.sprite(i % 3 ? 'petR' : 'petW', q[0], q[1] + h * 1.6, 9 + 11 * k, { turn: q[0] * 3, frame: Math.floor(q[0] * 0.2 + q[2] * 30) % 16, opacity: (0.25 + 0.75 * k) * left });
      }
      for (const p of me.bits) {
        p.s += dt;
        const q = p.s / p.life;
        if (q >= 1) continue;
        p.a += p.c * dt; p.x += Math.cos(p.a) * p.v * dt; p.y += (Math.sin(p.a) * p.v + p.up) * dt;
        if (p.k) pen.sprite(p.k, p.x, p.y, p.w, { turn: p.s * 200, frame: Math.floor(p.s * 18 + p.a) % 16 & 15, opacity: seen(q, 0.05, 0.5) });
        else if (dark) pen.sprite('ember', p.x, p.y, p.w * (1.1 - 0.6 * q), { opacity: seen(q, 0.05, 0.4) });
        else pen.sprite(p.g ? 'fleck' : 'snow', p.x, p.y, p.w * 0.72, { opacity: seen(q, 0.05, 0.5), turn: p.s * 120 });
      }
      me.bits = me.bits.filter((p) => p.s < p.life).slice(phone ? -14 : -30);
      me.lean *= 1 - Math.min(1, dt * 7);
      if (dark) {
        light(pen, me.x, me.y, 74, left);
        pen.group({ x: me.x, y: me.y + 5, turn: -me.lean }, () => pen.sprite('flame', 0, -16, 27 * (0.7 + 0.3 * left), { frame: Math.floor(age * 22) % 10, opacity: left }));
      } else {
        light(pen, me.x, me.y, 66, 0.8 * left);
        pen.sprite('bloom', me.x, me.y, 34, { frame: 13, turn: me.spin || 0, opacity: left });
      }
    });
  }
  const m = trail, dx = e.x - m.x;
  m.lean = clamp(m.lean + dx * 1.6, -46, 46);
  m.spin = (m.spin || 0) + dx * 5;
  m.x = e.x; m.y = e.y; m.still = 0;
  const l = m.pts[m.pts.length - 1];
  if (!l || Math.hypot(l[0] - e.x, l[1] - e.y) > 7) m.pts.push([e.x, e.y, 0]);
  for (let i = 0; i < (phone ? 1 : 2); i++) m.bits.push({ x: e.x + rnd(-4, 4), y: e.y + rnd(-5, 3), a: rnd(0, TAU), c: rnd(-7, 7), v: rnd(14, 60), up: dark ? rnd(-70, -20) : rnd(10, 60), w: dark ? rnd(7, 13) : rnd(5, 9), s: 0, life: rnd(0.35, 0.75), k: Math.random() < 0.16 ? pick(PETAL) : null, g: Math.random() < 0.35 });
});

// ---- letting go: the flame leaps once and leaves a blossom, and a butterfly lifts off
on('drop', 1.2, (e) => {
  const { x, y } = e;
  if (trail) trail.still = 1;
  if (dark) animate(0.3, (pen, t) => pen.sprite('flame', x, y - 14 - 12 * ease.out(t), 27 + 18 * Math.sin(t * Math.PI), { frame: Math.floor(t * 9), opacity: 1 - part(t, 0.5, 1) }));
  animate(0.64, (pen, t, age) => {
    light(pen, x, y, 104, 0.9 * seen(t, 0.1, 0.4));
    pen.sprite('bloom', x, y, 50 * (1 - 0.25 * part(age, 0.44, 0.64)), { frame: Math.min(15, Math.floor(age / 0.017)), turn: 20 * ease.out(t), opacity: 1 - part(age, 0.44, 0.64) });
  });
  const k = x > screen.width * 0.6 ? -1 : 1, s = [];
  flock(1.1, [butterfly([x, y - 4, x + k * 44, y - 26, x - k * 40, y - 62, x + k * 34, y - 112], { wait: 0.16, life: 0.86, size: 27 })]);
  for (let i = 0, n = some(10); i < n; i++) s.push({ x, y, v: rnd(60, 140), wait: rnd(0, 0.06) });
  sparks(s, { life: 0.55 });
});

// ---- night and day: she changes her hat, lanterns go up or snow comes down
on('mode', 1.5, () => {
  const W = screen.width, H = screen.height, x = W / 2, y = H * 0.4, w = Math.min(W * 0.56, 240), was = dark ? 'beret' : 'hat', now = dark ? 'hat' : 'beret';
  animate(1.1, (pen, t, age) => {
    const up = ease.out(part(age, 0, 0.3)), over = part(age, 0.3, 0.7), out = part(age, 0.9, 1.1);
    const hop = Math.sin(part(age, 0.05, 0.62) * Math.PI) * 46, land = Math.sin(part(age, 0.62, 0.84) * Math.PI) * 0.09, o = Math.min(1, age / 0.09) * (1 - out);
    light(pen, x, y - hop, 200, o);
    const f = age < 0.3 ? 6 * ease.in(part(age, 0, 0.3)) : 6 + 6 * ease.out(over);
    pen.group({ x, y: y - hop - 26 * ease.in(out), turn: Math.sin(part(age, 0, 0.75) * TAU) * 9, scaleX: (0.55 + 0.45 * up) * (1 + land - 0.35 * out), scaleY: (0.55 + 0.45 * up) * (1 - land - 0.35 * out) }, () => pen.sprite(age < 0.3 ? was : now, 0, 0, w, { frame: Math.floor(f) % 12, opacity: o }));
  });
  // A puff where one hat becomes the other.
  const s = [], p = [];
  for (let i = 0, n = some(11); i < n; i++) { const a = (i / n) * TAU; s.push({ x: x + Math.cos(a) * w * 0.3, y: y - 30 + Math.sin(a) * w * 0.2, a, v: rnd(160, 340), wait: 0.24 + rnd(0, 0.06), w: dark ? rnd(9, 20) : rnd(6, 13) }); }
  sparks(s, { life: 0.8 });
  for (let i = 0, n = some(12); i < n; i++) { const a = rnd(0, TAU); p.push({ x: x + Math.cos(a) * w * 0.3, y: y - 20 + Math.sin(a) * w * 0.2, w: rnd(14, 24), wait: 0.26, vx: Math.cos(a) * 420, vy: Math.sin(a) * 300 }); }
  petals(p, whirl(x, y, w * 0.95, 1, 420, 0.75, 120, 60), { life: 0.95, window: 0.35 });
  if (dark) {
    const l = [];
    for (let i = 0, n = some(11); i < n; i++) { const k = rnd(0.45, 1); l.push({ x: ((i + rnd(0.15, 0.85)) / n) * W, k, wait: rnd(0, 0.3), v: rnd(0.85, 1.2), ph: rnd(0, TAU) }); }
    l.sort((a, b) => a.k - b.k);
    animate(1.7, (pen, t, age) => {
      for (const q of l) {
        const u = (age - q.wait) / 1.4;
        if (u < 0 || u > 1) continue;
        const px = q.x + Math.sin(age * 2.2 + q.ph) * 16 * q.k, py = H + 60 - (H * 0.95 * q.v) * (ease.out(u) * 0.55 + u * 0.45) * (0.55 + 0.45 * q.k), o = seen(u, 0.04, 0.62) * (0.5 + 0.5 * q.k);
        pen.sprite('lantern', px, py, 58 * q.k, { frame: Math.floor(age * 12 + q.ph * 3) % 6, turn: Math.cos(age * 2.2 + q.ph) * 6, opacity: o });
      }
    });
    const r = [];
    for (let i = 0, n = some(12); i < n; i++) r.push({ x: rnd(0, W), y: H + 8, a: -Math.PI / 2, v: rnd(120, 420), wait: rnd(0, 0.4), w: rnd(8, 19), life: 1 });
    sparks(r, { life: 1, window: 0.5, lift: -160 });
  } else {
    // Snow on a turning wind.
    const f = [];
    for (let i = 0, n = some(23); i < n; i++) f.push({ x: rnd(-0.1, 1.1) * W, y: rnd(-0.5, 0.35) * H, k: rnd(0.35, 1), ph: rnd(0, TAU), star: i % 6 === 0 });
    animate(1.8, (pen, t, age, dt) => {
      const o = seen(t, 0.08, 0.6), gust = Math.sin(age * 2.4) * 190;
      for (const q of f) {
        q.x += (gust * q.k + Math.sin(age * 3 + q.ph) * 34) * dt; q.y += (250 * q.k + 60) * dt;
        pen.sprite(q.star ? 'flake' : 'snow', q.x, q.y, (q.star ? 24 : 15) * q.k, { turn: age * 60 * (q.star ? 1 : 0) + q.ph * 57, opacity: o * (0.45 + 0.55 * q.k) });
      }
    });
  }
  const fl = [];
  for (let i = 0, n = some(5); i < n; i++) { const k = i % 2 ? 1 : -1; fl.push(butterfly([x, y - 20, x + k * W * 0.12, y - H * 0.2, x + k * W * 0.34, y + H * 0.12, x + k * W * rnd(0.4, 0.58), y - H * rnd(0.1, 0.4)], { wait: 0.3 + i * 0.05, life: rnd(0.9, 1.15), size: rnd(34, 58), grow: 1.25 })); }
  flock(1.7, fl);
});

// ---- a new theme: her staff turns in the middle and draws a ring, and a whole swarm flies out of it
on('theme', 1.4, () => {
  const W = screen.width, H = screen.height, x = W / 2, y = H * 0.46, w = Math.min(W * 0.94, 440);
  animate(1, (pen, t, age) => {
    const go = ease.in(part(age, 0.72, 1));
    light(pen, x, y, 200, seen(t, 0.1, 0.5));
    pen.sprite('twirl', x + go * W * 0.42, y - go * W * 0.38, w * (1 - 0.3 * go), { frame: Math.min(12, Math.floor(age / 0.052)), opacity: 1 - part(go, 0.4, 1) });
  });
  const f = [], p = [], s = [], big = Math.hypot(W, H) / 2;
  for (let i = 0, n = some(22); i < n; i++) {
    const a = (i / n) * TAU + rnd(-0.15, 0.15), b = a + rnd(0.7, 1.1), c = a + rnd(1.3, 1.9), d0 = big * 0.1, d1 = big * 0.42, d2 = big * 0.8, d3 = big * rnd(1, 1.25);
    f.push(butterfly([x + Math.cos(a) * d0, y + Math.sin(a) * d0, x + Math.cos(a + 0.3) * d1, y + Math.sin(a + 0.3) * d1, x + Math.cos(b) * d2, y + Math.sin(b) * d2, x + Math.cos(c) * d3, y + Math.sin(c) * d3], { wait: 0.1 + rnd(0, 0.25), life: rnd(0.85, 1.1), size: rnd(26, 44), grow: rnd(1.4, 2.1), soft: 0.85 }));
  }
  flock(1.5, f);
  for (let i = 0, n = some(19); i < n; i++) { const a = rnd(0, TAU); p.push({ x: x + Math.cos(a) * big * 0.2, y: y + Math.sin(a) * big * 0.2, w: rnd(16, 32), wait: 0.1 + rnd(0, 0.3), vx: Math.cos(a) * big * 0.9, vy: Math.sin(a) * big * 0.9 }); }
  petals(p, (px, py) => { const dx = px - x, dy = py - y, d = Math.hypot(dx, dy) || 1; return [(dx / d) * big * 0.7 - (dy / d) * big * 0.9, (dy / d) * big * 0.7 + (dx / d) * big * 0.9]; }, { life: 0.95, window: 0.35 });
  for (let i = 0, n = some(15); i < n; i++) { const a = rnd(0, TAU), d = big * rnd(0.1, 0.5); s.push({ x: x + Math.cos(a) * d, y: y + Math.sin(a) * d, a: a + 1, v: rnd(120, 380), wait: 0.12 + rnd(0, 0.45), w: dark ? rnd(9, 22) : rnd(7, 14) }); }
  sparks(s, { life: 0.8, window: 0.5 });
});
