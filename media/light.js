/* The writing light of Alchemy Craft, taken from the plugin's main.js by a script. MIT licence. */
(() => {
let acTzDarkOn = false, acTzInvert = false;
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
    if (acTzInvert) return; // the ink on screen is the night's, not the page's own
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
      if (hot && this.heat >= 0.97 && !this.dragon && now - this.dragonAt > 40000 && (!this.dragonFn || this.dragonFn())) this.wakeDragon(r, h);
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
    const inv = acTzInvert;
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
    const inverted = acTzInvert;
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
    if (cur && this.energy > 0.02 && !(st === "ink" && !this.dark && !/ray|flare/.test(this.lookFn ? this.lookFn() : ""))) {
      let e = Math.min(1, this.energy);
      if (st === "embers") e *= 0.85 + 0.15 * Math.sin(this.t * 0.9) * Math.sin(this.t * 0.37);
      // at night the light also falls softly on the sheet around the line
      if (acTzDarkOn && this.W > 600) {
        c.globalAlpha = Math.min(1, e) * 0.13;
        c.drawImage(acGlowSprite(base, false), cur.x - cur.h * 9, cur.y - cur.h * 7.5, cur.h * 21, cur.h * 15);
      }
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
      const a = Math.min(1, p.age / 5) * (u < 0.4 ? 1 : Math.pow(1 - (u - 0.4) / 0.6, 1.4)) * (p.dim || 1);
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
    sprite("cone" + st + dk, 300, 186, (c, W, H) => {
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
    sprite("shaft" + st + dk + n, 300, 186, (c, W, H) => {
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
  const plume = (dk, n, big) =>
    sprite("plume" + dk + n + (big || ""), 120 * (big || 1), 240 * (big || 1), (c, W, H) => {
      if (big) {
        c.scale(big, big);
        W /= big;
        H /= big;
      }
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
  LR.royalSprites = { plume, galaxy, curtain };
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

// =========================================================================
// 5.81: EVERY LIGHT IS ROYAL. The seven older Pro lights are drawn anew in the same spirit: things that grow,
// turn and obey a little physics. Sakura: a bough draws itself, its buds open, petals glide down. Stars:
// astrolabe rings and constellations. Fireflies: ferns uncurl and fireflies learn to blink together.
// Embers: tongues of flame, sparks and curling ash. Snow: real branching crystals and frost ferns.
// Ink: ink opening in water and brush circles. Fountain pen: copperplate flourishes with thick and thin.
// Radiance is a sunrise ahead of the caret now: nothing lies on the words any more.
// At the peak of the heat each light has its own finale instead of the old dragon.
// =========================================================================
Object.assign(AC_ROYAL, { sakura: 1, stars: 1, fireflies: 1, embers: 1, snow: 1, ink: 1, pen: 1 });
{
  const LQ = AcLight.prototype;
  const T2 = 6.2832;
  const R = Math.random;
  const css = (c, a) => "rgba(" + c[0] + "," + c[1] + "," + c[2] + "," + a + ")";
  const mix = (a, b, f) => [0, 1, 2].map((i) => Math.round(a[i] + (b[i] - a[i]) * f));
  const cl = (x) => Math.max(0, Math.min(1, x));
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
  // a line described by how its curvature changes; everything that grows is made of these
  const curl = (x, y, a, len, k0, k1, n, pow) => {
    const o = [[x, y, a]];
    for (let i = 1; i <= n; i++) {
      const f = i / n;
      a += (k0 + (k1 - k0) * Math.pow(f, pow || 3)) * (len / n);
      x += Math.cos(a) * (len / n);
      y += Math.sin(a) * (len / n);
      o.push([x, y, a]);
    }
    return o;
  };
  // part of a line from..to (0..1) with a width that may change along it
  const trace = (c, P, from, to, w) => {
    const n = P.length - 1;
    const a = Math.floor(n * from);
    const b = Math.floor(n * to);
    for (let i = a + 1; i <= b; i++) {
      c.lineWidth = Math.max(0.004, w(i / n, P[i]));
      c.beginPath();
      c.moveTo(P[i - 1][0], P[i - 1][1]);
      c.lineTo(P[i][0], P[i][1]);
      c.stroke();
    }
    return P[Math.max(0, b)];
  };

  // ---------- sprites ----------
  const petal = (n, dk) =>
    sprite("petal" + n + dk, 64, 80, (c, W, H) => {
      const L = dk ? [[255, 236, 243], [255, 178, 206], [226, 92, 144]] : [[255, 226, 237], [246, 146, 182], [214, 66, 124]];
      const g = c.createRadialGradient(W / 2, H * 0.92, 2, W / 2, H * 0.5, H * 0.6);
      g.addColorStop(0, css(L[2], 0.95));
      g.addColorStop(0.35, css(L[1], 0.95));
      g.addColorStop(1, css(L[0], 0.95));
      c.fillStyle = g;
      c.beginPath();
      c.moveTo(W / 2, H * 0.97);
      c.bezierCurveTo(W * (0.98 + n * 0.02), H * 0.7, W * 0.96, H * 0.14, W * 0.62, H * 0.05);
      c.quadraticCurveTo(W * 0.54, H * 0.08, W * 0.5, H * 0.17);
      c.quadraticCurveTo(W * 0.46, H * 0.08, W * 0.38, H * 0.05);
      c.bezierCurveTo(W * 0.04, H * 0.14, W * (0.02 - n * 0.02), H * 0.7, W / 2, H * 0.97);
      c.fill();
      c.strokeStyle = css(L[2], 0.28);
      c.lineWidth = 1;
      for (let i = -3; i <= 3; i++) {
        c.beginPath();
        c.moveTo(W / 2, H * 0.93);
        c.quadraticCurveTo(W / 2 + i * 6, H * 0.6, W / 2 + i * 7, H * (0.24 + Math.abs(i) * 0.045));
        c.stroke();
      }
    });
  const flake = (n, dk) =>
    sprite("flake" + n + dk, 160, 160, (c, W) => {
      let s = 31 + n * 97;
      const rnd = () => ((s = (s * 16807) % 2147483647) / 2147483647);
      const col = dk ? [236, 248, 255] : [44, 130, 208];
      const arms = [];
      for (let i = 1; i < 9; i++) arms.push([i / 9, (0.42 - i * 0.03) * (0.35 + rnd() * 0.75), rnd() < 0.5]);
      const tip = rnd();
      c.translate(W / 2, W / 2);
      c.lineCap = "round";
      for (const [lw, al] of [[5, 0.1], [1.5, 0.95]]) {
        c.strokeStyle = css(col, al);
        for (let j = 0; j < 6; j++) {
          c.save();
          c.rotate((j * Math.PI) / 3);
          c.lineWidth = lw * 1.2;
          c.beginPath();
          c.moveTo(0, 0);
          c.lineTo(W * 0.45, 0);
          c.stroke();
          c.lineWidth = lw * 0.8;
          arms.forEach(([f, l, twig]) => {
            const x = W * 0.45 * f;
            const q = l * W * 0.4 * (1 - f * 0.55);
            for (const d of [-1, 1]) {
              c.beginPath();
              c.moveTo(x, 0);
              c.lineTo(x + q * 0.5, d * q * 0.866);
              if (twig) {
                c.moveTo(x + q * 0.28, d * q * 0.48);
                c.lineTo(x + q * 0.62, d * q * 0.48);
              }
              c.stroke();
            }
          });
          if (tip > 0.4) {
            c.beginPath();
            c.arc(W * 0.45, 0, W * 0.018, 0, T2);
            c.stroke();
          }
          c.restore();
        }
        c.lineWidth = lw * 0.8;
        [0.1, 0.19].forEach((r) => {
          c.beginPath();
          for (let j = 0; j <= 6; j++) c.lineTo(Math.cos((j * Math.PI) / 3) * W * r, Math.sin((j * Math.PI) / 3) * W * r);
          c.stroke();
        });
      }
    });
  const spike = (dk) =>
    sprite("spike" + dk, 200, 200, (c, W) => {
      const a = dk ? [255, 240, 200] : [214, 148, 10];
      c.translate(W / 2, W / 2);
      const g = c.createRadialGradient(0, 0, 0, 0, 0, W * 0.3);
      g.addColorStop(0, css(dk ? [255, 255, 255] : a, 1));
      g.addColorStop(0.12, css(a, 0.8));
      g.addColorStop(0.4, css(a, 0.16));
      g.addColorStop(1, css(a, 0));
      c.fillStyle = g;
      c.fillRect(-W / 2, -W / 2, W, W);
      for (let j = 0; j < 8; j++) {
        c.save();
        c.rotate((j * Math.PI) / 4);
        const L = W * (j % 2 ? 0.2 : 0.49);
        const q = c.createLinearGradient(0, 0, L, 0);
        q.addColorStop(0, css(dk ? [255, 255, 255] : a, 0.95));
        q.addColorStop(1, css(a, 0));
        c.fillStyle = q;
        c.beginPath();
        c.moveTo(0, -W * 0.014);
        c.lineTo(L, 0);
        c.lineTo(0, W * 0.014);
        c.fill();
        c.restore();
      }
    });
  // a puff with threads in it: ink in water
  const wisp = (n, rgb) =>
    sprite("wisp" + n + rgb.join(), 128, 128, (c, W) => {
      let s = 11 + n * 131;
      const rnd = () => ((s = (s * 16807) % 2147483647) / 2147483647);
      for (let i = 0; i < 46; i++) {
        const a = rnd() * T2;
        const r = Math.pow(rnd(), 0.8) * W * 0.28;
        const x = W / 2 + Math.cos(a) * r;
        const y = W / 2 + Math.sin(a) * r;
        const q = W * (0.05 + rnd() * 0.13);
        const g = c.createRadialGradient(x, y, 0, x, y, q);
        g.addColorStop(0, css(rgb, 0.2));
        g.addColorStop(1, css(rgb, 0));
        c.fillStyle = g;
        c.fillRect(x - q, y - q, q * 2, q * 2);
      }
      c.lineCap = "round";
      for (let i = 0; i < 12; i++) {
        const P = curl(W / 2 + (rnd() - 0.5) * 30, W / 2 + (rnd() - 0.5) * 30, rnd() * T2, W * 0.42, (rnd() - 0.5) * 0.06, (rnd() - 0.5) * 0.5, 40);
        c.strokeStyle = css(rgb, 0.24);
        trace(c, P, 0, 1, (f) => 1.7 * (1 - f));
      }
    });
  // ---------- shapes that grow, in unit size ----------
  const BOUGH = (() => {
    const main = curl(0, 0, -0.5, 2.5, 0.5, -0.9, 50, 1);
    const off = (i, d, l, k) => curl(main[i][0], main[i][1], main[i][2] + d, l, k, -k, 24, 1);
    const tw = [
      { at: 0, w: 1, p: main },
      { at: 0.3, w: 0.6, p: off(15, -0.9, 0.75, 0.9) },
      { at: 0.45, w: 0.55, p: off(24, 0.8, 0.6, -0.8) },
      { at: 0.62, w: 0.5, p: off(35, -0.8, 0.55, 0.7) },
    ];
    const buds = [[1, 1, 0.92, 1], [2, 1, 0.9, 0.8], [3, 1, 0.95, 0.9], [0, 1, 1, 1.05], [0, 0.42, 0.72, 0.6], [1, 0.5, 0.78, 0.5]];
    return { tw, buds: buds.map(([t, f, at, s]) => ({ q: tw[t].p[Math.floor((tw[t].p.length - 1) * f)], at, s })) };
  })();
  const FERN = (() => {
    // the same frond at five moments: first a tight spiral, at the end an open leaf
    return [0, 0.25, 0.5, 0.75, 1].map((o) => curl(0, 0, -1.85, 2.2, 0.1, 13 * Math.pow(1 - o, 1.3) + 2.6, 60, 2));
  })();
  const FROST = (() => {
    let s = 77;
    const rnd = () => ((s = (s * 16807) % 2147483647) / 2147483647);
    const out = [];
    const grow = (x, y, a, len, at, d) => {
      const P = curl(x, y, a, len, 0.25 * (rnd() - 0.3), 0.8 * (rnd() - 0.4), 22, 1);
      out.push({ at, w: Math.pow(0.62, d), p: P });
      if (d > 1) return;
      const n = d === 0 ? 10 : 5;
      for (let i = 1; i < n; i++) {
        const q = P[Math.floor((i / n) * 22)];
        const l = len * (d === 0 ? 0.42 : 0.4) * (1 - (i / n) * 0.7);
        for (const e of [-1, 1]) if (rnd() < 0.86) grow(q[0], q[1], q[2] + e * 1.02, l, at + (i / n) * 0.34, d + 1);
      }
    };
    grow(0, 0, -0.35, 2, 0, 0);
    return out;
  })();
  const PEN = (() => {
    const a = curl(0, 0, 0.5, 5.2, -0.9, -8.5, 110, 2.6);
    const b = curl(0, 0, 3.35, 1.9, 1.3, 10, 50, 2.4);
    const q = a[30];
    const z = a[52];
    return [{ at: 0, p: a }, { at: 0.08, p: b }, { at: 0.3, p: curl(q[0], q[1], q[2] + 0.3, 2.1, 0.8, 11, 50, 2.4) }, { at: 0.5, p: curl(z[0], z[1], z[2] + 0.35, 1.5, 1.2, 15, 44, 2.4) }];
  })();

  // ---------- what each letter gives off ----------
  const _spawn = LQ.spawn;
  LQ.spawn = function (r, h, nl) {
    const st = this.sty();
    if (st in SPAWN) {
      const k = Math.max(1.2, Math.min(2.6, h / 14));
      const w = Math.max(2, r.r - r.l);
      const kind = (n) => this.parts.reduce((m, p) => m + (p.st === st && p.kind === n ? 1 : 0), 0);
      SPAWN[st].call(this, {
        r, h, nl, k,
        at: () => ({ x: r.l + R() * w, y: r.t + h * (0.05 + R() * 0.3) }),
        put: (p) => this.add(Object.assign({ st }, p)),
        kind,
        // something big, once in a few letters and never too many at a time
        big: (every, n, max) => {
          this.scr2 = this.scr2 || {};
          this.scr2[n] = (this.scr2[n] === undefined ? every - 2 : this.scr2[n]) + 1;
          if ((this.scr2[n] < every && !nl) || kind(n) >= max) return false;
          this.scr2[n] = 0;
          return true;
        },
      });
      if (this.parts.length > 250) this.parts.splice(0, this.parts.length - 250);
      return;
    }
    _spawn.apply(this, arguments);
  };
  // 5.82: with text right above, nothing may fly over it. The same things are born smaller and travel ahead,
  // into the light, so the words that are already written stay clean
  const GROWS = /^(scroll|silk|bough|astro|fern|frost|enso|flourish|gal|neb|plume|sun|wisp)$/;
  const _born = LQ.spawn;
  LQ.spawn = function (r, h) {
    const had = this.parts.length;
    _born.apply(this, arguments);
    if (!this.crowd || this._show || this.parts.length <= had) return;
    for (let i = had; i < this.parts.length; i++) {
      const p = this.parts[i];
      if (GROWS.test(p.kind)) {
        p.x = r.r + h * (0.9 + R() * 2.4);
        p.y = r.t + h * (p.kind === "bough" || p.kind === "fern" || p.kind === "scroll" || p.kind === "flourish" ? 0.62 : p.kind === "frost" ? 0.8 : 0.35 + R() * 0.3);
        p.s *= p.kind === "silk" ? 0.7 : 0.55;
        if (p.tall) p.tall *= 0.45;
        if (p.up) p.up = 1;
        p.vy = (p.vy || 0) * 0.2;
        p.vx = (0.25 + R() * 0.45) * (h / 26);
        p.life *= 0.5;
        p.ahead = true;
      } else {
        // born in the mouth of the light, blown along the cone, and never over the line above
        p.x = r.r + h * (0.12 + R() * 0.8);
        p.y = r.t + h * (0.18 + R() * 0.62);
        p.vx = Math.abs(p.vx || 0) * 0.5 + (0.9 + R() * 2.1) * (h / 26);
        p.vy = (p.y - r.t - h * 0.5) * 0.035;
        p.s *= 0.8;
        p.dim = 0.8;
        p.ahead = true;
        p.life *= 0.75;
        if (p.spin) p.spin *= 0.4;
      }
    }
  };
  const SPAWN = {
    sakura({ r, h, nl, k, at, put, kind, big }) {
      if (big(11, "bough", 2)) put({ kind: "bough", x: r.r + h * 0.1, y: r.t - h * 0.02, vx: 0, vy: -0.05, s: h * (0.85 + R() * 0.25), life: 250 });
      if (kind("petal") < 34 && R() < (nl ? 1 : 0.62)) put({ ...at(), kind: "petal", n: Math.floor(R() * 2), vx: 0.2 + R() * 1.1, vy: -0.7 - R() * 0.8, s: h * (0.12 + R() * 0.13), a: R() * T2, va: 0, flip: R() * T2, vf: 0.04 + R() * 0.06, life: 170 + R() * 80 });
      put({ ...at(), kind: "dust", vx: (R() - 0.4) * 0.9, vy: -0.3 - R() * 0.6, s: k * (0.25 + R() * 0.35), q: 0, life: 60 + R() * 50 });
    },
    stars({ r, h, nl, k, at, put, kind, big }) {
      if (big(13, "astro", 1)) put({ kind: "astro", x: r.r + h * 1.2, y: r.t - h * 0.55, vx: 0.16, vy: -0.16, s: h * (0.62 + R() * 0.2), rot: R() * T2, life: 230 });
      if (kind("sun") < 11 && R() < (nl ? 1 : 0.4)) {
        const p = put({ x: r.r + (R() - 0.2) * h, y: r.t - h * (0.1 + R() * 0.7), kind: "sun", vx: 0.05 + R() * 0.2, vy: -0.14 - R() * 0.22, s: h * (0.2 + R() * 0.26), life: 190 + R() * 60 });
        const prev = this.lastStar;
        if (prev && !prev.dead && prev.kind === "sun" && prev.age < prev.life * 0.5 && Math.hypot(prev.x - p.x, prev.y - p.y) < h * 5) p.link = prev;
        this.lastStar = p;
      }
      const m = 2 + (R() < 0.5 ? 1 : 0);
      for (let i = 0; i < m; i++) put({ ...at(), kind: "grain", vx: (R() - 0.35) * 1.5, vy: -0.4 - R() * 1.2, spin: (R() < 0.5 ? -1 : 1) * (0.02 + R() * 0.035), s: k * (0.28 + R() * 0.5), life: 80 + R() * 70 });
    },
    fireflies({ r, h, nl, k, at, put, kind, big }) {
      if (big(8, "fern", 3)) put({ kind: "fern", x: r.r - h * 0.3, y: r.t + h * 0.02, vx: 0, vy: 0, s: h * (0.72 + R() * 0.4), up: R() < 0.75 ? 1 : -1, life: 260 });
      if (kind("fly") < 15 && R() < (nl ? 0.95 : 0.36)) put({ ...at(), kind: "fly", vx: (R() - 0.3) * 1.2, vy: -0.8 - R() * 0.5, dir: -1.57 + (R() - 0.5) * 2, sp: 0.35 + R() * 0.35, s: k * (0.9 + R() * 0.5), beat: R() * T2, life: 260 + R() * 120 });
      if (R() < 0.7) put({ ...at(), kind: "dust", vx: (R() - 0.4) * 0.6, vy: -0.2 - R() * 0.5, s: k * (0.22 + R() * 0.35), q: 0, life: 80 + R() * 60 });
    },
    embers({ r, h, nl, k, at, put, kind }) {
      // a few threads of fire, thin sparks that draw their own arcs, and once in a while a breath of ash
      if (kind("thread") < 9 && R() < 0.62) put({ x: r.r - R() * h * 0.9, y: r.t + h * (0.04 + R() * 0.1), kind: "thread", vx: 0.05 + R() * 0.12, vy: -0.1 - R() * 0.12, s: h * (0.5 + R() * 0.7), bend: (R() - 0.5) * 2.4, life: 52 + R() * 40 });
      const m = 2 + (R() < 0.4 ? 1 : 0) + (nl ? 3 : 0);
      for (let i = 0; i < m; i++) put({ ...at(), kind: "spark", vx: (R() - 0.32) * 1.5, vy: -0.7 - R() * 1.5, spin: (R() < 0.5 ? -1 : 1) * (0.012 + R() * 0.045), s: k * (0.27 + R() * 0.3), life: 70 + R() * 70 });
      if (kind("ash") < 4 && R() < 0.07) put({ ...at(), kind: "ash", vx: (R() - 0.4) * 0.8, vy: -0.7 - R() * 0.5, s: h * (0.035 + R() * 0.04), rot: R() * T2, vr: (R() - 0.5) * 0.06, flip: R() * T2, vf: 0.04 + R() * 0.05, k0: (R() - 0.5) * 2, life: 120 + R() * 60 });
    },
    snow({ r, h, nl, k, at, put, kind, big }) {
      if (big(10, "frost", 2)) put({ kind: "frost", x: r.r + h * 0.1, y: r.t - h * 0.3, vx: 0, vy: -0.03, s: h * (0.75 + R() * 0.3), life: 210 });
      if (kind("flake") < 20 && R() < (nl ? 1 : 0.46)) put({ x: r.r + (R() - 0.4) * h * 1.8, y: r.t - h * (0.2 + R() * 0.9), kind: "flake", n: Math.floor(R() * 6), vx: 0.1 + R() * 0.35, vy: -0.25 + R() * 0.2, s: h * (0.16 + R() * R() * 0.34), rot: R() * T2, vr: (R() - 0.5) * 0.024, flip: R() * T2, vf: 0.012 + R() * 0.024, life: 190 + R() * 90 });
      const m = 1 + (R() < 0.6 ? 1 : 0);
      for (let i = 0; i < m; i++) put({ ...at(), kind: "dust", vx: (R() - 0.35) * 1.2, vy: -0.3 - R() * 0.8, s: k * (0.22 + R() * 0.4), q: 0, life: 70 + R() * 60 });
    },
    ink({ r, h, nl, k, at, put, kind, big }) {
      if (big(12, "enso", 1)) put({ kind: "enso", x: r.r + h * 0.9, y: r.t - h * 0.6, vx: 0.05, vy: -0.05, s: h * (0.5 + R() * 0.15), rot: R() * T2, life: 200 });
      if (kind("wisp") < 13 && R() < (nl ? 1 : 0.5)) put({ ...at(), kind: "wisp", n: Math.floor(R() * 4), vx: 0.15 + R() * 0.45, vy: -0.4 - R() * 0.4, s: h * (0.5 + R() * 0.7), rot: R() * T2, vr: (R() - 0.5) * 0.014, q: R(), life: 150 + R() * 70 });
      if (R() < 0.5) put({ ...at(), kind: "bead", vx: (R() - 0.3) * 1.5, vy: -1 - R() * 0.9, s: k * (0.4 + R() * 0.6), life: 60 + R() * 40 });
    },
    pen({ r, h, nl, k, at, put, big }) {
      if (big(8, "flourish", 3)) {
        this.scrUp = !this.scrUp;
        put({ kind: "flourish", x: r.r + h * 0.3, y: r.t + h * (this.scrUp ? -0.16 : 1.16), up: this.scrUp ? 1 : -1, vx: 0.06, vy: this.scrUp ? -0.06 : 0.05, s: h * (0.5 + R() * 0.16), life: 210 });
      }
      if (R() < (nl ? 1 : 0.34)) put({ ...at(), kind: "bead", vx: (R() - 0.3) * 1.3, vy: -0.8 - R() * 0.8, s: k * (0.35 + R() * 0.5), life: 55 + R() * 40 });
      if (R() < 0.4) put({ ...at(), kind: "dust", vx: (R() - 0.4) * 0.6, vy: -0.25 - R() * 0.4, s: k * (0.2 + R() * 0.28), q: 0, life: 60 + R() * 40 });
    },
  };

  // ---------- how each thing moves and looks ----------
  const _draw = LQ.drawRoyal;
  LQ.drawRoyal = function (p, u, a, k, fx, fy, add) {
    const c = this.ctx;
    const dk = this.dark;
    const D = DRAW[p.kind];
    // when the caret catches up with something that grew in front of it, it lets go before the words arrive
    if (p.ahead && this.head && p.x < this.head.x + this.head.h * 0.25 && Math.abs(p.y - this.head.y) < this.head.h * 3) p.age += k * 14;
    if (!D || (p.kind === "spark" && p.st !== "embers")) return _draw.apply(this, arguments);
    c.lineCap = "round";
    c.lineJoin = "round";
    D.call(this, p, u, a, k, fx, fy, add, c, dk);
  };
  const grown = (u, f) => 1 - Math.pow(1 - Math.min(1, u * (f || 2.4)), 2.2);
  const DRAW = {
    petal(p, u, a, k, fx, fy, add, c, dk) {
      // a real petal does not fall straight: it slides on the air along its own tilt and swings back
      p.va += (-Math.sin(p.a) * 0.012 + fx * 0.002) * k;
      p.va *= Math.pow(0.985, k);
      p.a += p.va * k;
      const lift = Math.cos(p.a);
      p.vy = Math.min(p.vy + 0.021 * k, 0.24 + 0.36 * Math.abs(Math.sin(p.a)));
      p.vx = p.vx * Math.pow(0.978, k) + Math.sin(p.a) * 0.034 * k;
      p.flip += p.vf * k;
      p.x += p.vx * k;
      p.y += p.vy * k;
      if (dk) this.glow([255, 150, 190], p.x, p.y, p.s * 2.2, a * 0.2, false);
      c.globalCompositeOperation = "source-over";
      c.save();
      c.translate(p.x, p.y);
      c.rotate(p.a * 1.1 + p.ph);
      c.scale(0.22 + 0.78 * Math.abs(Math.cos(p.flip)), 1);
      c.globalAlpha = a * (0.82 + 0.18 * lift);
      c.drawImage(petal(p.n, dk), -p.s * 0.8, -p.s, p.s * 1.6, p.s * 2);
      c.restore();
    },
    bough(p, u, a, k, fx, fy, add, c, dk) {
      p.y += p.vy * k;
      const g = grown(u, 2.6);
      const out = u > 0.72 ? 1 - (u - 0.72) / 0.28 : 1;
      c.globalCompositeOperation = "source-over";
      c.save();
      c.translate(p.x, p.y);
      c.rotate(Math.sin(p.age * 0.03 + p.ph) * 0.03);
      c.scale(p.s, p.s);
      c.globalAlpha = out * 0.92;
      BOUGH.tw.forEach((t) => {
        const f = cl((g - t.at) / (1 - t.at));
        if (f <= 0) return;
        c.strokeStyle = dk ? "rgb(196,138,124)" : "rgb(104,62,56)";
        trace(c, t.p, 0, f, (x) => 0.062 * t.w * (1 - x * 0.72));
      });
      // buds open one after another, five petals each, then let their petals go
      BOUGH.buds.forEach((b, i) => {
        const o = cl((g - b.at + 0.12) / 0.12) * cl((u * 2.6 - b.at) * 1.6);
        if (o <= 0) return;
        c.save();
        c.translate(b.q[0], b.q[1]);
        c.rotate(i * 1.3 + p.age * 0.0016);
        const S = 0.25 * b.s * (0.35 + 0.65 * o);
        for (let j = 0; j < 5; j++) {
          const gone = cl((u - 0.62 - ((i * 5 + j * 3) % 11) * 0.016) / 0.1);
          if (gone >= 1) continue;
          c.save();
          c.rotate((j * T2) / 5);
          c.globalAlpha = out * (1 - gone);
          c.scale(0.42 + 0.58 * o, 1);
          c.drawImage(petal(0, dk), -S * 0.62, -S * 1.12 - gone * 0.2, S * 1.24, S * 1.16);
          c.restore();
        }
        if (o > 0.5) {
          c.globalAlpha = out * o;
          c.fillStyle = dk ? "rgb(255,226,140)" : "rgb(222,150,30)";
          for (let j = 0; j < 7; j++) {
            c.beginPath();
            c.arc(Math.cos(j * 0.9) * S * 0.24, Math.sin(j * 0.9) * S * 0.24, S * 0.05, 0, T2);
            c.fill();
          }
        }
        c.restore();
        if (u > 0.62 && u < 0.8 && R() < 0.035 * k) this.late.push({ st: "sakura", kind: "petal", n: 0, x: p.x + b.q[0] * p.s, y: p.y + b.q[1] * p.s, vx: 0.2 + R() * 0.5, vy: 0, s: p.s * 0.14, a: R() * 3, va: 0, flip: R() * 6, vf: 0.05, life: 150 });
      });
      c.restore();
    },
    sun(p, u, a, k, fx, fy, add, c, dk) {
      p.x += (p.vx + fx * 0.03) * k;
      p.y += p.vy * k;
      const tw = 0.72 + 0.28 * Math.sin(p.age * 0.11 + p.ph);
      if (p.link && !p.link.dead) {
        const f = cl(p.age / 26);
        const L = p.link;
        const x = p.x + (L.x - p.x) * f;
        const y = p.y + (L.y - p.y) * f;
        const la = Math.min(a, 1 - L.age / L.life);
        c.strokeStyle = css(dk ? [255, 226, 160] : [196, 130, 0], 1);
        c.lineWidth = Math.max(0.6, p.s * 0.045);
        c.globalAlpha = la * 0.55;
        c.beginPath();
        c.moveTo(p.x, p.y);
        c.lineTo(x, y);
        c.stroke();
        if (f < 1) this.glow([255, 240, 200], x, y, p.s * 0.8, 0.9, true);
      }
      const s = p.s * grown(u, 7) * tw * 1.5;
      c.save();
      c.translate(p.x, p.y);
      c.rotate(p.ph * 0.12);
      c.globalAlpha = a;
      c.drawImage(spike(dk), -s, -s, s * 2, s * 2);
      c.restore();
    },
    astro(p, u, a, k, fx, fy, add, c, dk) {
      // three brass rings of an astrolabe, each turning about its own axis, and a small sun inside
      p.x += p.vx * k;
      p.y += p.vy * k;
      p.rot += 0.02 * k;
      const e = Math.min(grown(u, 4), cl((1 - u) / 0.25));
      const gold = dk ? [255, 218, 136] : [186, 124, 12];
      this.glow(gold, p.x, p.y, p.s * 1.7, e * (dk ? 0.35 : 0.2), false);
      c.save();
      c.translate(p.x, p.y);
      for (let j = 0; j < 3; j++) {
        const r = p.s * (1 - j * 0.2);
        const t = p.rot * (j % 2 ? -0.9 : 0.7) + j * 1.1;
        const sq = Math.max(0.06, Math.abs(Math.cos(t)));
        c.save();
        c.rotate(j * 0.9 + p.rot * 0.12);
        c.globalAlpha = e * 0.95;
        c.strokeStyle = css(gold, 1);
        c.lineWidth = Math.max(0.7, p.s * 0.045);
        c.beginPath();
        c.ellipse(0, 0, r, r * sq, 0, 0, T2 * grown(u, 3.4));
        c.stroke();
        c.lineWidth = Math.max(0.5, p.s * 0.022);
        for (let i = 0; i < 24; i++) {
          const q = (i / 24) * T2 + p.rot * 0.5;
          const l = i % 6 ? 0.93 : 0.84;
          c.globalAlpha = e * 0.6;
          c.beginPath();
          c.moveTo(Math.cos(q) * r, Math.sin(q) * r * sq);
          c.lineTo(Math.cos(q) * r * l, Math.sin(q) * r * l * sq);
          c.stroke();
        }
        c.restore();
        const q = p.rot * (1.6 + j * 0.5) + j * 2;
        const ca = Math.cos(j * 0.9 + p.rot * 0.12);
        const sa = Math.sin(j * 0.9 + p.rot * 0.12);
        const bx = Math.cos(q) * r;
        const by = Math.sin(q) * r * sq;
        this.glow(dk ? [255, 246, 214] : gold, bx * ca - by * sa, bx * sa + by * ca, p.s * 0.13, e, true);
      }
      c.globalAlpha = e;
      const s = p.s * 0.42;
      c.drawImage(spike(dk), -s, -s, s * 2, s * 2);
      c.restore();
    },
    grain(p, u, a, k, fx, fy, add, c, dk) {
      const q = p.spin * k;
      const vx = p.vx * Math.cos(q) - p.vy * Math.sin(q);
      p.vy = (p.vx * Math.sin(q) + p.vy * Math.cos(q)) * Math.pow(0.984, k);
      p.vx = vx * Math.pow(0.984, k) + fx * 0.014 * k;
      p.x += p.vx * k;
      p.y += p.vy * k;
      const tw = 0.5 + 0.5 * Math.sin(p.age * 0.3 + p.ph * 3);
      const rgb = this.col("stars", u);
      this.glow(rgb, p.x, p.y, p.s * 5, a * (0.2 + 0.4 * tw), false);
      c.globalAlpha = a * (0.4 + 0.6 * tw);
      c.fillStyle = css(dk ? [255, 250, 230] : rgb, 1);
      c.beginPath();
      c.arc(p.x, p.y, p.s * 0.8, 0, T2);
      c.fill();
    },
    fern(p, u, a, k, fx, fy, add, c, dk) {
      // a young frond uncurls: five drawn moments, blended by time, and it leans with the air
      const o = grown(u, 1.35) * (FERN.length - 1);
      const i = Math.min(FERN.length - 2, Math.floor(o));
      const f = o - i;
      const A = FERN[i];
      const B = FERN[i + 1];
      const g = grown(u, 3);
      const out = cl((1 - u) / 0.25);
      const rgb = dk ? [186, 236, 110] : [74, 130, 20];
      c.save();
      c.translate(p.x, p.y);
      c.scale(p.s, p.s * p.up);
      c.rotate(Math.sin(p.age * 0.025 + p.ph) * 0.07 + fx * 0.02);
      c.globalAlpha = out * (dk ? 0.85 : 0.9);
      const n = A.length - 1;
      const to = Math.floor(n * g);
      let px = 0;
      let py = 0;
      for (let j = 1; j <= to; j++) {
        const x = A[j][0] + (B[j][0] - A[j][0]) * f;
        const y = A[j][1] + (B[j][1] - A[j][1]) * f;
        const t = j / n;
        c.strokeStyle = css(mix(rgb, dk ? [236, 255, 190] : [130, 180, 50], t), 1);
        c.lineWidth = 0.06 * (1 - t * 0.75);
        c.beginPath();
        c.moveTo(px, py);
        c.lineTo(x, y);
        c.stroke();
        if (j > 6 && j % 2 === 0) {
          const l = 0.42 * Math.sin(Math.min(1, (t - 0.12) * 1.15) * 3.14) * (0.25 + 0.75 * cl(o / 3.4));
          const q = Math.atan2(y - py, x - px);
          c.lineWidth = 0.042 * (1 - t * 0.5);
          for (const e of [-1, 1]) {
            c.beginPath();
            c.moveTo(x, y);
            c.quadraticCurveTo(x + Math.cos(q + e * 1.2) * l * 0.6, y + Math.sin(q + e * 1.2) * l * 0.6, x + Math.cos(q + e * 0.8) * l, y + Math.sin(q + e * 0.8) * l);
            c.stroke();
          }
        }
        px = x;
        py = y;
      }
      c.restore();
    },
    fly(p, u, a, k, fx, fy, add, c, dk) {
      p.dir += (R() - 0.5) * 0.2 * k + fx * 0.012 * k;
      p.vx += (Math.cos(p.dir) * p.sp - p.vx) * 0.045 * k;
      p.vy += (Math.sin(p.dir) * p.sp * 0.75 - 0.06 - p.vy) * 0.045 * k;
      p.x += p.vx * k;
      p.y += p.vy * k;
      // neighbours pull each other's rhythm together, the way real fireflies fall into step
      if (this._flyT !== this.t) {
        this._flyT = this.t;
        const all = this.parts.filter((q) => q.kind === "fly");
        let sx = 0;
        let sy = 0;
        all.forEach((q) => {
          sx += Math.cos(q.beat);
          sy += Math.sin(q.beat);
        });
        this._fly = all.length ? [Math.atan2(sy, sx), Math.hypot(sx, sy) / all.length] : [0, 0];
      }
      p.beat += (0.062 + 0.045 * this._fly[1] * Math.sin(this._fly[0] - p.beat)) * k;
      const b = Math.pow(Math.max(0, Math.sin(p.beat)), 2.4);
      const gl = dk ? [226, 255, 130] : [120, 176, 10];
      this.glow(gl, p.x, p.y, p.s * 13, a * b * (dk ? 0.5 : 0.36), false);
      const s = p.s * 2.1;
      c.save();
      c.translate(p.x, p.y);
      c.rotate(Math.atan2(p.vy, p.vx) + 1.57);
      c.globalCompositeOperation = "source-over";
      const wg = 0.5 + 0.5 * Math.sin(p.age * 1.9 + p.ph);
      c.globalAlpha = a * 0.34;
      c.fillStyle = dk ? "rgb(232,246,220)" : "rgb(120,140,100)";
      for (const e of [-1, 1]) {
        c.save();
        c.rotate(e * (0.45 + wg * 0.7));
        c.beginPath();
        c.ellipse(e * s * 0.32, s * 0.12, s * 0.27, s * 0.8, 0, 0, T2);
        c.fill();
        c.restore();
      }
      c.globalAlpha = a * 0.95;
      c.fillStyle = dk ? "rgb(74,58,40)" : "rgb(66,46,30)";
      c.beginPath();
      c.ellipse(0, -s * 0.22, s * 0.21, s * 0.44, 0, 0, T2);
      c.fill();
      c.globalAlpha = a * (0.3 + 0.7 * b);
      c.fillStyle = css(gl, 1);
      c.beginPath();
      c.ellipse(0, s * 0.36, s * 0.2, s * 0.36, 0, 0, T2);
      c.fill();
      c.restore();
      this.glow(dk ? [250, 255, 214] : gl, p.x - Math.cos(Math.atan2(p.vy, p.vx)) * s * 0.36, p.y - Math.sin(Math.atan2(p.vy, p.vx)) * s * 0.36, s * 0.75, a * b, true);
    },
    thread(p, u, a, k, fx, fy, add, c, dk) {
      // one tongue of flame as a jeweller would draw it: a single line, thick at the root, that sways and lets go
      p.x += (p.vx + fx * 0.03) * k;
      p.y += p.vy * k;
      const e = Math.sin(Math.min(1, u) * Math.PI);
      const L = p.s * (0.45 + 0.75 * Math.min(1, u * 1.8));
      const from = Math.max(0, (u - 0.5) * 1.7);
      const n = 16;
      let px = 0;
      let py = 0;
      for (let i = 0; i <= n; i++) {
        const t = i / n;
        const x = p.x + Math.sin(t * 3 + p.age * 0.085 + p.ph) * L * 0.13 * t + p.bend * L * 0.11 * t * t;
        const y = p.y - L * t;
        if (i && t > from) {
          const w = Math.sin(Math.pow(t, 0.6) * Math.PI);
          const rgb = t < 0.4 ? mix(dk ? [255, 246, 208] : [255, 190, 70], [255, 168, 66], t / 0.4) : mix([255, 168, 66], dk ? [222, 52, 40] : [196, 40, 24], (t - 0.4) / 0.6);
          c.strokeStyle = css(rgb, 1);
          c.globalAlpha = e * 0.16;
          c.lineWidth = p.s * 0.13 * w;
          c.beginPath();
          c.moveTo(px, py);
          c.lineTo(x, y);
          c.stroke();
          c.globalAlpha = e * (dk ? 0.9 : 0.85) * (1 - t * 0.45);
          c.lineWidth = Math.max(0.35, p.s * 0.034 * w);
          c.beginPath();
          c.moveTo(px, py);
          c.lineTo(x, y);
          c.stroke();
        }
        px = x;
        py = y;
      }
    },
    spark(p, u, a, k, fx, fy, add, c, dk) {
      const q = p.spin * k;
      const vx = p.vx * Math.cos(q) - p.vy * Math.sin(q);
      p.vy = (p.vx * Math.sin(q) + p.vy * Math.cos(q)) * Math.pow(0.978, k) - 0.014 * (1 - u) * k;
      p.vx = vx * Math.pow(0.978, k) + (fx * 0.035 + (R() - 0.5) * 0.1) * k;
      const T = p.tr || (p.tr = []);
      T.push(p.x, p.y);
      if (T.length > 26) T.splice(0, 2);
      p.x += p.vx * k;
      p.y += p.vy * k;
      const rgb = this.col("embers", u);
      const fl = 0.72 + 0.28 * Math.sin(p.age * 1.1 + p.ph);
      this.glow(rgb, p.x, p.y, p.s * 8, a * fl * (dk ? 0.5 : 0.3), false);
      c.strokeStyle = css(rgb, 1);
      for (let i = 2; i < T.length; i += 2) {
        c.globalAlpha = a * fl * (i / T.length) * 0.8;
        c.lineWidth = p.s * (i / T.length);
        c.beginPath();
        c.moveTo(T[i - 2], T[i - 1]);
        c.lineTo(T[i], T[i + 1]);
        c.stroke();
      }
      c.globalAlpha = a * fl;
      c.fillStyle = css(u < 0.4 ? (dk ? [255, 250, 226] : [255, 196, 90]) : rgb, 1);
      c.beginPath();
      c.arc(p.x, p.y, p.s * 0.6, 0, T2);
      c.fill();
    },
    ash(p, u, a, k, fx, fy, add, c, dk) {
      // a flake of burnt paper: its edge still glows, it curls and goes grey
      p.flip += p.vf * k;
      p.rot += p.vr * k;
      p.vy = Math.min(p.vy + 0.016 * k, 0.22);
      p.vx = p.vx * Math.pow(0.98, k) + (fx * 0.03 + Math.sin(p.flip) * 0.03) * k;
      p.x += p.vx * k;
      p.y += p.vy * k;
      const s = p.s;
      const heat = Math.max(0, 1 - u * 1.7);
      if (heat > 0.05) this.glow([255, 120, 40], p.x, p.y, s * 2.4, a * heat * 0.6, false);
      c.globalCompositeOperation = "source-over";
      c.save();
      c.translate(p.x, p.y);
      c.rotate(p.rot);
      c.scale(1, 0.25 + 0.75 * Math.abs(Math.cos(p.flip)));
      c.beginPath();
      c.moveTo(-s, -s * 0.3);
      c.quadraticCurveTo(-s * 0.2, -s * (0.9 + p.k0 * 0.3), s * 0.9, -s * 0.5);
      c.quadraticCurveTo(s * (0.7 + p.k0 * 0.2), s * 0.2, s * 0.8, s * 0.7);
      c.quadraticCurveTo(-s * 0.1, s * (0.4 - p.k0 * 0.2), -s * 0.8, s * 0.8);
      c.quadraticCurveTo(-s * 0.6, s * 0.2, -s, -s * 0.3);
      c.globalAlpha = a * 0.9;
      c.fillStyle = css(mix(dk ? [120, 112, 108] : [120, 108, 100], [48, 26, 18], heat), 1);
      c.fill();
      c.globalAlpha = a * (0.25 + 0.75 * heat);
      c.strokeStyle = css(mix(dk ? [150, 140, 134] : [140, 128, 120], [255, 146, 50], heat), 1);
      c.lineWidth = Math.max(0.6, s * 0.16);
      c.stroke();
      c.restore();
    },
    flake(p, u, a, k, fx, fy, add, c, dk) {
      p.vy += (0.3 - p.vy) * 0.012 * k;
      p.x += (p.vx + Math.sin(p.age * 0.032 + p.ph) * 0.28 + fx * 0.07) * k;
      p.y += p.vy * k;
      p.rot += p.vr * k;
      p.flip += p.vf * k;
      const lit = Math.pow(Math.abs(Math.sin(p.flip * 2 + p.ph)), 14);
      const s = p.s * grown(u, 6) * 1.25;
      this.glow(dk ? [170, 220, 255] : [90, 170, 236], p.x, p.y, s * 1.7, a * (0.16 + lit * 0.5), false);
      c.save();
      c.translate(p.x, p.y);
      c.rotate(p.rot);
      c.scale(0.3 + 0.7 * Math.abs(Math.cos(p.flip)), 1);
      c.globalAlpha = a * (dk ? 0.8 + 0.2 * lit : 0.9);
      c.drawImage(flake(p.n, dk), -s, -s, s * 2, s * 2);
      c.restore();
    },
    frost(p, u, a, k, fx, fy, add, c, dk) {
      p.y += p.vy * k;
      const g = grown(u, 2.2);
      const out = cl((1 - u) / 0.3);
      c.save();
      c.translate(p.x, p.y);
      c.scale(p.s, p.s);
      c.strokeStyle = css(dk ? [214, 240, 255] : [50, 138, 212], 1);
      FROST.forEach((t) => {
        const f = cl((g - t.at) / (1 - t.at) * 1.25);
        if (f <= 0) return;
        c.globalAlpha = out * (0.35 + 0.6 * t.w);
        c.lineWidth = 0.034 * t.w + 0.006;
        const n = Math.floor(22 * f);
        c.beginPath();
        c.moveTo(t.p[0][0], t.p[0][1]);
        for (let i = 2; i <= n; i += 2) c.lineTo(t.p[i][0], t.p[i][1]);
        c.stroke();
      });
      c.restore();
      const q = FROST[(Math.floor(this.t / 9) * 7) % FROST.length].p[20];
      if (g > 0.5) this.glow([255, 255, 255], p.x + q[0] * p.s, p.y + q[1] * p.s, p.s * 0.16, out * Math.abs(Math.sin(this.t * 0.35)), true);
    },
    wisp(p, u, a, k, fx, fy, add, c, dk) {
      p.vx = p.vx * Math.pow(0.986, k) + fx * 0.012 * k;
      p.vy = p.vy * Math.pow(0.986, k) + fy * 0.008 * k;
      p.x += p.vx * k;
      p.y += p.vy * k;
      p.rot += p.vr * k;
      const s = p.s * (0.3 + 1.25 * (1 - Math.pow(1 - u, 2.4)));
      const rgb = dk ? (p.q < 0.6 ? [198, 186, 255] : p.q < 0.86 ? [140, 150, 255] : [255, 214, 150]) : p.q < 0.7 ? [34, 28, 58] : p.q < 0.9 ? [70, 50, 130] : [150, 104, 30];
      c.save();
      c.translate(p.x, p.y);
      c.rotate(p.rot);
      c.scale(1, 0.78);
      c.globalAlpha = Math.sin(Math.min(1, u) * 3.14) * (dk ? 0.85 : 0.7);
      c.drawImage(wisp(p.n, rgb), -s, -s, s * 2, s * 2);
      c.restore();
    },
    enso(p, u, a, k, fx, fy, add, c, dk) {
      // one breath, one circle: a dry brush of many hairs
      p.x += p.vx * k;
      p.y += p.vy * k;
      const g = grown(u, 2.4);
      const out = cl((1 - u) / 0.35);
      c.save();
      c.translate(p.x, p.y);
      c.rotate(p.rot);
      c.strokeStyle = css(dk ? [226, 218, 255] : [30, 24, 48], 1);
      for (let j = 0; j < 11; j++) {
        const o = (j - 5) / 5;
        const r = p.s * (1 + o * 0.13);
        const end = g * (5.75 - Math.abs(o) * 0.9 - ((j * 37) % 7) * 0.09);
        if (end < 0.05) continue;
        c.globalAlpha = out * (0.72 - Math.abs(o) * 0.42);
        c.lineWidth = p.s * (0.06 - Math.abs(o) * 0.034);
        c.beginPath();
        c.arc(o * p.s * 0.02, 0, r, 0, end);
        c.stroke();
      }
      c.restore();
    },
    bead(p, u, a, k, fx, fy, add, c, dk) {
      p.vy += 0.045 * k;
      p.x += p.vx * k;
      p.y += p.vy * k;
      const rgb = this.col(p.st, 0.1);
      const sp = Math.hypot(p.vx, p.vy);
      c.globalCompositeOperation = "source-over";
      if (dk) this.glow(rgb, p.x, p.y, p.s * 4, a * 0.35, false);
      c.save();
      c.translate(p.x, p.y);
      c.rotate(Math.atan2(p.vy, p.vx));
      c.globalAlpha = a * 0.92;
      c.fillStyle = css(rgb, 1);
      c.beginPath();
      c.ellipse(0, 0, p.s * (1 + sp * 0.3), p.s * 0.85, 0, 0, T2);
      c.fill();
      c.globalAlpha = a * 0.8;
      c.fillStyle = "rgb(255,255,255)";
      c.beginPath();
      c.arc(p.s * 0.2, -p.s * 0.3, p.s * 0.22, 0, T2);
      c.fill();
      c.restore();
    },
    flourish(p, u, a, k, fx, fy, add, c, dk) {
      p.x += p.vx * k;
      p.y += p.vy * k;
      const g = grown(u, 1.7);
      const out = cl((1 - u) / 0.3);
      const rgb = dk ? [150, 194, 236] : [26, 82, 150];
      let tip = null;
      c.save();
      c.translate(p.x, p.y);
      c.scale(p.s, p.s * p.up);
      c.globalCompositeOperation = "source-over";
      c.strokeStyle = css(rgb, 1);
      c.globalAlpha = out;
      PEN.forEach((t) => {
        const f = cl((g - t.at) / (1 - t.at));
        if (f <= 0) return;
        // a pointed nib: heavy on the way down, a hairline on the way up
        const q = trace(c, t.p, 0, f, (x, P) => 0.02 + 0.105 * Math.pow(Math.max(0, Math.sin(P[2] * p.up) * p.up), 1.4) * Math.sin(Math.min(1, x * 1.04) * 3.14));
        if (!t.at && f < 1) tip = q;
      });
      c.restore();
      if (tip) {
        this.glow(dk ? [220, 238, 255] : rgb, p.x + tip[0] * p.s, p.y + tip[1] * p.s * p.up, p.s * 0.26, 0.9, true);
      }
    },
  };
  // 5.82: the sprites of a light are drawn in idle moments, not under the first letter you type
  LQ.warm = function (st, look) {
    const key = st + look;
    this.warmed = this.warmed || new Set();
    if (this.warmed.has(key)) return;
    this.warmed.add(key);
    const cv = document.createElement("canvas");
    cv.width = cv.height = 96;
    const jobs = [];
    [true, false].forEach((dk) => {
      const fx = Object.create(LQ);
      Object.assign(fx, { ctx: cv.getContext("2d"), W: 96, H: 96, inkDark: dk, t: 0, last: 0, lastKey: 0, energy: 0, heat: 0, level: 0, parts: [], rib: [], late: [], reduce: { matches: false } });
      fx.styleFn = () => st;
      fx.lookFn = () => look;
      const car = { x: 20, y: 60, h: 20, ax: 0, ay: 0 };
      fx.caret = () => car;
      let t = 0;
      jobs.push(() => ((fx.energy = 1), fx.stepQuiet((t += 16))));
      for (let i = 0; i < 26; i++) jobs.push(() => (fx.spawn({ l: 20, r: 26, t: 50 }, 20, i % 5 === 0), fx.stepQuiet((t += 30))));
    });
    const idle = window.requestIdleCallback || ((f) => window.setTimeout(() => f({ timeRemaining: () => 6 }), 60));
    const run = (dl) => {
      do {
        const j = jobs.shift();
        if (!j) return;
        try {
          j();
        } catch (e) {
          return;
        }
      } while (dl.timeRemaining() > 5);
      idle(run);
    };
    idle(run);
  };
  // things born while others are drawn wait for the end of the frame
  const _step = LQ.step;
  // the same step for a hidden rehearsal: it must not touch the page
  LQ.stepQuiet = function (now) {
    const dark = acTzInvert;
    acTzInvert = false;
    try {
      this.step(now);
    } finally {
      acTzInvert = dark;
    }
  };
  LQ.step = function (now) {
    if (!this.late) this.late = [];
    _step.apply(this, arguments);
    if (this.late.length) {
      this.late.forEach((p) => this.add(p));
      this.late.length = 0;
    }
  };

  // ---------- Radiance: a small sunrise in front of the caret ----------
  // half a corona: many uneven rays that start at the caret and never reach back over the words
  const corona = (st, base, dk, n) =>
    sprite("corona" + st + dk + n, 220, 220, (c, W, H) => {
      const im = c.createImageData(W, H);
      const hi = dk ? mix(base, [255, 255, 255], 0.35) : base;
      const sd = n ? 2.9 : 0.7;
      for (let y = 0; y < H; y++)
        for (let x = 0; x < W; x++) {
          const X = x / W;
          const Y = (y / H) * 2 - 1;
          const r = Math.hypot(X, Y);
          if (r >= 1) continue;
          const q = Math.atan2(Y, X);
          const ray = Math.pow(0.5 + 0.5 * Math.sin(q * 17 + sd * 3) * Math.sin(q * 7.3 + sd), 1.7) + 0.35 * Math.pow(0.5 + 0.5 * Math.sin(q * 41 + sd), 3);
          const side = Math.pow(Math.max(0, Math.cos(q)), 0.7);
          const v = Math.pow(1 - r, 1.9) * side * (0.3 + 0.9 * ray * Math.min(1, r * 5));
          const i = (y * W + x) * 4;
          const rgb = mix(hi, base, Math.min(1, r * 2));
          im.data[i] = rgb[0];
          im.data[i + 1] = rgb[1];
          im.data[i + 2] = rgb[2];
          im.data[i + 3] = 255 * Math.min(1, v);
        }
      c.putImageData(im, 0, 0);
    });
  const _beam = LQ.beam;
  LQ.beam = function (x, y, h, e, S, base, add, k, lv, bar) {
    if ((this.lookFn ? this.lookFn() : "beam") !== "flare") return _beam.apply(this, arguments);
    const c = this.ctx;
    const dk = this.dark;
    const st = this.sty();
    c.globalCompositeOperation = add;
    const rad = h * (2.5 + 1.3 * e + lv * 0.25);
    const br = Math.sin(this.t * 0.021);
    // two coronas slide against each other, so the rays seem to breathe
    [[0, 0.62 + 0.38 * br, 1 + 0.05 * br], [1, 0.62 - 0.38 * br, 1.08 - 0.05 * br]].forEach(([n, a, s]) => {
      c.globalAlpha = Math.min(1, e * (dk ? 0.95 : 0.7) * a);
      c.drawImage(corona(st, base, dk, n), x, y - rad * s * 0.86, rad * s, rad * s * 1.72);
    });
    // a faint ring of light around the sun, open towards the words
    c.lineWidth = Math.max(0.8, h * 0.035);
    const hue = [[255, 150, 120], [255, 226, 150], [150, 220, 255]];
    hue.forEach((q, i) => {
      const r = rad * (0.56 + i * 0.025);
      const g = c.createLinearGradient(x, 0, x + r, 0);
      const rgb = dk ? mix(base, q, 0.5) : base;
      g.addColorStop(0.1, css(rgb, 0));
      g.addColorStop(1, css(rgb, dk ? 0.42 : 0.24));
      c.globalAlpha = e;
      c.strokeStyle = g;
      c.beginPath();
      c.ellipse(x, y, r, r * 0.86, 0, -1.25, 1.25);
      c.stroke();
    });
    if (!this.rdust) this.rdust = Array.from({ length: 38 }, () => ({ x: R(), y: R() * 2 - 1, v: 0.0008 + R() * 0.0024, s: 0.35 + R() * R() * 1.1, ph: R() * T2 }));
    c.fillStyle = css(dk ? mix(base, [255, 255, 255], 0.6) : base, 1);
    this.rdust.forEach((d) => {
      d.x += d.v * k * (1 + e);
      if (d.x > 1) {
        d.x = 0;
        d.y = R() * 2 - 1;
      }
      const q = d.y * 1.15;
      c.globalAlpha = Math.min(1, e * (0.55 + 0.45 * Math.sin(this.t * 0.09 + d.ph * 2)) * Math.min(1, d.x * 8) * (1 - d.x));
      c.beginPath();
      c.arc(x + Math.cos(q) * d.x * rad * 0.8, y + Math.sin(q) * d.x * rad * 0.7, Math.max(0.5, (d.s * h) / 26), 0, T2);
      c.fill();
    });
    if (!bar) return;
    c.globalAlpha = Math.min(1, e * (dk ? 0.9 : 0.6));
    c.drawImage(acGlowSprite(dk ? mix(base, [255, 255, 255], 0.5) : base, true), x - h * 0.16, y - h * 0.7, h * 0.9, h * 1.4);
    const bw = Math.max(2, h * 0.075);
    c.globalAlpha = Math.min(1, 0.4 + e);
    c.fillStyle = dk ? "rgb(255,255,255)" : css(mix(base, [0, 0, 0], 0.12), 1);
    c.beginPath();
    if (c.roundRect) c.roundRect(x - bw / 2, y - h * 0.54, bw, h * 1.08, bw / 2);
    else c.rect(x - bw / 2, y - h * 0.54, bw, h * 1.08);
    c.fill();
  };

  // ---------- the finale: a long hot run ends in a firework of the light's own things ----------
  const SHOW = {
    light: ["mote"], gold: ["leaf", "scroll"], aurora: ["silk"], firebird: ["plume"], cosmos: ["star", "gal"],
    sakura: ["petal"], stars: ["sun", "astro"], fireflies: ["fly", "fern"], embers: ["spark", "ash"], snow: ["flake"], ink: ["wisp"], pen: ["flourish", "bead"],
  };
  LQ.wakeDragon = function (r, h) {
    this.dragonAt = performance.now();
    this.dragon = { x: r.r, y: r.t + h * 0.4, h, t: 0, T: 74, st: this.sty() };
    const want = SHOW[this.dragon.st] || [];
    // borrow the style's own birth rules a few times and throw the results out as a fan
    const had = new Set(this.parts);
    this.scr = 99;
    this.scr2 = {};
    this._show = true;
    for (let i = 0; i < 16; i++) this.spawn({ l: r.r - h * 0.4, r: r.r + h * 0.4, t: r.t }, h, i % 3 === 0);
    this._show = false;
    let j = 0;
    this.parts.forEach((p) => {
      if (had.has(p) || !Number.isFinite(p.vx)) return;
      const grows = want.indexOf(p.kind) !== 0 && /scroll|astro|fern|flourish|bough|frost|enso|silk|gal/.test(p.kind);
      if (grows) {
        if (this.crowd) {
          p.x = r.r + h * (0.7 + R() * 3.6);
          p.y = r.t + h * 0.7;
          p.s *= 0.62;
          if (p.tall) p.tall *= 0.45;
          if (p.up) p.up = 1;
          p.vx = (0.3 + R() * 0.5) * (h / 26);
          p.life *= 0.6;
          p.ahead = true;
        } else p.x += (R() - 0.3) * h * 5;
        return;
      }
      // with text above, the finale is thrown forward along the line instead of up over the words
      const q = this.crowd ? -0.42 + 1.1 * ((j++ * 0.618) % 1) : -Math.PI * (0.06 + 0.88 * ((j++ * 0.618) % 1));
      if (this.crowd) {
        p.x = r.r + h * 0.2;
        p.ahead = true;
      }
      const v = (1.6 + R() * 2.6) * Math.min(2.2, h / 20);
      p.vx = Math.cos(q) * v;
      p.vy = Math.sin(q) * v * 0.9;
    });
  };
  LQ.drawDragon = function (k, add) {
    const F = this.dragon;
    F.t += k;
    const u = F.t / F.T;
    if (u >= 1) return void (this.dragon = null);
    const c = this.ctx;
    const S = AC_LIGHT[F.st] || AC_LIGHT.light;
    const base = this.dark ? S.d : S.c;
    const o = 1 - Math.pow(1 - u, 3);
    c.globalCompositeOperation = add;
    const cr = this.crowd;
    this.glow(base, F.x + (cr ? F.h * 2.5 : 0), F.y, F.h * (1.5 + o * (cr ? 2.5 : 5)), (1 - u) * (this.dark ? 0.5 : 0.28), false);
    [1, 0.72].forEach((m, i) => {
      const r = F.h * 7.5 * o * m;
      c.globalAlpha = Math.pow(1 - u, 1.6) * (i ? 0.35 : 0.8);
      c.strokeStyle = css(base, 1);
      c.lineWidth = Math.max(0.6, F.h * 0.09 * (1 - u));
      c.beginPath();
      if (cr) c.arc(F.x, F.y, r, -0.36, 0.7);
      else c.arc(F.x, F.y, r, Math.PI * 1.02, Math.PI * 1.98);
      c.stroke();
    });
    c.globalAlpha = 1;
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

const AC_STAGES = [
  { id: "r_gold", light: "gold", ru: "Тронный зал", en: "Throne room", dot: "#E2B04A" },
  { id: "r_firebird", light: "firebird", ru: "Жар-птица", en: "Firebird", dot: "#E8383F" },
  { id: "r_cosmos", light: "cosmos", ru: "Галактика", en: "Galaxy", dot: "#8A5CFF" },
  { id: "r_aurora", light: "aurora", ru: "Полярная ночь", en: "Polar night", dot: "#4FE0B8" },
];
const acIsStage = (id) => AC_STAGES.some((x) => x.id === id);
class AcStage {
  constructor() {
    this.S = {};
    this.t = 0;
    this.ring = [];
    this.flash = 0;
    // sparks, leaves and plumes come from the writing light's own workshop
    const fx = (this.fx = Object.create(AcLight.prototype));
    Object.assign(fx, { inkDark: true, dark: true, t: 0, last: 0, lastKey: 0, energy: 0, heat: 0, level: 0, parts: [], rib: [], late: [], reduce: { matches: false } });
    fx.styleFn = () => this.light;
    fx.lookFn = () => "beam";
    fx.caret = () => null;
  }
  beat(v) {
    this.hit = Math.max(this.hit || 0, v);
  }
  // lv: 16 levels 0..1, low to high; k: time in 1/60 s
  draw(c, W, H, k, lv, id, big) {
    const st = AC_STAGES.find((x) => x.id === id) || AC_STAGES[0];
    this.light = st.light;
    if (this.id !== id || this.W !== W || this.H !== H) {
      if (this.id !== id) this.fx.parts = [];
      this.S = {};
      this.id = id;
      this.W = W;
      this.H = H;
    }
    this.t += k;
    this.big = big;
    const hit = this.hit || 0;
    this.hit = 0;
    this.flash = Math.max(hit, this.flash * Math.pow(0.9, k));
    if (hit) this.ring.push({ r: 0, a: hit });
    this.ring = this.ring.filter((q) => (q.r += 0.022 * k) < 1.15);
    this.sum = lv.reduce((a, b) => a + b, 0) / 16;
    c.save();
    c.globalAlpha = 1;
    c.globalCompositeOperation = "source-over";
    this[st.id](c, W, H, k, lv, hit);
    c.restore();
  }
  level(lv, f) {
    const x = Math.max(0, Math.min(1, f)) * 15;
    const i = Math.floor(x);
    const a = lv[i];
    return a + (lv[Math.min(15, i + 1)] - a) * (x - i);
  }
  sparks(c, k) {
    const f = this.fx;
    f.ctx = c;
    f.W = this.W;
    f.H = this.H;
    f.t += k;
    let n = 0;
    c.save();
    for (const p of f.parts) {
      p.age += k;
      const u = p.age / p.life;
      if (u >= 1 || !Number.isFinite(p.x)) continue;
      f.parts[n++] = p;
      const a = Math.min(1, p.age / 5) * (u < 0.4 ? 1 : Math.pow(1 - (u - 0.4) / 0.6, 1.4));
      const [fx, fy] = f.flow(p.x, p.y);
      c.globalCompositeOperation = "lighter";
      f.drawRoyal(p, u, a, k, fx, fy, "lighter");
    }
    f.parts.length = n;
    c.restore();
  }
  glow(c, rgb, x, y, rx, ry, a) {
    if (a <= 0.004) return;
    c.globalAlpha = Math.min(1, a);
    c.drawImage(acGlowSprite(rgb, false), x - rx, y - ry, rx * 2, ry * 2);
  }

  r_gold(c, W, H, k, lv, hit) {
    const n = this.big ? 27 : 13;
    const S = this.S;
    if (!S.h) {
      S.h = new Float32Array(n);
      S.v = new Float32Array(n);
      S.coin = Array.from({ length: n }, () => ({ y: 0, v: 0, a: Math.random() * 6, w: 0 }));
    }
    const base = H * 0.76;
    const gap = (W * 0.9) / n;
    const w = gap * 0.6;
    c.globalCompositeOperation = "lighter";
    this.glow(c, [214, 140, 40], W / 2, base - H * 0.12, W * 0.6, H * 0.6, 0.12 + this.sum * 0.4 + this.flash * 0.16);
    c.globalAlpha = 1;
    c.globalCompositeOperation = "source-over";
    const top = [];
    for (let i = 0; i < n; i++) {
      // the bass stands in the middle, like a throne, and the high notes to its sides
      const m = Math.abs(i - (n - 1) / 2) / ((n - 1) / 2);
      const want = (0.05 + this.level(lv, m * 0.94) * (0.98 - m * 0.22)) * H * 0.54;
      for (let q = 0; q < 2; q++) {
        S.v[i] += (want - S.h[i]) * 0.09 * (k / 2);
        S.v[i] *= Math.pow(0.86, k / 2);
        S.h[i] += S.v[i] * (k / 2);
      }
      const h = Math.max(H * 0.03, S.h[i]);
      const x = W / 2 + (i - (n - 1) / 2) * gap;
      const y = base - h;
      top.push([x, y]);
      const g = c.createLinearGradient(x - w / 2, 0, x + w / 2, 0);
      g.addColorStop(0, "#5a3208");
      g.addColorStop(0.24, "#d99a34");
      g.addColorStop(0.42, "#fff0b8");
      g.addColorStop(0.62, "#d08c28");
      g.addColorStop(1, "#442404");
      c.fillStyle = g;
      c.fillRect(x - w * 0.36, y, w * 0.72, h);
      if (this.big) {
        c.fillStyle = "rgba(70,36,4,0.42)";
        for (const q of [-0.2, 0, 0.2]) c.fillRect(x + w * q - w * 0.025, y + w * 0.34, w * 0.05, Math.max(0, h - w * 0.62));
      }
      c.fillStyle = g;
      c.fillRect(x - w * 0.5, y - w * 0.12, w, w * 0.2);
      c.fillRect(x - w * 0.43, y + w * 0.12, w * 0.86, w * 0.11);
      c.fillRect(x - w * 0.5, base - w * 0.2, w, w * 0.2);
      if (this.big && h > w * 0.6) {
        // two small volutes under the capital
        c.strokeStyle = "#ffdf92";
        c.lineWidth = Math.max(0.6, w * 0.055);
        for (const e of [-1, 1]) {
          c.beginPath();
          c.arc(x + e * w * 0.36, y + w * 0.32, w * 0.13, 0, 5);
          c.stroke();
        }
      }
      // the coin on top: thrown by the column, pulled back by its weight
      const C = S.coin[i];
      const r = w * 0.34;
      C.v += 0.16 * (H / 360) * k;
      C.y += C.v * k;
      const rest = -h - w * 0.14 - r * 0.24;
      if (C.y > rest) {
        C.y = rest;
        const kick = Math.max(0, S.v[i]) * 1.5;
        if (kick > 0.35) {
          C.v = -Math.min(kick, H * 0.026);
          C.w = 0.12 + Math.random() * 0.25;
        } else {
          C.v *= -0.32;
          C.w *= 0.6;
        }
      }
      C.a += C.w * k;
      const air = rest - C.y > r * 0.5;
      const f = air ? Math.abs(Math.cos(C.a)) : 0.24;
      const cy = base + C.y;
      const cg = c.createLinearGradient(x - r, cy - r, x + r, cy + r);
      cg.addColorStop(0, "#fff6cf");
      cg.addColorStop(0.5, "#f0bc4e");
      cg.addColorStop(1, "#9a6010");
      c.fillStyle = cg;
      c.beginPath();
      c.ellipse(x, cy, r, Math.max(r * 0.14, r * f), 0, 0, 6.2832);
      c.fill();
      if (air && f > 0.35) {
        c.strokeStyle = "rgba(120,70,8,0.7)";
        c.lineWidth = r * 0.12;
        c.beginPath();
        c.ellipse(x, cy, r * 0.66, r * 0.66 * f, 0, 0, 6.2832);
        c.stroke();
      }
      if (air && f > 0.93) {
        c.globalCompositeOperation = "lighter";
        this.glow(c, [255, 224, 140], x, cy, r * 3, r * 3, 0.7);
        c.globalAlpha = 1;
        c.globalCompositeOperation = "source-over";
      }
    }
    if (hit && this.fx.parts.length < 90) {
      const h = this.big ? H * 0.075 : H * 0.12;
      for (let j = 0; j < (this.big ? 4 : 1); j++) {
        const q = top[Math.floor(Math.random() * n)];
        this.fx.spawn({ l: q[0] - w, r: q[0] + w, t: q[1] - h }, h, false);
      }
    }
    this.sparks(c, k);
    // polished black floor: the hall above it, upside down and fading
    const d = c.canvas;
    const sx = d.width / W;
    c.save();
    c.globalAlpha = 0.34;
    c.translate(0, base * 2);
    c.scale(1, -1);
    c.drawImage(d, 0, (2 * base - H) * sx, d.width, (H - base) * sx, 0, 2 * base - H, W, H - base);
    c.restore();
    c.globalAlpha = 1;
    c.globalCompositeOperation = "destination-out";
    const g = c.createLinearGradient(0, base, 0, H);
    g.addColorStop(0, "rgba(0,0,0,0)");
    g.addColorStop(1, "rgba(0,0,0,1)");
    c.fillStyle = g;
    c.fillRect(0, base, W, H - base);
  }

  r_aurora(c, W, H, k, lv, hit) {
    const n = this.big ? 72 : 36;
    const S = this.S;
    if (!S.y) {
      S.y = [0, 1, 2].map(() => new Float32Array(n));
      S.v = [0, 1, 2].map(() => new Float32Array(n));
      S.star = Array.from({ length: this.big ? 90 : 14 }, () => [Math.random() * W, Math.random() * H * 0.62, 0.4 + Math.random() * 0.9, Math.random() * 6]);
    }
    const water = H * 0.74;
    const hi = (lv[11] + lv[12] + lv[13] + lv[14]) / 4;
    c.fillStyle = "rgb(236,244,255)";
    S.star.forEach(([x, y, s, p]) => {
      c.globalAlpha = Math.min(1, 0.25 + 0.5 * Math.abs(Math.sin(this.t * 0.02 + p)) * (0.4 + hi * 1.4));
      c.fillRect(x, y, s, s);
    });
    const cur = AcLight.prototype.royalSprites.curtain;
    const C = [[[70, 255, 170], [90, 240, 220]], [[60, 214, 230], [110, 150, 255]], [[150, 120, 255], [232, 110, 240]]];
    c.globalCompositeOperation = "lighter";
    for (let L = 2; L >= 0; L--) {
      const y = S.y[L];
      const v = S.v[L];
      // the hem of the curtain is a string: its neighbours pull every point, the music plucks it
      for (let q = 0; q < 2; q++) {
        for (let i = 0; i < n; i++) {
          const l = y[Math.max(0, i - 1)];
          const r = y[Math.min(n - 1, i + 1)];
          const f = (i / (n - 1) + L * 0.21) % 1;
          v[i] += ((l + r - 2 * y[i]) * 0.17 - y[i] * 0.006 + this.level(lv, f) * Math.sin(this.t * (0.05 + L * 0.013) + i * 0.23 + L * 2) * 0.034) * (k / 2);
          v[i] *= Math.pow(0.982, k / 2);
        }
        for (let i = 0; i < n; i++) y[i] += v[i] * (k / 2);
      }
      const seg = W / (n - 1);
      for (let i = 0; i < n; i++) {
        const f = i / (n - 1);
        const a = this.level(lv, (f + L * 0.21) % 1);
        const fold = 0.5 + 0.5 * Math.sin(i * 0.62 - this.t * 0.034 + L * 1.7 + y[i] * 3);
        const foot = H * (0.6 - L * 0.07) + y[i] * H * 0.13 + Math.sin(f * 5 + L) * H * 0.03;
        const tall = H * (0.2 + 0.44 * a + 0.1 * fold) * (1 + this.flash * 0.18);
        const m = Math.round((0.5 + 0.5 * Math.sin(f * 4 + L + this.t * 0.006)) * 5) / 5;
        const rgb = [0, 1, 2].map((j) => Math.round(C[L][0][j] + (C[L][1][j] - C[L][0][j]) * m));
        c.globalAlpha = Math.min(1, (0.05 + 0.5 * a + 0.12 * fold) * (0.35 + 0.65 * fold) * (0.6 + 0.4 * Math.sin(f * 3.14)));
        c.drawImage(cur(rgb), i * seg - seg * 2.2, foot - tall, seg * 4.4, tall);
      }
    }
    if (hit && this.fx.parts.length < 60) {
      const h = H * 0.07;
      const x = W * (0.15 + Math.random() * 0.7);
      for (let j = 0; j < 3; j++) this.fx.spawn({ l: x - h, r: x + h, t: H * 0.42 }, h, false);
    }
    this.sparks(c, k);
    // far hills, and the water with its slow ripples
    c.globalCompositeOperation = "source-over";
    c.globalAlpha = 1;
    c.fillStyle = "#05070c";
    c.beginPath();
    c.moveTo(0, water);
    for (let x = 0; x <= W; x += W / 60) c.lineTo(x, water - H * (0.035 + 0.03 * Math.sin((x / W) * 9 + 1) + 0.018 * Math.sin((x / W) * 23)));
    c.lineTo(W, water);
    c.fill();
    const d = c.canvas;
    const sx = d.width / W;
    const rows = this.big ? 26 : 8;
    const dh = (H - water) / rows;
    c.fillStyle = "#04060a";
    c.fillRect(0, water, W, H - water);
    for (let i = 0; i < rows; i++) {
      const src = water - (i + 1) * dh * 1.9;
      const off = Math.sin(this.t * 0.05 + i * 0.9) * (1 + i * 0.35) * (W / 900) * (1.2 + this.sum * 5);
      c.globalAlpha = 0.5 * (1 - i / rows);
      if (src > 0) c.drawImage(d, 0, src * sx, d.width, dh * 1.9 * sx, off, water + i * dh, W, dh + 0.6);
    }
  }

  r_firebird(c, W, H, k, lv, hit) {
    const n = this.big ? 17 : 9;
    const S = this.S;
    if (!S.l) {
      S.l = new Float32Array(n);
      S.v = new Float32Array(n);
      S.a = new Float32Array(n);
      S.w = new Float32Array(n);
      S.bob = [0, 0];
    }
    const bx = W / 2;
    S.bob[1] += (-S.bob[0] * 0.06 - hit * H * 0.012) * k;
    S.bob[1] *= Math.pow(0.88, k);
    S.bob[0] += S.bob[1] * k;
    const y0 = H * 0.86 + S.bob[0];
    c.globalCompositeOperation = "lighter";
    this.glow(c, [255, 96, 40], bx, y0 - H * 0.3, H * 1.05, H * 0.8, 0.12 + this.sum * 0.45 + this.flash * 0.18);
    const pl = AcLight.prototype.royalSprites.plume;
    // the outer plumes first, the tall middle ones in front
    const order = Array.from({ length: n }, (_, i) => i).sort((p, q) => Math.abs(q - (n - 1) / 2) - Math.abs(p - (n - 1) / 2));
    order.forEach((i) => {
      const f = i / (n - 1);
      const m = Math.abs(f - 0.5) * 2;
      const a = this.level(lv, m * 0.95);
      S.v[i] += (0.5 + a * 0.5 - S.l[i]) * 0.075 * k;
      S.v[i] *= Math.pow(0.84, k);
      S.l[i] += S.v[i] * k;
      // each plume swings on its own quill; a loud note pushes its neighbours aside
      const push = (lv[Math.min(15, Math.floor(m * 14) + 1)] - a) * 0.16 * (f < 0.5 ? -1 : 1);
      S.w[i] += ((push - S.a[i]) * 0.05 + Math.sin(this.t * 0.03 + i) * 0.0006) * k;
      S.w[i] *= Math.pow(0.93, k);
      S.a[i] += S.w[i] * k;
      const L = H * 0.86 * S.l[i] * (1 - m * 0.12);
      const w = L * (this.big ? 0.42 : 0.52);
      c.save();
      c.translate(bx, y0 - H * 0.05);
      c.rotate((f - 0.5) * 2.75 + S.a[i]);
      c.globalCompositeOperation = "source-over";
      c.globalAlpha = 0.92;
      c.drawImage(pl(true, 1, 2), -w / 2, -L, w, L * 1.03);
      c.globalCompositeOperation = "lighter";
      this.glow(c, [255, 190, 90], 0, -L * 0.83, w * 0.5, w * 0.5, a * 0.75);
      c.restore();
    });
    // the bird itself, turned to the side, with a crest that nods to the beat
    const s = H * 0.13;
    c.save();
    c.translate(bx, y0);
    c.globalCompositeOperation = "lighter";
    this.glow(c, [255, 200, 110], 0, -s * 0.5, s * 2, s * 2, 0.5 + this.flash * 0.3);
    c.globalCompositeOperation = "source-over";
    c.globalAlpha = 1;
    const g = c.createLinearGradient(-s, -s * 1.8, s * 0.6, s * 0.8);
    g.addColorStop(0, "#fff0b4");
    g.addColorStop(0.35, "#ffb03c");
    g.addColorStop(0.7, "#ec4a24");
    g.addColorStop(1, "#8c1230");
    c.fillStyle = g;
    c.beginPath();
    c.moveTo(-s * 0.62, -s * 1.86);
    c.bezierCurveTo(-s * 0.2, -s * 1.95, -s * 0.05, -s * 1.5, -s * 0.18, -s * 1.12);
    c.bezierCurveTo(-s * 0.2, -s * 0.8, s * 0.7, -s * 0.75, s * 0.78, -s * 0.02);
    c.bezierCurveTo(s * 0.74, s * 0.6, -s * 0.32, s * 0.72, -s * 0.66, s * 0.1);
    c.bezierCurveTo(-s * 0.86, -s * 0.4, -s * 0.44, -s * 0.86, -s * 0.5, -s * 1.2);
    c.bezierCurveTo(-s * 0.54, -s * 1.36, -s * 0.78, -s * 1.34, -s * 0.84, -s * 1.52);
    c.bezierCurveTo(-s * 0.88, -s * 1.72, -s * 0.78, -s * 1.84, -s * 0.62, -s * 1.86);
    c.fill();
    c.fillStyle = "#ffe08a";
    c.beginPath();
    c.moveTo(-s * 0.84, -s * 1.68);
    c.lineTo(-s * 1.2, -s * 1.5);
    c.lineTo(-s * 0.82, -s * 1.48);
    c.fill();
    c.fillStyle = "#3a0a14";
    c.beginPath();
    c.arc(-s * 0.6, -s * 1.62, s * 0.07, 0, 6.2832);
    c.fill();
    c.strokeStyle = "rgba(255,232,160,0.75)";
    c.lineWidth = s * 0.035;
    for (let j = 0; j < 5; j++) {
      c.beginPath();
      c.arc(s * (0.1 + j * 0.05), -s * (0.1 - j * 0.03), s * (0.2 + j * 0.1), 0.2, 2.2);
      c.stroke();
    }
    for (let j = 0; j < 3; j++) {
      const q = -0.5 + j * 0.42 + S.bob[1] * 0.12 + Math.sin(this.t * 0.05 + j) * 0.05;
      const x = -s * 0.5 + Math.sin(q) * s * 0.75;
      const y = -s * 1.8 - Math.cos(q) * s * 0.62;
      c.strokeStyle = "#ffcf6a";
      c.beginPath();
      c.moveTo(-s * 0.5, -s * 1.8);
      c.quadraticCurveTo(-s * 0.46, -s * 2.05, x, y);
      c.stroke();
      c.fillStyle = "#39c6c0";
      c.beginPath();
      c.arc(x, y, s * 0.1, 0, 6.2832);
      c.fill();
      c.stroke();
    }
    c.restore();
    if ((hit || Math.random() < this.sum * 0.25 * k) && this.fx.parts.length < 110) {
      const i = Math.floor(Math.random() * n);
      const q = (i / (n - 1) - 0.5) * 2.75 + S.a[i];
      const L = H * 0.74 * S.l[i];
      const h = H * (this.big ? 0.055 : 0.1);
      const x = bx + Math.sin(q) * L;
      const y = y0 - Math.cos(q) * L;
      for (let j = 0; j < (hit ? 5 : 1); j++) this.fx.add({ st: "firebird", kind: "spark", x, y, vx: Math.sin(q) * (0.6 + Math.random() * 2), vy: -Math.cos(q) * (0.6 + Math.random() * 2), s: h * (0.06 + Math.random() * 0.05), spin: (Math.random() - 0.5) * 0.12, life: 50 + Math.random() * 50 });
    }
    this.sparks(c, k);
  }

  r_cosmos(c, W, H, k, lv, hit) {
    const S = this.S;
    if (!S.p) {
      let s = 9;
      const rnd = () => ((s = (s * 16807) % 2147483647) / 2147483647);
      S.p = Array.from({ length: this.big ? 1500 : 260 }, (_, i) => {
        const r = 0.05 + 0.95 * Math.pow(rnd(), 0.75);
        return { r, a: (i % 3) * 2.0944 + r * 5.2 + (rnd() - 0.5) * (1.1 - r * 0.5), z: 0, v: 0, s: 0.5 + rnd() * rnd() * 1.6, j: rnd() - 0.5, q: rnd() };
      });
      S.sp = 1;
    }
    const cx = W / 2;
    const cy = H * 0.56;
    const Rm = Math.min(W * 0.46, H * 1.05);
    S.sp += (1 + this.sum * 5 + this.flash * 2 - S.sp) * 0.05 * k;
    const bass = (lv[0] + lv[1] + lv[2]) / 3;
    c.globalCompositeOperation = "lighter";
    this.glow(c, [90, 60, 220], cx, cy, Rm * 1.1, Rm * 0.62, 0.2 + this.sum * 0.3);
    this.glow(c, [214, 90, 220], cx, cy, Rm * 0.55, Rm * 0.36, 0.16 + bass * 0.5);
    const u = Math.max(0.6, H / 330);
    S.p.forEach((p) => {
      // inner stars circle faster, as they do in the sky
      p.a += (0.0042 * S.sp * k) / Math.sqrt(p.r + 0.06);
      const l = this.level(lv, p.r * 0.96);
      let push = 0;
      for (const q of this.ring) {
        const d = p.r - q.r;
        if (d < 0.02 && d > -0.14) push += q.a * (1 + d / 0.14);
      }
      p.v += (l * (0.35 + 0.65 * Math.abs(Math.sin(p.a * 1.5 + p.r * 9))) + push * 0.5 - p.z) * 0.075 * k;
      p.v *= Math.pow(0.86, k);
      p.z += p.v * k;
      const x = cx + Math.cos(p.a) * p.r * Rm;
      const y = cy + Math.sin(p.a) * p.r * Rm * 0.4 - p.z * H * 0.3 * (1 - p.r * 0.35) + p.j * H * 0.03;
      const near = 0.65 + 0.35 * Math.sin(p.a);
      const hot = Math.max(0, Math.min(1, p.z * 1.3 + push));
      const f = p.r;
      const rgb = f < 0.3 ? [255, 226 - f * 120, 214 + f * 100] : f < 0.62 ? [214 - f * 60, 150, 255] : [110, 150 + p.q * 60, 255];
      const s = p.s * u * (0.7 + near * 0.6 + hot * 0.9);
      c.globalAlpha = Math.min(1, (0.3 + 0.7 * hot) * near * (1.15 - f * 0.4));
      c.fillStyle = "rgb(" + rgb.map((v) => Math.round(v + (255 - v) * hot * 0.5)).join(",") + ")";
      if (s < 1.7) c.fillRect(x - s / 2, y - s / 2, s, s);
      else {
        c.beginPath();
        c.arc(x, y, s * 0.56, 0, 6.2832);
        c.fill();
      }
      if (hot > 0.5 && p.q > 0.9) this.glow(c, [200, 170, 255], x, y, s * 5, s * 5, hot * 0.5);
    });
    this.glow(c, [255, 236, 214], cx, cy - bass * H * 0.05, Rm * (0.1 + bass * 0.09), Rm * (0.075 + bass * 0.07), 0.95);
    this.ring.forEach((q) => {
      c.globalAlpha = q.a * Math.max(0, 1 - q.r) * 0.5;
      c.strokeStyle = "rgb(214,196,255)";
      c.lineWidth = 1.4 * u;
      c.beginPath();
      c.ellipse(cx, cy, q.r * Rm, q.r * Rm * 0.4, 0, 0, 6.2832);
      c.stroke();
    });
    if (hit && this.fx.parts.length < 40) {
      const h = H * 0.08;
      if (Math.random() < 0.5) this.fx.add({ st: "cosmos", kind: "meteor", x: W * Math.random() * 0.5, y: H * (0.15 + Math.random() * 0.2), vx: 5 * u, vy: 0.6 * u, s: 1.7 * u, life: 60 });
      this.fx.spawn({ l: cx - h, r: cx + h, t: cy - h }, h, false);
    }
    this.sparks(c, k);
  }
}

window.AlchemyLight = { AcLight, AC_LIGHT, AC_PENS, AcStage, AC_STAGES };
})();
