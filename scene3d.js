// Calm, interactive 3D geometric sculpture inside the hero profile card.
// Uses Three.js WebGL when online and falls back to a smooth native 3D canvas projection offline.

async function initThree(canvas, wrap) {
  const THREE = await import("https://cdn.jsdelivr.net/npm/three@0.170.0/build/three.module.js");

  const renderer = new THREE.WebGLRenderer({ canvas, alpha: true, antialias: true });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));

  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(40, 1, 0.1, 50);
  camera.position.set(0, 0, 5.2);

  function resize() {
    const rect = wrap.getBoundingClientRect();
    if (!rect.width || !rect.height) return;
    renderer.setSize(rect.width, rect.height, false);
    camera.aspect = rect.width / rect.height;
    camera.updateProjectionMatrix();
  }
  resize();
  window.addEventListener("resize", resize);

  const ambient = new THREE.AmbientLight(0xffffff, 0.9);
  scene.add(ambient);

  const keyLight = new THREE.PointLight(0x2dd4bf, 18, 16);
  keyLight.position.set(3, 2.5, 3);
  scene.add(keyLight);

  const group = new THREE.Group();
  scene.add(group);

  const coreGeo = new THREE.IcosahedronGeometry(0.95, 0);
  const coreMat = new THREE.MeshStandardMaterial({
    color: 0x2dd4bf,
    emissive: 0x0f766e,
    emissiveIntensity: 0.35,
    roughness: 0.28,
    metalness: 0.65,
    flatShading: true
  });
  const core = new THREE.Mesh(coreGeo, coreMat);
  group.add(core);

  const wireGeo = new THREE.IcosahedronGeometry(1.25, 1);
  const wireMat = new THREE.MeshBasicMaterial({
    color: 0x99f6e4,
    wireframe: true,
    transparent: true,
    opacity: 0.22
  });
  const wire = new THREE.Mesh(wireGeo, wireMat);
  group.add(wire);

  const ringGeo = new THREE.TorusGeometry(1.85, 0.014, 12, 80);
  const ringMat = new THREE.MeshBasicMaterial({
    color: 0x2dd4bf,
    transparent: true,
    opacity: 0.36
  });
  const ring = new THREE.Mesh(ringGeo, ringMat);
  ring.rotation.set(1.05, 0.4, 0);
  group.add(ring);

  let dragging = false;
  let lastX = 0;
  let lastY = 0;
  let velX = 0.002;
  let velY = 0.006;

  wrap.addEventListener("pointerdown", (e) => {
    dragging = true;
    lastX = e.clientX;
    lastY = e.clientY;
  });
  window.addEventListener("pointerup", () => {
    dragging = false;
  });
  wrap.addEventListener("pointermove", (e) => {
    if (!dragging) return;
    velY = (e.clientX - lastX) * 0.008;
    velX = (e.clientY - lastY) * 0.008;
    group.rotation.y += velY;
    group.rotation.x += velX;
    lastX = e.clientX;
    lastY = e.clientY;
  });

  function animate() {
    if (!dragging) {
      velX *= 0.94;
      velY = velY * 0.94 + 0.004 * 0.06;
      group.rotation.y += velY;
      group.rotation.x += velX;
    }
    core.rotation.y += 0.004;
    wire.rotation.y -= 0.0025;
    renderer.render(scene, camera);
    requestAnimationFrame(animate);
  }
  animate();
}

function initFallback(canvas, wrap) {
  const ctx = canvas.getContext("2d");
  let w = 0;
  let h = 0;

  function resize() {
    const rect = wrap.getBoundingClientRect();
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    w = rect.width || 400;
    h = rect.height || 175;
    canvas.width = w * dpr;
    canvas.height = h * dpr;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  }
  resize();
  window.addEventListener("resize", resize);

  const phi = (1 + Math.sqrt(5)) / 2;
  const verts = [
    [-1, phi, 0], [1, phi, 0], [-1, -phi, 0], [1, -phi, 0],
    [0, -1, phi], [0, 1, phi], [0, -1, -phi], [0, 1, -phi],
    [phi, 0, -1], [phi, 0, 1], [-phi, 0, -1], [-phi, 0, 1]
  ].map(([x, y, z]) => {
    const l = Math.hypot(x, y, z);
    return [x / l, y / l, z / l];
  });

  const faces = [
    [0, 11, 5], [0, 5, 1], [0, 1, 7], [0, 7, 10], [0, 10, 11],
    [1, 5, 9], [5, 11, 4], [11, 10, 2], [10, 7, 6], [7, 1, 8],
    [3, 9, 4], [3, 4, 2], [3, 2, 6], [3, 6, 8], [3, 8, 9],
    [4, 9, 5], [2, 4, 11], [6, 2, 10], [8, 6, 7], [9, 8, 1]
  ];

  let rx = 0.4;
  let ry = 0.5;
  let vx = 0.002;
  let vy = 0.006;
  let dragging = false;
  let lx = 0;
  let ly = 0;

  wrap.addEventListener("pointerdown", (e) => {
    dragging = true;
    lx = e.clientX;
    ly = e.clientY;
  });
  window.addEventListener("pointerup", () => {
    dragging = false;
  });
  wrap.addEventListener("pointermove", (e) => {
    if (!dragging) return;
    vy = (e.clientX - lx) * 0.008;
    vx = (e.clientY - ly) * 0.008;
    ry += vy;
    rx += vx;
    lx = e.clientX;
    ly = e.clientY;
  });

  function rot([x, y, z], ax, ay) {
    const cy = Math.cos(ay), sy = Math.sin(ay);
    const x1 = x * cy - z * sy;
    const z1 = x * sy + z * cy;
    const cx = Math.cos(ax), sx = Math.sin(ax);
    return [x1, y * cx - z1 * sx, y * sx + z1 * cx];
  }

  function proj([x, y, z], s) {
    const f = 4.2 / (4.2 - z);
    return [w / 2 + x * s * f, h / 2 + y * s * f];
  }

  function draw() {
    ctx.clearRect(0, 0, w, h);
    if (!dragging) {
      vx *= 0.94;
      vy = vy * 0.94 + 0.005 * 0.06;
      ry += vy;
      rx += vx;
    }

    const scale = Math.min(w, h) * 0.34;
    const transformed = verts.map((v) => rot(v, rx, ry));
    const projected = transformed.map((v) => proj(v, scale));

    const sorted = faces
      .map((f) => ({ f, z: (transformed[f[0]][2] + transformed[f[1]][2] + transformed[f[2]][2]) / 3 }))
      .sort((a, b) => a.z - b.z);

    for (const { f, z } of sorted) {
      if (z < -0.25) continue;
      const p0 = projected[f[0]];
      const p1 = projected[f[1]];
      const p2 = projected[f[2]];
      ctx.beginPath();
      ctx.moveTo(p0[0], p0[1]);
      ctx.lineTo(p1[0], p1[1]);
      ctx.lineTo(p2[0], p2[1]);
      ctx.closePath();
      ctx.fillStyle = "rgba(45, 212, 191, 0.18)";
      ctx.fill();
      ctx.strokeStyle = "rgba(153, 246, 228, 0.58)";
      ctx.lineWidth = 1.1;
      ctx.stroke();
    }

    requestAnimationFrame(draw);
  }
  draw();
}

export async function init3DScene() {
  const canvas = document.getElementById("hero3dCanvas");
  const wrap = document.getElementById("hero3dWrap");
  if (!canvas || !wrap) return;
  try {
    await initThree(canvas, wrap);
  } catch {
    initFallback(canvas, wrap);
  }
}
