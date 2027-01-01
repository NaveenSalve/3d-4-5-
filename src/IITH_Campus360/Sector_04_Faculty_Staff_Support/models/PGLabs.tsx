import * as THREE from 'three';
import { attachBuildingHitProxy, type Sector04MaterialLibrary } from './materials';

/**
 * PG Labs Complex (IITH-SUP-PGL-001)
 * Modular low-rise post-graduate laboratory bays with north-light sawtooth
 * skylights, exposed galvanized HVAC ducts, and shaded central spine corridor.
 */
export function buildPGLabs(mats: Sector04MaterialLibrary): THREE.Group {
  const group = new THREE.Group();
  group.name = 'IITH-SUP-PGL-001';
  group.userData = { buildingId: 'IITH-SUP-PGL-001' };

  const plinth = new THREE.Mesh(
    new THREE.BoxGeometry(76, 0.4, 46),
    mats.concreteDark,
  );
  plinth.position.set(0, 0.2, 0);
  plinth.receiveShadow = true;
  group.add(plinth);
  const baseY = 0.4;

  // Three parallel high-bay lab buildings (Bays A, B, C)
  const bayXs = [-23, 0, 23];
  const bayHeights = [8.8, 9.6, 8.8];

  bayXs.forEach((bx, i) => {
    const h = bayHeights[i];
    const body = new THREE.Mesh(
      new THREE.BoxGeometry(19, h, 36),
      mats.concreteExposed,
    );
    body.position.set(bx, baseY + h / 2, 0);
    body.castShadow = true;
    body.receiveShadow = true;
    group.add(body);

    // Horizontal clerestory window strip
    const strip = new THREE.Mesh(
      new THREE.BoxGeometry(19.25, 1.8, 32),
      mats.glassDark,
    );
    strip.position.set(bx, baseY + h - 2.1, 0);
    group.add(strip);

    // North-light sawtooth skylights along each bay roof
    for (let sz = -12; sz <= 12; sz += 8) {
      const wedgeShape = new THREE.Shape();
      wedgeShape.moveTo(-3.6, 0);
      wedgeShape.lineTo(3.6, 0);
      wedgeShape.lineTo(3.6, 2.2);
      wedgeShape.closePath();
      const wedgeGeo = new THREE.ExtrudeGeometry(wedgeShape, {
        depth: 17.5,
        bevelEnabled: false,
      });
      wedgeGeo.rotateY(Math.PI / 2);
      wedgeGeo.translate(-8.75, 0, 0);

      const saw = new THREE.Mesh(wedgeGeo, mats.roofMetal);
      saw.position.set(bx, baseY + h, sz);
      saw.castShadow = true;
      group.add(saw);

      const glassFace = new THREE.Mesh(
        new THREE.BoxGeometry(17.2, 2.0, 0.22),
        mats.roofSkylight,
      );
      glassFace.position.set(bx, baseY + h + 1.0, sz - 3.6);
      group.add(glassFace);
    }

    // External HVAC exhaust duct run
    const duct = new THREE.Mesh(
      new THREE.CylinderGeometry(0.45, 0.45, h + 2.4, 8),
      mats.steelBrushed,
    );
    duct.position.set(bx + 7.5, baseY + (h + 2.4) / 2, 19);
    duct.castShadow = true;
    group.add(duct);
  });

  // Covered central connecting spine corridor linking all three lab bays
  const spine = new THREE.Mesh(
    new THREE.BoxGeometry(72, 0.45, 6.2),
    mats.concreteSlabLight,
  );
  spine.position.set(0, baseY + 4.4, -19.5);
  spine.castShadow = true;
  group.add(spine);

  for (let px = -30; px <= 30; px += 12) {
    const col = new THREE.Mesh(
      new THREE.CylinderGeometry(0.2, 0.22, 4.4, 6),
      mats.mullionDark,
    );
    col.position.set(px, baseY + 2.2, -21.8);
    group.add(col);
  }

  attachBuildingHitProxy(group, 'IITH-SUP-PGL-001', 76, 12, 46);
  return group;
}
