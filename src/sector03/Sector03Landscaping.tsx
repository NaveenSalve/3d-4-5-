import * as THREE from 'three';
import type { Sector03Materials } from './sector03Materials';

export function buildSector03Landscaping(mats: Sector03Materials): THREE.Group {
  const g = new THREE.Group();
  g.name = 'Sector03_Landscaping_And_Terrain';

  // Broad continuous Deccan Plateau ground plane so nothing floats in a void
  const ground = new THREE.Mesh(new THREE.PlaneGeometry(3400, 3400), mats.groundBase);
  ground.rotation.x = -Math.PI / 2;
  ground.position.set(60, -0.02, -380);
  ground.receiveShadow = true;
  g.add(ground);

  // Lawn aprons framing SNCC, OAT, Old Sports Ground, and TRP
  const lawns: Array<[number, number, number, number]> = [
    [60, -1085, 420, 260],
    [495, -530, 220, 240],
    [-392, 366, 160, 120],
  ];
  for (const [lx, lz, lw, ld] of lawns) {
    const lawn = new THREE.Mesh(new THREE.PlaneGeometry(lw, ld), mats.turfNatural);
    lawn.rotation.x = -Math.PI / 2;
    lawn.position.set(lx, 0.005, lz);
    lawn.receiveShadow = true;
    g.add(lawn);
  }

  // Deterministic InstancedMesh tree groves around perimeters (strictly clear of buildings/tracks/pitches)
  const treeCoords: Array<[number, number, number]> = [];
  const addLine = (x1: number, z1: number, x2: number, z2: number, n: number) => {
    for (let i = 0; i < n; i++) {
      const t = n === 1 ? 0.5 : i / (n - 1);
      const jitter = ((i * 37) % 10 - 5) * 0.45;
      treeCoords.push([x1 + (x2 - x1) * t + jitter, z1 + (z2 - z1) * t - jitter, 0.85 + ((i * 19) % 5) * 0.1]);
    }
  };

  addLine(-125, -1185, 160, -1215, 12);
  addLine(-125, -1170, -125, -960, 9);
  addLine(-110, -955, 160, -955, 10);
  addLine(385, -650, 600, -650, 8);
  addLine(602, -620, 602, -415, 9);
  addLine(382, -405, 575, -405, 8);
  addLine(-468, 315, -315, 315, 7);
  addLine(-468, 428, -325, 428, 7);
  addLine(-472, 330, -472, 420, 5);
  addLine(465, -1330, 465, -980, 12);

  const trunkGeo = new THREE.CylinderGeometry(0.32, 0.48, 3.8, 6);
  const canopyGeo = new THREE.IcosahedronGeometry(3.4, 1);
  const trunks = new THREE.InstancedMesh(trunkGeo, mats.treeTrunk, treeCoords.length);
  trunks.name = 'S03_Tree_Trunks';
  trunks.castShadow = true;

  // 4 dedicated natural-green materials so GLB/Blender preserves shade variation without instanceColor
  const shadeHexes = [0x426836, 0x4f7a40, 0x5c8547, 0x3b5c30];
  const shadeMats = shadeHexes.map((hex, idx) =>
    new THREE.MeshStandardMaterial({
      name: `S03_Tree_Foliage_Shade_${idx + 1}`,
      color: hex,
      roughness: 0.88,
      metalness: 0.0,
    }),
  );
  const buckets: Array<Array<{ x: number; y: number; z: number; sc: number; rot: number }>> = [[], [], [], []];

  const dummy = new THREE.Object3D();
  treeCoords.forEach(([tx, tz, sc], i) => {
    const rot = i * 1.1;
    dummy.position.set(tx, 1.9 * sc, tz);
    dummy.scale.set(sc, sc, sc);
    dummy.rotation.set(0, rot, 0);
    dummy.updateMatrix();
    trunks.setMatrixAt(i, dummy.matrix);

    buckets[i % shadeMats.length].push({ x: tx, y: 5.2 * sc, z: tz, sc, rot });
  });
  trunks.instanceMatrix.needsUpdate = true;
  trunks.computeBoundingSphere();
  g.add(trunks);

  buckets.forEach((items, sIdx) => {
    if (items.length === 0) return;
    const mesh = new THREE.InstancedMesh(canopyGeo, shadeMats[sIdx], items.length);
    mesh.name = `S03_Tree_Foliage_Shade_${sIdx + 1}`;
    mesh.castShadow = true;
    mesh.receiveShadow = true;
    items.forEach((it, j) => {
      dummy.position.set(it.x, it.y, it.z);
      dummy.rotation.set(0, it.rot, 0);
      dummy.scale.set(it.sc * 1.1, it.sc * 0.9, it.sc * 1.05);
      dummy.updateMatrix();
      mesh.setMatrixAt(j, dummy.matrix);
    });
    mesh.instanceMatrix.needsUpdate = true;
    mesh.computeBoundingSphere();
    g.add(mesh);
  });

  return g;
}
