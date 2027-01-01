import buildingsJson from './data/sector_04_buildings.json';
import validationJson from './data/sector_04_geography_validation.json';
import imageManifestJson from './data/image_manifest.json';
import type { BuildingRecord } from './types';

export const SECTOR_04_BUILDINGS: BuildingRecord[] = buildingsJson as BuildingRecord[];
export const SECTOR_04_VALIDATION = validationJson;
export const SECTOR_04_IMAGE_MANIFEST = imageManifestJson;

export const SECTOR_04_LOCATIONS = SECTOR_04_BUILDINGS.flatMap((b) => [
  {
    id: b.id,
    buildingId: b.id,
    name: b.name,
    shortName: b.shortName,
    kind: 'building' as const,
    category: b.category,
    floor: b.floorLabel,
    description: b.summary,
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
  })),
]);
