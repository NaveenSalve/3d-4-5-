import * as THREE from 'three';
import type { Sector04MaterialLibrary } from './materials';

/**
 * Sector 04 Pedestrian Plazas, Approaches, Walkways & Street Infrastructure
 */
export function buildSector04Pathways(mats: Sector04MaterialLibrary): THREE.Group {
  const group = new THREE.Group();
  group.name = 'Sector_04_Pathways';

  const padY = 0.09;

  const addPlaza = (
    x: number,
    z: number,
    w: number,
    d: number,
    warm = false,
  ) => {
    const mesh = new THREE.Mesh(
      new THREE.BoxGeometry(w, padY, d),
      warm ? mats.paverWarm : mats.paverStone,
    );
    mesh.position.set(x, padY / 2, z);
    mesh.receiveShadow = true;
    group.add(mesh);
  };

  // IGH South ceremonial approach plaza
  addPlaza(-60, -124, 54, 18, true);

  // Faculty Tower triad central green promenade & pedestrian walkways
  addPlaza(-62, -16, 140, 12, false);
  addPlaza(-62, -78, 136, 10, false);

  // Faculty → Convention Centre east–west pedestrian link
  addPlaza(32, -48, 42, 10, true);
  // Convention Centre west welcome plaza
  addPlaza(52, -48, 22, 54, true);

  // Staff Tower walkway & connection north to Faculty Towers
  addPlaza(-66, 48, 104, 10, false);
  addPlaza(-66, 16, 8, 62, false);

  // TRP entrance plaza facing Isthara Circle
  addPlaza(84, 92, 26, 36, true);

  // TIP entrance forecourt & north pedestrian spine
  addPlaza(146, 152, 58, 14, true);

  // School & PG Labs connecting walkways
  addPlaza(-106, 148, 68, 8, false);
  addPlaza(-44, 114, 8, 44, false);

  // Campus boundary hairline marker (subtle visual indication of Tender Zone 1)
  const pts = [
    new THREE.Vector3(-232, 0.2, -214),
    new THREE.Vector3(258, 0.2, -214),
    new THREE.Vector3(258, 0.2, 246),
    new THREE.Vector3(-232, 0.2, 246),
    new THREE.Vector3(-232, 0.2, -214),
  ];
  const lineGeo = new THREE.BufferGeometry().setFromPoints(pts);
  const lineMat = new THREE.LineDashedMaterial({
    color: 0x4b6375,
    dashSize: 8,
    gapSize: 6,
    transparent: true,
    opacity: 0.5,
  });
  const borderLine = new THREE.Line(lineGeo, lineMat);
  borderLine.computeLineDistances();
  borderLine.name = 'Sector_04_Zone1_Boundary';
  group.add(borderLine);

  return group;
}
