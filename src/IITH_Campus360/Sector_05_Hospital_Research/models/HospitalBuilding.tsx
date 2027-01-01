import * as THREE from 'three';
import {
  attachBuildingHitProxy,
  type Sector04MaterialLibrary,
} from '../../Sector_04_Faculty_Staff_Support/models/materials';

/**
 * IIT Hyderabad Hospital Building (IITH-HR-HOSP-001)
 * 2-storey (G+1) 24×7 campus healthcare facility:
 * - Ground floor: Emergency/Casualty, Diagnostics (Lab/X-Ray/Ultrasound),
 *   Physiotherapy, Speciality Clinics, Homeopathy, Ophthalmology, Apollo Pharmacy
 * - First floor: General, Dental, Paediatric & Pulmonology OPD, ECG
 * - Separate unobstructed East Emergency / Ambulance Portico (BLS & ICU bays)
 * - Separate South Pedestrian Main Entrance Canopy
 */
export function buildHospitalBuilding(
  mats: Sector04MaterialLibrary,
): THREE.Group {
  const group = new THREE.Group();
  group.name = 'IITH-HR-HOSP-001';
  group.userData = { buildingId: 'IITH-HR-HOSP-001' };

  const w = 56;
  const d = 36;
  const baseY = 0.45;
  const fh = 4.2;

  const medicalTeal = new THREE.MeshStandardMaterial({
    color: 0x1e6c78,
    roughness: 0.46,
    metalness: 0.14,
  });
  const emergencyRed = new THREE.MeshStandardMaterial({
    color: 0xc0322b,
    roughness: 0.48,
    metalness: 0.08,
  });
  const ambulanceWhite = new THREE.MeshStandardMaterial({
    color: 0xf6f6f4,
    roughness: 0.35,
    metalness: 0.15,
  });

  // Raised clinical plinth
  const plinth = new THREE.Mesh(
    new THREE.BoxGeometry(w + 6, baseY, d + 6),
    mats.paverStone,
  );
  plinth.position.set(0, baseY / 2, 0);
  plinth.receiveShadow = true;
  group.add(plinth);

  // Ground floor main massing (Casualty, Diagnostics, Clinics, Pharmacy)
  const gFloor = new THREE.Mesh(
    new THREE.BoxGeometry(w, fh, d),
    mats.plasterCream,
  );
  gFloor.position.set(0, baseY + fh / 2, 0);
  gFloor.castShadow = true;
  gFloor.receiveShadow = true;
  group.add(gFloor);

  // First floor slightly cantilevered OPD volume
  const fFloor = new THREE.Mesh(
    new THREE.BoxGeometry(w + 1.2, fh, d + 1.2),
    mats.concreteSlabLight,
  );
  fFloor.position.set(0, baseY + fh + fh / 2, 0);
  fFloor.castShadow = true;
  fFloor.receiveShadow = true;
  group.add(fFloor);

  // Continuous horizontal shading slabs & dark clinical ribbon windows
  [0, 1].forEach((lvl) => {
    const fy = baseY + lvl * fh;
    const band = new THREE.Mesh(
      new THREE.BoxGeometry(w + (lvl === 1 ? 1.45 : 0.25), 1.65, d + (lvl === 1 ? 1.45 : 0.25)),
      mats.glassFacade,
    );
    band.position.set(0, fy + 2.3, 0);
    group.add(band);

    const eave = new THREE.Mesh(
      new THREE.BoxGeometry(w + 3.2, 0.36, d + 3.2),
      mats.concreteSlabLight,
    );
    eave.position.set(0, fy + fh, 0);
    eave.castShadow = true;
    group.add(eave);
  });

  // Vertical clinical louver accent fins along south facade
  for (let fx = -w / 2 + 5; fx <= w / 2 - 5; fx += 6.5) {
    const fin = new THREE.Mesh(
      new THREE.BoxGeometry(0.42, fh * 2 + 0.4, 0.9),
      medicalTeal,
    );
    fin.position.set(fx, baseY + fh, d / 2 + 0.9);
    group.add(fin);
  }

  // Rooftop parapet & solar array
  const roofY = baseY + fh * 2;
  const parapet = new THREE.Mesh(
    new THREE.BoxGeometry(w + 2.0, 1.0, d + 2.0),
    mats.plasterCream,
  );
  parapet.position.set(0, roofY + 0.5, 0);
  group.add(parapet);

  const hvac = new THREE.Mesh(
    new THREE.BoxGeometry(12, 1.8, 7),
    mats.concreteDark,
  );
  hvac.position.set(-14, roofY + 1.2, -6);
  group.add(hvac);

  const solar = new THREE.Mesh(
    new THREE.BoxGeometry(24, 0.16, 12),
    mats.solarPanel,
  );
  solar.position.set(10, roofY + 1.35, -4);
  solar.rotation.x = 0.16;
  group.add(solar);

  // South Main Pedestrian Entrance Portico (OPD / Apollo Pharmacy access)
  const mainCanopy = new THREE.Mesh(
    new THREE.BoxGeometry(16, 0.5, 7.5),
    medicalTeal,
  );
  mainCanopy.position.set(0, baseY + 4.35, d / 2 + 3.6);
  mainCanopy.castShadow = true;
  group.add(mainCanopy);

  [-6.5, 6.5].forEach((cx) => {
    const col = new THREE.Mesh(
      new THREE.CylinderGeometry(0.24, 0.28, 4.35, 8),
      mats.steelBrushed,
    );
    col.position.set(cx, baseY + 2.175, d / 2 + 6.5);
    group.add(col);
  });

  // East Emergency / Casualty Portico & Unobstructed Ambulance Drop-off Bay
  const erCanopy = new THREE.Mesh(
    new THREE.BoxGeometry(9.5, 0.55, 13.5),
    emergencyRed,
  );
  erCanopy.position.set(w / 2 + 4.5, baseY + 4.4, 0);
  erCanopy.castShadow = true;
  group.add(erCanopy);

  [-5.2, 5.2].forEach((cz) => {
    const col = new THREE.Mesh(
      new THREE.BoxGeometry(0.5, 4.4, 0.5),
      mats.concreteSlabLight,
    );
    col.position.set(w / 2 + 8.4, baseY + 2.2, cz);
    group.add(col);
  });

  // Minimalist medical cross emblem on Emergency fascia
  const crossV = new THREE.Mesh(new THREE.BoxGeometry(0.32, 1.8, 0.5), ambulanceWhite);
  crossV.position.set(w / 2 + 9.3, baseY + 4.4, 0);
  const crossH = new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.5, 1.8), ambulanceWhite);
  crossH.position.set(w / 2 + 9.3, baseY + 4.4, 0);
  group.add(crossV, crossH);

  // Parked stylized BLS Ambulance at Emergency bay
  const ambBody = new THREE.Mesh(
    new THREE.BoxGeometry(2.3, 2.2, 5.2),
    ambulanceWhite,
  );
  ambBody.position.set(w / 2 + 5.8, baseY + 1.4, -2.5);
  ambBody.castShadow = true;
  const ambStripe = new THREE.Mesh(
    new THREE.BoxGeometry(2.36, 0.35, 5.24),
    emergencyRed,
  );
  ambStripe.position.set(w / 2 + 5.8, baseY + 1.5, -2.5);
  group.add(ambBody, ambStripe);

  attachBuildingHitProxy(group, 'IITH-HR-HOSP-001', w + 12, 11.2, d + 10);
  return group;
}
