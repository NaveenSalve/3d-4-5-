import * as THREE from 'three';
import {
  attachBuildingHitProxy,
  type Sector04MaterialLibrary,
} from '../../Sector_04_Faculty_Staff_Support/models/materials';

/**
 * Central Workshop (IITH-HR-CWS-001)
 * Official CSR Infrastructure Proposal (~10,000 sq.ft. industrial model shed):
 * - High-bay steel portal frame with corrugated metal roof & ventilation ridge
 * - Large roller-shutter machinery bay doors & heavy service apron
 * - Houses Fitting, Carpentry, Welding, Machine/CNC, FRP, Fluid Power & Electrical shops internally
 */
export function buildCentralWorkshop(
  mats: Sector04MaterialLibrary,
): THREE.Group {
  const group = new THREE.Group();
  group.name = 'IITH-HR-CWS-001';
  group.userData = { buildingId: 'IITH-HR-CWS-001' };

  const w = 44;
  const d = 22;
  const baseY = 0.4;
  const wallH = 7.4;

  // Heavy concrete machinery apron & slab
  const plinth = new THREE.Mesh(
    new THREE.BoxGeometry(w + 6, baseY, d + 8),
    mats.concreteDark,
  );
  plinth.position.set(0, baseY / 2, 0);
  plinth.receiveShadow = true;
  group.add(plinth);

  // Lower concrete dado wall
  const dado = new THREE.Mesh(
    new THREE.BoxGeometry(w, 2.8, d),
    mats.concreteExposed,
  );
  dado.position.set(0, baseY + 1.4, 0);
  dado.castShadow = true;
  dado.receiveShadow = true;
  group.add(dado);

  // Upper metal cladding enclosure
  const upper = new THREE.Mesh(
    new THREE.BoxGeometry(w, wallH - 2.8, d),
    mats.plasterWarm,
  );
  upper.position.set(0, baseY + 2.8 + (wallH - 2.8) / 2, 0);
  upper.castShadow = true;
  group.add(upper);

  // High clerestory daylight ribbon
  const clerestory = new THREE.Mesh(
    new THREE.BoxGeometry(w + 0.16, 1.5, d + 0.16),
    mats.roofSkylight,
  );
  clerestory.position.set(0, baseY + wallH - 1.2, 0);
  group.add(clerestory);

  // Industrial pitched steel roof
  const gableShape = new THREE.Shape();
  gableShape.moveTo(-d / 2 - 1.2, 0);
  gableShape.lineTo(0, 2.3);
  gableShape.lineTo(d / 2 + 1.2, 0);
  gableShape.lineTo(d / 2 + 1.2, -0.35);
  gableShape.lineTo(0, 1.9);
  gableShape.lineTo(-d / 2 - 1.2, -0.35);
  gableShape.closePath();

  const roofGeo = new THREE.ExtrudeGeometry(gableShape, {
    depth: w + 1.6,
    bevelEnabled: false,
  });
  roofGeo.rotateY(Math.PI / 2);
  roofGeo.translate(-(w + 1.6) / 2, 0, 0);
  const roof = new THREE.Mesh(roofGeo, mats.roofMetal);
  roof.position.set(0, baseY + wallH, 0);
  roof.castShadow = true;
  roof.receiveShadow = true;
  group.add(roof);

  // Roof ridge monitor ventilator
  const ridge = new THREE.Mesh(
    new THREE.BoxGeometry(w - 6, 0.85, 2.2),
    mats.mullionDark,
  );
  ridge.position.set(0, baseY + wallH + 2.25, 0);
  group.add(ridge);

  // Large industrial roller-shutter machinery bay doors (North & South)
  [-12, 0, 12].forEach((dx) => {
    const door = new THREE.Mesh(
      new THREE.BoxGeometry(4.8, 4.4, 0.35),
      mats.steelBrushed,
    );
    door.position.set(dx, baseY + 2.2, -d / 2 - 0.12);
    group.add(door);

    const doorS = door.clone();
    doorS.position.set(dx, baseY + 2.2, d / 2 + 0.12);
    group.add(doorS);
  });

  // External structural steel portal ribs
  for (let px = -w / 2 + 2; px <= w / 2 - 2; px += 6.5) {
    [-d / 2 - 0.18, d / 2 + 0.18].forEach((pz) => {
      const col = new THREE.Mesh(
        new THREE.BoxGeometry(0.45, wallH, 0.45),
        mats.mullionDark,
      );
      col.position.set(px, baseY + wallH / 2, pz);
      group.add(col);
    });
  }

  attachBuildingHitProxy(group, 'IITH-HR-CWS-001', w + 4, 10.6, d + 4);
  return group;
}
