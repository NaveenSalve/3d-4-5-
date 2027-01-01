export interface BuildingPOI {
  id: string;
  name: string;
  category: string;
  floor: string;
  description: string;
}

export interface BuildingRecord {
  id: string;
  name: string;
  shortName: string;
  category:
    | 'faculty_housing'
    | 'staff_housing'
    | 'guest_house'
    | 'convention'
    | 'research_park'
    | 'innovation_park'
    | 'education'
    | 'labs'
    | 'support_shed'
    | 'landmark';
  zone: string;
  position: { x: number; z: number };
  wgs84: { lat: number; lon: number };
  footprint: { width: number; depth: number; rotationDeg?: number };
  floors: number;
  floorLabel: string;
  heightM: number;
  areaSqm?: number;
  areaNote?: string;
  completed?: string;
  architect?: string;
  osmReference: string;
  verificationStatus: 'verified' | 'spatial_reference' | 'linked_sector_03';
  linkedCanonicalId?: string;
  linkedSector?: string;
  summary: string;
  architecturalFeatures: string[];
  pois: BuildingPOI[];
  cameraOffset: { dx: number; dy: number; dz: number };
  sourceRefs: string[];
}

export type LightingPreset = 'day' | 'sunset' | 'clay';

export interface ProjectedLabel {
  id: string;
  name: string;
  shortName: string;
  code: string;
  category: BuildingRecord['category'];
  x: number;
  y: number;
  visible: boolean;
  distance: number;
}
