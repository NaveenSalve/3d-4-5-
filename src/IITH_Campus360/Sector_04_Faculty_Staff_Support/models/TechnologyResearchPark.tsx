import * as THREE from 'three';
import { attachBuildingHitProxy, type Sector04MaterialLibrary } from './materials';

/**
 * Technology Research Park — TRP (IITH-SUP-TRP-001)
 * Official TRP brochure & architectural specification:
 * - ~150,000 sq.ft., 11 interconnected blocks/towers of varying levels (G+2 to G+4)
 * - 0.6–1.5 m cantilevered concrete slabs + exposed concrete & curtain-wall glazing
 * - Central courtyard crowned by a sculptural tensile fabric canopy
 * - Facility metadata records: 27 dry labs, 20 wet labs, 2 seminar rooms, 2 admin offices, 15 conference rooms
 */
export function buildTechnologyResearchPark(
  mats: Sector04MaterialLibrary,
): THREE.Group {
  const group = new THREE.Group();
  group.name = 'IITH-SUP-TRP-001';
  group.userData = { buildingId: 'IITH-SUP-TRP-001' };

  // Landscaped forecourt & concrete plinth
  const plinth = new THREE.Mesh(
    new THREE.BoxGeometry(98, 0.5, 70),
    mats.paverStone,
  );
  plinth.position.set(0, 0.25, 0);
  plinth.receiveShadow = true;
  group.add(plinth);
  const baseY = 0.5;

  // Central courtyard paved garden pad
  const court = new THREE.Mesh(
    new THREE.BoxGeometry(36, 0.14, 24),
    mats.paverWarm,
  );
  court.position.set(0, baseY + 0.07, 0);
  court.receiveShadow = true;
  group.add(court);

  // Sculptural tensile fabric canopy spanning central courtyard
  const canopyPts = [
    new THREE.Vector3(-15, 0, -9),
    new THREE.Vector3(15, 0, -9),
    new THREE.Vector3(15, 0, 9),
    new THREE.Vector3(-15, 0, 9),
  ];
  canopyPts.forEach((p) => {
    const mast = new THREE.Mesh(
      new THREE.CylinderGeometry(0.18, 0.28, 12.2, 8),
      mats.steelBrushed,
    );
    mast.position.set(p.x, baseY + 6.1, p.z);
    mast.castShadow = true;
    group.add(mast);
  });

  // Curved hyperbolic-paraboloid inspired tensile sail mesh
  const sailGeo = new THREE.PlaneGeometry(31, 19, 12, 8);
  const posAttr = sailGeo.attributes.position;
  for (let i = 0; i < posAttr.count; i++) {
    const u = posAttr.getX(i) / 15.5;
    const v = posAttr.getY(i) / 9.5;
    const sag = -1.6 * (1 - u * u) * (1 - v * v) + 0.9 * (u * v);
    posAttr.setZ(i, sag);
  }
  sailGeo.computeVertexNormals();
  const sail = new THREE.Mesh(sailGeo, mats.tensileFabric);
  sail.rotation.x = -Math.PI / 2;
  sail.position.set(0, baseY + 11.4, 0);
  sail.castShadow = true;
  sail.receiveShadow = true;
  group.add(sail);

  // Helper to build one articulated TRP tower block with cantilevered slabs
  const addTrpBlock = (x: number, z: number, w: number, d: number, floors: number) => {
    const fh = 3.8;
    const h = floors * fh;

    const core = new THREE.Mesh(
      new THREE.BoxGeometry(w - 1.2, h, d - 1.2),
      mats.glassFacade,
    );
    core.position.set(x, baseY + h / 2, z);
    core.castShadow = true;
    core.receiveShadow = true;
    group.add(core);

    // Corner concrete shear pilasters
    [-w / 2 + 0.9, w / 2 - 0.9].forEach((cx) => {
      [-d / 2 + 0.9, d / 2 - 0.9].forEach((cz) => {
        const pil = new THREE.Mesh(
          new THREE.BoxGeometry(1.8, h + 0.6, 1.8),
          mats.concreteExposed,
        );
        pil.position.set(x + cx, baseY + (h + 0.6) / 2, z + cz);
        pil.castShadow = true;
        group.add(pil);
      });
    });

    // Cantilevered horizontal floor slabs (0.6–1.5 m overhang)
    for (let f = 1; f <= floors; f++) {
      const overhang = f === floors ? 2.4 : 1.5;
      const slab = new THREE.Mesh(
        new THREE.BoxGeometry(w + overhang, 0.36, d + overhang),
        f === floors ? mats.concreteSlabLight : mats.plasterWarm,
      );
      slab.position.set(x, baseY + f * fh, z);
      slab.castShadow = true;
      slab.receiveShadow = true;
      group.add(slab);
    }

    // Subtle rooftop equipment penthouse on taller blocks
    if (floors >= 4) {
      const mech = new THREE.Mesh(
        new THREE.BoxGeometry(w * 0.38, 1.8, d * 0.38),
        mats.concreteDark,
      );
      mech.position.set(x, baseY + h + 0.9, z);
      group.add(mech);
    }
  };

  // 11 interconnected blocks forming the TRP perimeter around the tensile courtyard
  const blocks = [
    { x: -34, z: -20, w: 20, d: 18, f: 5 },
    { x: -12, z: -22, w: 18, d: 16, f: 4 },
    { x: 10, z: -22, w: 18, d: 16, f: 5 },
    { x: 34, z: -20, w: 20, d: 18, f: 4 },
    { x: -36, z: 0, w: 16, d: 18, f: 3 },
    { x: 36, z: 0, w: 16, d: 18, f: 4 },
    { x: -34, z: 20, w: 20, d: 18, f: 4 },
    { x: -12, z: 22, w: 18, d: 16, f: 3 },
    { x: 10, z: 22, w: 18, d: 16, f: 4 },
    { x: 34, z: 20, w: 20, d: 18, f: 5 },
    { x: 0, z: -22, w: 10, d: 12, f: 3 }, // North glazed link tower
  ];
  blocks.forEach((b) => addTrpBlock(b.x, b.z, b.w, b.d, b.f));

  // Glass-and-steel main entrance canopy facing Isthara Circle (West side)
  const canopy = new THREE.Mesh(
    new THREE.BoxGeometry(9.5, 0.38, 18),
    mats.roofSkylight,
  );
  canopy.position.set(-48.2, baseY + 4.9, 0);
  canopy.castShadow = true;
  group.add(canopy);
  [-4.2, 4.2].forEach((cz) => {
    const beam = new THREE.Mesh(
      new THREE.BoxGeometry(10, 0.45, 0.45),
      mats.mullionDark,
    );
    beam.position.set(-48.2, baseY + 4.9, cz);
    group.add(beam);
  });

  attachBuildingHitProxy(group, 'IITH-SUP-TRP-001', 100, 22, 72);
  return group;
}

/**
 * Isthara Food Court (IITH-SUP-IST-001) — Spatial Reference Landmark
 * Positioned immediately east of TRP to anchor official campus map topology.
 */
export function buildIstharaFoodCourt(
  mats: Sector04MaterialLibrary,
): THREE.Group {
  const group = new THREE.Group();
  group.name = 'IITH-SUP-IST-001';
  group.userData = { buildingId: 'IITH-SUP-IST-001' };

  const deck = new THREE.Mesh(
    new THREE.BoxGeometry(40, 0.38, 26),
    mats.paverWarm,
  );
  deck.position.set(0, 0.19, 0);
  deck.receiveShadow = true;
  group.add(deck);

  // Two open-sided vendor kiosks + pitched canopy roof
  [-9, 9].forEach((kx, i) => {
    const kiosk = new THREE.Mesh(
      new THREE.BoxGeometry(14, 3.6, 12),
      i === 0 ? mats.terracottaFin : mats.plasterCream,
    );
    kiosk.position.set(kx, 0.38 + 1.8, -2.5);
    kiosk.castShadow = true;
    group.add(kiosk);

    const glass = new THREE.Mesh(
      new THREE.BoxGeometry(12, 2.1, 0.35),
      mats.glassDark,
    );
    glass.position.set(kx, 0.38 + 1.6, 3.55);
    group.add(glass);
  });

  const roof = new THREE.Mesh(
    new THREE.BoxGeometry(36, 0.45, 22),
    mats.roofMetal,
  );
  roof.position.set(0, 5.2, 0);
  roof.rotation.x = 0.08;
  roof.castShadow = true;
  group.add(roof);

  // Perimeter slender steel columns
  for (let x = -16; x <= 16; x += 8) {
    [-9.5, 9.5].forEach((z) => {
      const col = new THREE.Mesh(
        new THREE.CylinderGeometry(0.16, 0.18, 4.9, 6),
        mats.mullionDark,
      );
      col.position.set(x, 0.38 + 2.45, z);
      group.add(col);
    });
  }

  attachBuildingHitProxy(group, 'IITH-SUP-IST-001', 40, 7.2, 26);
  return group;
}
