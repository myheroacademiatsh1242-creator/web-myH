// A slow aurora behind the dark sections (React Bits' Aurora, redrawn here as a small shader). Drawn at low resolution on purpose:
// it is soft light, so it costs little. Nothing is added to the page content.
const SECTION = '.pg-sec.night';

export async function aurora(): Promise<() => void> {
  const T = await import('three');
  const live = new Map<Element, () => void>();

  const start = (section: HTMLElement) => {
    const renderer = new T.WebGLRenderer({ alpha: false, antialias: false });
    renderer.setPixelRatio(0.5);
    const canvas = renderer.domElement;
    canvas.setAttribute('aria-hidden', 'true');
    canvas.style.cssText = 'position:absolute;inset:0;width:100%;height:100%;display:block;z-index:0;pointer-events:none';
    section.style.position = 'relative';
    section.style.overflow = 'hidden';
    section.style.isolation = 'isolate';
    section.prepend(canvas);
    section.querySelector<HTMLElement>(':scope > .wrap')?.style.setProperty('position', 'relative');

    const scene = new T.Scene();
    const camera = new T.Camera();
    const material = new T.ShaderMaterial({
      uniforms: { t: { value: 0 }, base: { value: new T.Color(0x061229) } },
      vertexShader: 'varying vec2 vUv; void main(){ vUv = uv; gl_Position = vec4(position.xy, 0.0, 1.0); }',
      fragmentShader: `
        uniform float t; uniform vec3 base; varying vec2 vUv;
        float band(vec2 p, float k, float s){
          float centre = 0.5 + 0.2 * sin(p.x * k + t * s) + 0.08 * sin(p.x * k * 2.3 - t * s * 1.3);
          return 1.0 - smoothstep(0.0, 0.45, abs(p.y - centre));
        }
        void main(){
          vec2 p = vUv;
          // Tint the section's own colour, whichever theme it is in, so the text on top stays readable.
          vec3 c = base;
          c = mix(c, vec3(0.20, 0.50, 0.95), pow(band(p, 3.0, 0.25), 2.0) * 0.32);
          c = mix(c, vec3(0.20, 0.80, 0.75), pow(band(p + vec2(0.3, -0.12), 4.0, -0.2), 2.0) * 0.22);
          c = mix(c, vec3(0.55, 0.40, 0.95), pow(band(p + vec2(-0.2, 0.15), 2.2, 0.3), 2.0) * 0.2);
          gl_FragColor = vec4(c, 1.0);
          #include <colorspace_fragment>
        }`,
    });
    scene.add(new T.Mesh(new T.PlaneGeometry(2, 2), material));

    const resize = () => renderer.setSize(section.clientWidth, section.clientHeight, false);
    resize();
    const size = new ResizeObserver(resize);
    size.observe(section);
    let seen = false, raf = 0, last = 0, read = 0;
    const watch = new IntersectionObserver(([e]) => (seen = e.isIntersecting));
    watch.observe(section);
    const frame = (now: number) => {
      raf = requestAnimationFrame(frame);
      if (!seen || document.hidden || now - last < 33) return; // about 30 frames a second is plenty for slow light
      last = now;
      // Follow the theme switch: re-read the section's colour twice a second.
      if (now - read > 500) { read = now; material.uniforms['base'].value.set(getComputedStyle(section).backgroundColor); }
      material.uniforms['t'].value = now / 1000;
      renderer.render(scene, camera);
    };
    material.uniforms['base'].value.set(getComputedStyle(section).backgroundColor);
    raf = requestAnimationFrame(frame);
    return () => {
      cancelAnimationFrame(raf);
      watch.disconnect();
      size.disconnect();
      canvas.remove();
      material.dispose();
      renderer.dispose();
    };
  };

  let queued = false;
  const scan = () => {
    queued = false;
    for (const [el, stop] of live) if (!el.isConnected) (stop(), live.delete(el));
    for (const el of document.querySelectorAll<HTMLElement>(SECTION)) {
      if (live.has(el)) continue;
      try { live.set(el, start(el)); } catch { live.set(el, () => {}); } // no WebGL: the plain dark section stays
    }
  };
  const changes = new MutationObserver(() => queued || ((queued = true), requestAnimationFrame(scan)));
  changes.observe(document.querySelector('app-root')!, { childList: true, subtree: true });
  scan();
  return () => {
    changes.disconnect();
    live.forEach((stop) => stop());
    live.clear();
  };
}
