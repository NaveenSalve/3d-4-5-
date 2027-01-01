import { useEffect } from 'react';
import * as THREE from 'three';
import { Sector01BuildingRecord } from './types';
import { Sector01MaterialSet } from './sector01Materials';
import { extrudeWorldPolygon, getPolygonEdges } from './geometryUtils';

/**
 * Research Centers Complex (RCC) — IITH-AC-005 (Phase 3 Upgraded)
 * OSM way/1110938613: 10-vertex faceted footprint (~54.3 m x 72.0 m, 3,103.6 sq.m)
 * Position preserved strictly at (57.94, 0, -250.51).
 *
 * Verified in JICA ODA schematic report:
 *  - Ground (4.0 m) + 1F (4.0 m) Mega Lab podium (heavy vibration-free nanotech/equipment)
 *  - 2F (4.5 m) + 3F (4.5 m) + 4F (4.5 m) Wet & Dry Labs
 *  - Total height above grade: 21.5 m (plus 0.5 m raised granite plinth = 22.0 m)
 *  - Fair-faced exposed RC concrete with modular vertical sun-shading fins & MEP louver screen
 *  - Adjacent OSM way/1215695221 ("Road to RCC") aligns with east arrival flank
 *
 * Speculative rooftop solar PV intentionally omitted per official verification rules.
 */
export function buildResearchCentre(
  mats: Sector01MaterialSet,
  record: Sector01BuildingRecord
): THREE.Group {
  const group = new THREE.Group();
  group.name = 'IITH_AC_005_ResearchCentre';
  group.userData = {
    buildingId: record.id,
    canonicalId: record.id,
    osmWayId: record.osmWayId,
    name: record.name,
    status: 'JICA_VERIFIED_RCC',
    phaseUpgraded: 'Phase3',
  };

  const ox = record.position.x;
  const oz = record.position.z;
  group.position.set(ox, 0, oz);

  const plinthH = 0.5;
  // Verified JICA floor-to-floor heights (above grade): 4.0 + 4.0 + 4.5 + 4.5 + 4.5 = 21.5 m
  const floorHeights = [4.0, 4.0, 4.5, 4.5, 4.5];
  const totalHeight = plinthH + floorHeights.reduce((a, b) => a + b, 0); // 22.0 m
  const edges = getPolygonEdges(record.polygon, ox, oz);

  // Raised Deccan granite apron preserving exact 10-vertex OSM footprint
  const plinthGeom = extrudeWorldPolygon(record.polygon, plinthH, 0, ox, oz, -0.6, 10, 0.04);
  const plinth = new THREE.Mesh(plinthGeom, mats.dryStone);
  plinth.name = 'ResCtr_GranitePlinth';
  plinth.receiveShadow = true;
  plinth.castShadow = true;
  group.add(plinth);

  const plinthCap = new THREE.Mesh(
    extrudeWorldPolygon(record.polygon, 0.1, plinthH - 0.08, ox, oz, -0.65, 10),
    mats.plazaGranite
  );
  plinthCap.name = 'ResCtr_PlinthCap';
  plinthCap.receiveShadow = true;
  group.add(plinthCap);

  // Fair-faced exposed concrete Mega Lab podium (G & 1F) + upper Wet/Dry Lab curtain-wall tiers (2F–4F)
  let yCursor = plinthH;
  floorHeights.forEach((fh, lvl) => {
    const isMegaLab = lvl <= 1;
    const spandrelH = isMegaLab ? 1.55 : 1.15;
    const dripH = 0.18;
    const glassInset = isMegaLab ? 0.68 : 0.48;

    // Concrete floor spandrel band
    const spandrelGeom = extrudeWorldPolygon(record.polygon, spandrelH, yCursor, ox, oz, 0, 10);
    const spandrel = new THREE.Mesh(
      spandrelGeom,
      isMegaLab ? mats.concreteLight : mats.concreteWhite
    );
    spandrel.name = `ResCtr_Spandrel_L${lvl + 1}`;
    spandrel.castShadow = true;
    spandrel.receiveShadow = true;
    group.add(spandrel);

    // Crisp horizontal slab drip / shadow-reveal band
    const dripGeom = extrudeWorldPolygon(record.polygon, dripH, yCursor + spandrelH - dripH, ox, oz, -0.14, 10);
    const drip = new THREE.Mesh(dripGeom, mats.concreteDark);
    drip.name = `ResCtr_SlabEdge_L${lvl + 1}`;
    drip.castShadow = true;
    group.add(drip);

    // Recessed glazing band with mullioned reflective curtain wall
    const glassGeom = extrudeWorldPolygon(
      record.polygon,
      fh - spandrelH,
      yCursor + spandrelH,
      ox,
      oz,
      glassInset,
      7
    );
    const glass = new THREE.Mesh(glassGeom, mats.glassCurtain);
    glass.name = `ResCtr_Glazing_L${lvl + 1}`;
    glass.receiveShadow = true;
    group.add(glass);

    // Dark anodized horizontal transom midway on upper Wet/Dry Labs
    if (!isMegaLab) {
      const transom = new THREE.Mesh(
        extrudeWorldPolygon(record.polygon, 0.14, yCursor + spandrelH + (fh - spandrelH) * 0.52, ox, oz, glassInset - 0.08, 10),
        mats.darkMetal
      );
      transom.name = `ResCtr_Transom_L${lvl + 1}`;
      group.add(transom);
    }

    yCursor += fh;
  });

  // Ground/1F Mega Lab heavy concrete structural piers & upper 2F–4F modular vertical brise-soleil fins
  const pierMatrices: THREE.Matrix4[] = [];
  const finMatrices: THREE.Matrix4[] = [];
  const mullionMatrices: THREE.Matrix4[] = [];
  const dummy = new THREE.Object3D();

  const megaH = floorHeights[0] + floorHeights[1]; // 8.0 m
  const upperH = floorHeights[2] + floorHeights[3] + floorHeights[4]; // 13.5 m

  for (const e of edges) {
    if (e.len < 4.0) continue;

    // Mega Lab perimeter structural piers (~5.2 m bay module)
    const pierCount = Math.max(1, Math.floor((e.len - 1.5) / 5.2));
    for (let k = 0; k <= pierCount; k++) {
      const t = (k + 0.5) / (pierCount + 1);
      const px = e.ax + (e.bx - e.ax) * t - e.nx * 0.18;
      const pz = e.az + (e.bz - e.az) * t - e.nz * 0.18;
      dummy.position.set(px, plinthH + megaH / 2, pz);
      dummy.rotation.set(0, e.angleY, 0);
      dummy.scale.set(1, 1, 1);
      dummy.updateMatrix();
      pierMatrices.push(dummy.matrix.clone());
    }

    // Upper Wet/Dry Lab vertical sun-shading brise-soleil fins (~2.6 m module)
    const finCount = Math.max(2, Math.floor((e.len - 1.2) / 2.6));
    for (let k = 0; k <= finCount; k++) {
      const t = (k + 0.5) / (finCount + 1);
      const px = e.ax + (e.bx - e.ax) * t - e.nx * 0.08;
      const pz = e.az + (e.bz - e.az) * t - e.nz * 0.08;
      dummy.position.set(px, plinthH + megaH + upperH / 2, pz);
      dummy.rotation.set(0, e.angleY, 0);
      dummy.scale.set(1, 1, 1);
      dummy.updateMatrix();
      finMatrices.push(dummy.matrix.clone());
    }

    // Subtle dark vertical mullions inside glazing line on long sides
    if (e.len > 10) {
      const mulCount = Math.max(2, Math.floor((e.len - 1.0) / 3.9));
      for (let k = 0; k <= mulCount; k++) {
        const t = (k + 0.5) / (mulCount + 1);
        const px = e.ax + (e.bx - e.ax) * t - e.nx * 0.48;
        const pz = e.az + (e.bz - e.az) * t - e.nz * 0.48;
        dummy.position.set(px, plinthH + (megaH + upperH) / 2, pz);
        dummy.rotation.set(0, e.angleY, 0);
        dummy.scale.set(1, 1, 1);
        dummy.updateMatrix();
        mullionMatrices.push(dummy.matrix.clone());
      }
    }
  }

  if (pierMatrices.length > 0) {
    const pierGeo = new THREE.BoxGeometry(0.68, megaH, 0.72);
    const piers = new THREE.InstancedMesh(pierGeo, mats.concreteLight, pierMatrices.length);
    piers.name = 'ResCtr_MegaLab_Piers';
    piers.castShadow = true;
    piers.receiveShadow = true;
    pierMatrices.forEach((m, i) => piers.setMatrixAt(i, m));
    piers.instanceMatrix.needsUpdate = true;
    group.add(piers);
  }

  if (finMatrices.length > 0) {
    const finGeo = new THREE.BoxGeometry(0.18, upperH - 0.2, 0.88);
    const fins = new THREE.InstancedMesh(finGeo, mats.concreteWhite, finMatrices.length);
    fins.name = 'ResCtr_WetDryLabs_BriseSoleilFins';
    fins.castShadow = true;
    fins.receiveShadow = true;
    finMatrices.forEach((m, i) => fins.setMatrixAt(i, m));
    fins.instanceMatrix.needsUpdate = true;
    group.add(fins);
  }

  if (mullionMatrices.length > 0) {
    const mulGeo = new THREE.BoxGeometry(0.1, megaH + upperH - 0.4, 0.14);
    const muls = new THREE.InstancedMesh(mulGeo, mats.darkMetal, mullionMatrices.length);
    muls.name = 'ResCtr_CurtainMullions';
    mullionMatrices.forEach((m, i) => muls.setMatrixAt(i, m));
    muls.instanceMatrix.needsUpdate = true;
    group.add(muls);
  }

  // Deep overhanging crown fascia, parapet & recessed flat roof membrane (NO speculative solar PV)
  const roofFascia = new THREE.Mesh(
    extrudeWorldPolygon(record.polygon, 0.92, totalHeight, ox, oz, -0.32, 10),
    mats.concreteLight
  );
  roofFascia.name = 'ResCtr_RoofCrownFascia';
  roofFascia.castShadow = true;
  roofFascia.receiveShadow = true;
  group.add(roofFascia);

  const roofRecess = new THREE.Mesh(
    extrudeWorldPolygon(record.polygon, 0.22, totalHeight + 0.52, ox, oz, 1.35, 12),
    mats.concreteDark
  );
  roofRecess.name = 'ResCtr_RoofMembrane';
  roofRecess.receiveShadow = true;
  group.add(roofRecess);

  const coping = new THREE.Mesh(
    extrudeWorldPolygon(record.polygon, 0.22, totalHeight + 0.92, ox, oz, -0.18, 10),
    mats.darkMetal
  );
  coping.name = 'ResCtr_ParapetCoping';
  group.add(coping);

  // Restrained JICA-documented rooftop MEP louver screen enclosure (fume-hood exhaust & AHU plant)
  const mechBase = new THREE.Mesh(new THREE.BoxGeometry(17.5, 2.8, 20.5), mats.concreteDark);
  mechBase.name = 'ResCtr_MEP_LouverCore';
  mechBase.position.set(0, totalHeight + 2.1, -3.5);
  mechBase.castShadow = true;
  mechBase.receiveShadow = true;
  group.add(mechBase);

  // Louver band accent wrapping the MEP enclosure
  const mechSlatCount = 5;
  for (let i = 0; i < mechSlatCount; i++) {
    const slat = new THREE.Mesh(new THREE.BoxGeometry(17.9, 0.14, 20.9), mats.darkMetal);
    slat.position.set(0, totalHeight + 1.15 + i * 0.48, -3.5);
    group.add(slat);
  }

  // Twin low-profile lab exhaust ducts inside MEP screen
  [-4.2, 4.2].forEach((ex, i) => {
    const duct = new THREE.Mesh(
      new THREE.CylinderGeometry(0.65, 0.72, 1.6, 10),
      mats.brushedSteel
    );
    duct.name = `ResCtr_LabExhaust_${i + 1}`;
    duct.position.set(ex, totalHeight + 4.3, -5.5);
    duct.castShadow = true;
    group.add(duct);
  });

  // Upgraded east arrival canopy & granite approach steps aligned toward verified OSM 'Road to RCC' (way/1215695221)
  const rccCanopy = new THREE.Mesh(new THREE.BoxGeometry(5.8, 0.42, 13.0), mats.concreteWhite);
  rccCanopy.name = 'ResCtr_RoadToRCC_EntryCanopy';
  rccCanopy.position.set(27.8, 4.25, 2.5);
  rccCanopy.castShadow = true;
  rccCanopy.receiveShadow = true;
  group.add(rccCanopy);

  const canopyEdge = new THREE.Mesh(new THREE.BoxGeometry(5.95, 0.14, 13.15), mats.darkMetal);
  canopyEdge.position.set(27.8, 4.48, 2.5);
  group.add(canopyEdge);

  const canopySoffit = new THREE.Mesh(new THREE.BoxGeometry(5.2, 0.08, 12.2), mats.woodDeck);
  canopySoffit.position.set(27.8, 4.02, 2.5);
  group.add(canopySoffit);

  [-5.2, 5.2].forEach((cz) => {
    const col = new THREE.Mesh(new THREE.CylinderGeometry(0.24, 0.28, 4.05, 10), mats.darkMetal);
    col.position.set(30.1, 2.025, 2.5 + cz);
    col.castShadow = true;
    group.add(col);
  });

  // Granite approach steps leading cleanly up to east plinth
  [0, 1, 2].forEach((s) => {
    const step = new THREE.Mesh(
      new THREE.BoxGeometry(0.65, 0.16 * (s + 1), 10.6),
      mats.plazaGranite
    );
    step.position.set(30.8 - s * 0.55, 0.08 * (s + 1), 2.5);
    step.receiveShadow = true;
    group.add(step);
  });

  return group;
}

export function ResearchCentre({
  parent,
  materials,
  record,
}: {
  parent: THREE.Group | null;
  materials: Sector01MaterialSet | null;
  record: Sector01BuildingRecord;
}) {
  useEffect(() => {
    if (!parent || !materials) return;
    const obj = buildResearchCentre(materials, record);
    parent.add(obj);
    return () => {
      parent.remove(obj);
      obj.traverse((child) => {
        if ((child as THREE.Mesh).isMesh) {
          (child as THREE.Mesh).geometry?.dispose();
        }
      });
    };
  }, [parent, materials, record]);
  return null;
}
