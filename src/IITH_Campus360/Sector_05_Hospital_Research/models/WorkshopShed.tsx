import * as THREE from 'three';
import {
  attachBuildingHitProxy,
  type Sector04MaterialLibrary,
} from '../../Sector_04_Faculty_Staff_Support/models/materials';

/**
 * Shed Lab 02A — Impact Mechanics Lab (IITH-HR-SHED-02A)
 * Shed Lab 02B & 15 m × 4.3 m New Shed Extension (IITH-HR-SHED-02B)
 * Modeled independently beside Central Workshop per official MAE & NIT07 tender records.
 */
export function buildShedLab02A(mats: Sector04MaterialLibrary): THREE.Group {
  const group = new THREE.Group();
  group.name = 'IITH-HR-SHED-02A';
  group.userData = { buildingId: 'IITH-HR-SHED-02A' };

  const w = 28;
  const d = 14;
  const baseY = 0.35;
  const wallH = 5.8;

  const plinth = new THREE.Mesh(
    new THREE.BoxGeometry(w + 3, baseY, d + 3),
    mats.concreteDark,
  );
  plinth.position.set(0, baseY / 2, 0);
  plinth.receiveShadow = true;
  group.add(plinth);

  const body = new THREE.Mesh(
    new THREE.BoxGeometry(w, wallH, d),
    mats.concreteExposed,
  );
  body.position.set(0, baseY + wallH / 2, 0);
  body.castShadow = true;
  group.add(body);

  const band = new THREE.Mesh(
    new THREE.BoxGeometry(w + 0.16, 1.2, d + 0.16),
    mats.glassDark,
  );
  band.position.set(0, baseY + wallH - 1.1, 0);
  group.add(band);

  const roof = new THREE.Mesh(
    new THREE.BoxGeometry(w + 1.4, 0.42, d + 1.6),
    mats.roofMetal,
  );
  roof.position.set(0, baseY + wallH + 0.55, 0);
  roof.rotation.x = 0.08;
  roof.castShadow = true;
  group.add(roof);

  // Heavy double bay door for Impact Mechanics test equipment
  const door = new THREE.Mesh(
    new THREE.BoxGeometry(0.35, 4.0, 4.2),
    mats.bengaraDark,
  );
  door.position.set(-w / 2 - 0.1, baseY + 2.0, 0);
  group.add(door);

  attachBuildingHitProxy(group, 'IITH-HR-SHED-02A', w + 3, 8.2, d + 3);
  return group;
}

export function buildShedLab02B(mats: Sector04MaterialLibrary): THREE.Group {
  const group = new THREE.Group();
  group.name = 'IITH-HR-SHED-02B';
  group.userData = { buildingId: 'IITH-HR-SHED-02B' };

  const w = 26;
  const d = 14;
  const baseY = 0.35;
  const wallH = 5.6;

  const plinth = new THREE.Mesh(
    new THREE.BoxGeometry(w + 3, baseY, d + 7.5),
    mats.concreteDark,
  );
  plinth.position.set(0, baseY / 2, 2.0);
  plinth.receiveShadow = true;
  group.add(plinth);

  const mainBay = new THREE.Mesh(
    new THREE.BoxGeometry(w, wallH, d),
    mats.plasterWarm,
  );
  mainBay.position.set(0, baseY + wallH / 2, 0);
  mainBay.castShadow = true;
  group.add(mainBay);

  const mainRoof = new THREE.Mesh(
    new THREE.BoxGeometry(w + 1.2, 0.4, d + 1.2),
    mats.roofMetal,
  );
  mainRoof.position.set(0, baseY + wallH + 0.4, 0);
  mainRoof.rotation.x = 0.06;
  mainRoof.castShadow = true;
  group.add(mainRoof);

  // Documented 15 m × 4.3 m new shed lean-to extension per NIT07 tender
  const extW = 15.0;
  const extD = 4.3;
  const extH = 4.1;
  const ext = new THREE.Mesh(
    new THREE.BoxGeometry(extW, extH, extD),
    mats.steelBrushed,
  );
  ext.position.set(-2.5, baseY + extH / 2, d / 2 + extD / 2);
  ext.castShadow = true;
  group.add(ext);

  const extRoof = new THREE.Mesh(
    new THREE.BoxGeometry(extW + 0.6, 0.25, extD + 0.6),
    mats.roofMetal,
  );
  extRoof.position.set(-2.5, baseY + extH + 0.2, d / 2 + extD / 2);
  extRoof.rotation.x = 0.1;
  group.add(extRoof);

  attachBuildingHitProxy(group, 'IITH-HR-SHED-02B', w + 3, 7.6, d + extD + 3);
  return group;
}
