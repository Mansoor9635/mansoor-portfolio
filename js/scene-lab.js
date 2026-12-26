/* ==========================================================================
   INTERACTIVE 3D LAB — Emerald Glass Morphing Sculpture (Three.js + Fallback)
   Supports MORPH (custom GLSL vertex shader), GLASS (crystal), and WIRE modes
   Drag to orbit with momentum · pauses cleanly when scrolled offscreen!
   ========================================================================== */

const THREE_URL = "https://cdn.jsdelivr.net/npm/three@0.170.0/build/three.module.js";

function initFallbackLab(canvas) {
  const ctx = canvas.getContext("2d");
  if (!ctx) return { setMode: () => {}, destroy: () => {} };

  let mode = "morph";
  let rafId = 0;
  let visible = true;
  let rotY = 0;
  let rotX = 0.35;

  function resize() {
    const rect = canvas.parentElement.getBoundingClientRect();
    const dpr = Math.min(window.devicePixelRatio || 1, 1.5);
    canvas.width = Math.max(1, rect.width * dpr);
    canvas.height = Math.max(1, rect.height * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  }

  resize();
  window.addEventListener("resize", resize, { passive: true });
  const io = new IntersectionObserver((e) => { visible = e[0]?.isIntersecting ?? true; });
  io.observe(canvas);

  function loop(t) {
    rafId = requestAnimationFrame(loop);
    if (!visible) return;
    const rect = canvas.parentElement.getBoundingClientRect();
    const w = rect.width;
    const h = rect.height;
    ctx.clearRect(0, 0, w, h);

    rotY += 0.008;
    const r = Math.min(w, h) * 0.28;
    const cx = w * 0.5;
    const cy = h * 0.5;

    const grad = ctx.createRadialGradient(cx, cy, r * 0.1, cx, cy, r * 1.6);
    grad.addColorStop(0, "rgba(0, 232, 123, 0.35)");
    grad.addColorStop(0.5, "rgba(11, 93, 56, 0.16)");
    grad.addColorStop(1, "rgba(4, 10, 6, 0)");
    ctx.fillStyle = grad;
    ctx.beginPath();
    ctx.arc(cx, cy, r * 1.6, 0, Math.PI * 2);
    ctx.fill();

    // Orbiting rings
    const rings = mode === "wire" ? 7 : 5;
    for (let i = 0; i < rings; i++) {
      const a = rotY + (i * Math.PI) / rings;
      const rx = r * (0.65 + (i % 2) * 0.38);
      const ry = r * Math.abs(Math.cos(a)) * 0.72 + r * 0.22;
      ctx.save();
      ctx.translate(cx, cy);
      ctx.rotate(rotX + i * 0.35 + Math.sin(t * 0.0007 + i) * 0.18);
      ctx.strokeStyle = i % 2 === 0 ? "rgba(0, 232, 123, 0.8)" : "rgba(194, 255, 223, 0.36)";
      ctx.lineWidth = mode === "glass" ? 2 : 1.1;
      ctx.beginPath();
      ctx.ellipse(0, 0, rx, ry, 0, 0, Math.PI * 2);
      ctx.stroke();
      ctx.restore();
    }
  }

  rafId = requestAnimationFrame(loop);
  return {
    setMode(m) { mode = m; },
    destroy() {
      cancelAnimationFrame(rafId);
      io.disconnect();
      window.removeEventListener("resize", resize);
    },
  };
}

export async function initLabScene(canvas, viewportEl) {
  if (!canvas || !viewportEl) return { setMode: () => {}, destroy: () => {} };

  let THREE;
  try {
    THREE = await import(THREE_URL);
  } catch {
    return initFallbackLab(canvas);
  }

  let renderer;
  try {
    renderer = new THREE.WebGLRenderer({
      canvas,
      antialias: true,
      alpha: true,
      powerPreference: "high-performance",
    });
  } catch {
    return initFallbackLab(canvas);
  }

  const isMobile = window.innerWidth < 768;
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, isMobile ? 1.25 : 1.75));
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.25;

  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(42, 16 / 9, 0.1, 100);
  camera.position.set(0, 0.1, isMobile ? 6.4 : 5.4);

  const rig = new THREE.Group();
  scene.add(rig);

  // Dramatic studio emerald lighting
  const ambient = new THREE.AmbientLight(0x9effcf, 0.45);
  scene.add(ambient);

  const keyLight = new THREE.DirectionalLight(0x00e87b, 3.2);
  keyLight.position.set(4, 3.5, 4);
  scene.add(keyLight);

  const rimLight = new THREE.PointLight(0xb8ffe0, 26, 20);
  rimLight.position.set(-4.2, 2.2, 3);
  scene.add(rimLight);

  const backLight = new THREE.PointLight(0x0b7544, 34, 24);
  backLight.position.set(0, -3.5, -3.5);
  scene.add(backLight);

  // 1) Custom GLSL Morphing Bioluminescent Sculpture
  const morphGeo = new THREE.IcosahedronGeometry(1.42, isMobile ? 4 : 5);
  const morphMat = new THREE.ShaderMaterial({
    uniforms: {
      uTime: { value: 0 },
      uPointer: { value: new THREE.Vector2(0, 0) },
      uColorA: { value: new THREE.Color(0x031109) },
      uColorB: { value: new THREE.Color(0x0b6b3e) },
      uColorC: { value: new THREE.Color(0x00e87b) },
      uColorD: { value: new THREE.Color(0xc2ffdf) },
    },
    vertexShader: `
      uniform float uTime;
      uniform vec2 uPointer;
      varying vec3 vNormal;
      varying vec3 vWorldPos;
      varying float vDisp;

      void main() {
        vec3 p = position;
        float t = uTime * 0.85;
        float wave1 = sin(p.x * 2.6 + t) * cos(p.y * 2.4 - t * 0.7) * sin(p.z * 2.3 + t * 0.5);
        float wave2 = sin(p.x * 4.8 - t * 1.1 + uPointer.x * 2.0) * sin(p.y * 4.2 + t * 0.9 + uPointer.y * 2.0);
        float disp = wave1 * 0.22 + wave2 * 0.08;
        vDisp = disp;
        vec3 displaced = p + normal * disp;
        vec4 wp = modelMatrix * vec4(displaced, 1.0);
        vWorldPos = wp.xyz;
        vNormal = normalize(normalMatrix * normal);
        gl_Position = projectionMatrix * viewMatrix * wp;
      }
    `,
    fragmentShader: `
      uniform vec3 uColorA;
      uniform vec3 uColorB;
      uniform vec3 uColorC;
      uniform vec3 uColorD;
      varying vec3 vNormal;
      varying vec3 vWorldPos;
      varying float vDisp;

      void main() {
        vec3 viewDir = normalize(cameraPosition - vWorldPos);
        float fresnel = pow(1.0 - max(dot(normalize(vNormal), viewDir), 0.0), 2.5);
        float band = smoothstep(-0.22, 0.24, vDisp);

        vec3 col = mix(uColorA, uColorB, band);
        col = mix(col, uColorC, fresnel * 0.95);
        col = mix(col, uColorD, pow(fresnel, 3.6) * 0.72 + smoothstep(0.16, 0.28, vDisp) * 0.28);

        gl_FragColor = vec4(col, 1.0);
      }
    `,
  });
  const morphMesh = new THREE.Mesh(morphGeo, morphMat);
  rig.add(morphMesh);

  // 2) Faceted Emerald Crystal Glass Mode
  const glassGeo = new THREE.OctahedronGeometry(1.58, 1);
  const glassMat = new THREE.MeshPhysicalMaterial({
    color: 0x0bd475,
    emissive: 0x042616,
    emissiveIntensity: 0.7,
    roughness: 0.08,
    metalness: 0.18,
    transmission: 0.0,
    clearcoat: 1.0,
    clearcoatRoughness: 0.05,
    flatShading: true,
    transparent: true,
    opacity: 0.92,
  });
  const glassCore = new THREE.Mesh(
    new THREE.TorusKnotGeometry(0.68, 0.2, 96, 16),
    new THREE.MeshStandardMaterial({ color: 0xc2ffdf, emissive: 0x00e87b, emissiveIntensity: 0.55, metalness: 0.85, roughness: 0.2 })
  );
  const glassGroup = new THREE.Group();
  glassGroup.add(new THREE.Mesh(glassGeo, glassMat), glassCore);
  glassGroup.visible = false;
  rig.add(glassGroup);

  // 3) Architectural Wireframe + Vertex Nodes Mode
  const wireGroup = new THREE.Group();
  const wireGeo = new THREE.IcosahedronGeometry(1.62, 2);
  const wireMesh = new THREE.Mesh(
    wireGeo,
    new THREE.MeshBasicMaterial({ color: 0x00e87b, wireframe: true, transparent: true, opacity: 0.65 })
  );
  const wireNodes = new THREE.Points(
    wireGeo,
    new THREE.PointsMaterial({ color: 0xc2ffdf, size: 0.075, transparent: true, opacity: 0.95 })
  );
  const innerCore = new THREE.Mesh(
    new THREE.IcosahedronGeometry(0.68, 0),
    new THREE.MeshBasicMaterial({ color: 0x00e87b, wireframe: true, transparent: true, opacity: 0.32 })
  );
  wireGroup.add(wireMesh, wireNodes, innerCore);
  wireGroup.visible = false;
  rig.add(wireGroup);

  // Orbital precision rings
  const ringMat1 = new THREE.MeshBasicMaterial({ color: 0x00e87b, transparent: true, opacity: 0.32 });
  const ring1 = new THREE.Mesh(new THREE.TorusGeometry(2.25, 0.009, 8, 128), ringMat1);
  ring1.rotation.x = Math.PI * 0.42;
  rig.add(ring1);

  const ringMat2 = new THREE.MeshBasicMaterial({ color: 0xc2ffdf, transparent: true, opacity: 0.18 });
  const ring2 = new THREE.Mesh(new THREE.TorusGeometry(2.65, 0.006, 8, 128), ringMat2);
  ring2.rotation.set(Math.PI * 0.25, Math.PI * 0.3, 0);
  rig.add(ring2);

  // Soft glowing particle field
  const count = isMobile ? 160 : 380;
  const positions = new Float32Array(count * 3);
  for (let i = 0; i < count; i++) {
    const rad = 2.6 + Math.random() * 4.2;
    const theta = Math.random() * Math.PI * 2;
    const phi = Math.acos(2 * Math.random() - 1);
    positions[i * 3] = rad * Math.sin(phi) * Math.cos(theta);
    positions[i * 3 + 1] = rad * Math.sin(phi) * Math.sin(theta);
    positions[i * 3 + 2] = rad * Math.cos(phi);
  }
  const particleGeo = new THREE.BufferGeometry();
  particleGeo.setAttribute("position", new THREE.BufferAttribute(positions, 3));
  const particles = new THREE.Points(
    particleGeo,
    new THREE.PointsMaterial({ color: 0x5cffb0, size: 0.032, transparent: true, opacity: 0.65, blending: THREE.AdditiveBlending })
  );
  scene.add(particles);

  let mode = "morph";
  let isVisible = true;
  let dragging = false;
  let lastX = 0;
  let lastY = 0;
  let velX = 0;
  let velY = 0;
  let targetRotX = 0.15;
  let targetRotY = 0;
  let pointerX = 0;
  let pointerY = 0;
  let rafId = 0;

  function resize() {
    const rect = viewportEl.getBoundingClientRect();
    const w = Math.max(1, rect.width);
    const h = Math.max(1, rect.height);
    camera.aspect = w / h;
    camera.updateProjectionMatrix();
    renderer.setSize(w, h, false);
  }

  resize();

  function onDown(e) {
    dragging = true;
    lastX = e.clientX;
    lastY = e.clientY;
  }

  function onMove(e) {
    const rect = viewportEl.getBoundingClientRect();
    pointerX = ((e.clientX - rect.left) / Math.max(rect.width, 1)) * 2 - 1;
    pointerY = -(((e.clientY - rect.top) / Math.max(rect.height, 1)) * 2 - 1);

    if (!dragging) return;
    const dx = e.clientX - lastX;
    const dy = e.clientY - lastY;
    lastX = e.clientX;
    lastY = e.clientY;
    velY = dx * 0.008;
    velX = dy * 0.008;
    targetRotY += velY;
    targetRotX = Math.max(-1.2, Math.min(1.2, targetRotX + velX));
  }

  function onUp() {
    dragging = false;
  }

  viewportEl.addEventListener("pointerdown", onDown);
  window.addEventListener("pointermove", onMove, { passive: true });
  window.addEventListener("pointerup", onUp);
  window.addEventListener("resize", resize, { passive: true });

  const io = new IntersectionObserver(
    (entries) => {
      isVisible = entries[0]?.isIntersecting ?? true;
    },
    { threshold: 0.02 }
  );
  io.observe(viewportEl);

  const clock = new THREE.Clock();

  function animate() {
    rafId = requestAnimationFrame(animate);
    if (!isVisible) return;

    const t = clock.getElapsedTime();
    morphMat.uniforms.uTime.value = t;
    morphMat.uniforms.uPointer.value.lerp(new THREE.Vector2(pointerX, pointerY), 0.06);

    if (!dragging) {
      targetRotY += 0.0038 + velY;
      targetRotX += velX;
      velX *= 0.94;
      velY *= 0.94;
    }

    rig.rotation.y += (targetRotY - rig.rotation.y) * 0.08;
    rig.rotation.x += (targetRotX - rig.rotation.x) * 0.08;
    ring1.rotation.z = t * 0.16;
    ring2.rotation.y = -t * 0.12;
    glassCore.rotation.set(t * 0.4, t * 0.55, 0);
    innerCore.rotation.set(-t * 0.35, -t * 0.5, 0);
    particles.rotation.y = t * 0.035;
    particles.rotation.x = Math.sin(t * 0.1) * 0.08;

    renderer.render(scene, camera);
  }

  animate();

  return {
    setMode(next) {
      mode = next;
      morphMesh.visible = mode === "morph";
      glassGroup.visible = mode === "glass";
      wireGroup.visible = mode === "wire";
    },
    destroy() {
      cancelAnimationFrame(rafId);
      io.disconnect();
      viewportEl.removeEventListener("pointerdown", onDown);
      window.removeEventListener("pointermove", onMove);
      window.removeEventListener("pointerup", onUp);
      window.removeEventListener("resize", resize);
      renderer.dispose();
    },
  };
}
