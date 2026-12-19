import type { Mesh } from 'three';

const SIZE = 804; // the original picture's canvas; every number below is in its pixels
const GOLD = 0xe0b45c;
const clamp = (v: number) => Math.min(1, Math.max(0, v));
const smooth = (t: number) => t * t * (3 - 2 * t);

// The circuit drawing of the flat ring, as in orbit.html: radius, stroke width, dash pattern (null = solid), opacity, depth.
const RINGS: Array<[number, number, number[] | 'dots' | null, number, number]> = [
  [397, 2, 'dots', 0.6, -60], [360, 1.5, null, 0.6, -40], [312, 6, [130, 24, 18, 24], 0.35, -20],
  [262, 1.5, null, 0.55, 0], [192, 5, [90, 22, 14, 22], 0.35, 20], [162, 2, 'dots', 0.6, 30],
];
const SPOKES = [[345, 305, 270, 168], [430, 282, 466, 135], [525, 335, 670, 264], [525, 423, 714, 456], [470, 495, 560, 610], [360, 510, 319, 705], [290, 455, 125, 531], [282, 360, 116, 295]];
const NODES = [[239, 116], [670, 264], [714, 456], [319, 705], [125, 531], [116, 295]];
const DEPTH = [70, 30, 60, 20, 65, 40, 55, 25, 90]; // how far each photo floats in front of the rings; the last is the centre

/**
 * Draws the stats ring (gold circuit + hexagon photos) as a 3D scene inside `ring`: the layers sit at different depths,
 * lean with the pointer, and assemble as the pinned scroll starts. The flat SVG and photos stay as the fallback.
 * Returns a function that stops it and puts the flat version back.
 */
export async function orbitScene(section: HTMLElement, ring: HTMLElement, isCancelled: () => boolean): Promise<() => void> {
  const T = await import('three');
  const hexes = [...ring.querySelectorAll<HTMLElement>('.turn .hex'), ring.querySelector<HTMLElement>('.hex.centre')!];
  const imgs = hexes.map((h) => h.querySelector('img')!);
  // The page's own photos, cached by the browser: load them again as images to be sure they are ready.
  const loaded = await Promise.all(imgs.map((i) => new Promise<HTMLImageElement>((ok, fail) => {
    const img = new Image();
    img.onload = () => ok(img);
    img.onerror = fail;
    img.src = i.currentSrc || i.src;
  })));
  if (isCancelled()) return () => {};

  // Position of each hexagon in the 804px picture, read from the page so a layout change carries over.
  const box = hexes.map((h) => {
    const k = SIZE / ring.clientWidth;
    return { x: (h.offsetLeft + h.offsetWidth / 2) * k - SIZE / 2, y: SIZE / 2 - (h.offsetTop + h.offsetHeight / 2) * k, w: h.offsetWidth * k, h: h.offsetHeight * k };
  });

  const renderer = new T.WebGLRenderer({ alpha: true, antialias: true });
  renderer.setPixelRatio(Math.min(devicePixelRatio, 2));
  renderer.setClearColor(0x000000, 0);
  const canvas = renderer.domElement;
  canvas.setAttribute('aria-hidden', 'true');
  // A fifth larger than the ring on each side, so the tilted layers are not cut off at its edge.
  canvas.style.cssText = 'position:absolute;left:-10%;top:-10%;width:120%;height:120%;display:block;pointer-events:none';
  ring.appendChild(canvas);

  const scene = new T.Scene();
  const camera = new T.PerspectiveCamera(30, 1, 10, 6000);
  const reach = (SIZE * 1.2) / 2 / Math.tan((15 * Math.PI) / 180); // the whole picture fits with a margin
  camera.position.z = reach;
  const tilt = new T.Group(); // leans with the pointer
  scene.add(tilt);
  const circuit = new T.Group(); // spins on its own, like the flat ring
  tilt.add(circuit);

  const gold = (opacity: number) => new T.MeshBasicMaterial({ color: GOLD, transparent: true, opacity, side: T.DoubleSide, depthWrite: false });
  const layers: Array<{ obj: InstanceType<typeof T.Group>; z: number }> = [];

  for (const [r, w, dash, opacity, z] of RINGS) {
    const g = new T.Group();
    if (dash === 'dots') {
      const n = Math.floor((2 * Math.PI * r) / 11);
      const pts = new Float32Array(n * 3);
      for (let i = 0; i < n; i++) pts.set([Math.cos((i / n) * 2 * Math.PI) * r, Math.sin((i / n) * 2 * Math.PI) * r, 0], i * 3);
      const geo = new T.BufferGeometry().setAttribute('position', new T.BufferAttribute(pts, 3));
      g.add(new T.Points(geo, new T.PointsMaterial({ color: GOLD, size: 3, sizeAttenuation: true, transparent: true, opacity, depthWrite: false })));
    } else if (dash) {
      const m = gold(opacity);
      const period = dash.reduce((a, b) => a + b, 0);
      for (let a = 0; a < 2 * Math.PI * r; a += period) {
        for (let i = 0, at = a; i < dash.length; at += dash[i++]) {
          if (i % 2 || at >= 2 * Math.PI * r) continue;
          g.add(new T.Mesh(new T.RingGeometry(r - w / 2, r + w / 2, 10, 1, at / r, Math.min(dash[i], 2 * Math.PI * r - at) / r), m));
        }
      }
    } else {
      g.add(new T.Mesh(new T.RingGeometry(r - w / 2, r + w / 2, 180), gold(opacity)));
    }
    circuit.add(g);
    layers.push({ obj: g, z });
  }
  const trim = new T.Group(); // spokes and nodes
  const spokes = new Float32Array(SPOKES.length * 6);
  SPOKES.forEach(([a, b, c, d], i) => spokes.set([a - SIZE / 2, SIZE / 2 - b, 0, c - SIZE / 2, SIZE / 2 - d, 0], i * 6));
  trim.add(new T.LineSegments(new T.BufferGeometry().setAttribute('position', new T.BufferAttribute(spokes, 3)), new T.LineBasicMaterial({ color: GOLD, transparent: true, opacity: 0.55 })));
  const nodeMaterial = new T.MeshBasicMaterial({ color: GOLD });
  for (const [x, y] of NODES) trim.add(new T.Mesh(new T.CircleGeometry(7, 20), nodeMaterial)).children.at(-1)!.position.set(x - SIZE / 2, SIZE / 2 - y, 0);
  circuit.add(trim);
  layers.push({ obj: trim, z: 10 });

  // Hexagon photo: the same pointy-top shape and gold edge as the flat version.
  const photos = box.map((b, i) => {
    const map = new T.Texture(loaded[i]);
    map.colorSpace = T.SRGBColorSpace;
    map.anisotropy = renderer.capabilities.getMaxAnisotropy();
    map.needsUpdate = true;
    const ratio = loaded[i].naturalWidth / loaded[i].naturalHeight, cell = b.w / b.h;
    const [sx, sy] = ratio > cell ? [cell / ratio, 1] : [1, ratio / cell];
    const material = new T.ShaderMaterial({
      transparent: true,
      uniforms: { map: { value: map }, cover: { value: new T.Vector4(sx, sy, (1 - sx) / 2, (1 - sy) / 2) }, edge: { value: 5 / Math.min(b.w, b.h) }, fade: { value: 1 } },
      vertexShader: 'varying vec2 vUv; void main(){ vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }',
      fragmentShader: `
        uniform sampler2D map; uniform vec4 cover; uniform float edge; uniform float fade;
        varying vec2 vUv;
        void main(){
          vec2 p = abs(vUv - 0.5) * 2.0;
          float f = max(p.x, p.y + 0.5 * p.x); // 1.0 on the hexagon's outline
          float aa = fwidth(f);
          float shape = 1.0 - smoothstep(1.0 - aa, 1.0, f);
          vec3 photo = texture2D(map, vUv * cover.xy + cover.zw).rgb;
          vec3 c = mix(photo, vec3(0.851, 0.663, 0.290), smoothstep(1.0 - edge - aa, 1.0 - edge, f));
          gl_FragColor = vec4(c, shape * fade);
          #include <colorspace_fragment>
        }`,
    });
    const mesh = new T.Mesh(new T.PlaneGeometry(1, 1), material) as Mesh<InstanceType<typeof T.PlaneGeometry>, InstanceType<typeof T.ShaderMaterial>>;
    mesh.scale.set(b.w, b.h, 1);
    tilt.add(mesh);
    return mesh;
  });

  const resize = () => {
    const s = ring.clientWidth * 1.2;
    renderer.setSize(s, s, false);
  };
  resize();
  const watchSize = new ResizeObserver(resize);
  watchSize.observe(ring);

  // Where the pinned scroll is, 0..1 (the same measure the numbers use).
  const stage = section.querySelector<HTMLElement>('.stage')!;
  const progress = () => {
    const travel = section.offsetHeight - stage.offsetHeight;
    if (travel <= 0) return 1;
    return clamp(((parseFloat(getComputedStyle(stage).top) || 0) - section.getBoundingClientRect().top) / travel);
  };

  const mouse = { x: 0, y: 0, sx: 0, sy: 0 };
  const point = (e: PointerEvent) => {
    mouse.x = (e.clientX / innerWidth - 0.5) * 2;
    mouse.y = (e.clientY / innerHeight - 0.5) * 2;
  };
  addEventListener('pointermove', point, { passive: true });

  let seen = true, raf = 0, last = performance.now();
  const watch = new IntersectionObserver(([e]) => (seen = e.isIntersecting));
  watch.observe(ring);

  const frame = (now: number) => {
    raf = requestAnimationFrame(frame);
    const dt = Math.min(0.1, (now - last) / 1000);
    last = now;
    if (!seen || document.hidden) return;
    const open = 1 - smooth(clamp(progress() / 0.5)); // 1 while the layers are still spread apart, 0 once assembled

    circuit.rotation.z -= dt * (Math.PI / 24); // one turn in 48 s, clockwise
    layers.forEach(({ obj, z }, i) => {
      obj.position.z = z + open * (i % 2 ? 1 : -1) * 500;
      obj.rotation.x = open * (0.9 + i * 0.12);
    });
    photos.forEach((m, i) => {
      const b = box[i];
      const float = Math.sin(now / 1000 * 0.9 + i * 1.3) * 5;
      m.position.set(b.x * (1 + open * 0.9), b.y * (1 + open * 0.9) + float, DEPTH[i] - open * 700);
      m.material.uniforms['fade'].value = 1 - open * 0.7;
    });

    mouse.sx += (mouse.x - mouse.sx) * 0.06;
    mouse.sy += (mouse.y - mouse.sy) * 0.06;
    tilt.rotation.y = mouse.sx * 0.38 + Math.sin(now / 4000) * 0.05;
    tilt.rotation.x = mouse.sy * 0.3 + Math.cos(now / 5000) * 0.04;
    renderer.render(scene, camera);
  };

  const lost = (e: Event) => {
    e.preventDefault();
    stop();
  };
  canvas.addEventListener('webglcontextlost', lost);
  ring.classList.add('gl');
  raf = requestAnimationFrame(frame);

  function stop() {
    cancelAnimationFrame(raf);
    removeEventListener('pointermove', point);
    canvas.removeEventListener('webglcontextlost', lost);
    watch.disconnect();
    watchSize.disconnect();
    ring.classList.remove('gl');
    canvas.remove();
    scene.traverse((o) => {
      const m = o as Mesh;
      m.geometry?.dispose();
      const mat = m.material as { dispose(): void; uniforms?: Record<string, { value: { dispose?: () => void } }> } | undefined;
      mat?.uniforms?.['map']?.value.dispose?.();
      mat?.dispose();
    });
    renderer.dispose();
  }
  return stop;
}
