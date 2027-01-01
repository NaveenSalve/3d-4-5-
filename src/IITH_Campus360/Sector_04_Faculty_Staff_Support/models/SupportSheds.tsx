import * as THREE from 'three';
import { attachBuildingHitProxy, type Sector04MaterialLibrary } from './materials';

/**
 * Support Sheds (Badminton Shed IITH-SUP-BDS-001 & Swimming Pool Shed IITH-SUP-SPS-001)
 * Listed in IITH 2026–27 Civil Maintenance Tender Zone 1.
 * Explicitly cross-linked to Sector 03 canonical IDs (IITH-SPT-BAD-001, IITH-SPT-SWP-001)
 * to prevent duplicating primary sports buildings.
 */
export function buildBadmintonShed(
  mats: Sector04MaterialLibrary,
): THREE.Group {
  const group = new THREE.Group();
  group.name = 'IITH-SUP-BDS-001';
  group.userData = {
    buildingId: 'IITH-SUP-BDS-001',
    linkedCanonicalId: 'IITH-SPT-BAD-001',
  };

  const w = 36;
  const d = 22;
  const baseY = 0.35;

  const slab = new THREE.Mesh(
    new THREE.BoxGeometry(w + 2, baseY, d + 2),
    mats.concreteDark,
  );
  slab.position.set(0, baseY / 2, 0);
  slab.receiveShadow = true;
  group.add(slab);

  // Side walls with translucent polycarbonate clerestory band
  const lowerWalls = new THREE.Mesh(
    new THREE.BoxGeometry(w, 4.6, d),
    mats.plasterWarm,
  );
  lowerWalls.position.set(0, baseY + 2.3, 0);
  lowerWalls.castShadow = true;
  group.add(lowerWalls);

  const clerestory = new THREE.Mesh(
    new THREE.BoxGeometry(w + 0.15, 2.2, d + 0.15),
    mats.roofSkylight,
  );
  clerestory.position.set(0, baseY + 5.7, 0);
  group.add(clerestory);

  // Curved standing-seam steel portal roof
  const archShape = new THREE.Shape();
  archShape.moveTo(-d / 2 - 1.2, 0);
  archShape.quadraticCurveTo(0, 4.4, d / 2 + 1.2, 0);
  archShape.lineTo(d / 2 + 1.2, -0.4);
  archShape.quadraticCurveTo(0, 3.8, -d / 2 - 1.2, -0.4);
  archShape.closePath();

  const roofGeo = new THREE.ExtrudeGeometry(archShape, {
    depth: w + 1.4,
    bevelEnabled: false,
  });
  roofGeo.rotateY(Math.PI / 2);
  roofGeo.translate(-(w + 1.4) / 2, 0, 0);
  const roof = new THREE.Mesh(roofGeo, mats.roofMetal);
  roof.position.set(0, baseY + 6.9, 0);
  roof.castShadow = true;
  group.add(roof);

  attachBuildingHitProxy(group, 'IITH-SUP-BDS-001', w + 2, 11.5, d + 2);
  return group;
}

export function buildSwimmingPoolShed(
  mats: Sector04MaterialLibrary,
): THREE.Group {
  const group = new THREE.Group();
  group.name = 'IITH-SUP-SPS-001';
  group.userData = {
    buildingId: 'IITH-SUP-SPS-001',
    linkedCanonicalId: 'IITH-SPT-SWP-001',
  };

  const w = 42;
  const d = 24;
  const baseY = 0.35;

  const deck = new THREE.Mesh(
    new THREE.BoxGeometry(w + 2, baseY, d + 2),
    mats.paverStone,
  );
  deck.position.set(0, baseY / 2, 0);
  deck.receiveShadow = true;
  group.add(deck);

  // Tiled lap pool basin water plane
  const pool = new THREE.Mesh(
    new THREE.BoxGeometry(30, 0.14, 14),
    mats.poolWater,
  );
  pool.position.set(0, baseY + 0.05, 0);
  group.add(pool);

  // Open-sided steel portal frame legs
  for (let x = -w / 2 + 2; x <= w / 2 - 2; x += 6) {
    [-d / 2 + 0.8, d / 2 - 0.8].forEach((z) => {
      const col = new THREE.Mesh(
        new THREE.BoxGeometry(0.45, 7.6, 0.45),
        mats.steelBrushed,
      );
      col.position.set(x, baseY + 3.8, z);
      col.castShadow = true;
      group.add(col);
    });
  }

  // Long-span arched canopy roof
  const archShape = new THREE.Shape();
  archShape.moveTo(-d / 2 - 1.4, 0);
  archShape.quadraticCurveTo(0, 4.9, d / 2 + 1.4, 0);
  archShape.lineTo(d / 2 + 1.4, -0.45);
  archShape.quadraticCurveTo(0, 4.3, -d / 2 - 1.4, -0.45);
  archShape.closePath();

  const roofGeo = new THREE.ExtrudeGeometry(archShape, {
    depth: w + 1.6,
    bevelEnabled: false,
  });
  roofGeo.rotateY(Math.PI / 2);
  roofGeo.translate(-(w + 1.6) / 2, 0, 0);
  const roof = new THREE.Mesh(roofGeo, mats.roofSkylight);
  roof.position.set(0, baseY + 7.6, 0);
  roof.castShadow = true;
  group.add(roof);

  // Changing & pump room annex
  const annex = new THREE.Mesh(
    new THREE.BoxGeometry(8, 3.8, 14),
    mats.plasterCream,
  );
  annex.position.set(-w / 2 - 4.2, baseY + 1.9, 0);
  annex.castShadow = true;
  group.add(annex);

  attachBuildingHitProxy(group, 'IITH-SUP-SPS-001', w + 6, 12.2, d + 2);
  return group;
}
