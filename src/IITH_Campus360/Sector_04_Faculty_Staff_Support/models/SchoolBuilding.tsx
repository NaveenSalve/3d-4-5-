import * as THREE from 'three';
import { attachBuildingHitProxy, type Sector04MaterialLibrary } from './materials';

/**
 * IITH School Building (IITH-SUP-SCH-001) — DAV Public School on Kandi Campus
 * Low-rise U-shaped 3-storey courtyard academic building with shaded verandah
 * corridors, assembly courtyard, and adjacent fenced playfield.
 */
export function buildSchoolBuilding(
  mats: Sector04MaterialLibrary,
): THREE.Group {
  const group = new THREE.Group();
  group.name = 'IITH-SUP-SCH-001';
  group.userData = { buildingId: 'IITH-SUP-SCH-001' };

  const plinth = new THREE.Mesh(
    new THREE.BoxGeometry(66, 0.35, 54),
    mats.paverStone,
  );
  plinth.position.set(0, 0.175, 0);
  plinth.receiveShadow = true;
  group.add(plinth);
  const baseY = 0.35;

  const h = 11.2; // 3 storeys (G+2)

  // U-shaped classroom wings (North main wing + West & East side wings)
  const wings = [
    { x: 0, z: -17, w: 58, d: 13 },
    { x: -22.5, z: 4, w: 13, d: 34 },
    { x: 22.5, z: 4, w: 13, d: 34 },
  ];

  wings.forEach((wg) => {
    const body = new THREE.Mesh(
      new THREE.BoxGeometry(wg.w, h, wg.d),
      mats.plasterCream,
    );
    body.position.set(wg.x, baseY + h / 2, wg.z);
    body.castShadow = true;
    body.receiveShadow = true;
    group.add(body);

    // 3-storey recessed classroom window/verandah bands
    for (let f = 0; f < 3; f++) {
      const fy = baseY + f * 3.6 + 1.9;
      const band = new THREE.Mesh(
        new THREE.BoxGeometry(wg.w + 0.2, 1.45, wg.d + 0.2),
        mats.glassDark,
      );
      band.position.set(wg.x, fy, wg.z);
      group.add(band);

      const ledge = new THREE.Mesh(
        new THREE.BoxGeometry(wg.w + 1.1, 0.25, wg.d + 1.1),
        mats.concreteSlabLight,
      );
      ledge.position.set(wg.x, baseY + (f + 1) * 3.6, wg.z);
      group.add(ledge);
    }

    // Terracotta parapet trim
    const parapet = new THREE.Mesh(
      new THREE.BoxGeometry(wg.w + 0.8, 0.9, wg.d + 0.8),
      mats.terracottaFin,
    );
    parapet.position.set(wg.x, baseY + h + 0.45, wg.z);
    group.add(parapet);
  });

  // Assembly courtyard court surface
  const court = new THREE.Mesh(
    new THREE.BoxGeometry(30, 0.12, 26),
    mats.paverWarm,
  );
  court.position.set(0, baseY + 0.06, 5);
  court.receiveShadow = true;
  group.add(court);

  // Small stepped entrance porch on south edge of north wing
  const porch = new THREE.Mesh(
    new THREE.BoxGeometry(12, 4.2, 5),
    mats.terracottaFin,
  );
  porch.position.set(0, baseY + 2.1, -9);
  porch.castShadow = true;
  group.add(porch);

  // Adjacent lawn playfield on east side
  const playfield = new THREE.Mesh(
    new THREE.BoxGeometry(28, 0.12, 44),
    mats.courtyardLawn,
  );
  playfield.position.set(0, baseY + 0.05, 50);
  playfield.receiveShadow = true;
  group.add(playfield);

  attachBuildingHitProxy(group, 'IITH-SUP-SCH-001', 66, 13, 56);
  return group;
}
