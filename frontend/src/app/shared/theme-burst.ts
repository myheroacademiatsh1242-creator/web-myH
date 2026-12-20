// The effects round the pocket watch, on one full-screen WebGL canvas, in four beats: gold drawn into the watch,
// streaks turning with the page, the blow (flash, rings, gears, sparks and a giant dial for a shockwave), then
// shooting stars and constellations at night or sun rays and drifting dust by day.
// All motion is worked out in the shaders from one clock, so a frame costs the main thread next to nothing.
import type { Texture } from 'three';

export interface BurstTimes {
  /** Seconds from play(): the page starts turning, is fully wound back, hits its mark. */
  turn: number;
  wind: number;
  hit: number;
}

export interface Burst {
  /** (x, y) is the dial's centre and radius the case's, in client px. */
  play(toDark: boolean, x: number, y: number, radius: number): void;
  /** The page has just started turning: carry on from that beat. */
  sync(): void;
  stop(): void;
  dispose(): void;
}

const AFTER = 1.6; // s the effects take to die away after the blow

// Each particle: who it is (kind), which link of its tail (lag), and four random numbers.
const POINT_V = `
  attribute vec4 a; attribute float kind; attribute float lag;
  uniform float t, turn, wind, hit, R, D, dpr, night, draw, fade; uniform vec4 box;
  varying float vA, vKind, vRot, vMix;
  vec2 dir(float g){ return vec2(cos(g), sin(g)); }
  void main(){
    vec2 p = vec2(0.0); float size = 0.0; float alpha = 0.0; vRot = 0.0;
    if (kind < 0.5) {          // drawn into the watch
      float tl = t - lag * 0.02, from = a.z * 0.45;
      float k = clamp((tl - from) / (wind - from), 0.0, 1.0);
      p = dir(a.x - k * k * 3.2) * mix(R + a.y * D * 0.75, R * 0.55, k * k * k);
      alpha = step(from, tl) * (1.0 - step(wind, tl)) * smoothstep(0.0, 0.25, k) * (1.0 - lag / 6.0);
      size = (8.0 + a.w * 13.0) * (1.0 - lag / 8.0);
    } else if (kind < 1.5) {   // streaks turning with the page
      float k = clamp((t - lag * 0.011 - turn) / (hit - turn), 0.0, 1.0);
      float way = k < 0.2 ? -0.07 * sin(k / 0.2 * 1.5708) : mix(-0.07, 1.0, pow((k - 0.2) / 0.8, 2.6));
      p = dir(a.x - way * 6.2832 * (0.65 + a.z * 0.6)) * (R * 1.12 + a.y * a.y * D * 0.8);
      alpha = smoothstep(0.15, 0.55, k) * (1.0 - smoothstep(0.0, 0.3, t - hit)) * (1.0 - lag / 9.0);
      size = (7.0 + a.w * 11.0) * (1.0 - lag / 12.0);
    } else if (kind < 2.5) {   // sparks thrown by the blow
      float s = t - hit - lag * 0.014;
      p = dir(a.x) * (R * 0.85 + a.y * D * 2.6 * (1.0 - exp(-4.0 * max(s, 0.0))) / 4.0);
      p.y -= 260.0 * s * s;
      alpha = step(0.0, s) * (1.0 - smoothstep(0.25, 0.55 + a.z * 0.7, s)) * (1.0 - lag / 5.0);
      size = (4.0 + a.w * 9.0) * (1.0 - lag / 7.0);
    } else if (kind < 3.5) {   // what hangs in the air after: twinkles at night, rising dust by day
      float s = t - hit;
      p = box.xy + a.xy * box.zw + vec2(sin(s * 1.3 + a.z * 6.0) * 16.0, s * (1.0 - night) * (30.0 + a.w * 70.0));
      alpha = smoothstep(0.0, 0.3, s) * (1.0 - smoothstep(0.9, ${(AFTER - 0.1).toFixed(1)}, s)) * (0.55 + 0.45 * sin(s * 9.0 + a.z * 40.0));
      size = 3.0 + a.w * a.w * 14.0;
    } else if (kind < 4.5) {   // gears flung off
      float s = t - hit;
      p = dir(a.x) * (R * 0.8 + D * (0.35 + a.y * 0.8) * (1.0 - exp(-3.0 * max(s, 0.0))) / 1.6);
      p.y -= 420.0 * s * s;
      alpha = step(0.0, s) * (1.0 - smoothstep(0.55, 1.15, s));
      size = 24.0 + a.w * 46.0;
      vRot = s * (4.0 + a.z * 7.0) * (a.w > 0.5 ? 1.0 : -1.0);
    } else if (kind > 5.5) {   // the stars of the constellations, lit as the lines reach them
      p = box.xy + a.xy * box.zw;
      alpha = step(a.z, draw + 0.001) * fade;
      size = 9.0 + a.w * 9.0;
    } else {                   // shooting stars
      float s = t - lag * 0.009 - hit - 0.12 - a.z * 0.55;
      p = box.xy + vec2(0.3 + 0.75 * a.x, 0.7 + 0.3 * a.y) * box.zw + vec2(-0.85, -0.4) * box.z * s;
      alpha = step(0.0, s) * (1.0 - smoothstep(0.3, 0.6, s)) * night * (1.0 - lag / 20.0);
      size = 7.0 * (1.0 - lag / 22.0);
    }
    vA = alpha; vKind = kind; vMix = a.w;
    gl_PointSize = size * dpr;
    gl_Position = projectionMatrix * modelViewMatrix * vec4(p, 0.0, 1.0);
  }`;

// Colours are premultiplied, and cover < 1 lets light add up on a dark page while still showing on a light one.
const POINT_F = `
  uniform float night, cover; uniform sampler2D gear;
  varying float vA, vKind, vRot, vMix;
  void main(){
    if (vA < 0.01) discard;
    vec2 p = (gl_PointCoord - 0.5) * 2.0;
    vec3 c = night > 0.5 ? mix(vec3(0.55, 0.75, 1.0), vec3(1.0, 0.9, 0.62), step(0.55, vMix)) : mix(vec3(0.93, 0.55, 0.06), vec3(1.0, 0.82, 0.3), vMix);
    float a;
    if (vKind > 3.5 && vKind < 4.5) {
      vec2 q = mat2(cos(vRot), -sin(vRot), sin(vRot), cos(vRot)) * p;
      vec4 g = texture2D(gear, q * 0.5 + 0.5);
      a = g.a * vA; c = g.rgb;
      gl_FragColor = vec4(c * a, a);
      return;
    }
    float d = length(p);
    float core = 1.0 - smoothstep(0.1, 0.45, d);
    float star = max(0.0, 1.0 - abs(p.x) * 8.0 - abs(p.y)) + max(0.0, 1.0 - abs(p.y) * 8.0 - abs(p.x));
    a = clamp(core + star + (1.0 - smoothstep(0.0, 1.0, d)) * 0.35, 0.0, 1.0) * vA;
    c = mix(c, vec3(1.0), core * core * 0.7);
    gl_FragColor = vec4(c * a, a * cover);
  }`;

const LIGHT_V = 'varying vec2 vP; void main(){ vP = (modelMatrix * vec4(position, 1.0)).xy; gl_Position = projectionMatrix * viewMatrix * vec4(vP, 0.0, 1.0); }';
const LIGHT_F = `
  uniform float t, turn, wind, hit, R, D, night, cover; varying vec2 vP;
  void main(){
    float d = length(vP), s = t - hit;
    vec3 tint = night > 0.5 ? vec3(0.6, 0.76, 1.0) : vec3(1.0, 0.6, 0.04);
    float a = 0.0, white = 0.0;
    // the watch gathering light while the page winds up and turns
    float charge = smoothstep(0.0, hit, t) * (1.0 - step(hit, t));
    a += exp(-pow(d / (R * 1.5), 2.0)) * charge * 0.55;
    if (s > 0.0) {
      float flash = exp(-s * 8.0);
      float burst = exp(-pow(d / (R * 1.9), 2.0)) + exp(-abs(vP.y) / 5.0) * exp(-abs(vP.x) / (D * 0.55));
      a += burst * flash; white += burst * flash * 0.7;
      for (int i = 0; i < 3; i++) {
        float q = s - float(i) * 0.1;
        if (q <= 0.0) continue;
        float rad = R + D * 1.25 * (1.0 - exp(-3.0 * q));
        float ring = exp(-pow((d - rad) / (3.0 + 26.0 * q), 2.0)) * (1.0 - smoothstep(0.2, 0.8, q)) * (1.0 - float(i) * 0.25);
        a += ring * 0.85; white += ring * 0.4 * (1.0 - smoothstep(0.0, 0.3, q));
      }
      float g = atan(vP.y, vP.x);
      // wider by day: thin light is lost on a pale page
      float rays = pow(max(0.0, sin(g * 13.0 + s * 1.1)), mix(5.5, 8.0, night)) * 0.55 + pow(max(0.0, sin(g * 8.0 - s * 0.8)), mix(10.0, 14.0, night));
      a += rays * smoothstep(R * 0.9, R * 1.7, d) * (1.0 - smoothstep(D * 0.45, D * 1.15, d))
        * smoothstep(0.0, 0.2, s) * (1.0 - smoothstep(0.6, ${(AFTER - 0.2).toFixed(1)}, s)) * (night > 0.5 ? 0.16 : 0.57);
    }
    a = clamp(a, 0.0, 1.0);
    if (a < 0.008) discard;
    vec3 c = mix(tint, vec3(1.0), clamp(white, 0.0, 1.0) * mix(0.35, 1.0, night)); // white would vanish into a light page
    gl_FragColor = vec4(c * a, a * cover);
  }`;

const STARS_V = 'attribute float at; varying float vAt; void main(){ vAt = at; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }';
const STARS_F = `
  uniform float draw, fade; varying float vAt;
  void main(){
    if (vAt > draw) discard;
    float a = fade * 0.75;
    gl_FragColor = vec4(vec3(0.72, 0.85, 1.0) * a, a * 0.7);
  }`;

/** Three star figures, as points in shares of the window (y up): top left, top right, bottom left. */
const FIGURES = [
  [[0.06, 0.66], [0.11, 0.79], [0.17, 0.74], [0.22, 0.86], [0.27, 0.8]],
  [[0.74, 0.84], [0.8, 0.73], [0.86, 0.78], [0.93, 0.66], [0.89, 0.57], [0.8, 0.73]],
  [[0.08, 0.3], [0.14, 0.18], [0.21, 0.24], [0.26, 0.11]],
];

/** A gold gear, drawn once. */
function drawGear(doc: Document) {
  const el = doc.createElement('canvas');
  el.width = el.height = 128;
  const g = el.getContext('2d')!;
  g.translate(64, 64);
  const gold = g.createLinearGradient(-50, -50, 50, 50);
  for (const [at, colour] of [[0, '#fff0bd'], [0.45, '#e0a93f'], [0.6, '#ffe39a'], [1, '#b87d1f']] as const) gold.addColorStop(at, colour);
  g.fillStyle = gold;
  g.beginPath();
  for (let i = 0; i < 48; i++) {
    const a = (i / 48) * Math.PI * 2;
    const r = i % 4 < 2 ? 60 : 46;
    g.lineTo(Math.cos(a) * r, Math.sin(a) * r);
  }
  g.fill();
  g.globalCompositeOperation = 'destination-out';
  for (let i = 0; i < 5; i++) {
    const a = (i / 5) * Math.PI * 2;
    g.beginPath();
    g.arc(Math.cos(a) * 24, Math.sin(a) * 24, 11, 0, Math.PI * 2);
    g.fill();
  }
  g.beginPath();
  g.arc(0, 0, 7, 0, Math.PI * 2);
  g.fill();
  return el;
}

/** The shockwave: the watch's own dial, rings, ticks and hours, in white (tinted by the material). */
function drawGiantDial(doc: Document) {
  const N = 2048;
  const R = N / 2;
  const el = doc.createElement('canvas');
  el.width = el.height = N;
  const g = el.getContext('2d')!;
  g.translate(R, R);
  g.strokeStyle = g.fillStyle = '#fff';
  for (const [r, width] of [[0.985, 10], [0.955, 3], [0.86, 3], [0.6, 5], [0.575, 2]]) {
    g.lineWidth = width;
    g.beginPath();
    g.arc(0, 0, R * r, 0, Math.PI * 2);
    g.stroke();
  }
  for (let i = 0; i < 60; i++) {
    g.save();
    g.rotate((i / 60) * Math.PI * 2);
    if (i % 5) g.fillRect(-2.5, -R * 0.95, 5, R * 0.045);
    else g.fillRect(-9, -R * 0.952, 18, R * 0.08);
    g.restore();
  }
  g.textAlign = 'center';
  g.textBaseline = 'middle';
  g.font = 'bold 150px "Bodoni MT", Didot, "Playfair Display", "Times New Roman", serif';
  for (let h = 0; h < 12; h++) {
    const a = (h / 12) * Math.PI * 2;
    g.fillText(String(h || 12), Math.sin(a) * R * 0.735, -Math.cos(a) * R * 0.735);
  }
  return el;
}

/** Builds the hidden canvas (`canvas.theme-burst` on the body), behind the watch. */
export function makeBurst(T: typeof import('three'), doc: Document, times: BurstTimes): Burst {
  const view = doc.defaultView!;
  const { turn, wind, hit } = times;
  const renderer = new T.WebGLRenderer({ alpha: true, antialias: false, premultipliedAlpha: true });
  const dpr = Math.min(view.devicePixelRatio || 1, 1.5);
  renderer.setPixelRatio(dpr);
  const el = renderer.domElement;
  el.className = 'theme-burst';
  el.setAttribute('aria-hidden', 'true');
  el.style.cssText = 'position:fixed;left:0;top:0;z-index:949;pointer-events:none;display:none';
  doc.body.append(el);

  const scene = new T.Scene();
  const camera = new T.OrthographicCamera(-1, 1, 1, -1, -10, 10);
  const u = {
    t: { value: 0 }, turn: { value: turn }, wind: { value: wind }, hit: { value: hit },
    R: { value: 200 }, D: { value: 800 }, dpr: { value: dpr }, night: { value: 1 }, cover: { value: 0.75 },
    box: { value: new T.Vector4() },
  };
  const textures: Texture[] = [];
  const texture = (canvas: HTMLCanvasElement) => {
    const t = new T.CanvasTexture(canvas);
    textures.push(t);
    return t;
  };
  const premultiplied = { transparent: true, depthWrite: false, depthTest: false, blending: T.CustomBlending, blendSrc: T.OneFactor, blendDst: T.OneMinusSrcAlphaFactor };
  const shader = (vertexShader: string, fragmentShader: string, uniforms: object) => new T.ShaderMaterial({ vertexShader, fragmentShader, uniforms: uniforms as never, ...premultiplied });

  // light (charge, flash, rings, rays), then the giant dial, then the particles
  const light = new T.Mesh(new T.PlaneGeometry(2, 2), shader(LIGHT_V, LIGHT_F, u));
  light.renderOrder = 0;
  const dialMaterial = new T.MeshBasicMaterial({ map: texture(drawGiantDial(doc)), transparent: true, depthWrite: false, depthTest: false, toneMapped: false });
  const dial = new T.Mesh(new T.PlaneGeometry(2, 2), dialMaterial);
  dial.renderOrder = 1;
  scene.add(light, dial);

  const few = view.innerWidth < 761 ? 0.5 : 1; // phones get half
  const list: [kind: number, count: number, links: number][] = [[0, 160, 6], [1, 120, 10], [2, 170, 4], [3, 150, 1], [4, 18, 1], [5, 5, 18]];
  const a: number[] = [], kind: number[] = [], lag: number[] = [];
  for (const [k, count, links] of list) {
    for (let i = 0; i < Math.ceil(count * few); i++) {
      // the flying ones leave in every direction; the rest use a.x as a place across the window
      const own = [k === 3 || k === 5 ? Math.random() : Math.random() * Math.PI * 2, Math.random(), Math.random(), Math.random()];
      for (let j = 0; j < links; j++) {
        a.push(...own);
        kind.push(k);
        lag.push(j);
      }
    }
  }
  const segments = FIGURES.flatMap((f) => f.slice(1).map((to, i) => [f[i], to]));
  segments.forEach((pair, i) => pair.forEach(([x, y], j) => {
    a.push(x, y, (i + j) / segments.length, Math.random());
    kind.push(6);
    lag.push(0);
  }));
  const draw = { value: 0 };
  const fade = { value: 0 };
  const geometry = new T.BufferGeometry();
  geometry.setAttribute('position', new T.Float32BufferAttribute(new Float32Array(kind.length * 3), 3));
  geometry.setAttribute('a', new T.Float32BufferAttribute(a, 4));
  geometry.setAttribute('kind', new T.Float32BufferAttribute(kind, 1));
  geometry.setAttribute('lag', new T.Float32BufferAttribute(lag, 1));
  const points = new T.Points(geometry, shader(POINT_V, POINT_F, { ...u, draw, fade, gear: { value: texture(drawGear(doc)) } }));
  points.frustumCulled = false;
  points.renderOrder = 3;
  scene.add(points);

  // constellations, joined up line by line (night only)
  const lines = new T.BufferGeometry();
  lines.setAttribute('position', new T.BufferAttribute(new Float32Array(segments.length * 6), 3));
  lines.setAttribute('at', new T.Float32BufferAttribute(segments.flatMap((_, i) => [i / segments.length, (i + 1) / segments.length]), 1));
  const figures = new T.LineSegments(lines, shader(STARS_V, STARS_F, { draw, fade }));
  figures.frustumCulled = false;
  figures.renderOrder = 2;
  scene.add(figures);

  let raf = 0;
  let started = 0;

  const stop = () => {
    view.cancelAnimationFrame(raf);
    el.style.display = 'none';
  };
  const frame = (now: number) => {
    const t = Math.max(0, now - started) / 1000;
    const s = t - hit;
    u.t.value = t;
    // the dial bursts out of the watch and grows past the window, turning clockwise
    const grown = 1 - Math.exp(-2.6 * Math.max(0, s));
    dial.visible = s > 0 && s < 1.1;
    dial.scale.setScalar(u.R.value + (u.D.value * 1.3 - u.R.value) * grown);
    dial.rotation.z = -grown * 0.9;
    dialMaterial.opacity = 0.9 * (1 - Math.min(1, Math.max(0, (s - 0.25) / 0.8)));
    draw.value = Math.max(0, (s - 0.1) / 0.6);
    fade.value = u.night.value * (1 - Math.min(1, Math.max(0, (s - 0.95) / (AFTER - 1))));
    renderer.render(scene, camera);
    if (s >= AFTER) stop();
    else raf = view.requestAnimationFrame(frame);
  };

  renderer.compile(scene, camera);

  return {
    play(toDark, x, y, radius) {
      stop();
      const w = view.innerWidth;
      const h = view.innerHeight;
      renderer.setSize(w, h);
      // the origin sits on the dial's centre, y up
      Object.assign(camera, { left: -x, right: w - x, top: y, bottom: y - h });
      camera.updateProjectionMatrix();
      light.position.set(w / 2 - x, y - h / 2, 0);
      light.scale.set(w / 2, h / 2, 1);
      u.R.value = radius;
      u.D.value = Math.hypot(w, h) / 2;
      u.box.value.set(-x, y - h, w, h);
      u.night.value = toDark ? 1 : 0;
      u.cover.value = toDark ? 0.7 : 1;
      dialMaterial.color.set(toDark ? '#ffe2a3' : '#d9961f');
      const at = lines.getAttribute('position');
      segments.forEach((pair, i) => pair.forEach(([px, py], j) => at.setXYZ(i * 2 + j, px * w - x, y - h + py * h, 0)));
      at.needsUpdate = true;
      el.style.display = 'block';
      started = view.performance.now();
      frame(started);
    },
    sync() {
      started = view.performance.now() - turn * 1000;
    },
    stop,
    dispose() {
      stop();
      el.remove();
      scene.traverse((o) => {
        const mesh = o as import('three').Mesh;
        mesh.geometry?.dispose();
        if (mesh.material) for (const m of [mesh.material].flat()) m.dispose();
      });
      for (const t of textures) t.dispose();
      renderer.dispose();
      renderer.forceContextLoss();
    },
  };
}
