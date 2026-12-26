/* ==========================================================================
   3D SCULPTURAL COLLAGE — Floating Emerald / Chrome / Obsidian Artifacts
   Our original WebGL counterpart to Nothin's tactile cutout collage!
   Pauses cleanly when offscreen for sustained 60-120fps performance.
   ========================================================================== */

const THREE_URL = "https://cdn.jsdelivr.net/npm/three@0.170.0/build/three.module.js";

function initFallbackCollage(canvas) {
  const ctx = canvas.getContext("2d");
  if (!ctx) return { destroy: () => {} };
  let rafId = 0;
  let visible = true;

  function resize() {
    const r = canvas.parentElement.getBoundingClientRect();
    const dpr = Math.min(window.devicePixelRatio || 1, 1.5);
    canvas.width = Math.max(1, r.width * dpr);
    canvas.height = Math.max(1, r.height * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  }
  resize();
  window.addEventListener("resize", resize, { passive: true });
  const io = new IntersectionObserver((e) => { visible = e[0]?.isIntersecting ?? true; });
  io.observe(canvas);

  function loop(t) {
    rafId = requestAnimationFrame(loop);
    if (!visible) return;
    const r = canvas.parentElement.getBoundingClientRect();
    ctx.clearRect(0, 0, r.width, r.height);
    const orbs = [
      { x: r.width * 0.22, y: r.height * 0.28 + Math.sin(t * 0.001) * 16, s: 70 },
      { x: r.width * 0.62, y: r.height * 0.72 + Math.cos(t * 0.0012) * 14, s: 95 },
      { x: r.width * 0.82, y: r.height * 0.2 + Math.sin(t * 0.0009 + 2) * 18, s: 52 },
    ];
    for (const o of orbs) {
      const g = ctx.createRadialGradient(o.x, o.y, 4, o.x, o.y, o.s);
      g.addColorStop(0, "rgba(0, 232, 123, 0.36)");
      g.addColorStop(1, "rgba(4, 10, 6, 0)");
      ctx.fillStyle = g;
      ctx.beginPath();
      ctx.arc(o.x, o.y, o.s, 0, Math.PI * 2);
      ctx.fill();
    }
  }
  rafId = requestAnimationFrame(loop);
  return {
    destroy() {
      cancelAnimationFrame(rafId);
      io.disconnect();
      window.removeEventListener("resize", resize);
    },
  };
}

export async function initCollageScene(canvas, zoneEl) {
  if (!canvas || !zoneEl) return { destroy: () => {} };

  let THREE;
  try {
    THREE = await import(THREE_URL);
  } catch {
    return initFallbackCollage(canvas);
  }

  let renderer;
  try {
    renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true, powerPreference: "high-performance" });
  } catch {
    return initFallbackCollage(canvas);
  }

  const isMobile = window.innerWidth < 768;
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, isMobile ? 1.2 : 1.5));

  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(40, 16 / 10, 0.1, 80);
  camera.position.set(0, 0, 9.2);

  scene.add(new THREE.AmbientLight(0x88ffd0, 0.55));
  const l1 = new THREE.DirectionalLight(0x00e87b, 3.0);
  l1.position.set(6, 5, 5);
  scene.add(l1);
  const l2 = new THREE.PointLight(0xc2ffdf, 32, 30);
  l2.position.set(-6, -2, 6);
  scene.add(l2);
  const l3 = new THREE.DirectionalLight(0x0b5d38, 2.2);
  l3.position.set(0, -6, -4);
  scene.add(l3);

  const emeraldGlass = new THREE.MeshPhysicalMaterial({
    color: 0x0ed479,
    emissive: 0x042b18,
    emissiveIntensity: 0.65,
    metalness: 0.35,
    roughness: 0.12,
    clearcoat: 1,
    clearcoatRoughness: 0.08,
  });

  const obsidianChrome = new THREE.MeshStandardMaterial({
    color: 0x101f17,
    metalness: 0.92,
    roughness: 0.18,
  });

  const brightWire = new THREE.MeshBasicMaterial({
    color: 0x00e87b,
    wireframe: true,
    transparent: true,
    opacity: 0.55,
  });

  const mintChrome = new THREE.MeshStandardMaterial({
    color: 0xa6ffd4,
    metalness: 0.86,
    roughness: 0.14,
  });

  const sculptures = [
    {
      mesh: new THREE.Mesh(new THREE.TorusKnotGeometry(0.9, 0.27, 84, 14), emeraldGlass),
      base: [-3.9, 1.55, -0.5],
      speed: [0.22, 0.31, 0.08],
      floatAmp: 0.32,
      phase: 0.2,
    },
    {
      mesh: new THREE.Mesh(new THREE.DodecahedronGeometry(0.98, 0), obsidianChrome),
      base: [4.1, 1.35, -1.2],
      speed: [-0.24, 0.18, 0.15],
      floatAmp: 0.28,
      phase: 1.8,
    },
    {
      mesh: new THREE.Mesh(new THREE.IcosahedronGeometry(1.12, 1), brightWire),
      base: [-1.1, -1.9, -0.8],
      speed: [0.16, -0.26, 0.1],
      floatAmp: 0.24,
      phase: 3.1,
    },
    {
      mesh: new THREE.Mesh(new THREE.TorusGeometry(0.95, 0.12, 16, 64), mintChrome),
      base: [3.2, -1.8, -0.2],
      speed: [0.28, 0.14, -0.2],
      floatAmp: 0.3,
      phase: 4.5,
    },
    {
      mesh: new THREE.Mesh(new THREE.OctahedronGeometry(0.66, 0), emeraldGlass),
      base: [0.4, 2.25, -1.6],
      speed: [-0.32, 0.24, 0.12],
      floatAmp: 0.22,
      phase: 5.2,
    },
  ];

  for (const s of sculptures) {
    s.mesh.position.set(...s.base);
    scene.add(s.mesh);
  }

  let isVisible = true;
  let pointerX = 0;
  let pointerY = 0;
  let rafId = 0;

  function resize() {
    const r = zoneEl.getBoundingClientRect();
    camera.aspect = Math.max(1, r.width) / Math.max(1, r.height);
    camera.updateProjectionMatrix();
    renderer.setSize(Math.max(1, r.width), Math.max(1, r.height), false);
  }

  resize();

  function onMove(e) {
    pointerX = (e.clientX / Math.max(window.innerWidth, 1) - 0.5) * 2;
    pointerY = -(e.clientY / Math.max(window.innerHeight, 1) - 0.5) * 2;
  }

  window.addEventListener("pointermove", onMove, { passive: true });
  window.addEventListener("resize", resize, { passive: true });

  const io = new IntersectionObserver((entries) => {
    isVisible = entries[0]?.isIntersecting ?? true;
  }, { threshold: 0.01 });
  io.observe(zoneEl);

  const clock = new THREE.Clock();

  function tick() {
    rafId = requestAnimationFrame(tick);
    if (!isVisible) return;
    const t = clock.getElapsedTime();

    const scaleX = isMobile ? 0.52 : 1;
    for (const s of sculptures) {
      s.mesh.rotation.x = t * s.speed[0] + pointerY * 0.35;
      s.mesh.rotation.y = t * s.speed[1] + pointerX * 0.45;
      s.mesh.rotation.z = t * s.speed[2];
      s.mesh.position.x = s.base[0] * scaleX + pointerX * (s.floatAmp * 1.1);
      s.mesh.position.y = s.base[1] + Math.sin(t * 0.9 + s.phase) * s.floatAmp + pointerY * (s.floatAmp * 0.65);
    }

    renderer.render(scene, camera);
  }

  tick();

  return {
    destroy() {
      cancelAnimationFrame(rafId);
      io.disconnect();
      window.removeEventListener("pointermove", onMove);
      window.removeEventListener("resize", resize);
      renderer.dispose();
    },
  };
}
