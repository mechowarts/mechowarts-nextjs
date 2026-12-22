import * as T from "three";
import { RoomEnvironment } from "three/addons/environments/RoomEnvironment.js";

const tau = Math.PI * 2;

function cut(shape: T.Shape, radius: number, x = 0, y = 0) {
  const hole = new T.Path();
  hole.absarc(x, y, radius, 0, tau, true);
  shape.holes.push(hole);
}

// Build the teeth and their lightening holes in the same beveled blank.
function gear(radius: number, count: number) {
  const shape = new T.Shape();
  for (let tooth = 0; tooth < count; tooth++) {
    for (const [phase, r] of [
      [0, 0.88],
      [0.13, 0.88],
      [0.3, 1],
      [0.66, 1],
      [0.83, 0.88],
    ]) {
      const angle = ((tooth + phase) * tau) / count;
      const x = Math.cos(angle) * radius * r,
        y = Math.sin(angle) * radius * r;
      if (!tooth && !phase) shape.moveTo(x, y);
      else shape.lineTo(x, y);
    }
  }
  shape.closePath();
  cut(shape, 0.41);
  for (let i = 0; i < 8; i++) {
    const a = (i * tau) / 8;
    cut(
      shape,
      radius * 0.129,
      Math.cos(a) * radius * 0.595,
      Math.sin(a) * radius * 0.595,
    );
  }
  return shape;
}

export function mountMechanism(
  canvas: HTMLCanvasElement,
  motion: { progress: number },
) {
  const context = canvas.getContext("webgl2", { alpha: true, antialias: true });
  if (!context) return;
  const renderer = new T.WebGLRenderer({
    canvas,
    context,
    alpha: true,
    antialias: true,
  });
  renderer.setPixelRatio(Math.min(1.75, window.devicePixelRatio));
  const scene = new T.Scene();
  const camera = new T.OrthographicCamera(-4, 4, 4, -4, 0.1, 40);
  camera.position.z = 12;
  const environment = new RoomEnvironment();
  const pmrem = new T.PMREMGenerator(renderer);
  const reflections = pmrem.fromScene(environment, 0.04);
  environment.dispose();
  pmrem.dispose();
  scene.environment = reflections.texture;
  scene.environmentIntensity = 1.35;
  const key = new T.DirectionalLight(0xffffff, 2.3);
  key.position.set(3, 5, 6);
  const rim = new T.DirectionalLight(0x92ffec, 3);
  rim.position.set(-5, 1, -3);
  const assembly = new T.Group();
  scene.add(key, rim, assembly);
  const metal = (color: number, roughness = 0.25) =>
    new T.MeshStandardMaterial({ color, metalness: 0.82, roughness });
  const teal = metal(0x0fbea6),
    steel = metal(0xb4c9d3),
    dark = metal(0x254356, 0.34),
    gold = metal(0xffb54a),
    chrome = metal(0xe4f7ff, 0.14);
  const parts = [new T.Group(), new T.Group(), new T.Group()];
  const [rear, front, bearing] = parts;
  assembly.add(...parts);
  function blank(
    parent: T.Group,
    shape: T.Shape,
    depth: number,
    z: number,
    material: T.Material,
    bevel = 0.025,
  ) {
    const geometry = new T.ExtrudeGeometry(shape, {
      depth,
      curveSegments: 24,
      bevelThickness: bevel,
      bevelSize: bevel,
      bevelSegments: 3,
    });
    const mesh = new T.Mesh(geometry, material);
    mesh.position.z = z - depth / 2;
    parent.add(mesh);
    return mesh;
  }
  function ring(
    parent: T.Group,
    outer: number,
    inner: number,
    depth: number,
    z: number,
    material: T.Material,
  ) {
    const shape = new T.Shape();
    shape.absarc(0, 0, outer, 0, tau, false);
    cut(shape, inner);
    blank(parent, shape, depth, z, material, 0.012);
  }
  ring(assembly, 0.34, 0.16, 6.35, 0, steel);
  for (const sign of [-1, 1]) {
    ring(assembly, 0.38, 0.15, 0.08, sign * 3.1, dark);
    for (let i = 0; i < 6; i++)
      ring(assembly, 0.36, 0.32, 0.032, sign * (2.66 + i * 0.065), chrome);
    ring(assembly, 0.42, 0.33, 0.12, sign * 2.48, gold);
  }
  blank(rear, gear(1.9, 22), 0.38, 0, steel);
  blank(front, gear(2.38, 26), 0.45, 0, teal);
  for (const [part, r] of [
    [rear, 1.9],
    [front, 2.38],
  ] as const) {
    ring(part, 0.72, 0.35, 0.64, 0, part === rear ? dark : teal);
    ring(part, 0.58, 0.35, 0.08, 0.34, gold);
    ring(
      part,
      r * 0.81,
      r * 0.79,
      0.025,
      part === rear ? 0.214 : 0.25,
      part === rear ? dark : chrome,
    );
    ring(part, 0.44, 0.345, 0.13, 0.38, dark);
  }
  ring(bearing, 1.14, 0.91, 0.31, 0, steel);
  ring(bearing, 0.62, 0.35, 0.38, 0, chrome);
  ring(bearing, 1.07, 0.47, 0.08, -0.16, dark);
  const ball = new T.SphereGeometry(0.138, 18, 14);
  for (let i = 0; i < 15; i++) {
    const mesh = new T.Mesh(ball, chrome);
    mesh.position.set(
      0.765 * Math.cos((tau * i) / 15),
      0.765 * Math.sin((tau * i) / 15),
      0.035,
    );
    bearing.add(mesh);
  }
  let targetX = 0,
    targetY = 0,
    tiltX = 0,
    tiltY = 0;
  function aim(event: PointerEvent) {
    if (event.pointerType !== "mouse") return;
    const box = canvas.getBoundingClientRect();
    targetX = ((event.clientX - box.left) / box.width - 0.5) * 0.65;
    targetY = ((event.clientY - box.top) / box.height - 0.5) * 0.65;
  }
  function reset() {
    targetX = targetY = 0;
  }
  canvas.addEventListener("pointermove", aim);
  canvas.addEventListener("pointerleave", reset);
  const resize = new ResizeObserver(() => {
    const size = canvas.clientWidth;
    if (size) renderer.setSize(size, size, false);
  });
  resize.observe(canvas);
  let frame = 0,
    elapsed = 0,
    last = 0,
    visible = false;
  function draw(now: number) {
    const delta = last ? Math.min(0.05, (now - last) / 1000) : 0;
    last = now;
    elapsed += delta;
    const p = motion.progress;
    const spread = (1 - Math.pow(Math.max(0, 1 - elapsed / 1.4), 3)) * (1 - p);
    tiltX += (targetX - tiltX) * 0.09;
    tiltY += (targetY - tiltY) * 0.09;
    assembly.rotation.set(
      -0.76 - 0.36 * spread + tiltY,
      0.47 - 1.26 * p + tiltX,
      0.35 * Math.sin(elapsed * 0.65) + p * 2.4,
      "ZXY",
    );
    assembly.position.y = 0.11 * Math.sin(elapsed * 1.6);
    rear.position.z = -0.77 - 1.05 * spread;
    front.position.z = 0.1 + 0.16 * spread;
    bearing.position.z = 0.93 + 1.05 * spread;
    rear.rotation.z = -elapsed * 0.55 - p * 4;
    front.rotation.z = elapsed * 0.42 + p * 3;
    bearing.rotation.z = elapsed * 0.85 + p * 5;
    renderer.render(scene, camera);
    frame = requestAnimationFrame(draw);
  }
  function playback() {
    cancelAnimationFrame(frame);
    last = 0;
    if (visible && !document.hidden) frame = requestAnimationFrame(draw);
  }
  const observer = new IntersectionObserver(([entry]) => {
    visible = entry.isIntersecting;
    playback();
  });
  observer.observe(canvas);
  document.addEventListener("visibilitychange", playback);
  const size = canvas.clientWidth;
  renderer.setSize(size, size, false);
  renderer.render(scene, camera);
  return () => {
    cancelAnimationFrame(frame);
    observer.disconnect();
    resize.disconnect();
    canvas.removeEventListener("pointermove", aim);
    canvas.removeEventListener("pointerleave", reset);
    document.removeEventListener("visibilitychange", playback);
    assembly.traverse((item) => {
      if (item instanceof T.Mesh) item.geometry.dispose();
    });
    for (const m of [teal, steel, dark, gold, chrome]) m.dispose();
    reflections.dispose();
    renderer.dispose();
  };
}
