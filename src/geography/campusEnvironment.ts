import * as THREE from 'three';
import { CAMPUS_BOUNDARY_LOCAL, groundHeightAt } from './coords';
import { CampusMaterialSet } from '../materials/campusMaterials';
import { CampusBuilding, LocalPoint, OsmCampusGIS } from '../types/campus';

function seededRand(seed: number): () => number {
  let s = seed % 2147483647;
  if (s <= 0) s += 2147483646;
  return () => {
    s = (s * 16807) % 2147483647;
    return (s - 1) / 2147483646;
  };
}

function pointInPolygon(x: number, z: number, poly: LocalPoint[]): boolean {
  let inside = false;
  for (let i = 0, j = poly.length - 1; i < poly.length; j = i++) {
    const xi = poly[i].x;
    const zi = poly[i].z;
    const xj = poly[j].x;
    const zj = poly[j].z;
    const intersect = zi > z !== zj > z && x < ((xj - xi) * (z - zi)) / (zj - zi + 0.0001) + xi;
    if (intersect) inside = !inside;
  }
  return inside;
}

/**
 * Liang–Barsky clip of a polyline segment to the grounded terrain rectangle so no
 * external OSM highway extends past the terrain edge and floats in empty space.
 */
function clipSegmentToBounds(
  a: LocalPoint,
  b: LocalPoint,
  minX: number,
  maxX: number,
  minZ: number,
  maxZ: number,
): [LocalPoint, LocalPoint] | null {
  let t0 = 0;
  let t1 = 1;
  const dx = b.x - a.x;
  const dz = b.z - a.z;
  const checks: Array<[number, number]> = [
    [-dx, a.x - minX],
    [dx, maxX - a.x],
    [-dz, a.z - minZ],
    [dz, maxZ - a.z],
  ];
  for (const [p, q] of checks) {
    if (Math.abs(p) < 1e-9) {
      if (q < 0) return null;
    } else {
      const r = q / p;
      if (p < 0) {
        if (r > t1) return null;
        if (r > t0) t0 = r;
      } else {
        if (r < t0) return null;
        if (r < t1) t1 = r;
      }
    }
  }
  return [
    { x: a.x + t0 * dx, z: a.z + t0 * dz },
    { x: a.x + t1 * dx, z: a.z + t1 * dz },
  ];
}

function clipPolylineToBounds(
  points: LocalPoint[],
  minX: number,
  maxX: number,
  minZ: number,
  maxZ: number,
): LocalPoint[][] {
  const runs: LocalPoint[][] = [];
  let current: LocalPoint[] = [];
  for (let i = 0; i < points.length - 1; i++) {
    const seg = clipSegmentToBounds(points[i], points[i + 1], minX, maxX, minZ, maxZ);
    if (!seg) {
      if (current.length >= 2) runs.push(current);
      current = [];
      continue;
    }
    const [p0, p1] = seg;
    if (current.length === 0) {
      current.push(p0, p1);
    } else {
      const last = current[current.length - 1];
      if (Math.hypot(last.x - p0.x, last.z - p0.z) > 0.5) {
        runs.push(current);
        current = [p0, p1];
      } else {
        current.push(p1);
      }
    }
  }
  if (current.length >= 2) runs.push(current);
  return runs;
}

/** Subdivide long road segments so vertices follow undulating terrain smoothly. */
function subdividePolyline(points: LocalPoint[], maxSegLen = 55): LocalPoint[] {
  if (points.length < 2) return points;
  const out: LocalPoint[] = [points[0]];
  for (let i = 0; i < points.length - 1; i++) {
    const a = points[i];
    const b = points[i + 1];
    const len = Math.hypot(b.x - a.x, b.z - a.z);
    const steps = Math.max(1, Math.ceil(len / maxSegLen));
    for (let s = 1; s <= steps; s++) {
      const t = s / steps;
      out.push({ x: a.x + (b.x - a.x) * t, z: a.z + (b.z - a.z) * t });
    }
  }
  return out;
}

function buildPolylineRibbon(
  points: LocalPoint[],
  width: number,
  yOffset: number,
  mat: THREE.Material,
  name?: string,
): THREE.Mesh | null {
  if (points.length < 2) return null;
  const smoothPts = subdividePolyline(points, 55);
  const positions: number[] = [];
  const uvs: number[] = [];
  const indices: number[] = [];
  const halfW = width / 2;
  let dist = 0;

  for (let i = 0; i < smoothPts.length; i++) {
    const prev = smoothPts[Math.max(0, i - 1)];
    const next = smoothPts[Math.min(smoothPts.length - 1, i + 1)];
    const dx = next.x - prev.x;
    const dz = next.z - prev.z;
    const len = Math.hypot(dx, dz) || 1;
    // Perpendicular vector in XZ plane
    const nx = -dz / len;
    const nz = dx / len;
    const p = smoothPts[i];
    if (i > 0) dist += Math.hypot(p.x - smoothPts[i - 1].x, p.z - smoothPts[i - 1].z);

    const lx = p.x + nx * halfW;
    const lz = p.z + nz * halfW;
    const rx = p.x - nx * halfW;
    const rz = p.z - nz * halfW;
    positions.push(lx, groundHeightAt(lx, lz) + yOffset, lz);
    positions.push(rx, groundHeightAt(rx, rz) + yOffset, rz);
    uvs.push(0, dist / 20, 1, dist / 20);

    if (i < smoothPts.length - 1) {
      const b = i * 2;
      // CCW winding when viewed from +Y so road surfaces face upward (not back-face culled)
      indices.push(b, b + 2, b + 1, b + 1, b + 2, b + 3);
    }
  }

  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
  geo.setAttribute('uv', new THREE.Float32BufferAttribute(uvs, 2));
  geo.setIndex(indices);
  geo.computeVertexNormals();
  const mesh = new THREE.Mesh(geo, mat);
  if (name) mesh.name = name;
  mesh.receiveShadow = true;
  mesh.userData.layer = 'roads';
  return mesh;
}

function buildPolygonPad(
  pts: LocalPoint[],
  yOffset: number,
  mat: THREE.Material,
  name?: string,
): THREE.Mesh | null {
  if (pts.length < 3) return null;
  const shape = new THREE.Shape();
  shape.moveTo(pts[0].x, -pts[0].z);
  for (let i = 1; i < pts.length; i++) shape.lineTo(pts[i].x, -pts[i].z);
  shape.closePath();
  const geo = new THREE.ShapeGeometry(shape);
  geo.rotateX(-Math.PI / 2);
  const mesh = new THREE.Mesh(geo, mat);
  if (name) mesh.name = name;
  mesh.position.y = yOffset;
  mesh.receiveShadow = true;
  return mesh;
}

function buildMedianBarrier(
  points: LocalPoint[],
  width: number,
  height: number,
  mat: THREE.Material,
  name: string,
): THREE.Group {
  const grp = new THREE.Group();
  grp.name = name;
  grp.userData.layer = 'roads';
  const smoothPts = subdividePolyline(points, 40);
  for (let i = 0; i < smoothPts.length - 1; i++) {
    const a = smoothPts[i];
    const b = smoothPts[i + 1];
    const len = Math.hypot(b.x - a.x, b.z - a.z);
    if (len < 0.5) continue;
    const mx = (a.x + b.x) / 2;
    const mz = (a.z + b.z) / 2;
    const seg = new THREE.Mesh(new THREE.BoxGeometry(width, height, len + 0.25), mat);
    seg.position.set(mx, groundHeightAt(mx, mz) + height / 2 + 0.2, mz);
    seg.rotation.y = Math.atan2(b.x - a.x, b.z - a.z);
    seg.castShadow = true;
    seg.receiveShadow = true;
    seg.userData.layer = 'roads';
    grp.add(seg);
  }
  return grp;
}

function buildDashedCenterline(
  points: LocalPoint[],
  dashLen: number,
  gapLen: number,
  width: number,
  yOffset: number,
  mat: THREE.Material,
  name: string,
): THREE.Group {
  const grp = new THREE.Group();
  grp.name = name;
  grp.userData.layer = 'roads';
  const step = dashLen + gapLen;
  for (let i = 0; i < points.length - 1; i++) {
    const a = points[i];
    const b = points[i + 1];
    const segLen = Math.hypot(b.x - a.x, b.z - a.z);
    if (segLen < dashLen) continue;
    const dx = (b.x - a.x) / segLen;
    const dz = (b.z - a.z) / segLen;
    const yaw = Math.atan2(dx, dz);
    for (let d = 0; d + dashLen <= segLen; d += step) {
      const mx = a.x + dx * (d + dashLen * 0.5);
      const mz = a.z + dz * (d + dashLen * 0.5);
      const dash = new THREE.Mesh(new THREE.BoxGeometry(width, 0.04, dashLen), mat);
      dash.position.set(mx, groundHeightAt(mx, mz) + yOffset, mz);
      dash.rotation.y = yaw;
      dash.userData.layer = 'roads';
      grp.add(dash);
    }
  }
  return grp;
}

function highwayWidth(type: string, name: string): number {
  const n = (name || '').toLowerCase();
  if (type === 'trunk' || type === 'primary') return 12.5;
  if (type === 'secondary') return 14;
  if (type === 'tertiary') return 11;
  if (n.includes('main road iith') || n.includes('main gate')) return 11.5;
  if (n.includes('tihan')) return 7.5;
  if (type === 'service' || type === 'unclassified') return 7.2;
  if (type === 'residential') return 6.2;
  if (type === 'pedestrian' || type === 'cycleway') return 4.2;
  return 2.6;
}

/**
 * Builds the NH-65 divided highway frontage across the missing 1,150 m gap between
 * western NH-65 (OSM way/1549539597 & 1549539599, ~x=-628) and eastern NH-65
 * (OSM way/1239017017 & 1239017018, ~x=+523), matching official IITH travel guidance:
 *   - India left-hand drive:
 *       North carriageway = Eastbound (Hyderabad-bound + LEFT turn INTO/OUT of Main Gate)
 *       South carriageway = Westbound (from Hyderabad past Main Gate to Kandi Junction U-turn)
 *   - Raised concrete median barrier separates carriageways with an explicit opening
 *     and paved U-turn apron at Kandi Junction (x ≈ -655 to -595).
 *   - Vehicle-only highway connector: NO pedestrian shortcut crosses NH-65 or its median.
 *   - Closed old gate is NOT connected as a vehicle entrance.
 */
function buildNH65AndMainGateNetwork(mats: CampusMaterialSet): THREE.Group {
  const grp = new THREE.Group();
  grp.name = 'NH65_MainGate_KandiJunction_VehicleNetwork';
  grp.userData.layer = 'roads';

  const laneMarkMat = new THREE.MeshStandardMaterial({
    name: 'NH65_Lane_Marking_White',
    color: 0xe8eaed,
    roughness: 0.7,
    metalness: 0.0,
  });
  const medianApronMat = new THREE.MeshStandardMaterial({
    name: 'NH65_UTurn_Apron_Asphalt',
    color: 0x35393f,
    roughness: 0.88,
    metalness: 0.02,
  });
  const arrowMat = new THREE.MeshBasicMaterial({
    name: 'NH65_Traffic_Direction_Arrow',
    color: 0xf4f6f8,
  });
  const medianCapMat = new THREE.MeshStandardMaterial({
    name: 'NH65_Median_Chevron_Amber',
    color: 0xd99b26,
    roughness: 0.6,
    metalness: 0.05,
  });

  // North carriageway (Eastbound: Kandi Junction → Main Gate → Hyderabad)
  const nh65Eastbound: LocalPoint[] = [
    { x: -627.28, z: 1309.34 },
    { x: -500.0, z: 1336.5 },
    { x: -330.7, z: 1373.0 }, // Main Road IITH Entry (OSM-WAY-305851979)
    { x: -221.1, z: 1396.5 }, // Main Road IITH Exit (OSM-WAY-742766566)
    { x: -60.4, z: 1428.0 },
    { x: 140.0, z: 1436.0 },
    { x: 340.0, z: 1428.0 },
    { x: 468.0, z: 1416.0 },
    { x: 517.6, z: 1405.25 }, // Joins OSM-WAY-1239017018 east NH-65
  ];

  // South carriageway (Westbound: Hyderabad → past Main Gate → Kandi Junction U-turn)
  const nh65Westbound: LocalPoint[] = [
    { x: -629.03, z: 1325.5 },
    { x: -500.0, z: 1352.5 },
    { x: -330.7, z: 1389.0 },
    { x: -221.1, z: 1412.5 },
    { x: -60.4, z: 1444.0 },
    { x: 140.0, z: 1452.0 },
    { x: 340.0, z: 1444.0 },
    { x: 478.0, z: 1431.0 },
    { x: 528.98, z: 1403.12 }, // Joins OSM-WAY-1239017017 east NH-65
  ];

  const ebMesh = buildPolylineRibbon(nh65Eastbound, 11.5, 0.23, mats.asphalt, 'NH65_Carriageway_Eastbound_Hyderabad');
  const wbMesh = buildPolylineRibbon(nh65Westbound, 11.5, 0.23, mats.asphalt, 'NH65_Carriageway_Westbound_Kandi');
  if (ebMesh) grp.add(ebMesh);
  if (wbMesh) grp.add(wbMesh);

  // Subtle paved highway shoulder strip beneath both carriageways
  const shoulderCenter: LocalPoint[] = nh65Eastbound.map((p, i) => ({
    x: (p.x + nh65Westbound[i].x) / 2,
    z: (p.z + nh65Westbound[i].z) / 2,
  }));
  const shoulder = buildPolylineRibbon(shoulderCenter, 32.0, 0.16, mats.concreteDark, 'NH65_Highway_Shoulder_Apron');
  if (shoulder) grp.add(shoulder);

  // Dashed lane markings on both carriageways
  grp.add(buildDashedCenterline(nh65Eastbound, 6.0, 8.0, 0.35, 0.26, laneMarkMat, 'NH65_EB_LaneDashes'));
  grp.add(buildDashedCenterline(nh65Westbound, 6.0, 8.0, 0.35, 0.26, laneMarkMat, 'NH65_WB_LaneDashes'));

  // Raised concrete median barrier — west of Kandi Junction opening
  const medianWest: LocalPoint[] = [
    { x: -1240.0, z: 1184.5 },
    { x: -980.0, z: 1237.0 },
    { x: -818.6, z: 1274.4 },
    { x: -662.0, z: 1309.5 },
  ];
  grp.add(buildMedianBarrier(medianWest, 1.8, 0.85, mats.concreteDark, 'NH65_Median_Barrier_West'));

  // Raised concrete median barrier — east of Kandi Junction opening across Main Gate frontage
  // Physically prevents illegal cross-median turns or pedestrian crossings in front of Main Gate!
  const medianEast: LocalPoint[] = [
    { x: -592.0, z: 1325.2 },
    { x: -500.0, z: 1344.5 },
    { x: -330.7, z: 1381.0 },
    { x: -221.1, z: 1404.5 },
    { x: -60.4, z: 1436.0 },
    { x: 140.0, z: 1444.0 },
    { x: 340.0, z: 1436.0 },
    { x: 473.0, z: 1423.5 },
    { x: 523.3, z: 1404.2 },
  ];
  grp.add(buildMedianBarrier(medianEast, 1.8, 0.85, mats.concreteDark, 'NH65_Median_Barrier_East_MainGate'));

  // High-visibility amber bullnose caps framing the legal Kandi Junction U-turn opening
  [
    { x: -662.0, z: 1309.5, name: 'Kandi_Median_Bullnose_West' },
    { x: -592.0, z: 1325.2, name: 'Kandi_Median_Bullnose_East' },
  ].forEach((cap) => {
    const bull = new THREE.Mesh(new THREE.CylinderGeometry(1.1, 1.25, 0.95, 14), medianCapMat);
    bull.name = cap.name;
    bull.position.set(cap.x, groundHeightAt(cap.x, cap.z) + 0.65, cap.z);
    bull.userData.layer = 'roads';
    grp.add(bull);
  });

  // Paved Kandi Junction U-Turn Apron connecting Westbound → Eastbound cleanly
  const kandiApron = buildPolygonPad(
    [
      { x: -660, z: 1300 },
      { x: -594, z: 1314 },
      { x: -594, z: 1338 },
      { x: -660, z: 1324 },
    ],
    groundHeightAt(-627, 1317) + 0.24,
    medianApronMat,
    'NH65_Kandi_Junction_UTurn_Apron',
  );
  if (kandiApron) {
    kandiApron.userData.layer = 'roads';
    grp.add(kandiApron);
  }

  // Painted curved U-turn guide arrow at Kandi Junction (Hyderabad WB → EB → Main Gate)
  const uTurnPts: LocalPoint[] = [
    { x: -606, z: 1331 },
    { x: -626, z: 1328 },
    { x: -640, z: 1320 },
    { x: -640, z: 1311 },
    { x: -624, z: 1307 },
    { x: -604, z: 1311 },
  ];
  const uTurnRibbon = buildPolylineRibbon(uTurnPts, 1.2, 0.28, arrowMat, 'NH65_Kandi_UTurn_Arrow_Stem');
  if (uTurnRibbon) grp.add(uTurnRibbon);

  // Main Gate Flared Entry & Exit Connections directly onto Eastbound NH-65
  const entryFlare = buildPolylineRibbon(
    [
      { x: -342.0, z: 1370.5 },
      { x: -330.69, z: 1375.29 },
      { x: -315.9, z: 1357.62 },
    ],
    13.5,
    0.25,
    mats.asphalt,
    'MainGate_Entry_Apron_From_NH65_EB',
  );
  const exitFlare = buildPolylineRibbon(
    [
      { x: -231.14, z: 1376.12 },
      { x: -221.12, z: 1400.98 },
      { x: -206.0, z: 1399.5 },
    ],
    13.5,
    0.25,
    mats.asphalt,
    'MainGate_Exit_Apron_To_NH65_EB',
  );
  if (entryFlare) grp.add(entryFlare);
  if (exitFlare) grp.add(exitFlare);

  // Painted directional arrows confirming real traffic direction on NH-65
  const addRoadArrow = (x: number, z: number, yawRad: number, name: string) => {
    const cone = new THREE.Mesh(new THREE.ConeGeometry(2.6, 5.8, 3), arrowMat);
    cone.name = name;
    cone.rotation.x = Math.PI / 2;
    cone.rotation.z = -yawRad;
    cone.scale.set(1, 1, 0.04);
    cone.position.set(x, groundHeightAt(x, z) + 0.3, z);
    cone.userData.layer = 'roads';
    grp.add(cone);
  };
  // Eastbound arrow (toward Hyderabad / Main Gate entry)
  addRoadArrow(-420, 1353.5, Math.atan2(169.3, 36.5), 'Arrow_NH65_EB_To_MainGate');
  addRoadArrow(40, 1432.0, Math.atan2(200.4, 8.0), 'Arrow_NH65_EB_To_Hyderabad');
  // Westbound arrow (from Hyderabad past Main Gate toward Kandi U-turn)
  addRoadArrow(-140, 1428.4, Math.atan2(-160.7, -31.5), 'Arrow_NH65_WB_From_Hyderabad');
  addRoadArrow(-450, 1363.0, Math.atan2(-129.0, -27.0), 'Arrow_NH65_WB_To_KandiUTurn');

  return grp;
}

export function buildCampusEnvironment(
  mats: CampusMaterialSet,
  buildings: CampusBuilding[],
  osmGis: OsmCampusGIS,
): THREE.Group {
  const env = new THREE.Group();
  env.name = 'IITH_OSM_Environment';

  // 1. Continuous Deccan Plateau Terrain extending smoothly outside real 565.7-acre OSM boundary
  const terrainSize = 5400;
  const terrainSegs = 112;
  const terrainGeo = new THREE.PlaneGeometry(terrainSize, terrainSize, terrainSegs, terrainSegs);
  terrainGeo.rotateX(-Math.PI / 2);
  const posAttr = terrainGeo.attributes.position;
  for (let i = 0; i < posAttr.count; i++) {
    const vx = posAttr.getX(i);
    const vz = posAttr.getZ(i);
    posAttr.setY(i, groundHeightAt(vx, vz));
  }
  terrainGeo.computeVertexNormals();
  const terrainMesh = new THREE.Mesh(terrainGeo, mats.terrain);
  terrainMesh.name = 'Deccan_Plateau_Terrain';
  terrainMesh.receiveShadow = true;
  env.add(terrainMesh);

  // Subtle green tint base strictly matching the real 71-vertex OSM campus boundary polygon
  const campusPad = buildPolygonPad(CAMPUS_BOUNDARY_LOCAL, 0.08, mats.grassLawn, 'OSM_Campus_Boundary_Pad');
  if (campusPad) env.add(campusPad);

  // 2. Real 71-vertex OSM Campus Boundary Wall & Perimeter Line (way/305851274)
  const boundaryPts = [...CAMPUS_BOUNDARY_LOCAL, CAMPUS_BOUNDARY_LOCAL[0]].map(
    (p) => new THREE.Vector3(p.x, groundHeightAt(p.x, p.z) + 2.6, p.z),
  );
  const boundaryLine = new THREE.Line(
    new THREE.BufferGeometry().setFromPoints(boundaryPts),
    new THREE.LineBasicMaterial({ color: 0xf59e0b, transparent: true, opacity: 0.82 }),
  );
  boundaryLine.name = 'OSM_Campus_Boundary_Line';
  env.add(boundaryLine);

  for (let i = 0; i < CAMPUS_BOUNDARY_LOCAL.length; i++) {
    const a = CAMPUS_BOUNDARY_LOCAL[i];
    const b = CAMPUS_BOUNDARY_LOCAL[(i + 1) % CAMPUS_BOUNDARY_LOCAL.length];
    const len = Math.hypot(b.x - a.x, b.z - a.z);
    if (len < 1) continue;
    const wall = new THREE.Mesh(new THREE.BoxGeometry(1.1, 2.4, len), mats.concreteDark);
    const mx = (a.x + b.x) / 2;
    const mz = (a.z + b.z) / 2;
    wall.position.set(mx, groundHeightAt(mx, mz) + 1.0, mz);
    wall.rotation.y = Math.atan2(b.x - a.x, b.z - a.z);
    wall.receiveShadow = true;
    env.add(wall);
  }

  // 3. ALL 195 REAL OpenStreetMap Roads, Clipped strictly inside grounded terrain ([-2480, 2480])
  //    so the western NH-65 trunk extension never floats outside the terrain plane!
  const tihanRoadMat = mats.steelDark;
  const clipBound = 2480;
  for (const r of osmGis.roads) {
    const isFoot = r.highway === 'footway' || r.highway === 'path' || r.highway === 'pedestrian' || r.highway === 'cycleway';
    const isTiHAN = r.name.toLowerCase().includes('tihan');
    const w = highwayWidth(r.highway, r.name);
    const y = isFoot ? 0.28 : r.highway === 'trunk' ? 0.22 : isTiHAN ? 0.27 : 0.24;
    const mat = isFoot ? mats.paverSpine : isTiHAN ? tihanRoadMat : mats.asphalt;
    const clippedRuns = clipPolylineToBounds(r.points, -clipBound, clipBound, -clipBound, clipBound);
    clippedRuns.forEach((run, runIdx) => {
      const mesh = buildPolylineRibbon(run, w, y, mat, `${r.id}${clippedRuns.length > 1 ? `_${runIdx}` : ''}`);
      if (mesh) env.add(mesh);
    });
  }

  // 3b. NH-65 Divided Highway Connector, Median Barrier, Kandi Junction U-Turn & Main Gate Aprons
  const nh65Group = buildNH65AndMainGateNetwork(mats);
  env.add(nh65Group);

  // 4. Real OpenStreetMap Sports Grounds & Athletic Track Polygons
  for (const sp of osmGis.sportsAreas) {
    if (sp.leisure === 'sports_centre') continue; // SNCC is rendered as a 3D building
    let mat: THREE.Material = mats.footballTurf;
    if (sp.sport === 'running') mat = mats.trackRed;
    else if (sp.sport === 'field_hockey') mat = mats.grassLawn;
    else if (sp.sport === 'basketball' || sp.sport === 'tennis') mat = mats.courtBlue;
    else if (sp.sport === 'volleyball' || sp.sport === 'badminton' || sp.sport === 'table_tennis') mat = mats.courtTerracotta;

    const polyMesh = buildPolygonPad(sp.points, 0.34, mat);
    if (polyMesh) env.add(polyMesh);

    // Inner turf field inside the real northern SNCC Athletic Track
    if (sp.sport === 'running') {
      const inner = new THREE.Mesh(
        new THREE.PlaneGeometry(sp.bounds.width * 0.56, sp.bounds.depth * 0.62),
        mats.footballTurf,
      );
      inner.rotation.x = -Math.PI / 2;
      inner.position.set(sp.center.x, 0.38, sp.center.z);
      env.add(inner);
    }
  }

  // 5. Realistic Instanced Vegetation strictly inside/around campus & cleared of ALL real OSM footprints/roads
  //    CRITICAL FIX: Bucket canopies into 5 dedicated natural-green MeshStandardMaterials (NO setColorAt
  //    with white base material!) so foliage renders naturally green in BOTH Three.js WebGL AND Blender glTF imports.
  //    Exact tree positions, scales, rotations, and seededRand(2027) sequence are 100% preserved.
  const rand = seededRand(2027);
  const treePositions: { x: number; z: number; scale: number }[] = [];
  const b = osmGis.metadata.bounds;

  const roadSamples: LocalPoint[] = [];
  for (const r of osmGis.roads) {
    for (let i = 0; i < r.points.length; i += 2) {
      roadSamples.push(r.points[i]);
    }
  }

  const isClear = (tx: number, tz: number): boolean => {
    for (const bld of buildings) {
      const dx = Math.abs(tx - bld.position.x);
      const dz = Math.abs(tz - bld.position.z);
      if (dx < bld.footprint.width / 2 + 12 && dz < bld.footprint.depth / 2 + 12) return false;
    }
    for (const sp of osmGis.sportsAreas) {
      if (pointInPolygon(tx, tz, sp.points)) return false;
    }
    for (let i = 0; i < roadSamples.length; i += 2) {
      if (Math.hypot(tx - roadSamples[i].x, tz - roadSamples[i].z) < 15) return false;
    }
    // Keep newly bridged NH-65 corridor & Main Gate apron clear of random trees
    if (tx >= -680 && tx <= 540 && tz >= 1290 && tz <= 1485) return false;
    return true;
  };

  let attempts = 0;
  while (treePositions.length < 620 && attempts < 6000) {
    attempts++;
    const tx = b.minX - 180 + rand() * (b.width + 360);
    const tz = b.minZ - 180 + rand() * (b.depth + 360);
    if (!pointInPolygon(tx, tz, CAMPUS_BOUNDARY_LOCAL) && rand() > 0.25) continue;
    if (!isClear(tx, tz)) continue;
    treePositions.push({ x: tx, z: tz, scale: 0.9 + rand() * 0.8 });
  }

  const dummy = new THREE.Object3D();
  const trunkGeo = new THREE.CylinderGeometry(0.35, 0.6, 5.2, 6);
  const crownGeoA = new THREE.IcosahedronGeometry(4.2, 1);
  const crownGeoB = new THREE.IcosahedronGeometry(2.9, 1);

  const trunks = new THREE.InstancedMesh(trunkGeo, mats.treeTrunk, treePositions.length);
  trunks.name = 'OSM_Tree_Trunks';
  trunks.userData.layer = 'trees';

  const palette = [
    new THREE.Color(0x456b3a),
    new THREE.Color(0x527a42),
    new THREE.Color(0x3b5c31),
    new THREE.Color(0x5d8247),
    new THREE.Color(0x6b7f3e),
  ];

  const foliageMatsA = palette.map((c, idx) =>
    new THREE.MeshStandardMaterial({
      name: `Tree_Foliage_Deccan_Shade_${idx + 1}`,
      color: c.clone(),
      roughness: 0.88,
      metalness: 0.0,
    }),
  );
  const foliageMatsB = palette.map((c, idx) =>
    new THREE.MeshStandardMaterial({
      name: `Tree_Foliage_Deccan_Sun_${idx + 1}`,
      color: c.clone().offsetHSL(0.01, 0.02, 0.05),
      roughness: 0.86,
      metalness: 0.0,
    }),
  );

  type CrownPlacement = { x: number; y: number; z: number; sx: number; sy: number; sz: number; rotY: number };
  const bucketsA: CrownPlacement[][] = palette.map(() => []);
  const bucketsB: CrownPlacement[][] = palette.map(() => []);

  treePositions.forEach((tp, i) => {
    const gy = groundHeightAt(tp.x, tp.z);
    const rotY = rand() * Math.PI * 2;
    dummy.position.set(tp.x, gy + 2.6 * tp.scale, tp.z);
    dummy.rotation.set(0, rotY, 0);
    dummy.scale.set(tp.scale, tp.scale, tp.scale);
    dummy.updateMatrix();
    trunks.setMatrixAt(i, dummy.matrix);

    const bx = tp.x + (rand() - 0.5) * 2.0 * tp.scale;
    const bz = tp.z + (rand() - 0.5) * 2.0 * tp.scale;
    const shadeIdx = Math.floor(rand() * palette.length);

    bucketsA[shadeIdx].push({
      x: tp.x,
      y: gy + 6.4 * tp.scale,
      z: tp.z,
      sx: tp.scale * 1.15,
      sy: tp.scale * 0.78,
      sz: tp.scale * 1.15,
      rotY,
    });
    bucketsB[shadeIdx].push({
      x: bx,
      y: gy + 8.4 * tp.scale,
      z: bz,
      sx: tp.scale * 0.9,
      sy: tp.scale * 0.7,
      sz: tp.scale * 0.9,
      rotY,
    });
  });

  trunks.instanceMatrix.needsUpdate = true;
  trunks.computeBoundingSphere();
  env.add(trunks);

  const addCanopyBuckets = (
    buckets: CrownPlacement[][],
    geo: THREE.BufferGeometry,
    bucketMats: THREE.MeshStandardMaterial[],
    prefix: string,
    receiveShadow: boolean,
  ) => {
    buckets.forEach((items, idx) => {
      if (items.length === 0) return;
      const inst = new THREE.InstancedMesh(geo, bucketMats[idx], items.length);
      inst.name = `${prefix}_Shade_${idx + 1}`;
      inst.castShadow = true;
      inst.receiveShadow = receiveShadow;
      inst.userData.layer = 'trees';
      items.forEach((it, j) => {
        dummy.position.set(it.x, it.y, it.z);
        dummy.rotation.set(0, it.rotY, 0);
        dummy.scale.set(it.sx, it.sy, it.sz);
        dummy.updateMatrix();
        inst.setMatrixAt(j, dummy.matrix);
      });
      inst.instanceMatrix.needsUpdate = true;
      inst.computeBoundingSphere();
      env.add(inst);
    });
  };

  addCanopyBuckets(bucketsA, crownGeoA, foliageMatsA, 'OSM_Tree_Foliage_A', true);
  addCanopyBuckets(bucketsB, crownGeoB, foliageMatsB, 'OSM_Tree_Foliage_B', false);

  // 6. Deccan Granite Boulder Outcrops strictly outside core developed footprints
  const rockGeo = new THREE.DodecahedronGeometry(1, 0);
  const rockInst = new THREE.InstancedMesh(rockGeo, mats.graniteRock, 36);
  rockInst.name = 'Deccan_Granite_Outcrops';
  const rColor = new THREE.Color();
  for (let i = 0; i < 36; i++) {
    const angle = (i / 36) * Math.PI * 2;
    const rad = 950 + rand() * 480;
    const rx = Math.cos(angle) * rad * 0.72;
    const rz = Math.sin(angle) * rad;
    const sx = 8 + rand() * 14;
    const sy = 4 + rand() * 8;
    const sz = 7 + rand() * 12;
    dummy.position.set(rx, groundHeightAt(rx, rz) + sy * 0.25, rz);
    dummy.rotation.set(rand() * 0.3, rand() * Math.PI, rand() * 0.3);
    dummy.scale.set(sx, sy, sz);
    dummy.updateMatrix();
    rockInst.setMatrixAt(i, dummy.matrix);
    const t = 0.86 + rand() * 0.26;
    rColor.setRGB(0.52 * t, 0.49 * t, 0.45 * t);
    rockInst.setColorAt(i, rColor);
  }
  rockInst.instanceMatrix.needsUpdate = true;
  if (rockInst.instanceColor) rockInst.instanceColor.needsUpdate = true;
  rockInst.computeBoundingSphere();
  env.add(rockInst);

  return env;
}
