/* ==========================================================================
   HERO FLUID-REVEAL WEBGL SHADER
   Nothin'-inspired cursor mask-reveal over giant typography — reimagined as
   a bioluminescent emerald liquid plasma shader with zero MP4 downloads!
   ========================================================================== */

const VERT_SRC = `
  attribute vec2 aPos;
  varying vec2 vUv;
  void main() {
    vUv = aPos * 0.5 + 0.5;
    gl_Position = vec4(aPos, 0.0, 1.0);
  }
`;

const FRAG_SRC = `
  precision highp float;
  varying vec2 vUv;

  uniform float uTime;
  uniform vec2 uRes;
  uniform vec2 uMouse;
  uniform float uTheme; // 0.0 = botanical light hero, 1.0 = obsidian dark hero
  uniform sampler2D uMask; // R = interactive cursor trail, G = wordmark alpha

  // Smooth value noise
  float hash(vec2 p) {
    return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453123);
  }

  float noise(vec2 p) {
    vec2 i = floor(p);
    vec2 f = fract(p);
    vec2 u = f * f * (3.0 - 2.0 * f);
    return mix(
      mix(hash(i + vec2(0.0, 0.0)), hash(i + vec2(1.0, 0.0)), u.x),
      mix(hash(i + vec2(0.0, 1.0)), hash(i + vec2(1.0, 1.0)), u.x),
      u.y
    );
  }

  float fbm(vec2 p) {
    float v = 0.0;
    float a = 0.5;
    mat2 rot = mat2(0.80, 0.60, -0.60, 0.80);
    for (int i = 0; i < 4; i++) {
      v += a * noise(p);
      p = rot * p * 2.02;
      a *= 0.5;
    }
    return v;
  }

  void main() {
    vec2 uv = vUv;
    float aspect = uRes.x / max(uRes.y, 1.0);
    vec2 p = (uv - 0.5) * vec2(aspect, 1.0);

    // Sample offscreen mask buffer (flipped Y for canvas2D alignment)
    vec2 maskSample = texture2D(uMask, vec2(uv.x, 1.0 - uv.y)).rg;
    float trail = maskSample.r;
    float textMask = maskSample.g;

    // Domain-warped organic emerald liquid plasma
    float t = uTime * 0.22;
    vec2 drift = vec2(sin(t * 0.7), cos(t * 0.5)) * 0.35;
    vec2 q = vec2(
      fbm(p * 2.4 + vec2(t * 0.6, -t * 0.35) + uMouse * 0.35),
      fbm(p * 2.4 + vec2(-t * 0.45, t * 0.55) + drift)
    );
    vec2 r = vec2(
      fbm(p * 3.1 + 2.2 * q + vec2(1.7, 9.2) + t * 0.3),
      fbm(p * 3.1 + 2.2 * q + vec2(8.3, 2.8) - t * 0.25)
    );
    float f = fbm(p * 2.6 + 2.6 * r);

    // Botanical emerald color ramp
    vec3 abyss   = vec3(0.015, 0.042, 0.025);
    vec3 forest  = vec3(0.039, 0.29, 0.165);
    vec3 jade    = vec3(0.086, 0.66, 0.39);
    vec3 signal  = vec3(0.0, 0.91, 0.48);
    vec3 mint    = vec3(0.76, 1.0, 0.88);

    vec3 plasma = mix(abyss, forest, smoothstep(0.15, 0.48, f));
    plasma = mix(plasma, jade, smoothstep(0.40, 0.70, f));
    plasma = mix(plasma, signal, smoothstep(0.62, 0.86, f + length(q) * 0.16));
    float crest = smoothstep(0.78, 0.96, length(r));
    plasma = mix(plasma, mint, crest * 0.55);

    // Subtle film grain to elevate flat gradients
    float grain = (hash(uv * uRes + fract(uTime * 10.0)) - 0.5) * 0.028;
    plasma += grain;

    // Theme surface base
    vec3 bgBase = mix(vec3(0.953, 0.969, 0.949), vec3(0.016, 0.039, 0.024), uTheme);
    vec3 textInk = mix(vec3(0.024, 0.075, 0.047), vec3(0.918, 0.953, 0.925), uTheme);

    // Ambient subtle emerald aurora in background
    float ambientDist = length(p - vec2(0.32 * sin(t * 0.6), 0.14 * cos(t * 0.45)));
    float ambientHalo = exp(-ambientDist * 1.9) * mix(0.055, 0.16, uTheme);
    vec3 color = mix(bgBase, signal, ambientHalo * 0.65);

    // Crisp faint dot-grid lattice on hero canvas (gallery precision)
    vec2 gridUv = fract(uv * vec2(aspect * 18.0, 18.0));
    float dotDist = length(gridUv - 0.5);
    float dotMask = smoothstep(0.07, 0.02, dotDist) * mix(0.045, 0.07, uTheme);
    color = mix(color, mix(forest, signal, uTheme), dotMask);

    // Organic warped trail mask edge for liquid ink portal reveal
    float warpedTrail = trail + (q.x - 0.5) * 0.24 * smoothstep(0.02, 0.55, trail);
    float reveal = smoothstep(0.16, 0.52, warpedTrail);
    float rim = smoothstep(0.08, 0.24, warpedTrail) - reveal;

    // Composite hero wordmark: solid ink normally, alive plasma inside & under cursor reveal
    float innerSheen = smoothstep(0.32, 0.85, f) * mix(0.28, 0.52, uTheme);
    vec3 letterFill = mix(textInk, plasma * 1.15, max(innerSheen, reveal * 0.95));
    color = mix(color, letterFill, textMask);

    // Liquid cursor blob reveals emerald plasma field around & through typography
    vec3 portalCol = mix(plasma, mint, smoothstep(0.0, 1.0, rim) * 0.35);
    color = mix(color, portalCol, reveal * mix(0.86, 0.92, uTheme));

    // Where the portal crosses the wordmark, invert letters to crisp bright mint/obsidian for editorial drama
    float crossText = reveal * textMask;
    color = mix(color, mix(mint, vec3(0.02, 0.06, 0.035), uTheme * 0.8), crossText * 0.72);

    // Delicate glowing rim around liquid ink edge
    color = mix(color, signal, rim * mix(0.45, 0.65, uTheme));

    gl_FragColor = vec4(color, 1.0);
  }
`;

function compileShader(gl, type, src) {
  const s = gl.createShader(type);
  gl.shaderSource(s, src);
  gl.compileShader(s);
  if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) {
    gl.deleteShader(s);
    return null;
  }
  return s;
}

export function initHeroShader(canvas, fallbackSvg, heroEl) {
  if (!canvas || !heroEl) return { setTheme: () => {}, destroy: () => {} };

  const prefersReduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const gl = canvas.getContext("webgl", { alpha: false, antialias: false, powerPreference: "high-performance" });

  if (!gl) {
    if (fallbackSvg) fallbackSvg.classList.add("is-fallback");
    return { setTheme: () => {}, destroy: () => {} };
  }

  const vs = compileShader(gl, gl.VERTEX_SHADER, VERT_SRC);
  const fs = compileShader(gl, gl.FRAGMENT_SHADER, FRAG_SRC);
  if (!vs || !fs) {
    if (fallbackSvg) fallbackSvg.classList.add("is-fallback");
    return { setTheme: () => {}, destroy: () => {} };
  }

  const prog = gl.createProgram();
  gl.attachShader(prog, vs);
  gl.attachShader(prog, fs);
  gl.linkProgram(prog);
  if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) {
    if (fallbackSvg) fallbackSvg.classList.add("is-fallback");
    return { setTheme: () => {}, destroy: () => {} };
  }

  gl.useProgram(prog);

  // Fullscreen quad
  const buf = gl.createBuffer();
  gl.bindBuffer(gl.ARRAY_BUFFER, buf);
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]), gl.STATIC_DRAW);
  const aPos = gl.getAttribLocation(prog, "aPos");
  gl.enableVertexAttribArray(aPos);
  gl.vertexAttribPointer(aPos, 2, gl.FLOAT, false, 0, 0);

  const uTime = gl.getUniformLocation(prog, "uTime");
  const uRes = gl.getUniformLocation(prog, "uRes");
  const uMouse = gl.getUniformLocation(prog, "uMouse");
  const uTheme = gl.getUniformLocation(prog, "uTheme");
  const uMask = gl.getUniformLocation(prog, "uMask");

  // Offscreen dual-channel mask canvas: R = cursor ink trail, G = crisp MANSOOR. wordmark
  const maskCanvas = document.createElement("canvas");
  const maskCtx = maskCanvas.getContext("2d");

  const trailCanvas = document.createElement("canvas");
  const trailCtx = trailCanvas.getContext("2d");

  const textCanvas = document.createElement("canvas");
  const textCtx = textCanvas.getContext("2d");

  const tex = gl.createTexture();
  gl.bindTexture(gl.TEXTURE_2D, tex);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);

  let width = 1;
  let height = 1;
  let dpr = 1;
  let targetTheme = document.documentElement.dataset.theme === "dark" ? 1 : 0;
  let currentTheme = targetTheme;
  let pointer = { x: 0.5, y: 0.5, px: 0.5, py: 0.5, active: false, lastMove: 0 };
  let isVisible = true;
  let rafId = 0;
  let scrollShiftY = 0;

  function drawWordmarkMask() {
    const w = textCanvas.width;
    const h = textCanvas.height;
    textCtx.clearRect(0, 0, w, h);

    // Draw razor-sharp MANSOOR. spanning ~92% of viewport width
    const word = "MANSOOR.";
    const fontFamily = '"Syne", "Bricolage Grotesque", system-ui, sans-serif';
    const testSize = 200;
    textCtx.font = `800 ${testSize}px ${fontFamily}`;
    const measured = textCtx.measureText(word).width || 1000;
    const targetW = w * 0.91;
    const finalSize = Math.min(testSize * (targetW / measured), h * 0.34);

    textCtx.font = `800 ${finalSize}px ${fontFamily}`;
    textCtx.textAlign = "center";
    textCtx.textBaseline = "middle";
    textCtx.fillStyle = "rgb(0, 255, 0)";
    const yPos = h * 0.52 - scrollShiftY * h * 0.16;
    textCtx.fillText(word, w * 0.5, yPos);
  }

  function resize() {
    const rect = heroEl.getBoundingClientRect();
    const isMobile = window.innerWidth < 768;
    dpr = Math.min(window.devicePixelRatio || 1, isMobile ? 1.25 : 1.6);
    width = Math.max(1, Math.floor(rect.width * dpr));
    height = Math.max(1, Math.floor(rect.height * dpr));
    canvas.width = width;
    canvas.height = height;
    gl.viewport(0, 0, width, height);

    // Keep offscreen mask crisp for typography while ultra-fast to upload
    const mw = Math.min(1024, Math.max(384, Math.floor(rect.width * 0.8)));
    const mh = Math.max(256, Math.floor(mw * (rect.height / Math.max(rect.width, 1))));
    maskCanvas.width = mw;
    maskCanvas.height = mh;
    trailCanvas.width = Math.floor(mw * 0.5);
    trailCanvas.height = Math.floor(mh * 0.5);
    textCanvas.width = mw;
    textCanvas.height = mh;

    trailCtx.fillStyle = "#000000";
    trailCtx.fillRect(0, 0, trailCanvas.width, trailCanvas.height);

    drawWordmarkMask();
  }

  function stampTrail(nx, ny, radiusPx, strength = 0.72) {
    const tw = trailCanvas.width;
    const th = trailCanvas.height;
    const x = nx * tw;
    const y = ny * th;
    const g = trailCtx.createRadialGradient(x, y, 0, x, y, radiusPx);
    g.addColorStop(0, `rgba(255, 0, 0, ${strength})`);
    g.addColorStop(0.55, `rgba(255, 0, 0, ${strength * 0.48})`);
    g.addColorStop(1, "rgba(255, 0, 0, 0)");
    trailCtx.globalCompositeOperation = "lighter";
    trailCtx.fillStyle = g;
    trailCtx.beginPath();
    trailCtx.arc(x, y, radiusPx, 0, Math.PI * 2);
    trailCtx.fill();
    trailCtx.globalCompositeOperation = "source-over";
  }

  function onPointerMove(e) {
    const rect = heroEl.getBoundingClientRect();
    const x = (e.clientX - rect.left) / Math.max(rect.width, 1);
    const y = (e.clientY - rect.top) / Math.max(rect.height, 1);
    if (x < -0.1 || x > 1.1 || y < -0.1 || y > 1.1) return;
    pointer.px = pointer.x;
    pointer.py = pointer.y;
    pointer.x = x;
    pointer.y = y;
    pointer.active = true;
    pointer.lastMove = performance.now();

    const dist = Math.hypot(x - pointer.px, y - pointer.py);
    const steps = Math.max(1, Math.min(8, Math.ceil(dist * 32)));
    const r = Math.max(24, Math.min(trailCanvas.width, trailCanvas.height) * 0.16);
    for (let i = 1; i <= steps; i++) {
      const f = i / steps;
      stampTrail(pointer.px + (x - pointer.px) * f, pointer.py + (y - pointer.py) * f, r, 0.28);
    }
  }

  function onTouchMove(e) {
    if (!e.touches.length) return;
    onPointerMove(e.touches[0]);
  }

  // Wait for fonts so Syne wordmark renders razor-sharp
  if (document.fonts && document.fonts.ready) {
    document.fonts.ready.then(() => {
      drawWordmarkMask();
    });
  }

  resize();
  // Hide static SVG fallback smoothly once shader renders
  if (fallbackSvg) fallbackSvg.classList.remove("is-fallback");

  window.addEventListener("resize", resize, { passive: true });
  window.addEventListener("pointermove", onPointerMove, { passive: true });
  heroEl.addEventListener("touchmove", onTouchMove, { passive: true });

  const io = new IntersectionObserver(
    (entries) => {
      isVisible = entries[0]?.isIntersecting ?? true;
    },
    { threshold: 0.01 }
  );
  io.observe(heroEl);

  let start = performance.now();

  function frame(now) {
    rafId = requestAnimationFrame(frame);
    if (!isVisible) return;

    const elapsed = (now - start) * 0.001;
    currentTheme += (targetTheme - currentTheme) * 0.08;

    // Gentle fade on trail buffer so ink dissolves smoothly
    trailCtx.globalCompositeOperation = "source-over";
    trailCtx.fillStyle = "rgba(0, 0, 0, 0.045)";
    trailCtx.fillRect(0, 0, trailCanvas.width, trailCanvas.height);

    // Subtle autonomous orbital ripple when idle so hero always feels alive
    const idleTime = now - pointer.lastMove;
    if (idleTime > 1200 && !prefersReduced) {
      const ax = 0.5 + Math.cos(elapsed * 0.52) * 0.28 + Math.sin(elapsed * 0.29) * 0.08;
      const ay = 0.52 + Math.sin(elapsed * 0.67) * 0.14;
      const r = Math.max(24, Math.min(trailCanvas.width, trailCanvas.height) * 0.17);
      stampTrail(ax, ay, r, 0.12);
    }

    // Combine R (trail) + G (wordmark) into maskCanvas
    maskCtx.globalCompositeOperation = "source-over";
    maskCtx.fillStyle = "#000000";
    maskCtx.fillRect(0, 0, maskCanvas.width, maskCanvas.height);
    maskCtx.drawImage(trailCanvas, 0, 0, maskCanvas.width, maskCanvas.height);
    maskCtx.globalCompositeOperation = "screen";
    maskCtx.drawImage(textCanvas, 0, 0, maskCanvas.width, maskCanvas.height);
    maskCtx.globalCompositeOperation = "source-over";

    gl.bindTexture(gl.TEXTURE_2D, tex);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, maskCanvas);

    gl.uniform1f(uTime, prefersReduced ? 1.2 : elapsed);
    gl.uniform2f(uRes, width, height);
    gl.uniform2f(uMouse, pointer.x - 0.5, 0.5 - pointer.y);
    gl.uniform1f(uTheme, currentTheme);
    gl.uniform1i(uMask, 0);

    gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
  }

  rafId = requestAnimationFrame(frame);

  return {
    setTheme(isDark) {
      targetTheme = isDark ? 1 : 0;
    },
    setScrollProgress(p) {
      const next = Math.max(0, Math.min(1, p));
      if (Math.abs(next - scrollShiftY) > 0.002) {
        scrollShiftY = next;
        drawWordmarkMask();
      }
    },
    destroy() {
      cancelAnimationFrame(rafId);
      io.disconnect();
      window.removeEventListener("resize", resize);
      window.removeEventListener("pointermove", onPointerMove);
      heroEl.removeEventListener("touchmove", onTouchMove);
    },
  };
}
