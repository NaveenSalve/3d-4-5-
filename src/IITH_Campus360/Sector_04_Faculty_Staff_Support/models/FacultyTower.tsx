import * as THREE from 'three';
import { attachBuildingHitProxy, type Sector04MaterialLibrary } from './materials';

export type FacultyTowerVariant = 'FT-1' | 'FT-2' | 'FT-3';

/**
 * Faculty Towers (FT-1, FT-2, FT-3)
 * Distinct 19-storey (G+18) floor-plate geometries matching IITH housing typology:
 * - FT-1 (Type-C 2BHK): Compact cruciform double-bar footprint (~32 × 24 m, 58.5 m)
 * - FT-2 (Type-B 3BHK): Broader H-plan footprint (~36 × 26 m, 59.5 m)
 * - FT-3 (Type-A 4BHK): Largest stepped-wing footprint with sky-terrace recesses (~40 × 28 m, 61.0 m)
 */
export function buildFacultyTower(
  variant: FacultyTowerVariant,
  buildingId: string,
  mats: Sector04MaterialLibrary,
): THREE.Group {
  const group = new THREE.Group();
  group.name = buildingId;
  group.userData = { buildingId };

  const spec = {
    'FT-1': { w: 32, d: 24, floors: 19, fh: 3.0, wingW: 11.5, accent: mats.concreteDark },
    'FT-2': { w: 36, d: 26, floors: 19, fh: 3.05, wingW: 13.0, accent: mats.terracottaFin },
    'FT-3': { w: 40, d: 28, floors: 19, fh: 3.12, wingW: 14.5, accent: mats.bengaraRed },
  }[variant];

  const totalH = spec.floors * spec.fh;

  // Ground drop-off podium apron
  const podium = new THREE.Mesh(
    new THREE.BoxGeometry(spec.w + 6, 0.45, spec.d + 6),
    mats.paverStone,
  );
  podium.position.set(0, 0.225, 0);
  podium.receiveShadow = true;
  group.add(podium);

  // Stilt / double-height lobby core
  const lobby = new THREE.Mesh(
    new THREE.BoxGeometry(spec.w * 0.65, spec.fh * 1.15, spec.d * 0.62),
    mats.glassFacade,
  );
  lobby.position.set(0, 0.45 + (spec.fh * 1.15) / 2, 0);
  group.add(lobby);

  // Ground columns around stilt perimeter
  for (let gx = -spec.w / 2 + 2; gx <= spec.w / 2 - 2; gx += 6) {
    [-spec.d / 2 + 2, spec.d / 2 - 2].forEach((gz) => {
      const col = new THREE.Mesh(
        new THREE.BoxGeometry(0.75, spec.fh * 1.15, 0.75),
        mats.concreteExposed,
      );
      col.position.set(gx, 0.45 + (spec.fh * 1.15) / 2, gz);
      col.castShadow = true;
      group.add(col);
    });
  }

  const towerBaseY = 0.45 + spec.fh * 1.15;
  const shaftH = (spec.floors - 1) * spec.fh;

  // Distinct structural massing per tower
  if (variant === 'FT-1') {
    // Cruciform compact 2BHK
    const barEW = new THREE.Mesh(
      new THREE.BoxGeometry(spec.w - 3, shaftH, spec.d * 0.56),
      mats.plasterCream,
    );
    barEW.position.set(0, towerBaseY + shaftH / 2, 0);
    barEW.castShadow = true;
    barEW.receiveShadow = true;
    group.add(barEW);

    const barNS = new THREE.Mesh(
      new THREE.BoxGeometry(spec.w * 0.52, shaftH, spec.d - 2),
      mats.plasterWarm,
    );
    barNS.position.set(0, towerBaseY + shaftH / 2, 0);
    barNS.castShadow = true;
    barNS.receiveShadow = true;
    group.add(barNS);
  } else if (variant === 'FT-2') {
    // Broader H-plan 3BHK
    [-spec.w * 0.3, spec.w * 0.3].forEach((wx) => {
      const wing = new THREE.Mesh(
        new THREE.BoxGeometry(spec.wingW, shaftH, spec.d - 1.5),
        mats.plasterCream,
      );
      wing.position.set(wx, towerBaseY + shaftH / 2, 0);
      wing.castShadow = true;
      wing.receiveShadow = true;
      group.add(wing);
    });
    const link = new THREE.Mesh(
      new THREE.BoxGeometry(spec.w * 0.45, shaftH - spec.fh * 0.5, spec.d * 0.44),
      mats.concreteExposed,
    );
    link.position.set(0, towerBaseY + (shaftH - spec.fh * 0.5) / 2, 0);
    link.castShadow = true;
    group.add(link);
  } else {
    // FT-3 largest stepped-wing 4BHK
    [-spec.w * 0.31, spec.w * 0.31].forEach((wx, idx) => {
      const wingH = idx === 1 ? shaftH : shaftH - spec.fh * 1.2;
      const wing = new THREE.Mesh(
        new THREE.BoxGeometry(spec.wingW, wingH, spec.d),
        mats.plasterCream,
      );
      wing.position.set(wx, towerBaseY + wingH / 2, 0);
      wing.castShadow = true;
      wing.receiveShadow = true;
      group.add(wing);
    });
    const center = new THREE.Mesh(
      new THREE.BoxGeometry(spec.w * 0.44, shaftH, spec.d * 0.72),
      mats.plasterWarm,
    );
    center.position.set(0, towerBaseY + shaftH / 2, 0);
    center.castShadow = true;
    group.add(center);
  }

  // Repeated horizontal floor slabs & balcony bands (instanced for crisp performance)
  const slabGeo = new THREE.BoxGeometry(spec.w + 0.8, 0.28, spec.d * 0.62);
  const slabInst = new THREE.InstancedMesh(slabGeo, mats.concreteSlabLight, spec.floors - 1);
  const winGeo = new THREE.BoxGeometry(spec.w - 0.6, spec.fh * 0.44, spec.d * 0.58);
  const winInst = new THREE.InstancedMesh(winGeo, mats.glassDark, spec.floors - 1);

  const dummy = new THREE.Object3D();
  for (let f = 0; f < spec.floors - 1; f++) {
    const fy = towerBaseY + f * spec.fh;
    dummy.position.set(0, fy + spec.fh - 0.14, 0);
    dummy.scale.set(1, 1, 1);
    dummy.updateMatrix();
    slabInst.setMatrixAt(f, dummy.matrix);

    dummy.position.set(0, fy + spec.fh * 0.52, 0);
    dummy.updateMatrix();
    winInst.setMatrixAt(f, dummy.matrix);
  }
  slabInst.instanceMatrix.needsUpdate = true;
  slabInst.computeBoundingSphere();
  winInst.instanceMatrix.needsUpdate = true;
  winInst.computeBoundingSphere();
  group.add(slabInst, winInst);

  // Vertical architectural accent fins / stair cores distinguishing each tower
  [-spec.w * 0.42, 0, spec.w * 0.42].forEach((fx, i) => {
    const fin = new THREE.Mesh(
      new THREE.BoxGeometry(i === 1 ? 3.2 : 1.4, shaftH + 1.8, spec.d + 0.6),
      i === 1 ? mats.concreteExposed : spec.accent,
    );
    fin.position.set(fx, towerBaseY + shaftH / 2 + 0.6, 0);
    fin.scale.set(1, 1, i === 1 ? 0.94 : 0.22);
    fin.castShadow = true;
    group.add(fin);
  });

  // Rooftop lift machine room, overhead tank & solar pergola
  const roofY = towerBaseY + shaftH;
  const crown = new THREE.Mesh(
    new THREE.BoxGeometry(spec.w * 0.42, 4.2, spec.d * 0.42),
    mats.concreteDark,
  );
  crown.position.set(0, roofY + 2.1, 0);
  crown.castShadow = true;
  group.add(crown);

  const parapet = new THREE.Mesh(
    new THREE.BoxGeometry(spec.w + 0.4, 1.3, spec.d * 0.62),
    mats.concreteSlabLight,
  );
  parapet.position.set(0, roofY + 0.65, 0);
  group.add(parapet);

  const solar = new THREE.Mesh(
    new THREE.BoxGeometry(spec.w * 0.66, 0.16, 6.2),
    mats.solarPanel,
  );
  solar.position.set(0, roofY + 2.4, spec.d * 0.26);
  solar.rotation.x = 0.2;
  group.add(solar);

  // Ground entry drop-off canopy
  const entryCanopy = new THREE.Mesh(
    new THREE.BoxGeometry(10.5, 0.42, 5.2),
    spec.accent,
  );
  entryCanopy.position.set(0, 4.1, spec.d / 2 + 2.2);
  entryCanopy.castShadow = true;
  group.add(entryCanopy);

  attachBuildingHitProxy(group, buildingId, spec.w + 2, totalH + 4, spec.d + 2);
  return group;
}
