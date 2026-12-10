// NEXORA hero — lightweight Three.js scene.
// Torus-knot core + wireframe shell + orbital rings + particle field.
// ~6 draw calls, no textures / shadows / post-processing.
// Mobile: fewer particles, capped DPR, lower segment counts.
// Fallback: CSS gradient glow (.hero-fallback) if WebGL is unavailable.
// Reduced motion: exactly one static frame, no RAF loop.

export async function initHero3D({ reduced = false, scrollProxy = { v: 0 } } = {}) {
  const canvas = document.getElementById("hero-canvas");
  if (!canvas) return;

  let THREE;
  try {
    THREE = await import("three");
  } catch {
    document.body.classList.add("no-webgl");
    return;
  }

  const coarse = window.matchMedia("(pointer: coarse)").matches;
  const isMobile = window.innerWidth < 768 || coarse;

  let renderer;
  try {
    renderer = new THREE.WebGLRenderer({
      canvas,
      antialias: !isMobile,
      alpha: true,
      powerPreference: "high-performance",
    });
  } catch {
    document.body.classList.add("no-webgl");
    return;
  }

  canvas.addEventListener("webglcontextlost", (e) => {
    e.preventDefault();
    document.body.classList.add("no-webgl");
    stop();
  });

  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, isMobile ? 1.5 : 2));
  renderer.setClearColor(0x000000, 0);
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.15;

  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(42, 1, 0.1, 100);

  // The canvas lives in a dedicated .hero-visual box (right column on
  // desktop, below the CTAs on mobile/tablet). The group stays centered in
  // that box and the camera distance is fitted to the box on every resize,
  // so the complete object (rings included) is always fully visible —
  // never clipped at the bottom/sides and never behind the headline.
  const group = new THREE.Group();
  group.position.set(0, 0, 0);
  let baseScale = isMobile ? 0.62 : 0.82;
  group.scale.setScalar(baseScale);
  scene.add(group);

  // --- Core: torus knot with a violet -> blue vertex-color gradient ---
  const knotGeo = new THREE.TorusKnotGeometry(
    1.15, 0.32,
    isMobile ? 110 : 180,
    isMobile ? 18 : 24,
    2, 3,
  );
  const pos = knotGeo.attributes.position;
  const colors = new Float32Array(pos.count * 3);
  const cA = new THREE.Color("#7c3aed");
  const cB = new THREE.Color("#3b82f6");
  const tmp = new THREE.Color();
  for (let i = 0; i < pos.count; i++) {
    const t = THREE.MathUtils.clamp(pos.getY(i) / 2.3 * 0.5 + 0.5, 0, 1);
    tmp.lerpColors(cA, cB, t);
    colors[i * 3] = tmp.r; colors[i * 3 + 1] = tmp.g; colors[i * 3 + 2] = tmp.b;
  }
  knotGeo.setAttribute("color", new THREE.BufferAttribute(colors, 3));
  const knot = new THREE.Mesh(
    knotGeo,
    new THREE.MeshStandardMaterial({
      vertexColors: true, metalness: 0.75, roughness: 0.38,
      emissive: 0x7c3aed, emissiveIntensity: 0.18,
    }),
  );
  group.add(knot);

  // --- Shell: wireframe icosahedron ---
  const shell = new THREE.Mesh(
    new THREE.IcosahedronGeometry(2.05, 1),
    new THREE.MeshBasicMaterial({ color: 0x3b82f6, wireframe: true, transparent: true, opacity: 0.28 }),
  );
  shell.scale.setScalar(1.08);
  group.add(shell);

  // --- Orbital rings ---
  const ringDefs = [
    { r: 2.55, c: 0x7c3aed, rot: [Math.PI / 2.2, 0, 0.4] },
    { r: 2.8, c: 0x3b82f6, rot: [Math.PI / 1.8, 0.5, -0.3] },
    { r: 3.05, c: 0xa78bfa, rot: [Math.PI / 2.6, -0.4, 0.8] },
  ];
  const rings = ringDefs.map((d, i) => {
    if (isMobile && i === 2) return null; // hide outer ring on mobile
    const ring = new THREE.Mesh(
      new THREE.TorusGeometry(d.r, 0.012, 8, 140),
      new THREE.MeshBasicMaterial({ color: d.c, transparent: true, opacity: 0.5 }),
    );
    ring.rotation.set(...d.rot);
    group.add(ring);
    return ring;
  });

  // --- Particles: random spherical shell ---
  const count = isMobile ? 280 : window.innerWidth < 1024 ? 500 : 900;
  const pGeo = new THREE.BufferGeometry();
  const pPos = new Float32Array(count * 3);
  const pCol = new Float32Array(count * 3);
  for (let i = 0; i < count; i++) {
    const r = 3.2 + Math.random() * 2.6;
    const theta = Math.random() * Math.PI * 2;
    const phi = Math.acos(2 * Math.random() - 1);
    pPos[i * 3] = r * Math.sin(phi) * Math.cos(theta);
    pPos[i * 3 + 1] = r * Math.sin(phi) * Math.sin(theta);
    pPos[i * 3 + 2] = r * Math.cos(phi);
    tmp.lerpColors(cA, cB, Math.random());
    pCol[i * 3] = tmp.r; pCol[i * 3 + 1] = tmp.g; pCol[i * 3 + 2] = tmp.b;
  }
  pGeo.setAttribute("position", new THREE.BufferAttribute(pPos, 3));
  pGeo.setAttribute("color", new THREE.BufferAttribute(pCol, 3));
  // Soft round sprite so particles render as dots, not squares.
  const spriteCanvas = document.createElement("canvas");
  spriteCanvas.width = spriteCanvas.height = 32;
  const sctx = spriteCanvas.getContext("2d");
  const grad = sctx.createRadialGradient(16, 16, 0, 16, 16, 16);
  grad.addColorStop(0, "rgba(255,255,255,1)");
  grad.addColorStop(0.4, "rgba(255,255,255,0.6)");
  grad.addColorStop(1, "rgba(255,255,255,0)");
  sctx.fillStyle = grad;
  sctx.fillRect(0, 0, 32, 32);
  const particles = new THREE.Points(
    pGeo,
    new THREE.PointsMaterial({
      size: 0.09, map: new THREE.CanvasTexture(spriteCanvas), vertexColors: true,
      transparent: true, opacity: 0.85,
      depthWrite: false, blending: THREE.AdditiveBlending,
    }),
  );
  group.add(particles);

  // --- Lights (only light cost) ---
  scene.add(new THREE.AmbientLight(0xffffff, 0.5));
  const dir = new THREE.DirectionalLight(0x7c3aed, 2.2);
  dir.position.set(5, 5, 5);
  scene.add(dir);
  const point = new THREE.PointLight(0x3b82f6, 18, 20, 2);
  point.position.set(-5, -2, 3);
  scene.add(point);

  // --- Pointer parallax (fine pointers only) ---
  const fine = window.matchMedia("(pointer: fine)").matches;
  const mouse = { x: 0, y: 0, tx: 0, ty: 0 };
  const onPointer = (e) => {
    mouse.tx = (e.clientX / window.innerWidth) * 2 - 1;
    mouse.ty = (e.clientY / window.innerHeight) * 2 - 1;
  };
  if (fine && !reduced) window.addEventListener("pointermove", onPointer, { passive: true });

  // --- Sizing: fit the whole centerpiece (outer ring radius 3.05 + margin)
  // inside the .hero-visual box, whichever dimension is limiting. ---
  let fitZ = 8.5;
  function resize() {
    const box = canvas.parentElement;
    if (!box) return;
    const w = box.clientWidth, h = box.clientHeight;
    if (!w || !h) return;
    renderer.setSize(w, h, false);
    camera.aspect = w / h;
    baseScale = window.innerWidth < 768 || coarse ? 0.62 : 0.82;
    const effR = 3.2 * baseScale;
    const tanHalf = Math.tan(THREE.MathUtils.degToRad(camera.fov / 2));
    fitZ = Math.max(effR / tanHalf, effR / (tanHalf * camera.aspect)) * 1.04;
    camera.position.z = fitZ;
    camera.updateProjectionMatrix();
    if (reduced) renderFrame(0);
  }

  let raf = 0;
  let inView = true;
  const clock = new THREE.Clock();

  const introStart = performance.now();
  function renderFrame(delta) {
    mouse.x += (mouse.tx - mouse.x) * 0.05;
    mouse.y += (mouse.ty - mouse.y) * 0.05;
    knot.rotation.y += delta * 0.16;
    knot.rotation.x += delta * 0.06;
    shell.rotation.y -= delta * 0.06;
    particles.rotation.y += delta * 0.025; // slow ambient drift
    rings.forEach((ring, i) => { if (ring) ring.rotation.z += delta * 0.15 * (i % 2 ? -1 : 1); });
    // Entrance: ease from 72% scale + slight drop over 1.4s (skipped when reduced).
    if (reduced) {
      group.scale.setScalar(baseScale);
      group.position.y = 0;
    } else {
      const t = Math.min(1, (performance.now() - introStart) / 1400);
      const e = 1 - Math.pow(1 - t, 3);
      group.scale.setScalar(baseScale * (0.72 + 0.28 * e));
      group.position.y = (1 - e) * -0.35;
    }
    group.rotation.y = mouse.x * 0.25 + scrollProxy.v * Math.PI * 1.5;
    group.rotation.x = scrollProxy.v * 0.6;
    camera.position.x = mouse.x * 0.4;
    camera.position.y = -mouse.y * 0.3;
    camera.position.z = fitZ;
    camera.lookAt(0, 0, 0);
    renderer.render(scene, camera);
  }

  function loop() {
    raf = requestAnimationFrame(loop);
    if (document.hidden || !inView) return; // paused, but keep RAF cheap
    const delta = Math.min(clock.getDelta(), 0.05);
    renderFrame(delta);
  }

  function stop() {
    cancelAnimationFrame(raf);
    raf = 0;
  }

  resize();
  window.addEventListener("resize", resize);

  if (reduced) {
    knot.rotation.set(0.35, 0.5, 0);
    renderFrame(0);
  } else {
    if ("IntersectionObserver" in window) {
      new IntersectionObserver(([entry]) => {
        inView = entry.isIntersecting;
        clock.getDelta(); // discard paused time so motion doesn't jump
      }, { threshold: 0 }).observe(canvas);
    }
    loop();
  }

  window.addEventListener("pagehide", () => {
    stop();
    window.removeEventListener("pointermove", onPointer);
    window.removeEventListener("resize", resize);
    knotGeo.dispose();
    particles.geometry.dispose();
    particles.material.dispose();
    renderer.dispose();
  }, { once: true });
}
