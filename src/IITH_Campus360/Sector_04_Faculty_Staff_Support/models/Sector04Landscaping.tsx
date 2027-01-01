import * as THREE from 'three';
import type { Sector04MaterialLibrary } from './materials';

/**
 * Sector 04 Deccan Campus Terrain, Instanced Multi-Part Trees & Streetlights
 * Zero overlapping trees on buildings or roadbeds — placed strictly along
 * avenue verges, residential greens, and courtyard buffers.
 */
export function buildSector04Landscaping(
  mats: Sector04MaterialLibrary,
): { terrainGroup: THREE.Group; foliageGroup: THREE.Group } {
  const terrainGroup = new THREE.Group();
  terrainGroup.name = 'Sector_04_Terrain';

  // Extended seamless outdoor terrain fading into horizon fog (no boxed floating island)
  const ground = new THREE.Mesh(
    new THREE.PlaneGeometry(1800, 1800),
    mats.terrainGrass,
  );
  ground.rotation.x = -Math.PI / 2;
  ground.position.y = 0;
  ground.receiveShadow = true;
  terrainGroup.add(ground);

  // Lush manicured residential lawn between Faculty Towers & Staff Towers
  const lawns = [
    { x: -66, z: 4, w: 122, d: 34 },
    { x: -158, z: -128, w: 54, d: 60 },
    { x: 18, z: -178, w: 46, d: 36 },
    { x: 18, z: 188, w: 60, d: 44 },
    { x: 224, z: 188, w: 42, d: 52 },
  ];
  lawns.forEach((l) => {
    const patch = new THREE.Mesh(
      new THREE.BoxGeometry(l.w, 0.06, l.d),
      mats.courtyardLawn,
    );
    patch.position.set(l.x, 0.03, l.z);
    patch.receiveShadow = true;
    terrainGroup.add(patch);
  });

  // Instanced multi-part trees (trunk + layered canopy crown with per-instance color & scale variation)
  const foliageGroup = new THREE.Group();
  foliageGroup.name = 'Sector_04_Landscaping';

  const treeCoords: Array<[number, number]> = [
    // IGH northern & western avenue buffer
    [-124, -182], [-108, -198], [-84, -206], [-56, -206], [-28, -206], [4, -198],
    [-132, -158], [-132, -138], [-118, -118], [-92, -118], [-28, -118], [4, -120],
    // Along North–South Avenue (east/west verges)
    [45, -186], [45, -154], [45, -124], [45, -92], [45, -14], [45, 18], [45, 48],
    [68, -166], [68, -134], [68, 4], [68, 34], [68, 122], [68, 162], [68, 202],
    // Faculty–Staff Central Residential Green
    [-126, 2], [-104, 10], [-82, -2], [-50, 8], [-24, -4], [-4, 10],
    [-112, -12], [-34, -12], [-112, 22], [-18, 22],
    // East–West Central Spine Avenue
    [-136, 76], [-114, 76], [-86, 76], [-54, 76], [-20, 76], [12, 76],
    [98, 74], [126, 74], [156, 74], [186, 74], [214, 74], [244, 74],
    [-136, 100], [-102, 100], [-68, 100], [-30, 100], [10, 100],
    // Dividing buffer trees between TRP and TIP
    [98, 130], [124, 130], [158, 130], [182, 130],
    // Outer natural campus perimeter grove (soft horizon framing)
    [-234, -120], [-238, -78], [-242, -24], [-236, 36], [-238, 108], [-232, 168],
    [264, -92], [268, -32], [266, 28], [262, 148], [258, 202],
    [168, -126], [134, -134], [92, -126],
  ];

  const trunkGeo = new THREE.CylinderGeometry(0.28, 0.42, 3.8, 7);
  const canopyGeo = new THREE.DodecahedronGeometry(3.4, 1);

  const trunkInst = new THREE.InstancedMesh(trunkGeo, mats.trunkBark, treeCoords.length);
  const canopyInst = new THREE.InstancedMesh(canopyGeo, mats.foliageCanopy, treeCoords.length);
  trunkInst.castShadow = true;
  canopyInst.castShadow = true;
  canopyInst.receiveShadow = true;

  const dummy = new THREE.Object3D();
  const color = new THREE.Color();
  const palette = [0x4f753e, 0x5d8247, 0x678a4e, 0x4b6b3a, 0x6e8d52];

  treeCoords.forEach(([tx, tz], i) => {
    const s = 0.85 + (((i * 37) % 100) / 100) * 0.45; // ±20% natural scale variation
    const rot = ((i * 73) % 360) * (Math.PI / 180);

    dummy.position.set(tx, 1.9 * s, tz);
    dummy.rotation.set(0, rot, 0);
    dummy.scale.set(s, s, s);
    dummy.updateMatrix();
    trunkInst.setMatrixAt(i, dummy.matrix);

    dummy.position.set(tx, 4.9 * s, tz);
    dummy.scale.set(s * 1.18, s * 0.72, s * 1.18);
    dummy.updateMatrix();
    canopyInst.setMatrixAt(i, dummy.matrix);

    color.setHex(palette[i % palette.length]);
    canopyInst.setColorAt(i, color);
  });
  trunkInst.instanceMatrix.needsUpdate = true;
  trunkInst.computeBoundingSphere();
  canopyInst.instanceMatrix.needsUpdate = true;
  if (canopyInst.instanceColor) canopyInst.instanceColor.needsUpdate = true;
  canopyInst.computeBoundingSphere();

  foliageGroup.add(trunkInst, canopyInst);

  // Avenue streetlights along major spine & north–south avenue (instanced)
  const poleCoords: Array<[number, number]> = [
    [-120, 81], [-80, 81], [-40, 81], [0, 81], [34, 81],
    [82, 81], [122, 81], [162, 81], [202, 81],
    [49, -120], [49, -70], [49, -20], [49, 30], [49, 130], [49, 180],
  ];
  const poleGeo = new THREE.CylinderGeometry(0.1, 0.14, 7.2, 6);
  const armGeo = new THREE.BoxGeometry(1.4, 0.18, 0.45);
  const poleInst = new THREE.InstancedMesh(poleGeo, mats.mullionDark, poleCoords.length);
  const armInst = new THREE.InstancedMesh(armGeo, mats.concreteSlabLight, poleCoords.length);
  poleCoords.forEach(([px, pz], i) => {
    dummy.position.set(px, 3.6, pz);
    dummy.rotation.set(0, 0, 0);
    dummy.scale.set(1, 1, 1);
    dummy.updateMatrix();
    poleInst.setMatrixAt(i, dummy.matrix);

    dummy.position.set(px + 0.55, 7.15, pz);
    dummy.updateMatrix();
    armInst.setMatrixAt(i, dummy.matrix);
  });
  poleInst.instanceMatrix.needsUpdate = true;
  poleInst.computeBoundingSphere();
  armInst.instanceMatrix.needsUpdate = true;
  armInst.computeBoundingSphere();
  foliageGroup.add(poleInst, armInst);

  return { terrainGroup, foliageGroup };
}
