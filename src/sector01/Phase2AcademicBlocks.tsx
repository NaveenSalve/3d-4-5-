import * as THREE from 'three';
import campusBuildingsRaw from '../data/campus_buildings.json';
import { Sector01MaterialSet } from './sector01Materials';
import { extrudeWorldPolygon, getPolygonEdges } from './geometryUtils';
import { LocalPoint2D } from './types';

interface RawCampusBuilding {
  id: string;
  osmId?: string;
  name: string;
  shortName: string;
  category: string;
  zone: string;
  position: { x: number; y: number; z: number };
  polygon: Array<{ x: number; z: number }>;
  floors: number;
  height: number;
  status: string;
  verificationStatus?: string;
  description?: string;
  sourceRef?: string;
}

/**
 * The 9 OSM-footprint-verified Academic Core buildings present in
 * src/data/campus_buildings.json that were previously omitted from
 * FullCampusScene.tsx during initial S01-S05 integration.
 *
 * Official IITH CMD / ARCOP design language:
 *  - Fair-faced reinforced concrete slab bands and structural columns
 *  - Recessed blue-grey curtain-wall glazing with dark anodized mullions
 *  - Climate-responsive vertical brise-soleil shading fins (Deccan sun control)
 *  - Raised granite plinth, continuous parapet coping & restrained MEP core
 *
 * Note on height reconciliation:
 *  - CSE/EE (way/1213984496): OSM stores 6 levels / 24.3 m while published CMD brief
 *    describes a G+4 academic block; we preserve the OSM footprint & record both in userData.
 *  - Math, Physics & LA (way/1270800308): G+4 (5 levels / 20.5 m) — matches official CMD docs.
 */
export const MISSING_ACADEMIC_IDS = [
  'IITH-OSM-1270800308', // Dept. of Math, Physics & Liberal Arts (9,158 m²)
  'IITH-OSM-1213984496', // Dept. of CSE & EE (10,083 m²)
  'IITH-OSM-742438559',  // Academic Block A (3,848 m²)
  'IITH-OSM-742763190',  // Academic Block B (4,104 m²)
  'IITH-OSM-742763191',  // Academic Block C (2,478 m²)
  'IITH-OSM-742763192',  // C Block Annex (1,156 m²)
  'IITH-OSM-1021431280', // MSME Building (1,536 m²)
  'IITH-OSM-1078115928', // BioMed Building (3,978 m²)
  'IITH-OSM-1110938612', // Chemistry Department Building (2,584 m²)
] as const;

interface AcademicStyleConfig {
  accentMat: 'concreteWhite' | 'terracotta' | 'concreteDark';
  finSpacingM: number;
  finDepthM: number;
  recessM: number;
  note: string;
}

const STYLE_BY_ID: Record<string, AcademicStyleConfig> = {
  'IITH-OSM-1270800308': {
    accentMat: 'concreteWhite',
    finSpacingM: 4.8,
    finDepthM: 0.95,
    recessM: 0.55,
    note: 'G+4 modular concrete academic quadrant with deep brise-soleil fins (CMD/ARCOP).',
  },
  'IITH-OSM-1213984496': {
    accentMat: 'concreteWhite',
    finSpacingM: 4.5,
    finDepthM: 1.05,
    recessM: 0.6,
    note: 'OSM 6-level massing preserved (official CMD notes G+4); secondary concrete screen.',
  },
  'IITH-OSM-742438559': {
    accentMat: 'terracotta',
    finSpacingM: 5.2,
    finDepthM: 0.8,
    recessM: 0.48,
    note: 'Academic Block A — primary classroom & faculty wing along spine.',
  },
  'IITH-OSM-742763190': {
    accentMat: 'concreteWhite',
    finSpacingM: 5.0,
    finDepthM: 0.82,
    recessM: 0.48,
    note: 'Academic Block B — 12-vertex articulated OSM footprint.',
  },
  'IITH-OSM-742763191': {
    accentMat: 'terracotta',
    finSpacingM: 4.8,
    finDepthM: 0.78,
    recessM: 0.46,
    note: 'Academic Block C — northern teaching wing.',
  },
  'IITH-OSM-742763192': {
    accentMat: 'concreteDark',
    finSpacingM: 4.6,
    finDepthM: 0.7,
    recessM: 0.44,
    note: 'C Block Annex — adjacent support & lab annex.',
  },
  'IITH-OSM-1021431280': {
    accentMat: 'concreteDark',
    finSpacingM: 4.4,
    finDepthM: 0.68,
    recessM: 0.42,
    note: 'MSME Building — exact 10-vertex OSM footprint (shared vertex with OSM-WAY-1261897182 preserved).',
  },
  'IITH-OSM-1078115928': {
    accentMat: 'concreteWhite',
    finSpacingM: 4.6,
    finDepthM: 0.85,
    recessM: 0.52,
    note: 'BioMed Building — laboratory wing with rhythmic vertical shading fins.',
  },
  'IITH-OSM-1110938612': {
    accentMat: 'terracotta',
    finSpacingM: 4.5,
    finDepthM: 0.82,
    recessM: 0.5,
    note: 'Chemistry Department Building — wet-lab wing with hooded MEP penthouse.',
  },
};

function computeCentroidAndBBox(poly: LocalPoint2D[]): {
  cx: number;
  cz: number;
  minX: number;
  maxX: number;
  minZ: number;
  maxZ: number;
} {
  let minX = Infinity;
  let maxX = -Infinity;
  let minZ = Infinity;
  let maxZ = -Infinity;
  for (const p of poly) {
    if (p.x < minX) minX = p.x;
    if (p.x > maxX) maxX = p.x;
    if (p.z < minZ) minZ = p.z;
    if (p.z > maxZ) maxZ = p.z;
  }
  return { cx: (minX + maxX) / 2, cz: (minZ + maxZ) / 2, minX, maxX, minZ, maxZ };
}

function buildSingleAcademicBlock(
  rec: RawCampusBuilding,
  mats: Sector01MaterialSet,
): THREE.Group {
  const cfg = STYLE_BY_ID[rec.id] ?? {
    accentMat: 'concreteWhite',
    finSpacingM: 5.0,
    finDepthM: 0.75,
    recessM: 0.45,
    note: 'OSM-verified academic block.',
  };

  const poly: LocalPoint2D[] = rec.polygon.map((p) => ({ x: p.x, z: p.z }));
  const ox = rec.position.x;
  const oz = rec.position.z;
  const floors = Math.max(1, rec.floors || 4);
  const plinthH = 0.45;
  const totalBodyH = Math.max(8, rec.height || floors * 3.8);
  const floorH = totalBodyH / floors;

  const group = new THREE.Group();
  const safeShort = rec.shortName.replace(/[^A-Za-z0-9]+/g, '_');
  group.name = `${rec.id}_${safeShort}`;
  group.position.set(ox, 0, oz);
  group.userData = {
    buildingId: rec.id,
    canonicalId: rec.id,
    osmWayId: rec.osmId ?? rec.id.replace('IITH-OSM-', ''),
    name: rec.name,
    shortName: rec.shortName,
    sector: 'S01',
    floors,
    heightM: totalBodyH,
    evidenceStatus: 'OSM_FOOTPRINT_VERIFIED',
    phaseAdded: 'Phase3',
    architecturalNote: cfg.note,
  };

  // Raised granite podium strictly flush with exact OSM polygon (no outward bleed that could clip roads)
  const plinthGeom = extrudeWorldPolygon(poly, plinthH, 0, ox, oz, 0, 10, 0.02);
  const plinth = new THREE.Mesh(plinthGeom, mats.curb);
  plinth.name = `${safeShort}_Plinth`;
  plinth.receiveShadow = true;
  plinth.castShadow = true;
  group.add(plinth);

  // Per-floor fair-faced concrete slab bands + recessed curtain-wall glazing
  const slabH = Math.min(0.88, floorH * 0.24);
  const glassH = floorH - slabH;
  const edges = getPolygonEdges(poly, ox, oz);

  for (let lvl = 0; lvl < floors; lvl++) {
    const yFloor = plinthH + lvl * floorH;
    // Recessed glazing core
    const glassGeom = extrudeWorldPolygon(
      poly,
      glassH,
      yFloor,
      ox,
      oz,
      cfg.recessM,
      8,
    );
    const glass = new THREE.Mesh(glassGeom, mats.glassCurtain);
    glass.name = `${safeShort}_Glazing_L${lvl + 1}`;
    glass.receiveShadow = true;
    group.add(glass);

    // Projecting floor slab / spandrel band
    const slabMat = lvl === 0 ? mats.dryStone : mats.concreteLight;
    const spandrelGeom = extrudeWorldPolygon(
      poly,
      slabH,
      yFloor + glassH,
      ox,
      oz,
      0.04,
      10,
    );
    const spandrel = new THREE.Mesh(spandrelGeom, slabMat);
    spandrel.name = `${safeShort}_Slab_L${lvl + 1}`;
    spandrel.castShadow = true;
    spandrel.receiveShadow = true;
    group.add(spandrel);
  }

  // Climate-responsive vertical concrete / terracotta brise-soleil fins along long facades (InstancedMesh for crisp GPU perf)
  const finMatrices: THREE.Matrix4[] = [];
  const dummy = new THREE.Object3D();
  const finHeight = totalBodyH - 0.5;
  const finGeo = new THREE.BoxGeometry(0.24, finHeight, cfg.finDepthM);

  for (const e of edges) {
    if (e.len < 6) continue;
    const count = Math.max(1, Math.floor((e.len - 2.0) / cfg.finSpacingM));
    for (let k = 0; k <= count; k++) {
      const t = count === 0 ? 0.5 : (k + 0.5) / (count + 1);
      const px = e.ax + (e.bx - e.ax) * t - e.nx * (cfg.recessM * 0.42);
      const pz = e.az + (e.bz - e.az) * t - e.nz * (cfg.recessM * 0.42);
      dummy.position.set(px, plinthH + finHeight / 2 + 0.15, pz);
      dummy.rotation.set(0, e.angleY, 0);
      dummy.scale.set(1, 1, 1);
      dummy.updateMatrix();
      finMatrices.push(dummy.matrix.clone());
    }
  }

  if (finMatrices.length > 0) {
    const finMat =
      cfg.accentMat === 'terracotta'
        ? mats.terracotta
        : cfg.accentMat === 'concreteDark'
          ? mats.concreteDark
          : mats.concreteWhite;
    const finMesh = new THREE.InstancedMesh(finGeo, finMat, finMatrices.length);
    finMesh.name = `${safeShort}_BriseSoleilFins`;
    finMesh.castShadow = true;
    finMesh.receiveShadow = true;
    finMatrices.forEach((m, i) => finMesh.setMatrixAt(i, m));
    finMesh.instanceMatrix.needsUpdate = true;
    group.add(finMesh);
  }

  // Roof deck, perimeter parapet & dark anodized coping
  const roofY = plinthH + totalBodyH;
  const parapetH = 1.05;
  const roofSlab = new THREE.Mesh(
    extrudeWorldPolygon(poly, 0.35, roofY, ox, oz, 0.05, 10),
    mats.concreteDark,
  );
  roofSlab.name = `${safeShort}_RoofDeck`;
  roofSlab.receiveShadow = true;
  group.add(roofSlab);

  const parapet = new THREE.Mesh(
    extrudeWorldPolygon(poly, parapetH, roofY + 0.25, ox, oz, 0.15, 10),
    mats.concreteLight,
  );
  parapet.name = `${safeShort}_Parapet`;
  parapet.castShadow = true;
  parapet.receiveShadow = true;
  group.add(parapet);

  const coping = new THREE.Mesh(
    extrudeWorldPolygon(poly, 0.18, roofY + 0.25 + parapetH, ox, oz, 0.1, 10),
    mats.darkMetal,
  );
  coping.name = `${safeShort}_Coping`;
  group.add(coping);

  // Subtle inset inner terrace shadow so roof does not read as a flat extruded lid
  const innerDeck = new THREE.Mesh(
    extrudeWorldPolygon(poly, 0.16, roofY + 1.15, ox, oz, 1.4, 12),
    mats.concreteDark,
  );
  innerDeck.name = `${safeShort}_RoofRecess`;
  innerDeck.receiveShadow = true;
  group.add(innerDeck);

  // Restrained rooftop MEP & stair core centered within footprint bounds (no speculative solar PV)
  const bb = computeCentroidAndBBox(poly);
  const wSpan = bb.maxX - bb.minX;
  const dSpan = bb.maxZ - bb.minZ;
  const coreW = Math.min(14, Math.max(5.5, wSpan * 0.24));
  const coreD = Math.min(12, Math.max(5.0, dSpan * 0.22));
  const mep = new THREE.Mesh(
    new THREE.BoxGeometry(coreW, 2.6, coreD),
    mats.concreteDark,
  );
  mep.name = `${safeShort}_MEPCore`;
  mep.position.set(bb.cx - ox, roofY + 1.3 + 1.3, bb.cz - oz);
  mep.castShadow = true;
  mep.receiveShadow = true;
  group.add(mep);

  const louverCap = new THREE.Mesh(
    new THREE.BoxGeometry(coreW + 0.4, 0.22, coreD + 0.4),
    mats.darkMetal,
  );
  louverCap.position.set(bb.cx - ox, roofY + 3.95, bb.cz - oz);
  group.add(louverCap);

  // Subtle ground-floor glazed entry accent on the longest facade
  const longestEdge = edges.reduce((best, cur) => (cur.len > best.len ? cur : best), edges[0]);
  if (longestEdge && longestEdge.len > 10) {
    const canopyW = Math.min(12, longestEdge.len * 0.34);
    const canopy = new THREE.Mesh(
      new THREE.BoxGeometry(canopyW, 0.32, 2.6),
      mats.darkMetal,
    );
    canopy.name = `${safeShort}_EntryCanopy`;
    canopy.position.set(
      longestEdge.mx + longestEdge.nx * 0.9,
      plinthH + 3.65,
      longestEdge.mz + longestEdge.nz * 0.9,
    );
    canopy.rotation.y = longestEdge.angleY;
    canopy.castShadow = true;
    group.add(canopy);
  }

  return group;
}

export interface Phase2AcademicBlocksResult {
  group: THREE.Group;
  buildings: Array<{ id: string; object: THREE.Group; name: string; shortName: string }>;
}

/**
 * Builds all 9 OSM-footprint-verified Academic Core buildings missing from the
 * original S01-S05 FullCampusScene integration.
 */
export function buildPhase2AcademicBlocks(
  mats: Sector01MaterialSet,
): Phase2AcademicBlocksResult {
  const allRaw = campusBuildingsRaw as unknown as RawCampusBuilding[];
  const byId = new Map(allRaw.map((b) => [b.id, b]));

  const root = new THREE.Group();
  root.name = 'Sector_01_Phase3_Verified_Academic_Blocks';
  root.userData = { phaseAdded: 'Phase3', evidenceStatus: 'OSM_FOOTPRINT_VERIFIED' };

  const buildings: Array<{ id: string; object: THREE.Group; name: string; shortName: string }> = [];

  for (const id of MISSING_ACADEMIC_IDS) {
    const rec = byId.get(id);
    if (!rec || !rec.polygon || rec.polygon.length < 3) continue;
    const obj = buildSingleAcademicBlock(rec, mats);
    root.add(obj);
    buildings.push({ id: rec.id, object: obj, name: rec.name, shortName: rec.shortName });
  }

  return { group: root, buildings };
}
