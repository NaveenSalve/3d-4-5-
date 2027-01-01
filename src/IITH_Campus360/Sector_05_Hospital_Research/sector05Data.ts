import buildingsJson from './data/sector_05_buildings.json';
import walkGraphJson from './data/sector_05_walk_graph.json';
import crossSectorJson from './data/sector_05_cross_sector_assets.json';
import validationJson from './data/sector_05_geography_validation.json';
import type { Sector05BuildingRecord, WalkGraphData } from './types';

export const SECTOR_05_BUILDINGS: Sector05BuildingRecord[] =
  buildingsJson as Sector05BuildingRecord[];
export const SECTOR_05_WALK_GRAPH: WalkGraphData =
  walkGraphJson as WalkGraphData;
export const SECTOR_05_CROSS_SECTOR = crossSectorJson;
export const SECTOR_05_VALIDATION = validationJson;

export const SECTOR_05_LOCATIONS = SECTOR_05_BUILDINGS.flatMap((b) => [
  {
    id: b.id,
    buildingId: b.id,
    name: b.name,
    shortName: b.shortName,
    kind: 'building' as const,
    category: b.category,
    floor: b.floorLabel,
    description: b.summary,
    verificationStatus: b.verificationStatus,
  },
  ...b.pois.map((poi) => ({
    id: poi.id,
    buildingId: b.id,
    name: poi.name,
    shortName: b.shortName,
    kind: 'poi' as const,
    category: poi.category,
    floor: poi.floor,
    description: poi.description,
    verificationStatus: b.verificationStatus,
  })),
]);
