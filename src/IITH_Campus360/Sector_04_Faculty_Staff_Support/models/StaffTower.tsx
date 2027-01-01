import * as THREE from 'three';
import { attachBuildingHitProxy, type Sector04MaterialLibrary } from './materials';

export type StaffTowerVariant = 'ST-1' | 'ST-2';

/**
 * Staff Towers (ST-1, ST-2)
 * Distinct lower linear slab residential typology south of Faculty Towers:
 * - ST-1: 12-storey linear slab with twin external stair cores & terracotta sunshades
 * - ST-2: 14-storey offset wing tower with deep recessed loggias & vertical screen louvers
 */
export function buildStaffTower(
  variant: StaffTowerVariant,
  buildingId: string,
  mats: Sector04MaterialLibrary,
): THREE.Group {
  const group = new THREE.Group();
  group.name = buildingId;
  group.userData = { buildingId };

  const floors = variant === 'ST-1' ? 12 : 14;
  const fh = 2.95;
  const w = 34;
  const d = 18;
  const podiumH = 0.4;
  const groundH = 3.4;

  // Paved residential apron
  const podium = new THREE.Mesh(
    new THREE.BoxGeometry(w + 6, podiumH, d + 6),
    mats.paverStone,
  );
  podium.position.set(0, podiumH / 2, 0);
  podium.receiveShadow = true;
  group.add(podium);

  // Shaded ground lobby & utility bays
  const lobby = new THREE.Mesh(
    new THREE.BoxGeometry(w - 4, groundH, d - 3),
    mats.concreteExposed,
  );
  lobby.position.set(0, podiumH + groundH / 2, 0);
  lobby.castShadow = true;
  group.add(lobby);

  const shaftY = podiumH + groundH;
  const shaftH = (floors - 1) * fh;

  if (variant === 'ST-1') {
    const body = new THREE.Mesh(
      new THREE.BoxGeometry(w, shaftH, d - 1.2),
      mats.plasterWarm,
    );
    body.position.set(0, shaftY + shaftH / 2, 0);
    body.castShadow = true;
    body.receiveShadow = true;
    group.add(body);
  } else {
    // ST-2 asymmetric offset wing (2 storeys taller on east half)
    const west = new THREE.Mesh(
      new THREE.BoxGeometry(w * 0.56, shaftH - fh * 2, d - 1.4),
      mats.plasterCream,
    );
    west.position.set(-w * 0.22, shaftY + (shaftH - fh * 2) / 2, -0.8);
    west.castShadow = true;
    group.add(west);

    const east = new THREE.Mesh(
      new THREE.BoxGeometry(w * 0.52, shaftH, d),
      mats.plasterWarm,
    );
    east.position.set(w * 0.24, shaftY + shaftH / 2, 0.8);
    east.castShadow = true;
    group.add(east);
  }

  // Twin external ventilated stair cores
  [-w / 2 + 1.8, w / 2 - 1.8].forEach((sx) => {
    const core = new THREE.Mesh(
      new THREE.BoxGeometry(4.2, shaftH + 2.8, 7.6),
      mats.concreteExposed,
    );
    core.position.set(sx, shaftY + (shaftH + 2.8) / 2, 0);
    core.castShadow = true;
    group.add(core);
  });

  // Repeated precast ledges & window bands
  const ledgeGeo = new THREE.BoxGeometry(w + 0.6, 0.24, d + 0.2);
  const ledgeInst = new THREE.InstancedMesh(ledgeGeo, mats.concreteSlabLight, floors - 1);
  const winGeo = new THREE.BoxGeometry(w - 6, fh * 0.46, d - 0.6);
  const winInst = new THREE.InstancedMesh(winGeo, mats.glassDark, floors - 1);

  const dummy = new THREE.Object3D();
  for (let f = 0; f < floors - 1; f++) {
    const fy = shaftY + f * fh;
    const scaleX = variant === 'ST-2' && f >= floors - 3 ? 0.56 : 1;
    const offsetX = variant === 'ST-2' && f >= floors - 3 ? w * 0.22 : 0;

    dummy.position.set(offsetX, fy + fh - 0.12, 0);
    dummy.scale.set(scaleX, 1, 1);
    dummy.updateMatrix();
    ledgeInst.setMatrixAt(f, dummy.matrix);

    dummy.position.set(offsetX, fy + fh * 0.5, 0);
    dummy.updateMatrix();
    winInst.setMatrixAt(f, dummy.matrix);
  }
  ledgeInst.instanceMatrix.needsUpdate = true;
  ledgeInst.computeBoundingSphere();
  winInst.instanceMatrix.needsUpdate = true;
  winInst.computeBoundingSphere();
  group.add(ledgeInst, winInst);

  // Terracotta vertical sunshades (signature warmth differentiating Staff Towers)
  for (let tx = -w / 2 + 6; tx <= w / 2 - 6; tx += 5.5) {
    const fin = new THREE.Mesh(
      new THREE.BoxGeometry(0.42, shaftH * 0.9, d + 0.5),
      mats.terracottaFin,
    );
    fin.position.set(tx, shaftY + shaftH * 0.45, 0);
    group.add(fin);
  }

  // Rooftop water tanks & parapet
  const topY = shaftY + shaftH;
  const tank = new THREE.Mesh(
    new THREE.BoxGeometry(9.5, 3.2, 6.2),
    mats.concreteDark,
  );
  tank.position.set(variant === 'ST-2' ? w * 0.2 : 0, topY + 1.6, 0);
  tank.castShadow = true;
  group.add(tank);

  // Entry portico
  const portico = new THREE.Mesh(
    new THREE.BoxGeometry(9.2, 0.38, 4.6),
    mats.terracottaFin,
  );
  portico.position.set(0, 3.85, -d / 2 - 2.0);
  portico.castShadow = true;
  group.add(portico);

  attachBuildingHitProxy(group, buildingId, w + 2, topY + 3.5, d + 2);
  return group;
}
