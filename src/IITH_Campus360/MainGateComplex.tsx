import * as THREE from 'three';
import { groundHeightAt } from '../geography/coords';
import { Sector01MaterialSet } from '../sector01/sector01Materials';

/**
 * Physical Main Gatehouse & Security Infrastructure (IITH-NODE-GATE)
 * Centered at (-272.5, groundY, 1296.0) strictly aligned with verified OSM lanes:
 *   - Inbound lane (OSM-WAY-305851979):  x ≈ -289.7 (local x = -17.2)
 *   - Open central median island:        x ∈ [-284.0, -261.0] (23 m wide, local x ∈ [-11.5, +11.5])
 *   - Outbound lane (OSM-WAY-742766566): x ≈ -255.3 (local x = +17.2)
 *   - Pedestrian walkways:               x ≈ -295.0 (west, local -22.5) & -249.5 (east, local +23.0)
 *
 * Designed from official IITH gate photography/references:
 *   - Long-span steel/concrete cantilever canopy clearing both carriageways (>= 7.5 m clearance)
 *   - Central 360°-glazed security control cabin seated on the median island
 *   - Flanking guard kiosks at both pedestrian edges
 *   - Automated amber/white boom barriers across entry & exit lanes
 *   - Deccan granite institutional monolith sign facing NH-65 (+Z South)
 *   - Masonry boundary wing piers framing the entrance plaza
 *
 * Note: Closed old gate remains strictly unconnected and untouched.
 */
function makeGateSignTexture(): THREE.CanvasTexture | null {
  if (typeof document === 'undefined') return null;
  const canvas = document.createElement('canvas');
  canvas.width = 1024;
  canvas.height = 256;
  const ctx = canvas.getContext('2d');
  if (!ctx) return null;

  // Deep charcoal granite panel
  ctx.fillStyle = '#242930';
  ctx.fillRect(0, 0, canvas.width, canvas.height);

  // Subtle top/bottom warm saffron-gold trim rule
  ctx.fillStyle = '#d97706';
  ctx.fillRect(0, 0, canvas.width, 10);
  ctx.fillRect(0, canvas.height - 10, canvas.width, 10);

  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillStyle = '#f8fafc';
  ctx.font = '700 72px system-ui, -apple-system, sans-serif';
  ctx.fillText('IIT HYDERABAD', canvas.width / 2, 102);

  ctx.fillStyle = '#cbd5e1';
  ctx.font = '500 28px system-ui, -apple-system, sans-serif';
  ctx.fillText('भारतीय प्रौद्योगिकी संस्थान हैदराबाद  •  MAIN GATE', canvas.width / 2, 178);

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 4;
  tex.needsUpdate = true;
  return tex;
}

export function buildMainGateComplex(mats: Sector01MaterialSet): THREE.Group {
  const worldX = -272.5;
  const worldZ = 1296.0;
  const groundY = groundHeightAt(worldX, worldZ);

  const group = new THREE.Group();
  group.name = 'IITH_NODE_GATE_MainGateComplex';
  group.position.set(worldX, groundY, worldZ);
  group.userData = {
    buildingId: 'IITH-NODE-GATE',
    canonicalId: 'IITH-NODE-GATE',
    name: 'IIT Hyderabad Main Gate & Security Complex',
    shortName: 'Main Gate',
    sector: 'S04',
    evidenceStatus: 'OFFICIAL_SITE_VERIFIED',
    phaseAdded: 'Phase3',
    note: 'Straddles OSM-WAY-305851979 (entry x=-289.7) and OSM-WAY-742766566 (exit x=-255.3) with 23 m median island.',
  };

  // Helper material accents disposed along with standard cleanup if cloned
  const boomRedMat = new THREE.MeshStandardMaterial({
    name: 'GateBoomBarrierRed',
    color: 0xd94826,
    roughness: 0.42,
    metalness: 0.25,
  });
  const safetyWhiteMat = new THREE.MeshStandardMaterial({
    name: 'GateSafetyWhite',
    color: 0xf1f5f9,
    roughness: 0.5,
    metalness: 0.08,
  });
  const amberTrimMat = new THREE.MeshStandardMaterial({
    name: 'GateAmberTrim',
    color: 0xd97706,
    roughness: 0.42,
    metalness: 0.35,
  });

  // ── 1. Raised Central Median Island (x ∈ [-10.0, +10.0], clear of both carriageways) ──
  const islandCurb = new THREE.Mesh(
    new THREE.BoxGeometry(19.5, 0.28, 22.0),
    mats.curb,
  );
  islandCurb.position.set(0, 0.14, 0);
  islandCurb.receiveShadow = true;
  group.add(islandCurb);

  const islandLawn = new THREE.Mesh(
    new THREE.BoxGeometry(17.8, 0.12, 20.2),
    mats.lawn,
  );
  islandLawn.position.set(0, 0.3, 0);
  islandLawn.receiveShadow = true;
  group.add(islandLawn);

  // ── 2. Central 360°-Glazed Security Control Cabin ──
  const cabinBase = new THREE.Mesh(
    new THREE.BoxGeometry(8.6, 1.1, 6.2),
    mats.dryStone,
  );
  cabinBase.position.set(0, 0.85, -1.5);
  cabinBase.castShadow = true;
  cabinBase.receiveShadow = true;
  group.add(cabinBase);

  const cabinGlass = new THREE.Mesh(
    new THREE.BoxGeometry(8.0, 2.25, 5.6),
    mats.glassCurtain,
  );
  cabinGlass.position.set(0, 2.52, -1.5);
  group.add(cabinGlass);

  const cabinRoof = new THREE.Mesh(
    new THREE.BoxGeometry(10.0, 0.45, 7.6),
    mats.concreteWhite,
  );
  cabinRoof.position.set(0, 3.85, -1.5);
  cabinRoof.castShadow = true;
  group.add(cabinRoof);

  // ── 3. Main Overhead Portal Canopy (span 56 m, 7.8 m clear vertical headroom) ──
  const canopyY = 8.15;
  const canopySlab = new THREE.Mesh(
    new THREE.BoxGeometry(57.0, 0.95, 11.2),
    mats.concreteWhite,
  );
  canopySlab.name = 'MainGate_PortalCanopy';
  canopySlab.position.set(0, canopyY, 0);
  canopySlab.castShadow = true;
  canopySlab.receiveShadow = true;
  group.add(canopySlab);

  const canopySoffit = new THREE.Mesh(
    new THREE.BoxGeometry(55.4, 0.2, 9.8),
    mats.woodDeck,
  );
  canopySoffit.position.set(0, canopyY - 0.52, 0);
  group.add(canopySoffit);

  const canopyFascia = new THREE.Mesh(
    new THREE.BoxGeometry(57.4, 0.28, 11.5),
    amberTrimMat,
  );
  canopyFascia.position.set(0, canopyY + 0.54, 0);
  group.add(canopyFascia);

  // Portal sign board mounted on south fascia facing NH-65
  const signTex = makeGateSignTexture();
  const signMat = new THREE.MeshStandardMaterial({
    name: 'MainGate_SignPanel',
    map: signTex ?? undefined,
    color: signTex ? 0xffffff : 0x242930,
    roughness: 0.35,
    metalness: 0.22,
  });
  const portalSign = new THREE.Mesh(
    new THREE.BoxGeometry(20.5, 2.55, 0.35),
    signMat,
  );
  portalSign.name = 'MainGate_HeaderSign';
  portalSign.position.set(0, canopyY + 1.85, 5.1);
  portalSign.castShadow = true;
  group.add(portalSign);

  // Mirror north-side subtle backing frame
  const signBacking = new THREE.Mesh(
    new THREE.BoxGeometry(20.7, 2.7, 0.2),
    mats.darkMetal,
  );
  signBacking.position.set(0, canopyY + 1.85, 4.92);
  group.add(signBacking);

  // Structural portal piers seated strictly clear of lanes (median ±8.5, outer edges ±26.8)
  const pierXs = [-27.2, -9.2, 9.2, 27.2];
  for (const px of pierXs) {
    const isOuter = Math.abs(px) > 20;
    const pier = new THREE.Mesh(
      new THREE.BoxGeometry(isOuter ? 2.4 : 1.35, canopyY - 0.3, isOuter ? 6.8 : 4.2),
      isOuter ? mats.dryStone : mats.concreteLight,
    );
    pier.position.set(px, (canopyY - 0.3) / 2, 0);
    pier.castShadow = true;
    pier.receiveShadow = true;
    group.add(pier);

    // Dark steel collar under canopy beam
    const cap = new THREE.Mesh(
      new THREE.BoxGeometry(isOuter ? 2.6 : 1.55, 0.35, isOuter ? 7.1 : 4.5),
      mats.darkMetal,
    );
    cap.position.set(px, canopyY - 0.5, 0);
    group.add(cap);
  }

  // ── 4. Flanking Pedestrian Guard Kiosks (tucked beside outer piers ±27.2, fully clear of footways at -22.5 & +23.0) ──
  [-25.0, 25.0].forEach((kx, idx) => {
    const kioskBase = new THREE.Mesh(
      new THREE.BoxGeometry(2.0, 1.0, 3.0),
      mats.concreteLight,
    );
    kioskBase.position.set(kx, 0.5, -1.0);
    kioskBase.castShadow = true;
    kioskBase.receiveShadow = true;
    group.add(kioskBase);

    const kioskGlass = new THREE.Mesh(
      new THREE.BoxGeometry(1.7, 1.9, 2.6),
      mats.glassCurtain,
    );
    kioskGlass.position.set(kx, 1.95, -1.0);
    group.add(kioskGlass);

    const kioskCap = new THREE.Mesh(
      new THREE.BoxGeometry(2.3, 0.25, 3.4),
      mats.darkMetal,
    );
    kioskCap.position.set(kx, 3.02, -1.0);
    group.add(kioskCap);

    // Subtle bollard row separating pedestrian path from active carriageway
    const bollardX = idx === 0 ? -20.8 : 20.8;
    for (let bz = -4.5; bz <= 4.5; bz += 3.0) {
      const bollard = new THREE.Mesh(
        new THREE.CylinderGeometry(0.11, 0.12, 0.9, 8),
        mats.darkMetal,
      );
      bollard.position.set(bollardX, 0.45, bz);
      bollard.castShadow = true;
      group.add(bollard);
    }
  });

  // ── 5. Automated Boom Barriers across Inbound (-17.2) & Outbound (+17.2) Lanes ──
  const buildBoomBarrier = (baseX: number, dirX: number, z: number, name: string) => {
    const bGroup = new THREE.Group();
    bGroup.name = name;
    bGroup.position.set(baseX, 0.3, z);

    const pedestal = new THREE.Mesh(
      new THREE.BoxGeometry(0.45, 1.15, 0.45),
      amberTrimMat,
    );
    pedestal.position.y = 0.575;
    pedestal.castShadow = true;
    bGroup.add(pedestal);

    // Segmented red/white arm spanning ~6.2 m across active lane
    const armLen = 6.2;
    const segs = 6;
    const segLen = armLen / segs;
    for (let i = 0; i < segs; i++) {
      const seg = new THREE.Mesh(
        new THREE.BoxGeometry(segLen, 0.12, 0.08),
        i % 2 === 0 ? boomRedMat : safetyWhiteMat,
      );
      seg.position.set(dirX * (0.25 + (i + 0.5) * segLen), 0.98, 0);
      bGroup.add(seg);
    }
    group.add(bGroup);
  };
  buildBoomBarrier(-10.1, -1, 1.2, 'MainGate_InboundBoom');
  buildBoomBarrier(10.1, 1, -1.2, 'MainGate_OutboundBoom');

  // ── 6. Institutional Deccan Granite Monolith Sign facing NH-65 (on south edge of median) ──
  const monoBase = new THREE.Mesh(
    new THREE.BoxGeometry(8.8, 0.65, 1.9),
    mats.concreteDark,
  );
  monoBase.position.set(0, 0.62, 7.6);
  monoBase.castShadow = true;
  monoBase.receiveShadow = true;
  group.add(monoBase);

  const monoWall = new THREE.Mesh(
    new THREE.BoxGeometry(8.0, 2.55, 1.15),
    mats.dryStone,
  );
  monoWall.name = 'MainGate_NH65_Monolith';
  monoWall.position.set(0, 2.22, 7.6);
  monoWall.castShadow = true;
  monoWall.receiveShadow = true;
  group.add(monoWall);

  const monoPlaque = new THREE.Mesh(
    new THREE.BoxGeometry(6.8, 1.55, 0.12),
    signMat,
  );
  monoPlaque.position.set(0, 2.28, 8.22);
  group.add(monoPlaque);

  // ── 7. Flank Boundary Wing Walls tying cleanly off the outer piers ──
  [-1, 1].forEach((side) => {
    const wingWall = new THREE.Mesh(
      new THREE.BoxGeometry(16.0, 2.7, 0.55),
      mats.dryStone,
    );
    wingWall.position.set(side * 36.2, 1.35, -0.5);
    wingWall.castShadow = true;
    wingWall.receiveShadow = true;
    group.add(wingWall);

    const wingCoping = new THREE.Mesh(
      new THREE.BoxGeometry(16.4, 0.18, 0.72),
      mats.concreteLight,
    );
    wingCoping.position.set(side * 36.2, 2.78, -0.5);
    group.add(wingCoping);

    const endPier = new THREE.Mesh(
      new THREE.BoxGeometry(1.1, 3.25, 1.1),
      mats.concreteLight,
    );
    endPier.position.set(side * 44.5, 1.625, -0.5);
    endPier.castShadow = true;
    group.add(endPier);
  });

  // Warm overhead downlights under canopy soffit
  [-20, -14, 0, 14, 20].forEach((lx) => {
    const fixture = new THREE.Mesh(
      new THREE.BoxGeometry(1.8, 0.08, 0.45),
      mats.lampBulb,
    );
    fixture.position.set(lx, canopyY - 0.64, 0);
    group.add(fixture);
  });

  return group;
}
