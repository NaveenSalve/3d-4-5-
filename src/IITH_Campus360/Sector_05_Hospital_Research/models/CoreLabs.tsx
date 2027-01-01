import * as THREE from 'three';
import {
  attachBuildingHitProxy,
  type Sector04MaterialLibrary,
} from '../../Sector_04_Faculty_Staff_Support/models/materials';

/**
 * Core Labs Building (IITH-HR-CORELAB-001)
 * Multi-departmental institutional research building (plot 'CL' on 2024–25 Master Plan).
 * Houses EE, MAE, and ChE shared laboratories internally — zero fake exterior buildings per lab.
 */
export function buildCoreLabs(mats: Sector04MaterialLibrary): THREE.Group {
  const group = new THREE.Group();
  group.name = 'IITH-HR-CORELAB-001';
  group.userData = { buildingId: 'IITH-HR-CORELAB-001' };

  const w = 68;
  const d = 38;
  const baseY = 0.45;
  const fh = 3.9;
  const floors = 3;
  const totalH = floors * fh;

  const plinth = new THREE.Mesh(
    new THREE.BoxGeometry(w + 6, baseY, d + 6),
    mats.concreteDark,
  );
  plinth.position.set(0, baseY / 2, 0);
  plinth.receiveShadow = true;
  group.add(plinth);

  const mainMass = new THREE.Mesh(
    new THREE.BoxGeometry(w, totalH, d),
    mats.concreteExposed,
  );
  mainMass.position.set(0, baseY + totalH / 2, 0);
  mainMass.castShadow = true;
  mainMass.receiveShadow = true;
  group.add(mainMass);

  // Horizontal lab window ribbons & deep concrete sun louvers
  for (let f = 0; f < floors; f++) {
    const fy = baseY + f * fh;
    const glass = new THREE.Mesh(
      new THREE.BoxGeometry(w + 0.25, 1.85, d + 0.25),
      mats.glassDark,
    );
    glass.position.set(0, fy + fh * 0.55, 0);
    group.add(glass);

    const slab = new THREE.Mesh(
      new THREE.BoxGeometry(w + 2.2, 0.34, d + 2.2),
      mats.concreteSlabLight,
    );
    slab.position.set(0, fy + fh, 0);
    slab.castShadow = true;
    group.add(slab);
  }

  // Deep vertical structural brise-soleil fins along north/south laboratory elevations
  for (let fx = -w / 2 + 6; fx <= w / 2 - 6; fx += 8) {
    const fin = new THREE.Mesh(
      new THREE.BoxGeometry(0.55, totalH + 0.4, d + 2.8),
      mats.mullionDark,
    );
    fin.position.set(fx, baseY + totalH / 2, 0);
    group.add(fin);
  }

  // Rooftop MEP penthouse & chemical fume-hood exhaust stacks
  const roofY = baseY + totalH;
  const penthouse = new THREE.Mesh(
    new THREE.BoxGeometry(28, 3.0, 14),
    mats.concreteDark,
  );
  penthouse.position.set(-8, roofY + 1.5, 0);
  penthouse.castShadow = true;
  group.add(penthouse);

  [12, 18, 24].forEach((sx) => {
    const stack = new THREE.Mesh(
      new THREE.CylinderGeometry(0.45, 0.52, 4.2, 8),
      mats.steelBrushed,
    );
    stack.position.set(sx, roofY + 2.1, -6);
    stack.castShadow = true;
    group.add(stack);
  });

  // East main pedestrian vestibule facing Campus Spine / Central Workshop path
  const entry = new THREE.Mesh(
    new THREE.BoxGeometry(6.5, 4.4, 14),
    mats.glassFacade,
  );
  entry.position.set(w / 2 + 2.8, baseY + 2.2, 0);
  entry.castShadow = true;
  group.add(entry);

  attachBuildingHitProxy(group, 'IITH-HR-CORELAB-001', w + 6, roofY + 4.5, d + 4);
  return group;
}
