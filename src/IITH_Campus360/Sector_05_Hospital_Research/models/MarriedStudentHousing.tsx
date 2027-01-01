import * as THREE from 'three';
import {
  attachBuildingHitProxy,
  type Sector04MaterialLibrary,
} from '../../Sector_04_Faculty_Staff_Support/models/materials';

/**
 * Married Student Housing (MSH-A: IITH-HR-MSH-001, MSH-B: IITH-HR-MSH-002)
 * Inaugurated 6 April 2022 (39th BoG Minutes).
 * Deliberately distinct apartment-style residential blocks for married research scholars
 * — NOT reusing Sector 02 ordinary student hostel architecture!
 */
export function buildMarriedStudentHousing(
  variant: 'MSH-A' | 'MSH-B',
  buildingId: string,
  mats: Sector04MaterialLibrary,
): THREE.Group {
  const group = new THREE.Group();
  group.name = buildingId;
  group.userData = { buildingId };

  const spec =
    variant === 'MSH-A'
      ? { w: 42, d: 20, floors: 6, fh: 3.1, accent: mats.terracottaFin }
      : { w: 38, d: 20, floors: 5, fh: 3.1, accent: mats.bengaraDark };

  const baseY = 0.4;
  const plinth = new THREE.Mesh(
    new THREE.BoxGeometry(spec.w + 5, baseY, spec.d + 5),
    mats.paverWarm,
  );
  plinth.position.set(0, baseY / 2, 0);
  plinth.receiveShadow = true;
  group.add(plinth);

  const totalH = spec.floors * spec.fh;

  // Family apartment body (soft warm plaster)
  const core = new THREE.Mesh(
    new THREE.BoxGeometry(spec.w, totalH, spec.d - 1.6),
    mats.plasterCream,
  );
  core.position.set(0, baseY + totalH / 2, 0);
  core.castShadow = true;
  core.receiveShadow = true;
  group.add(core);

  // Recessed floor balconies + horizontal family utility ledges
  for (let f = 1; f <= spec.floors; f++) {
    const fy = baseY + f * spec.fh;
    const ledge = new THREE.Mesh(
      new THREE.BoxGeometry(spec.w + 1.4, 0.28, spec.d + 0.8),
      mats.concreteSlabLight,
    );
    ledge.position.set(0, fy, 0);
    ledge.castShadow = true;
    group.add(ledge);

    if (f < spec.floors) {
      const winBand = new THREE.Mesh(
        new THREE.BoxGeometry(spec.w - 2.4, spec.fh * 0.48, spec.d - 1.2),
        mats.glassDark,
      );
      winBand.position.set(0, fy + spec.fh * 0.5, 0);
      group.add(winBand);

      // Balcony privacy parapet bands on north/south fronts
      [-spec.d / 2 - 0.1, spec.d / 2 + 0.1].forEach((bz) => {
        const rail = new THREE.Mesh(
          new THREE.BoxGeometry(spec.w * 0.72, 0.92, 0.24),
          spec.accent,
        );
        rail.position.set(0, fy + 0.46, bz);
        group.add(rail);
      });
    }
  }

  // Distinct external ventilated stair core distinguishing MSH-A & MSH-B
  const coreOffset = variant === 'MSH-A' ? 0 : -spec.w * 0.36;
  const stairCore = new THREE.Mesh(
    new THREE.BoxGeometry(6.2, totalH + 2.8, spec.d + 1.8),
    mats.concreteExposed,
  );
  stairCore.position.set(coreOffset, baseY + (totalH + 2.8) / 2, 0);
  stairCore.castShadow = true;
  group.add(stairCore);

  // Rooftop solar heaters & tank enclosure
  const roofTank = new THREE.Mesh(
    new THREE.BoxGeometry(8, 2.2, 5.5),
    mats.concreteDark,
  );
  roofTank.position.set(variant === 'MSH-A' ? 12 : 10, baseY + totalH + 1.1, 0);
  group.add(roofTank);

  // Ground pram-friendly shaded entry portico (West face toward walkway)
  const canopy = new THREE.Mesh(
    new THREE.BoxGeometry(5.5, 0.42, 9.2),
    spec.accent,
  );
  canopy.position.set(-spec.w / 2 - 2.4, baseY + 3.6, 0);
  canopy.castShadow = true;
  group.add(canopy);

  attachBuildingHitProxy(group, buildingId, spec.w + 4, totalH + 3, spec.d + 4);
  return group;
}
