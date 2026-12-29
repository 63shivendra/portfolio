import {
  BufferAttribute,
  BufferGeometry,
  CanvasTexture,
  Color,
  Group,
  LineSegments,
  Mesh,
  MeshBasicMaterial,
  PerspectiveCamera,
  PlaneGeometry,
  Scene,
  ShaderMaterial,
  WebGLRenderer,
} from "three";

/**
 * A guilloché rosette (the engraved line pattern on banknotes) built as real
 * 3D geometry. Each shell is a torus woven from two families of curves wound
 * in opposite directions; the crossings make the moiré.
 */
const shells = [
  { R: 1.98, a: 0.6, m: 8, lobes: 16, lobeAmp: 0.26, curves: 26, steps: 720 },
  { R: 1.12, a: 0.3, m: 6, lobes: 12, lobeAmp: 0.34, curves: 16, steps: 480 },
  { R: 2.78, a: 0.1, m: 48, lobes: 32, lobeAmp: 0.2, curves: 3, steps: 1400 },
];

const vertexShader = /* glsl */ `
  uniform float uTime, uR, uA, uM, uLobes, uLobeAmp;
  varying float vT, vDepth, vAng;
  void main() {
    float t = position.x;
    float tube = position.z * uM * t + position.y + uTime * position.z;
    float a = uA * (1.0 + uLobeAmp * cos(uLobes * t));
    float r = uR + a * cos(tube);
    vec4 mv = modelViewMatrix * vec4(r * cos(t), r * sin(t), a * sin(tube), 1.0);
    vT = t;
    vDepth = mv.z;
    vAng = atan(mv.y, mv.x);
    gl_Position = projectionMatrix * mv;
  }
`;

const fragmentShader = /* glsl */ `
  uniform vec3 uC1, uC2;
  uniform float uDraw, uAlpha, uShift, uZ;
  varying float vT, vDepth, vAng;
  void main() {
    if (vT > uDraw) discard;
    float mixer = 0.5 + 0.5 * sin(vAng + uShift);
    float near = smoothstep(-uZ - 2.4, -uZ + 2.0, vDepth);
    gl_FragColor = vec4(mix(uC1, uC2, mixer), uAlpha * mix(0.18, 1.0, near));
  }
`;

const TAU = Math.PI * 2;
const CAMERA_Z = 9.4;

function shellGeometry(curves: number, steps: number) {
  const data = new Float32Array(curves * 2 * steps * 2 * 3);
  let o = 0;
  for (const dir of [1, -1]) {
    for (let c = 0; c < curves; c++) {
      const phase = (c / curves) * TAU;
      for (let s = 0; s < steps; s++) {
        for (const k of [s, s + 1]) {
          data[o++] = (k / steps) * TAU;
          data[o++] = phase;
          data[o++] = dir;
        }
      }
    }
  }
  const geometry = new BufferGeometry();
  geometry.setAttribute("position", new BufferAttribute(data, 3));
  return geometry;
}

/** "63", filled with fine horizontal engraving lines. */
function paintNumeral(canvas: HTMLCanvasElement, ink: string) {
  const ctx = canvas.getContext("2d");
  if (!ctx) return;
  const { width: w, height: h } = canvas;
  ctx.clearRect(0, 0, w, h);
  ctx.globalCompositeOperation = "source-over";
  ctx.font = `800 ${h * 0.62}px ${getComputedStyle(document.body).fontFamily}`;
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.fillStyle = ink;
  ctx.fillText("63", w / 2, h * 0.54);
  ctx.globalCompositeOperation = "destination-out";
  const pitch = h / 64;
  for (let y = 0; y < h; y += pitch) {
    ctx.fillRect(0, y, w, pitch * (0.12 + 0.5 * (y / h)));
  }
}

export function mountRosette(canvas: HTMLCanvasElement, reduced: boolean) {
  const renderer = new WebGLRenderer({ canvas, alpha: true, antialias: true });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
  const scene = new Scene();
  const camera = new PerspectiveCamera(39, 1, 0.1, 40);
  camera.position.z = CAMERA_Z;
  const group = new Group();
  scene.add(group);

  const detail = window.innerWidth < 720 ? 0.6 : 1;
  const materials = shells.map((s, i) => {
    const material = new ShaderMaterial({
      vertexShader,
      fragmentShader,
      transparent: true,
      depthWrite: false,
      depthTest: false,
      uniforms: {
        uTime: { value: 0 },
        uR: { value: s.R },
        uA: { value: s.a },
        uM: { value: s.m },
        uLobes: { value: s.lobes },
        uLobeAmp: { value: s.lobeAmp },
        uC1: { value: new Color() },
        uC2: { value: new Color() },
        uDraw: { value: reduced ? 7 : 0 },
        uAlpha: { value: 0.5 },
        uShift: { value: i * 2.1 },
        uZ: { value: CAMERA_Z },
      },
    });
    const lines = new LineSegments(
      shellGeometry(s.curves, Math.round(s.steps * detail)),
      material,
    );
    lines.frustumCulled = false;
    group.add(lines);
    return material;
  });

  const numeral = document.createElement("canvas");
  numeral.width = numeral.height = 768;
  const texture = new CanvasTexture(numeral);
  texture.anisotropy = 4;
  const plane = new PlaneGeometry(1.6, 1.6);
  const face = new MeshBasicMaterial({ map: texture, transparent: true, depthWrite: false });
  const front = new Mesh(plane, face);
  const back = new Mesh(plane, face);
  back.rotation.y = Math.PI;
  group.add(front, back);

  const applyTheme = () => {
    const css = getComputedStyle(document.documentElement);
    const read = (name: string) => css.getPropertyValue(name).trim();
    materials.forEach((m) => {
      m.uniforms.uC1.value.setStyle(read("--ros-1"), "");
      m.uniforms.uC2.value.setStyle(read("--ros-2"), "");
      m.uniforms.uAlpha.value = Number(read("--ros-alpha")) || 0.5;
    });
    paintNumeral(numeral, read("--ink"));
    texture.needsUpdate = true;
  };
  applyTheme();
  document.fonts?.ready.then(() => {
    applyTheme();
    render();
  });
  const themeWatch = new MutationObserver(() => {
    applyTheme();
    render();
  });
  themeWatch.observe(document.documentElement, { attributeFilter: ["data-lamp"] });

  // Rotation: a gentle sway around a spin the visitor controls by dragging.
  let spin = 0;
  let spinV = 0;
  let tilt = -0.42;
  let dragging = false;
  let lastX = 0;
  let lastY = 0;
  let clock = 0;
  let drawn = 0;
  let last = 0;
  let raf = 0;
  let visible = true;

  function render() {
    group.rotation.set(tilt, spin + (reduced ? 0.35 : Math.sin(clock * 0.32) * 0.5), 0);
    renderer.render(scene, camera);
  }

  function frame(now: number) {
    const before = last;
    const dt = Math.min((now - last) / 1000, 0.05);
    last = now;
    clock += dt;
    // Real elapsed time, so the drawing finishes on schedule on slow GPUs too.
    drawn += Math.min((now - before) / 1000, 0.4);
    if (!dragging) {
      spin += spinV * dt;
      spinV *= Math.exp(-dt * 1.4);
      if (Math.abs(spinV) < 0.6) {
        const home = Math.round(spin / TAU) * TAU;
        spin += (home - spin) * (1 - Math.exp(-dt * 1.1));
      }
      tilt += (-0.42 - tilt) * (1 - Math.exp(-dt * 0.8));
    }
    materials.forEach((m, i) => {
      m.uniforms.uTime.value = clock * (i === 1 ? -0.16 : 0.11);
      m.uniforms.uDraw.value = Math.min(7, Math.max(0, drawn - i * 0.2) * 3.8);
    });
    render();
    raf = requestAnimationFrame(frame);
  }

  const start = () => {
    if (reduced || raf || !visible) return;
    last = performance.now();
    raf = requestAnimationFrame(frame);
  };
  const stop = () => {
    cancelAnimationFrame(raf);
    raf = 0;
  };

  const resize = () => {
    const { clientWidth: w, clientHeight: h } = canvas;
    if (!w || !h) return;
    renderer.setSize(w, h, false);
    camera.aspect = w / h;
    camera.updateProjectionMatrix();
    render();
  };
  const sizeWatch = new ResizeObserver(resize);
  sizeWatch.observe(canvas);

  const viewWatch = new IntersectionObserver(([entry]) => {
    visible = entry.isIntersecting;
    if (visible) start();
    else stop();
  });
  viewWatch.observe(canvas);

  const down = (e: PointerEvent) => {
    dragging = true;
    lastX = e.clientX;
    lastY = e.clientY;
    spinV = 0;
    canvas.setPointerCapture(e.pointerId);
  };
  const move = (e: PointerEvent) => {
    if (!dragging) return;
    const dx = e.clientX - lastX;
    const dy = e.clientY - lastY;
    lastX = e.clientX;
    lastY = e.clientY;
    spin += dx * 0.009;
    spinV = dx * 0.4;
    tilt = Math.max(-1.4, Math.min(1.4, tilt + dy * 0.006));
    if (reduced) render();
  };
  const up = () => {
    dragging = false;
  };
  canvas.addEventListener("pointerdown", down);
  canvas.addEventListener("pointermove", move);
  canvas.addEventListener("pointerup", up);
  canvas.addEventListener("pointercancel", up);

  return () => {
    stop();
    themeWatch.disconnect();
    sizeWatch.disconnect();
    viewWatch.disconnect();
    canvas.removeEventListener("pointerdown", down);
    canvas.removeEventListener("pointermove", move);
    canvas.removeEventListener("pointerup", up);
    canvas.removeEventListener("pointercancel", up);
    group.traverse((o) => {
      if (o instanceof LineSegments || o instanceof Mesh) o.geometry.dispose();
    });
    materials.forEach((m) => m.dispose());
    face.dispose();
    texture.dispose();
    renderer.dispose();
  };
}
