// The pocket watch that comes out of the light / dark switch: 12h on its face is night, 6h is day.
// The case and hands are models (public/models); the dial, sun, moon, sparks and glass shine are drawn here.
import type { BufferGeometry, Material, Mesh, Object3D, Texture } from 'three';
import { makeBurst, type Burst } from './theme-burst';

/** ms from show() until the watch is in place; the page starts turning then. */
export const WATCH_IN = 600;
/** ms the page takes to turn once round the dial; the hands turn slowly with it. */
export const SPIN = 1400;
/** ms the watch takes to go back into the button. */
export const WATCH_OUT = 540;

export interface ThemeWatch {
  /**
   * Flies out of (fromX, fromY) to the middle of the window while the hands turn to the new time.
   * Returns where the dial's centre will be (client px): the new theme spreads from there. Null if it cannot draw.
   */
  show(toDark: boolean, fromX: number, fromY: number): { x: number; y: number } | null;
  /** The page has just started turning: the hands and effects take their beat from here, however long it took to start. */
  sync(): void;
  /** Flies back to where it came from and hides; resolves when gone. The effects round it finish on their own. */
  leave(): Promise<void>;
  /** Gone at once (tab hidden, page change). Safe to call at any time, also twice. */
  hide(): void;
  dispose(): void;
}

const FLIGHT = 520; // ms from the button to the middle
const HANDS_FROM = WATCH_IN; // the hands set off with the page
const HANDS_TO = WATCH_IN + SPIN;
const TURNS = 2; // the minute hand: fewer than a real clock's six, so that it turns slowly
// The case model, in dial radii: bezel radius CASE, and from -CASE at the bottom to 2.21 at the top of the bow.
const CASE = 1.239;
const DROP = (2.211 - CASE) / 2; // the dial hangs this far under the middle of the whole watch
const HALF = 2; // half of the canvas, in dial radii: the watch and some air for its sway and the sparks

const clamp = (v: number) => Math.min(1, Math.max(0, v));
const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
const outCubic = (t: number) => 1 - (1 - t) ** 3;
const outBack = (t: number, s = 1.25) => 1 + (s + 1) * (t - 1) ** 3 + s * (t - 1) ** 2;
const inOut = (t: number) => (t < 0.5 ? 4 * t * t * t : 1 - (-2 * t + 2) ** 3 / 2);
const smooth = (a: number, b: number, v: number) => {
  const t = clamp((v - a) / (b - a));
  return t * t * (3 - 2 * t);
};
/** When the page and the hands hit their mark, as a share of SPIN (theme-spin in theme-toggle.css has the same beat). */
const HIT = 0.74;
/** Share of the way the hands have gone: drawn back first, then ever faster into the mark, past it and ringing back. */
const handsAt = (t: number) => {
  if (t < 0.2) return -0.07 * Math.sin((t / 0.2) * (Math.PI / 2));
  if (t < HIT) return lerp(-0.07, 1.05, ((t - 0.2) / (HIT - 0.2)) ** 2.6);
  const after = (t - HIT) / (1 - HIT);
  return 1 + 0.05 * Math.cos(after * Math.PI * 2.5) * (1 - after);
};

const SWEEP_F = `
  uniform float at; varying vec2 vUv;
  void main(){
    vec2 p = vUv * 2.0 - 1.0;
    float r = length(p);
    float inside = 1.0 - smoothstep(0.955, 0.99, r);
    float d = dot(p, vec2(0.819, -0.574)) - at;
    float band = exp(-d * d / 0.018) * 0.17 + exp(-pow(d - 0.30, 2.0) / 0.002) * 0.11;
    // What stays of the domed glass: a thin crescent of sky at the upper left.
    float rim = smoothstep(0.70, 0.93, r) * pow(max(0.0, dot(p / max(r, 0.001), vec2(-0.6, 0.8))), 5.0) * 0.16;
    gl_FragColor = vec4(1.0, 0.95, 0.86, (band + rim) * inside);
  }`;
const UV_V = 'varying vec2 vUv; void main(){ vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }';

const SPARK_V = `
  attribute vec3 vel; attribute float seed; uniform float age; uniform float size; varying float vA; varying float vS;
  void main(){
    float t = max(0.0, age - seed * 0.09);
    float life = 0.45 + seed * 0.5;
    vA = step(0.001, t) * (1.0 - smoothstep(life * 0.35, life, t));
    vS = seed;
    vec3 p = position + vel * (1.0 - exp(-5.0 * t)) / 5.0;
    p.y -= t * t * 0.45;
    gl_PointSize = size * (0.45 + seed) * (1.0 - 0.45 * clamp(t / life, 0.0, 1.0));
    gl_Position = projectionMatrix * modelViewMatrix * vec4(p, 1.0);
  }`;
const SPARK_F = `
  varying float vA; varying float vS;
  void main(){
    vec2 p = (gl_PointCoord - 0.5) * 2.0;
    float core = 1.0 - smoothstep(0.08, 0.42, length(p));
    float star = max(0.0, 1.0 - abs(p.x) * 9.0 - abs(p.y)) + max(0.0, 1.0 - abs(p.y) * 9.0 - abs(p.x));
    float halo = (1.0 - smoothstep(0.0, 1.0, length(p))) * 0.35;
    float a = clamp(core + star + halo, 0.0, 1.0) * vA;
    if (a < 0.01) discard;
    gl_FragColor = vec4(mix(vec3(0.93, 0.62, 0.13), vec3(1.0, 0.97, 0.82), core), a);
  }`;

type Ctx = CanvasRenderingContext2D;

function canvas(doc: Document, size: number) {
  const el = doc.createElement('canvas');
  el.width = el.height = size;
  return [el, el.getContext('2d')!] as const;
}

/**
 * The dial's two pictures: its colours, and (green = roughness, blue = metalness) which parts are gold,
 * so the print catches the light like applied metal on enamel.
 */
function drawDial(doc: Document) {
  const N = 1024;
  const R = N / 2;
  const [face, c] = canvas(doc, N);
  const [metal, m] = canvas(doc, N);
  for (const g of [c, m]) g.translate(R, R);

  const enamel = c.createRadialGradient(-R * 0.25, -R * 0.3, 0, 0, 0, R);
  enamel.addColorStop(0, '#27488f');
  enamel.addColorStop(0.55, '#142a63');
  enamel.addColorStop(1, '#060d29');
  c.fillStyle = enamel;
  c.fillRect(-R, -R, N, N);
  m.fillStyle = 'rgb(0,125,0)';
  m.fillRect(-R, -R, N, N);

  // Guilloché: rose-engine waves in the middle, a fine sunburst under the numerals.
  c.lineWidth = 1.3;
  c.strokeStyle = 'rgba(150,185,255,0.13)';
  for (let k = 0; k < 24; k++) {
    const r = R * (0.075 + k * 0.0205);
    c.beginPath();
    for (let i = 0; i <= 720; i++) {
      const a = (i / 720) * Math.PI * 2;
      const rr = r * (1 + 0.028 * Math.sin(a * 24 + k * 0.55));
      c.lineTo(Math.cos(a) * rr, Math.sin(a) * rr);
    }
    c.stroke();
  }
  c.strokeStyle = 'rgba(160,190,255,0.055)';
  for (let i = 0; i < 288; i++) {
    const a = (i / 288) * Math.PI * 2;
    c.beginPath();
    c.moveTo(Math.cos(a) * R * 0.59, Math.sin(a) * R * 0.59);
    c.lineTo(Math.cos(a) * R * 0.885, Math.sin(a) * R * 0.885);
    c.stroke();
  }

  const gold = c.createLinearGradient(-R, -R, R, R);
  for (const [at, colour] of [[0, '#fff0bd'], [0.3, '#e3b457'], [0.5, '#fbe29a'], [0.72, '#cf9a3e'], [1, '#f6d589']] as const) gold.addColorStop(at, colour);
  /** Draws the same shape on both pictures, in gold. */
  const gilt = (draw: (g: Ctx) => void) => {
    for (const [g, ink] of [[c, gold], [m, 'rgb(0,80,215)']] as const) {
      g.save();
      g.fillStyle = g.strokeStyle = ink;
      draw(g);
      g.restore();
    }
  };
  const ring = (r: number, width: number) =>
    gilt((g) => {
      g.lineWidth = width;
      g.beginPath();
      g.arc(0, 0, R * r, 0, Math.PI * 2);
      g.stroke();
    });
  ring(0.972, 5);
  ring(0.945, 2);
  ring(0.888, 2);
  ring(0.585, 2.5);
  ring(0.565, 1);
  for (let i = 0; i < 60; i++) {
    gilt((g) => {
      g.rotate((i / 60) * Math.PI * 2);
      if (i % 5) g.fillRect(-1.6, -R * 0.94, 3.2, R * 0.032);
      else g.fillRect(-4.5, -R * 0.943, 9, R * 0.048);
    });
  }
  for (let h = 0; h < 12; h++) {
    const a = (h / 12) * Math.PI * 2;
    const main = h % 6 === 0;
    gilt((g) => {
      g.textAlign = 'center';
      g.textBaseline = 'alphabetic';
      g.font = `bold ${main ? 138 : h % 3 === 0 ? 100 : 82}px "Bodoni MT", Didot, "Playfair Display", "Times New Roman", serif`;
      const text = String(h || 12);
      const box = g.measureText(text); // centred on the ink, whatever the font's metrics are
      g.shadowColor = 'rgba(0,0,8,0.55)';
      g.shadowBlur = 8;
      g.shadowOffsetY = 4;
      g.translate(Math.sin(a) * R * 0.735, -Math.cos(a) * R * 0.735 + (box.actualBoundingBoxAscent - box.actualBoundingBoxDescent) / 2);
      g.fillText(text, 0, 0);
    });
  }
  // Small lozenges half way between the numerals.
  for (let h = 0; h < 12; h++) {
    gilt((g) => {
      g.rotate(((h + 0.5) / 12) * Math.PI * 2);
      g.translate(0, -R * 0.735);
      g.beginPath();
      g.moveTo(0, -13);
      g.lineTo(5, 0);
      g.lineTo(0, 13);
      g.lineTo(-5, 0);
      g.fill();
    });
  }
  return [face, metal] as const;
}

const star = (g: Ctx, x: number, y: number, r: number) => {
  g.beginPath();
  for (let i = 0; i < 8; i++) {
    const a = (i / 8) * Math.PI * 2;
    const rr = i % 2 ? r * 0.26 : r;
    g.lineTo(x + Math.sin(a) * rr, y - Math.cos(a) * rr);
  }
  g.fill();
};

function drawSun(doc: Document) {
  const [el, g] = canvas(doc, 256);
  g.translate(128, 128);
  const fill = g.createRadialGradient(-12, -14, 4, 0, 0, 110);
  fill.addColorStop(0, '#fff6cf');
  fill.addColorStop(0.35, '#ffd55e');
  fill.addColorStop(1, '#e08a1e');
  g.fillStyle = fill;
  for (let i = 0; i < 16; i++) {
    const long = i % 2 === 0;
    g.save();
    g.rotate((i / 16) * Math.PI * 2);
    g.beginPath();
    g.moveTo(-9, -54);
    g.lineTo(0, long ? -114 : -88);
    g.lineTo(9, -54);
    g.fill();
    g.restore();
  }
  g.beginPath();
  g.arc(0, 0, 49, 0, Math.PI * 2);
  g.fill();
  g.strokeStyle = 'rgba(140,76,8,0.55)';
  g.lineWidth = 3;
  g.beginPath();
  g.arc(0, 0, 39, 0, Math.PI * 2);
  g.stroke();
  return el;
}

function drawMoon(doc: Document) {
  const [el, g] = canvas(doc, 256);
  const [cut, k] = canvas(doc, 256);
  const fill = k.createLinearGradient(50, 70, 170, 200);
  fill.addColorStop(0, '#ffffff');
  fill.addColorStop(1, '#a9bce6');
  k.fillStyle = fill;
  k.beginPath();
  k.arc(118, 134, 78, 0, Math.PI * 2);
  k.fill();
  k.globalCompositeOperation = 'destination-out';
  k.beginPath();
  k.arc(154, 110, 68, 0, Math.PI * 2);
  k.fill();
  g.drawImage(cut, 0, 0);
  g.fillStyle = '#ffe9a8';
  star(g, 178, 92, 27);
  star(g, 222, 144, 17);
  star(g, 186, 178, 11);
  star(g, 46, 56, 14);
  return el;
}

function drawGlow(doc: Document, rgb: string) {
  const [el, g] = canvas(doc, 128);
  const fill = g.createRadialGradient(64, 64, 0, 64, 64, 64);
  fill.addColorStop(0, `rgba(${rgb},0.75)`);
  fill.addColorStop(0.45, `rgba(${rgb},0.28)`);
  fill.addColorStop(1, `rgba(${rgb},0)`);
  g.fillStyle = fill;
  g.fillRect(0, 0, 128, 128);
  return el;
}

/** Loads the models and builds the hidden overlay (`div.theme-watch` on the body). Rejects without WebGL. */
export async function themeWatch(doc: Document): Promise<ThemeWatch> {
  const view = doc.defaultView!;
  const [T, { GLTFLoader }, { MeshoptDecoder }, { RoomEnvironment }] = await Promise.all([
    import('three'),
    import('three/examples/jsm/loaders/GLTFLoader.js'),
    import('three/examples/jsm/libs/meshopt_decoder.module.js'),
    import('three/examples/jsm/environments/RoomEnvironment.js'),
  ]);
  const renderer = new T.WebGLRenderer({ antialias: true, alpha: true });
  const loader = new GLTFLoader().setMeshoptDecoder(MeshoptDecoder);
  const load = (name: string) => loader.loadAsync(new URL(`models/${name}`, doc.baseURI).href);
  const [caseFile, handsFile] = await Promise.all([load('dong-ho.glb'), load('kim.glb')]).catch((error) => {
    renderer.dispose();
    throw error;
  });

  const dpr = Math.min(view.devicePixelRatio || 1, 2);
  renderer.setPixelRatio(dpr);
  renderer.toneMapping = T.NeutralToneMapping; // keeps the gold warm and the enamel navy
  const scene = new T.Scene();
  const pmrem = new T.PMREMGenerator(renderer);
  const room = new RoomEnvironment();
  const env = pmrem.fromScene(room, 0.04);
  room.dispose();
  pmrem.dispose();
  scene.environment = env.texture;
  scene.environmentIntensity = 0.9;
  const key = new T.DirectionalLight(0xffdfa8, 1.7);
  key.position.set(-2.5, 3, 4);
  const rim = new T.DirectionalLight(0x8fb6ff, 2.6);
  rim.position.set(4, -1.5, 1.2);
  scene.add(key, rim);

  const FOV = 20;
  const camera = new T.PerspectiveCamera(FOV, 1, 1, 60);
  camera.position.z = HALF / Math.tan((FOV * Math.PI) / 360);

  const textures: Texture[] = [];
  const texture = (el: HTMLCanvasElement, colour = true) => {
    const t = new T.CanvasTexture(el);
    if (colour) t.colorSpace = T.SRGBColorSpace;
    t.anisotropy = renderer.capabilities.getMaxAnisotropy();
    textures.push(t);
    return t;
  };

  const watch = new T.Group(); // everything that turns together
  scene.add(watch);

  // --- the case ---
  const goldSkins: Material[] = [];
  const gild = (root: Object3D, colour: number, roughness: number) => {
    root.traverse((o) => {
      const mesh = o as Mesh;
      if (!mesh.isMesh) return;
      const old = mesh.material as import('three').MeshStandardMaterial;
      // The gold is ours; the models' surface detail (normals, crevice shading in the vertex colours) stays.
      mesh.material = new T.MeshStandardMaterial({ color: colour, metalness: 1, roughness, normalMap: old.normalMap, aoMap: old.aoMap, vertexColors: old.vertexColors });
      goldSkins.push(old);
    });
  };
  gild(caseFile.scene, 0xf0bd62, 0.24);
  watch.add(caseFile.scene);

  // --- the dial ---
  const [face, metal] = drawDial(doc);
  const faceMap = texture(face);
  const metalMap = texture(metal, false);
  const dial = new T.Mesh(
    new T.CircleGeometry(1, 128),
    new T.MeshStandardMaterial({
      map: faceMap,
      roughnessMap: metalMap,
      metalnessMap: metalMap,
      roughness: 1,
      metalness: 1,
      // its own envMap: scene.environment ignores envMapIntensity, and at full strength the enamel turns milky
      envMap: env.texture,
      envMapIntensity: 0.14,
      emissive: 0xffffff,
      emissiveMap: faceMap,
      emissiveIntensity: 0.3, // the print stays legible however the metal happens to reflect
    }),
  );
  dial.position.z = 0.004;
  watch.add(dial);

  const flat = (el: HTMLCanvasElement, size: number, x: number, z: number, extra: object = {}) => {
    const mesh = new T.Mesh(new T.PlaneGeometry(size, size), new T.MeshBasicMaterial({ map: texture(el), transparent: true, depthWrite: false, toneMapped: false, ...extra }));
    mesh.position.set(x, 0, z);
    watch.add(mesh);
    return mesh;
  };
  const sunGlow = flat(drawGlow(doc, '255,190,70'), 0.78, 0.38, 0.006, { blending: T.AdditiveBlending });
  const moonGlow = flat(drawGlow(doc, '120,165,255'), 0.78, -0.38, 0.006, { blending: T.AdditiveBlending });
  const sun = flat(drawSun(doc), 0.42, 0.38, 0.008);
  const moon = flat(drawMoon(doc), 0.42, -0.38, 0.008);

  // --- the hands ---
  const shade = new T.MeshBasicMaterial({ color: 0x000312, transparent: true, opacity: 0.42, depthWrite: false });
  const hand = (name: string, length: number, z: number) => {
    const source = handsFile.scene.getObjectByName(name);
    if (!source) throw new Error(`kim.glb has no node "${name}"`);
    const model = source.clone();
    model.position.set(0, 0, 0);
    gild(model, 0xffd487, 0.2);
    model.traverse((o) => {
      const mesh = o as Mesh;
      if (mesh.isMesh) Object.assign(mesh.material as object, { emissive: new T.Color(0x3a2604) });
    });
    const pivot = new T.Group();
    pivot.scale.set(length, length, length);
    // Lift it so its back sits at z, whatever its thickness.
    pivot.position.z = z - new T.Box3().setFromObject(model).min.z * length;
    pivot.add(model);
    // Its shadow on the enamel: the same shape, flattened and offset away from the key light.
    const shadow = source.clone();
    shadow.position.set(0, 0, 0);
    shadow.traverse((o) => {
      const mesh = o as Mesh;
      if (mesh.isMesh) mesh.material = shade;
    });
    const under = new T.Group();
    under.scale.set(length, length, 0.001);
    under.position.set(0.024, -0.032, 0.012);
    under.add(shadow);
    watch.add(under, pivot);
    return {
      pivot,
      turn: (angle: number) => (pivot.rotation.z = under.rotation.z = -angle), // clockwise from 12
      top: () => new T.Box3().setFromObject(pivot).max.z,
    };
  };
  const LONG = 0.86; // the minute hand reaches the minute track
  const hour = hand('gio', LONG * 0.62, 0.028);
  const minute = hand('phut', LONG, hour.top() + 0.008); // any closer and the two hubs z-fight
  const boss = new T.Mesh(new T.SphereGeometry(0.068, 32, 16, 0, Math.PI * 2, 0, Math.PI / 2), new T.MeshStandardMaterial({ color: 0xffd27c, metalness: 1, roughness: 0.16 }));
  boss.rotation.x = Math.PI / 2;
  boss.scale.y = 0.75;
  boss.position.z = minute.top();
  watch.add(boss);
  // A smear behind the racing minute hand, so it reads as speed and not as flicker.
  const smears = [0.2, 0.12, 0.06].map((opacity) => {
    const model = handsFile.scene.getObjectByName('phut')!.clone();
    const material = new T.MeshBasicMaterial({ color: 0xffd487, transparent: true, opacity, depthWrite: false });
    model.position.set(0, 0, 0);
    model.traverse((o) => {
      const mesh = o as Mesh;
      if (mesh.isMesh) mesh.material = material;
    });
    model.scale.multiplyScalar(LONG);
    const pivot = new T.Group();
    pivot.position.z = minute.pivot.position.z - 0.004;
    pivot.add(model);
    watch.add(pivot);
    return { pivot, material, opacity };
  });

  // --- glass shine and sparks ---
  const at = { value: -2 };
  const glass = new T.Mesh(new T.PlaneGeometry(2, 2), new T.ShaderMaterial({ vertexShader: UV_V, fragmentShader: SWEEP_F, uniforms: { at }, transparent: true, depthWrite: false }));
  glass.position.z = boss.position.z + 0.06;
  watch.add(glass);

  const COUNT = 54;
  const from = new Float32Array(COUNT * 3), vel = new Float32Array(COUNT * 3), seed = new Float32Array(COUNT);
  const sparkGeo = new T.BufferGeometry();
  sparkGeo.setAttribute('position', new T.BufferAttribute(from, 3));
  sparkGeo.setAttribute('vel', new T.BufferAttribute(vel, 3));
  sparkGeo.setAttribute('seed', new T.BufferAttribute(seed, 1));
  const age = { value: 0 };
  const sparkSize = { value: 16 };
  const sparks = new T.Points(sparkGeo, new T.ShaderMaterial({ vertexShader: SPARK_V, fragmentShader: SPARK_F, uniforms: { age, size: sparkSize }, transparent: true, depthWrite: false, depthTest: false }));
  sparks.frustumCulled = false;
  watch.add(sparks);
  /** Where this show's sparks start: the two hand tips, then all around the rim. */
  const scatter = (hourAngle: number) => {
    for (let i = 0; i < COUNT; i++) {
      const tip = i < 26;
      const a = i < 14 ? 0 : tip ? hourAngle : Math.random() * Math.PI * 2;
      const r = i < 14 ? 0.84 : tip ? 0.62 : CASE - 0.05;
      const out = tip ? a + (Math.random() - 0.5) * 3.4 : a + (Math.random() - 0.5) * 0.7;
      const speed = tip ? 0.6 + Math.random() * 1.9 : 1 + Math.random() * 1.8;
      from.set([Math.sin(a) * r, Math.cos(a) * r, 0.22], i * 3);
      vel.set([Math.sin(out) * speed, Math.cos(out) * speed, Math.random() * 0.5], i * 3);
      seed[i] = Math.random();
    }
    for (const name of ['position', 'vel', 'seed']) sparkGeo.getAttribute(name).needsUpdate = true;
  };

  // --- the overlay ---
  const root = doc.createElement('div');
  root.className = 'theme-watch';
  root.setAttribute('aria-hidden', 'true');
  root.style.cssText = 'position:fixed;left:0;top:0;z-index:950;pointer-events:none;display:none;will-change:transform,opacity';
  // A soft shadow for light pages and a warm halo for dark ones; both fade out well inside the square.
  const halo = doc.createElement('i');
  halo.style.cssText =
    `position:absolute;inset:${(DROP / (2 * HALF)) * 100}% 0 ${(-DROP / (2 * HALF)) * 100}%;background:` + // centred on the dial
    'radial-gradient(closest-side,#ffc65a00 46%,#ffc65a3d 62%,#ffc65a10 79%,#ffc65a00 97%),' +
    'radial-gradient(closest-side at 50% 54%,#050a2299 0,#050a2274 52%,#050a2224 70%,#050a2200 88%)';
  const screen = renderer.domElement;
  screen.style.cssText = 'position:absolute;left:0;top:0;width:100%;height:100%';
  root.append(halo, screen);
  doc.body.append(root);

  let side = 0;
  /** The canvas is HALF dial radii to each side. Returns the case's width on screen; with the bow it is 1.4 times as tall. */
  const size = () => {
    const across = Math.min(0.58 * Math.min(view.innerWidth, view.innerHeight), 440);
    const next = Math.round((across * HALF) / CASE);
    if (next === side) return across;
    side = next;
    renderer.setSize(side, side, false);
    root.style.width = root.style.height = `${side}px`;
    sparkSize.value = side * dpr * 0.03;
    return across;
  };

  let raf = 0;
  let timer: ReturnType<typeof setTimeout> | undefined;
  let started = 0;
  let leaving = 0;
  let gone: (() => void) | undefined;
  let leaveDone: Promise<void> | undefined;
  let dead = false;
  let dark = false;
  let small = 0.1;
  let dx = 0, dy = 0;

  const frame = (now: number) => {
    const t = Math.max(0, now - started);
    const p = clamp(t / FLIGHT);
    const out = leaving ? clamp((now - leaving) / WATCH_OUT) : 0;
    const back = inOut(out);

    // The flight: an arc (sideways leads, the drop follows), growing past its size and settling.
    const x = dx * (out ? back : 1 - outCubic(p));
    const y = dy * (out ? back : 1 - inOut(clamp(p * 1.1)));
    const grown = lerp(small, 1, smooth(0, 1, p)) + Math.sin(clamp((p - 0.55) / 0.45) * Math.PI) * 0.055;
    const scale = out ? lerp(grown, small, back) : grown;
    const landed = t - (HANDS_FROM + SPIN * HIT);
    const punch = out || landed < 0 ? 0 : Math.sin(clamp(landed / 240) * Math.PI) * 0.13; // the blow when it all lands
    root.style.transform = `translate3d(${x}px,${y}px,0) scale(${Math.max(small, scale) + punch})`;
    root.style.opacity = String(Math.min(clamp(t / 110), 1 - smooth(0.9, 1, out)));
    halo.style.opacity = String(smooth(0.25, 1, p) * (1 - smooth(0, 0.45, out)));

    // One full turn on the way out of the button, a slow sway while it shows, a half turn going back.
    const settle = smooth(500, 1100, t);
    const idle = (t - 500) / 1000;
    watch.rotation.y = -(1 - outBack(clamp(t / (FLIGHT + 120)), 0.7)) * Math.PI * 2 + Math.sin(idle * 1.7) * 0.11 * settle + inOut(out) * Math.PI * 2;
    watch.rotation.x = (1 - outCubic(p)) * 0.5 - 0.06 + Math.sin(idle * 2.3 + 1) * 0.035 * settle - out * 0.3;
    const shake = landed > 0 ? Math.sin(landed / 17) * 0.07 * (1 - clamp(landed / 320)) : 0;
    watch.rotation.z = (1 - outCubic(p)) * -0.35 * Math.sign(dx || 1) + shake;
    watch.position.y = -DROP; // the bow and crown stand above the dial

    // The hands: from the old time to the new one.
    const u = clamp((t - HANDS_FROM) / (HANDS_TO - HANDS_FROM));
    const v = handsAt(u);
    const hourAngle = (dark ? Math.PI : 0) + v * Math.PI;
    const minuteAngle = v * TURNS * Math.PI * 2;
    hour.turn(hourAngle);
    minute.turn(minuteAngle);
    const speed = (handsAt(u) - handsAt(clamp(u - 16 / (HANDS_TO - HANDS_FROM)))) * TURNS * Math.PI * 2; // radians in the last frame
    smears.forEach((s, i) => {
      s.pivot.rotation.z = -(minuteAngle - Math.min(speed, 1.2) * (i + 1) * 0.34);
      s.material.opacity = s.opacity * clamp(speed * 2.5);
      s.pivot.visible = speed > 0.04;
    });

    // Day gives way to night (or back) with the hands: the one in charge lights up and grows.
    const night = dark ? smooth(0.15, 0.85, v) : 1 - smooth(0.15, 0.85, v);
    const pulse = 1 + Math.sin(t / 260) * 0.035;
    for (const [icon, glow, level] of [[moon, moonGlow, night], [sun, sunGlow, 1 - night]] as const) {
      icon.material.opacity = 0.3 + 0.7 * level;
      icon.scale.setScalar((0.82 + 0.3 * level) * (level > 0.5 ? pulse : 1));
      glow.material.opacity = level * level;
      glow.scale.setScalar(0.7 + 0.3 * level * pulse);
    }
    sun.rotation.z = -t / 2600;

    // When the hands land: a shine across the glass and the gold, and a few sparks.
    at.value = out ? lerp(1.7, -1.7, out) : lerp(-1.7, 1.9, inOut(clamp(landed / 720)));
    age.value = out ? 0 : Math.max(0, landed / 1000);
    sparks.visible = !out && landed > 0 && landed < 1100;
    scene.environmentRotation.set(0, lerp(-0.7, 0.1, outCubic(clamp(t / 1500))), 0); // the gold keeps its brightest side
    boss.scale.setScalar(1 + Math.sin(clamp(landed / 260) * Math.PI) * 0.3);
    boss.scale.y *= 0.75;

    renderer.render(scene, camera);
    if (out >= 1) hide();
    else raf = view.requestAnimationFrame(frame);
  };

  function hide() {
    view.cancelAnimationFrame(raf);
    clearTimeout(timer);
    root.style.display = 'none';
    leaving = 0;
    leaveDone = undefined;
    const done = gone;
    gone = undefined;
    done?.();
  }

  const lost = (e: Event) => {
    e.preventDefault();
    dead = true;
    hide();
  };
  screen.addEventListener('webglcontextlost', lost);

  // Compile and upload now, while nothing is on screen, so the first press doesn't stutter.
  size();
  hour.turn(0);
  await renderer.compileAsync(scene, camera); // without blocking the page
  renderer.render(scene, camera);

  let burst: Burst | undefined;
  try {
    burst = makeBurst(T, doc, { turn: WATCH_IN / 1000, wind: (WATCH_IN + SPIN * 0.2) / 1000, hit: (WATCH_IN + SPIN * HIT) / 1000 });
  } catch (error) {
    console.error(error); // the watch works without its effects
  }
  /** Everything off at once, the effects too (leave() keeps them going). */
  const halt = () => {
    hide();
    burst?.stop();
  };

  return {
    show(toDark, fromX, fromY) {
      hide();
      const x = view.innerWidth / 2;
      const y = view.innerHeight / 2;
      if (dead) return null;
      const across = size();
      // Watch and bow together are centred, so the dial is below the middle of the window.
      const dialY = y + (DROP * side) / (2 * HALF);
      dark = toDark;
      small = 34 / across;
      dx = fromX - x;
      dy = fromY - y;
      root.style.left = `${x - side / 2}px`;
      root.style.top = `${y - side / 2}px`;
      root.style.display = 'block';
      scatter(dark ? 0 : Math.PI);
      started = view.performance.now();
      frame(started);
      burst?.play(dark, x, dialY, across / 2);
      return { x, y: dialY };
    },
    sync() {
      started = view.performance.now() - WATCH_IN;
      burst?.sync();
    },
    leave() {
      if (root.style.display === 'none') return Promise.resolve();
      return (leaveDone ??= new Promise<void>((done) => {
        gone = done;
        leaving = view.performance.now();
        timer = setTimeout(hide, WATCH_OUT + 250); // frames may stop coming (hidden tab)
      }));
    },
    hide: halt,
    dispose() {
      halt();
      burst?.dispose();
      burst = undefined;
      if (dead && !root.isConnected) return;
      dead = true;
      screen.removeEventListener('webglcontextlost', lost);
      root.remove();
      const materials = new Set<Material>([...goldSkins, shade]);
      const geometries = new Set<BufferGeometry>();
      for (const tree of [scene, caseFile.scene, handsFile.scene]) {
        tree.traverse((o) => {
          const mesh = o as Mesh;
          if (mesh.geometry) geometries.add(mesh.geometry);
          if (mesh.material) for (const m of [mesh.material].flat()) materials.add(m);
        });
      }
      for (const m of materials) {
        for (const value of Object.values(m)) if ((value as Texture | null)?.isTexture) textures.push(value as Texture);
        m.dispose();
      }
      for (const g of geometries) g.dispose();
      for (const t of textures) t.dispose();
      env.dispose();
      renderer.dispose();
      renderer.forceContextLoss();
    },
  };
}
