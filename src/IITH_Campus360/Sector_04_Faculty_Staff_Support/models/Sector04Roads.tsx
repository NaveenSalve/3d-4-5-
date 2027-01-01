import * as THREE from 'three';
import type { Sector04MaterialLibrary } from './materials';

/**
 * Sector 04 Road Network & Isthara Circle Roundabout
 * Aligned to true North-Up coordinates (-Z = North, +X = East):
 * - Isthara Circle at (x=56, z=88)
 * - Central East–West spine connecting straight past TRP (x=146, z=92) to Isthara Food Court (x=230, z=92)
 * - North loop serving International Guest House (z=-165)
 * - North–South avenue separating residential towers from CCE / TRP / TIP
 * - Dividing access road between TRP (z=92) and TIP (z=188)
 */
export function buildSector04Roads(mats: Sector04MaterialLibrary): THREE.Group {
  const group = new THREE.Group();
  group.name = 'Sector_04_Roads';

  const roadY = 0.08;

  const addRoadSegment = (
    x: number,
    z: number,
    length: number,
    width: number,
    rotY = 0,
    dashed = true,
  ) => {
    const seg = new THREE.Group();
    seg.position.set(x, 0, z);
    seg.rotation.y = rotY;

    // Curb bed
    const curb = new THREE.Mesh(
      new THREE.BoxGeometry(length + 0.8, roadY, width + 1.1),
      mats.curbConcrete,
    );
    curb.position.y = roadY / 2;
    curb.receiveShadow = true;
    seg.add(curb);

    // Asphalt carriage
    const asphalt = new THREE.Mesh(
      new THREE.BoxGeometry(length, roadY + 0.03, width),
      mats.asphaltRoad,
    );
    asphalt.position.y = (roadY + 0.03) / 2;
    asphalt.receiveShadow = true;
    seg.add(asphalt);

    // Center dashed lane markings
    if (dashed && length > 16) {
      const dashCount = Math.floor(length / 10);
      const dashGeo = new THREE.PlaneGeometry(4.2, 0.24);
      dashGeo.rotateX(-Math.PI / 2);
      const dashInst = new THREE.InstancedMesh(dashGeo, mats.roadLine, dashCount);
      const dummy = new THREE.Object3D();
      for (let i = 0; i < dashCount; i++) {
        const dx = -length / 2 + 5 + i * 10;
        dummy.position.set(dx, roadY + 0.055, 0);
        dummy.updateMatrix();
        dashInst.setMatrixAt(i, dummy.matrix);
      }
      dashInst.instanceMatrix.needsUpdate = true;
      dashInst.computeBoundingSphere();
      seg.add(dashInst);
    }

    group.add(seg);
  };

  // Main East–West Spine Road (runs through Isthara Circle east to TRP & Isthara Food Court)
  addRoadSegment(-92, 88, 286, 10.5, 0);
  addRoadSegment(166, 88, 196, 10.5, 0);

  // North–South Avenue (between Faculty/Staff Towers & CCE/TRP/TIP)
  addRoadSegment(56, -24, 490, 10.5, Math.PI / 2);

  // North IGH Approach Road
  addRoadSegment(-10, -110, 290, 9.0, 0);

  // Residential West–North–South Connector (School / Sheds / FT / ST)
  addRoadSegment(-156, 36, 260, 8.5, Math.PI / 2);

  // Dividing Access Road explicitly separating TRP (z=92) and TIP (z=188)
  addRoadSegment(152, 140, 196, 8.8, 0);

  // South Loop linking PG Labs, School & TIP
  addRoadSegment(0, 232, 340, 8.5, 0);

  // Isthara Circle Roundabout at (x=56, z=88)
  const circle = new THREE.Group();
  circle.position.set(56, 0, 88);
  circle.name = 'Isthara_Circle';

  const outerCurb = new THREE.Mesh(
    new THREE.CylinderGeometry(20.5, 20.5, roadY + 0.02, 40),
    mats.curbConcrete,
  );
  outerCurb.position.y = (roadY + 0.02) / 2;
  outerCurb.receiveShadow = true;
  circle.add(outerCurb);

  const ringRoad = new THREE.Mesh(
    new THREE.CylinderGeometry(19.6, 19.6, roadY + 0.05, 40),
    mats.asphaltRoad,
  );
  ringRoad.position.y = (roadY + 0.05) / 2;
  ringRoad.receiveShadow = true;
  circle.add(ringRoad);

  const islandCurb = new THREE.Mesh(
    new THREE.CylinderGeometry(10.8, 11.2, 0.42, 32),
    mats.curbConcrete,
  );
  islandCurb.position.y = 0.21;
  islandCurb.castShadow = true;
  islandCurb.receiveShadow = true;
  circle.add(islandCurb);

  const islandLawn = new THREE.Mesh(
    new THREE.CylinderGeometry(10.0, 10.0, 0.48, 32),
    mats.courtyardLawn,
  );
  islandLawn.position.y = 0.24;
  islandLawn.receiveShadow = true;
  circle.add(islandLawn);

  // Minimalist sculptural monument ring at center of Isthara Circle
  const plinth = new THREE.Mesh(
    new THREE.CylinderGeometry(2.8, 3.2, 0.9, 16),
    mats.concreteExposed,
  );
  plinth.position.y = 0.65;
  circle.add(plinth);
  const ring = new THREE.Mesh(
    new THREE.TorusGeometry(2.4, 0.26, 12, 32),
    mats.bengaraRed,
  );
  ring.position.y = 3.2;
  ring.rotation.y = Math.PI / 4;
  ring.castShadow = true;
  circle.add(ring);

  group.add(circle);

  // Surface parking aprons with painted stall lines (TRP, CCE, IGH)
  const addParkingLot = (cx: number, cz: number, w: number, d: number, bays: number) => {
    const lot = new THREE.Mesh(
      new THREE.BoxGeometry(w, roadY + 0.01, d),
      mats.asphaltRoad,
    );
    lot.position.set(cx, (roadY + 0.01) / 2, cz);
    lot.receiveShadow = true;
    group.add(lot);

    const lineGeo = new THREE.PlaneGeometry(0.16, d * 0.42);
    lineGeo.rotateX(-Math.PI / 2);
    const lineInst = new THREE.InstancedMesh(lineGeo, mats.roadLine, bays);
    const dummy = new THREE.Object3D();
    for (let i = 0; i < bays; i++) {
      const lx = cx - w / 2 + 2 + (i / Math.max(1, bays - 1)) * (w - 4);
      dummy.position.set(lx, roadY + 0.03, cz - d * 0.22);
      dummy.updateMatrix();
      lineInst.setMatrixAt(i, dummy.matrix);
    }
    lineInst.instanceMatrix.needsUpdate = true;
    lineInst.computeBoundingSphere();
    group.add(lineInst);
  };

  addParkingLot(14, -148, 34, 18, 9); // IGH visitor parking
  addParkingLot(114, -110, 48, 18, 13); // CCE conference parking
  addParkingLot(196, 140, 26, 16, 7); // TRP/TIP overflow parking

  return group;
}
