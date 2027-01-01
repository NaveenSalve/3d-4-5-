export type VerificationStatus =
  | 'VERIFIED'
  | 'PARTIALLY_VERIFIED'
  | 'PENDING_VERIFICATION';

export interface Sector05POI {
  id: string;
  name: string;
  category: string;
  floor: string;
  description: string;
  restricted?: boolean;
}

export interface Sector05BuildingRecord {
  id: string;
  name: string;
  shortName: string;
  category:
    | 'hospital'
    | 'msh'
    | 'core_labs'
    | 'workshop'
    | 'workshop_shed'
    | 'utility';
  zone: string;
  ownerSector: string;
  position: { x: number; z: number };
  entranceNodeId: string;
  wgs84: { lat: number; lon: number };
  footprint: { width: number; depth: number; rotationDeg?: number };
  floors: number;
  floorLabel: string;
  heightM: number;
  areaSqm?: number;
  areaNote?: string;
  completed?: string;
  osmReference: string;
  verificationStatus: VerificationStatus;
  summary: string;
  architecturalFeatures: string[];
  pois: Sector05POI[];
  cameraOffset: { dx: number; dy: number; dz: number };
  sourceRefs: string[];
}

export interface WalkNode {
  id: string;
  label: string;
  x: number;
  z: number;
  kind: 'entrance' | 'junction' | 'road_link' | 'restricted_service';
  buildingId?: string;
  restricted?: boolean;
}

export interface WalkEdge {
  from: string;
  to: string;
  restricted?: boolean;
  restrictionReason?: string;
}

export interface WalkGraphData {
  nodes: WalkNode[];
  edges: WalkEdge[];
}
