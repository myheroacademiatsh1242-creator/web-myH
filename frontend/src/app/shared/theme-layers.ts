// The world inside the switch, spilling over the page. A stack of procedural layers (canvas textures, conic rays,
// box-shadow stars, gradients), each with its own delay, length and drift, all inside the .theme-bloom sheet.
// Going dark is dusk: a warm horizon band sinks, stars arrive in three layers, two aurora ribbons sweep the top.
// Going light is sunrise: two fans of rays turn, warm haze and a rising glow, lens ghosts on a line from the button, mist drifts.
// Everything is decorative; it is built inside the view transition, so the circle reveals it. Styles: src/theme-toggle.css.

function rng(seed: number) {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}
const smooth = (t: number) => t * t * (3 - 2 * t);
const mix = (a: number, b: number, t: number) => a + (b - a) * t;

/** Smooth 1D value noise, 0..1. */
function noise1(r: () => number) {
  const v = Array.from({ length: 256 }, r);
  return (x: number) => {
    const i = Math.floor(x);
    return mix(v[i & 255], v[(i + 1) & 255], smooth(x - i));
  };
}

/** Fractal 2D value noise, 0..1, wrapping at 32 cells. */
function fbm2(r: () => number) {
  const v = Array.from({ length: 1024 }, r);
  const at = (x: number, y: number) => v[((y & 31) << 5) | (x & 31)];
  const one = (x: number, y: number) => {
    const ix = Math.floor(x), iy = Math.floor(y), fx = smooth(x - ix), fy = smooth(y - iy);
    return mix(mix(at(ix, iy), at(ix + 1, iy), fx), mix(at(ix, iy + 1), at(ix + 1, iy + 1), fx), fy);
  };
  return (x: number, y: number) => (one(x, y) * 0.5 + one(x * 2.1, y * 2.1) * 0.27 + one(x * 4.3, y * 4.3) * 0.15 + one(x * 8.7, y * 8.7) * 0.08);
}

// ---- Textures: drawn once per kind and copied, so a switch never pays twice. ----
const cache = new Map<string, HTMLCanvasElement>();

function texture(doc: Document, key: string, w: number, h: number, paint: (g: CanvasRenderingContext2D) => void) {
  let base = cache.get(key);
  if (!base) {
    if (/jsdom/i.test(navigator.userAgent)) return null; // its canvas only logs 'not implemented'
    base = doc.createElement('canvas');
    base.width = w;
    base.height = h;
    const g = base.getContext('2d');
    if (!g) return null; // no canvas (a test DOM, say): the layer is simply skipped
    paint(g);
    cache.set(key, base);
  }
  const copy = doc.createElement('canvas');
  copy.width = w;
  copy.height = h;
  copy.getContext('2d')?.drawImage(base, 0, 0);
  return copy;
}

/** One ribbon of aurora: vertical curtains of light, bright along the lower edge, streaked, fading at both ends. */
function aurora(doc: Document, key: string, seed: number, c1: number[], c2: number[]) {
  return texture(doc, key, 800, 200, (g) => {
    const r = rng(seed), wave = noise1(r), tall = noise1(r), power = noise1(r), streak = noise1(r), tint = noise1(r);
    for (let x = 0; x < 800; x++) {
      const u = x / 800;
      const edge = Math.pow(Math.sin(Math.PI * u), 0.8);
      const base = 200 * (0.72 + 0.17 * (wave(u * 2.4 + 3) * 2 - 1) + 0.05 * (wave(u * 9) * 2 - 1));
      const height = 200 * (0.3 + 0.42 * tall(u * 3.1 + 5));
      const a = Math.pow(power(u * 2.7 + 9), 1.4) * edge * (0.45 + 0.55 * streak(u * 130));
      const t = tint(u * 1.7);
      const col = c1.map((v, i) => Math.round(mix(v, c2[i], t))).join(',');
      const grad = g.createLinearGradient(0, base + 12, 0, base - height);
      const lower = 12 / (height + 12);
      grad.addColorStop(0, `rgba(${col},0)`);
      grad.addColorStop(lower, `rgba(${col},${(a * 0.9).toFixed(3)})`);
      grad.addColorStop(lower + (1 - lower) * 0.35, `rgba(${col},${(a * 0.42).toFixed(3)})`);
      grad.addColorStop(1, `rgba(${col},0)`);
      g.fillStyle = grad;
      g.fillRect(x, 0, 1.4, 200);
    }
  });
}

/** A bank of soft mist: fractal noise thresholded into billows, lit from above (cream on top, peach beneath). */
function mist(doc: Document, key: string, seed: number) {
  return texture(doc, key, 256, 128, (g) => {
    const f = fbm2(rng(seed)), img = g.createImageData(256, 128);
    for (let py = 0; py < 128; py++) {
      const v = py / 127;
      const env = Math.pow(Math.sin(Math.PI * v), 0.9);
      for (let px = 0; px < 256; px++) {
        const x = px / 256 * 7, y = v * 3.5;
        const d = f(x, y);
        const a = smooth(Math.min(1, Math.max(0, (d - 0.42) / 0.34))) * env;
        const lit = Math.min(1, Math.max(0, 0.5 + (d - f(x + 0.12, y + 0.2)) * 9));
        const o = (py * 256 + px) * 4;
        img.data[o] = mix(255, 246, lit);
        img.data[o + 1] = mix(248, 214, lit);
        img.data[o + 2] = mix(236, 178, lit);
        img.data[o + 3] = Math.round(a * 255);
      }
    }
    g.putImageData(img, 0, 0);
  });
}

/** Builds the textures the next switch will want while the button is still charging. */
export function warm(doc: Document, dark: boolean) {
  if (dark) {
    aurora(doc, 'a1', 11, [70, 225, 190], [120, 240, 160]);
    aurora(doc, 'a2', 29, [90, 180, 235], [150, 160, 245]);
  } else {
    mist(doc, 'm1', 5);
    mist(doc, 'm2', 17);
  }
}

// ---- Rays and stars as plain CSS strings. ----
/** A conic fan of uneven rays, `colour` being 'r,g,b'. */
function rays(r: () => number, count: number, colour: string, alpha: number, width: number) {
  const stops: string[] = [];
  let at = r() * (360 / count);
  for (let i = 0; i < count; i++) {
    const w = width * (0.5 + r());
    const a = alpha * (0.35 + 0.65 * r());
    const mid = at + w / 2;
    stops.push(`rgba(${colour},0) ${(at).toFixed(1)}deg`, `rgba(${colour},${a.toFixed(3)}) ${mid.toFixed(1)}deg`, `rgba(${colour},0) ${(at + w).toFixed(1)}deg`);
    at += 360 / count * (0.7 + 0.6 * r());
    if (at + w > 358) break;
  }
  return `conic-gradient(from 0deg, ${stops.join(',')}, rgba(${colour},0) 360deg)`;
}

function dots(r: () => number, n: number, w: number, h: number, spread: number, blur: number) {
  const parts: string[] = [];
  for (let i = 0; i < n; i++) {
    const warm = r() < 0.18;
    const c = warm ? '255,231,194' : '236,243,255';
    parts.push(`${(r() * w) | 0}px ${(h * Math.pow(r(), 1.7) * 0.94) | 0}px ${blur}px ${spread}px rgba(${c},${(0.45 + 0.55 * r()).toFixed(2)})`);
  }
  return parts.join(',');
}

/** A thin line of broken light, like sun on a sea: soft dashes of random length. */
function shimmer(r: () => number, length: number, colour: string) {
  const stops: string[] = [];
  let at = 0;
  while (at < length) {
    const len = 8 + r() * 70, gap = 10 + r() * 60, a = 0.35 + 0.65 * r();
    stops.push(`rgba(${colour},0) ${at.toFixed(0)}px`, `rgba(${colour},${a.toFixed(2)}) ${(at + len / 2).toFixed(0)}px`, `rgba(${colour},0) ${(at + len).toFixed(0)}px`);
    at += len + gap;
  }
  return `linear-gradient(90deg, ${stops.join(',')})`;
}

type Vars = Record<string, string | number>;

/** `lean`: a phone, or a machine that dropped frames in an earlier switch: fewer and smaller layers. */
export function fillBloom(bloom: HTMLElement, dark: boolean, x: number, y: number, w: number, h: number, lean = false) {
  const doc = bloom.ownerDocument;
  const small = lean || w < 760;
  const sec = (ms: number) => `${ms}ms`;
  /** One layer: its classes, its timing (begin and length in ms) and any extra variables. */
  const add = (parent: HTMLElement, cls: string, b: number, d: number, vars: Vars = {}, tag = 'div') => {
    const el = doc.createElement(tag);
    el.className = `tfx ${cls}`;
    el.style.setProperty('--b', sec(b));
    el.style.setProperty('--d', sec(d));
    for (const [k, v] of Object.entries(vars)) el.style.setProperty(k, String(v));
    parent.append(el);
    return el;
  };
  const px = (n: number) => `${n.toFixed(1)}px`;
  /** An already-drawn canvas becomes a layer. */
  function tag(el: HTMLElement, cls: string, b: number, d: number, vars: Vars) {
    el.className = `tfx ${cls}`;
    el.style.setProperty('--b', sec(b));
    el.style.setProperty('--d', sec(d));
    for (const [k, v] of Object.entries(vars)) el.style.setProperty(k, String(v));
    bloom.append(el);
  }

  if (dark) {
    const r = rng(7);
    // The moon's last light, at the button.
    add(bloom, 'core', 0, 1000, { '--o': 0.7, '--s0': 0.6, '--s1': 1.5, left: px(x - 110), top: px(y - 110) });

    // Dusk: the warm band sinks, with two broken lines of light on the water below it.
    const horizon = add(bloom, 'horizon', 0, 1600, { '--k': 'tfx-bell', '--o': 0.8, '--ty0': px(h * 0.04), '--ty1': px(h * 0.66), '--e': 'cubic-bezier(.45,.05,.4,1)', height: px(h * 0.36) });
    add(horizon, 'glow', 0, 0, { '--k': 'tfx-none' });
    add(horizon, 'line warm', 0, 1600, { '--k': 'tfx-none', '--tx0': '-6%', '--tx1': '0%', background: shimmer(r, w * 2, '255,226,184') });
    add(horizon, 'line cool', 0, 1600, { '--k': 'tfx-none', '--tx0': '0%', '--tx1': '-9%', background: shimmer(r, w * 2, '170,225,255') });

    // Stars, layer by layer: the far fine ones first, then the middle, then a few bright near ones.
    const n = Math.min(1, (w * h) / (1400 * 800)) * (small ? 0.6 : 1);
    for (const [i, [count, spread, blur, begin, move, tw]] of ([[90, 0, 0, 120, 6, 1.7], [46, 0.5, 0, 340, 14, 1.3], [14, 0.4, 2, 560, 26, 1.9]] as const).entries()) {
      const layer = add(bloom, 'stars', begin, 1500 - begin, { '--k': 'tfx-hold', '--o': 0.95, '--ty0': '0px', '--ty1': px(move) });
      const dot = add(layer, 'dots', 0, 0, { '--tw': `${tw}s` }, 'i');
      dot.style.boxShadow = dots(rng(31 + i), Math.round(count * n), w, h, spread, blur);
    }

    // Aurora: two ribbons across the top, different speeds and directions.
    const a1 = aurora(doc, 'a1', 11, [70, 225, 190], [120, 240, 160]);
    if (a1) tag(a1, 'aurora', 200, 1400, { '--o': 0.62, '--tx0': '-12%', '--tx1': '9%', top: px(-h * 0.03), height: px(h * 0.46) });
    const a2 = !small && aurora(doc, 'a2', 29, [90, 180, 235], [150, 160, 245]);
    if (a2) tag(a2, 'aurora slow', 320, 1280, { '--o': 0.46, '--tx0': '10%', '--tx1': '-11%', top: px(h * 0.02), height: px(h * 0.34) });
    return;
  }

  // Sunrise.
  const R = Math.min(Math.hypot(w, h) * 0.95, 1900);
  add(bloom, 'haze', 0, 1600, { '--o': 0.6, '--s0': 0.85, '--s1': 1.18, '--ox': px(x), '--oy': px(y) });
  add(bloom, 'rise', 0, 1500, { '--o': 0.75, '--ty0': px(h * 0.22), '--ty1': px(0) });
  add(bloom, 'core', 0, 1000, { '--o': 0.6, '--s0': 0.6, '--s1': 1.6, left: px(x - 110), top: px(y - 110) });
  const r = rng(3);
  const fan = (cls: string, b: number, d: number, count: number, colour: string, alpha: number, width: number, turn: number) =>
    add(bloom, `rays ${cls}`, b, d, { '--o': 1, '--r0': '0deg', '--r1': `${turn}deg`, '--e': 'cubic-bezier(.3,.2,.3,1)', left: px(x - R), top: px(y - R), width: px(2 * R), height: px(2 * R), background: rays(r, count, colour, alpha, width) });
  fan('fine', 0, 1500, small ? 14 : 24, '255,214,128', 0.28, 5, 11);
  if (!small) fan('wide', 140, 1400, 12, '255,232,186', 0.2, 12, -17);

  // Lens ghosts along the line from the button through the middle of the page.
  let vx = w / 2 - x, vy = h / 2 - y;
  if (Math.hypot(vx, vy) < 120) [vx, vy] = [-w * 0.3, h * 0.25];
  const ghosts: [number, number, string, string, number][] = [
    [0.32, 74, 'ring', '#ffd27a', 0.34], [0.62, 38, 'disc', '#ffb98a', 0.36], [0.95, 130, 'ring soft', '#ffe3a0', 0.2],
    [1.22, 54, 'hex', '#ffcf8a', 0.3], [1.55, 96, 'disc', '#c4e8de', 0.2], [1.9, 36, 'hex', '#ffd9b0', 0.26],
  ];
  for (const [i, [t, size, kind, colour, o]] of ghosts.slice(0, small ? 3 : 6).entries()) {
    add(bloom, `ghost ${kind}`, 110 + i * 70, 1050, {
      '--o': o, '--c': colour, '--tx0': '0px', '--ty0': '0px', '--tx1': px(vx * 0.07 * t), '--ty1': px(vy * 0.07 * t),
      left: px(x + vx * t - size / 2), top: px(y + vy * t - size / 2), width: px(size), height: px(size),
    });
  }

  // Mist, two banks drifting opposite ways at different heights.
  const m1 = mist(doc, 'm1', 5);
  if (m1) tag(m1, 'mist', 100, 1500, { '--o': 0.16, '--tx0': '-9%', '--tx1': '7%', top: px(h * 0.0), height: px(h * 0.46) });
  const m2 = !small && mist(doc, 'm2', 17);
  if (m2) tag(m2, 'mist low', 260, 1340, { '--o': 0.12, '--tx0': '8%', '--tx1': '-8%', top: px(h * 0.5), height: px(h * 0.46) });

}
