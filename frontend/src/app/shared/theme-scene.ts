// The light / dark switch as a small 3D world (Three.js): a sun and a moon on separate depths, a horizon in front of them, a sky behind.
// Pressing it sets one below the horizon while the other rises. The SVG in theme-toggle.html stays as the fallback and still draws the rim.
// React Bits has no theme switch, so this one is made here. Nothing in it is content; it only shows which theme is on.
import type { Mesh } from 'three';

export interface ThemeState {
  dark(): boolean;
  charging(): boolean;
  /** The button's loops may run (never more than five seconds on their own, WCAG 2.2.2). */
  live(): boolean;
}

const SWAP = 850; // ms, the same as the page reveal in theme-toggle.ts
const ease = (t: number) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);
const clamp = (v: number) => Math.min(1, Math.max(0, v));

// Colours are the ones the SVG used, written as sRGB and output untouched.
const SKY = `
  uniform float m; uniform float time; varying vec2 vUv;
  vec3 stops(vec3 a, vec3 b, vec3 c, float t, float mid){ return t < mid ? mix(a, b, t / mid) : mix(b, c, (t - mid) / (1.0 - mid)); }
  void main(){
    float g = (vUv.x + (1.0 - vUv.y)) * 0.5;
    vec3 day = stops(vec3(1.0, 0.906, 0.741), vec3(0.973, 0.722, 0.525), vec3(0.925, 0.58, 0.412), g, 0.55);
    vec3 night = stops(vec3(0.09, 0.078, 0.29), vec3(0.2, 0.129, 0.541), vec3(0.106, 0.247, 0.627), 1.0 - vUv.y, 0.6);
    vec3 c = mix(day, night, m);
    // Two slow ribbons of aurora, only in the night sky.
    float a1 = 1.0 - smoothstep(0.0, 0.16, abs(vUv.y - (0.62 + 0.1 * sin(vUv.x * 7.0 + time * 0.6))));
    float a2 = 1.0 - smoothstep(0.0, 0.13, abs(vUv.y - (0.45 + 0.08 * sin(vUv.x * 5.0 - time * 0.45 + 1.7))));
    c = mix(c, vec3(0.25, 0.85, 0.82), a1 * 0.4 * m);
    c = mix(c, vec3(0.65, 0.4, 0.96), a2 * 0.32 * m);
    gl_FragColor = vec4(c, 1.0);
  }`;

const HORIZON = `
  uniform float m; varying vec2 vWorld;
  void main(){
    float edge = -6.5 - 5.0 * pow(vWorld.x / 36.0, 2.0); // the same shallow arc as the SVG
    float d = edge - vWorld.y;
    float a = 1.0 - smoothstep(-0.25, 0.25, -d);
    if (a < 0.01) discard;
    float depth = clamp(d / 14.0, 0.0, 1.0);
    vec3 sand = mix(vec3(0.957, 0.749, 0.298), vec3(0.659, 0.396, 0.059), depth);
    vec3 sea = depth < 0.5 ? mix(vec3(0.082, 0.376, 0.769), vec3(0.047, 0.165, 0.471), depth / 0.5) : mix(vec3(0.047, 0.165, 0.471), vec3(0.031, 0.082, 0.282), (depth - 0.5) / 0.5);
    vec3 c = mix(sand, sea, m);
    float rim = 1.0 - smoothstep(0.0, 0.55, d);
    c = mix(c, mix(vec3(1.0, 0.945, 0.659), vec3(0.604, 0.925, 1.0), m), rim);
    c += vec3(0.25, 0.8, 1.0) * m * 0.3 * (1.0 - smoothstep(0.0, 1.8, d)) * (1.0 - rim);
    gl_FragColor = vec4(c, a);
  }`;

const SUN = `
  varying vec3 vN; varying vec3 vP;
  void main(){
    vec3 n = normalize(vN);
    float facing = clamp(n.z, 0.0, 1.0);
    float limb = 1.0 - facing;
    vec3 c = mix(vec3(1.0, 0.898, 0.541), vec3(1.0, 0.737, 0.184), smoothstep(0.0, 0.65, limb));
    c = mix(c, vec3(0.937, 0.518, 0.071), smoothstep(0.55, 1.0, limb));
    // A soft highlight at the upper left, like the SVG's.
    c += vec3(1.0, 0.96, 0.77) * 0.35 * smoothstep(0.55, 0.95, dot(n, normalize(vec3(-0.45, 0.55, 0.7))));
    gl_FragColor = vec4(c, 1.0);
  }`;

const MOON = `
  varying vec3 vN; varying vec3 vObj;
  float h(vec3 p){ return fract(sin(dot(p, vec3(12.9898, 78.233, 37.719))) * 43758.5453); }
  void main(){
    vec3 n = normalize(vN);
    // A second, offset disc takes the light away, which leaves the crescent the SVG draws.
    float lit = smoothstep(0.88, 1.02, length(n.xy - vec2(-0.5, -0.08)));
    vec3 p = normalize(vObj) * 3.2;
    float crater = 0.0;
    for (int i = 0; i < 3; i++){
      vec3 cell = floor(p * (1.0 + float(i)) + float(i) * 7.0);
      vec3 centre = cell + vec3(h(cell), h(cell + 1.3), h(cell + 2.6));
      float d = length(p * (1.0 + float(i)) + float(i) * 7.0 - centre);
      crater += (1.0 - smoothstep(0.1, 0.28, d)) * 0.08;
    }
    vec3 surface = mix(vec3(0.576, 0.671, 0.847), vec3(1.0), clamp(n.x * 0.5 + 0.55, 0.0, 1.0)) - crater;
    vec3 c = mix(vec3(0.2, 0.26, 0.5) * 0.55, surface, lit); // the unlit side only just shows
    float a = mix(0.07, 1.0, lit);
    gl_FragColor = vec4(c, a);
  }`;

const GLOW = `
  uniform vec3 tint; uniform float strength; varying vec2 vUv;
  void main(){
    float r = length(vUv - 0.5) * 2.0;
    float a = (1.0 - smoothstep(0.3, 1.0, r)) * strength;
    gl_FragColor = vec4(tint, a);
  }`;

const STARS_V = `
  attribute float phase; uniform float size; uniform float time; uniform float m; varying float vA;
  void main(){
    vA = m * (0.35 + 0.65 * sin(time * 2.0 + phase));
    gl_PointSize = size * (0.7 + 0.5 * fract(phase));
    gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
  }`;
const STARS_F = `
  varying float vA;
  void main(){
    float r = length(gl_PointCoord - 0.5) * 2.0;
    gl_FragColor = vec4(0.95, 0.965, 1.0, vA * (1.0 - smoothstep(0.5, 1.0, r)));
  }`;
const VERT = 'varying vec2 vUv; varying vec2 vWorld; varying vec3 vN; varying vec3 vObj; void main(){ vUv = uv; vN = normalize(normalMatrix * normal); vObj = position; vWorld = (modelMatrix * vec4(position, 1.0)).xy; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }';

/** Builds the scene inside `button` and returns `poke` (state changed: draw again) and `stop`. */
export async function themeScene(button: HTMLElement, state: ThemeState) {
  const T = await import('three');
  const renderer = new T.WebGLRenderer({ antialias: true });
  renderer.setPixelRatio(Math.min(devicePixelRatio, 2));
  const canvas = renderer.domElement;
  canvas.setAttribute('aria-hidden', 'true');
  canvas.className = 'th-scene';
  button.insertBefore(canvas, button.firstChild);

  const scene = new T.Scene();
  const DIST = 85;
  const camera = new T.PerspectiveCamera((2 * Math.atan(18 / DIST) * 180) / Math.PI, 2, 10, 400);
  camera.position.z = DIST;

  const shader = (frag: string, uniforms: Record<string, { value: unknown }> = {}, extra: object = {}) =>
    new T.ShaderMaterial({ vertexShader: VERT, fragmentShader: frag, uniforms, ...extra });

  const m = { value: 0 }; // 0 day … 1 night, shared by every material
  const time = { value: 0 };

  const sky = new T.Mesh(new T.PlaneGeometry(100, 56), shader(SKY, { m, time }));
  sky.position.z = -22;
  scene.add(sky);

  // Stars: a few dozen points in the sky, twinkling only at night.
  const n = 34;
  const pos = new Float32Array(n * 3), phase = new Float32Array(n);
  for (let i = 0; i < n; i++) {
    pos.set([(Math.random() - 0.5) * 80, Math.random() * 20 - 2, -16], i * 3);
    phase[i] = Math.random() * 6.28;
  }
  const starGeo = new T.BufferGeometry();
  starGeo.setAttribute('position', new T.BufferAttribute(pos, 3));
  starGeo.setAttribute('phase', new T.BufferAttribute(phase, 1));
  const starMat = new T.ShaderMaterial({
    vertexShader: STARS_V, fragmentShader: STARS_F, transparent: true, depthWrite: false,
    uniforms: { m, time, size: { value: 1.7 * renderer.getPixelRatio() } },
  });
  scene.add(new T.Points(starGeo, starMat));

  const glow = (tint: [number, number, number], z: number, strength = 0.8) => {
    const mat = shader(GLOW, { tint: { value: new T.Vector3(...tint) }, strength: { value: strength } }, { transparent: true, depthWrite: false, blending: T.AdditiveBlending });
    const mesh = new T.Mesh(new T.PlaneGeometry(40, 40), mat);
    mesh.position.z = z;
    return mesh;
  };

  // Sun: a lit sphere, a halo, and two rings of flame-shaped rays turning slowly behind it.
  const sun = new T.Group();
  const sunGlow = glow([1, 0.949, 0.682], -1);
  sun.add(sunGlow);
  const rays = new T.Group();
  rays.position.z = -0.5;
  const flame = new T.Shape();
  flame.moveTo(-2.3, 9.5);
  flame.bezierCurveTo(-2.9, 13.1, 0.9, 13.7, -0.5, 18.9);
  flame.bezierCurveTo(2.9, 16.1, 3.2, 12.9, 2.3, 9.5);
  flame.closePath();
  const flameGeo = new T.ShapeGeometry(flame);
  const rayMat = new T.MeshBasicMaterial({ color: 0xd9761a, side: T.DoubleSide });
  for (let i = 0; i < 12; i++) {
    const ray = new T.Mesh(flameGeo, rayMat);
    ray.rotation.z = (i * Math.PI) / 6;
    if (i % 2) ray.scale.setScalar(0.86);
    rays.add(ray);
  }
  sun.add(rays);
  const sunBall = new T.Mesh(new T.SphereGeometry(9.6, 40, 28), shader(SUN));
  sun.add(sunBall);
  scene.add(sun);

  // Moon: a sphere lit from the side, so a crescent shows, with faint craters.
  const moon = new T.Group();
  const moonGlow = glow([0.663, 0.831, 1], -1, 0.5);
  moon.add(moonGlow);
  const moonBall = new T.Mesh(new T.SphereGeometry(7.8, 40, 28), shader(MOON, {}, { transparent: true }));
  moon.add(moonBall);
  scene.add(moon);

  // The horizon stands in front of both, so one sinks behind it while the other rises.
  const horizon = new T.Mesh(new T.PlaneGeometry(100, 34), shader(HORIZON, { m }, { transparent: true }));
  horizon.position.set(0, -14, 3);
  scene.add(horizon);

  // --- state ---
  let value = state.dark() ? 1 : 0; // the displayed day/night mix
  let from = value, to = value, started = 0;
  let charge = 0;
  let lastTime = 0;
  let raf = 0;
  let px = 0, py = 0, sx = 0, sy = 0;
  let running = false;

  const resize = () => {
    renderer.setSize(button.clientWidth, button.clientHeight, false);
    camera.aspect = button.clientWidth / button.clientHeight;
    camera.updateProjectionMatrix();
  };
  resize();
  const size = new ResizeObserver(() => { resize(); poke(); });
  size.observe(button);

  const onMove = (e: PointerEvent) => {
    const r = button.getBoundingClientRect();
    px = ((e.clientX - r.left) / r.width - 0.5) * 2;
    py = ((e.clientY - r.top) / r.height - 0.5) * 2;
    poke();
  };
  const onLeave = () => { px = 0; py = 0; poke(); };
  button.addEventListener('pointermove', onMove);
  button.addEventListener('pointerleave', onLeave);

  const arc = (a: [number, number], b: [number, number], t: number): [number, number] => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t];

  const frame = (now: number) => {
    const dt = Math.min(0.1, (now - (lastTime || now)) / 1000);
    lastTime = now;
    const dark = state.dark() ? 1 : 0;
    if (dark !== to) { from = value; to = dark; started = now; }
    const t = to === from ? 1 : clamp((now - started) / SWAP);
    value = from + (to - from) * ease(t);
    m.value = value;

    const live = state.live();
    if (live) time.value += dt; // loops freeze when not live, so nothing moves by itself for more than five seconds
    charge += ((state.charging() ? 1 : 0) - charge) * (1 - Math.exp(-dt * 12));

    // Sun sets down and to the right; the moon rises from the lower left. Both follow a small arc.
    const sp = arc([-15.5, -1.5], [3, -24], value);
    sun.position.set(sp[0], sp[1] + Math.sin(value * Math.PI) * 4, 0);
    const mp = arc([-6, -24], [19, 2], value);
    moon.position.set(mp[0], mp[1] + Math.sin(value * Math.PI) * 4, 0);
    rays.rotation.z = -time.value * 0.17;
    const breathe = 1 + Math.sin(time.value * 1.1) * 0.04 + charge * 0.12;
    rays.scale.setScalar(breathe);
    sunGlow.scale.setScalar(breathe + charge * 0.2 + Math.sin(time.value * 1.4) * 0.05);
    moonGlow.scale.setScalar(0.95 + Math.sin(time.value * 1.2 + 1) * 0.04 + charge * 0.22);

    // The pointer tilts the camera a little; the layers sit at different depths, so they slide against each other.
    sx += (px - sx) * 0.12;
    sy += (py - sy) * 0.12;
    camera.position.set(sx * 3.2, -sy * 1.8, DIST);
    camera.lookAt(0, 0, 0);
    renderer.render(scene, camera);

    const settling = t < 1 || Math.abs(charge - (state.charging() ? 1 : 0)) > 0.01 || Math.abs(px - sx) + Math.abs(py - sy) > 0.003;
    if (live || settling) raf = requestAnimationFrame(frame);
    else { running = false; lastTime = 0; }
  };
  function poke() {
    if (running) return;
    running = true;
    raf = requestAnimationFrame(frame);
  }

  const lost = (e: Event) => { e.preventDefault(); stop(); };
  canvas.addEventListener('webglcontextlost', lost);
  button.classList.add('gl'); // theme-toggle.css hides the SVG art and keeps its rim
  poke();

  function stop() {
    cancelAnimationFrame(raf);
    running = false;
    button.removeEventListener('pointermove', onMove);
    button.removeEventListener('pointerleave', onLeave);
    canvas.removeEventListener('webglcontextlost', lost);
    size.disconnect();
    button.classList.remove('gl');
    canvas.remove();
    scene.traverse((o) => {
      const mesh = o as Mesh;
      mesh.geometry?.dispose();
      (mesh.material as { dispose(): void } | undefined)?.dispose();
    });
    renderer.dispose();
  }
  return { poke, stop };
}
