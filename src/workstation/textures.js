import * as THREE from 'three';

function makeCanvas(width, height) {
  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext('2d');
  return { canvas, ctx };
}

function makeNoise2D(x, y) {
  const n = Math.sin(x * 12.9898 + y * 78.233) * 43758.5453;
  return n - Math.floor(n);
}

export function createParticleTexture() {
  const { canvas, ctx } = makeCanvas(64, 64);
  const grad = ctx.createRadialGradient(32, 32, 0, 32, 32, 32);
  grad.addColorStop(0, 'rgba(255, 255, 255, 1)');
  grad.addColorStop(0.35, 'rgba(255, 245, 236, 0.72)');
  grad.addColorStop(0.7, 'rgba(255, 220, 200, 0.18)');
  grad.addColorStop(1, 'rgba(255, 220, 200, 0)');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 64, 64);
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

export function createContactShadowTexture() {
  const { canvas, ctx } = makeCanvas(128, 128);
  const grad = ctx.createRadialGradient(64, 64, 10, 64, 64, 62);
  grad.addColorStop(0, 'rgba(8, 6, 5, 0.62)');
  grad.addColorStop(0.5, 'rgba(8, 6, 5, 0.32)');
  grad.addColorStop(0.82, 'rgba(8, 6, 5, 0.08)');
  grad.addColorStop(1, 'rgba(8, 6, 5, 0)');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 128, 128);
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

/**
 * Longitudinal quarter-sawn American walnut veneer with natural planks, pores, and hand-rubbed satin roughness.
 */
export function createWoodDeskMaps() {
  const w = 1024;
  const h = 512;
  const color = makeCanvas(w, h);
  const rough = makeCanvas(w, h);
  const bump = makeCanvas(w, h);

  const cData = color.ctx.createImageData(w, h);
  const rData = rough.ctx.createImageData(w, h);
  const bData = bump.ctx.createImageData(w, h);

  for (let y = 0; y < h; y += 1) {
    const plankIdx = Math.floor(y / 128);
    const plankShift = plankIdx * 53.7;
    const isSeam = y % 128 === 0;
    const localY = (y % 128) - 64;

    for (let x = 0; x < w; x += 1) {
      const idx = (y * w + x) * 4;
      const nx = x * 0.0055 + plankShift;
      const ny = localY * 0.085;

      // Gentle longitudinal grain fibers with soft natural arch along X
      const arch = Math.sin(nx * 0.9) * 1.4 + Math.cos(nx * 2.2) * 0.45;
      const ring = Math.sin((ny + arch) * 1.65 + Math.sin(nx * 4.1) * 0.25);
      const grain = 0.5 + 0.5 * ring;
      const fineFiber = makeNoise2D(x * 0.22, y * 1.8);
      const pore = fineFiber > 0.945 ? 1 : 0;

      let r = 74 + grain * 26 - pore * 20 + (fineFiber - 0.5) * 7;
      let g = 45 + grain * 17 - pore * 14 + (fineFiber - 0.5) * 5;
      let b = 28 + grain * 11 - pore * 9 + (fineFiber - 0.5) * 4;

      if (plankIdx % 2 === 1) {
        r *= 0.94;
        g *= 0.94;
        b *= 0.94;
      }
      if (isSeam) {
        r *= 0.58;
        g *= 0.58;
        b *= 0.58;
      }

      cData.data[idx] = Math.max(0, Math.min(255, r));
      cData.data[idx + 1] = Math.max(0, Math.min(255, g));
      cData.data[idx + 2] = Math.max(0, Math.min(255, b));
      cData.data[idx + 3] = 255;

      // Hand-rubbed oiled walnut roughness (~0.45 - 0.65)
      const rv = Math.max(
        0,
        Math.min(255, 118 + (1 - grain) * 26 + pore * 55 + (fineFiber - 0.5) * 14),
      );
      rData.data[idx] = rv;
      rData.data[idx + 1] = rv;
      rData.data[idx + 2] = rv;
      rData.data[idx + 3] = 255;

      const bv = isSeam ? 70 : Math.max(0, Math.min(255, 142 + grain * 30 - pore * 75));
      bData.data[idx] = bv;
      bData.data[idx + 1] = bv;
      bData.data[idx + 2] = bv;
      bData.data[idx + 3] = 255;
    }
  }

  color.ctx.putImageData(cData, 0, 0);
  rough.ctx.putImageData(rData, 0, 0);
  bump.ctx.putImageData(bData, 0, 0);

  const map = new THREE.CanvasTexture(color.canvas);
  map.wrapS = THREE.RepeatWrapping;
  map.wrapT = THREE.RepeatWrapping;
  map.repeat.set(1.4, 1);
  map.colorSpace = THREE.SRGBColorSpace;
  map.anisotropy = 8;

  const roughnessMap = new THREE.CanvasTexture(rough.canvas);
  roughnessMap.wrapS = THREE.RepeatWrapping;
  roughnessMap.wrapT = THREE.RepeatWrapping;
  roughnessMap.repeat.set(1.4, 1);

  const bumpMap = new THREE.CanvasTexture(bump.canvas);
  bumpMap.wrapS = THREE.RepeatWrapping;
  bumpMap.wrapT = THREE.RepeatWrapping;
  bumpMap.repeat.set(1.4, 1);

  return { map, roughnessMap, bumpMap };
}

export function createBrushedMetalMaps() {
  const { canvas, ctx } = makeCanvas(512, 512);
  ctx.fillStyle = '#808080';
  ctx.fillRect(0, 0, 512, 512);
  for (let y = 0; y < 512; y += 1) {
    const shade = 112 + Math.floor(Math.random() * 34);
    ctx.fillStyle = `rgb(${shade}, ${shade}, ${shade})`;
    ctx.fillRect(0, y, 512, 1);
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(2, 2);
  return tex;
}

export function createPlasterWallBump() {
  const { canvas, ctx } = makeCanvas(256, 256);
  const img = ctx.createImageData(256, 256);
  for (let i = 0; i < 256 * 256; i += 1) {
    const v = 115 + Math.floor(Math.random() * 28);
    const idx = i * 4;
    img.data[idx] = v;
    img.data[idx + 1] = v;
    img.data[idx + 2] = v;
    img.data[idx + 3] = 255;
  }
  ctx.putImageData(img, 0, 0);
  const tex = new THREE.CanvasTexture(canvas);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(6, 4);
  return tex;
}

export function createFeltMatTexture() {
  const { canvas, ctx } = makeCanvas(1024, 512);
  ctx.fillStyle = '#18191d';
  ctx.fillRect(0, 0, 1024, 512);

  for (let i = 0; i < 28000; i += 1) {
    const x = Math.random() * 1024;
    const y = Math.random() * 512;
    ctx.fillStyle = Math.random() > 0.5 ? 'rgba(255,255,255,0.038)' : 'rgba(0,0,0,0.18)';
    ctx.fillRect(x, y, 2, 1);
  }

  ctx.strokeStyle = 'rgba(255, 255, 255, 0.14)';
  ctx.lineWidth = 2;
  ctx.setLineDash([7, 6]);
  ctx.strokeRect(18, 16, 988, 480);
  ctx.setLineDash([]);

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 4;
  return tex;
}

export function createMonsteraLeafTexture() {
  const { canvas, ctx } = makeCanvas(256, 256);
  const grad = ctx.createRadialGradient(128, 128, 12, 128, 128, 145);
  grad.addColorStop(0, '#2e6f46');
  grad.addColorStop(0.65, '#1e5232');
  grad.addColorStop(1, '#153a23');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 256, 256);

  // Central midrib
  ctx.strokeStyle = 'rgba(136, 198, 130, 0.55)';
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.moveTo(128, 252);
  ctx.lineTo(128, 18);
  ctx.stroke();

  // Delicate curved lateral botanical veins
  ctx.strokeStyle = 'rgba(128, 190, 122, 0.35)';
  ctx.lineWidth = 2;
  for (let i = 0; i < 6; i += 1) {
    const y = 215 - i * 32;
    ctx.beginPath();
    ctx.moveTo(128, y);
    ctx.quadraticCurveTo(75, y - 12, 24, y - 34);
    ctx.stroke();

    ctx.beginPath();
    ctx.moveTo(128, y);
    ctx.quadraticCurveTo(181, y - 12, 232, y - 34);
    ctx.stroke();
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

export function createBookPagesTexture() {
  const { canvas, ctx } = makeCanvas(128, 256);
  ctx.fillStyle = '#ddd4c3';
  ctx.fillRect(0, 0, 128, 256);
  for (let x = 0; x < 128; x += 2) {
    const shade = 200 + Math.floor(Math.random() * 28);
    ctx.fillStyle = `rgb(${shade}, ${shade - 8}, ${shade - 22})`;
    ctx.fillRect(x, 0, 1, 256);
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

export function createBookSpineTexture({ spineTitle, spineSub, coverColor, foilColor }) {
  const { canvas, ctx } = makeCanvas(128, 512);
  ctx.fillStyle = coverColor;
  ctx.fillRect(0, 0, 128, 512);

  // Subtle bookcloth weave
  for (let i = 0; i < 3200; i += 1) {
    const x = Math.random() * 128;
    const y = Math.random() * 512;
    ctx.fillStyle = Math.random() > 0.5 ? 'rgba(255,255,255,0.035)' : 'rgba(0,0,0,0.12)';
    ctx.fillRect(x, y, 2, 1);
  }

  // Spine edge shading for cylindrical curvature illusion
  const shade = ctx.createLinearGradient(0, 0, 128, 0);
  shade.addColorStop(0, 'rgba(0,0,0,0.28)');
  shade.addColorStop(0.18, 'rgba(255,255,255,0.06)');
  shade.addColorStop(0.5, 'rgba(255,255,255,0)');
  shade.addColorStop(0.82, 'rgba(0,0,0,0.12)');
  shade.addColorStop(1, 'rgba(0,0,0,0.34)');
  ctx.fillStyle = shade;
  ctx.fillRect(0, 0, 128, 512);

  // Embossed decorative spine foil bands
  ctx.fillStyle = foilColor;
  ctx.fillRect(18, 48, 92, 4);
  ctx.fillRect(18, 58, 92, 2);
  ctx.fillRect(18, 452, 92, 2);
  ctx.fillRect(18, 460, 92, 4);

  // Vertical crisp spine title
  ctx.save();
  ctx.translate(64, 240);
  ctx.rotate(-Math.PI / 2);
  ctx.fillStyle = foilColor;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.font = '700 32px "DM Sans", -apple-system, sans-serif';
  ctx.fillText(spineTitle || 'BOOK', 0, -4);
  ctx.restore();

  // Bottom edition/domain tag
  if (spineSub) {
    ctx.fillStyle = foilColor;
    ctx.textAlign = 'center';
    ctx.font = '600 13px "DM Mono", monospace';
    ctx.fillText(spineSub.slice(0, 16), 64, 424);
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 4;
  return tex;
}

export function createSoilTexture() {
  const { canvas, ctx } = makeCanvas(256, 256);
  ctx.fillStyle = '#1b130d';
  ctx.fillRect(0, 0, 256, 256);
  for (let i = 0; i < 4000; i += 1) {
    const x = Math.random() * 256;
    const y = Math.random() * 256;
    const tone = Math.random();
    ctx.fillStyle =
      tone > 0.72
        ? 'rgba(84, 62, 44, 0.55)'
        : tone > 0.35
          ? 'rgba(42, 28, 19, 0.65)'
          : 'rgba(12, 8, 5, 0.8)';
    ctx.beginPath();
    ctx.arc(x, y, 1 + Math.random() * 2.2, 0, Math.PI * 2);
    ctx.fill();
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

export function createCoffeeCremaTexture() {
  const { canvas, ctx } = makeCanvas(256, 256);
  const grad = ctx.createRadialGradient(128, 128, 14, 128, 128, 128);
  grad.addColorStop(0, '#a66d3e');
  grad.addColorStop(0.55, '#6b3b1e');
  grad.addColorStop(0.88, '#381b0c');
  grad.addColorStop(1, '#261106');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 256, 256);

  // Subtle latte crema swirl
  ctx.strokeStyle = 'rgba(236, 206, 174, 0.48)';
  ctx.lineWidth = 6;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(128, 172);
  ctx.bezierCurveTo(85, 142, 88, 92, 128, 86);
  ctx.bezierCurveTo(168, 92, 170, 142, 128, 172);
  ctx.stroke();

  ctx.fillStyle = 'rgba(245, 224, 198, 0.65)';
  ctx.beginPath();
  ctx.arc(128, 114, 12, 0, Math.PI * 2);
  ctx.fill();

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

export function createClockDialTexture() {
  const { canvas, ctx } = makeCanvas(512, 512);
  const cx = 256;
  const cy = 256;

  // Dark satin anodized dial with radial sheen
  const bg = ctx.createRadialGradient(cx, cy, 20, cx, cy, 250);
  bg.addColorStop(0, '#1e2129');
  bg.addColorStop(1, '#111318');
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, 512, 512);

  // Minute and hour track
  for (let i = 0; i < 60; i += 1) {
    const ang = (i / 60) * Math.PI * 2;
    const isHour = i % 5 === 0;
    const rOuter = 228;
    const rInner = isHour ? 202 : 216;
    ctx.strokeStyle = isHour ? '#e2c07d' : 'rgba(255, 255, 255, 0.32)';
    ctx.lineWidth = isHour ? 5 : 2;
    ctx.beginPath();
    ctx.moveTo(cx + Math.sin(ang) * rInner, cy - Math.cos(ang) * rInner);
    ctx.lineTo(cx + Math.sin(ang) * rOuter, cy - Math.cos(ang) * rOuter);
    ctx.stroke();
  }

  // Crisp 12, 3, 6, 9 typography
  ctx.fillStyle = '#f2efe9';
  ctx.font = '600 32px "DM Sans", sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText('12', cx, cy - 166);
  ctx.fillText('3', cx + 166, cy);
  ctx.fillText('6', cx, cy + 166);
  ctx.fillText('9', cx - 166, cy);

  ctx.fillStyle = 'rgba(255, 255, 255, 0.45)';
  ctx.font = '600 13px "DM Mono", monospace';
  ctx.fillText('NITISH STUDIO', cx, cy - 72);

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 4;
  return tex;
}

export function createCarbonFiberTexture() {
  const { canvas, ctx } = makeCanvas(128, 128);
  ctx.fillStyle = '#181a1f';
  ctx.fillRect(0, 0, 128, 128);
  for (let y = 0; y < 128; y += 8) {
    for (let x = 0; x < 128; x += 8) {
      ctx.fillStyle = (x + y) % 16 === 0 ? 'rgba(255,255,255,0.065)' : 'rgba(0,0,0,0.24)';
      ctx.fillRect(x, y, 4, 4);
    }
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(4, 4);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

export function createKeyboardDeckTexture() {
  const { canvas, ctx } = makeCanvas(1024, 400);
  // Subtle dark plate under keycaps
  ctx.fillStyle = '#101216';
  ctx.fillRect(0, 0, 1024, 400);
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

export function createNotebookSpreadTexture() {
  const { canvas, ctx } = makeCanvas(1024, 720);
  ctx.fillStyle = '#ddd6c7';
  ctx.fillRect(0, 0, 1024, 720);

  const spine = ctx.createLinearGradient(490, 0, 534, 0);
  spine.addColorStop(0, 'rgba(0,0,0,0)');
  spine.addColorStop(0.5, 'rgba(28, 22, 16, 0.28)');
  spine.addColorStop(1, 'rgba(0,0,0,0)');
  ctx.fillStyle = spine;
  ctx.fillRect(490, 0, 44, 720);

  ctx.fillStyle = 'rgba(30, 30, 35, 0.22)';
  for (let x = 36; x < 995; x += 26) {
    if (Math.abs(x - 512) < 18) continue;
    for (let y = 36; y < 690; y += 26) {
      ctx.beginPath();
      ctx.arc(x, y, 1.3, 0, Math.PI * 2);
      ctx.fill();
    }
  }

  ctx.fillStyle = '#18181b';
  ctx.font = 'bold 26px ui-monospace, SFMono-Regular, Menlo, monospace';
  ctx.fillText('NITISH SINGH // CV', 58, 86);
  ctx.fillStyle = '#e54322';
  ctx.fillRect(58, 102, 168, 4);

  ctx.fillStyle = '#3f3f46';
  ctx.font = '18px ui-monospace, SFMono-Regular, Menlo, monospace';
  ctx.fillText('• B.Tech CS @ PW IOI (9.3 GPA)', 58, 152);
  ctx.fillText('• AI Tutor · FastAPI + SSE', 58, 192);
  ctx.fillText('• DbWorkspace · Tauri + SQL', 58, 232);
  ctx.fillText('• CodeDNA · Repo Intelligence', 58, 272);
  ctx.fillText('• PlayDoom · PPO / ViZDoom', 58, 312);

  ctx.strokeStyle = '#18181b';
  ctx.lineWidth = 2;
  ctx.strokeRect(58, 370, 125, 62);
  ctx.strokeRect(230, 370, 130, 62);
  ctx.strokeStyle = '#e54322';
  ctx.strokeRect(145, 480, 135, 62);
  ctx.beginPath();
  ctx.moveTo(183, 401);
  ctx.lineTo(230, 401);
  ctx.moveTo(295, 432);
  ctx.lineTo(240, 480);
  ctx.stroke();

  ctx.fillStyle = '#18181b';
  ctx.font = 'bold 15px ui-monospace, Menlo, monospace';
  ctx.fillText('CLIENT', 86, 406);
  ctx.fillText('SSE API', 258, 406);
  ctx.fillStyle = '#e54322';
  ctx.fillText('FULL STACK', 160, 516);

  ctx.fillStyle = '#18181b';
  ctx.font = 'bold 24px ui-monospace, Menlo, monospace';
  ctx.fillText('ROBOTICS / PID LOOP', 562, 86);
  ctx.strokeStyle = '#e54322';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(568, 250);
  ctx.bezierCurveTo(640, 130, 740, 330, 820, 210);
  ctx.bezierCurveTo(875, 135, 920, 235, 950, 190);
  ctx.stroke();

  ctx.strokeStyle = '#27272a';
  ctx.lineWidth = 2;
  ctx.strokeRect(568, 340, 360, 165);
  ctx.fillStyle = '#3f3f46';
  ctx.font = '17px ui-monospace, Menlo, monospace';
  ctx.fillText('u(t) = Kp·e + Ki∫e dt + Kd·de/dt', 588, 392);
  ctx.fillText('Sensors: RLS-08 + ADS1115 ADC', 588, 432);
  ctx.fillText('Click notebook -> Printable CV', 588, 474);

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

export function createRobotPadTexture() {
  const { canvas, ctx } = makeCanvas(512, 512);
  ctx.fillStyle = '#141519';
  ctx.fillRect(0, 0, 512, 512);

  ctx.strokeStyle = 'rgba(255, 255, 255, 0.05)';
  ctx.lineWidth = 1;
  for (let i = 0; i <= 512; i += 32) {
    ctx.beginPath();
    ctx.moveTo(i, 0);
    ctx.lineTo(i, 512);
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(0, i);
    ctx.lineTo(512, i);
    ctx.stroke();
  }

  ctx.strokeStyle = '#f4f4f0';
  ctx.lineWidth = 16;
  ctx.beginPath();
  ctx.ellipse(256, 256, 168, 134, 0, 0, Math.PI * 2);
  ctx.stroke();

  ctx.strokeStyle = 'rgba(229, 67, 34, 0.85)';
  ctx.lineWidth = 2.5;
  ctx.setLineDash([12, 10]);
  ctx.beginPath();
  ctx.ellipse(256, 256, 168, 134, 0, 0, Math.PI * 2);
  ctx.stroke();
  ctx.setLineDash([]);

  ctx.fillStyle = '#e54322';
  ctx.fillRect(410, 248, 28, 16);

  ctx.fillStyle = 'rgba(255, 255, 255, 0.45)';
  ctx.font = 'bold 16px ui-monospace, Menlo, monospace';
  ctx.textAlign = 'center';
  ctx.fillText('ESP32 · PID TEST LOOP', 256, 250);
  ctx.fillStyle = 'rgba(255, 110, 72, 0.8)';
  ctx.font = '13px ui-monospace, Menlo, monospace';
  ctx.fillText('CLICK BOT TO RUN', 256, 274);

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

/**
 * Architectural tower facade texture (curtain-wall glass bays + lit evening room emissive map).
 */
export function createBuildingFacadeTexture(seedOffset = 0) {
  const { canvas: mapCanvas, ctx: mapCtx } = makeCanvas(256, 512);
  const { canvas: emCanvas, ctx: emCtx } = makeCanvas(256, 512);

  // Dark anodized steel/glass curtain wall base
  mapCtx.fillStyle = '#1b2230';
  mapCtx.fillRect(0, 0, 256, 512);

  emCtx.fillStyle = '#000000';
  emCtx.fillRect(0, 0, 256, 512);

  const cols = 10;
  const rows = 26;
  const cellW = 256 / cols;
  const cellH = 512 / rows;

  const pseudoRand = (c, r) => {
    const s = Math.sin((c + 1 + seedOffset * 13) * 127.1 + (r + 1) * 311.7) * 43758.5453;
    return s - Math.floor(s);
  };

  for (let r = 1; r < rows - 1; r += 1) {
    // Structural spandrel floor band
    mapCtx.fillStyle = '#10151f';
    mapCtx.fillRect(0, r * cellH, 256, 3);

    const floorOccupancy = pseudoRand(0, r);
    for (let c = 1; c < cols - 1; c += 1) {
      const rx = c * cellW + 3;
      const ry = r * cellH + 4;
      const rw = cellW - 6;
      const rh = cellH - 7;

      const v = pseudoRand(c, r);
      // Daytime sky/glass tint variations
      mapCtx.fillStyle = v > 0.5 ? '#2c3950' : '#232d40';
      mapCtx.fillRect(rx, ry, rw, rh);

      // Evening/night interior room illumination
      const litChance = floorOccupancy > 0.72 ? 0.58 : 0.28;
      if (v < litChance) {
        const toneRoll = pseudoRand(c + 19, r + 7);
        const litColor =
          toneRoll > 0.82
            ? '#9fd8ff'
            : toneRoll > 0.4
              ? '#ffd694'
              : '#ffb76b';
        emCtx.fillStyle = litColor;
        emCtx.fillRect(rx, ry, rw, rh);
      }
    }
  }

  const map = new THREE.CanvasTexture(mapCanvas);
  map.colorSpace = THREE.SRGBColorSpace;
  const emissiveMap = new THREE.CanvasTexture(emCanvas);
  emissiveMap.colorSpace = THREE.SRGBColorSpace;
  return { map, emissiveMap };
}

/**
 * Live 1280x720 Studio Display screen canvas renderer.
 */
export function createMonitorScreenSurface() {
  const { canvas, ctx } = makeCanvas(1280, 720);
  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.anisotropy = 8;

  const draw = ({
    time,
    theme,
    hovered,
    robotRunning,
    lofiPlaying,
    summaryOpen,
    skyPhase,
    timeLabel,
  }) => {
    const w = 1280;
    const h = 720;
    const isLight = Boolean(theme.isLightScreen || theme.isDark === false);

    const bgGrad = ctx.createLinearGradient(0, 0, w, h);
    bgGrad.addColorStop(0, theme.screenBg);
    bgGrad.addColorStop(0.55, theme.screenBgAlt);
    bgGrad.addColorStop(1, theme.screenBg);
    ctx.fillStyle = bgGrad;
    ctx.fillRect(0, 0, w, h);

    ctx.save();
    for (let layer = 0; layer < 3; layer += 1) {
      const grad = ctx.createRadialGradient(
        w * (0.34 + 0.16 * Math.sin(time * 0.45 + layer * 1.4)),
        h * (0.28 + 0.08 * Math.cos(time * 0.6 + layer)),
        30,
        w * 0.5,
        h * 0.35,
        w * (0.58 - layer * 0.08),
      );
      const alpha = isLight ? 0.16 - layer * 0.03 : 0.32 - layer * 0.07;
      grad.addColorStop(0, hexToRgba(layer === 1 ? theme.accentBright : theme.accent, alpha));
      grad.addColorStop(1, 'rgba(0,0,0,0)');
      ctx.fillStyle = grad;
      ctx.fillRect(0, 0, w, h);
    }
    ctx.restore();

    ctx.strokeStyle = isLight ? 'rgba(15, 23, 42, 0.06)' : 'rgba(255,255,255,0.05)';
    ctx.lineWidth = 1;
    for (let x = 80; x < w; x += 160) {
      ctx.beginPath();
      ctx.moveTo(x, 54);
      ctx.lineTo(x, h);
      ctx.stroke();
    }

    ctx.fillStyle = isLight ? 'rgba(255,255,255,0.78)' : 'rgba(12,12,16,0.72)';
    ctx.fillRect(0, 0, w, 50);
    ctx.strokeStyle = isLight ? 'rgba(15, 23, 42, 0.1)' : 'rgba(255,255,255,0.1)';
    ctx.beginPath();
    ctx.moveTo(0, 50);
    ctx.lineTo(w, 50);
    ctx.stroke();

    ctx.fillStyle = theme.screenText;
    ctx.font = '700 17px "DM Sans", -apple-system, sans-serif';
    ctx.textAlign = 'left';
    ctx.fillText('N.  NitishOS', 28, 31);

    const badges = [
      { label: (skyPhase || 'MIDDAY').toUpperCase(), active: true },
      { label: theme.isAuto ? `AUTO · ${theme.shortTag}` : `THEME · ${theme.shortTag}`, active: true },
      { label: 'SUMMARY', active: summaryOpen },
      { label: 'PID BOT', active: robotRunning },
      { label: 'LO-FI', active: lofiPlaying },
    ];
    let bx = 200;
    ctx.font = '600 12px "DM Mono", monospace';
    badges.forEach((b) => {
      const tw = ctx.measureText(b.label).width + 20;
      ctx.fillStyle = b.active
        ? hexToRgba(theme.accent, isLight ? 0.14 : 0.24)
        : isLight
          ? 'rgba(15, 23, 42, 0.06)'
          : 'rgba(255,255,255,0.07)';
      roundRect(ctx, bx, 13, tw, 24, 12);
      ctx.fill();
      ctx.fillStyle = b.active ? (isLight ? theme.accent : theme.accentBright) : theme.screenMuted;
      ctx.fillText(b.label, bx + 10, 29);
      bx += tw + 10;
    });

    ctx.fillStyle = theme.screenText;
    ctx.font = '600 15px "DM Mono", monospace';
    ctx.textAlign = 'right';
    ctx.fillText(timeLabel || new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }), w - 28, 31);

    ctx.textAlign = 'center';
    ctx.fillStyle = isLight ? theme.accent : theme.accentBright;
    ctx.font = '600 15px "DM Mono", monospace';
    ctx.fillText('SOFTWARE ENGINEERING · APPLIED AI · ROBOTICS', w / 2, 165);

    ctx.fillStyle = theme.screenText;
    ctx.font = '700 94px "Instrument Serif", Georgia, serif';
    ctx.fillText('Nitish Singh.', w / 2, 265);

    ctx.fillStyle = theme.screenMuted;
    ctx.font = '500 24px "DM Sans", -apple-system, sans-serif';
    ctx.fillText('Full-Stack Developer & Applied AI Builder · Bengaluru', w / 2, 318);

    const cards = [
      { num: '01', name: 'AI Tutor', stack: 'FastAPI · Gemini · SSE' },
      { num: '02', name: 'DbWorkspace', stack: 'Tauri · React · Multi-DB' },
      { num: '03', name: 'CodeDNA', stack: 'Next.js · Repo AI' },
      { num: '04', name: 'PlayDoom', stack: 'PyTorch · PPO · CUDA' },
    ];
    const cardW = 248;
    const gap = 22;
    const totalW = cards.length * cardW + (cards.length - 1) * gap;
    const startX = (w - totalW) / 2;

    cards.forEach((card, idx) => {
      const cx = startX + idx * (cardW + gap);
      const cy = 374;
      ctx.fillStyle = isLight ? 'rgba(255,255,255,0.78)' : 'rgba(255,255,255,0.06)';
      ctx.strokeStyle = hovered
        ? hexToRgba(isLight ? theme.accent : theme.accentBright, 0.55)
        : isLight
          ? 'rgba(15, 23, 42, 0.11)'
          : 'rgba(255,255,255,0.12)';
      ctx.lineWidth = 1.5;
      roundRect(ctx, cx, cy, cardW, 138, 16);
      ctx.fill();
      ctx.stroke();

      ctx.textAlign = 'left';
      ctx.fillStyle = isLight ? theme.accent : theme.accentBright;
      ctx.font = '600 13px "DM Mono", monospace';
      ctx.fillText(card.num, cx + 20, cy + 34);

      ctx.fillStyle = theme.screenText;
      ctx.font = '700 24px "DM Sans", -apple-system, sans-serif';
      ctx.fillText(card.name, cx + 20, cy + 74);

      ctx.fillStyle = theme.screenMuted;
      ctx.font = '500 14px "DM Mono", monospace';
      ctx.fillText(card.stack, cx + 20, cy + 108);
    });

    const pulse = 0.5 + 0.5 * Math.sin(time * 3.2);
    const pillW = hovered ? 430 : 400;
    const pillX = (w - pillW) / 2;
    const pillY = 566;
    const pillFill = hovered ? theme.accentBright : theme.accent;
    const useDarkPillText = getHexLuminance(pillFill) > 0.52;

    ctx.save();
    ctx.shadowColor = theme.accent;
    ctx.shadowBlur = hovered ? 12 : 4 + pulse * 4;
    ctx.fillStyle = pillFill;
    roundRect(ctx, pillX, pillY, pillW, 64, 32);
    ctx.fill();
    ctx.restore();

    ctx.textAlign = 'center';
    ctx.fillStyle = useDarkPillText ? '#0d0f14' : '#ffffff';
    ctx.font = '700 21px "DM Sans", -apple-system, sans-serif';
    ctx.fillText(
      hovered ? 'Launch Full Portfolio Website  ↗' : 'Click Monitor to Open Portfolio  [Z]',
      w / 2,
      pillY + 40,
    );

    if (theme.scanlineAlpha > 0.05) {
      ctx.fillStyle = `rgba(0, 0, 0, ${theme.scanlineAlpha.toFixed(2)})`;
      for (let sy = 0; sy < h; sy += 4) {
        ctx.fillRect(0, sy, w, 1.5);
      }
    }

    texture.needsUpdate = true;
  };

  return { texture, draw };
}

function getHexLuminance(hex) {
  const clean = hex.replace('#', '');
  const r = parseInt(clean.slice(0, 2), 16) / 255;
  const g = parseInt(clean.slice(2, 4), 16) / 255;
  const b = parseInt(clean.slice(4, 6), 16) / 255;
  return 0.299 * r + 0.587 * g + 0.114 * b;
}

function roundRect(ctx, x, y, width, height, radius) {
  ctx.beginPath();
  ctx.moveTo(x + radius, y);
  ctx.lineTo(x + width - radius, y);
  ctx.quadraticCurveTo(x + width, y, x + width, y + radius);
  ctx.lineTo(x + width, y + height - radius);
  ctx.quadraticCurveTo(x + width, y + height, x + width - radius, y + height);
  ctx.lineTo(x + radius, y + height);
  ctx.quadraticCurveTo(x, y + height, x, y + height - radius);
  ctx.lineTo(x, y + radius);
  ctx.quadraticCurveTo(x, y, x + radius, y);
  ctx.closePath();
}

function hexToRgba(hex, alpha) {
  const clean = hex.replace('#', '');
  const r = parseInt(clean.slice(0, 2), 16);
  const g = parseInt(clean.slice(2, 4), 16);
  const b = parseInt(clean.slice(4, 6), 16);
  return `rgba(${r}, ${g}, ${b}, ${alpha})`;
}
