import * as THREE from 'three';
import type { Sector04MaterialLibrary } from '../../Sector_04_Faculty_Staff_Support/models/materials';

/**
 * Sector 05 Roads, Unobstructed Ambulance Drive Loop, Pedestrian Walkways,
 * Zone 2 Boundary Marker & Landscape Grove.
 * Seamless connection to Sector 04 along Main Campus Spine (z = 88).
 */
export function buildSector05Environment(mats: Sector04MaterialLibrary): {
  terrainGroup: THREE.Group;
  roadsGroup: THREE.Group;
  foliageGroup: THREE.Group;
} {
  const terrainGroup = new THREE.Group();
  terrainGroup.name = 'Sector_05_Terrain';

  // Seamless terrain matching Sector 04 elevation (y=0)
  const ground = new THREE.Mesh(
    new THREE.PlaneGeometry(1800, 1800),
    mats.terrainGrass,
  );
  ground.rotation.x = -Math.PI / 2;
  ground.position.set(-390, -0.02, 40);
  ground.receiveShadow = true;
  terrainGroup.add(ground);

  // Shared green courtyard between MSH-A & MSH-B
  const mshLawn = new THREE.Mesh(
    new THREE.BoxGeometry(52, 0.08, 30),
    mats.courtyardLawn,
  );
  mshLawn.position.set(-348, 0.04, -91);
  mshLawn.receiveShadow = true;
  terrainGroup.add(mshLawn);

  const roadsGroup = new THREE.Group();
  roadsGroup.name = 'Sector_05_Roads_And_Walkways';

  const addRoad = (x: number, z: number, len: number, width: number, rotY = 0) => {
    const seg = new THREE.Mesh(
      new THREE.BoxGeometry(len, 0.12, width),
      mats.asphaltRoad,
    );
    seg.position.set(x, 0.06, z);
    seg.rotation.y = rotY;
    seg.receiveShadow = true;
    roadsGroup.add(seg);
  };

  // Continuous Main Campus East–West Spine Road linking straight into Sector 04 (z = 88)
  addRoad(-372, 88, 290, 10.5, 0);

  // West Boulevard dividing Sector 05 from Sector 04
  addRoad(-264, 30, 360, 10.0, Math.PI / 2);

  // Service road to Workshop Sheds & Core Labs
  addRoad(-368, 188, 210, 8.2, 0);
  addRoad(-496, 56, 220, 8.2, Math.PI / 2);

  // Dedicated UNOBSTRUCTED Hospital Ambulance Drive Loop (east side Emergency portico → Spine z=88)
  const ambMat = new THREE.MeshStandardMaterial({
    color: 0x454950,
    roughness: 0.88,
  });
  const ambDrive = new THREE.Mesh(new THREE.BoxGeometry(9.0, 0.14, 92), ambMat);
  ambDrive.position.set(-306, 0.07, 46);
  ambDrive.receiveShadow = true;
  roadsGroup.add(ambDrive);

  // Red emergency edge stripe marking restricted ambulance lane
  const ambStripe = new THREE.Mesh(
    new THREE.PlaneGeometry(0.45, 86),
    new THREE.MeshBasicMaterial({ color: 0xc0322b }),
  );
  ambStripe.rotation.x = -Math.PI / 2;
  ambStripe.position.set(-302.1, 0.16, 46);
  roadsGroup.add(ambStripe);

  // Verified pedestrian walkways (matching Sector 05 A* walk graph exactly)
  const addWalk = (x: number, z: number, len: number, w: number, rotY = 0) => {
    const pad = new THREE.Mesh(
      new THREE.BoxGeometry(len, 0.1, w),
      mats.paverWarm,
    );
    pad.position.set(x, 0.05, z);
    pad.rotation.y = rotY;
    pad.receiveShadow = true;
    roadsGroup.add(pad);
  };

  addWalk(-388, -2, 232, 4.2, Math.PI / 2); // MSH → Hospital → Main Road → Core Labs
  addWalk(-352, 64, 38, 4.8, Math.PI / 2); // Hospital main south entrance → Spine
  addWalk(-392, 114, 32, 4.2, 0); // Core Labs north approach
  addWalk(-356, 114, 34, 4.2, Math.PI / 2); // Spine → Central Workshop
  addWalk(-328, 146, 42, 3.6, Math.PI / 2); // Workshop → Shed 02A & 02B

  // Subtle Zone 2 Sector 05 boundary hairline
  const pts = [
    new THREE.Vector3(-518, 0.2, -162),
    new THREE.Vector3(-272, 0.2, -162),
    new THREE.Vector3(-272, 0.2, 206),
    new THREE.Vector3(-518, 0.2, 206),
    new THREE.Vector3(-518, 0.2, -162),
  ];
  const border = new THREE.Line(
    new THREE.BufferGeometry().setFromPoints(pts),
    new THREE.LineDashedMaterial({
      color: 0x1e6c78,
      dashSize: 8,
      gapSize: 6,
      transparent: true,
      opacity: 0.55,
    }),
  );
  border.computeLineDistances();
  roadsGroup.add(border);

  // Instanced campus trees (strictly clear of ambulance lane & workshop loading bays!)
  const foliageGroup = new THREE.Group();
  foliageGroup.name = 'Sector_05_Landscaping';

  const treeCoords: Array<[number, number]> = [
    [-408, -124], [-408, -90], [-408, -56], [-408, -18], [-408, 16],
    [-312, -138], [-312, -104], [-312, -68], [-286, -120], [-286, -42],
    [-406, 74], [-438, 74], [-470, 74],
    [-486, 128], [-486, 162], [-446, 168], [-414, 168],
    [-286, 188], [-340, 202], [-398, 202], [-456, 202],
  ];

  const trunkGeo = new THREE.CylinderGeometry(0.28, 0.4, 3.6, 7);
  const canopyGeo = new THREE.DodecahedronGeometry(3.2, 1);
  const trunkInst = new THREE.InstancedMesh(trunkGeo, mats.trunkBark, treeCoords.length);
  const canopyInst = new THREE.InstancedMesh(canopyGeo, mats.foliageCanopy, treeCoords.length);
  trunkInst.castShadow = true;
  canopyInst.castShadow = true;

  const dummy = new THREE.Object3D();
  const color = new THREE.Color();
  const palette = [0x4c733d, 0x5d8247, 0x678a4e, 0x4f703b];

  treeCoords.forEach(([tx, tz], i) => {
    const s = 0.85 + (((i * 29) % 100) / 100) * 0.4;
    dummy.position.set(tx, 1.8 * s, tz);
    dummy.scale.set(s, s, s);
    dummy.updateMatrix();
    trunkInst.setMatrixAt(i, dummy.matrix);

    dummy.position.set(tx, 4.6 * s, tz);
    dummy.scale.set(s * 1.15, s * 0.72, s * 1.15);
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

  return { terrainGroup, roadsGroup, foliageGroup };
}
