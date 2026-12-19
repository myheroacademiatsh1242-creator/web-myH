import { DestroyRef, ElementRef, afterNextRender, inject } from '@angular/core';
import type { Mesh } from 'three';

// Where each photo starts, as in the CSS scene it replaces: x/y in vw/vh, z in px, then the two turns in degrees.
const START: Array<[number, number, number, number, number]> = [
  [-22, -20, -500, 55, -25], [-8, -34, -900, 25, 45], [12, -30, -300, -30, 35], [26, -16, -750, -60, -20],
  [-28, 18, -800, 50, 25], [-10, 32, -250, 20, -45], [10, 36, -950, -20, -40], [24, 22, -400, -55, 30],
];
const ARRIVE = 0.58; // the photos have settled into their grid at this share of the scroll
const WALL = 0.68; // from here the whole wall falls back and dims
const GAP = 8;
const clamp = (v: number) => Math.min(1, Math.max(0, v));
const smooth = (t: number) => t * t * (3 - 2 * t);

/**
 * Replaces the opening wall of photos with a real WebGL scene (Three.js) made of the same photos.
 * Scroll through the tall .h-cine section flies them into a grid, then the wall recedes behind the logo.
 * Where WebGL is missing, motion is reduced, or anything fails, the CSS wall stays as it was.
 */
export function heroScene() {
  const host = inject<ElementRef<HTMLElement>>(ElementRef).nativeElement;
  const destroy = inject(DestroyRef);

  afterNextRender(async () => {
    // No matchMedia means the test DOM.
    if (!window.matchMedia || matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const section = host.querySelector<HTMLElement>('.h-cine');
    const stage = section?.querySelector<HTMLElement>('.stage');
    const photos = [...(stage?.querySelectorAll<HTMLImageElement>('.wall img') ?? [])];
    if (!section || !stage || photos.length !== START.length) return;

    let stop = () => {};
    let gone = false;
    destroy.onDestroy(() => {
      gone = true;
      stop();
    });

    try {
      const T = await import('three');
      // The photos are already on the page; wait for them instead of fetching again.
      await Promise.all(photos.map((p) => p.decode().catch(() => {})));
      if (gone) return;

      const renderer = new T.WebGLRenderer({ alpha: true, antialias: true, powerPreference: 'high-performance' });
      renderer.setPixelRatio(Math.min(devicePixelRatio, matchMedia('(pointer: coarse)').matches ? 1.5 : 2));
      renderer.setClearColor(0x000000, 0);
      const canvas = renderer.domElement;
      canvas.setAttribute('aria-hidden', 'true');
      canvas.style.cssText = 'position:absolute;inset:0;width:100%;height:100%;display:block';
      // Behind the logo and the claim, which stay ordinary HTML.
      stage.insertBefore(canvas, stage.querySelector('.mark'));

      const scene = new T.Scene();
      const camera = new T.PerspectiveCamera(30, 1, 10, 4000);
      const DEPTH = 1100; // the CSS scene used perspective: 1100px; one world unit is one CSS pixel on the grid plane
      const wall = new T.Group();
      scene.add(wall);

      const material = (photo: HTMLImageElement) => {
        const map = new T.Texture(photo);
        map.colorSpace = T.SRGBColorSpace;
        map.anisotropy = renderer.capabilities.getMaxAnisotropy();
        map.needsUpdate = true;
        return new T.ShaderMaterial({
          transparent: true,
          depthWrite: false,
          uniforms: {
            map: { value: map },
            cover: { value: new T.Vector4(1, 1, 0, 0) },
            size: { value: new T.Vector2(1, 1) },
            alpha: { value: 1 },
            bright: { value: 1 },
          },
          vertexShader: 'varying vec2 vUv; void main(){ vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }',
          // Photo cropped to fill its cell (like object-fit: cover), rounded corners, dimmed by `bright`.
          fragmentShader: `
            uniform sampler2D map; uniform vec4 cover; uniform vec2 size; uniform float alpha; uniform float bright;
            varying vec2 vUv;
            void main(){
              vec2 q = abs((vUv - 0.5) * size) - (size * 0.5 - 10.0);
              float d = length(max(q, 0.0)) + min(max(q.x, q.y), 0.0) - 10.0;
              vec3 c = texture2D(map, vUv * cover.xy + cover.zw).rgb * bright;
              gl_FragColor = vec4(c, (1.0 - smoothstep(-1.0, 0.0, d)) * alpha);
              #include <colorspace_fragment>
            }`,
        });
      };
      const plane = new T.PlaneGeometry(1, 1);
      const tiles = photos.map((photo, i) => {
        const mesh = new T.Mesh(plane, material(photo)) as Mesh<typeof plane, InstanceType<typeof T.ShaderMaterial>>;
        mesh.rotation.order = 'YXZ'; // same order as CSS rotateY() rotateX()
        wall.add(mesh);
        return { mesh, photo, i, home: new T.Vector3(), cell: { w: 1, h: 1 } };
      });

      let W = 1, H = 1;
      const layout = () => {
        W = stage.clientWidth;
        H = stage.clientHeight;
        renderer.setSize(W, H, false);
        camera.aspect = W / H;
        camera.fov = (2 * Math.atan(H / 2 / DEPTH) * 180) / Math.PI;
        camera.updateProjectionMatrix();
        const narrow = matchMedia('(max-width: 760px)').matches;
        const cols = narrow ? 2 : 4;
        const rows = tiles.length / cols;
        const w = (W - GAP * (cols + 1)) / cols;
        const h = (H - GAP * (rows + 1)) / rows;
        for (const t of tiles) {
          const col = t.i % cols, row = Math.floor(t.i / cols);
          t.home.set(-W / 2 + GAP + w / 2 + col * (w + GAP), H / 2 - GAP - h / 2 - row * (h + GAP), 0);
          t.cell = { w, h };
          t.mesh.scale.set(w, h, 1);
          const u = t.mesh.material.uniforms;
          u['size'].value.set(w, h);
          // Crop like object-fit: cover.
          const ratio = t.photo.naturalWidth / t.photo.naturalHeight, cell = w / h;
          const [sx, sy] = ratio > cell ? [cell / ratio, 1] : [1, ratio / cell];
          u['cover'].value.set(sx, sy, (1 - sx) / 2, (1 - sy) / 2);
        }
      };
      layout();
      const resize = new ResizeObserver(layout);
      resize.observe(stage);

      // Where the section is in its scroll: 0 at the top, 1 when the pinned stage lets go.
      const progress = () => {
        const r = section.getBoundingClientRect();
        return clamp(-r.top / Math.max(1, r.height - stage.offsetHeight));
      };

      const mouse = { x: 0, y: 0, sx: 0, sy: 0 };
      const point = (e: PointerEvent) => {
        mouse.x = (e.clientX / innerWidth - 0.5) * 2;
        mouse.y = (e.clientY / innerHeight - 0.5) * 2;
      };
      addEventListener('pointermove', point, { passive: true });

      let seen = true, raf = 0;
      const watch = new IntersectionObserver(([e]) => (seen = e.isIntersecting));
      watch.observe(stage);

      const frame = (ms: number) => {
        raf = requestAnimationFrame(frame);
        if (!seen || document.hidden) return;
        const p = progress(), time = ms / 1000;
        const arrive = smooth(clamp(p / ARRIVE)), fall = clamp((p - WALL) / (1 - WALL));

        for (const t of tiles) {
          const [x, y, z, ry, rx] = START[t.i];
          const from = 1 - arrive;
          const m = t.mesh;
          const drift = Math.sin(time * 0.8 + t.i * 1.7) * 8 * from; // a slow float while the photos are still scattered
          m.position.set(
            t.home.x + (x * W) / 100 * from,
            t.home.y - (y * H) / 100 * from + drift,
            t.home.z + z * from,
          );
          m.rotation.set((-rx * Math.PI) / 180 * from, (ry * Math.PI) / 180 * from, 0);
          m.material.uniforms['alpha'].value = 0.55 + 0.45 * arrive;
        }
        wall.position.z = 420 * fall;
        wall.rotation.x = (-14 * Math.PI) / 180 * fall;
        const dim = fall < 0.45 ? 1 - 0.45 * (fall / 0.45) : 0.55 - 0.43 * ((fall - 0.45) / 0.55);
        for (const t of tiles) t.mesh.material.uniforms['bright'].value = dim;

        // The camera leans toward the pointer, most while the photos are scattered; the lens stays on the wall's centre.
        mouse.sx += (mouse.x - mouse.sx) * 0.06;
        mouse.sy += (mouse.y - mouse.sy) * 0.06;
        const lean = 1 - arrive * 0.85;
        camera.position.set(mouse.sx * 70 * lean, -mouse.sy * 40 * lean, DEPTH);
        camera.lookAt(0, 0, 0);
        renderer.render(scene, camera);
      };

      const lost = (e: Event) => {
        e.preventDefault();
        stop(); // back to the CSS wall
      };
      canvas.addEventListener('webglcontextlost', lost);

      stage.classList.add('gl'); // hides the CSS wall
      raf = requestAnimationFrame(frame);

      stop = () => {
        cancelAnimationFrame(raf);
        removeEventListener('pointermove', point);
        canvas.removeEventListener('webglcontextlost', lost);
        watch.disconnect();
        resize.disconnect();
        stage.classList.remove('gl');
        canvas.remove();
        plane.dispose();
        for (const t of tiles) {
          t.mesh.material.uniforms['map'].value.dispose();
          t.mesh.material.dispose();
        }
        renderer.dispose();
      };
    } catch {
      stop();
    }
  });
}
