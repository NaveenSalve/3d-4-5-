import * as THREE from 'three';
import { attachBuildingHitProxy, type Sector04MaterialLibrary } from './materials';

/**
 * International Guest House (IITH-SUP-IGH-001)
 * Design reference: University of Tokyo IITH Campus Design Team + NIHON SEKKEI + APL design workshop (2022).
 * Signature features:
 * - Crisscross "igeta" bar layout of 11 m wide wings enclosing 3 distinct courtyards
 * - Exposed reinforced concrete frame with projecting horizontal slabs (2.85 m floor-to-floor)
 * - Distinctive Bengara (iron-oxide red) structural columns and external gallery screens
 * - Strategic void openings for passive cross-ventilation
 */
export function buildInternationalGuestHouse(
  mats: Sector04MaterialLibrary,
): THREE.Group {
  const group = new THREE.Group();
  group.name = 'IITH-SUP-IGH-001';
  group.userData = { buildingId: 'IITH-SUP-IGH-001' };

  const floors = 5;
  const fh = 2.85;
  const totalH = floors * fh; // 14.25 m main slab stack (+ parapet/louvers to ~16.2 m)

  // Raised concrete podium base (flush y = 0)
  const plinth = new THREE.Mesh(
    new THREE.BoxGeometry(114, 0.45, 66),
    mats.paverStone,
  );
  plinth.position.set(0, 0.225, 0);
  plinth.receiveShadow = true;
  group.add(plinth);

  const baseY = 0.45;

  // 3 internal courtyard lawn pads within the crisscross bar grid
  const courtXs = [-27, 0, 27];
  courtXs.forEach((cx, i) => {
    const lawn = new THREE.Mesh(
      new THREE.BoxGeometry(15.5, 0.14, 29),
      i === 1 ? mats.paverWarm : mats.courtyardLawn,
    );
    lawn.position.set(cx, baseY + 0.07, 0);
    lawn.receiveShadow = true;
    group.add(lawn);

    if (i === 1) {
      // Central courtyard shallow reflecting pool
      const poolBorder = new THREE.Mesh(
        new THREE.BoxGeometry(10.6, 0.25, 16),
        mats.concreteSlabLight,
      );
      poolBorder.position.set(cx, baseY + 0.2, 0);
      group.add(poolBorder);
      const water = new THREE.Mesh(
        new THREE.BoxGeometry(9.6, 0.22, 15),
        mats.poolWater,
      );
      water.position.set(cx, baseY + 0.24, 0);
      group.add(water);
    } else {
      // Minimalist courtyard garden trees
      const treeOffsets = [-8, 8];
      treeOffsets.forEach((tz) => {
        const trunk = new THREE.Mesh(
          new THREE.CylinderGeometry(0.22, 0.3, 3.2, 7),
          mats.trunkBark,
        );
        trunk.position.set(cx + (tz > 0 ? 1.8 : -1.8), baseY + 1.6, tz);
        trunk.castShadow = true;
        group.add(trunk);
        const canopy = new THREE.Mesh(
          new THREE.DodecahedronGeometry(2.6, 1),
          mats.foliageCanopy,
        );
        canopy.position.set(cx + (tz > 0 ? 1.8 : -1.8), baseY + 3.8, tz);
        canopy.scale.set(1.15, 0.72, 1.15);
        canopy.castShadow = true;
        group.add(canopy);
      });
    }
  });

  // Helper to build a single multi-storey 11 m wide concrete "igeta" bar wing
  const addBarWing = (
    cx: number,
    cz: number,
    w: number,
    d: number,
    skipFloorRange?: { f: number; xOff?: number; zOff?: number; len?: number },
    isNorthSouth = false,
  ) => {
    for (let f = 0; f < floors; f++) {
      const y = baseY + f * fh;

      // Projecting horizontal concrete floor slab (overhangs 0.9 m for shading)
      const slab = new THREE.Mesh(
        new THREE.BoxGeometry(w + 1.4, 0.32, d + 1.4),
        mats.concreteSlabLight,
      );
      slab.position.set(cx, y + fh - 0.16, cz);
      slab.castShadow = true;
      slab.receiveShadow = true;
      group.add(slab);

      // Intentional wind-venting void opening (missing room bay on upper floor)
      if (skipFloorRange && skipFloorRange.f === f) {
        continue;
      }

      // Inner structural core (recessed glazed room envelope)
      const coreW = isNorthSouth ? w - 2.4 : w - 1.2;
      const coreD = isNorthSouth ? d - 1.2 : d - 2.4;
      const core = new THREE.Mesh(
        new THREE.BoxGeometry(coreW, fh - 0.34, coreD),
        mats.glassDark,
      );
      core.position.set(cx, y + (fh - 0.34) / 2, cz);
      core.castShadow = true;
      core.receiveShadow = true;
      group.add(core);

      // Solid concrete end shear walls & room divider fins
      const span = isNorthSouth ? d : w;
      const finCount = Math.max(3, Math.floor(span / 8));
      for (let k = 0; k <= finCount; k++) {
        const t = -span / 2 + (k / finCount) * span;
        const fin = new THREE.Mesh(
          isNorthSouth
            ? new THREE.BoxGeometry(w - 0.4, fh - 0.32, 0.45)
            : new THREE.BoxGeometry(0.45, fh - 0.32, d - 0.4),
          k === 0 || k === finCount ? mats.concreteExposed : mats.plasterWarm,
        );
        fin.position.set(
          isNorthSouth ? cx : cx + t,
          y + (fh - 0.32) / 2,
          isNorthSouth ? cz + t : cz,
        );
        fin.castShadow = true;
        fin.receiveShadow = true;
        group.add(fin);
      }

      // Bengara iron-oxide red gallery edge balustrade (signature visual read)
      const railOffset = isNorthSouth ? w / 2 + 0.15 : d / 2 + 0.15;
      [-railOffset, railOffset].forEach((off) => {
        const rail = new THREE.Mesh(
          isNorthSouth
            ? new THREE.BoxGeometry(0.28, 0.92, d + 0.6)
            : new THREE.BoxGeometry(w + 0.6, 0.92, 0.28),
          f % 2 === 0 ? mats.bengaraRed : mats.bengaraDark,
        );
        rail.position.set(
          isNorthSouth ? cx + off : cx,
          y + 0.46,
          isNorthSouth ? cz : cz + off,
        );
        group.add(rail);
      });
    }

    // Distinct Bengara red vertical structural support columns along long edges
    const span = isNorthSouth ? d : w;
    const colCount = Math.max(4, Math.floor(span / 10));
    const colOffset = isNorthSouth ? w / 2 + 0.35 : d / 2 + 0.35;
    for (let k = 0; k <= colCount; k++) {
      const t = -span / 2 + (k / colCount) * span;
      [-colOffset, colOffset].forEach((off) => {
        const col = new THREE.Mesh(
          new THREE.BoxGeometry(0.55, totalH + 0.4, 0.55),
          mats.bengaraRed,
        );
        col.position.set(
          isNorthSouth ? cx + off : cx + t,
          baseY + totalH / 2,
          isNorthSouth ? cz + t : cz + off,
        );
        col.castShadow = true;
        col.receiveShadow = true;
        group.add(col);
      });
    }
  };

  // Two primary East–West 11 m bars (North bar & South bar)
  addBarWing(0, -23, 108, 11, { f: 3 }, false);
  addBarWing(0, 23, 108, 11, undefined, false);

  // Four crisscrossing North–South 11 m bars creating 3 enclosed courtyards
  const crossXs = [-40.5, -13.5, 13.5, 40.5];
  crossXs.forEach((cx, idx) => {
    addBarWing(
      cx,
      0,
      11,
      62,
      idx === 1 || idx === 2 ? { f: 2 } : undefined,
      true,
    );
  });

  // Rooftop mechanical louver screens & solar canopy strips
  [-40.5, 0, 40.5].forEach((rx) => {
    const mech = new THREE.Mesh(
      new THREE.BoxGeometry(10, 1.8, 16),
      mats.concreteDark,
    );
    mech.position.set(rx, baseY + totalH + 0.9, rx === 0 ? -23 : 0);
    mech.castShadow = true;
    group.add(mech);

    const solar = new THREE.Mesh(
      new THREE.BoxGeometry(14, 0.14, 7),
      mats.solarPanel,
    );
    solar.position.set(rx, baseY + totalH + 0.8, 23);
    solar.rotation.x = 0.18;
    group.add(solar);
  });

  // South ceremonial guest arrival canopy & bengara portal columns
  const canopy = new THREE.Mesh(
    new THREE.BoxGeometry(24, 0.55, 8.5),
    mats.concreteSlabLight,
  );
  canopy.position.set(0, baseY + 4.4, 33.2);
  canopy.castShadow = true;
  group.add(canopy);

  const canopyFascia = new THREE.Mesh(
    new THREE.BoxGeometry(24.3, 0.35, 0.35),
    mats.bengaraRed,
  );
  canopyFascia.position.set(0, baseY + 4.52, 37.4);
  group.add(canopyFascia);

  [-10, -3.5, 3.5, 10].forEach((px) => {
    const pCol = new THREE.Mesh(
      new THREE.CylinderGeometry(0.32, 0.36, 4.4, 10),
      mats.bengaraRed,
    );
    pCol.position.set(px, baseY + 2.2, 36.2);
    pCol.castShadow = true;
    group.add(pCol);
  });

  // Verified IGH Stormwater Storage & Groundwater Recharge Lake
  // Official evidence: Part of IITH's 4.79-crore-litre stormwater storage & recharge network
  // designed alongside the International Guest House (U-Tokyo / Nihon Sekkei / APLdw).
  // Placed strictly inside verified open ground north of IGH (local center (-5, -69) -> world (-532.8, 526.0)),
  // clearing IGH north wall by ~13 m, west road OSM-WAY-898470530 by ~40 m, and CCE by ~87 m.
  const lakeGroup = new THREE.Group();
  lakeGroup.name = 'IITH_IGH_Stormwater_Recharge_Lake';
  lakeGroup.position.set(-5, 0, -69);
  lakeGroup.userData = {
    isLandscapeFeature: true,
    evidenceStatus: 'OFFICIAL_SITE_VERIFIED',
    phaseAdded: 'Phase3',
    note: 'Stormwater storage & groundwater recharge lake adjacent to IGH (4.79 crore L network).',
  };

  // Organic curved retention basin shape (~88 m x 44 m)
  const basinPts: Array<[number, number]> = [
    [-42, -6], [-34, -18], [-16, -21], [4, -19], [24, -16],
    [38, -8], [41, 4], [32, 16], [14, 20], [-8, 19],
    [-28, 17], [-40, 9],
  ];

  // Outer stone rip-rap embankment berm
  const bermShape = new THREE.Shape();
  basinPts.forEach(([px, pz], idx) => {
    const sx = px * 1.1;
    const sy = -pz * 1.12;
    if (idx === 0) bermShape.moveTo(sx, sy);
    else bermShape.lineTo(sx, sy);
  });
  bermShape.closePath();

  const innerHole = new THREE.Path();
  basinPts.forEach(([px, pz], idx) => {
    const sx = px * 0.96;
    const sy = -pz * 0.96;
    if (idx === 0) innerHole.moveTo(sx, sy);
    else innerHole.lineTo(sx, sy);
  });
  innerHole.closePath();
  bermShape.holes.push(innerHole);

  const bermGeo = new THREE.ExtrudeGeometry(bermShape, {
    depth: 0.42,
    bevelEnabled: true,
    bevelThickness: 0.08,
    bevelSize: 0.25,
    bevelSegments: 1,
  });
  bermGeo.rotateX(-Math.PI / 2);
  const berm = new THREE.Mesh(bermGeo, mats.curbConcrete);
  berm.name = 'IGH_Lake_RipRapBerm';
  berm.position.y = 0.02;
  berm.receiveShadow = true;
  berm.castShadow = true;
  lakeGroup.add(berm);

  // Dark lakebed membrane under water
  const waterShape = new THREE.Shape();
  basinPts.forEach(([px, pz], idx) => {
    const sx = px * 0.98;
    const sy = -pz * 0.98;
    if (idx === 0) waterShape.moveTo(sx, sy);
    else waterShape.lineTo(sx, sy);
  });
  waterShape.closePath();

  const waterGeo = new THREE.ShapeGeometry(waterShape);
  waterGeo.rotateX(-Math.PI / 2);

  const bedMesh = new THREE.Mesh(waterGeo.clone(), mats.concreteDark);
  bedMesh.name = 'IGH_Lake_Bed';
  bedMesh.position.y = 0.08;
  lakeGroup.add(bedMesh);

  // Reflective water plane
  const lakeWater = new THREE.Mesh(waterGeo, mats.poolWater);
  lakeWater.name = 'IGH_Lake_WaterSurface';
  lakeWater.position.y = 0.28;
  lakeWater.receiveShadow = true;
  lakeGroup.add(lakeWater);

  // Concrete stormwater overflow weir on the east edge
  const weir = new THREE.Mesh(
    new THREE.BoxGeometry(2.8, 0.72, 11.5),
    mats.concreteExposed,
  );
  weir.name = 'IGH_Lake_OverflowWeir';
  weir.position.set(41.5, 0.36, 1.5);
  weir.castShadow = true;
  weir.receiveShadow = true;
  lakeGroup.add(weir);

  // Small Deccan shoreline trees & native boulders framing the embankment
  const shoreTrees: Array<[number, number, number]> = [
    [-44, -14, 1.05], [-26, -24, 0.9], [16, -24, 1.1],
    [43, -15, 0.95], [38, 19, 1.0], [-14, 24, 0.92],
  ];
  shoreTrees.forEach(([tx, tz, sc]) => {
    const tTrunk = new THREE.Mesh(
      new THREE.CylinderGeometry(0.22 * sc, 0.32 * sc, 3.0 * sc, 7),
      mats.trunkBark,
    );
    tTrunk.position.set(tx, 1.5 * sc, tz);
    tTrunk.castShadow = true;
    lakeGroup.add(tTrunk);

    const tCrown = new THREE.Mesh(
      new THREE.DodecahedronGeometry(2.7 * sc, 1),
      mats.foliageCanopy,
    );
    tCrown.position.set(tx, 3.6 * sc, tz);
    tCrown.scale.set(1.2, 0.75, 1.2);
    tCrown.castShadow = true;
    lakeGroup.add(tCrown);
  });

  const boulderSpots: Array<[number, number, number]> = [
    [-38, 15, 1.1], [-22, -21, 0.8], [28, -18, 0.95], [32, 18, 1.2], [4, 21, 0.75],
  ];
  boulderSpots.forEach(([bx, bz, bs]) => {
    const rock = new THREE.Mesh(
      new THREE.DodecahedronGeometry(1.1 * bs, 0),
      mats.concreteDark,
    );
    rock.position.set(bx, 0.42 * bs, bz);
    rock.scale.set(1.4, 0.65, 1.0);
    rock.rotation.y = bx * 0.4;
    rock.castShadow = true;
    lakeGroup.add(rock);
  });

  group.add(lakeGroup);

  attachBuildingHitProxy(group, 'IITH-SUP-IGH-001', 114, 16.5, 68);
  return group;
}
