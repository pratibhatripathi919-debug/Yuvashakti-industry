import * as THREE from 'three';

export interface ProceduralTextureSet {
  travertineColor: THREE.CanvasTexture;
  travertineBump: THREE.CanvasTexture;
  concreteRoadColor: THREE.CanvasTexture;
  concreteRoadBump: THREE.CanvasTexture;
  lawnColor: THREE.CanvasTexture;
  waterBump: THREE.CanvasTexture;
  contactShadowAlpha: THREE.CanvasTexture;
  dispose: () => void;
}

function makeCanvas(w: number, h: number): [HTMLCanvasElement, CanvasRenderingContext2D] {
  const canvas = document.createElement('canvas');
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext('2d')!;
  return [canvas, ctx];
}

function configureTexture(
  canvas: HTMLCanvasElement,
  options: {
    srgb: boolean;
    repeatX?: number;
    repeatY?: number;
    anisotropy: number;
  }
): THREE.CanvasTexture {
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = options.srgb ? THREE.SRGBColorSpace : THREE.NoColorSpace;
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  if (options.repeatX && options.repeatY) {
    tex.repeat.set(options.repeatX, options.repeatY);
  }
  tex.anisotropy = options.anisotropy;
  tex.needsUpdate = true;
  return tex;
}

export function createProceduralTextureSet(maxAnisotropy: number): ProceduralTextureSet {
  const aniso = Math.min(maxAnisotropy, 8);

  // 1. Travertine Architectural Plaster (Color + Bump)
  const [travC, tCtx] = makeCanvas(512, 512);
  tCtx.fillStyle = '#EAE3D6';
  tCtx.fillRect(0, 0, 512, 512);
  const rows = 8;
  const rowH = 512 / rows;
  for (let r = 0; r < rows; r++) {
    const shade = 228 + ((r * 7) % 14) - 7;
    tCtx.fillStyle = `rgb(${shade}, ${shade - 6}, ${shade - 16})`;
    tCtx.fillRect(0, r * rowH, 512, rowH - 2);
    tCtx.fillStyle = '#CFC6B6';
    tCtx.fillRect(0, (r + 1) * rowH - 2, 512, 2);
    const offset = (r % 2) * 128;
    for (let x = offset; x < 512; x += 256) {
      tCtx.fillRect(x, r * rowH, 2, rowH);
    }
  }
  for (let i = 0; i < 2400; i++) {
    const x = (i * 97) % 512;
    const y = (i * 53) % 512;
    tCtx.fillStyle = i % 2 === 0 ? 'rgba(120,108,90,0.06)' : 'rgba(255,255,255,0.08)';
    tCtx.fillRect(x, y, 4, 2);
  }

  const [travB, tbCtx] = makeCanvas(512, 512);
  tbCtx.fillStyle = '#909090';
  tbCtx.fillRect(0, 0, 512, 512);
  tbCtx.fillStyle = '#383838';
  for (let r = 0; r < rows; r++) {
    tbCtx.fillRect(0, (r + 1) * rowH - 2, 512, 2);
    const offset = (r % 2) * 128;
    for (let x = offset; x < 512; x += 256) {
      tbCtx.fillRect(x, r * rowH, 2, rowH);
    }
  }

  // 2. Brushed Concrete & Paver Road Texture
  const [roadC, rCtx] = makeCanvas(512, 512);
  rCtx.fillStyle = '#5D6470';
  rCtx.fillRect(0, 0, 512, 512);
  for (let i = 0; i < 5000; i++) {
    const x = (i * 131) % 512;
    const y = (i * 197) % 512;
    const g = 82 + (i % 26);
    rCtx.fillStyle = `rgba(${g},${g + 3},${g + 8},0.28)`;
    rCtx.fillRect(x, y, 2, 2);
  }
  // Expansion joints
  rCtx.strokeStyle = 'rgba(35,40,48,0.45)';
  rCtx.lineWidth = 2;
  for (let p = 0; p < 512; p += 128) {
    rCtx.beginPath();
    rCtx.moveTo(0, p);
    rCtx.lineTo(512, p);
    rCtx.stroke();
    rCtx.beginPath();
    rCtx.moveTo(p, 0);
    rCtx.lineTo(p, 512);
    rCtx.stroke();
  }

  const [roadB, rbCtx] = makeCanvas(512, 512);
  rbCtx.fillStyle = '#808080';
  rbCtx.fillRect(0, 0, 512, 512);
  for (let i = 0; i < 4000; i++) {
    const x = (i * 89) % 512;
    const y = (i * 173) % 512;
    const v = 105 + (i % 45);
    rbCtx.fillStyle = `rgb(${v},${v},${v})`;
    rbCtx.fillRect(x, y, 2, 2);
  }

  // 3. Landscaped Lawn & Earth Grain Texture
  const [lawnC, lCtx] = makeCanvas(512, 512);
  lCtx.fillStyle = '#6C8A58';
  lCtx.fillRect(0, 0, 512, 512);
  for (let s = 0; s < 512; s += 32) {
    lCtx.fillStyle = (s / 32) % 2 === 0 ? 'rgba(255,255,255,0.035)' : 'rgba(20,40,15,0.04)';
    lCtx.fillRect(s, 0, 32, 512);
  }
  for (let i = 0; i < 6500; i++) {
    const x = (i * 167) % 512;
    const y = (i * 211) % 512;
    lCtx.fillStyle = i % 3 === 0 ? 'rgba(72,102,52,0.28)' : 'rgba(138,168,108,0.22)';
    lCtx.fillRect(x, y, 2, 3);
  }

  // 4. Water Ripple Bump Map
  const [waterB, wCtx] = makeCanvas(256, 256);
  wCtx.fillStyle = '#808080';
  wCtx.fillRect(0, 0, 256, 256);
  for (let y = 0; y < 256; y += 2) {
    for (let x = 0; x < 256; x += 2) {
      const wave =
        Math.sin((x / 256) * Math.PI * 8 + Math.cos((y / 256) * Math.PI * 6)) * 28 +
        Math.cos((y / 256) * Math.PI * 10) * 18;
      const v = Math.max(0, Math.min(255, Math.round(128 + wave)));
      wCtx.fillStyle = `rgb(${v},${v},${v})`;
      wCtx.fillRect(x, y, 2, 2);
    }
  }

  // 5. Soft Radial Contact Shadow Alpha Map
  const [shadowC, sCtx] = makeCanvas(256, 256);
  const grad = sCtx.createRadialGradient(128, 128, 16, 128, 128, 124);
  grad.addColorStop(0, 'rgba(15, 23, 42, 0.72)');
  grad.addColorStop(0.55, 'rgba(15, 23, 42, 0.32)');
  grad.addColorStop(1, 'rgba(15, 23, 42, 0.0)');
  sCtx.fillStyle = grad;
  sCtx.fillRect(0, 0, 256, 256);

  const travertineColor = configureTexture(travC, {
    srgb: true,
    repeatX: 2,
    repeatY: 2,
    anisotropy: aniso,
  });
  const travertineBump = configureTexture(travB, {
    srgb: false,
    repeatX: 2,
    repeatY: 2,
    anisotropy: aniso,
  });
  const concreteRoadColor = configureTexture(roadC, {
    srgb: true,
    repeatX: 4,
    repeatY: 4,
    anisotropy: aniso,
  });
  const concreteRoadBump = configureTexture(roadB, {
    srgb: false,
    repeatX: 4,
    repeatY: 4,
    anisotropy: aniso,
  });
  const lawnColor = configureTexture(lawnC, {
    srgb: true,
    repeatX: 14,
    repeatY: 14,
    anisotropy: aniso,
  });
  const waterBump = configureTexture(waterB, {
    srgb: false,
    repeatX: 3,
    repeatY: 3,
    anisotropy: aniso,
  });
  const contactShadowAlpha = new THREE.CanvasTexture(shadowC);
  contactShadowAlpha.colorSpace = THREE.SRGBColorSpace;
  contactShadowAlpha.needsUpdate = true;

  return {
    travertineColor,
    travertineBump,
    concreteRoadColor,
    concreteRoadBump,
    lawnColor,
    waterBump,
    contactShadowAlpha,
    dispose: () => {
      travertineColor.dispose();
      travertineBump.dispose();
      concreteRoadColor.dispose();
      concreteRoadBump.dispose();
      lawnColor.dispose();
      waterBump.dispose();
      contactShadowAlpha.dispose();
    },
  };
}
