import * as THREE from 'three';
import {
  attachBuildingHitProxy,
  type Sector04MaterialLibrary,
} from '../../Sector_04_Faculty_Staff_Support/models/materials';

/**
 * Zone 2 Substation & Utility Block (IITH-HR-UTIL-001)
 * Restricted electrical & backup DG facility serving Hospital & Core Labs.
 */
export function buildZone2UtilityBuilding(
  mats: Sector04MaterialLibrary,
): THREE.Group {
  const group = new THREE.Group();
  group.name = 'IITH-HR-UTIL-001';
  group.userData = { buildingId: 'IITH-HR-UTIL-001' };

  const w = 22;
  const d = 16;
  const baseY = 0.35;

  const yard = new THREE.Mesh(
    new THREE.BoxGeometry(w + 6, baseY, d + 6),
    mats.concreteDark,
  );
  yard.position.set(0, baseY / 2, 0);
  yard.receiveShadow = true;
  group.add(yard);

  const hall = new THREE.Mesh(
    new THREE.BoxGeometry(w - 5, 5.4, d - 3),
    mats.concreteExposed,
  );
  hall.position.set(-2.2, baseY + 2.7, 0);
  hall.castShadow = true;
  group.add(hall);

  // Acoustic intake louver panel
  const louvers = new THREE.Mesh(
    new THREE.BoxGeometry(w - 7, 1.8, d - 2.6),
    mats.mullionDark,
  );
  louvers.position.set(-2.2, baseY + 3.4, 0);
  group.add(louvers);

  // Outdoor transformer unit pad
  const xfmr = new THREE.Mesh(
    new THREE.BoxGeometry(3.2, 2.8, 3.8),
    mats.steelBrushed,
  );
  xfmr.position.set(7.8, baseY + 1.4, -2.5);
  xfmr.castShadow = true;
  group.add(xfmr);

  const xfmr2 = xfmr.clone();
  xfmr2.position.set(7.8, baseY + 1.4, 3.2);
  group.add(xfmr2);

  attachBuildingHitProxy(group, 'IITH-HR-UTIL-001', w + 6, 6.8, d + 6);
  return group;
}
