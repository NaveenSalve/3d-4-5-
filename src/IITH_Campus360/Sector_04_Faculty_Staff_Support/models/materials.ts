import * as THREE from 'three';

export interface Sector04MaterialLibrary {
  concreteExposed: THREE.MeshStandardMaterial;
  concreteSlabLight: THREE.MeshStandardMaterial;
  concreteDark: THREE.MeshStandardMaterial;
  bengaraRed: THREE.MeshStandardMaterial;
  bengaraDark: THREE.MeshStandardMaterial;
  plasterWarm: THREE.MeshStandardMaterial;
  plasterCream: THREE.MeshStandardMaterial;
  terracottaFin: THREE.MeshStandardMaterial;
  glassFacade: THREE.MeshPhysicalMaterial;
  glassDark: THREE.MeshPhysicalMaterial;
  mullionDark: THREE.MeshStandardMaterial;
  steelBrushed: THREE.MeshStandardMaterial;
  roofMetal: THREE.MeshStandardMaterial;
  roofSkylight: THREE.MeshStandardMaterial;
  tensileFabric: THREE.MeshStandardMaterial;
  solarPanel: THREE.MeshStandardMaterial;
  poolWater: THREE.MeshPhysicalMaterial;
  paverStone: THREE.MeshStandardMaterial;
  paverWarm: THREE.MeshStandardMaterial;
  asphaltRoad: THREE.MeshStandardMaterial;
  roadLine: THREE.MeshStandardMaterial;
  curbConcrete: THREE.MeshStandardMaterial;
  terrainGrass: THREE.MeshStandardMaterial;
  courtyardLawn: THREE.MeshStandardMaterial;
  trunkBark: THREE.MeshStandardMaterial;
  foliageCanopy: THREE.MeshStandardMaterial;
  shrubGreen: THREE.MeshStandardMaterial;
  clayNeutral: THREE.MeshStandardMaterial;
  selectionOutline: THREE.MeshBasicMaterial;
  textures: THREE.Texture[];
  dispose: () => void;
}

function makeCanvasTexture(
  size: number,
  draw: (ctx: CanvasRenderingContext2D, s: number) => void,
  repeatX = 1,
  repeatY = 1,
  anisotropy = 4,
): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d')!;
  draw(ctx, size);
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(repeatX, repeatY);
  tex.anisotropy = anisotropy;
  tex.needsUpdate = true;
  return tex;
}

// Deterministic pseudo-random helper so procedural grain is crisp & stable
function seeded(i: number): number {
  const x = Math.sin(i * 12.9898 + 78.233) * 43758.5453;
  return x - Math.floor(x);
}

export function createSector04Materials(maxAnisotropy = 4): Sector04MaterialLibrary {
  const textures: THREE.Texture[] = [];
  const aniso = Math.min(Math.max(maxAnisotropy, 1), 8);

  // Board-formed exposed concrete (University of Tokyo / Nihon Sekkei aesthetic at IITH)
  const concreteTex = makeCanvasTexture(
    256,
    (ctx, s) => {
      ctx.fillStyle = '#c8c4bc';
      ctx.fillRect(0, 0, s, s);
      // Formwork horizontal seams
      for (let y = 0; y < s; y += 32) {
        const shade = 194 + Math.floor(seeded(y) * 14);
        ctx.fillStyle = `rgb(${shade}, ${shade - 3}, ${shade - 9})`;
        ctx.fillRect(0, y, s, 31);
        ctx.fillStyle = 'rgba(70,68,62,0.16)';
        ctx.fillRect(0, y + 31, s, 1);
      }
      // Subtle aggregate mottling
      for (let i = 0; i < 650; i++) {
        const x = seeded(i * 3) * s;
        const y = seeded(i * 3 + 1) * s;
        const a = 0.03 + seeded(i * 3 + 2) * 0.06;
        ctx.fillStyle = i % 2 === 0 ? `rgba(255,252,246,${a})` : `rgba(60,58,52,${a})`;
        ctx.fillRect(x, y, 3, 2);
      }
      // Tie-rod holes characteristic of architectural fair-faced concrete
      ctx.fillStyle = 'rgba(72, 68, 62, 0.28)';
      for (let y = 16; y < s; y += 64) {
        for (let x = 32; x < s; x += 64) {
          ctx.beginPath();
          ctx.arc(x, y, 2.2, 0, Math.PI * 2);
          ctx.fill();
        }
      }
    },
    2,
    2,
    aniso,
  );
  textures.push(concreteTex);

  // Stone plaza paver grid
  const paverTex = makeCanvasTexture(
    256,
    (ctx, s) => {
      ctx.fillStyle = '#d3cec4';
      ctx.fillRect(0, 0, s, s);
      const step = 32;
      for (let y = 0; y < s; y += step) {
        const offset = (y / step) % 2 === 0 ? 0 : step / 2;
        for (let x = -step; x < s + step; x += step) {
          const v = 200 + Math.floor(seeded(x * 7 + y * 13) * 20);
          ctx.fillStyle = `rgb(${v}, ${v - 4}, ${v - 11})`;
          ctx.fillRect(x + offset + 1, y + 1, step - 2, step - 2);
        }
      }
    },
    6,
    6,
    aniso,
  );
  textures.push(paverTex);

  // Linear PBR roughness map (NoColorSpace) for board-formed concrete & stone pavers
  const concRoughCanvas = document.createElement('canvas');
  concRoughCanvas.width = 256;
  concRoughCanvas.height = 256;
  const crCtx = concRoughCanvas.getContext('2d')!;
  crCtx.fillStyle = 'rgb(212,212,212)';
  crCtx.fillRect(0, 0, 256, 256);
  for (let y = 0; y < 256; y += 32) {
    const shade = 200 + Math.floor(seeded(y + 11) * 30);
    crCtx.fillStyle = `rgb(${shade},${shade},${shade})`;
    crCtx.fillRect(0, y, 256, 31);
    crCtx.fillStyle = 'rgb(242,242,242)';
    crCtx.fillRect(0, y + 31, 256, 1);
  }
  const concreteRoughTex = new THREE.CanvasTexture(concRoughCanvas);
  concreteRoughTex.colorSpace = THREE.NoColorSpace;
  concreteRoughTex.wrapS = THREE.RepeatWrapping;
  concreteRoughTex.wrapT = THREE.RepeatWrapping;
  concreteRoughTex.repeat.set(2, 2);
  concreteRoughTex.anisotropy = aniso;
  concreteRoughTex.needsUpdate = true;
  textures.push(concreteRoughTex);

  const paverRoughCanvas = document.createElement('canvas');
  paverRoughCanvas.width = 256;
  paverRoughCanvas.height = 256;
  const prCtx = paverRoughCanvas.getContext('2d')!;
  prCtx.fillStyle = 'rgb(246,246,246)';
  prCtx.fillRect(0, 0, 256, 256);
  for (let y = 0; y < 256; y += 32) {
    const off = (y / 32) % 2 === 0 ? 0 : 16;
    for (let x = -32; x < 288; x += 32) {
      const v = 202 + Math.floor(seeded(x * 5 + y * 11) * 30);
      prCtx.fillStyle = `rgb(${v},${v},${v})`;
      prCtx.fillRect(x + off + 2, y + 2, 28, 28);
    }
  }
  const paverRoughTex = new THREE.CanvasTexture(paverRoughCanvas);
  paverRoughTex.colorSpace = THREE.NoColorSpace;
  paverRoughTex.wrapS = THREE.RepeatWrapping;
  paverRoughTex.wrapT = THREE.RepeatWrapping;
  paverRoughTex.repeat.set(6, 6);
  paverRoughTex.anisotropy = aniso;
  paverRoughTex.needsUpdate = true;
  textures.push(paverRoughTex);

  // Asphalt road surface with subtle aggregate speckle
  const asphaltTex = makeCanvasTexture(
    256,
    (ctx, s) => {
      ctx.fillStyle = '#3c4047';
      ctx.fillRect(0, 0, s, s);
      for (let i = 0; i < 1200; i++) {
        const x = seeded(i * 5) * s;
        const y = seeded(i * 5 + 1) * s;
        const g = 52 + Math.floor(seeded(i * 5 + 2) * 26);
        ctx.fillStyle = `rgb(${g}, ${g + 2}, ${g + 5})`;
        ctx.fillRect(x, y, 2, 2);
      }
    },
    4,
    4,
    aniso,
  );
  textures.push(asphaltTex);

  // Deccan campus landscape grass/soil subtle texture
  const grassTex = makeCanvasTexture(
    256,
    (ctx, s) => {
      ctx.fillStyle = '#8fa376';
      ctx.fillRect(0, 0, s, s);
      for (let i = 0; i < 900; i++) {
        const x = seeded(i * 7) * s;
        const y = seeded(i * 7 + 1) * s;
        const w = 6 + seeded(i * 7 + 2) * 14;
        const h = 4 + seeded(i * 7 + 3) * 10;
        const pick = i % 3;
        ctx.fillStyle =
          pick === 0
            ? 'rgba(116,142,88,0.22)'
            : pick === 1
              ? 'rgba(164,158,118,0.18)'
              : 'rgba(98,122,74,0.18)';
        ctx.fillRect(x, y, w, h);
      }
    },
    18,
    18,
    aniso,
  );
  textures.push(grassTex);

  // Solar panel grid texture
  const solarTex = makeCanvasTexture(
    128,
    (ctx, s) => {
      ctx.fillStyle = '#1c2b45';
      ctx.fillRect(0, 0, s, s);
      ctx.strokeStyle = 'rgba(195,212,235,0.45)';
      ctx.lineWidth = 2;
      for (let i = 0; i <= s; i += 32) {
        ctx.beginPath();
        ctx.moveTo(i, 0);
        ctx.lineTo(i, s);
        ctx.stroke();
        ctx.beginPath();
        ctx.moveTo(0, i);
        ctx.lineTo(s, i);
        ctx.stroke();
      }
    },
    2,
    1,
    aniso,
  );
  textures.push(solarTex);

  const concreteExposed = new THREE.MeshStandardMaterial({
    map: concreteTex,
    roughnessMap: concreteRoughTex,
    bumpMap: concreteTex,
    bumpScale: 0.03,
    color: 0xffffff,
    roughness: 1.0,
    metalness: 0.04,
  });

  const concreteSlabLight = new THREE.MeshStandardMaterial({
    color: 0xe2dfd8,
    roughness: 0.78,
    metalness: 0.03,
  });

  const concreteDark = new THREE.MeshStandardMaterial({
    color: 0x7c7e80,
    roughness: 0.88,
    metalness: 0.06,
  });

  // Signature Bengara iron-oxide red of IITH International Guest House
  const bengaraRed = new THREE.MeshStandardMaterial({
    color: 0xa63c2d,
    roughness: 0.62,
    metalness: 0.08,
  });

  const bengaraDark = new THREE.MeshStandardMaterial({
    color: 0x7e2a1e,
    roughness: 0.68,
    metalness: 0.08,
  });

  const plasterWarm = new THREE.MeshStandardMaterial({
    color: 0xe6dfd2,
    roughness: 0.82,
    metalness: 0.02,
  });

  const plasterCream = new THREE.MeshStandardMaterial({
    color: 0xefe9dc,
    roughness: 0.84,
    metalness: 0.02,
  });

  const terracottaFin = new THREE.MeshStandardMaterial({
    color: 0xb96a4b,
    roughness: 0.76,
    metalness: 0.04,
  });

  const glassFacade = new THREE.MeshPhysicalMaterial({
    color: 0x7fa2b8,
    roughness: 0.14,
    metalness: 0.18,
    clearcoat: 0.9,
    clearcoatRoughness: 0.12,
    reflectivity: 0.85,
  });

  const glassDark = new THREE.MeshPhysicalMaterial({
    color: 0x3b5366,
    roughness: 0.16,
    metalness: 0.25,
    clearcoat: 0.85,
    clearcoatRoughness: 0.15,
  });

  const mullionDark = new THREE.MeshStandardMaterial({
    color: 0x2b3036,
    roughness: 0.42,
    metalness: 0.68,
  });

  const steelBrushed = new THREE.MeshStandardMaterial({
    color: 0x9aa3ab,
    roughness: 0.36,
    metalness: 0.78,
  });

  const roofMetal = new THREE.MeshStandardMaterial({
    color: 0xc2c8ce,
    roughness: 0.42,
    metalness: 0.56,
  });

  const roofSkylight = new THREE.MeshPhysicalMaterial({
    color: 0xbcd4e4,
    roughness: 0.22,
    metalness: 0.1,
    transparent: true,
    opacity: 0.78,
    clearcoat: 0.8,
  });

  const tensileFabric = new THREE.MeshStandardMaterial({
    color: 0xf4f1ea,
    roughness: 0.55,
    metalness: 0.04,
    side: THREE.DoubleSide,
  });

  const solarPanel = new THREE.MeshStandardMaterial({
    map: solarTex,
    color: 0xffffff,
    roughness: 0.22,
    metalness: 0.65,
  });

  const poolWater = new THREE.MeshPhysicalMaterial({
    color: 0x2a97bd,
    roughness: 0.12,
    metalness: 0.05,
    clearcoat: 1.0,
    clearcoatRoughness: 0.08,
  });

  const paverStone = new THREE.MeshStandardMaterial({
    map: paverTex,
    roughnessMap: paverRoughTex,
    bumpMap: paverTex,
    bumpScale: 0.025,
    color: 0xffffff,
    roughness: 1.0,
    metalness: 0.02,
    polygonOffset: true,
    polygonOffsetFactor: -1,
    polygonOffsetUnits: -1,
  });

  const paverWarm = new THREE.MeshStandardMaterial({
    map: paverTex,
    roughnessMap: paverRoughTex,
    color: 0xdccbb6,
    roughness: 1.0,
    metalness: 0.02,
    polygonOffset: true,
    polygonOffsetFactor: -1,
    polygonOffsetUnits: -1,
  });

  const asphaltRoad = new THREE.MeshStandardMaterial({
    map: asphaltTex,
    color: 0xffffff,
    roughness: 0.92,
    metalness: 0.02,
  });

  const roadLine = new THREE.MeshStandardMaterial({
    color: 0xebe6d8,
    roughness: 0.82,
    metalness: 0.0,
    polygonOffset: true,
    polygonOffsetFactor: -2,
    polygonOffsetUnits: -2,
  });

  const curbConcrete = new THREE.MeshStandardMaterial({
    color: 0xbcb9b2,
    roughness: 0.88,
    metalness: 0.02,
  });

  const terrainGrass = new THREE.MeshStandardMaterial({
    map: grassTex,
    color: 0xffffff,
    roughness: 0.96,
    metalness: 0.0,
  });

  const courtyardLawn = new THREE.MeshStandardMaterial({
    color: 0x6f8d58,
    roughness: 0.94,
    metalness: 0.0,
  });

  const trunkBark = new THREE.MeshStandardMaterial({
    color: 0x5c4a3a,
    roughness: 0.94,
    metalness: 0.0,
  });

  const foliageCanopy = new THREE.MeshStandardMaterial({
    color: 0x4f7539,
    roughness: 0.88,
    metalness: 0.0,
  });

  const shrubGreen = new THREE.MeshStandardMaterial({
    color: 0x456934,
    roughness: 0.9,
    metalness: 0.0,
  });

  const clayNeutral = new THREE.MeshStandardMaterial({
    color: 0xd8d5ce,
    roughness: 0.84,
    metalness: 0.04,
  });

  const selectionOutline = new THREE.MeshBasicMaterial({
    color: 0xc2410c,
    wireframe: true,
    transparent: true,
    opacity: 0.48,
  });

  const allMaterials = [
    concreteExposed,
    concreteSlabLight,
    concreteDark,
    bengaraRed,
    bengaraDark,
    plasterWarm,
    plasterCream,
    terracottaFin,
    glassFacade,
    glassDark,
    mullionDark,
    steelBrushed,
    roofMetal,
    roofSkylight,
    tensileFabric,
    solarPanel,
    poolWater,
    paverStone,
    paverWarm,
    asphaltRoad,
    roadLine,
    curbConcrete,
    terrainGrass,
    courtyardLawn,
    trunkBark,
    foliageCanopy,
    shrubGreen,
    clayNeutral,
    selectionOutline,
  ];

  return {
    concreteExposed,
    concreteSlabLight,
    concreteDark,
    bengaraRed,
    bengaraDark,
    plasterWarm,
    plasterCream,
    terracottaFin,
    glassFacade,
    glassDark,
    mullionDark,
    steelBrushed,
    roofMetal,
    roofSkylight,
    tensileFabric,
    solarPanel,
    poolWater,
    paverStone,
    paverWarm,
    asphaltRoad,
    roadLine,
    curbConcrete,
    terrainGrass,
    courtyardLawn,
    trunkBark,
    foliageCanopy,
    shrubGreen,
    clayNeutral,
    selectionOutline,
    textures,
    dispose: () => {
      allMaterials.forEach((m) => m.dispose());
      textures.forEach((t) => t.dispose());
    },
  };
}

/**
 * Helper to attach a raycastable hit proxy box on layer 1 so pointer hover/click
 * stays silky-fast across complex multi-part architectural groups.
 */
export function attachBuildingHitProxy(
  group: THREE.Group,
  buildingId: string,
  width: number,
  height: number,
  depth: number,
): THREE.Mesh {
  const proxyGeo = new THREE.BoxGeometry(width + 1, height + 1, depth + 1);
  const proxyMat = new THREE.MeshBasicMaterial({
    transparent: true,
    opacity: 0,
    depthWrite: false,
  });
  const proxy = new THREE.Mesh(proxyGeo, proxyMat);
  proxy.position.set(0, height / 2, 0);
  proxy.name = `${buildingId}_HIT_PROXY`;
  proxy.layers.set(1);
  proxy.userData = { buildingId, isHitProxy: true };
  group.add(proxy);
  return proxy;
}
