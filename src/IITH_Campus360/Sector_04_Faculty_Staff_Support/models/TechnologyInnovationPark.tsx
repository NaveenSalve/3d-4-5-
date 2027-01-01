import * as THREE from 'three';
import { attachBuildingHitProxy, type Sector04MaterialLibrary } from './materials';

/**
 * Technology Innovation Park — TIP (IITH-SUP-TIP-001)
 * Distinct incubation hub separate from TRP (~1.5 lakh sq.ft., iTIC Annual Report 2022–23).
 * Architectural layout:
 * - 11 structural blocks separated by expansion joints
 * - Double-height "Mega Lab" Ground & 1st floor base plinth
 * - Stepped G+2 to G+4 upper modular dry/wet incubation wings with horizontal brise-soleil
 * - Glazed startup atrium housing iTIC & OCS / placement office POIs
 */
export function buildTechnologyInnovationPark(
  mats: Sector04MaterialLibrary,
): THREE.Group {
  const group = new THREE.Group();
  group.name = 'IITH-SUP-TIP-001';
  group.userData = { buildingId: 'IITH-SUP-TIP-001' };

  // Site apron
  const plinth = new THREE.Mesh(
    new THREE.BoxGeometry(94, 0.48, 60),
    mats.paverStone,
  );
  plinth.position.set(0, 0.24, 0);
  plinth.receiveShadow = true;
  group.add(plinth);
  const baseY = 0.48;

  // Double-height Mega Lab podium spanning east & west ground wings
  const megaLab = new THREE.Mesh(
    new THREE.BoxGeometry(86, 7.2, 50),
    mats.concreteExposed,
  );
  megaLab.position.set(0, baseY + 3.6, 0);
  megaLab.castShadow = true;
  megaLab.receiveShadow = true;
  group.add(megaLab);

  // Mega Lab ribbon glazing
  const megaGlass = new THREE.Mesh(
    new THREE.BoxGeometry(86.4, 3.2, 50.4),
    mats.glassDark,
  );
  megaGlass.position.set(0, baseY + 3.8, 0);
  group.add(megaGlass);

  // Vertical concrete expansion-joint ribs distinguishing the 11 blocks
  for (let i = 0; i <= 5; i++) {
    const rx = -42 + i * 16.8;
    const rib = new THREE.Mesh(
      new THREE.BoxGeometry(0.6, 7.5, 51.2),
      mats.mullionDark,
    );
    rib.position.set(rx, baseY + 3.75, 0);
    group.add(rib);
  }

  // Upper 11-block stepped incubation grid (G+2 to G+4 total height)
  const upperBaseY = baseY + 7.2;
  const upperBlocks = [
    { x: -34, z: -15, w: 16, d: 18, h: 12.2 },
    { x: -16, z: -15, w: 16, d: 18, h: 9.2 },
    { x: 2, z: -15, w: 16, d: 18, h: 12.6 },
    { x: 20, z: -15, w: 16, d: 18, h: 9.6 },
    { x: 36, z: -15, w: 13, d: 18, h: 11.4 },
    { x: -34, z: 15, w: 16, d: 18, h: 9.2 },
    { x: -16, z: 15, w: 16, d: 18, h: 11.8 },
    { x: 2, z: 15, w: 16, d: 18, h: 10.0 },
    { x: 20, z: 15, w: 16, d: 18, h: 12.6 },
    { x: 36, z: 15, w: 13, d: 18, h: 9.0 },
    { x: 0, z: 0, w: 24, d: 14, h: 8.6 }, // Central iTIC glazed atrium bridge
  ];

  upperBlocks.forEach((b, idx) => {
    const isAtrium = idx === 10;
    const block = new THREE.Mesh(
      new THREE.BoxGeometry(b.w - 0.8, b.h, b.d - 0.8),
      isAtrium ? mats.glassFacade : mats.plasterCream,
    );
    block.position.set(b.x, upperBaseY + b.h / 2, b.z);
    block.castShadow = true;
    block.receiveShadow = true;
    group.add(block);

    // Horizontal aluminum brise-soleil louvers differentiating TIP visually from TRP
    if (!isAtrium) {
      for (let ly = 2.6; ly < b.h; ly += 3.1) {
        const louver = new THREE.Mesh(
          new THREE.BoxGeometry(b.w + 0.2, 0.36, b.d + 0.2),
          idx % 2 === 0 ? mats.mullionDark : mats.concreteSlabLight,
        );
        louver.position.set(b.x, upperBaseY + ly, b.z);
        group.add(louver);
      }
      // Subtle roof cornice frame
      const cap = new THREE.Mesh(
        new THREE.BoxGeometry(b.w + 0.6, 0.48, b.d + 0.6),
        mats.concreteExposed,
      );
      cap.position.set(b.x, upperBaseY + b.h + 0.24, b.z);
      group.add(cap);
    } else {
      // Glazed skylight crown over iTIC atrium
      const skylight = new THREE.Mesh(
        new THREE.BoxGeometry(b.w + 1.2, 0.65, b.d + 1.2),
        mats.roofSkylight,
      );
      skylight.position.set(b.x, upperBaseY + b.h + 0.35, b.z);
      group.add(skylight);
    }
  });

  // Main iTIC startup entrance portico (North facade facing dividing road to TRP)
  const portico = new THREE.Mesh(
    new THREE.BoxGeometry(22, 0.55, 7.5),
    mats.bengaraRed,
  );
  portico.position.set(0, baseY + 5.1, -28.5);
  portico.castShadow = true;
  group.add(portico);

  [-8, 8].forEach((px) => {
    const col = new THREE.Mesh(
      new THREE.BoxGeometry(0.65, 5.1, 0.65),
      mats.mullionDark,
    );
    col.position.set(px, baseY + 2.55, -31.5);
    group.add(col);
  });

  attachBuildingHitProxy(group, 'IITH-SUP-TIP-001', 96, 21, 62);
  return group;
}
