/* The writing light of Alchemy Craft, taken from the plugin's main.js by a script. MIT licence. */
(() => {
const acTzDarkOn = false;
const acCaretStyle = () => document.body.dataset.acCaret || 'light';

const AC_LIGHT = {
  // 5.80 the royal lights
  gold: { c: [196, 134, 22], d: [255, 220, 138], r: [[206, 146, 24], [190, 124, 16], [170, 104, 14], [146, 86, 16]], rd: [[255, 250, 224], [255, 226, 142], [240, 186, 78], [200, 136, 40]] },
  aurora: { c: [0, 156, 128], d: [156, 255, 220], r: [[0, 160, 116], [0, 140, 160], [70, 90, 220], [150, 60, 210]], rd: [[226, 255, 244], [130, 255, 212], [120, 200, 255], [190, 130, 255]] },
  firebird: { c: [214, 50, 44], d: [255, 176, 112], r: [[236, 140, 24], [226, 80, 30], [200, 36, 50], [140, 14, 60]], rd: [[255, 246, 204], [255, 196, 88], [255, 96, 52], [206, 34, 74]] },
  cosmos: { c: [96, 70, 220], d: [196, 190, 255], r: [[96, 70, 220], [120, 70, 224], [150, 66, 210], [180, 70, 190]], rd: [[255, 255, 255], [206, 212, 255], [176, 160, 255], [214, 120, 250]] },
  // c = colour on a light page, d = on a dark page; r = the cooling ramp of the particles (light / dark)
  light: { c: [112, 94, 238], d: [214, 206, 255], r: [[104, 84, 236], [118, 98, 242], [132, 112, 246], [148, 130, 250]], rd: [[236, 232, 255], [206, 196, 255], [170, 156, 255], [140, 124, 250]] },
  sakura: { c: [236, 96, 146], d: [255, 196, 218], r: [[236, 96, 146], [244, 124, 166], [248, 150, 184], [250, 176, 202]], rd: [[255, 186, 210], [252, 160, 194], [244, 136, 178], [232, 118, 164]] },
  stars: { c: [222, 156, 0], d: [255, 232, 160], r: [[214, 148, 0], [226, 164, 14], [236, 180, 40], [242, 194, 70]], rd: [[255, 248, 214], [255, 232, 160], [255, 212, 110], [250, 190, 80]] },
  fireflies: { c: [110, 168, 18], d: [226, 255, 156], r: [[110, 168, 18], [128, 186, 30], [150, 200, 50], [170, 214, 80]], rd: [[240, 255, 200], [226, 255, 156], [200, 245, 110], [170, 225, 80]] },
  embers: { c: [244, 108, 32], d: [255, 206, 150], r: [[255, 176, 60], [250, 128, 40], [226, 84, 34], [180, 52, 30]], rd: [[255, 244, 206], [255, 196, 110], [255, 120, 46], [210, 60, 34]] },
  snow: { c: [58, 150, 222], d: [236, 248, 255], r: [[46, 140, 218], [64, 154, 226], [86, 168, 234], [110, 182, 240]], rd: [[255, 255, 255], [226, 244, 255], [190, 226, 255], [150, 204, 250]] },
  // 5.47 fountain pen: Flexoki-like blue ink on warm paper (blue-600 on a light page, blue-400 on a dark one)
  pen: { c: [32, 94, 166], d: [67, 133, 190], r: [[32, 94, 166], [36, 102, 172], [44, 112, 180], [56, 124, 188]], rd: [[188, 214, 240], [140, 184, 226], [102, 160, 210], [67, 133, 190]] },
  ink: { c: [42, 35, 62], d: [228, 220, 255], r: [[42, 35, 62], [58, 50, 82], [76, 68, 102], [96, 88, 122]], rd: [[236, 230, 255], [214, 206, 255], [190, 180, 250], [166, 156, 240]] },
};
const acLightSprites = new Map();
// a soft round glow of one colour, drawn once and reused (radial gradients per particle per frame are slow)
function acGlowSprite(rgb, hard) {
  const key = rgb.join(",") + (hard ? "h" : "s");
  let s = acLightSprites.get(key);
  if (s) return s;
  s = document.createElement("canvas");
  s.width = s.height = 64;
  const g = s.getContext("2d");
  const gr = g.createRadialGradient(32, 32, 0, 32, 32, 32);
  const c = "rgba(" + rgb.join(",") + ",";
  const stops = hard ? [[0, 1], [0.22, 0.85], [0.45, 0.28], [0.7, 0.06], [1, 0]] : [[0, 0.85], [0.18, 0.55], [0.42, 0.2], [0.7, 0.05], [1, 0]];
  stops.forEach(([o, a]) => gr.addColorStop(o, c + a + ")"));
  g.fillStyle = gr;
  g.fillRect(0, 0, 64, 64);
  acLightSprites.set(key, s);
  return s;
}

class AcLight {
  constructor() {
    this.cv = document.body.createEl("canvas", { cls: "ac-trail" });
    this.ctx = this.cv.getContext("2d");
    this.parts = [];
    this.rib = [];
    this.head = null;
    this.energy = 0;
    this.raf = 0;
    this.t = 0;
    this.last = 0;
    this.view = null;
    this.anchor = null;
    this.lastStar = null;
    // 5.44: heat. A long run of fast typing warms the writing up like a barrel under a full magazine:
    // level 1 holds the colour longer, 2 adds speed lines and a heat haze, 3 is white-hot; at the very
    // top a dragon of light rises out of the line (once in a while)
    this.heat = 0;
    this.level = 0;
    this.lastKey = 0;
    this.heatFn = null;
    this.dragon = null;
    this.dragonAt = 0;
    this.reduce = window.matchMedia ? window.matchMedia("(prefers-reduced-motion: reduce)") : { matches: false };
    this.fit = () => {
      const d = window.devicePixelRatio || 1;
      this.W = window.innerWidth;
      this.H = window.innerHeight;
      this.cv.width = Math.round(this.W * d);
      this.cv.height = Math.round(this.H * d);
      this.ctx.setTransform(d, 0, 0, d, 0, 0);
    };
    this.fit();
    window.addEventListener("resize", this.fit);
  }
  destroy() {
    window.removeEventListener("resize", this.fit);
    if (this.raf) cancelAnimationFrame(this.raf);
    this.cv.remove();
  }
  // the style of the light: the chosen one, or the one a demo stage plays
  sty() {
    return this.styleFn ? this.styleFn() : acCaretStyle();
  }
  wake() {
    if (this.raf) return;
    this.last = performance.now();
    this.raf = requestAnimationFrame(this.loop);
  }
  // the shared current: two slow interfering waves, so neighbouring particles drift together like one stream
  flow(x, y) {
    const t = this.t;
    return [Math.sin(y * 0.021 + t * 0.017) + 0.6 * Math.sin((x + y) * 0.013 - t * 0.011), Math.cos(x * 0.019 - t * 0.014) + 0.6 * Math.cos((x - y) * 0.015 + t * 0.009)];
  }
  // text landed: r = the screen box of the new letters, h = the line height, nl = a new line
  // is the paper under the words dark? Read from the text colour itself, because a style, a wallpaper or
  // "lights off while typing" can darken the screen around a page that stays light
  paper(view) {
    try {
      const m = getComputedStyle(view.contentDOM).color.match(/[\d.]+/g);
      const L = m ? (0.2126 * m[0] + 0.7152 * m[1] + 0.0722 * m[2]) / 255 : 0;
      const dark = L > 0.55;
      this.inkDark = dark;
      const v = dark ? "dark" : "light";
      if (document.body.dataset.acInk !== v) document.body.dataset.acInk = v;
    } catch (_) {}
  }
  type(view, r, h, nl) {
    if (view !== this.view || !this._pt || performance.now() - this._pt > 1500) {
      this.paper(view);
      this._pt = performance.now();
    }
    this.view = view;
    this.energy = Math.min(1.25, this.energy + 0.3);
    if (nl) this.rib.push(null);
    const now = performance.now();
    const dt = now - this.lastKey;
    this.lastKey = now;
    const hot = this.heatFn ? this.heatFn() : false;
    if (!hot) this.heat = 0;
    else if (dt < 450) this.heat = Math.min(1, this.heat + (dt < 230 ? 0.017 : 0.012));
    if (!this.reduce.matches) {
      this.spawn(r, h, nl);
      if (hot && this.heat >= 0.97 && !this.dragon && now - this.dragonAt > 30000 && (!this.dragonFn || this.dragonFn())) this.wakeDragon(r, h);
    }
    this.wake();
  }
  // text erased at the caret: a few motes are drawn back into it
  erase(view, x, y, h) {
    this.view = view;
    this.energy = Math.min(1.25, this.energy + 0.12);
    // the trace of light goes back with the letters
    this.rib = this.rib.filter((q) => !q || q.x <= x + 1 || Math.abs(q.y - (y + h * 0.4)) > h * 0.5);
    if (this.head && this.head.x > x) this.head.x = x;
    if (!this.reduce.matches) {
      const st = this.sty();
      const R = Math.random;
      const k = Math.max(1.2, Math.min(2.4, h / 14));
      for (let i = 0; i < 4; i++) {
        const a = R() * 6.283;
        const d = h * (0.7 + R() * 0.5);
        this.add({ st, kind: "pull", x: x + Math.cos(a) * d, y: y + Math.sin(a) * d * 0.7, tx: x, ty: y, vx: 0, vy: 0, s: k * (0.7 + R() * 0.5), life: 16 + R() * 6 });
      }
    }
    this.wake();
  }
  heatFx(r, h) {
    const st = this.sty();
    const R = Math.random;
    const w = Math.max(2, r.r - r.l);
    // speed lines stream back along the line, like a car pulling away
    const m = this.level >= 3 && R() < 0.5 ? 2 : 1;
    for (let i = 0; i < m; i++) this.add({ st, kind: "streak", x: r.r - R() * w, y: r.t + h * (1.08 + R() * 0.22), vx: -(2.6 + R() * 3.2) * (h / 18), vy: 0, len: h * (1.4 + R() * 2), life: 18 + R() * 12 });
    // hot air shimmers above the fresh letters
    if (R() < 0.6) this.add({ st, kind: "haze", x: r.l + R() * w, y: r.t - h * 0.2, vx: 0, vy: -0.45 - R() * 0.3, w: h * (0.9 + R() * 0.6), life: 38 + R() * 16 });
  }
  wakeDragon(r, h) {
    this.dragonAt = performance.now();
    // it bursts out just ahead of the caret, above the line, and flies the way you write;
    // if there is no room ahead it turns back
    const room = window.innerWidth - r.r;
    const x0 = r.r + h * 0.6;
    const y0 = r.t - h * 0.9;
    this.dragon = { x0, y0, dir: room > h * 18 ? 1 : -1, t: 0, T: 230, h, st: this.sty(), rings: [{ x: x0, y: y0, age: 0 }], eh: [], roared: 0 };
    for (let i = 0; i < 5; i++) this.spawn({ l: r.l - h * i * 0.6, r: r.r, t: r.t }, h, true);
  }
  add(p) {
    p.age = 0;
    if (p.ph === undefined) p.ph = Math.random() * 6.283;
    this.parts.push(p);
    return p;
  }
  spawn(r, h, nl) {
    const st = this.sty();
    const R = Math.random;
    const k = Math.max(1.2, Math.min(2.4, h / 14));
    const w = Math.max(2, r.r - r.l);
    // a point inside the new letters (their upper part: x-height and above)
    const at = () => ({ x: r.l + R() * w, y: r.t - h * (0.15 + R() * 0.35) });
    const gl = { x: r.r - 1, y: r.t + h * 0.22 };
    if (st === "sakura") {
      if (R() < (nl ? 1 : 0.4)) add.call(this, { ...at(true), vx: -0.25 + R() * 0.6, vy: -0.7 - R() * 0.5, s: k * (2.1 + R() * 1.1), rot: R() * 6.283, vr: (R() - 0.5) * 0.06, flip: R() * 6.283, vf: 0.06 + R() * 0.07, life: 120 + R() * 60 });
    } else if (st === "stars") {
      const m = 1 + (R() < 0.35 ? 1 : 0);
      for (let i = 0; i < m; i++) {
        const big = R() < 0.32;
        const p = add.call(this, { ...at(true), vx: -0.18 - R() * 0.45, vy: -0.3 - R() * 0.5, s: k * (big ? 1.05 + R() * 0.6 : 0.45 + R() * 0.4), big, life: big ? 110 + R() * 50 : 80 + R() * 40 });
        if (big) {
          const prev = this.lastStar;
          if (prev && prev.age < prev.life * 0.6 && Math.hypot(prev.x - p.x, prev.y - p.y) < h * 5) p.link = prev;
          this.lastStar = p;
        }
      }
      if (R() < 0.45) add.call(this, { ...gl, kind: "glint", vx: 0, vy: 0, s: k * (1 + R() * 0.5), life: 18 });
    } else if (st === "fireflies") {
      const alive = this.parts.reduce((n, p) => n + (p.st === "fireflies" ? 1 : 0), 0);
      if (alive < 16 && R() < (nl ? 0.9 : 0.42)) add.call(this, { ...at(false), vx: (R() - 0.5) * 0.4, vy: -0.25 - R() * 0.2, dir: -1.57 + (R() - 0.5) * 2, sp: 0.28 + R() * 0.22, s: k * (0.9 + R() * 0.5), life: 170 + R() * 90 });
    } else if (st === "embers") {
      const m = 1 + (R() < 0.5 ? 1 : 0) + (nl ? 2 : 0);
      for (let i = 0; i < m; i++) add.call(this, { ...at(true), vx: (R() - 0.5) * 0.9 - 0.12, vy: -0.9 - R() * 1.3, s: k * (0.65 + R() * 0.55), life: 46 + R() * 36 });
    } else if (st === "snow") {
      const m = R() < 0.7 ? 1 : 0;
      for (let i = 0; i < m; i++) add.call(this, { x: r.l + R() * w + (R() - 0.5) * h, y: r.t - R() * h * 0.5, vx: (R() - 0.5) * 0.3 - 0.08, vy: 0.12 + R() * 0.2, cr: R() < 0.42, s: k * (0.55 + R() * 1.05), rot: R() * 6.283, vr: (R() - 0.5) * 0.025, life: 130 + R() * 60 });
      if (R() < 0.3) add.call(this, { ...gl, kind: "glint", vx: 0, vy: 0, s: k * 0.9, life: 16 });
    } else if (st === "pen") {
      // no sparks: the fresh letters are wet ink, and now and then the wet ink catches a glint
      if (R() < (nl ? 0.6 : 0.2)) add.call(this, { ...at(), kind: "wet", vx: 0, vy: 0, s: k * (0.7 + R() * 0.5), rot: (R() - 0.5) * 0.8, life: 34 + R() * 16 });
    } else if (st === "ink") {
      if (R() < (nl ? 0.9 : 0.5)) add.call(this, { ...at(true), kind: "drop", vx: 0.4 + R() * 0.7, vy: -0.9 - R() * 0.5, s: k * (0.75 + R() * 0.4), land: 9 + R() * 6, splat: 0, R: k * (1.7 + R() * 1.2), life: 60 + R() * 30 });
    } else {
      const m = 1 + (R() < 0.45 ? 1 : 0) + (nl ? 2 : 0);
      for (let i = 0; i < m; i++) {
        const q = R();
        const kind = q < 0.14 ? "orb" : q < 0.26 ? "glint" : "mote";
        add.call(this, { ...at(true), kind, vx: -0.2 - R() * 0.5, vy: -0.3 - R() * 0.55, s: k * (kind === "orb" ? 2.6 + R() * 2 : 0.75 + R() * 0.9), life: kind === "orb" ? 90 + R() * 40 : 70 + R() * 50 });
      }
    }
    function add(p) {
      p.st = st;
      return this.add(p);
    }
    if (this.parts.length > 240) this.parts.splice(0, this.parts.length - 240);
  }
  // the dragon of light (5.46): furious and alive. It bursts out of the line with a roar (a shock ring, jaws
  // wide open, fire in the throat), lunges forward the way you write, snaps its jaws, glares with burning
  // eyes that leave streaks, its mane, back and tail burn like flame, its claws row through the air,
  // and at the end it bursts into the particles of its style
  drawDragon(k, add) {
    const D = this.dragon;
    const c = this.ctx;
    D.t += k;
    const H = D.h;
    const grow = D.T * 0.72;
    const ease = (x) => 1 - Math.pow(1 - x, 2.2);
    const uh = D.t < grow ? ease(D.t / grow) : 1 + ((D.t - grow) / (D.T - grow)) * 0.4;
    const path = (u) => ({
      x: D.x0 + D.dir * u * H * 20,
      y: D.y0 - u * H * 3.4 - Math.sin(u * 7.2) * H * 1.5 * (0.3 + Math.min(1, u)),
    });
    const len = Math.min(uh, 0.52);
    const N = 72;
    const pts = [];
    for (let i = 0; i < N; i++) {
      const f = i / (N - 1);
      const u = uh - f * len;
      const q = path(u);
      const q2 = path(u - 0.004);
      let dx = q.x - q2.x;
      let dy = q.y - q2.y;
      const dl = Math.hypot(dx, dy) || 1;
      dx /= dl;
      dy /= dl;
      const sw = Math.sin(i * 0.36 - D.t * 0.34) * H * 0.6 * f;
      pts.push({ x: q.x - dy * sw, y: q.y + dx * sw, nx: -dy, ny: dx, tx: dx, ty: dy });
    }
    if (D.t >= D.T) {
      pts.forEach((q, i) => i % 3 === 0 && this.spawn({ l: q.x - 4, r: q.x + 4, t: q.y - H * 0.3 }, H, i % 9 === 0));
      this.dragon = null;
      return;
    }
    const fade = D.t < grow ? Math.min(1, D.t / 8) : Math.max(0, 1 - (D.t - grow) / (D.T - grow));
    const S = AC_LIGHT[D.st] || AC_LIGHT.light;
    const base = this.dark ? S.d : S.c;
    const ramp = this.dark ? S.rd : S.r;
    const hot = this.dark ? [255, 255, 255] : ramp[0];
    const col = (rgb, al) => "rgba(" + rgb.join(",") + "," + al + ")";
    const A = this.dark ? 1 : 0.8;
    const width = (i) => {
      const f = i / (N - 1);
      const neck = 1 - 0.22 * Math.exp(-Math.pow((f - 0.07) / 0.03, 2));
      return H * 0.7 * Math.pow(1 - f, 0.75) * neck * (f < 0.04 ? 0.8 + f * 5 : 1) + 0.7;
    };
    // flicker of a flame: two beating waves per tongue
    const fl = (i, sd) => 0.55 + 0.45 * Math.sin(D.t * 0.9 + i * 1.7 + sd) * Math.sin(D.t * 0.53 + i * 0.7 + sd * 2);
    const up = (q) => (q.ny < 0 ? 1 : -1);
    c.globalCompositeOperation = add;
    c.lineCap = "round";
    c.lineJoin = "round";
    // ---- the roar: shock rings out of the mouth
    D.rings.forEach((g) => (g.age += k));
    D.rings = D.rings.filter((g) => g.age < 34);
    D.rings.forEach((g) => {
      const u = g.age / 34;
      c.globalAlpha = (1 - u) * 0.7 * A;
      c.strokeStyle = col(base, 1);
      c.lineWidth = Math.max(0.5, 3 * (1 - u));
      c.beginPath();
      c.ellipse(g.x, g.y, H * (0.6 + u * 4.2), H * (0.4 + u * 2.6), 0, 0, 6.283);
      c.stroke();
      c.globalAlpha = (1 - u) * 0.4 * A;
      c.beginPath();
      c.ellipse(g.x, g.y, H * (0.3 + u * 2.6), H * (0.2 + u * 1.6), 0, 0, 6.283);
      c.stroke();
    });
    // ---- flames along the back and the belly
    c.globalAlpha = fade * 0.5 * A;
    for (let i = 3; i < N - 2; i += 2) {
      const q = pts[i];
      const w = width(i);
      for (const sd of [1, -1]) {
        const o = up(q) * sd;
        const L = w * (sd > 0 ? 1.1 + 1.1 * fl(i, sd) : 0.5 + 0.6 * fl(i, sd));
        c.fillStyle = col(sd > 0 ? ramp[1] : ramp[2], sd > 0 ? 0.55 : 0.35);
        const bx = q.x + q.nx * o * w * 0.4;
        const by = q.y + q.ny * o * w * 0.4;
        const tx = bx + q.nx * o * L - q.tx * w * 1.5;
        const ty = by + q.ny * o * L - q.ty * w * 1.5;
        c.beginPath();
        c.moveTo(bx + q.tx * w * 0.5, by + q.ty * w * 0.5);
        c.quadraticCurveTo(bx + q.nx * o * L * 0.6 + q.tx * w * 0.2, by + q.ny * o * L * 0.6 + q.ty * w * 0.2, tx, ty);
        c.quadraticCurveTo(bx + q.nx * o * L * 0.3 - q.tx * w * 0.6, by + q.ny * o * L * 0.3 - q.ty * w * 0.6, bx - q.tx * w * 0.5, by - q.ty * w * 0.5);
        c.fill();
      }
    }
    // ---- the body: glow, body and a hot spine, each one smooth shape
    const outline = (wk) => {
      c.beginPath();
      for (let i = 0; i < N; i++) {
        const q = pts[i];
        const w = (width(i) * wk) / 2;
        if (i) c.lineTo(q.x + q.nx * w, q.y + q.ny * w);
        else c.moveTo(q.x + q.nx * w, q.y + q.ny * w);
      }
      for (let i = N - 1; i >= 0; i--) {
        const q = pts[i];
        const w = (width(i) * wk) / 2;
        c.lineTo(q.x - q.nx * w, q.y - q.ny * w);
      }
      c.closePath();
    };
    const along = (rgb, al) => {
      const g = c.createLinearGradient(pts[0].x, pts[0].y, pts[N - 1].x, pts[N - 1].y);
      g.addColorStop(0, col(rgb, al));
      g.addColorStop(0.6, col(rgb, al * 0.75));
      g.addColorStop(1, col(rgb, al * 0.25));
      return g;
    };
    c.globalAlpha = fade;
    c.filter = "blur(" + Math.round(H * 0.4) + "px)";
    outline(3.2);
    c.fillStyle = along(ramp[1], this.dark ? 0.36 : 0.22);
    c.fill();
    c.filter = "none";
    outline(1);
    c.fillStyle = along(base, this.dark ? 0.66 : 0.55);
    c.fill();
    outline(0.3);
    c.fillStyle = along(hot, this.dark ? 0.92 : 0.8);
    c.fill();
    // scales: bright chevrons down the body that shimmer as it moves
    c.lineWidth = Math.max(0.8, H * 0.05);
    for (let i = 5; i < N - 4; i += 3) {
      const q = pts[i];
      const w = width(i);
      const sh = 0.35 + 0.65 * Math.max(0, Math.sin(this.t * 0.25 - i * 0.4));
      c.globalAlpha = fade * sh * 0.55 * A;
      c.strokeStyle = col(hot, 1);
      c.beginPath();
      c.moveTo(q.x + q.nx * w * 0.4 - q.tx * w * 0.2, q.y + q.ny * w * 0.4 - q.ty * w * 0.2);
      c.lineTo(q.x + q.tx * w * 0.3, q.y + q.ty * w * 0.3);
      c.lineTo(q.x - q.nx * w * 0.4 - q.tx * w * 0.2, q.y - q.ny * w * 0.4 - q.ty * w * 0.2);
      c.stroke();
    }
    // ---- claws: two pairs of legs that row through the air
    [0.18, 0.5].forEach((fr, li) => {
      const i = Math.round(fr * (N - 1));
      const q = pts[i];
      const w = width(i);
      const o = -up(q);
      const ph = D.t * 0.32 + li * 2.1;
      const sx = q.x + q.nx * o * w * 0.35;
      const sy = q.y + q.ny * o * w * 0.35;
      const ex = sx + q.nx * o * w * 0.95 - q.tx * w * (0.4 + 0.5 * Math.sin(ph));
      const ey = sy + q.ny * o * w * 0.95 - q.ty * w * (0.4 + 0.5 * Math.sin(ph));
      const px = ex + q.nx * o * w * 0.35 + q.tx * w * (0.6 + 0.4 * Math.sin(ph + 1));
      const py = ey + q.ny * o * w * 0.35 + q.ty * w * (0.6 + 0.4 * Math.sin(ph + 1));
      c.globalAlpha = fade * 0.85 * A;
      c.strokeStyle = col(base, 1);
      c.lineWidth = Math.max(1.2, w * 0.3);
      c.beginPath();
      c.moveTo(sx, sy);
      c.quadraticCurveTo(ex, ey, px, py);
      c.stroke();
      c.strokeStyle = col(hot, 1);
      c.lineWidth = Math.max(0.8, w * 0.1);
      for (let j = -1; j <= 1; j++) {
        const ca = Math.atan2(q.ty, q.tx) + j * 0.5 + o * 0.6;
        c.beginPath();
        c.moveTo(px, py);
        c.quadraticCurveTo(px + Math.cos(ca) * w * 0.3, py + Math.sin(ca) * w * 0.3, px + Math.cos(ca + o * 0.6) * w * 0.5, py + Math.sin(ca + o * 0.6) * w * 0.5);
        c.stroke();
      }
    });
    // ---- the tail ends in a flame
    {
      const q = pts[N - 1];
      const w = H * 0.5;
      for (let j = 0; j < 3; j++) {
        const L = H * (0.9 + 0.8 * fl(j * 3, j)) * (1 - j * 0.2);
        const sp = (j - 1) * 0.45;
        const ca = Math.atan2(-q.ty, -q.tx) + sp + Math.sin(D.t * 0.4 + j) * 0.2;
        c.globalAlpha = fade * 0.6 * A;
        c.fillStyle = col(j === 1 ? ramp[0] : ramp[1], 0.75);
        c.beginPath();
        c.moveTo(q.x + q.nx * w * 0.25, q.y + q.ny * w * 0.25);
        c.quadraticCurveTo(q.x + Math.cos(ca) * L * 0.5 + q.nx * w * 0.3, q.y + Math.sin(ca) * L * 0.5 + q.ny * w * 0.3, q.x + Math.cos(ca) * L, q.y + Math.sin(ca) * L);
        c.quadraticCurveTo(q.x + Math.cos(ca) * L * 0.5 - q.nx * w * 0.3, q.y + Math.sin(ca) * L * 0.5 - q.ny * w * 0.3, q.x - q.nx * w * 0.25, q.y - q.ny * w * 0.25);
        c.fill();
      }
      this.glow(base, q.x, q.y, H * 0.9, fade * 0.5, false);
    }
    // ---- the head
    const hd = pts[0];
    const ang = Math.atan2(hd.ty, hd.tx);
    const fy = Math.cos(ang) < 0 ? -1 : 1;
    const s = H * 1.6;
    // roars: one as it bursts out, one at the top of its flight; in between it snaps its jaws
    const roarAt = (t0, d) => (D.t > t0 && D.t < t0 + d ? Math.sin(((D.t - t0) / d) * Math.PI) : 0);
    const roar = Math.max(roarAt(0, 36), roarAt(grow - 18, 40));
    const snap = Math.pow(Math.max(0, Math.sin(D.t * 0.12)), 5);
    const ma = 0.08 + roar * 0.6 + snap * 0.4 * (1 - roar);
    const ca = Math.cos(ang);
    const sa = Math.sin(ang);
    const W = (lx, ly) => ({ x: hd.x + ca * lx - sa * ly * fy, y: hd.y + sa * lx + ca * ly * fy });
    const mouth = W(s * 0.75, s * 0.12);
    if (D.roared === 0 && D.t > grow - 12) {
      D.roared = 1;
      D.rings.push({ x: mouth.x, y: mouth.y, age: 0 }, { x: mouth.x, y: mouth.y, age: -8 });
    }
    // fire breath: sparks blown out of the open jaws
    if (ma > 0.35 && Math.floor(D.t) % 2 === 0) {
      const fx = mouth.x + hd.tx * s * 0.6;
      const fy2 = mouth.y + hd.ty * s * 0.6;
      this.spawn({ l: fx - 4, r: fx + s * 0.8 * (D.dir > 0 ? 1 : 0.2), t: fy2 + H * 0.4 }, H, false);
    }
    // burning eyes leave streaks behind the head
    const eye = W(s * 0.32, -s * 0.2);
    D.eh.push(eye);
    if (D.eh.length > 12) D.eh.shift();
    for (let j = 1; j < D.eh.length; j++) {
      const u = j / D.eh.length;
      c.globalAlpha = fade * u * 0.8 * A;
      c.strokeStyle = col(hot, 1);
      c.lineWidth = Math.max(0.6, s * 0.09 * u);
      c.beginPath();
      c.moveTo(D.eh[j - 1].x, D.eh[j - 1].y);
      c.lineTo(D.eh[j].x, D.eh[j].y);
      c.stroke();
    }
    c.save();
    c.translate(hd.x, hd.y);
    c.rotate(ang);
    c.scale(1, fy);
    c.globalAlpha = fade * (this.dark ? 0.8 : 0.5);
    c.drawImage(acGlowSprite(base, false), -s * 1.3, -s * 1.0, s * 2.8, s * 2.0);
    // mane: tongues of flame thrown back from the skull
    for (let j = 0; j < 7; j++) {
      const a0 = Math.PI * (0.62 + j * 0.11) + Math.sin(D.t * 0.5 + j * 1.3) * 0.12;
      const L = s * (0.75 + 0.7 * fl(j * 5, 1));
      const bx = -s * 0.25;
      const by = -s * 0.1;
      c.globalAlpha = fade * 0.55 * A;
      c.fillStyle = col(j % 2 ? ramp[1] : ramp[2], 0.8);
      c.beginPath();
      c.moveTo(bx + Math.cos(a0 - 0.5) * s * 0.25, by + Math.sin(a0 - 0.5) * s * 0.25);
      c.quadraticCurveTo(bx + Math.cos(a0 - 0.1) * L * 0.7, by + Math.sin(a0 - 0.1) * L * 0.7, bx + Math.cos(a0) * L, by + Math.sin(a0) * L);
      c.quadraticCurveTo(bx + Math.cos(a0 + 0.2) * L * 0.5, by + Math.sin(a0 + 0.2) * L * 0.5, bx + Math.cos(a0 + 0.5) * s * 0.25, by + Math.sin(a0 + 0.5) * s * 0.25);
      c.fill();
    }
    // horns: two long swept-back horns
    c.fillStyle = col(this.dark ? ramp[0] : base, 0.9);
    c.globalAlpha = fade * 0.9;
    [[-s * 0.15, -s * 0.36, -s * 1.45, -s * 0.85, -s * 0.75, -s * 0.42], [-s * 0.3, -s * 0.24, -s * 1.2, -s * 0.38, -s * 0.75, -s * 0.18]].forEach(([x1, y1, x2, y2, cx, cy]) => {
      c.beginPath();
      c.moveTo(x1 + s * 0.08, y1);
      c.quadraticCurveTo(cx, cy, x2, y2);
      c.quadraticCurveTo(cx, cy + s * 0.12, x1 - s * 0.08, y1 + s * 0.1);
      c.fill();
    });
    // the lower jaw swings open around its hinge
    c.save();
    c.translate(-s * 0.05, s * 0.07);
    c.rotate(ma);
    c.fillStyle = col(this.dark ? ramp[0] : base, 0.88);
    c.beginPath();
    c.moveTo(-s * 0.3, -s * 0.02);
    c.lineTo(s * 0.92, -s * 0.02);
    c.quadraticCurveTo(s * 0.9, s * 0.12, s * 0.7, s * 0.15);
    c.lineTo(s * 0.35, s * 0.2);
    c.lineTo(s * 0.28, s * 0.34);
    c.lineTo(s * 0.18, s * 0.21);
    c.quadraticCurveTo(-s * 0.15, s * 0.22, -s * 0.3, -s * 0.02);
    c.fill();
    c.fillStyle = col(hot, 1);
    for (let x = 0.22; x < 0.9; x += 0.16) {
      c.beginPath();
      c.moveTo(s * (x - 0.035), -s * 0.02);
      c.lineTo(s * x, -s * (0.02 + (x > 0.75 ? 0.15 : 0.09)));
      c.lineTo(s * (x + 0.035), -s * 0.02);
      c.fill();
    }
    c.restore();
    // fire in the throat, seen when the jaws are open
    c.globalAlpha = fade * Math.min(1, ma * 1.6) * A;
    c.drawImage(acGlowSprite(hot, true), s * 0.05, -s * 0.2 + ma * s * 0.2, s * 0.9, s * 0.55 + ma * s * 0.6);
    // upper head: long snout, an angry brow, the back of the skull
    c.globalAlpha = fade * 0.92;
    c.fillStyle = col(this.dark ? ramp[0] : base, 0.9);
    c.beginPath();
    c.moveTo(s * 1.05, -s * 0.02);
    c.quadraticCurveTo(s * 1.02, -s * 0.18, s * 0.82, -s * 0.2);
    c.lineTo(s * 0.62, -s * 0.2);
    c.lineTo(s * 0.5, -s * 0.28);
    c.lineTo(s * 0.18, -s * 0.46);
    c.quadraticCurveTo(-s * 0.15, -s * 0.5, -s * 0.42, -s * 0.3);
    c.quadraticCurveTo(-s * 0.56, -s * 0.05, -s * 0.36, s * 0.12);
    c.lineTo(-s * 0.05, s * 0.07);
    c.lineTo(s * 1.0, s * 0.05);
    c.closePath();
    c.fill();
    // upper fangs
    c.fillStyle = col(hot, 1);
    for (let x = 0.2; x < 0.95; x += 0.15) {
      c.beginPath();
      c.moveTo(s * (x - 0.035), s * 0.05);
      c.lineTo(s * x, s * (0.05 + (x > 0.8 ? 0.17 : 0.1)));
      c.lineTo(s * (x + 0.035), s * 0.05);
      c.fill();
    }
    // nostril and a brow ridge that slants down to the snout: the glare
    c.strokeStyle = col(hot, 1);
    c.lineWidth = Math.max(1.2, s * 0.06);
    c.globalAlpha = fade;
    c.beginPath();
    c.moveTo(s * 0.02, -s * 0.4);
    c.quadraticCurveTo(s * 0.3, -s * 0.36, s * 0.52, -s * 0.24);
    c.stroke();
    c.beginPath();
    c.arc(s * 0.9, -s * 0.12, Math.max(0.8, s * 0.03), 0, 6.283);
    c.stroke();
    // the eye: a narrow burning slit under the brow
    c.fillStyle = col(hot, 1);
    c.beginPath();
    c.moveTo(s * 0.14, -s * 0.22);
    c.quadraticCurveTo(s * 0.3, -s * 0.32, s * 0.48, -s * 0.22);
    c.quadraticCurveTo(s * 0.32, -s * 0.15, s * 0.14, -s * 0.22);
    c.fill();
    this.glow(hot, s * 0.32, -s * 0.22, s * 0.38, fade * (0.75 + 0.25 * Math.sin(D.t * 0.6)), true);
    c.restore();
    // whiskers: two long tendrils from the snout that trail back and lash
    c.lineWidth = Math.max(1, H * 0.07);
    for (const sd of [-1, 1]) {
      c.globalAlpha = fade * 0.85 * A;
      c.strokeStyle = col(base, 1);
      c.beginPath();
      for (let i = 0; i <= 26; i++) {
        const q = pts[Math.min(N - 1, i)];
        const off = H * (0.3 + i * 0.055) * sd + Math.sin(i * 0.55 - D.t * 0.45 + sd) * H * 0.35 * (i / 26);
        const lead = s * 0.9 * (1 - i / 26);
        const x = q.x + q.nx * off + hd.tx * lead;
        const y = q.y + q.ny * off + hd.ty * lead;
        if (i) c.lineTo(x, y);
        else c.moveTo(x, y);
      }
      c.stroke();
    }
    // it sheds its style's particles as it flies
    if (D.t < D.T * 0.88 && Math.floor(D.t) % 2 === 0) {
      const q = pts[Math.floor(Math.random() * N)];
      this.spawn({ l: q.x - 4, r: q.x + 4, t: q.y - H * 0.35 }, H, false);
    }
  }
  // the beam: soft light ahead of x (the place the next letters go), fine dust drifting in it, and for the
  // caret a lit bar. 5.49: no hard edge any more (a fast run used to look like a sliding rectangle): the light
  // is a round soft cloud that glides after the caret, and there are three looks to choose from:
  // "beam" (a soft cloud ahead), "halo" (a thick bright bar in a big glow, the cloud close to it), "candle"
  // (a warm flame of light around the caret only, nothing ahead)
  beam(x, y, h, e, S, base, add, k, lv, bar, glide) {
    const c = this.ctx;
    const look = this.lookFn ? this.lookFn() : "beam";
    let gx = x;
    if (glide) {
      const g = this.bglide || (this.bglide = { x, y });
      if (Math.abs(g.y - y) > h * 0.5 || Math.abs(g.x - x) > h * 6) g.x = x;
      g.y = y;
      g.x += (x - g.x) * Math.min(1, 0.22 * k);
      gx = Math.max(g.x, x - h * 0.8);
    }
    const dk = this.dark;
    c.globalCompositeOperation = add;
    let R = 0;
    let V = 0;
    let cx = x;
    if (look === "comet") {
      // a small bright head right at the caret and a short tail that streams along the line gap under the
      // fresh words (empty space, never over the letters). Its length follows the typing speed, not the
      // caret's screen path (with typing zoom the page moves, not the caret)
      const ty = y + h * 0.6;
      const x0 = x - 2 - h * (1.2 + 4.2 * e + lv * 0.6);
      const len = x - 2 - x0;
      if (len > 2) {
        const w = h * 0.11;
        const gr = c.createLinearGradient(x0, 0, x - 2, 0);
        const rc = "rgba(" + base.join(",") + ",";
        gr.addColorStop(0, rc + "0)");
        gr.addColorStop(1, rc + (dk ? 0.85 : 0.6) + ")");
        c.globalAlpha = e;
        c.fillStyle = gr;
        c.beginPath();
        c.moveTo(x0, ty);
        c.quadraticCurveTo(x0 + len * 0.6, ty - w * 0.5, x - 2, ty - w / 2);
        c.lineTo(x - 2, ty + w / 2);
        c.quadraticCurveTo(x0 + len * 0.6, ty + w * 0.5, x0, ty);
        c.fill();
      }
      c.globalAlpha = e * (dk ? 0.55 : 0.32);
      c.drawImage(acGlowSprite(base, false), x - h * 0.5, y - h * 0.9, h * 2.6, h * 1.8);
      c.globalAlpha = e * (dk ? 0.6 : 0.4);
      c.drawImage(acGlowSprite(base, true), x - h * 0.45, ty - h * 0.3, h * 0.9, h * 0.6);
    } else if (look === "neon") {
      // nothing ahead: the caret itself is a neon tube (drawn below with the bar), with a faint room glow
      c.globalAlpha = e * (dk ? 0.35 : 0.2);
      c.drawImage(acGlowSprite(base, false), x - h * 1.1, y - h * 1.1, h * 2.2, h * 2.2);
    } else if (look === "candle") {
      const fl = 0.93 + 0.05 * Math.sin(this.t * 0.21) + 0.03 * Math.sin(this.t * 0.53 + 1.3);
      c.globalAlpha = e * (dk ? 0.9 : 0.6);
      c.drawImage(acGlowSprite(base, false), x + h * 0.7 - h * 1.8 * fl, y - h * 1.9 * fl, h * 3.6 * fl, h * 3.8 * fl);
      c.globalAlpha = e * (dk ? 0.75 : 0.5);
      c.drawImage(acGlowSprite(dk ? S.d : base, true), x - h * 0.3, y - h * 0.85 * fl, h * 1.2, h * 1.6 * fl);
    } else {
      const halo = look === "halo";
      R = h * (halo ? 2.4 + 0.35 * e + lv * 0.2 : 2.6 + 0.8 * e + lv * 0.3);
      V = h * (halo ? 1.65 : 1.2);
      cx = gx + R * (halo ? 0.5 : 0.62);
      if (halo) {
        c.globalAlpha = Math.min(1, e * (dk ? 0.92 : 0.72) * (1 + lv * 0.1));
        c.drawImage(acGlowSprite(base, false), cx - R, y - V, R * 2, V * 2);
        c.globalAlpha = e * (dk ? 0.66 : 0.52);
        const cr = h * 0.9;
        c.drawImage(acGlowSprite(dk ? S.d : base, true), x - cr * 0.15, y - cr * 0.62, cr * 1.5, cr * 1.24);
      } else {
        // one cone of light: brightest at the caret, wider and fainter ahead, no edge and no gap anywhere
        const g = 1 + 0.25 * e + 0.1 * lv;
        const A = e * (dk ? 0.64 : 0.46) * (1 + lv * 0.1);
        [
          [0.3, 0.8, 0.62, 1],
          [1.0, 1.25, 0.82, 0.62],
          [1.9, 1.75, 0.98, 0.4],
          [3.0, 2.3, 1.1, 0.22],
        ].forEach(([o, rx, ry, m]) => {
          const ox = x + o * h * g;
          c.globalAlpha = A * m;
          c.drawImage(acGlowSprite(base, false), ox - rx * h * g, y - ry * h, rx * h * g * 2, ry * h * 2);
        });
        c.globalAlpha = e * (dk ? 0.56 : 0.38);
        c.drawImage(acGlowSprite(dk ? S.d : base, true), x - h * 0.2, y - h * 0.5, h * 1.1, h);
      }
      if (!this.bdust || this.bdust.length !== 22) this.bdust = Array.from({ length: 22 }, () => ({ x: Math.random(), y: Math.random() * 2 - 1, vx: 0.0006 + Math.random() * 0.0016, vy: (Math.random() - 0.5) * 0.004, s: 0.5 + Math.random() * 0.9, ph: Math.random() * 6.283 }));
      c.fillStyle = dk ? "rgb(255,255,255)" : "rgb(" + base.join(",") + ")";
      const ds = Math.max(1, h / 22);
      this.bdust.forEach((d) => {
        d.x += d.vx * k;
        d.y += (d.vy + Math.sin(this.t * 0.03 + d.ph) * 0.002) * k;
        if (d.x > 1 || Math.abs(d.y) > 1) {
          d.x = Math.random() * 0.15;
          d.y = Math.random() * 2 - 1;
        }
        // inside the round cloud only, thinning towards its rim
        const px = x + 3 + d.x * (cx + R * 0.85 - x);
        const py = y + d.y * V * 0.8 * Math.sqrt(Math.max(0, 1 - Math.pow((px - cx) / R, 2)));
        const fall = Math.pow(1 - d.x, 1.3) * (1 - Math.abs(d.y) * 0.6);
        c.globalAlpha = Math.min(1, e * fall * (dk ? 0.95 : 0.78) * (0.6 + 0.4 * Math.sin(this.t * 0.12 + d.ph)));
        c.beginPath();
        c.arc(px, py, d.s * ds, 0, 6.283);
        c.fill();
      });
    }
    const halo = look === "halo";
    c.globalAlpha = Math.min(1, e * (dk ? (halo ? 1 : 0.75) : halo ? 0.82 : 0.52));
    const hw = h * (halo ? 1.0 : 0.6);
    c.drawImage(acGlowSprite(base, true), x - hw / 2, y - h * (halo ? 0.95 : 0.75), hw, h * (halo ? 1.9 : 1.5));
    if (!bar) return;
    if (look === "neon") {
      // two coloured outlines around a white core, like a bent glass tube
      const nh = h * 1.12;
      const col = "rgb(" + base.join(",") + ")";
      c.save();
      c.shadowColor = col;
      c.shadowBlur = h * 0.55;
      c.strokeStyle = col;
      [[3, 1.6, 1], [6.5, 1.1, 0.5]].forEach(([o, lw, m]) => {
        c.globalAlpha = Math.min(1, 0.3 + e) * m;
        c.lineWidth = lw;
        c.beginPath();
        if (c.roundRect) c.roundRect(x - 1 - o, y - nh / 2 - o, 2 + o * 2, nh + o * 2, 1 + o);
        else c.rect(x - 1 - o, y - nh / 2 - o, 2 + o * 2, nh + o * 2);
        c.stroke();
      });
      c.restore();
      c.globalAlpha = Math.min(1, 0.45 + e);
      c.fillStyle = dk ? "rgb(255,255,255)" : col;
      c.beginPath();
      if (c.roundRect) c.roundRect(x - 1, y - nh / 2, 2, nh, 1);
      else c.rect(x - 1, y - nh / 2, 2, nh);
      c.fill();
      return;
    }
    const bw = halo ? Math.max(3, h * 0.12) + lv * 0.5 : 2 + lv * 0.5;
    c.globalAlpha = Math.min(1, 0.35 + e);
    c.fillStyle = dk || halo ? (dk ? "rgb(255,255,255)" : "rgb(" + base.map((v) => Math.round(v * 0.85)).join(",") + ")") : "rgb(" + base.join(",") + ")";
    c.beginPath();
    const bh = h * (halo ? 1.12 : 1.04);
    if (c.roundRect) c.roundRect(x - bw / 2, y - bh / 2, bw, bh, bw / 2);
    else c.rect(x - bw / 2, y - bh / 2, bw, bh);
    c.fill();
  }
  // 5.46: the note's name is written out with the light when the note opens: the letters appear one by
  // one behind a beam, glow in the style's colour and cool down, and the style's particles rise from them
  writeTitle(el) {
    if (!el || !el.isConnected || this.reduce.matches || document.activeElement === el) return false;
    const er = el.getBoundingClientRect();
    if (!er.width || !er.height || er.bottom < 0 || er.top > window.innerHeight) return false;
    const xs = [];
    try {
      const rg = document.createRange();
      const tw = document.createTreeWalker(el, NodeFilter.SHOW_TEXT);
      let n;
      while ((n = tw.nextNode()) && xs.length < 160) {
        for (let i = 0; i < n.length; i++) {
          rg.setStart(n, i);
          rg.setEnd(n, i + 1);
          const q = rg.getBoundingClientRect();
          if (q.height) xs.push({ l: q.left - er.left, r: q.right - er.left, t: q.top - er.top, h: q.height, sp: !/\S/.test(n.data[i]) });
        }
      }
    } catch (_) {
      return false;
    }
    if (!xs.length) return false;
    try {
      const m = getComputedStyle(el).color.match(/[\d.]+/g);
      this.inkDark = (0.2126 * m[0] + 0.7152 * m[1] + 0.0722 * m[2]) / 255 > 0.55;
    } catch (_) {}
    if (this.tw && this.tw.el !== el) this.endTitle();
    const dur = Math.max(650, Math.min(1800, xs.length * 46));
    // how to hide the letters not written yet: a title without its own background is clipped; a title that is
    // a card of its own (a theme gives it a background) keeps its card, and the canvas covers the letters with
    // the card's colour; anything else (a picture, a gradient, an inverted page) just gets the beam
    const cs = getComputedStyle(el);
    const bg = (cs.backgroundColor.match(/[\d.]+/g) || []).map(Number);
    const b = document.body.classList;
    const inv = acTzDarkOn && !b.contains("theme-dark");
    let mode = "none";
    if (cs.backgroundImage === "none" && bg.length === 4 && bg[3] === 0) mode = "clip";
    else if (cs.backgroundImage === "none" && bg.length === 3 && !inv) mode = "cover";
    this.tw = { el, xs, i: 0, t: -180, dur, W: er.width, mode, bg: "rgb(" + bg.slice(0, 3).join(",") + ")" };
    if (mode === "clip") el.style.clipPath = "inset(-40% 100% -40% -40%)";
    // if the window stops drawing (hidden, minimised), never leave the name hidden
    const T0 = this.tw;
    window.setTimeout(() => {
      if (this.tw === T0) this.endTitle();
      else if (T0.mode === "clip" && T0.el.style.clipPath) T0.el.style.clipPath = "";
    }, dur + 2500);
    el.style.setProperty("--ac-tw-dur", dur + 1700 + "ms");
    el.removeClass("ac-tw");
    void el.offsetWidth;
    el.addClass("ac-tw");
    window.clearTimeout(el._acTw);
    el._acTw = window.setTimeout(() => el.removeClass("ac-tw"), dur + 1900);
    this.wake();
    return true;
  }
  endTitle() {
    const T = this.tw;
    if (!T) return;
    T.el.style.clipPath = "";
    this.tw = null;
  }
  drawTitle(k, add, S, base) {
    const T = this.tw;
    const c0 = this.ctx;
    const el = T.el;
    if (!el.isConnected || document.activeElement === el || T.t > T.dur + 700) {
      if (document.activeElement === el) el.removeClass("ac-tw");
      return this.endTitle();
    }
    T.t += k * 16.667;
    if (T.t < 0) {
      if (T.mode === "cover") {
        const er0 = el.getBoundingClientRect();
        c0.globalCompositeOperation = "source-over";
        c0.globalAlpha = 1;
        c0.fillStyle = T.bg;
        T.xs.forEach((q) => c0.fillRect(er0.left + q.l, er0.top + q.t - 2, q.r - q.l + 1, q.h + 4));
      }
      return;
    }
    const n = T.xs.length;
    const p = Math.min(1, T.t / T.dur);
    // a writer's rhythm: quick runs and small stops, never perfectly even
    const f = Math.min(n, (p + 0.035 * Math.sin(p * 19)) * n);
    const i = Math.min(n - 1, Math.floor(f));
    const ch = T.xs[i];
    const er = el.getBoundingClientRect();
    const x = p >= 1 ? T.xs[n - 1].r : ch.l + (ch.r - ch.l) * Math.max(0, Math.min(1, f - i));
    // letters typed so far rise their particles, as when you type them
    while (T.i < Math.min(n, Math.ceil(f))) {
      const q = T.xs[T.i++];
      if (!q.sp && Math.random() < 0.75) this.spawn({ l: er.left + q.l, r: er.left + q.r, t: er.top + q.t + q.h * 0.3 }, Math.min(q.h * 0.62, 40), false);
    }
    // reveal: the lines above fully, the current line up to the beam
    if (T.mode === "cover") {
      if (p < 1) {
        c0.globalCompositeOperation = "source-over";
        c0.globalAlpha = 1;
        c0.fillStyle = T.bg;
        let top = -1;
        T.xs.forEach((q, j) => {
          if (j < i || (j === i && q.r <= x)) return;
          const l = j === i ? x : q.l;
          if (l < q.r) c0.fillRect(er.left + l, er.top + q.t - 2, q.r - l + 1, q.h + 4);
          top = q.t;
        });
        void top;
      }
    } else if (T.mode !== "clip") {
      // nothing to hide
    } else if (p >= 1) el.style.clipPath = "";
    else {
      const top = i && Math.abs(ch.t - T.xs[0].t) > ch.h * 0.5 ? ch.t + "px" : "-40%";
      const bot = ch.t + ch.h + "px";
      el.style.clipPath = "polygon(-40px -40%, " + (T.W + 40) + "px -40%, " + (T.W + 40) + "px " + top + ", " + x + "px " + top + ", " + x + "px " + bot + ", -40px " + bot + ")";
    }
    const e = p < 1 ? Math.min(1, T.t / 160) : Math.max(0, 1 - (T.t - T.dur) / 700);
    if (e > 0) this.beam(er.left + x, er.top + ch.t + ch.h * 0.5, ch.h * 0.78, e, S, base, add, k, 0, p < 1);
  }
  // where the caret is on screen, read from the editor that was typed in last
  caret() {
    const v = this.view;
    if (!v || !v.dom || !v.dom.isConnected || !v.hasFocus) return null;
    try {
      const c = v.coordsAtPos(v.state.selection.main.head);
      if (!c) return null;
      const b = v.contentDOM.getBoundingClientRect();
      return { x: c.left, y: (c.top + c.bottom) / 2, h: Math.max(10, c.bottom - c.top), ax: b.left, ay: b.top };
    } catch (_) {
      return null;
    }
  }
  shift(dx, dy) {
    this.parts.forEach((p) => {
      p.x += dx;
      p.y += dy;
      if (p.tx !== undefined) {
        p.tx += dx;
        p.ty += dy;
      }
    });
    this.rib.forEach((q) => {
      if (q) {
        q.x += dx;
        q.y += dy;
      }
    });
    if (this.head) {
      this.head.x += dx;
      this.head.y += dy;
    }
  }
  loop = (now) => {
    try {
      this.step(now);
    } catch (e) {
      console.error(e);
      this.parts = [];
      this.rib = [];
      this.fit();
    }
    const busy = this.energy > 0.012 || this.parts.length || this.rib.some((q) => q) || this.heat > 0 || this.dragon || this.tw || (this.fxBusy && this.fxBusy());
    this.raf = busy ? requestAnimationFrame(this.loop) : 0;
    if (!this.raf) {
      this.ctx.clearRect(0, 0, this.W, this.H);
      this.rib = [];
      this.head = null;
    }
  };
  col(st, u) {
    const s = AC_LIGHT[st] || AC_LIGHT.light;
    const ramp = this.dark ? s.rd : s.r;
    return ramp[Math.min(3, Math.max(0, Math.floor(u * 4)))];
  }
  glow(rgb, x, y, r, a, hard) {
    if (a <= 0.004 || r <= 0.2) return;
    const c = this.ctx;
    c.globalAlpha = Math.min(1, a);
    c.drawImage(acGlowSprite(rgb, hard), x - r, y - r, r * 2, r * 2);
  }
  // a four-point twinkle
  star(x, y, r, rot) {
    const c = this.ctx;
    c.save();
    c.translate(x, y);
    c.rotate(rot);
    c.beginPath();
    for (let j = 0; j < 4; j++) {
      const a = (j * Math.PI) / 2;
      c.lineTo(Math.cos(a) * r * 2, Math.sin(a) * r * 2);
      c.lineTo(Math.cos(a + Math.PI / 4) * r * 0.36, Math.sin(a + Math.PI / 4) * r * 0.36);
    }
    c.closePath();
    c.fill();
    c.restore();
  }
  step(now) {
    const k = Math.min(3, Math.max(0.25, (now - this.last) / 16.667));
    this.last = now;
    this.t += k;
    const c = this.ctx;
    c.clearRect(0, 0, this.W, this.H);
    // "lights off while typing" inverts a light page with a filter: the words are dark ink underneath, but the
    // screen is dark, and this canvas sits outside the filter, so it has to glow like on a dark page
    const b = document.body.classList;
    const inverted = acTzDarkOn && !b.contains("theme-dark");
    this.dark = (this.inkDark === undefined ? b.contains("theme-dark") : this.inkDark) !== inverted;
    const st = this.sty();
    const S = AC_LIGHT[st] || AC_LIGHT.light;
    const base = this.dark ? S.d : S.c;
    const R = Math.random;
    this.energy *= Math.pow(0.962, k);
    // the miracle ray waits with you: it keeps shining softly through a short pause, as if it lit the next word
    if (this.energy > 0.02 && now - this.lastKey < 2600 && this.lookFn && this.lookFn() === "ray") this.energy = Math.max(this.energy, 0.52 + 0.05 * Math.sin(this.t * 0.05));
    if (now - this.lastKey > 1400) this.heat = Math.max(0, this.heat - 0.0021 * k);
    const lv = this.heat < 0.3 ? 0 : this.heat < 0.6 ? 1 : this.heat < 0.9 ? 2 : 3;
    if (lv !== this.level) {
      this.level = lv;
      if (lv) document.body.dataset.acHeat = String(lv);
      else delete document.body.dataset.acHeat;
    }
    // ---- follow the caret; the page may have scrolled under the light
    const cur = this.caret();
    if (cur) {
      if (this.anchor && this.anchor.v === this.view) {
        const dx = cur.ax - this.anchor.x;
        const dy = cur.ay - this.anchor.y;
        if (Math.abs(dx) > 0.3 || Math.abs(dy) > 0.3) this.shift(dx, dy);
      }
      this.anchor = { v: this.view, x: cur.ax, y: cur.ay };
      const hd = this.head;
      if (!hd || Math.abs(cur.y - hd.y) > cur.h * 0.7 || Math.abs(cur.x - hd.x) > cur.h * 12) {
        this.head = { x: cur.x, y: cur.y, h: cur.h, vx: 0 };
        this.rib.push(null);
      } else {
        // a fast spring: the light slides after the caret instead of jumping letter by letter
        const f = 1 - Math.pow(1 - 0.38, k);
        const ox = hd.x;
        hd.x += (cur.x - hd.x) * f;
        hd.y += (cur.y - hd.y) * f;
        hd.h = cur.h;
        hd.vx = (hd.x - ox) / k;
        if (false) this.rib.push({ x: hd.x, y: hd.y + hd.h * 0.56, age: 0, e: Math.min(1, this.energy) });
      }
    } else this.energy *= Math.pow(0.85, k);
    const add = this.dark ? "lighter" : "source-over";
    // ---- the trace of light under the words
    this.rib.forEach((q) => q && (q.age += k));
    const RL = 42 + this.level * 16;
    while (this.rib.length && (!this.rib[0] || this.rib[0].age > RL)) this.rib.shift();
    if (this.rib.length > 1) {
      c.globalCompositeOperation = add;
      c.lineCap = "round";
      for (let i = 1; i < this.rib.length; i++) {
        const a = this.rib[i - 1];
        const b = this.rib[i];
        if (!a || !b) continue;
        const u = b.age / RL;
        const fade = Math.pow(1 - u, 1.6) * b.e;
        const rgb = st === "embers" ? this.col("embers", u) : base;
        const css = "rgb(" + rgb.join(",") + ")";
        c.strokeStyle = css;
        c.globalAlpha = fade * (this.dark ? 0.55 : 0.4);
        c.lineWidth = (st === "stars" || st === "snow" ? 0.9 : 1.4) * (1 - u * 0.6);
        c.beginPath();
        c.moveTo(a.x, a.y);
        c.lineTo(b.x, b.y);
        c.stroke();
      }
      // frost and gold catch the light along the thread
      if ((st === "stars" || st === "snow") && this.rib.length > 3) {
        const q = this.rib[this.rib.length - 1 - (Math.floor(this.t / 6) % Math.min(8, this.rib.length - 1))];
        if (q) {
          c.fillStyle = "rgb(" + base.join(",") + ")";
          c.globalAlpha = Math.pow(Math.max(0, 1 - q.age / RL), 2) * q.e * 0.8;
          this.star(q.x, q.y, 1.6, 0);
        }
      }
    }
    // ---- the bloom on the caret
    const hd = this.head;
    if (hd && this.energy > 0.02 && !(st === "ink" && !this.dark)) {
      let e = Math.min(1, this.energy);
      if (st === "embers") e *= 0.82 + 0.18 * Math.sin(this.t * 0.7) * Math.sin(this.t * 0.31);
      if (st === "fireflies") e *= 0.7 + 0.3 * Math.sin(this.t * 0.08);
      c.globalCompositeOperation = add;
      const h = hd.h;
      void e;
      void h;
    }
    // ---- the light in front of the caret: a soft beam lights the place where the next words will go,
    // and the caret itself is a lit bar (both stand exactly on the real caret, not on the spring)
    if (cur && this.energy > 0.02 && !(st === "ink" && !this.dark)) {
      let e = Math.min(1, this.energy);
      if (st === "embers") e *= 0.85 + 0.15 * Math.sin(this.t * 0.9) * Math.sin(this.t * 0.37);
      this.beam(cur.x, cur.y, cur.h, e, S, base, add, k, this.level, true, true);
    }
    // ---- the note's name being written out with the same light
    if (this.tw) this.drawTitle(k, add, S, base, st);
    // ---- the particles
    const born = [];
    let alive = 0;
    for (let i = 0; i < this.parts.length; i++) {
      const p = this.parts[i];
      p.age += k;
      const u = p.age / p.life;
      if (u >= 1 || !Number.isFinite(p.x) || !Number.isFinite(p.y)) {
        p.dead = true;
        continue;
      }
      this.parts[alive++] = p;
      const a = Math.min(1, p.age / 5) * (u < 0.4 ? 1 : Math.pow(1 - (u - 0.4) / 0.6, 1.4));
      const [fx, fy] = this.flow(p.x, p.y);
      const ps = p.st;
      c.globalCompositeOperation = (ps === "ink" || ps === "pen") && !this.dark ? "source-over" : add;
      if (p.kind === "pull") {
        // drawn back into the caret, accelerating, and gone as it arrives
        const e = u * u;
        const x = p.x + (p.tx - p.x) * e;
        const y = p.y + (p.ty - p.y) * e;
        const rgb = this.col(ps, 0.2);
        this.glow(rgb, x, y, p.s * 4, a * (this.dark ? 0.55 : 0.4), false);
        c.fillStyle = "rgb(" + rgb.join(",") + ")";
        c.globalAlpha = a * 0.9;
        c.beginPath();
        c.arc(x, y, p.s * 0.8 * (1 - e * 0.6), 0, 6.283);
        c.fill();
        continue;
      }
      if (p.kind === "streak") {
        p.x += p.vx * k;
        p.vx *= Math.pow(0.95, k);
        const g = c.createLinearGradient(p.x, 0, p.x + p.len, 0);
        const rgb = this.col(ps, 0.1);
        g.addColorStop(0, "rgba(" + rgb.join(",") + "," + a * (this.dark ? 0.7 : 0.5) + ")");
        g.addColorStop(1, "rgba(" + rgb.join(",") + ",0)");
        c.globalAlpha = 1;
        c.strokeStyle = g;
        c.lineWidth = 1.2;
        c.lineCap = "round";
        c.beginPath();
        c.moveTo(p.x, p.y);
        c.lineTo(p.x + p.len, p.y);
        c.stroke();
        continue;
      }
      if (p.kind === "haze") {
        p.y += p.vy * k;
        const rgb = this.col(ps, 0.3);
        c.globalAlpha = a * (this.dark ? 0.3 : 0.2) * Math.sin(Math.min(1, u) * Math.PI);
        c.strokeStyle = "rgb(" + rgb.join(",") + ")";
        c.lineWidth = 1;
        c.beginPath();
        for (let j = 0; j <= 8; j++) {
          const yy = p.y - j * 1.6;
          const xx = p.x + Math.sin(j * 0.9 + p.age * 0.25 + p.ph) * p.w * 0.12 + (j - 4) * 0.2;
          if (j) c.lineTo(xx, yy);
          else c.moveTo(xx, yy);
        }
        c.stroke();
        continue;
      }
      if (p.kind === "glint") {
        // a letter catches the light for a blink
        const g = Math.sin(Math.min(1, u) * Math.PI);
        const rgb = this.dark ? [255, 255, 255] : base;
        this.glow(base, p.x, p.y, p.s * 6 * g, g * (this.dark ? 0.6 : 0.35), false);
        c.fillStyle = "rgb(" + rgb.join(",") + ")";
        c.globalAlpha = g;
        this.star(p.x, p.y, p.s * 1.2 * g, 0.4);
        continue;
      }
      if (AC_ROYAL[ps]) {
        this.drawRoyal(p, u, a, k, fx, fy, add);
        continue;
      }
      if (ps === "sakura") {
        p.flip += p.vf * k;
        p.vy = Math.min(p.vy + 0.02 * k, 0.55);
        // a petal glides sideways as it turns, and the current carries it
        p.vx = p.vx * Math.pow(0.975, k) + (Math.sin(p.flip) * 0.045 + fx * 0.008) * k;
        p.x += p.vx * k;
        p.y += p.vy * k;
        p.rot += p.vr * k + p.vx * 0.004;
        const s = p.s;
        if (this.dark) this.glow(base, p.x, p.y, s * 3.2, a * 0.22, false);
        // a petal is a thing, not a light: it is painted, never added
        c.globalCompositeOperation = "source-over";
        c.save();
        c.translate(p.x, p.y);
        c.rotate(p.rot);
        c.scale(0.25 + 0.75 * Math.abs(Math.cos(p.flip)), 1);
        const rgb = this.col("sakura", u * 0.6);
        c.globalAlpha = a * 0.9;
        c.fillStyle = "rgb(" + rgb.join(",") + ")";
        c.beginPath();
        c.moveTo(0, s);
        c.bezierCurveTo(s * 0.95, s * 0.45, s * 0.8, -s * 0.6, s * 0.24, -s);
        c.lineTo(0, -s * 0.7);
        c.lineTo(-s * 0.24, -s);
        c.bezierCurveTo(-s * 0.8, -s * 0.6, -s * 0.95, s * 0.45, 0, s);
        c.fill();
        c.globalAlpha = a * 0.45;
        c.fillStyle = this.dark ? "#FFE4EE" : "#FFE1EC";
        c.beginPath();
        c.ellipse(-s * 0.18, -s * 0.15, s * 0.22, s * 0.48, 0.2, 0, 6.283);
        c.fill();
        c.restore();
      } else if (ps === "stars") {
        p.vx = p.vx * Math.pow(0.984, k) + fx * 0.008 * k;
        p.vy = p.vy * Math.pow(0.984, k) + (fy * 0.006 - 0.003) * k;
        p.x += p.vx * k;
        p.y += p.vy * k;
        const tw = 0.5 + 0.5 * Math.sin(p.age * 0.3 + p.ph);
        const rgb = this.col("stars", u);
        if (p.link && !p.link.dead) {
          // a thin constellation line to the star before it
          const la = Math.min(a, 1 - p.link.age / p.link.life) * (this.dark ? 0.4 : 0.3);
          c.strokeStyle = "rgb(" + rgb.join(",") + ")";
          c.lineWidth = 0.6;
          c.globalAlpha = la;
          c.beginPath();
          c.moveTo(p.link.x, p.link.y);
          c.lineTo(p.x, p.y);
          c.stroke();
        }
        this.glow(rgb, p.x, p.y, p.s * (p.big ? 6 : 4.5), a * (0.25 + 0.25 * tw) * (this.dark ? 1.4 : 1), false);
        c.fillStyle = this.dark ? "rgb(255,250,226)" : "rgb(" + rgb.join(",") + ")";
        c.globalAlpha = a * (0.55 + 0.45 * tw);
        if (p.big) this.star(p.x, p.y, p.s * (0.75 + 0.35 * tw), p.ph + p.age * 0.006);
        else {
          c.beginPath();
          c.arc(p.x, p.y, p.s * (0.7 + 0.3 * tw), 0, 6.283);
          c.fill();
        }
      } else if (ps === "fireflies") {
        p.dir += (R() - 0.5) * 0.16 * k + fx * 0.01 * k;
        p.vx += (Math.cos(p.dir) * p.sp - p.vx) * 0.05 * k;
        p.vy += (Math.sin(p.dir) * p.sp * 0.7 - 0.05 - p.vy) * 0.05 * k;
        p.x += p.vx * k;
        p.y += p.vy * k;
        // they blink: a slow breath of light with a dark pause
        const b = Math.max(0, Math.sin(p.age * 0.075 + p.ph));
        const pulse = 0.12 + 0.88 * b * b;
        this.glow(base, p.x, p.y, p.s * 9, a * pulse * (this.dark ? 0.55 : 0.4), false);
        this.glow(this.dark ? [246, 255, 210] : base, p.x, p.y, p.s * 2.4, a * (0.35 + 0.65 * pulse), true);
      } else if (ps === "embers") {
        const ox = p.x;
        const oy = p.y;
        // hot air: they rise while hot, swirl with the current, and slow as they cool
        p.vy += -0.016 * (1 - u) * k + fy * 0.012 * k;
        p.vx += fx * 0.03 * k + (R() - 0.5) * 0.09 * k;
        p.vx *= Math.pow(0.975, k);
        p.vy *= Math.pow(0.975, k);
        p.x += p.vx * k;
        p.y += p.vy * k;
        const rgb = this.col("embers", u);
        const fl = 0.75 + 0.25 * Math.sin(p.age * 1.3 + p.ph);
        this.glow(rgb, p.x, p.y, p.s * 7, a * fl * (this.dark ? 0.75 : 0.5) * (1 - u * 0.5), false);
        c.strokeStyle = "rgb(" + rgb.join(",") + ")";
        c.globalAlpha = a * fl;
        c.lineWidth = p.s * (1 - u * 0.4);
        c.lineCap = "round";
        c.beginPath();
        c.moveTo(ox - p.vx * 2.2, oy - p.vy * 2.2);
        c.lineTo(p.x, p.y);
        c.stroke();
        if (u < 0.45) {
          // the white-hot core of a fresh spark
          c.fillStyle = this.dark ? "rgb(255,250,228)" : "rgb(255,214,140)";
          c.globalAlpha = a * fl * (1 - u / 0.45);
          c.beginPath();
          c.arc(p.x, p.y, p.s * 0.45, 0, 6.283);
          c.fill();
        }
        if (!p.kid && u < 0.5 && R() < 0.007 * k) born.push({ st: "embers", kid: true, x: p.x, y: p.y, vx: p.vx + (R() - 0.5) * 1.2, vy: p.vy - R() * 0.4, s: p.s * 0.55, life: 22 + R() * 14, age: 0, ph: R() * 6.283 });
      } else if (ps === "snow") {
        p.vy += (0.28 + p.s * 0.03 - p.vy) * 0.02 * k;
        p.x += (p.vx + Math.sin(p.age * 0.045 + p.ph) * 0.22 + fx * 0.06) * k;
        p.y += p.vy * k;
        p.rot += p.vr * k;
        const rgb = this.col("snow", u * 0.5);
        const css = "rgb(" + rgb.join(",") + ")";
        if (this.dark) this.glow(rgb, p.x, p.y, p.s * 4, a * 0.3, false);
        c.globalAlpha = a * 0.95;
        if (p.cr) {
          // a six-armed crystal with small branches
          c.save();
          c.translate(p.x, p.y);
          c.rotate(p.rot);
          c.strokeStyle = css;
          c.lineWidth = 0.8;
          c.lineCap = "round";
          c.beginPath();
          const L = p.s * 1.7;
          for (let j = 0; j < 6; j++) {
            const ang = (j * Math.PI) / 3;
            const cx = Math.cos(ang);
            const cy = Math.sin(ang);
            c.moveTo(0, 0);
            c.lineTo(cx * L, cy * L);
            const bx = cx * L * 0.55;
            const by = cy * L * 0.55;
            const b = L * 0.32;
            c.moveTo(bx, by);
            c.lineTo(bx + Math.cos(ang + 0.7) * b, by + Math.sin(ang + 0.7) * b);
            c.moveTo(bx, by);
            c.lineTo(bx + Math.cos(ang - 0.7) * b, by + Math.sin(ang - 0.7) * b);
          }
          c.stroke();
          c.restore();
        } else {
          c.fillStyle = css;
          c.beginPath();
          c.arc(p.x, p.y, p.s * 0.75, 0, 6.283);
          c.fill();
        }
      } else if (ps === "pen") {
        // a wet shine on the fresh stroke, drying away: white on a light page, a soft blue gleam on a dark one
        const e = Math.sin(Math.min(1, u * 1.3) * 3.1416);
        if (this.dark) this.glow(this.col("pen", u), p.x, p.y, p.s * 2.4, a * 0.32 * e, false);
        else {
          c.fillStyle = "#ffffff";
          c.globalAlpha = a * 0.75 * e;
          c.beginPath();
          c.ellipse(p.x, p.y, p.s * 0.55, p.s * 0.22, p.rot - 0.6, 0, 6.283);
          c.fill();
        }
      } else if (ps === "ink") {
        const rgb = this.col("ink", 0);
        const css = "rgb(" + rgb.join(",") + ")";
        if (p.kind === "wash") {
          // the paper soaks up a little ink around the fresh letters
          const e = 1 - Math.pow(1 - Math.min(1, u * 1.6), 3);
          if (this.dark) this.glow(rgb, p.x, p.y, p.R * (0.6 + e * 0.8), a * 0.24, false);
          else {
            c.globalAlpha = a * 0.028 * (1 - u);
            c.fillStyle = css;
            c.beginPath();
            c.ellipse(p.x, p.y, p.R * (0.5 + e * 0.6), p.R * (0.3 + e * 0.3), 0, 0, 6.283);
            c.fill();
          }
        } else if (!p.splat) {
          p.vy += 0.14 * k;
          p.x += p.vx * k;
          p.y += p.vy * k;
          c.fillStyle = css;
          c.globalAlpha = a * 0.85;
          c.beginPath();
          // a falling drop stretches along its path
          const sp = Math.hypot(p.vx, p.vy);
          c.ellipse(p.x, p.y, p.s * (1 + sp * 0.12), p.s * 0.85, Math.atan2(p.vy, p.vx), 0, 6.283);
          c.fill();
          if (p.age >= p.land) {
            p.splat = p.age;
            p.blob = Array.from({ length: 7 }, () => 0.78 + R() * 0.4);
            const m = p.kid ? 0 : R() < 0.5 ? 1 : 2;
            for (let j = 0; j < m; j++) born.push({ kid: true, st: "ink", kind: "drop", x: p.x, y: p.y, vx: (R() - 0.2) * 1.2, vy: -0.45 - R() * 0.5, s: p.s * 0.45, land: 5 + R() * 4, splat: 0, R: p.s * 0.9, life: 45 + R() * 20, age: 0, ph: R() * 6.283 });
          }
        } else {
          const e = 1 - Math.pow(1 - Math.min(1, (p.age - p.splat) / 14), 3);
          const r = p.R * e;
          c.fillStyle = css;
          c.globalAlpha = a * 0.7;
          c.beginPath();
          const n = p.blob.length;
          for (let j = 0; j <= n; j++) {
            const ang = (j / n) * 6.283 + p.ph;
            const rr = r * p.blob[j % n];
            const px = p.x + Math.cos(ang) * rr;
            const py = p.y + Math.sin(ang) * rr * 0.72;
            if (j === 0) c.moveTo(px, py);
            else c.lineTo(px, py);
          }
          c.closePath();
          c.fill();
        }
      } else {
        // light: motes leave the letters, lean back against the writing and rise on the current
        p.vx = p.vx * Math.pow(0.984, k) + fx * 0.01 * k;
        p.vy = p.vy * Math.pow(0.986, k) + (fy * 0.008 - 0.002) * k;
        p.x += p.vx * k;
        p.y += p.vy * k;
        const rgb = this.col("light", u);
        if (p.kind === "orb") this.glow(rgb, p.x, p.y, p.s * 1.6, a * (this.dark ? 0.2 : 0.14), false);
        else if (p.kind === "glint") {
          this.glow(rgb, p.x, p.y, p.s * 5, a * 0.35, false);
          c.fillStyle = this.dark ? "rgb(250,248,255)" : "rgb(" + rgb.join(",") + ")";
          c.globalAlpha = a;
          this.star(p.x, p.y, p.s * (0.8 + 0.4 * Math.sin(p.age * 0.3 + p.ph)), p.ph);
        } else {
          this.glow(rgb, p.x, p.y, p.s * 4.2, a * (this.dark ? 0.5 : 0.42), false);
          c.fillStyle = this.dark ? "rgb(248,246,255)" : "rgb(" + rgb.join(",") + ")";
          c.globalAlpha = a * (this.dark ? 0.95 : 0.95);
          c.beginPath();
          c.arc(p.x, p.y, p.s * 0.62, 0, 6.283);
          c.fill();
        }
      }
    }
    this.parts.length = alive;
    born.forEach((b) => this.parts.push(b));
    if (this.dragon) this.drawDragon(k, add);
    if (this.parts.length > 260) this.parts.splice(0, this.parts.length - 260);
    c.globalAlpha = 1;
    c.globalCompositeOperation = "source-over";
  }
}

const AC_TEMPER = [
  [236, 200, 110],
  [214, 150, 70],
  [176, 96, 150],
  [96, 140, 230],
];
{
  const L5 = AcLight.prototype;
  const tColor = (u) => {
    const x = Math.max(0, Math.min(0.999, u)) * (AC_TEMPER.length - 1);
    const i = Math.floor(x);
    const f = x - i;
    const a = AC_TEMPER[i];
    const b = AC_TEMPER[i + 1];
    return [0, 1, 2].map((j) => Math.round(a[j] + (b[j] - a[j]) * f));
  };
  // everything this module draws keeps the loop alive while it plays
  L5.fxBusy = function () {
    const p = this.pen;
    return !!((p && (p.vis > 0.01 || p.burn)) || (this.embers && this.embers.length) || (this.sweeps && this.sweeps.length) || (this.aura && this.aura.lv > 0.01));
  };
  L5.fxType = function (view, r, h) {
    const now = performance.now();
    const on = this.fxOn || (() => false);
    // the quill
    if (on("writingPen")) {
      const p = this.pen || (this.pen = { x: r.r, y: r.t + h * 0.85, vis: 0, wig: 0, burn: null, last: 0 });
      if (p.burn) {
        p.burn = null;
        p.vis = 0;
      }
      p.last = now;
      p.h = h;
      p.wig = Math.min(1.4, p.wig + 0.55);
    } else this.pen = null;
    // the rhythm: steady intervals light the aura, a stumble or a long pause lets it fade
    if (on("writingAura")) {
      const a = this.aura || (this.aura = { iv: [], lv: 0, last: 0, rect: null, rectAt: 0 });
      const dt = now - a.last;
      a.last = now;
      if (dt < 1200) {
        a.iv.push(dt);
        if (a.iv.length > 24) a.iv.shift();
      }
      if (a.iv.length >= 10) {
        const m = a.iv.reduce((x, y) => x + y, 0) / a.iv.length;
        const sd = Math.sqrt(a.iv.reduce((x, y) => x + (y - m) * (y - m), 0) / a.iv.length);
        const steady = sd / m < 0.42 && m < 420;
        a.lv = Math.max(0, Math.min(1, a.lv + (steady ? 0.025 : -0.08)));
      }
      if (view && now - a.rectAt > 600) {
        a.rectAt = now;
        const sd = view.scrollDOM || view.dom;
        a.rect = sd.getBoundingClientRect();
      }
    } else this.aura = null;
  };
  // a sentence was finished: x0..x1 on the line at y
  L5.sheen = function (x0, x1, y, h) {
    if (x1 - x0 < 6) return;
    (this.sweeps = this.sweeps || []).push({ k: "s", x0, x1, y, h, t0: performance.now(), dur: Math.min(900, 320 + (x1 - x0) * 0.9) });
    this.wake();
  };
  // a long paragraph was finished: the box it fills
  L5.wave = function (l, t, r, b) {
    if (b - t < 10) return;
    (this.sweeps = this.sweeps || []).push({ k: "p", l, t, r, b, t0: performance.now(), dur: 750 });
    this.wake();
  };
  const _step = L5.step;
  L5.step = function (now) {
    _step.apply(this, arguments);
    try {
      this.fxStep(now);
    } catch (e) {
      console.error(e);
      this.pen = null;
      this.embers = [];
      this.sweeps = [];
    }
  };
  L5.fxStep = function (now) {
    const c = this.ctx;
    const k = Math.min(3, Math.max(0.25, (now - (this._fxT || now)) / 16.667)) || 1;
    this._fxT = now;
    const dk = this.dark;
    const add = dk ? "lighter" : "source-over";
    const st = this.sty();
    const S = AC_LIGHT[st] || AC_LIGHT.light;
    const base = dk ? S.d : S.c;
    // ---- the aura of a steady rhythm, just outside the page
    const a = this.aura;
    if (a && a.rect && a.lv > 0.01) {
      if (now - a.last > 1600) a.lv = Math.max(0, a.lv - 0.012 * k);
      const R = a.rect;
      const w = 70;
      const al = a.lv * (dk ? 0.3 : 0.2);
      c.globalCompositeOperation = add;
      const col = (o) => "rgba(" + base.join(",") + "," + o + ")";
      const edge = (x0, y0, x1, y1, rx, ry, rw, rh) => {
        const g = c.createLinearGradient(x0, y0, x1, y1);
        g.addColorStop(0, col(al));
        g.addColorStop(1, col(0));
        c.globalAlpha = 1;
        c.fillStyle = g;
        c.fillRect(rx, ry, rw, rh);
      };
      edge(R.left, 0, R.left - w, 0, R.left - w, R.top, w, R.height);
      edge(R.right, 0, R.right + w, 0, R.right, R.top, w, R.height);
      edge(0, R.top, 0, R.top - w * 0.6, R.left, R.top - w * 0.6, R.width, w * 0.6);
    }
    // ---- sweeps: tempered sentences and paragraph waves
    if (this.sweeps && this.sweeps.length) {
      c.globalCompositeOperation = add;
      this.sweeps = this.sweeps.filter((s) => {
        const u = (now - s.t0) / s.dur;
        if (u >= 1) return false;
        const e = Math.sin(Math.PI * Math.min(1, u * 1.1));
        if (s.k === "s") {
          const x = s.x0 + (s.x1 - s.x0) * Math.min(1, u * 1.15);
          const rgb = tColor(u);
          c.globalAlpha = e * (dk ? 0.75 : 0.45);
          c.drawImage(acGlowSprite(rgb, false), x - s.h * 1.6, s.y - s.h * 0.8, s.h * 3.2, s.h * 1.6);
          c.globalAlpha = e * (dk ? 0.5 : 0.32);
          c.fillStyle = "rgb(" + rgb.join(",") + ")";
          c.fillRect(s.x0, s.y + s.h * 0.56, Math.max(0, x - s.x0), 1.5);
        } else {
          const y = s.t + (s.b - s.t + 40) * u - 20;
          const g = c.createLinearGradient(0, y - 34, 0, y + 34);
          const rc = "rgba(" + base.join(",") + ",";
          g.addColorStop(0, rc + "0)");
          g.addColorStop(0.5, rc + (dk ? 0.22 : 0.14) * e + ")");
          g.addColorStop(1, rc + "0)");
          c.globalAlpha = 1;
          c.fillStyle = g;
          c.fillRect(s.l, Math.max(s.t, y - 34), s.r - s.l, Math.min(s.b, y + 34) - Math.max(s.t, y - 34));
        }
        return true;
      });
    }
    // ---- the quill
    const p = this.pen;
    const cur = this.caret();
    if (p) {
      const idle = now - p.last;
      if (cur && !p.burn) {
        const tx = cur.x + 1;
        const ty = cur.y + cur.h * 0.42;
        if (p.vis < 0.05) {
          p.x = tx;
          p.y = ty;
        }
        const f = 1 - Math.pow(1 - 0.35, k);
        p.x += (tx - p.x) * f;
        p.y += (ty - p.y) * f;
        p.h = cur.h;
      }
      if (!p.burn) {
        p.vis = Math.min(1, p.vis + 0.12 * k);
        if (idle > 750 && p.vis > 0.5) p.burn = { t0: now };
        if (!cur && idle > 300) p.vis = Math.max(0, p.vis - 0.1 * k);
      }
      p.wig *= Math.pow(0.86, k);
      const b = p.burn ? Math.min(1, (now - p.burn.t0) / 1400) : 0;
      if (p.burn && b >= 1) {
        this.pen = null;
      } else if (p.vis > 0.01) this.drawPen(p, b, k, base, dk);
    }
    // ---- embers from the burning quill
    if (this.embers && this.embers.length) {
      c.globalCompositeOperation = add;
      this.embers = this.embers.filter((m) => {
        m.age += k;
        if (m.age > m.life) return false;
        m.vx += (Math.sin(m.age * 0.09 + m.ph) * 0.03 - m.vx * 0.02) * k;
        m.vy -= 0.012 * k;
        m.x += m.vx * k;
        m.y += m.vy * k;
        const u = m.age / m.life;
        const rgb = m.gold ? (u < 0.5 ? [255, 244, 200] : [236, 190, 90]) : u < 0.3 ? [255, 236, 170] : u < 0.6 ? [255, 170, 70] : [210, 80, 40];
        this.glow(rgb, m.x, m.y, m.s * 3.4, (1 - u) * (dk ? 0.7 : 0.55), false);
        c.globalAlpha = 1 - u;
        c.fillStyle = "rgb(" + rgb.join(",") + ")";
        c.fillRect(m.x - m.s * 0.4, m.y - m.s * 0.4, m.s * 0.8, m.s * 0.8);
        return true;
      });
    }
    c.globalAlpha = 1;
    c.globalCompositeOperation = "source-over";
  };
  // the quill in its own frame: nib at 0,0, the feather up and to the right; b = how far it has burned (0..1)
  L5.drawPen = function (p, b, k, base, dk) {
    const c = this.ctx;
    const h = p.h || 18;
    const Lq = h * 3.6;
    const W = h * 0.62;
    const ang = -1.0 + Math.sin(this.t * 0.5) * 0.03 * p.wig - p.wig * 0.05;
    const bob = Math.sin(this.t * 0.9) * p.wig * 1.2;
    const front = b > 0 ? 0.04 * Lq + b * Lq * 1.02 : -1;
    c.save();
    c.translate(p.x, p.y + bob);
    c.rotate(ang);
    c.globalCompositeOperation = "source-over";
    c.globalAlpha = p.vis;
    // what the flame has not reached yet
    if (front > 0) {
      c.beginPath();
      // a ragged burning edge
      c.moveTo(front + 2, -W * 1.4);
      for (let i = 0; i <= 8; i++) c.lineTo(front + Math.sin(i * 1.7 + this.t * 0.4) * 3, -W * 1.4 + (i / 8) * W * 2.6);
      c.lineTo(Lq * 1.3, W * 1.2);
      c.lineTo(Lq * 1.3, -W * 1.4);
      c.closePath();
      c.clip();
    }
    // the vane
    const g = c.createLinearGradient(Lq * 0.2, 0, Lq, 0);
    const tint = "rgba(" + base.join(",") + ",";
    if (dk) {
      g.addColorStop(0, "rgba(255,255,255,0.95)");
      g.addColorStop(0.6, "rgba(245,242,255,0.9)");
      g.addColorStop(1, tint + "0.85)");
    } else {
      g.addColorStop(0, "rgba(252,249,240,0.98)");
      g.addColorStop(0.6, "rgba(246,240,226,0.96)");
      g.addColorStop(1, tint + "0.75)");
    }
    c.beginPath();
    c.moveTo(Lq * 0.22, 0);
    c.bezierCurveTo(Lq * 0.36, -W * 1.05, Lq * 0.82, -W * 0.95, Lq, -W * 0.08);
    c.lineTo(Lq * 0.99, 0.5);
    c.bezierCurveTo(Lq * 0.86, W * 0.5, Lq * 0.46, W * 0.58, Lq * 0.22, 0);
    c.closePath();
    c.fillStyle = g;
    c.fill();
    c.lineWidth = 0.8;
    c.strokeStyle = dk ? "rgba(255,255,255,0.35)" : "rgba(90,70,45,0.35)";
    c.stroke();
    // barbs
    c.strokeStyle = dk ? "rgba(255,255,255,0.22)" : "rgba(110,85,55,0.22)";
    c.lineWidth = 0.6;
    for (let i = 1; i < 9; i++) {
      const x = Lq * (0.28 + i * 0.075);
      c.beginPath();
      c.moveTo(x, 0);
      c.lineTo(x + Lq * 0.06, -W * 0.8 * Math.sin((i / 9) * Math.PI) - 1);
      c.moveTo(x, 0);
      c.lineTo(x + Lq * 0.05, W * 0.42 * Math.sin((i / 9) * Math.PI) + 1);
      c.stroke();
    }
    // the shaft and the nib
    c.strokeStyle = dk ? "rgba(255,255,255,0.8)" : "rgba(95,75,50,0.75)";
    c.lineWidth = 1.2;
    c.beginPath();
    c.moveTo(Lq * 0.1, 0);
    c.lineTo(Lq * 1.02, -0.5);
    c.stroke();
    c.fillStyle = dk ? "rgb(220,215,235)" : "rgb(60,52,44)";
    c.beginPath();
    c.moveTo(0, 0);
    c.lineTo(Lq * 0.13, -h * 0.09);
    c.lineTo(Lq * 0.13, h * 0.09);
    c.closePath();
    c.fill();
    // a scorched band right behind the flame
    if (front > 0) {
      const sg = c.createLinearGradient(front, 0, front + h * 0.9, 0);
      sg.addColorStop(0, "rgba(40,20,8,0.85)");
      sg.addColorStop(0.4, "rgba(120,60,20,0.45)");
      sg.addColorStop(1, "rgba(120,60,20,0)");
      c.globalCompositeOperation = "source-atop";
      c.fillStyle = sg;
      c.fillRect(front - 2, -W * 1.4, h * 0.9 + 2, W * 2.6);
    }
    c.restore();
    // the flame at the front, in screen space, and the embers it throws
    if (front > 0 && front < Lq * 1.02) {
      const cx = p.x + Math.cos(ang) * front;
      const cy = p.y + bob + Math.sin(ang) * front;
      const fl = 0.85 + 0.15 * Math.sin(this.t * 0.6) * Math.sin(this.t * 0.23);
      c.save();
      c.globalCompositeOperation = dk ? "lighter" : "source-over";
      c.globalAlpha = 0.85 * fl;
      c.drawImage(acGlowSprite([255, 140, 40], false), cx - h * 1.2, cy - h * 1.7, h * 2.4, h * 2.4);
      c.globalAlpha = 0.9 * fl;
      c.drawImage(acGlowSprite([255, 225, 140], true), cx - h * 0.45, cy - h * 0.9, h * 0.9, h * 1.2);
      c.restore();
      const E = (this.embers = this.embers || []);
      for (let i = 0; i < 2; i++)
        if (E.length < 120 && Math.random() < 0.7 * k)
          E.push({ x: cx + (Math.random() - 0.5) * h * 0.6, y: cy + (Math.random() - 0.5) * h * 0.5, vx: (Math.random() - 0.5) * 0.6, vy: -0.4 - Math.random() * 0.8, s: 1.2 + Math.random() * 1.8, age: 0, life: 40 + Math.random() * 50, ph: Math.random() * 6 });
    }
  };
  // the light's own type() also feeds the new effects
  const _type = L5.type;
  L5.type = function (view, r, h, nl) {
    _type.apply(this, arguments);
    try {
      this.fxType(view, r, h, nl);
    } catch (e) {}
  };
}

const AC_PENS = [
  { id: "royal", ru: "Царское перо", en: "Royal quill" },
  { id: "peacock", ru: "Павлинье", en: "Peacock" },
  { id: "raven", ru: "Ворон", en: "Raven" },
  { id: "antique", ru: "Старинная ручка", en: "Antique pen" },
];
{
  const L6 = AcLight.prototype;
  const rgba = (c, a) => "rgba(" + c.join(",") + "," + a + ")";
  // the vane of a feather, nib at 0,0 and the tip at Lq on the x axis; notches make it look real
  const vanePath = (c, Lq, W, x0) => {
    c.beginPath();
    c.moveTo(x0, 0);
    c.bezierCurveTo(Lq * 0.36, -W * 1.0, Lq * 0.6, -W * 1.08, Lq * 0.72, -W * 0.86);
    c.lineTo(Lq * 0.7, -W * 0.7);
    c.lineTo(Lq * 0.76, -W * 0.8);
    c.bezierCurveTo(Lq * 0.88, -W * 0.62, Lq * 0.97, -W * 0.3, Lq * 1.04, -W * 0.02);
    c.quadraticCurveTo(Lq * 1.06, W * 0.04, Lq * 1.0, W * 0.12);
    c.bezierCurveTo(Lq * 0.9, W * 0.42, Lq * 0.74, W * 0.56, Lq * 0.6, W * 0.56);
    c.lineTo(Lq * 0.58, W * 0.42);
    c.lineTo(Lq * 0.54, W * 0.56);
    c.bezierCurveTo(Lq * 0.42, W * 0.56, Lq * 0.3, W * 0.36, x0, 0);
    c.closePath();
  };
  const goldNib = (c, h, len) => {
    const g = c.createLinearGradient(0, -h * 0.12, 0, h * 0.12);
    g.addColorStop(0, "#fff1b8");
    g.addColorStop(0.45, "#e2b04a");
    g.addColorStop(1, "#9a6a1e");
    c.fillStyle = g;
    c.beginPath();
    c.moveTo(0, 0);
    c.quadraticCurveTo(len * 0.45, -h * 0.13, len, -h * 0.13);
    c.lineTo(len, h * 0.13);
    c.quadraticCurveTo(len * 0.45, h * 0.13, 0, 0);
    c.fill();
    c.strokeStyle = "rgba(70,40,8,0.7)";
    c.lineWidth = 0.7;
    c.beginPath();
    c.moveTo(len * 0.08, 0);
    c.lineTo(len * 0.62, 0);
    c.stroke();
    c.fillStyle = "rgba(70,40,8,0.75)";
    c.beginPath();
    c.arc(len * 0.66, 0, Math.max(0.8, h * 0.028), 0, 6.283);
    c.fill();
  };
  const band = (c, x, w, h) => {
    const g = c.createLinearGradient(0, -h, 0, h);
    g.addColorStop(0, "#fff0b0");
    g.addColorStop(0.5, "#d9a441");
    g.addColorStop(1, "#8a5c18");
    c.fillStyle = g;
    c.fillRect(x, -h, w, h * 2);
  };
  L6.drawPenBody = function (kind, c, h, Lq, W, dk, base) {
    if (kind === "antique") {
      const R = h * 0.17;
      // section and nib
      goldNib(c, h, Lq * 0.15);
      c.fillStyle = dk ? "#2b2b33" : "#1c1c22";
      c.beginPath();
      c.moveTo(Lq * 0.15, -R * 0.75);
      c.lineTo(Lq * 0.24, -R);
      c.lineTo(Lq * 0.24, R);
      c.lineTo(Lq * 0.15, R * 0.75);
      c.closePath();
      c.fill();
      // the lacquered body with a light stripe
      const g = c.createLinearGradient(0, -R, 0, R);
      g.addColorStop(0, "#5a5a68");
      g.addColorStop(0.18, "#16161c");
      g.addColorStop(0.55, "#0b0b0f");
      g.addColorStop(1, "#24242c");
      c.fillStyle = g;
      c.beginPath();
      c.moveTo(Lq * 0.24, -R);
      c.lineTo(Lq * 0.98, -R);
      c.quadraticCurveTo(Lq * 1.06, 0, Lq * 0.98, R);
      c.lineTo(Lq * 0.24, R);
      c.closePath();
      c.fill();
      c.strokeStyle = dk ? "rgba(255,255,255,0.28)" : "rgba(255,255,255,0.18)";
      c.lineWidth = 0.8;
      c.beginPath();
      c.moveTo(Lq * 0.27, -R * 0.55);
      c.lineTo(Lq * 0.96, -R * 0.55);
      c.stroke();
      band(c, Lq * 0.24, Lq * 0.025, R);
      band(c, Lq * 0.58, Lq * 0.03, R);
      band(c, Lq * 0.9, Lq * 0.022, R);
      // the clip
      const cg = c.createLinearGradient(0, -R * 1.9, 0, -R);
      cg.addColorStop(0, "#fff0b0");
      cg.addColorStop(1, "#a9741f");
      c.fillStyle = cg;
      c.beginPath();
      c.moveTo(Lq * 0.62, -R * 1.05);
      c.lineTo(Lq * 0.64, -R * 1.6);
      c.lineTo(Lq * 0.92, -R * 1.6);
      c.lineTo(Lq * 0.93, -R * 1.05);
      c.closePath();
      c.fill();
      c.beginPath();
      c.arc(Lq * 0.64, -R * 1.42, R * 0.28, 0, 6.283);
      c.fill();
      return;
    }
    const pal =
      kind === "peacock"
        ? { a: [40, 120, 110], b: [30, 150, 130], c: [110, 170, 90], rim: [200, 220, 140], barb: "rgba(220,240,200,0.25)", rach: [230, 225, 200] }
        : kind === "raven"
        ? { a: [24, 24, 32], b: [30, 32, 46], c: [70, 60, 120], rim: [120, 150, 230], barb: "rgba(150,160,220,0.22)", rach: [60, 60, 72] }
        : { a: [255, 252, 244], b: [246, 238, 222], c: base, rim: [214, 176, 98], barb: dk ? "rgba(255,255,255,0.22)" : "rgba(120,92,50,0.2)", rach: [250, 240, 214] };
    // vane
    vanePath(c, Lq, W, Lq * 0.3);
    const g = c.createLinearGradient(Lq * 0.3, 0, Lq, 0);
    g.addColorStop(0, rgba(pal.a, 0.98));
    g.addColorStop(0.55, rgba(pal.b, 0.96));
    g.addColorStop(1, rgba(pal.c, kind === "royal" ? 0.8 : 0.95));
    c.fillStyle = g;
    c.fill();
    // depth: darker near the shaft
    const sh = c.createLinearGradient(0, -W, 0, W * 0.6);
    sh.addColorStop(0, "rgba(0,0,0,0)");
    sh.addColorStop(0.5, kind === "raven" ? "rgba(255,255,255,0.06)" : "rgba(80,60,30,0.12)");
    sh.addColorStop(1, "rgba(0,0,0,0)");
    c.fillStyle = sh;
    c.fill();
    // a soft sheen across the vane
    const sg = c.createLinearGradient(Lq * 0.4, -W, Lq * 0.8, W * 0.4);
    sg.addColorStop(0, "rgba(255,255,255,0)");
    sg.addColorStop(0.5, kind === "raven" ? "rgba(140,120,255,0.22)" : "rgba(255,255,255,0.28)");
    sg.addColorStop(1, "rgba(255,255,255,0)");
    c.fillStyle = sg;
    c.fill();
    c.lineWidth = 0.9;
    c.strokeStyle = rgba(pal.rim, kind === "royal" ? 0.75 : 0.6);
    c.stroke();
    // the peacock's eye
    if (kind === "peacock") {
      const ex = Lq * 0.82;
      const ey = -W * 0.18;
      [[W * 0.42, "#c9a43c"], [W * 0.32, "#1f7f86"], [W * 0.2, "#173a8c"], [W * 0.1, "#0b1440"]].forEach(([r, col]) => {
        c.fillStyle = col;
        c.beginPath();
        c.ellipse(ex, ey, r * 1.25, r, -0.1, 0, 6.283);
        c.fill();
      });
    }
    // barbs, curving out from the shaft
    c.strokeStyle = pal.barb;
    c.lineWidth = 0.6;
    const flut = (this._penMotion || 0) * h * 0.05;
    for (let i = 1; i < 16; i++) {
      const x = Lq * (0.33 + i * 0.043);
      const sn = Math.sin((i / 16) * Math.PI);
      const fw = Math.sin(this.t * 0.35 + i * 0.9) * flut * sn;
      c.beginPath();
      c.moveTo(x, -0.5);
      c.quadraticCurveTo(x + Lq * 0.03 + fw, -W * 0.5 * sn, x + Lq * 0.075 + fw * 1.6, -W * 0.92 * sn + fw * 0.4);
      c.moveTo(x, 0.5);
      c.quadraticCurveTo(x + Lq * 0.025 - fw, W * 0.3 * sn, x + Lq * 0.06 - fw * 1.4, W * 0.5 * sn - fw * 0.3);
      c.stroke();
    }
    // the shaft (rachis), tapering to the tip
    const rg = c.createLinearGradient(Lq * 0.15, 0, Lq, 0);
    rg.addColorStop(0, rgba(pal.rach, 0.95));
    rg.addColorStop(1, rgba(pal.rach, 0.5));
    c.fillStyle = rg;
    c.beginPath();
    c.moveTo(Lq * 0.15, -h * 0.06);
    c.lineTo(Lq * 1.03, -0.4);
    c.lineTo(Lq * 1.03, 0.4);
    c.lineTo(Lq * 0.15, h * 0.06);
    c.closePath();
    c.fill();
    // the hollow quill end and the gold band
    const qg = c.createLinearGradient(0, -h * 0.09, 0, h * 0.09);
    qg.addColorStop(0, "rgba(255,250,235,0.95)");
    qg.addColorStop(1, "rgba(200,185,150,0.95)");
    c.fillStyle = qg;
    c.fillRect(Lq * 0.15, -h * 0.085, Lq * 0.16, h * 0.17);
    band(c, Lq * 0.14, Lq * 0.035, h * 0.1);
    goldNib(c, h, Lq * 0.15);
  };
  // replaces 5.66's simple quill
  L6.drawPen = function (p, b, k, base, dk) {
    const c = this.ctx;
    const h = p.h || 18;
    const kind = this.penKindFn ? this.penKindFn() : "royal";
    const metal = kind === "antique";
    const Lq = h * (metal ? 4.2 : 4.4);
    const W = h * (kind === "peacock" ? 0.78 : 0.66);
    // 5.72: the hand writes. Every letter is a short stroke: the nib presses, moves a little, lifts
    const su = p.sk ? Math.min(1, (performance.now() - p.sk) / 170) : 1;
    const sx = su < 1 ? Math.sin(su * Math.PI * 2) * h * 0.07 : 0;
    const sy = su < 1 ? -Math.sin(su * Math.PI) * h * 0.16 + (su < 0.35 ? h * 0.05 * Math.sin((su / 0.35) * Math.PI) : 0) : 0;
    const ang = -1.0 + Math.sin(this.t * 0.5) * 0.03 * p.wig - p.wig * 0.05 + (su < 1 ? Math.sin(su * Math.PI) * 0.05 : 0);
    const bob = Math.sin(this.t * 0.9) * p.wig * 1.2 + sy;
    this._penMotion = Math.min(1, p.wig + (su < 1 ? 0.6 : 0));
    const front = b > 0 ? b * Lq * 1.06 : -1;
    // wet ink left by the nib, sinking into the paper within a second
    if (!b && p.vis > 0.5) {
      const T = (p.trail = p.trail || []);
      const nx = p.x + sx;
      const ny = p.y + bob;
      const last = T[T.length - 1];
      if (su > 0.55 || su >= 1) {
        if (!last || Math.hypot(nx - last.x, ny - last.y) > 1.2) T.push({ x: nx, y: ny, t: performance.now(), w: p.wet === undefined ? 1 : p.wet });
      } else if (last && !last.gap) T.push({ gap: true, t: performance.now() });
      if (T.length > 90) T.splice(0, T.length - 90);
    }
    this.drawInk(p, h, dk);
    c.save();
    c.translate(p.x + sx, p.y + bob);
    c.rotate(ang);
    c.globalCompositeOperation = "source-over";
    c.globalAlpha = p.vis;
    if (front > 0) {
      c.beginPath();
      c.moveTo(front + 2, -W * 1.8);
      for (let i = 0; i <= 10; i++) c.lineTo(front + Math.sin(i * 1.7 + this.t * 0.45) * (metal ? 1 : 3.2), -W * 1.8 + (i / 10) * W * 3.2);
      c.lineTo(Lq * 1.3, W * 1.5);
      c.lineTo(Lq * 1.3, -W * 1.8);
      c.closePath();
      c.clip();
    }
    // a soft shadow on the page under the pen, so it sits in the light
    if (!dk) {
      c.save();
      c.globalAlpha = p.vis * 0.12;
      c.fillStyle = "#3a2a14";
      c.beginPath();
      c.ellipse(Lq * 0.6, W * 0.9, Lq * 0.42, W * 0.25, 0, 0, 6.283);
      c.fill();
      c.restore();
    }
    this.drawPenBody(kind, c, h, Lq, W, dk, base);
    if (front > 0 && !metal) {
      const sg = c.createLinearGradient(front, 0, front + h * 1.1, 0);
      sg.addColorStop(0, "rgba(30,14,4,0.9)");
      sg.addColorStop(0.35, "rgba(120,55,15,0.5)");
      sg.addColorStop(1, "rgba(120,55,15,0)");
      c.globalCompositeOperation = "source-atop";
      c.fillStyle = sg;
      c.fillRect(front - 2, -W * 1.8, h * 1.1 + 2, W * 3.2);
    }
    c.restore();
    // 5.72: the fire has tongues that lick upward, a glowing red edge, and ash that drifts down
    if (front > 0 && front < Lq * 1.05) {
      const cx = p.x + sx + Math.cos(ang) * front;
      const cy = p.y + bob + Math.sin(ang) * front;
      this.drawFire(p, cx, cy, h, W, ang, k, dk, metal);
    }
  };
  // Radiance: the halo plus a long thin streak through the line and two faint lens ghosts
  const _beam = L6.beam;
  L6.beam = function (x, y, h, e, S, base, add, k, lv, bar, glide) {
    const look = this.lookFn ? this.lookFn() : "beam";
    if (look !== "flare") return _beam.apply(this, arguments);
    const keep = this.lookFn;
    this.lookFn = () => "halo";
    try {
      _beam.apply(this, arguments);
    } finally {
      this.lookFn = keep;
    }
    const c = this.ctx;
    const dk = this.dark;
    c.globalCompositeOperation = add;
    const breathe = 0.9 + 0.1 * Math.sin(this.t * 0.05);
    c.globalAlpha = e * (dk ? 0.55 : 0.32) * breathe;
    c.drawImage(acGlowSprite(base, false), x - h * 7, y - h * 0.3, h * 14, h * 0.6);
    c.globalAlpha = e * (dk ? 0.85 : 0.5);
    c.drawImage(acGlowSprite(dk ? [255, 255, 255] : base, true), x - h * 4.5, y - h * 0.06, h * 9, h * 0.12);
    c.globalAlpha = e * (dk ? 0.22 : 0.12);
    c.drawImage(acGlowSprite(base, false), x + h * 2.6, y - h * 0.5, h, h);
    c.globalAlpha = e * (dk ? 0.14 : 0.08);
    c.drawImage(acGlowSprite(base, false), x + h * 4.4, y - h * 0.32, h * 0.64, h * 0.64);
    c.globalAlpha = 1;
  };
}

// =========================================================================
// 5.80: ROYAL LIGHTS. Four new light styles and a new caret look (all Pro).
// Royal gold: gold leaf that turns and flashes as it falls, and filigree that draws itself above the line.
// Aurora: curtains of northern light rise from the words. Firebird: glowing plumes sway out of the letters
// among sparks. Cosmos: nebula breath, twinkling stars, a small galaxy and now and then a shooting star.
// Miracle ray: a real projector cone ahead of the caret, with slow shafts of light and dust inside it.
// Heavy shapes are drawn once to small sprites, so a frame stays as cheap as with the older styles.
// =========================================================================
const AC_ROYAL = { gold: 1, aurora: 1, firebird: 1, cosmos: 1 };
{
  const LR = AcLight.prototype;
  const T2 = 6.283;
  const css = (c, a) => "rgba(" + c[0] + "," + c[1] + "," + c[2] + "," + a + ")";
  const mix = (a, b, f) => [0, 1, 2].map((i) => Math.round(a[i] + (b[i] - a[i]) * f));
  const cache = new Map();
  const sprite = (key, w, h, draw) => {
    let s = cache.get(key);
    if (!s) {
      s = document.createElement("canvas");
      s.width = w;
      s.height = h;
      draw(s.getContext("2d"), w, h);
      cache.set(key, s);
    }
    return s;
  };
  // the second colour every light fades into far from the caret
  const FAR = {
    light: [[96, 74, 226], [104, 92, 236]],
    sakura: [[204, 70, 150], [226, 104, 178]],
    stars: [[206, 120, 0], [230, 146, 60]],
    fireflies: [[60, 140, 60], [110, 196, 96]],
    embers: [[206, 52, 30], [232, 84, 44]],
    snow: [[50, 110, 220], [104, 160, 246]],
    pen: [[32, 70, 150], [58, 104, 190]],
    ink: [[42, 35, 62], [150, 140, 220]],
    gold: [[176, 96, 10], [214, 128, 40]],
    aurora: [[110, 70, 210], [132, 92, 240]],
    firebird: [[170, 20, 80], [226, 52, 84]],
    cosmos: [[150, 40, 190], [146, 70, 230]],
  };
  // ---------- sprites ----------
  // the cone: brightest at the caret, as tall as the caret there, wider, softer and deeper in colour ahead
  const coneSprite = (st, base, dk) =>
    sprite("cone" + st + dk, 420, 260, (c, W, H) => {
      const far = (FAR[st] || FAR.light)[dk ? 1 : 0];
      const near = dk ? mix(base, [255, 255, 255], 0.6) : base;
      const body = mix(base, far, dk ? 0.42 : 0.15);
      const im = c.createImageData(W, H);
      for (let x = 0; x < W; x++) {
        const u = x / (W - 1);
        const half = 0.36 + 0.5 * Math.pow(u, 0.85);
        const soft = 0.1 + 0.42 * u;
        const fall = Math.pow(1 - u, 1.12) * (0.62 + 0.38 * Math.exp(-u * 7));
        const rgb = u < 0.2 ? mix(near, body, u / 0.2) : mix(body, far, Math.min(1, (u - 0.2) / 0.5));
        for (let y = 0; y < H; y++) {
          const v = Math.abs((y / (H - 1)) * 2 - 1);
          let e = (half - v) / soft + 0.5;
          e = Math.max(0, Math.min(1, e));
          e = e * e * (3 - 2 * e);
          const rim = Math.max(0, Math.min(1, (1 - v) / 0.12));
          const i = (y * W + x) * 4;
          im.data[i] = rgb[0];
          im.data[i + 1] = rgb[1];
          im.data[i + 2] = rgb[2];
          im.data[i + 3] = 255 * fall * e * rim * (1 - 0.3 * v);
        }
      }
      c.putImageData(im, 0, 0);
    });
  // shafts of light inside the cone; two of them slide over each other
  const shaftSprite = (st, base, dk, n) =>
    sprite("shaft" + st + dk + n, 420, 260, (c, W, H) => {
      const rgb = dk ? mix(base, (FAR[st] || FAR.light)[1], 0.3) : base;
      const seed = n ? 4.7 : 1.3;
      const im = c.createImageData(W, H);
      for (let x = 0; x < W; x++) {
        const u = x / (W - 1);
        const half = 0.36 + 0.5 * Math.pow(u, 0.85);
        const fall = Math.pow(1 - u, 1.2) * Math.min(1, u * 6);
        for (let y = 0; y < H; y++) {
          const v = (y / (H - 1)) * 2 - 1;
          const q = v / half;
          if (Math.abs(q) >= 1) continue;
          const s = 0.5 + 0.5 * Math.sin(q * 7.3 + seed) * Math.sin(q * 13.1 + seed * 2.3) + 0.25 * Math.sin(q * 23 + seed);
          const i = (y * W + x) * 4;
          im.data[i] = rgb[0];
          im.data[i + 1] = rgb[1];
          im.data[i + 2] = rgb[2];
          im.data[i + 3] = 255 * fall * Math.max(0, s - 0.35) * Math.pow(1 - Math.abs(q), 0.8);
        }
      }
      c.putImageData(im, 0, 0);
    });
  // one thread of an aurora curtain: bright at the foot, fading upward
  const curtain = (rgb) =>
    sprite("cur" + rgb.join(), 24, 96, (c, W, H) => {
      const im = c.createImageData(W, H);
      for (let y = 0; y < H; y++) {
        const v = 1 - y / (H - 1);
        const e = Math.min(1, v / 0.1) * Math.pow(1 - v, 1.7);
        for (let x = 0; x < W; x++) {
          const q = Math.sin((x / (W - 1)) * Math.PI);
          const i = (y * W + x) * 4;
          im.data[i] = rgb[0];
          im.data[i + 1] = rgb[1];
          im.data[i + 2] = rgb[2];
          im.data[i + 3] = 255 * e * q * q;
        }
      }
      c.putImageData(im, 0, 0);
    });
  // a firebird plume, root at the bottom, an eye at the top
  const plume = (dk, n) =>
    sprite("plume" + dk + n, 120, 240, (c, W, H) => {
      const root = [W * 0.5, H * 0.97];
      const bend = (n - 1) * 16;
      const at = (t) => [root[0] + Math.sin(t * 1.9) * bend, root[1] - t * H * 0.76];
      const A = dk ? [[176, 24, 52], [255, 92, 44], [255, 214, 120]] : [[150, 10, 50], [222, 58, 30], [226, 146, 30]];
      c.lineCap = "round";
      for (let i = 0; i < 96; i++) {
        const t = 0.1 + (i / 96) * 0.84;
        const [x, y] = at(t);
        const len = W * 0.52 * Math.sin(Math.pow(t, 1.1) * 2.7) * (0.86 + 0.14 * Math.sin(i * 2.4));
        const rgb = t < 0.55 ? mix(A[0], A[1], t / 0.55) : mix(A[1], A[2], (t - 0.55) / 0.45);
        for (const s of [-1, 1]) {
          const g = c.createLinearGradient(x, y, x + s * len, y);
          g.addColorStop(0, css(rgb, 0.85));
          g.addColorStop(1, css(mix(rgb, A[2], 0.5), 0));
          c.strokeStyle = g;
          c.lineWidth = 1.25;
          c.beginPath();
          c.moveTo(x, y);
          c.bezierCurveTo(x + s * len * 0.5, y - len * 0.5, x + s * len * 0.95, y - len * 0.55, x + s * len, y + len * 0.12);
          c.stroke();
        }
      }
      c.strokeStyle = css(dk ? [255, 240, 200] : [140, 60, 10], 0.9);
      c.lineWidth = 1.6;
      c.beginPath();
      for (let i = 0; i <= 20; i++) {
        const [x, y] = at((i / 20) * 0.86);
        if (i) c.lineTo(x, y);
        else c.moveTo(x, y);
      }
      c.stroke();
      const [ex, ey] = at(0.86);
      [[W * 0.2, [255, 206, 96], 0.85], [W * 0.145, [22, 150, 150], 0.95], [W * 0.09, [40, 60, 170], 1], [W * 0.04, [255, 246, 214], 1]].forEach(([r, rgb, a]) => {
        const g = c.createRadialGradient(ex, ey, r * 0.3, ex, ey, r);
        g.addColorStop(0, css(rgb, a));
        g.addColorStop(0.75, css(rgb, a * 0.9));
        g.addColorStop(1, css(rgb, 0));
        c.fillStyle = g;
        c.beginPath();
        c.ellipse(ex, ey, r * 0.86, r * 1.1, 0, 0, T2);
        c.fill();
      });
    });
  // a small two-armed galaxy made of points
  const galaxy = (dk) =>
    sprite("gal" + dk, 160, 160, (c, W) => {
      let s = 7;
      const rnd = () => ((s = (s * 16807) % 2147483647) / 2147483647);
      const g = c.createRadialGradient(W / 2, W / 2, 0, W / 2, W / 2, W * 0.3);
      g.addColorStop(0, dk ? "rgba(255,244,226,0.95)" : "rgba(110,60,200,0.8)");
      g.addColorStop(0.25, dk ? "rgba(214,176,255,0.42)" : "rgba(120,70,210,0.3)");
      g.addColorStop(1, "rgba(120,90,255,0)");
      c.fillStyle = g;
      c.fillRect(0, 0, W, W);
      for (let i = 0; i < 620; i++) {
        const q = Math.pow(rnd(), 0.7);
        const a = (i % 2) * Math.PI + q * 5.4 + (rnd() - 0.5) * 0.9 * (1.2 - q);
        const r = q * W * 0.47;
        const rgb = dk ? mix([255, 226, 250], [116, 150, 255], q) : mix([150, 50, 190], [60, 80, 220], q);
        c.fillStyle = css(rgb, (1 - q * 0.75) * 0.8);
        const z = 0.5 + rnd() * 0.9;
        c.fillRect(W / 2 + Math.cos(a) * r, W / 2 + Math.sin(a) * r, z, z);
      }
    });
  // filigree: a stem that ends in a spiral, with two smaller scrolls on its back (unit size)
  const SCROLL = (() => {
    // curvature grows along the way: a gentle stem that winds itself into a spiral
    const curl = (x, y, a, len, k0, k1, n) => {
      const o = [[x, y, a]];
      for (let i = 1; i <= n; i++) {
        const f = i / n;
        a += (k0 + (k1 - k0) * f * f * f) * (len / n);
        x += Math.cos(a) * (len / n);
        y += Math.sin(a) * (len / n);
        o.push([x, y, a]);
      }
      return o;
    };
    const stem = curl(0, 0, -0.1, 3.6, -0.25, -9, 76);
    const off = (i, da, len, k0, k1, n) => curl(stem[i][0], stem[i][1], stem[i][2] + da, len, k0, k1, n);
    return [
      { at: 0, w: 1, p: stem },
      { at: 0.16, w: 0.72, p: off(12, 0.25, 1.5, 0.9, 17, 40) },
      { at: 0.3, w: 0.62, p: off(24, -0.3, 1.15, -1.1, -21, 36) },
      { at: 0.42, w: 0.55, p: off(34, 0.35, 1.0, 1.2, 24, 34) },
    ];
  })();

  // ---------- what each letter gives off ----------
  const _spawn = LR.spawn;
  LR.spawn = function (r, h, nl) {
    const st = this.sty();
    if (!AC_ROYAL[st]) return _spawn.apply(this, arguments);
    const R = Math.random;
    const k = Math.max(1.2, Math.min(2.6, h / 14));
    const w = Math.max(2, r.r - r.l);
    const at = () => ({ x: r.l + R() * w, y: r.t + h * (0.05 + R() * 0.3) });
    const put = (p) => this.add(Object.assign({ st }, p));
    const count = (kind) => this.parts.reduce((n, p) => n + (p.st === st && p.kind === kind ? 1 : 0), 0);
    if (st === "gold") {
      const m = 2 + (R() < 0.4 ? 1 : 0) + (nl ? 4 : 0);
      for (let i = 0; i < m; i++) {
        const n = 4 + Math.floor(R() * 3);
        put({ ...at(), kind: "leaf", vx: (R() - 0.35) * 1.7, vy: -0.9 - R() * 1.5, s: k * (1.1 + R() * R() * 2.6), rot: R() * T2, vr: (R() - 0.5) * 0.09, flip: R() * T2, vf: 0.07 + R() * 0.12, shape: Array.from({ length: n }, (_, j) => [((j + R() * 0.5) / n) * T2, 0.55 + R() * 0.6]), life: 110 + R() * 80 });
      }
      for (let i = 0; i < 2; i++) put({ ...at(), kind: "dust", vx: (R() - 0.4) * 1.3, vy: -0.4 - R() * 0.9, s: k * (0.3 + R() * 0.45), life: 70 + R() * 70 });
      this.scr = (this.scr || 0) + 1;
      if ((this.scr >= 6 || nl) && count("scroll") < 4) {
        this.scr = 0;
        this.scrUp = !this.scrUp;
        put({ x: r.r + h * 0.35, y: r.t + h * (this.scrUp ? -0.12 : 1.12), kind: "scroll", up: this.scrUp ? 1 : -1, vx: 0.12, vy: this.scrUp ? -0.16 : 0.12, s: h * (0.62 + R() * 0.3), life: 130 });
      }
    } else if (st === "aurora") {
      this.scr = (this.scr || 0) + 1;
      if ((this.scr >= 4 || nl) && count("silk") < 6) {
        this.scr = 0;
        put({ x: r.r + h * (0.2 + R() * 1.4), y: r.t + h * 0.12, kind: "silk", vx: 0.1 + R() * 0.25, vy: -0.1 - R() * 0.12, s: h * (3.4 + R() * 2.6), tall: h * (1.5 + R() * 1.1), q: R(), life: 170 + R() * 60 });
      }
      const m = 1 + (R() < 0.4 ? 1 : 0);
      for (let i = 0; i < m; i++) put({ ...at(), kind: "dust", vx: (R() - 0.4) * 0.8, vy: -0.4 - R() * 0.7, s: k * (0.35 + R() * 0.6), q: R(), life: 90 + R() * 60 });
    } else if (st === "firebird") {
      if (count("plume") < 11 && R() < (nl ? 1 : 0.3)) put({ ...at(), kind: "plume", vx: (R() - 0.3) * 1.5, vy: -0.6 - R() * 0.6, s: h * (0.7 + R() * 0.6), rot: (R() - 0.45) * 1.7, n: Math.floor(R() * 3), sw: 0.028 + R() * 0.02, life: 140 + R() * 60 });
      const m = 2 + (R() < 0.5 ? 1 : 0) + (nl ? 3 : 0);
      for (let i = 0; i < m; i++) put({ ...at(), kind: "spark", vx: (R() - 0.35) * 1.8, vy: -0.7 - R() * 1.7, s: k * (0.45 + R() * 0.55), spin: (R() < 0.5 ? -1 : 1) * (0.05 + R() * 0.07), life: 55 + R() * 55 });
    } else {
      if (count("neb") < 14 && R() < 0.42) put({ x: r.r + R() * h * 1.2, y: r.t + h * (0.1 + R() * 0.5), kind: "neb", vx: 0.12 + R() * 0.4, vy: -0.12 - R() * 0.35, s: h * (0.8 + R() * 1.1), q: R(), life: 120 + R() * 70 });
      const m = 2 + (R() < 0.5 ? 1 : 0);
      for (let i = 0; i < m; i++) {
        const big = R() < 0.28;
        put({ ...at(), kind: "star", big, vx: (R() - 0.35) * 1.5, vy: -0.4 - R() * 1.1, s: k * (big ? 0.85 + R() * 0.7 : 0.3 + R() * 0.4), q: R(), spin: (R() < 0.5 ? -1 : 1) * (0.015 + R() * 0.03), life: 90 + R() * 80 });
      }
      if (count("gal") < 2 && R() < (nl ? 0.5 : 0.045)) put({ x: r.r + h * (0.8 + R()), y: r.t - h * 0.3, kind: "gal", vx: 0.2 + R() * 0.25, vy: -0.3 - R() * 0.2, s: h * (0.8 + R() * 0.6), rot: R() * T2, life: 200 });
      if (count("meteor") < 2 && R() < 0.07) put({ x: r.r + h * 0.4, y: r.t + h * 0.1, kind: "meteor", vx: (3.6 + R() * 2.4) * (h / 24), vy: -(1 + R() * 1.6) * (h / 24), s: k * 0.9, life: 46 + R() * 16 });
    }
    if (this.parts.length > 250) this.parts.splice(0, this.parts.length - 250);
  };

  // ---------- how it moves and shines; u = age 0..1, a = its fade ----------
  const AUR = { d: [[96, 255, 196], [70, 226, 220], [124, 150, 255], [206, 112, 255]], l: [[0, 160, 116], [0, 140, 160], [70, 80, 220], [160, 50, 210]] };
  const NEB = { d: [[128, 92, 255], [70, 120, 255], [232, 84, 206], [80, 200, 255]], l: [[110, 70, 230], [50, 90, 220], [200, 50, 170], [30, 140, 210]] };
  const ramp = (L, q) => {
    const x = Math.max(0, Math.min(0.999, q)) * (L.length - 1);
    const i = Math.floor(x);
    return mix(L[i], L[i + 1], Math.round((x - i) * 5) / 5);
  };
  LR.drawRoyal = function (p, u, a, k, fx, fy, add) {
    const c = this.ctx;
    const dk = this.dark;
    const kd = p.kind;
    if (kd === "leaf") {
      // thrown up, then it turns over and over on the way down, and flashes when it faces the light
      p.flip += p.vf * k;
      p.vy = Math.min(p.vy + 0.026 * k, 0.5);
      p.vx = p.vx * Math.pow(0.975, k) + (Math.sin(p.flip * 0.7 + p.ph) * 0.05 + fx * 0.012) * k;
      p.x += p.vx * k;
      p.y += p.vy * k;
      p.rot += p.vr * k;
      const f = Math.cos(p.flip);
      const lit = Math.pow(Math.abs(Math.sin(p.flip + 0.6)), 10);
      const L = dk ? [[168, 106, 30], [246, 194, 86], [255, 250, 220]] : [[122, 72, 8], [214, 152, 30], [255, 232, 150]];
      const rgb = f > 0 ? mix(L[1], L[2], lit) : mix(L[0], L[1], 0.35 + lit * 0.65);
      if (lit > 0.3) this.glow(L[1], p.x, p.y, p.s * 5.5, a * lit * (dk ? 0.75 : 0.45), false);
      c.globalCompositeOperation = "source-over";
      c.save();
      c.translate(p.x, p.y);
      c.rotate(p.rot);
      c.scale(1, 0.12 + 0.88 * Math.abs(f));
      c.globalAlpha = a * 0.96;
      c.fillStyle = css(rgb, 1);
      c.beginPath();
      p.shape.forEach(([q, r], i) => (i ? c.lineTo(Math.cos(q) * r * p.s, Math.sin(q) * r * p.s) : c.moveTo(Math.cos(q) * r * p.s, Math.sin(q) * r * p.s)));
      c.closePath();
      c.fill();
      c.restore();
      if (lit > 0.9 && p.s > 2) {
        c.globalCompositeOperation = add;
        c.globalAlpha = a * lit;
        c.fillStyle = dk ? "rgb(255,255,240)" : "rgb(230,170,40)";
        this.star(p.x, p.y, p.s * 0.75, 0.3);
      }
      return;
    }
    if (kd === "scroll") {
      // the stem grows, the scrolls uncurl from it, and the oldest part goes first
      p.x += p.vx * k;
      p.y += p.vy * k;
      const grow = 1 - Math.pow(1 - Math.min(1, u * 2.1), 2.2);
      const gone = Math.max(0, (u - 0.52) / 0.48);
      const gold = dk ? [255, 218, 130] : [186, 122, 16];
      c.save();
      c.translate(p.x, p.y);
      c.scale(p.s, p.s * p.up);
      c.lineCap = "round";
      c.lineJoin = "round";
      SCROLL.forEach((S) => {
        const g = Math.max(0, Math.min(1, (grow - S.at) / (1 - S.at)));
        const n = S.p.length - 1;
        const to = Math.floor(n * g);
        const from = Math.floor(n * gone);
        if (to - from < 2) return;
        [[0.16, dk ? 0.14 : 0.08], [0.045, dk ? 0.95 : 0.85]].forEach(([lw, al]) => {
          c.globalAlpha = al * Math.min(1, (1 - gone) * 1.6);
          c.strokeStyle = css(gold, 1);
          c.lineWidth = lw * S.w;
          c.beginPath();
          c.moveTo(S.p[from][0], S.p[from][1]);
          for (let i = from + 1; i <= to; i++) c.lineTo(S.p[i][0], S.p[i][1]);
          c.stroke();
        });
        if (g < 1) p.tip = S.at ? p.tip : S.p[to];
      });
      c.restore();
      if (grow < 0.98 && p.tip) {
        const tx = p.x + p.tip[0] * p.s;
        const ty = p.y + p.tip[1] * p.s * p.up;
        this.glow(dk ? [255, 244, 206] : gold, tx, ty, p.s * 0.3, 0.9, true);
      }
      return;
    }
    if (kd === "silk") {
      p.x += (p.vx + fx * 0.05) * k;
      p.y += p.vy * k;
      const L = dk ? AUR.d : AUR.l;
      const N = 40;
      const env = Math.sin(Math.min(1, u) * Math.PI);
      const seg = p.s / N;
      for (let i = 0; i < N; i++) {
        const s = i / (N - 1);
        const wv = Math.sin(s * 5.2 + p.age * 0.032 + p.ph);
        const fold = 0.55 + 0.45 * Math.sin(s * 15 - p.age * 0.05 + p.ph * 2 + wv);
        const x = p.x + (s - 0.35) * p.s + Math.sin(s * 9 + p.age * 0.021) * seg * 2.4;
        const y = p.y + wv * p.tall * 0.16;
        const tall = p.tall * (0.62 + 0.38 * fold) * (0.7 + 0.3 * env);
        c.globalAlpha = Math.sin(s * Math.PI) * env * (0.22 + 0.78 * fold) * (dk ? 0.3 : 0.15);
        c.drawImage(curtain(ramp(L, p.q * 0.45 + s * 0.55)), x - seg * 2, y - tall, seg * 5, tall);
      }
      return;
    }
    if (kd === "plume") {
      // a feather swings under its own eye as it goes up, then it slows and glows away
      p.vy = p.vy * Math.pow(0.988, k) - 0.002 * k;
      p.vx = p.vx * Math.pow(0.985, k) + fx * 0.012 * k;
      const sw = Math.sin(p.age * p.sw * 1.7 + p.ph);
      p.x += (p.vx + sw * 0.35) * k;
      p.y += p.vy * k;
      const H = p.s * 2 * Math.min(1, 0.35 + p.age / 26);
      const W = (H / 2) * (0.84 + 0.16 * Math.cos(p.age * 0.045 + p.ph));
      this.glow([255, 130, 50], p.x, p.y - H * 0.25, H * 0.62, a * (dk ? 0.34 : 0.14), false);
      c.save();
      c.translate(p.x, p.y);
      c.rotate(p.rot + sw * 0.34);
      c.globalCompositeOperation = dk ? "lighter" : "source-over";
      c.globalAlpha = a * (dk ? 0.92 : 0.88);
      c.drawImage(plume(dk, p.n), -W / 2, -H * 0.72, W, H);
      c.restore();
      return;
    }
    if (kd === "spark") {
      // sparks do not fly straight: each one turns on its own small spiral
      const q = p.spin * k;
      const vx = p.vx * Math.cos(q) - p.vy * Math.sin(q);
      p.vy = (p.vx * Math.sin(q) + p.vy * Math.cos(q)) * Math.pow(0.985, k) - 0.012 * k;
      p.vx = vx * Math.pow(0.985, k) + fx * 0.02 * k;
      const ox = p.x;
      const oy = p.y;
      p.x += p.vx * k;
      p.y += p.vy * k;
      const rgb = this.col("firebird", u);
      const fl = 0.7 + 0.3 * Math.sin(p.age * 0.9 + p.ph);
      this.glow(rgb, p.x, p.y, p.s * 6, a * fl * (dk ? 0.7 : 0.4), false);
      c.strokeStyle = css(rgb, 1);
      c.globalAlpha = a * fl;
      c.lineWidth = p.s * (1 - u * 0.5);
      c.lineCap = "round";
      c.beginPath();
      c.moveTo(ox - p.vx * 2.6, oy - p.vy * 2.6);
      c.lineTo(p.x, p.y);
      c.stroke();
      return;
    }
    if (kd === "neb") {
      p.x += (p.vx + fx * 0.08) * k;
      p.y += (p.vy + fy * 0.05) * k;
      const rgb = ramp(dk ? NEB.d : NEB.l, p.q);
      const r = p.s * (0.6 + u * 0.9);
      this.glow(rgb, p.x, p.y, r * 1.5, Math.sin(Math.min(1, u) * Math.PI) * (dk ? 0.34 : 0.13), false);
      return;
    }
    if (kd === "gal") {
      p.x += p.vx * k;
      p.y += p.vy * k;
      p.rot += 0.014 * k;
      const e = Math.sin(Math.min(1, u) * Math.PI);
      const s = p.s * (0.5 + 0.7 * Math.min(1, u * 2));
      c.save();
      c.translate(p.x, p.y);
      c.rotate(-0.4);
      c.scale(1, 0.55);
      c.rotate(p.rot);
      c.globalAlpha = Math.min(1, e * 1.2);
      c.drawImage(galaxy(dk), -s, -s, s * 2, s * 2);
      c.restore();
      return;
    }
    if (kd === "meteor") {
      p.vy += 0.045 * k;
      p.x += p.vx * k;
      p.y += p.vy * k;
      const L = 12 * Math.min(1, p.age / 10);
      const g = c.createLinearGradient(p.x, p.y, p.x - p.vx * L, p.y - p.vy * L);
      const rgb = dk ? [226, 232, 255] : [80, 70, 220];
      g.addColorStop(0, css(rgb, a));
      g.addColorStop(0.3, css(rgb, a * 0.4));
      g.addColorStop(1, css(rgb, 0));
      c.globalAlpha = 1;
      c.strokeStyle = g;
      c.lineWidth = p.s * 1.1;
      c.lineCap = "round";
      c.beginPath();
      c.moveTo(p.x, p.y);
      c.lineTo(p.x - p.vx * L, p.y - p.vy * L);
      c.stroke();
      this.glow(rgb, p.x, p.y, p.s * 7, a * (dk ? 0.9 : 0.5), true);
      return;
    }
    // dust and stars: light grains on a slow swirl
    if (p.spin) {
      const q = p.spin * k;
      const vx = p.vx * Math.cos(q) - p.vy * Math.sin(q);
      p.vy = p.vx * Math.sin(q) + p.vy * Math.cos(q);
      p.vx = vx;
    }
    p.vx = p.vx * Math.pow(0.982, k) + fx * 0.016 * k;
    p.vy = p.vy * Math.pow(0.982, k) + (fy * 0.012 - 0.004) * k;
    p.x += p.vx * k;
    p.y += p.vy * k;
    const tw = 0.5 + 0.5 * Math.sin(p.age * 0.26 + p.ph * 3);
    const rgb = p.st === "aurora" ? ramp(dk ? AUR.d : AUR.l, p.q) : p.st === "cosmos" ? ramp(dk ? [[255, 255, 255], [170, 196, 255], [240, 176, 255]] : NEB.l, p.q) : this.col(p.st, u);
    this.glow(rgb, p.x, p.y, p.s * (p.big ? 7 : 5), a * (0.25 + 0.4 * tw) * (dk ? 1 : 0.7), false);
    c.globalAlpha = a * (0.45 + 0.55 * tw);
    c.fillStyle = css(dk ? mix(rgb, [255, 255, 255], 0.5) : rgb, 1);
    if (p.big) this.star(p.x, p.y, p.s * (0.7 + 0.5 * tw), p.ph * 0.1);
    else {
      c.beginPath();
      c.arc(p.x, p.y, p.s * 0.8, 0, T2);
      c.fill();
    }
  };

  // ---------- the miracle ray ----------
  const _beam = LR.beam;
  LR.beam = function (x, y, h, e, S, base, add, k, lv, bar) {
    if ((this.lookFn ? this.lookFn() : "beam") !== "ray") return _beam.apply(this, arguments);
    const c = this.ctx;
    const dk = this.dark;
    const st = this.sty();
    // it opens like an iris when you start and closes softly when you stop
    const len = h * (3.6 + 2.6 * e + lv * 0.5);
    const tall = h * (2.5 + 0.35 * e);
    const br = 1 + 0.035 * Math.sin(this.t * 0.043) + 0.02 * Math.sin(this.t * 0.097);
    c.globalCompositeOperation = add;
    const cone = (s, a, dy, l, t) => {
      c.globalAlpha = Math.max(0, Math.min(1, a));
      c.drawImage(s, x, y - (tall * t) / 2 + dy, len * l * br, tall * t);
    };
    cone(coneSprite(st, base, dk), e * (dk ? 0.92 : 0.6), 0, 1, 1);
    const sh = Math.sin(this.t * 0.019);
    cone(shaftSprite(st, base, dk, 0), e * (dk ? 0.3 : 0.2) * (0.55 + 0.45 * sh), sh * h * 0.07, 0.96, 1 + 0.05 * sh);
    cone(shaftSprite(st, base, dk, 1), e * (dk ? 0.3 : 0.2) * (0.55 - 0.45 * sh), -sh * h * 0.07, 1, 1 - 0.05 * sh);
    // the glint it leaves on the line below
    const ly = y + h * 0.86;
    const g = c.createLinearGradient(x - h * 0.6, 0, x + len, 0);
    g.addColorStop(0, css(base, 0));
    g.addColorStop(0.22, css(dk ? mix(base, [255, 255, 255], 0.5) : base, dk ? 0.6 : 0.4));
    g.addColorStop(1, css(base, 0));
    c.globalAlpha = e;
    c.fillStyle = g;
    c.fillRect(x - h * 0.6, ly, len + h * 0.6, Math.max(0.8, h * 0.022));
    // dust that crosses the light
    if (!this.rdust) this.rdust = Array.from({ length: 38 }, () => ({ x: Math.random(), y: Math.random() * 2 - 1, v: 0.0008 + Math.random() * 0.0024, s: 0.35 + Math.random() * Math.random() * 1.1, ph: Math.random() * T2 }));
    c.fillStyle = css(dk ? mix(base, [255, 255, 255], 0.6) : base, 1);
    this.rdust.forEach((d) => {
      d.x += d.v * k * (1 + e);
      d.y += Math.sin(this.t * 0.021 + d.ph) * 0.0028 * k;
      if (d.x > 1) {
        d.x = 0;
        d.y = Math.random() * 1.8 - 0.9;
      }
      const half = tall * 0.5 * (0.36 + 0.5 * Math.pow(d.x, 0.85));
      const tw = 0.55 + 0.45 * Math.sin(this.t * 0.09 + d.ph * 2);
      c.globalAlpha = Math.min(1, e * tw * Math.min(1, d.x * 9) * Math.pow(1 - d.x, 0.9) * (1 - Math.abs(d.y) * 0.5) * (dk ? 1 : 0.8));
      c.beginPath();
      c.arc(x + d.x * len, y + d.y * half, Math.max(0.5, (d.s * h) / 26), 0, T2);
      c.fill();
    });
    if (!bar) return;
    // the lamp itself: a white bar in a tight glow
    c.globalAlpha = Math.min(1, 0.25 + e * (dk ? 0.8 : 0.5));
    c.drawImage(acGlowSprite(base, false), x - h * 0.7, y - h * 1.1, h * 1.4, h * 2.2);
    c.globalAlpha *= dk ? 0.6 : 0.45;
    c.drawImage(acGlowSprite(dk ? mix(base, [255, 255, 255], 0.5) : base, true), x - h * 0.2, y - h * 0.98, h * 0.4, h * 1.96);
    const bw = Math.max(2, h * 0.075);
    const bh = h * 1.12;
    c.globalAlpha = Math.min(1, 0.4 + e);
    c.fillStyle = dk ? "rgb(255,255,255)" : css(mix(base, [0, 0, 0], 0.12), 1);
    c.beginPath();
    if (c.roundRect) c.roundRect(x - bw / 2, y - bh / 2, bw, bh, bw / 2);
    else c.rect(x - bw / 2, y - bh / 2, bw, bh);
    c.fill();
  };
}

{
  const L7 = AcLight.prototype;
  const INK = { royal: [26, 36, 74], peacock: [18, 70, 72], raven: [20, 20, 30], antique: [24, 30, 60] };
  L7.drawInk = function (p, h, dk) {
    const T = p.trail;
    if (!T || !T.length) return;
    const now = performance.now();
    const life = 950;
    while (T.length && now - T[0].t > life) T.shift();
    const c = this.ctx;
    const kind = this.penKindFn ? this.penKindFn() : "royal";
    const col = dk ? [210, 220, 255] : INK[kind] || INK.royal;
    c.save();
    c.globalCompositeOperation = "source-over";
    c.lineCap = "round";
    for (let i = 1; i < T.length; i++) {
      const a = T[i - 1];
      const q = T[i];
      if (a.gap || q.gap) continue;
      const u = (now - q.t) / life;
      c.globalAlpha = Math.max(0, (1 - u) * 0.6 * (q.w === undefined ? 1 : q.w));
      c.strokeStyle = "rgb(" + col.join(",") + ")";
      c.lineWidth = Math.max(0.3, 1.5 * (1 - u) * (0.5 + 0.5 * (q.w || 1)));
      c.beginPath();
      c.moveTo(a.x, a.y);
      c.lineTo(q.x, q.y);
      c.stroke();
    }
    c.restore();
  };
  L7.drawFire = function (p, cx, cy, h, W, ang, k, dk, metal) {
    const F = (this.flames = this.flames || []);
    const A = (this.ash = this.ash || []);
    const nx = Math.cos(ang + Math.PI / 2);
    const ny = Math.sin(ang + Math.PI / 2);
    // tongues along the burning edge
    for (let i = 0; i < 3; i++) {
      if (F.length > 90 || Math.random() > 0.8 * k) continue;
      const t = (Math.random() - 0.62) * W * 1.6;
      F.push({ x: cx + nx * t, y: cy + ny * t, vx: (Math.random() - 0.5) * 0.3, vy: -0.6 - Math.random() * 0.9, s: h * (0.22 + Math.random() * 0.3), age: 0, life: 16 + Math.random() * 16, ph: Math.random() * 6, gold: metal });
    }
    // ash from what has burned (not for the metal pen)
    if (!metal && A.length < 70 && Math.random() < 0.28 * k) {
      const t = (Math.random() - 0.5) * W * 1.4;
      A.push({ x: cx + nx * t, y: cy + ny * t, vx: (Math.random() - 0.5) * 0.4, vy: 0.05 + Math.random() * 0.15, r: Math.random() * 6, vr: (Math.random() - 0.5) * 0.12, s: 1.4 + Math.random() * 2.2, age: 0, life: 90 + Math.random() * 70, ph: Math.random() * 6 });
    }
    // the glowing red edge where paper meets flame
    const c = this.ctx;
    c.save();
    c.globalCompositeOperation = dk ? "lighter" : "source-over";
    for (let i = 0; i <= 6; i++) {
      const t = (i / 6 - 0.62) * W * 1.7;
      const fl = 0.6 + 0.4 * Math.sin(this.t * 0.5 + i * 1.3);
      c.globalAlpha = 0.75 * fl;
      c.drawImage(acGlowSprite(metal ? [255, 220, 130] : [255, 90, 30], true), cx + nx * t - h * 0.18, cy + ny * t - h * 0.18, h * 0.36, h * 0.36);
    }
    c.globalAlpha = 0.5;
    c.drawImage(acGlowSprite(metal ? [255, 214, 120] : [255, 150, 50], false), cx - h * 1.2, cy - h * 1.4, h * 2.4, h * 2.2);
    c.restore();
    // a few sparks still rise
    const E = (this.embers = this.embers || []);
    if (E.length < 80 && Math.random() < 0.35 * k)
      E.push({ x: cx + (Math.random() - 0.5) * h * 0.4, y: cy, vx: (Math.random() - 0.5) * 0.25, vy: -0.5 - Math.random() * 0.6, s: 1 + Math.random() * 1.3, age: 0, life: 24 + Math.random() * 24, ph: Math.random() * 6, gold: metal });
  };
  // move and draw the flames and the ash every frame
  const _fx = L7.fxStep;
  L7.fxStep = function (now) {
    const r = _fx.apply(this, arguments);
    const c = this.ctx;
    const k = 1;
    const dk = this.dark;
    if (this.flames && this.flames.length) {
      c.save();
      c.globalCompositeOperation = dk ? "lighter" : "source-over";
      this.flames = this.flames.filter((f) => {
        f.age += k;
        if (f.age > f.life) return false;
        const u = f.age / f.life;
        f.vy -= 0.03 * k;
        f.vx += Math.sin(f.age * 0.35 + f.ph) * 0.06;
        f.x += f.vx * k;
        f.y += f.vy * k;
        const s = f.s * (1 - u * 0.6);
        const col = f.gold ? (u < 0.4 ? [255, 246, 210] : [240, 196, 100]) : u < 0.25 ? [255, 248, 215] : u < 0.55 ? [255, 196, 80] : [236, 96, 36];
        c.globalAlpha = (1 - u) * (dk ? 0.85 : 0.75);
        c.drawImage(acGlowSprite(col, u < 0.4), f.x - s * 0.5, f.y - s * 1.5, s, s * 2);
        return true;
      });
      c.restore();
    }
    if (this.ash && this.ash.length) {
      c.save();
      c.globalCompositeOperation = "source-over";
      this.ash = this.ash.filter((a) => {
        a.age += k;
        if (a.age > a.life) return false;
        const u = a.age / a.life;
        a.vy = Math.min(0.55, a.vy + 0.006 * k);
        a.vx += Math.sin(a.age * 0.07 + a.ph) * 0.02;
        a.x += a.vx * k;
        a.y += a.vy * k;
        a.r += a.vr * k;
        c.globalAlpha = (1 - u) * 0.7;
        c.fillStyle = dk ? "rgb(170,165,160)" : "rgb(70,62,56)";
        c.save();
        c.translate(a.x, a.y);
        c.rotate(a.r);
        c.fillRect(-a.s / 2, -a.s * 0.3, a.s, a.s * 0.6);
        c.restore();
        return true;
      });
      c.restore();
    }
    return r;
  };
  const _busy = L7.fxBusy;
  L7.fxBusy = function () {
    const p = this.pen;
    return _busy.apply(this, arguments) || !!((this.flames && this.flames.length) || (this.ash && this.ash.length) || (p && p.trail && p.trail.length));
  };
  // each letter starts a stroke; the ink runs thinner until the inkwell
  const _type = L7.fxType;
  L7.fxType = function () {
    const r = _type.apply(this, arguments);
    const p = this.pen;
    if (p) {
      p.sk = performance.now();
      p.wet = Math.max(0.3, (p.wet === undefined ? 1 : p.wet) - 0.0028);
    }
    return r;
  };
}

window.AlchemyLight = { AcLight, AC_LIGHT, AC_PENS };
})();
