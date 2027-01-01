import * as THREE from 'three';
import { groundHeightAt } from '../../geography/coords';
import { Sector01MaterialSet } from '../../sector01/sector01Materials';

/**
 * Phase 4 — Campus Environment & Site Detailing
 * Places restrained, realistic campus furniture strictly outside all 69 building
 * footprints and active OSM road/walkway centerlines:
 *   - 3 intra-campus shuttle bus shelters (Main Gate, Academic Core, Hostel Circle)
 *   - 4 canvas-textured Deccan granite wayfinding directory monoliths
 *   - 12 instanced timber-and-steel plaza benches
 *   - 12 instanced anodized campus waste bins
 *   - 2 flush thermoplastic pedestrian zebra crossings
 *
 * No speculative structures, no duplicate landmarks, zero path obstruction.
 */
function makeWayfindingTexture(title: string, lines: string[]): THREE.CanvasTexture | null {
  if (typeof document === 'undefined') return null;
  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 512;
  const ctx = canvas.getContext('2d');
  if (!ctx) return null;

  ctx.fillStyle = '#1f2937';
  ctx.fillRect(0, 0, 512, 512);
  ctx.fillStyle = '#d97706';
  ctx.fillRect(0, 0, 512, 18);

  ctx.fillStyle = '#f8fafc';
  ctx.font = '700 34px system-ui, -apple-system, sans-serif';
  ctx.fillText(title, 34, 78);

  ctx.fillStyle = '#94a3b8';
  ctx.font = '500 20px system-ui, -apple-system, sans-serif';
  ctx.fillText('IIT HYDERABAD • WAYFINDING', 34, 114);

  ctx.strokeStyle = '#334155';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(34, 138);
  ctx.lineTo(478, 138);
  ctx.stroke();

  ctx.fillStyle = '#e2e8f0';
  ctx.font = '500 26px system-ui, -apple-system, sans-serif';
  lines.forEach((ln, idx) => {
    ctx.fillText(ln, 34, 198 + idx * 54);
  });

  ctx.fillStyle = '#64748b';
  ctx.font = '400 18px system-ui, -apple-system, sans-serif';
  ctx.fillText('Walking corridors are approximate estimates', 34, 474);

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 8;
  tex.needsUpdate = true;
  return tex;
}

export function buildCampusSiteDetailing(mats: Sector01MaterialSet): THREE.Group {
  const root = new THREE.Group();
  root.name = 'IITH_Phase4_Campus_Site_Detailing';
  root.userData = { layer: 'site_details', phaseAdded: 'Phase4' };

  const crossingMat = new THREE.MeshStandardMaterial({
    name: 'ZebraCrossingThermoplastic',
    color: 0xebe8df,
    roughness: 0.78,
    metalness: 0.0,
    polygonOffset: true,
    polygonOffsetFactor: -3,
    polygonOffsetUnits: -3,
  });

  // ── 1. Intra-Campus Shuttle Bus Shelters (3 stops, placed clear off curbs) ──
  const shelters: Array<{ name: string; x: number; z: number; rotY: number }> = [
    { name: 'BusShelter_MainGate', x: -306.5, z: 1236.0, rotY: Math.PI / 2 },
    { name: 'BusShelter_AcademicCore', x: 127.0, z: 58.0, rotY: -Math.PI / 2 },
    { name: 'BusShelter_HostelCircle', x: 164.0, z: -492.0, rotY: Math.PI / 4 },
  ];
  for (const s of shelters) {
    const sg = new THREE.Group();
    sg.name = s.name;
    sg.position.set(s.x, groundHeightAt(s.x, s.z), s.z);
    sg.rotation.y = s.rotY;

    // Raised concrete waiting pad
    const pad = new THREE.Mesh(new THREE.BoxGeometry(6.8, 0.16, 2.8), mats.curb);
    pad.position.set(0, 0.08, 0);
    pad.receiveShadow = true;
    sg.add(pad);

    // Steel columns & cantilevered concrete-metal shade roof
    [-2.8, 0, 2.8].forEach((px) => {
      const col = new THREE.Mesh(new THREE.BoxGeometry(0.16, 2.85, 0.16), mats.darkMetal);
      col.position.set(px, 1.5, -0.85);
      col.castShadow = true;
      sg.add(col);
    });

    const roof = new THREE.Mesh(new THREE.BoxGeometry(7.2, 0.22, 3.0), mats.concreteWhite);
    roof.position.set(0, 3.0, -0.1);
    roof.castShadow = true;
    roof.receiveShadow = true;
    sg.add(roof);

    const trim = new THREE.Mesh(new THREE.BoxGeometry(7.3, 0.1, 3.1), mats.darkMetal);
    trim.position.set(0, 3.12, -0.1);
    sg.add(trim);

    // Tempered back wind screen
    const backGlass = new THREE.Mesh(new THREE.BoxGeometry(5.6, 1.85, 0.08), mats.glassSkylight);
    backGlass.position.set(0, 1.4, -0.82);
    sg.add(backGlass);

    // Integrated teak waiting bench
    const seat = new THREE.Mesh(new THREE.BoxGeometry(4.4, 0.1, 0.52), mats.woodDeck);
    seat.position.set(0, 0.58, -0.35);
    seat.castShadow = true;
    sg.add(seat);

    root.add(sg);
  }

  // ── 2. Wayfinding Directory Monoliths (4 hub landmarks) ──
  const monoliths: Array<{ name: string; title: string; lines: string[]; x: number; z: number; rotY: number }> = [
    {
      name: 'Wayfinding_MainGate',
      title: 'MAIN GATE HUB',
      lines: ['↑ Isthara Circle', '↑ Academic Core (DoD / KRC)', '↖ IGH / CCE / TRP', '↗ Hospital Branch'],
      x: -299.0,
      z: 1244.0,
      rotY: 0,
    },
    {
      name: 'Wayfinding_IstharaCircle',
      title: 'ISTHARA CIRCLE',
      lines: ['↑ Academic Core / KRC', '← Convention Centre / TRP', '→ IITH Hospital', '↓ Main Gate (NH-65)'],
      x: -286.0,
      z: 368.0,
      rotY: 0.25,
    },
    {
      name: 'Wayfinding_AcademicCore',
      title: 'ACADEMIC CORE',
      lines: ['← LHC (via KRC Link)', '↑ Research Centre (RCC)', '↓ Admin / Hall of Fame', '↗ Hostel Circle'],
      x: 56.0,
      z: 42.0,
      rotY: 0,
    },
    {
      name: 'Wayfinding_HostelCircle',
      title: 'HOSTEL CIRCLE',
      lines: ['→ Old Girls / Old Hostels', '→ Mess A / NESCAFÉ', '↖ Mess B / New Hostels', '↓ Academic Core'],
      x: 173.0,
      z: -488.0,
      rotY: -0.6,
    },
  ];
  for (const m of monoliths) {
    const mg = new THREE.Group();
    mg.name = m.name;
    mg.position.set(m.x, groundHeightAt(m.x, m.z), m.z);
    mg.rotation.y = m.rotY;

    const base = new THREE.Mesh(new THREE.BoxGeometry(1.75, 0.28, 0.58), mats.dryStone);
    base.position.y = 0.14;
    base.receiveShadow = true;
    mg.add(base);

    const frame = new THREE.Mesh(new THREE.BoxGeometry(1.42, 2.35, 0.24), mats.darkMetal);
    frame.position.y = 1.45;
    frame.castShadow = true;
    mg.add(frame);

    const tex = makeWayfindingTexture(m.title, m.lines);
    const faceMat = new THREE.MeshStandardMaterial({
      name: `${m.name}_SignFace`,
      map: tex ?? undefined,
      color: tex ? 0xffffff : 0x1f2937,
      roughness: 0.38,
      metalness: 0.15,
    });
    const faceF = new THREE.Mesh(new THREE.PlaneGeometry(1.26, 1.85), faceMat);
    faceF.position.set(0, 1.5, 0.128);
    mg.add(faceF);
    const faceB = new THREE.Mesh(new THREE.PlaneGeometry(1.26, 1.85), faceMat);
    faceB.position.set(0, 1.5, -0.128);
    faceB.rotation.y = Math.PI;
    mg.add(faceB);

    root.add(mg);
  }

  // ── 3. Instanced Plaza Benches (12 seating units off walkable centerlines) ──
  const benchCoords: Array<[number, number, number]> = [
    [32, 34, 0], [44, 34, 0], [52, 52, Math.PI / 2], [68, 52, -Math.PI / 2],
    [102, 54, 0], [108, 22, Math.PI / 2], [18, 20, 0], [32, -14, 0],
    [-285, 358, 0.2], [-285, 382, 0.2],
    [169, -498, 0.5], [178, -484, -0.5],
  ];
  const benchSeatGeo = new THREE.BoxGeometry(2.1, 0.1, 0.56);
  const benchLegGeo = new THREE.BoxGeometry(1.85, 0.44, 0.42);
  const benchSeats = new THREE.InstancedMesh(benchSeatGeo, mats.woodDeck, benchCoords.length);
  const benchLegs = new THREE.InstancedMesh(benchLegGeo, mats.darkMetal, benchCoords.length);
  benchSeats.name = 'SiteDetailing_PlazaBenches_Seats';
  benchLegs.name = 'SiteDetailing_PlazaBenches_Legs';
  benchSeats.castShadow = true;
  benchSeats.receiveShadow = true;

  const dummy = new THREE.Object3D();
  benchCoords.forEach(([x, z, rot], i) => {
    const gy = groundHeightAt(x, z);
    dummy.position.set(x, gy + 0.48, z);
    dummy.rotation.set(0, rot, 0);
    dummy.scale.set(1, 1, 1);
    dummy.updateMatrix();
    benchSeats.setMatrixAt(i, dummy.matrix);
    dummy.position.set(x, gy + 0.22, z);
    dummy.updateMatrix();
    benchLegs.setMatrixAt(i, dummy.matrix);
  });
  benchSeats.instanceMatrix.needsUpdate = true;
  benchLegs.instanceMatrix.needsUpdate = true;
  root.add(benchSeats, benchLegs);

  // ── 4. Instanced Campus Waste Bins (12 units flanking seating/shelters) ──
  const binCoords: Array<[number, number]> = [
    [-302.5, 1235.5], [126.5, 53.5], [160.5, -494.0],
    [34.2, 34.0], [54.2, 52.0], [104.2, 54.0], [20.2, 20.0], [34.2, -14.0],
    [-282.8, 358.0], [-282.8, 382.0], [171.0, -499.5], [180.0, -485.0],
  ];
  const binGeo = new THREE.CylinderGeometry(0.24, 0.21, 0.88, 10);
  const bins = new THREE.InstancedMesh(binGeo, mats.darkMetal, binCoords.length);
  bins.name = 'SiteDetailing_WasteBins';
  bins.castShadow = true;
  binCoords.forEach(([x, z], i) => {
    dummy.position.set(x, groundHeightAt(x, z) + 0.44, z);
    dummy.rotation.set(0, 0, 0);
    dummy.scale.set(1, 1, 1);
    dummy.updateMatrix();
    bins.setMatrixAt(i, dummy.matrix);
  });
  bins.instanceMatrix.needsUpdate = true;
  root.add(bins);

  // ── 5. Flush Thermoplastic Pedestrian Zebra Crossings (2 key crossings) ──
  const addZebraCrossing = (name: string, cx: number, cz: number, widthM: number, rotY: number) => {
    const zg = new THREE.Group();
    zg.name = name;
    zg.position.set(cx, groundHeightAt(cx, cz) + 0.16, cz);
    zg.rotation.y = rotY;
    const stripeCount = Math.max(5, Math.floor(widthM / 1.15));
    const span = (stripeCount - 1) * 1.1;
    for (let i = 0; i < stripeCount; i++) {
      const stripe = new THREE.Mesh(new THREE.PlaneGeometry(0.55, 3.2), crossingMat);
      stripe.rotation.x = -Math.PI / 2;
      stripe.position.x = -span / 2 + i * 1.1;
      zg.add(stripe);
    }
    root.add(zg);
  };
  addZebraCrossing('ZebraCrossing_AcademicCore_Spine', 118.5, 42.0, 9.0, 0);
  addZebraCrossing('ZebraCrossing_MainGate_Approach', -289.6, 1265.0, 8.2, 0);

  return root;
}
