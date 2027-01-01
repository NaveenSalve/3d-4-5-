import * as THREE from 'three';
import { attachBuildingHitProxy, type Sector04MaterialLibrary } from './materials';

/**
 * Convention Centre / CCE (IITH-SUP-CCE-001)
 * Design reference: University of Tokyo Campus Design Team + NIHON SEKKEI
 * Signature features:
 * - "Village" layout of 14 interconnected pavilion blocks separated by expansion joints
 * - Deep sweeping curved cantilevered roof eaves (inspired by traditional Indian eaves)
 * - Elevated 2nd-floor "sky alleys" bridging pavilions
 * - Auditorium 1 volume (430-seat capacity) and Block E Ground Floor CCE Office
 */
export function buildConventionCentre(
  mats: Sector04MaterialLibrary,
): THREE.Group {
  const group = new THREE.Group();
  group.name = 'IITH-SUP-CCE-001';
  group.userData = { buildingId: 'IITH-SUP-CCE-001' };

  // Stepped courtyard plinth
  const plinth = new THREE.Mesh(
    new THREE.BoxGeometry(110, 0.5, 80),
    mats.paverWarm,
  );
  plinth.position.set(0, 0.25, 0);
  plinth.receiveShadow = true;
  group.add(plinth);
  const baseY = 0.5;

  // Inner planted village courts
  [
    { x: -16, z: -2, w: 18, d: 18 },
    { x: 18, z: 6, w: 22, d: 16 },
  ].forEach((c) => {
    const lawn = new THREE.Mesh(
      new THREE.BoxGeometry(c.w, 0.14, c.d),
      mats.courtyardLawn,
    );
    lawn.position.set(c.x, baseY + 0.07, c.z);
    lawn.receiveShadow = true;
    group.add(lawn);
  });

  // Helper to construct a pavilion block with deep curved cantilevered eave roof
  const addPavilion = (
    x: number,
    z: number,
    w: number,
    d: number,
    h: number,
    isAuditorium = false,
    isBlockE = false,
  ) => {
    const pGroup = new THREE.Group();
    pGroup.position.set(x, baseY, z);

    // Ground colonnade columns
    const colsX = Math.max(2, Math.round(w / 7));
    const colsZ = Math.max(2, Math.round(d / 7));
    for (let ix = 0; ix <= colsX; ix++) {
      for (let iz = 0; iz <= colsZ; iz++) {
        if (ix > 0 && ix < colsX && iz > 0 && iz < colsZ) continue;
        const cx = -w / 2 + (ix / colsX) * w;
        const cz = -d / 2 + (iz / colsZ) * d;
        const col = new THREE.Mesh(
          new THREE.CylinderGeometry(0.28, 0.3, h, 8),
          mats.concreteExposed,
        );
        col.position.set(cx, h / 2, cz);
        col.castShadow = true;
        pGroup.add(col);
      }
    }

    // Recessed main enclosure (more glass on Block E CCE office, solid acoustic concrete on Auditorium 1)
    const wall = new THREE.Mesh(
      new THREE.BoxGeometry(w - 2.2, h - 0.5, d - 2.2),
      isAuditorium
        ? mats.concreteExposed
        : isBlockE
          ? mats.glassFacade
          : mats.plasterWarm,
    );
    wall.position.set(0, (h - 0.5) / 2, 0);
    wall.castShadow = true;
    wall.receiveShadow = true;
    pGroup.add(wall);

    // Glazed clerestory / ribbon windows for non-auditorium pavilions
    if (!isAuditorium) {
      const band1 = new THREE.Mesh(
        new THREE.BoxGeometry(w - 1.9, h * 0.32, d - 1.9),
        mats.glassDark,
      );
      band1.position.set(0, h * 0.28, 0);
      pGroup.add(band1);
      if (h > 8.5) {
        const band2 = new THREE.Mesh(
          new THREE.BoxGeometry(w - 1.9, h * 0.26, d - 1.9),
          mats.glassFacade,
        );
        band2.position.set(0, h * 0.72, 0);
        pGroup.add(band2);
      }
    } else {
      // Acoustic timber-tone vertical rib panels on Auditorium 1
      for (let rx = -w / 2 + 2; rx <= w / 2 - 2; rx += 3.2) {
        const rib = new THREE.Mesh(
          new THREE.BoxGeometry(0.45, h - 2.2, d - 1.5),
          mats.terracottaFin,
        );
        rib.position.set(rx, h / 2, 0);
        pGroup.add(rib);
      }
    }

    // Signature curved overhanging cantilever roof slab (rounded bevel extrusion)
    const overhang = isAuditorium ? 4.8 : 3.6;
    const rw = w + overhang * 2;
    const rd = d + overhang * 2;
    const roofShape = new THREE.Shape();
    const r = Math.min(4.2, Math.min(rw, rd) * 0.28);
    roofShape.moveTo(-rw / 2 + r, -rd / 2);
    roofShape.lineTo(rw / 2 - r, -rd / 2);
    roofShape.quadraticCurveTo(rw / 2, -rd / 2, rw / 2, -rd / 2 + r);
    roofShape.lineTo(rw / 2, rd / 2 - r);
    roofShape.quadraticCurveTo(rw / 2, rd / 2, rw / 2 - r, rd / 2);
    roofShape.lineTo(-rw / 2 + r, rd / 2);
    roofShape.quadraticCurveTo(-rw / 2, rd / 2, -rw / 2, rd / 2 - r);
    roofShape.lineTo(-rw / 2, -rd / 2 + r);
    roofShape.quadraticCurveTo(-rw / 2, -rd / 2, -rw / 2 + r, -rd / 2);

    const roofGeo = new THREE.ExtrudeGeometry(roofShape, {
      depth: 0.65,
      bevelEnabled: true,
      bevelThickness: 0.28,
      bevelSize: 0.42,
      bevelSegments: 2,
    });
    roofGeo.rotateX(Math.PI / 2);
    const roof = new THREE.Mesh(roofGeo, mats.concreteSlabLight);
    roof.position.set(0, h + 0.65, 0);
    roof.castShadow = true;
    roof.receiveShadow = true;
    pGroup.add(roof);

    // Subtle dark soffit fascia shadow ring
    const trim = new THREE.Mesh(
      new THREE.BoxGeometry(rw - 1.2, 0.22, rd - 1.2),
      isBlockE ? mats.bengaraRed : mats.mullionDark,
    );
    trim.position.set(0, h - 0.1, 0);
    pGroup.add(trim);

    group.add(pGroup);
  };

  // 14 pavilion blocks forming the Convention Centre "village"
  const pavilions = [
    { x: -36, z: -22, w: 22, d: 18, h: 10.5, aud: false, blockE: false },
    { x: -10, z: -24, w: 20, d: 16, h: 9.8, aud: false, blockE: false },
    { x: 16, z: -24, w: 20, d: 16, h: 11.0, aud: false, blockE: false },
    { x: 39, z: -18, w: 22, d: 24, h: 14.8, aud: true, blockE: false }, // Auditorium 1 (430 seats)
    { x: -38, z: -1, w: 18, d: 16, h: 8.6, aud: false, blockE: false },
    { x: -38, z: 20, w: 20, d: 18, h: 9.4, aud: false, blockE: true }, // Block E — CCE Office Ground Floor
    { x: -14, z: 22, w: 18, d: 16, h: 8.8, aud: false, blockE: false },
    { x: 9, z: 24, w: 19, d: 16, h: 10.0, aud: false, blockE: false },
    { x: 36, z: 20, w: 22, d: 18, h: 11.8, aud: false, blockE: false },
    { x: 1, z: -6, w: 14, d: 12, h: 8.2, aud: false, blockE: false },
    { x: 19, z: -6, w: 14, d: 10, h: 8.0, aud: false, blockE: false },
    { x: -24, z: -12, w: 10, d: 10, h: 7.4, aud: false, blockE: false },
    { x: -22, z: 12, w: 10, d: 10, h: 7.4, aud: false, blockE: false },
    { x: 26, z: 9, w: 12, d: 10, h: 7.8, aud: false, blockE: false },
  ];

  pavilions.forEach((p) => addPavilion(p.x, p.z, p.w, p.d, p.h, p.aud, p.blockE));

  // Elevated 2nd-floor "sky alleys" bridging village pavilions
  const skyAlleys = [
    { x: -24, z: -23, w: 14, d: 4.2, rot: 0 },
    { x: 3, z: -24, w: 14, d: 4.2, rot: 0 },
    { x: 28, z: -21, w: 12, d: 4.2, rot: 0 },
    { x: -26, z: 21, w: 12, d: 4.2, rot: 0 },
    { x: -2, z: 23, w: 12, d: 4.2, rot: 0 },
    { x: 23, z: 22, w: 12, d: 4.2, rot: 0 },
    { x: -38, z: 9, w: 4.2, d: 12, rot: 0 },
    { x: 37, z: 2, w: 4.2, d: 22, rot: 0 },
  ];
  skyAlleys.forEach((a) => {
    const bridge = new THREE.Mesh(
      new THREE.BoxGeometry(a.w, 2.8, a.d),
      mats.glassFacade,
    );
    bridge.position.set(a.x, baseY + 5.6, a.z);
    bridge.castShadow = true;
    group.add(bridge);

    const floorSlab = new THREE.Mesh(
      new THREE.BoxGeometry(a.w + 0.5, 0.35, a.d + 0.8),
      mats.concreteSlabLight,
    );
    floorSlab.position.set(a.x, baseY + 4.1, a.z);
    group.add(floorSlab);

    const roofSlab = new THREE.Mesh(
      new THREE.BoxGeometry(a.w + 0.8, 0.35, a.d + 1.2),
      mats.concreteSlabLight,
    );
    roofSlab.position.set(a.x, baseY + 7.1, a.z);
    group.add(roofSlab);
  });

  // Main west ceremonial welcome canopy facing Faculty Towers
  const westCanopy = new THREE.Mesh(
    new THREE.BoxGeometry(8, 0.5, 22),
    mats.concreteSlabLight,
  );
  westCanopy.position.set(-51, baseY + 4.8, 10);
  westCanopy.castShadow = true;
  group.add(westCanopy);

  attachBuildingHitProxy(group, 'IITH-SUP-CCE-001', 112, 16.5, 82);
  return group;
}
