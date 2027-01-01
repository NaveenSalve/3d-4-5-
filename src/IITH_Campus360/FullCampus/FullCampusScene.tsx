import { forwardRef, useEffect, useImperativeHandle, useRef } from 'react';
import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import { GLTFExporter } from 'three/addons/exporters/GLTFExporter.js';
import { createCampusMaterials } from '../../materials/campusMaterials';
import { buildCampusEnvironment } from '../../geography/campusEnvironment';
import { OSM_CAMPUS_GIS } from '../../data/campusData';
import type { CampusBuilding } from '../../types/campus';
import { createSector01Materials } from '../../sector01/sector01Materials';
import { SECTOR_01_BUILDINGS } from '../../sector01/sector01Data';
import { buildAdminBlock } from '../../sector01/AdminBlock';
import { buildKnowledgeResourceCentre } from '../../sector01/KnowledgeResourceCentre';
import { buildLectureHallComplex } from '../../sector01/LectureHallComplex';
import { buildDepartmentOfDesign } from '../../sector01/DepartmentOfDesign';
import { buildResearchCentre } from '../../sector01/ResearchCentre';
import { buildPhase2AcademicBlocks, MISSING_ACADEMIC_IDS } from '../../sector01/Phase2AcademicBlocks';
import { buildMainGateComplex } from '../MainGateComplex';
import { buildCampusSiteDetailing } from './CampusSiteDetailing';
import campusBuildingsRaw from '../../data/campus_buildings.json';
import { buildEnvironmentPathways } from '../../sector01/environment/pathwaysBuilder';
import { buildEnvironmentLandscaping } from '../../sector01/environment/landscapingBuilder';
import { buildEnvironmentInfrastructure } from '../../sector01/environment/infrastructureBuilder';
import { createSector02Materials } from '../../sector02/sector02Materials';
import { buildResidentialZone } from '../../sector02/ResidentialZone';
import { buildHostelPathways } from '../../sector02/HostelPathways';
import { buildHostelLandscaping } from '../../sector02/HostelLandscaping';
import { buildHostelInfrastructure } from '../../sector02/HostelInfrastructure';
import { createSector03Materials } from '../../sector03/sector03Materials';
import { buildSportsZone } from '../../sector03/SportsZone';
import { buildSector03Pathways } from '../../sector03/Sector03Pathways';
import { buildSector03Landscaping } from '../../sector03/Sector03Landscaping';
import { buildSector03Infrastructure } from '../../sector03/Sector03Infrastructure';
import { createSector04Materials } from '../Sector_04_Faculty_Staff_Support/models/materials';
import { buildInternationalGuestHouse } from '../Sector_04_Faculty_Staff_Support/models/InternationalGuestHouse';
import { buildConventionCentre } from '../Sector_04_Faculty_Staff_Support/models/ConventionCentre';
import { buildFacultyTower } from '../Sector_04_Faculty_Staff_Support/models/FacultyTower';
import { buildStaffTower } from '../Sector_04_Faculty_Staff_Support/models/StaffTower';
import {
  buildIstharaFoodCourt,
  buildTechnologyResearchPark,
} from '../Sector_04_Faculty_Staff_Support/models/TechnologyResearchPark';
import { buildTechnologyInnovationPark } from '../Sector_04_Faculty_Staff_Support/models/TechnologyInnovationPark';
import { buildSchoolBuilding } from '../Sector_04_Faculty_Staff_Support/models/SchoolBuilding';
import { buildPGLabs } from '../Sector_04_Faculty_Staff_Support/models/PGLabs';
import { buildBadmintonShed } from '../Sector_04_Faculty_Staff_Support/models/SupportSheds';
import { buildHospitalBuilding } from '../Sector_05_Hospital_Research/models/HospitalBuilding';
import { buildMarriedStudentHousing } from '../Sector_05_Hospital_Research/models/MarriedStudentHousing';
import { buildCoreLabs } from '../Sector_05_Hospital_Research/models/CoreLabs';
import { buildCentralWorkshop } from '../Sector_05_Hospital_Research/models/CentralWorkshop';
import {
  buildShedLab02A,
  buildShedLab02B,
} from '../Sector_05_Hospital_Research/models/WorkshopShed';
import { buildZone2UtilityBuilding } from '../Sector_05_Hospital_Research/models/Zone2UtilityBuildings';
import {
  CANONICAL_ENTITIES,
  type CanonicalEntity,
  type FullCampusRouteResult,
} from './fullCampusNavigation';
import type { CampusLightingPreset } from '../Campus360Scene';

export type SectorCode = 'S01' | 'S02' | 'S03' | 'S04' | 'S05';

export interface FullCampusLabel {
  id: string;
  shortName: string;
  sector: SectorCode;
  verificationStatus: string;
  x: number;
  y: number;
  visible: boolean;
}

export interface FullCampusSceneHandle {
  focusEntity: (canonicalId: string) => void;
  focusPreset: (presetKey: string) => void;
  exportFullCampusGLB: () => Promise<void>;
  captureScreenshot: () => void;
}

interface FullCampusSceneProps {
  sectorVisibility: Record<SectorCode, boolean>;
  lighting: CampusLightingPreset;
  selectedId: string | null;
  showRoads: boolean;
  showTrees: boolean;
  showLabels: boolean;
  activeRoute: FullCampusRouteResult | null;
  onSelect: (id: string | null) => void;
  onLabelsUpdate: (labels: FullCampusLabel[]) => void;
  onAzimuthUpdate?: (deg: number) => void;
  onExportStatus?: (msg: string | null) => void;
}

export const FULL_CAMPUS_PRESETS: Record<
  string,
  { label: string; pos: [number, number, number]; look: [number, number, number] }
> = {
  overview: { label: 'Overview', pos: [-940, 740, 1180], look: [-40, 10, -140] },
  academic: { label: 'S01 Academic', pos: [-280, 220, 240], look: [12, 12, -25] },
  hostels: { label: 'S02 Hostels', pos: [480, 310, -240], look: [80, 18, -640] },
  sports: { label: 'S03 Sports', pos: [-250, 240, -760], look: [45, 10, -1065] },
  igh_cce_trp: { label: 'S04 IGH/CCE/TRP', pos: [-780, 260, 720], look: [-400, 12, 470] },
  towers: { label: 'S04 FT/ST', pos: [-680, 240, 1140], look: [-355, 28, 825] },
  hospital: { label: 'S05 Hospital/MSH', pos: [420, 230, 760], look: [110, 12, 385] },
  workshop: { label: 'S05 Workshop', pos: [-560, 190, -140], look: [-270, 8, -360] },
  main_gate_nh65: { label: 'Main Gate / NH65', pos: [-190, 155, 1660], look: [-305, 4, 1345] },
  kandi_uturn: { label: 'Kandi U-Turn', pos: [-780, 135, 1540], look: [-615, 3, 1320] },
};

const _proj = new THREE.Vector3();
const _targetPos = new THREE.Vector3();
const _targetLook = new THREE.Vector3();
const _box = new THREE.Box3();
const _size = new THREE.Vector3();
const _center = new THREE.Vector3();

function downloadBinaryGLB(buffer: ArrayBuffer, filename: string) {
  const blob = new Blob([buffer], { type: 'model/gltf-binary' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
}

/**
 * Remove oversized flat Deccan ground sheets (>= minSize) from individual sector
 * landscaping builders so they never Z-fight with the unified OSM plateau terrain.
 * Curated courtyard lawns, planters, and trees are preserved intact.
 */
function stripOversizedGroundPlanes(group: THREE.Group, minSize = 700) {
  const toRemove: THREE.Object3D[] = [];
  group.traverse((obj) => {
    if (!(obj instanceof THREE.Mesh)) return;
    if (obj.geometry instanceof THREE.PlaneGeometry) {
      obj.geometry.computeBoundingBox();
      const bb = obj.geometry.boundingBox;
      if (bb) {
        const w = bb.max.x - bb.min.x;
        const h = bb.max.y - bb.min.y;
        const d = bb.max.z - bb.min.z;
        if (Math.max(w, h, d) >= minSize) {
          toRemove.push(obj);
        }
      }
    }
  });
  for (const m of toRemove) {
    m.parent?.remove(m);
    if (m instanceof THREE.Mesh) m.geometry?.dispose();
  }
}

/** Collect any flat ground/road/environment meshes for layer toggling cleanly. */
function buildClearanceBuildings(): CampusBuilding[] {
  const canonicalClear = CANONICAL_ENTITIES.filter((e) => e.renderInFullCampus).map((e) => {
    const pad = e.sector === 'S01' ? 46 : e.sector === 'S03' ? 54 : 34;
    return {
      id: e.id,
      osmId: e.osmWayId,
      name: e.name,
      shortName: e.shortName,
      category: 'academic',
      sector: e.sector,
      position: { x: e.position.x, y: 0, z: e.position.z },
      wgs84: e.wgs84,
      footprint: { width: pad, depth: pad },
      height: e.heightM || 12,
      floors: e.floors || 3,
      rotationY: 0,
      architecturalStyle: 'standard',
      description: '',
      verification: 'verified',
    } as unknown as CampusBuilding;
  });

  // Phase 3 clearance: 9 newly rendered OSM academic blocks + Main Gate + IGH stormwater lake
  const idSet = new Set<string>(MISSING_ACADEMIC_IDS);
  const rawList = campusBuildingsRaw as unknown as Array<{
    id: string;
    osmId?: string;
    name: string;
    shortName: string;
    position: { x: number; z: number };
    footprint?: { width: number; depth: number };
    height?: number;
    floors?: number;
  }>;
  const phase3Acad = rawList
    .filter((b) => idSet.has(b.id))
    .map(
      (b) =>
        ({
          id: b.id,
          osmId: b.osmId ?? b.id,
          name: b.name,
          shortName: b.shortName,
          category: 'academic',
          sector: 'S01',
          position: { x: b.position.x, y: 0, z: b.position.z },
          footprint: b.footprint ?? { width: 52, depth: 52 },
          height: b.height || 18,
          floors: b.floors || 5,
          rotationY: 0,
          architecturalStyle: 'standard',
          description: '',
          verification: 'verified',
        }) as unknown as CampusBuilding,
    );

  const phase3Extras = [
    {
      id: 'IITH-NODE-GATE',
      osmId: 'IITH-NODE-GATE',
      name: 'Main Gatehouse',
      shortName: 'Main Gate',
      category: 'infrastructure',
      position: { x: -272.5, y: 0, z: 1296.0 },
      footprint: { width: 72, depth: 28 },
    },
    {
      id: 'IITH-IGH-LAKE-CLEARANCE',
      osmId: 'IITH-IGH-LAKE',
      name: 'IGH Stormwater Recharge Lake',
      shortName: 'IGH Lake',
      category: 'landscape',
      position: { x: -532.84, y: 0, z: 525.95 },
      footprint: { width: 102, depth: 56 },
    },
  ] as unknown as CampusBuilding[];

  return [...canonicalClear, ...phase3Acad, ...phase3Extras];
}

function resolveCanonicalId(obj: THREE.Object3D | null): string | null {
  const knownIds = new Set(CANONICAL_ENTITIES.map((e) => e.id));
  let cur: THREE.Object3D | null = obj;
  while (cur) {
    const cid = cur.userData?.canonicalId || cur.userData?.buildingId || cur.userData?.entityId;
    if (cid && knownIds.has(String(cid))) return String(cid);
    if (cur.name) {
      for (const e of CANONICAL_ENTITIES) {
        if (cur.name === e.id || cur.name.startsWith(`${e.id}_`)) {
          return e.id;
        }
      }
    }
    cur = cur.parent;
  }
  return null;
}

export const FullCampusScene = forwardRef<FullCampusSceneHandle, FullCampusSceneProps>(
  function FullCampusScene(
    {
      sectorVisibility,
      lighting,
      selectedId,
      showRoads,
      showTrees,
      showLabels,
      activeRoute,
      onSelect,
      onLabelsUpdate,
      onAzimuthUpdate,
      onExportStatus,
    },
    ref,
  ) {
    const mountRef = useRef<HTMLDivElement>(null);

    const stateRef = useRef({
      sectorVisibility,
      lighting,
      selectedId,
      showRoads,
      showTrees,
      showLabels,
      activeRoute,
      onSelect,
      onLabelsUpdate,
      onAzimuthUpdate,
      onExportStatus,
    });
    stateRef.current = {
      sectorVisibility,
      lighting,
      selectedId,
      showRoads,
      showTrees,
      showLabels,
      activeRoute,
      onSelect,
      onLabelsUpdate,
      onAzimuthUpdate,
      onExportStatus,
    };

    const apiRef = useRef<{
      applyCameraTarget: (pos: [number, number, number], look: [number, number, number]) => void;
      applyLighting: (preset: CampusLightingPreset) => void;
      applyVisibility: () => void;
      updateSelection: (id: string | null) => void;
      updateRoute: (route: FullCampusRouteResult | null) => void;
      exportGLB: () => Promise<void>;
      capturePng: () => void;
    } | null>(null);

    useImperativeHandle(ref, () => ({
      focusEntity: (canonicalId: string) => {
        const entity = CANONICAL_ENTITIES.find((e) => e.id === canonicalId);
        if (!entity || !apiRef.current) return;
        const h = entity.heightM || 12;
        const dist = Math.max(95, h * 2.9 + (entity.sector === 'S01' ? 55 : 22));
        apiRef.current.applyCameraTarget(
          [entity.position.x - dist * 0.65, Math.max(58, h * 1.45 + 34), entity.position.z + dist * 0.78],
          [entity.position.x, Math.min(h * 0.45, 22), entity.position.z],
        );
      },
      focusPreset: (presetKey: string) => {
        const p = FULL_CAMPUS_PRESETS[presetKey];
        if (!p || !apiRef.current) return;
        apiRef.current.applyCameraTarget(p.pos, p.look);
      },
      exportFullCampusGLB: async () => {
        await apiRef.current?.exportGLB();
      },
      captureScreenshot: () => {
        apiRef.current?.capturePng();
      },
    }));

    useEffect(() => {
      apiRef.current?.applyLighting(lighting);
    }, [lighting]);

    useEffect(() => {
      apiRef.current?.applyVisibility();
    }, [sectorVisibility, showRoads, showTrees, showLabels]);

    useEffect(() => {
      apiRef.current?.updateSelection(selectedId);
    }, [selectedId]);

    useEffect(() => {
      apiRef.current?.updateRoute(activeRoute);
    }, [activeRoute]);

    useEffect(() => {
      const container = mountRef.current;
      if (!container) return;

      const isSoftwareGl = (() => {
        try {
          const gl = document.createElement('canvas').getContext('webgl2');
          if (!gl) return true;
          const ext = gl.getExtension('WEBGL_debug_renderer_info');
          const param = ext ? ext.UNMASKED_RENDERER_WEBGL : gl.RENDERER;
          const gpu = String(gl.getParameter(param));
          gl.getExtension('WEBGL_lose_context')?.loseContext();
          return /SwiftShader|llvmpipe|softpipe|Software|Basic Render/i.test(gpu);
        } catch {
          return false;
        }
      })();

      const renderer = new THREE.WebGLRenderer({
        antialias: !isSoftwareGl,
        powerPreference: 'high-performance',
        preserveDrawingBuffer: true,
      });
      renderer.outputColorSpace = THREE.SRGBColorSpace;
      renderer.toneMapping = THREE.ACESFilmicToneMapping;
      renderer.toneMappingExposure = 1.03;
      renderer.setPixelRatio(isSoftwareGl ? 1 : Math.min(window.devicePixelRatio || 1, 2));
      renderer.shadowMap.enabled = !isSoftwareGl;
      renderer.shadowMap.type = THREE.PCFSoftShadowMap;
      renderer.setSize(container.clientWidth || window.innerWidth, container.clientHeight || window.innerHeight);
      container.appendChild(renderer.domElement);

      const onContextLost = (e: Event) => e.preventDefault();
      renderer.domElement.addEventListener('webglcontextlost', onContextLost);

      const scene = new THREE.Scene();
      scene.background = new THREE.Color(0xc9dbe8);
      scene.fog = new THREE.FogExp2(0xd4e2ee, 0.00024);

      const pmrem = new THREE.PMREMGenerator(renderer);
      const envRT = pmrem.fromScene(new RoomEnvironment(), 0.04);
      scene.environment = envRT.texture;
      pmrem.dispose();

      const camera = new THREE.PerspectiveCamera(
        44,
        (container.clientWidth || window.innerWidth) / (container.clientHeight || window.innerHeight),
        2.0,
        7500,
      );
      camera.position.set(...FULL_CAMPUS_PRESETS.overview.pos);

      const controls = new OrbitControls(camera, renderer.domElement);
      controls.target.set(...FULL_CAMPUS_PRESETS.overview.look);
      controls.enableDamping = !isSoftwareGl;
      controls.dampingFactor = 0.07;
      controls.maxPolarAngle = Math.PI * 0.488;
      controls.minDistance = 24;
      controls.maxDistance = 3600;
      controls.update();

      // Lighting rig (<= 3 lights, single shadow caster)
      const hemiLight = new THREE.HemisphereLight(0xdbeeff, 0x736b58, 1.0);
      scene.add(hemiLight);

      const sunLight = new THREE.DirectionalLight(0xfff3dc, 2.15);
      sunLight.position.set(680, 820, 480);
      sunLight.castShadow = !isSoftwareGl;
      sunLight.shadow.mapSize.set(2048, 2048);
      const sd = 1280;
      sunLight.shadow.camera.left = -sd;
      sunLight.shadow.camera.right = sd;
      sunLight.shadow.camera.top = sd;
      sunLight.shadow.camera.bottom = -sd;
      sunLight.shadow.camera.near = 80;
      sunLight.shadow.camera.far = 3200;
      sunLight.shadow.bias = -0.0006;
      sunLight.shadow.normalBias = 0.05;
      scene.add(sunLight);

      const rimLight = new THREE.DirectionalLight(0xa4c8eb, 0.5);
      rimLight.position.set(-640, 320, -580);
      scene.add(rimLight);

      const maxAniso = Math.min(4, renderer.capabilities.getMaxAnisotropy());
      const campusMats = createCampusMaterials(maxAniso, isSoftwareGl);
      const s01Mats = createSector01Materials();
      const s02Mats = createSector02Materials();
      const s03Mats = createSector03Materials();
      const s04Mats = createSector04Materials(maxAniso);

      const fullCampusRoot = new THREE.Group();
      fullCampusRoot.name = 'IITH_Campus360_FullCampus';
      fullCampusRoot.userData.georeference = {
        version: 'v2',
        crs: 'Local ENU Tangent Plane (meters)',
        origin: { lat: 17.5922973, lon: 78.1237173, source: 'OSM way/305851274 centroid' },
        suppliedReference: { lat: 17.596188, lon: 78.125242, localENU: { x: 161.79, z: -430.62 } },
        axes: { plusX: 'East', minusZ: 'North', plusZ: 'South', plusY: 'Up' },
        highwayNote: 'NH-65 divided carriageway with Kandi Junction U-turn (x=-660..-594) and Main Gate left-hand entry/exit; closed old gate unconnected.',
        conventionCentre: { canonicalId: 'IITH-SUP-CCE-001', osmWayId: '1217761063', objectName: 'IITH-SUP-CCE-001_CCE' },
      };
      scene.add(fullCampusRoot);

      // ── 0. Unified OSM Base Environment (565.7 acres, 71-vertex boundary, 195 real roads, NH-65, sports areas) ──
      const clearanceBuildings = buildClearanceBuildings();
      const osmEnv = buildCampusEnvironment(campusMats, clearanceBuildings, OSM_CAMPUS_GIS);
      osmEnv.name = 'OSM_Campus_Base_Environment';
      fullCampusRoot.add(osmEnv);

      // Separate road/tree references inside osmEnv for clean toggles
      const osmTreeNodes: THREE.Object3D[] = [];
      const osmRoadNodes: THREE.Object3D[] = [];
      osmEnv.children.forEach((child) => {
        if (child.userData?.layer === 'trees') {
          osmTreeNodes.push(child);
        } else if (child.userData?.layer === 'roads') {
          osmRoadNodes.push(child);
        } else if (child instanceof THREE.InstancedMesh && child.count > 100) {
          osmTreeNodes.push(child);
        } else if (
          child instanceof THREE.Mesh &&
          (child.material === campusMats.asphalt ||
            child.material === campusMats.paverSpine ||
            child.material === campusMats.steelDark)
        ) {
          osmRoadNodes.push(child);
        }
      });

      const entityObjects = new Map<string, THREE.Object3D>();
      const entityMap = new Map<string, CanonicalEntity>(CANONICAL_ENTITIES.map((e) => [e.id, e]));
      const pickableRoots: THREE.Object3D[] = [];
      const treeGroups: THREE.Object3D[] = [...osmTreeNodes];
      const pathGroups: THREE.Object3D[] = [];

      // ── 1. SECTOR 01 — Academic Core (OSM coordinates native) ──
      const s01Group = new THREE.Group();
      s01Group.name = 'Sector_01_Academic_Core';
      const s01Buildings: Array<THREE.Group> = [
        buildAdminBlock(s01Mats, SECTOR_01_BUILDINGS[0]),
        buildKnowledgeResourceCentre(s01Mats, SECTOR_01_BUILDINGS[1]),
        buildLectureHallComplex(s01Mats, SECTOR_01_BUILDINGS[2]),
        buildDepartmentOfDesign(s01Mats, SECTOR_01_BUILDINGS[3]),
        buildResearchCentre(s01Mats, SECTOR_01_BUILDINGS[4]),
      ];
      s01Buildings.forEach((grp, idx) => {
        const rec = SECTOR_01_BUILDINGS[idx];
        grp.userData.canonicalId = rec.id;
        grp.userData.sector = 'S01';
        s01Group.add(grp);
        entityObjects.set(rec.id, grp);
      });
      // Phase 3: Mount 9 OSM-footprint-verified missing academic core blocks inside S01
      const phase3Academic = buildPhase2AcademicBlocks(s01Mats);
      s01Group.add(phase3Academic.group);
      for (const b of phase3Academic.buildings) {
        entityObjects.set(b.id, b.object);
      }

      const s01Paths = buildEnvironmentPathways(s01Mats);
      const s01Landscape = buildEnvironmentLandscaping(s01Mats);
      stripOversizedGroundPlanes(s01Landscape, 700);
      const s01Infra = buildEnvironmentInfrastructure(s01Mats);
      s01Paths.position.y = 0.04;
      s01Group.add(s01Paths, s01Landscape, s01Infra);
      pathGroups.push(s01Paths);
      treeGroups.push(s01Landscape);
      fullCampusRoot.add(s01Group);
      pickableRoots.push(s01Group);

      // Phase 3: Physical Main Gatehouse & Security Complex straddling NH-65 entry/exit lanes
      const mainGateComplex = buildMainGateComplex(s01Mats);
      fullCampusRoot.add(mainGateComplex);
      entityObjects.set('IITH-NODE-GATE', mainGateComplex);

      // Phase 4: Campus environment & site detailing (bus shelters, wayfinding monoliths, benches, bins, zebra crossings)
      const siteDetailing = buildCampusSiteDetailing(s01Mats);
      fullCampusRoot.add(siteDetailing);

      // ── 2. SECTOR 02 — Hostels & Student Amenities (exclude flagged duplicate IITH-RES-ADD-02) ──
      const s02Group = new THREE.Group();
      s02Group.name = 'Sector_02_Residential_Hostels';
      const s02Res = buildResidentialZone(s02Mats);
      // Remove duplicate Ramanuja East footprint (IITH-RES-ADD-02) per canonical registry
      const dupNodes: THREE.Object3D[] = [];
      s02Res.root.traverse((obj) => {
        if (
          obj.name?.includes('IITH-RES-ADD-02') ||
          obj.userData?.entityId === 'IITH-RES-ADD-02' ||
          obj.userData?.buildingId === 'IITH-RES-ADD-02'
        ) {
          dupNodes.push(obj);
        }
      });
      dupNodes.forEach((n) => n.parent?.remove(n));

      const s02Paths = buildHostelPathways(s02Mats);
      const s02Landscape = buildHostelLandscaping(s02Mats);
      stripOversizedGroundPlanes(s02Landscape, 700);
      const s02Infra = buildHostelInfrastructure(s02Mats);
      s02Paths.position.y = 0.04;
      s02Group.add(s02Res.root, s02Paths, s02Landscape, s02Infra);
      pathGroups.push(s02Paths);
      treeGroups.push(s02Landscape);
      // Map S02 building groups
      s02Res.root.traverse((obj) => {
        const id = resolveCanonicalId(obj);
        if (id && !entityObjects.has(id) && obj instanceof THREE.Group) {
          entityObjects.set(id, obj);
        }
      });
      fullCampusRoot.add(s02Group);
      pickableRoots.push(s02Res.root);

      // ── 3. SECTOR 03 — Sports & Recreation ONLY (strictly exclude TRP & TiHAN!) ──
      const s03Group = new THREE.Group();
      s03Group.name = 'Sector_03_Sports_Recreation';
      const s03Sports = buildSportsZone(s03Mats);
      const s03Paths = buildSector03Pathways(s03Mats);
      const s03Landscape = buildSector03Landscaping(s03Mats);
      stripOversizedGroundPlanes(s03Landscape, 700);
      const s03Infra = buildSector03Infrastructure(s03Mats);
      s03Paths.position.y = 0.04;
      s03Group.add(
        s03Sports.sportsComplex,
        s03Sports.sportsGrounds,
        s03Paths,
        s03Landscape,
        s03Infra,
      );
      pathGroups.push(s03Paths);
      treeGroups.push(s03Landscape);
      s03Sports.sportsComplex.traverse((obj) => {
        const id = resolveCanonicalId(obj);
        if (id && !entityObjects.has(id) && obj instanceof THREE.Group) {
          entityObjects.set(id, obj);
        }
      });
      s03Sports.sportsGrounds.traverse((obj) => {
        const id = resolveCanonicalId(obj);
        if (id && !entityObjects.has(id) && obj instanceof THREE.Group) {
          entityObjects.set(id, obj);
        }
      });
      fullCampusRoot.add(s03Group);
      pickableRoots.push(s03Sports.sportsComplex, s03Sports.sportsGrounds);

      // ── 4 & 5. SECTORS 04 & 05 — Registered strictly to OSM ENU canonical positions ──
      const s04Group = new THREE.Group();
      s04Group.name = 'Sector_04_Faculty_Staff_Support';
      const s05Group = new THREE.Group();
      s05Group.name = 'Sector_05_Hospital_Research';

      const s04s05Builders: Record<string, () => THREE.Group> = {
        // Sector 04 (skip IITH-SUP-SPS-001 pool duplicate; canonical pool is S03:IITH-S03-POOL-01)
        'IITH-SUP-IGH-001': () => buildInternationalGuestHouse(s04Mats),
        'IITH-RES-FT1-001': () => buildFacultyTower('FT-1', 'IITH-RES-FT1-001', s04Mats),
        'IITH-RES-FT2-001': () => buildFacultyTower('FT-2', 'IITH-RES-FT2-001', s04Mats),
        'IITH-RES-FT3-001': () => buildFacultyTower('FT-3', 'IITH-RES-FT3-001', s04Mats),
        'IITH-RES-ST1-001': () => buildStaffTower('ST-1', 'IITH-RES-ST1-001', s04Mats),
        'IITH-RES-ST2-001': () => buildStaffTower('ST-2', 'IITH-RES-ST2-001', s04Mats),
        'IITH-SUP-CCE-001': () => buildConventionCentre(s04Mats),
        'IITH-SUP-TRP-001': () => buildTechnologyResearchPark(s04Mats),
        'IITH-SUP-IST-001': () => buildIstharaFoodCourt(s04Mats),
        'IITH-SUP-TIP-001': () => buildTechnologyInnovationPark(s04Mats),
        'IITH-SUP-SCH-001': () => buildSchoolBuilding(s04Mats),
        'IITH-SUP-PGL-001': () => buildPGLabs(s04Mats),
        'IITH-SUP-BDS-001': () => buildBadmintonShed(s04Mats),
        // Sector 05
        'IITH-HR-HOSP-001': () => buildHospitalBuilding(s04Mats),
        'IITH-HR-MSH-001': () => buildMarriedStudentHousing('MSH-A', 'IITH-HR-MSH-001', s04Mats),
        'IITH-HR-MSH-002': () => buildMarriedStudentHousing('MSH-B', 'IITH-HR-MSH-002', s04Mats),
        'IITH-HR-CORELAB-001': () => buildCoreLabs(s04Mats),
        'IITH-HR-CWS-001': () => buildCentralWorkshop(s04Mats),
        'IITH-HR-SHED-02A': () => buildShedLab02A(s04Mats),
        'IITH-HR-SHED-02B': () => buildShedLab02B(s04Mats),
        'IITH-HR-UTIL-001': () => buildZone2UtilityBuilding(s04Mats),
      };

      const registeredHitProxies: THREE.Object3D[] = [];
      for (const rec of CANONICAL_ENTITIES) {
        if (!rec.renderInFullCampus) continue;
        const make = s04s05Builders[rec.id];
        if (!make) continue;
        const grp = make();
        grp.name = `${rec.id}_${rec.shortName.replace(/\s+/g, '_')}`;
        grp.position.set(rec.position.x, 0.08, rec.position.z);
        grp.userData.canonicalId = rec.id;
        grp.userData.sector = rec.sector;
        grp.traverse((child) => {
          if (child.userData?.isHitProxy) {
            child.userData.canonicalId = rec.id;
            child.userData.sector = rec.sector;
            registeredHitProxies.push(child);
          }
        });
        if (rec.sector === 'S04') s04Group.add(grp);
        else s05Group.add(grp);
        entityObjects.set(rec.id, grp);
      }

      fullCampusRoot.add(s04Group, s05Group);

      // Clay material backup for lighting preset
      const originalMats = new Map<THREE.Mesh, THREE.Material | THREE.Material[]>();
      const skipClay = new Set<THREE.Object3D>([osmEnv, s01Paths, s02Paths, s03Paths, siteDetailing]);
      fullCampusRoot.traverse((obj) => {
        if (!(obj instanceof THREE.Mesh)) return;
        let p: THREE.Object3D | null = obj;
        while (p) {
          if (skipClay.has(p)) return;
          p = p.parent;
        }
        if (obj.userData?.isHitProxy) return;
        originalMats.set(obj, obj.material);
      });

      const sectorGroups: Record<SectorCode, THREE.Group> = {
        S01: s01Group,
        S02: s02Group,
        S03: s03Group,
        S04: s04Group,
        S05: s05Group,
      };

      // Selection highlight ring + cage
      const selRingGeo = new THREE.RingGeometry(1, 1.15, 48);
      selRingGeo.rotateX(-Math.PI / 2);
      const selRingMat = new THREE.MeshBasicMaterial({
        color: 0xf59e0b,
        transparent: true,
        opacity: 0.92,
        side: THREE.DoubleSide,
        depthWrite: false,
      });
      const selRing = new THREE.Mesh(selRingGeo, selRingMat);
      selRing.position.y = 0.72;
      selRing.visible = false;
      scene.add(selRing);

      // Unified 3D Route Visual
      const routeGroup = new THREE.Group();
      routeGroup.name = 'FullCampus_Active_Route';
      scene.add(routeGroup);

      const updateLabels = (force = false) => {
        if (!stateRef.current.showLabels) {
          stateRef.current.onLabelsUpdate([]);
          return;
        }
        const now = performance.now();
        if (!force && now - lastLabelTs < 70) return;
        lastLabelTs = now;

        const w = container.clientWidth || window.innerWidth;
        const h = container.clientHeight || window.innerHeight;
        const vis = stateRef.current.sectorVisibility;
        const placed: FullCampusLabel[] = [];

        const candidates = CANONICAL_ENTITIES.filter(
          (e) => e.renderInFullCampus && vis[e.sector],
        );

        for (const e of candidates) {
          const dist = Math.hypot(
            camera.position.x - e.position.x,
            camera.position.y - (e.heightM + 6),
            camera.position.z - e.position.z,
          );
          if (dist > 2600 && e.id !== stateRef.current.selectedId) continue;

          _proj.set(e.position.x, (e.heightM || 12) + 8, e.position.z).project(camera);
          if (_proj.z < -1 || _proj.z > 1) continue;
          const sx = (_proj.x * 0.5 + 0.5) * w;
          const sy = (-_proj.y * 0.5 + 0.5) * h;
          if (sx < 36 || sx > w - 36 || sy < 56 || sy > h - 92) continue;

          // Keep selected entity always visible; declutter others gently
          if (
            e.id !== stateRef.current.selectedId &&
            placed.some((p) => Math.abs(p.x - sx) < 76 && Math.abs(p.y - sy) < 20)
          ) {
            continue;
          }

          placed.push({
            id: e.id,
            shortName: e.shortName,
            sector: e.sector,
            verificationStatus: e.verificationStatus,
            x: sx,
            y: sy,
            visible: true,
          });
        }

        stateRef.current.onLabelsUpdate(placed);
        stateRef.current.onAzimuthUpdate?.(
          Math.round(THREE.MathUtils.radToDeg(controls.getAzimuthalAngle())),
        );
      };

      let transitioning = false;
      let lastTime = performance.now();
      let lastLabelTs = 0;
      let frameId = 0;
      let renderBusy = false;
      let renderDirty = false;

      const afterDraw = (cb: () => void) => {
        const gl = renderer.getContext() as WebGL2RenderingContext;
        if (!gl.fenceSync) {
          frameId = window.setTimeout(cb, 80);
          return;
        }
        const sync = gl.fenceSync(gl.SYNC_GPU_COMMANDS_COMPLETE, 0);
        gl.flush();
        const poll = () => {
          const st = sync && gl.getSyncParameter(sync, gl.SYNC_STATUS);
          if (st === gl.UNSIGNALED) {
            frameId = window.setTimeout(poll, 5);
          } else {
            if (sync) gl.deleteSync(sync);
            frameId = window.setTimeout(cb, 80);
          }
        };
        frameId = window.setTimeout(poll, 5);
      };

      const requestRender = () => {
        if (renderBusy) {
          renderDirty = true;
          return;
        }
        renderBusy = true;
        frameId = requestAnimationFrame(() => {
          renderDirty = false;
          const now = performance.now();
          const dt = Math.min((now - lastTime) / 1000, 0.05);
          lastTime = now;

          if (transitioning) {
            const k = 1 - Math.exp(-5.5 * dt);
            camera.position.lerp(_targetPos, k);
            controls.target.lerp(_targetLook, k);
            if (
              camera.position.distanceTo(_targetPos) < 1.2 &&
              controls.target.distanceTo(_targetLook) < 0.8
            ) {
              camera.position.copy(_targetPos);
              controls.target.copy(_targetLook);
              transitioning = false;
            }
          }

          controls.update();
          renderer.render(scene, camera);
          updateLabels(transitioning);

          const done = () => {
            renderBusy = false;
            if (transitioning || renderDirty) requestRender();
          };
          if (isSoftwareGl) afterDraw(done);
          else done();
        });
      };

      const applyLighting = (preset: CampusLightingPreset) => {
        const isClay = preset === 'clay';
        originalMats.forEach((origMat, mesh) => {
          mesh.material = isClay ? s04Mats.clayNeutral : origMat;
        });

        if (preset === 'day') {
          scene.background = new THREE.Color(0xc9dbe8);
          scene.fog = new THREE.FogExp2(0xd4e2ee, 0.00024);
          sunLight.color.setHex(0xfff3dc);
          sunLight.intensity = 2.15;
          sunLight.position.set(680, 820, 480);
          hemiLight.color.setHex(0xdbeeff);
          hemiLight.groundColor.setHex(0x736b58);
          hemiLight.intensity = 1.0;
          rimLight.intensity = 0.5;
          renderer.toneMappingExposure = 1.03;
          s01Mats.glassInteriorGlow.emissiveIntensity = 0.04;
          s01Mats.lampBulb.emissiveIntensity = 0.12;
          s02Mats.windowInteriorGlow.emissiveIntensity = 0.0;
          s02Mats.lampBulb.emissiveIntensity = 0.12;
          s04Mats.glassFacade.emissive.setHex(0x000000);
          s04Mats.glassFacade.emissiveIntensity = 0;
          s04Mats.glassDark.emissive.setHex(0x000000);
          s04Mats.glassDark.emissiveIntensity = 0;
        } else if (preset === 'golden') {
          scene.background = new THREE.Color(0xe6bb93);
          scene.fog = new THREE.FogExp2(0xdcb18b, 0.00029);
          sunLight.color.setHex(0xffb36c);
          sunLight.intensity = 2.45;
          sunLight.position.set(-780, 220, 420);
          hemiLight.color.setHex(0xf4cfb0);
          hemiLight.groundColor.setHex(0x5c4a3d);
          hemiLight.intensity = 0.8;
          rimLight.intensity = 0.4;
          renderer.toneMappingExposure = 1.08;
          s01Mats.glassInteriorGlow.emissiveIntensity = 0.34;
          s01Mats.lampBulb.emissiveIntensity = 0.95;
          s02Mats.windowInteriorGlow.emissiveIntensity = 0.25;
          s02Mats.lampBulb.emissiveIntensity = 0.85;
          s04Mats.glassFacade.emissive.setHex(0xf5b873);
          s04Mats.glassFacade.emissiveIntensity = 0.24;
          s04Mats.glassDark.emissive.setHex(0xeaa055);
          s04Mats.glassDark.emissiveIntensity = 0.18;
        } else if (preset === 'night') {
          scene.background = new THREE.Color(0x0c1422);
          scene.fog = new THREE.FogExp2(0x0e1726, 0.00032);
          sunLight.color.setHex(0x9ab8e8);
          sunLight.intensity = 0.68;
          sunLight.position.set(-380, 520, -320);
          hemiLight.color.setHex(0x263a5c);
          hemiLight.groundColor.setHex(0x16181e);
          hemiLight.intensity = 0.55;
          rimLight.intensity = 0.32;
          renderer.toneMappingExposure = 1.02;
          s01Mats.glassInteriorGlow.emissiveIntensity = 0.72;
          s01Mats.lampBulb.emissiveIntensity = 2.0;
          s02Mats.windowInteriorGlow.emissiveIntensity = 0.72;
          s02Mats.lampBulb.emissiveIntensity = 1.9;
          s04Mats.glassFacade.emissive.setHex(0xffd28a);
          s04Mats.glassFacade.emissiveIntensity = 0.58;
          s04Mats.glassDark.emissive.setHex(0xf5ba68);
          s04Mats.glassDark.emissiveIntensity = 0.45;
        } else {
          scene.background = new THREE.Color(0xe6e8ec);
          scene.fog = new THREE.FogExp2(0xe6e8ec, 0.00022);
          sunLight.color.setHex(0xffffff);
          sunLight.intensity = 1.6;
          sunLight.position.set(480, 740, 460);
          hemiLight.color.setHex(0xf2f4f7);
          hemiLight.groundColor.setHex(0x9a9c9f);
          hemiLight.intensity = 1.0;
          rimLight.intensity = 0.38;
          renderer.toneMappingExposure = 1.02;
          s01Mats.glassInteriorGlow.emissiveIntensity = 0;
          s02Mats.windowInteriorGlow.emissiveIntensity = 0;
          s04Mats.glassFacade.emissiveIntensity = 0;
          s04Mats.glassDark.emissiveIntensity = 0;
        }
        requestRender();
      };

      const applyVisibility = () => {
        const vis = stateRef.current.sectorVisibility;
        (Object.keys(sectorGroups) as SectorCode[]).forEach((k) => {
          sectorGroups[k].visible = vis[k];
        });
        osmRoadNodes.forEach((n) => (n.visible = stateRef.current.showRoads));
        pathGroups.forEach((p) => (p.visible = stateRef.current.showRoads));
        treeGroups.forEach((t) => (t.visible = stateRef.current.showTrees));
        updateLabels(true);
        requestRender();
      };

      const updateSelection = (id: string | null) => {
        if (!id) {
          selRing.visible = false;
          requestRender();
          return;
        }
        const entity = entityMap.get(id);
        if (!entity) {
          selRing.visible = false;
          requestRender();
          return;
        }
        const obj = entityObjects.get(id);
        if (obj) {
          _box.setFromObject(obj);
          _box.getSize(_size);
          _box.getCenter(_center);
          const rad = Math.max(16, Math.max(_size.x, _size.z) * 0.58 + 5);
          selRing.position.set(_center.x, 0.72, _center.z);
          selRing.scale.set(rad, 1, rad);
        } else {
          selRing.position.set(entity.position.x, 0.72, entity.position.z);
          selRing.scale.set(28, 1, 28);
        }
        selRing.visible = true;
        requestRender();
      };

      const disposeObjectTree = (root: THREE.Object3D) => {
        const seenGeo = new Set<THREE.BufferGeometry>();
        const seenMat = new Set<THREE.Material>();
        root.traverse((ch) => {
          if (ch instanceof THREE.Mesh) {
            if (ch.geometry && !seenGeo.has(ch.geometry)) {
              seenGeo.add(ch.geometry);
              ch.geometry.dispose();
            }
            const mats = Array.isArray(ch.material) ? ch.material : [ch.material];
            mats.forEach((m) => {
              if (m && !seenMat.has(m)) {
                seenMat.add(m);
                m.dispose();
              }
            });
          }
        });
      };

      const updateRoute = (route: FullCampusRouteResult | null) => {
        while (routeGroup.children.length > 0) {
          const ch = routeGroup.children.pop()!;
          disposeObjectTree(ch);
        }
        if (route?.ok && route.nodes && route.nodes.length >= 2) {
          const pts = route.nodes.map((n) => new THREE.Vector3(n.x, 3.3, n.z));
          const casingPts = route.nodes.map((n) => new THREE.Vector3(n.x, 1.3, n.z));
          const curve = new THREE.CatmullRomCurve3(pts, false, 'catmullrom', 0.04);
          const casingCurve = new THREE.CatmullRomCurve3(casingPts, false, 'catmullrom', 0.04);
          const tubularSegments = Math.max(64, Math.min(360, pts.length * 6));

          // Outer dark casing seated below the amber core for crisp contrast without burying it
          const casingTube = new THREE.Mesh(
            new THREE.TubeGeometry(casingCurve, tubularSegments, 2.85, 8, false),
            new THREE.MeshBasicMaterial({ color: 0x0e151e }),
          );
          routeGroup.add(casingTube);

          // Inner high-contrast amber pedestrian route ribbon raised above the dark casing
          const tube = new THREE.Mesh(
            new THREE.TubeGeometry(curve, tubularSegments, 1.95, 8, false),
            new THREE.MeshBasicMaterial({ color: 0xf59e0b }),
          );
          routeGroup.add(tube);

          // Directional chevron cones pointing Start → Destination along the curve
          const totalLen = curve.getLength();
          const chevronCount = Math.max(1, Math.min(18, Math.floor(totalLen / 110)));
          const coneGeo = new THREE.ConeGeometry(3.8, 9.2, 8);
          coneGeo.rotateX(Math.PI / 2); // Align cone tip with +Z so lookAt aims forward
          const coneMat = new THREE.MeshBasicMaterial({ color: 0xfef3c7 });
          const rimGeo = new THREE.ConeGeometry(4.8, 10.6, 8);
          rimGeo.rotateX(Math.PI / 2);
          const rimMat = new THREE.MeshBasicMaterial({ color: 0x0e151e });
          for (let i = 1; i <= chevronCount; i++) {
            const t = i / (chevronCount + 1);
            const pos = curve.getPointAt(t);
            const tan = curve.getTangentAt(t);
            const arrow = new THREE.Group();
            arrow.add(new THREE.Mesh(rimGeo, rimMat));
            const tip = new THREE.Mesh(coneGeo, coneMat);
            tip.position.y = 0.6;
            arrow.add(tip);
            arrow.position.set(pos.x, 5.5, pos.z);
            arrow.lookAt(pos.x + tan.x * 10, 5.5, pos.z + tan.z * 10);
            routeGroup.add(arrow);
          }

          // Start (green) and Destination Entrance (crimson) elevated ring + pin beacons
          [pts[0], pts[pts.length - 1]].forEach((p, idx) => {
            const isStart = idx === 0;
            const colorHex = isStart ? 0x16a34a : 0xdc2626;
            const marker = new THREE.Group();

            const ringGeo = new THREE.RingGeometry(6.5, 11.5, 28);
            ringGeo.rotateX(-Math.PI / 2);
            const ring = new THREE.Mesh(
              ringGeo,
              new THREE.MeshBasicMaterial({
                color: colorHex,
                side: THREE.DoubleSide,
                transparent: true,
                opacity: 0.92,
              }),
            );
            ring.position.y = 0.9;
            marker.add(ring);

            const pole = new THREE.Mesh(
              new THREE.CylinderGeometry(1.4, 1.4, 24, 10),
              new THREE.MeshBasicMaterial({ color: 0x0e151e }),
            );
            pole.position.y = 12;
            marker.add(pole);

            const head = new THREE.Mesh(
              new THREE.SphereGeometry(isStart ? 6.2 : 7.0, 16, 12),
              new THREE.MeshBasicMaterial({ color: colorHex }),
            );
            head.position.y = 26;
            marker.add(head);

            const halo = new THREE.Mesh(
              new THREE.TorusGeometry(isStart ? 8.2 : 9.2, 0.9, 8, 24),
              new THREE.MeshBasicMaterial({ color: 0xffffff }),
            );
            halo.rotation.x = Math.PI / 2;
            halo.position.y = 26;
            marker.add(halo);

            marker.position.set(p.x, 0, p.z);
            routeGroup.add(marker);
          });

          // Frame camera cleanly using Box3 spanning every waypoint on the route
          const routeBox = new THREE.Box3();
          pts.forEach((p) => routeBox.expandByPoint(p));
          const rCenter = new THREE.Vector3();
          const rSize = new THREE.Vector3();
          routeBox.getCenter(rCenter);
          routeBox.getSize(rSize);
          const diag = Math.max(220, Math.hypot(rSize.x, rSize.z));
          const camDist = diag * 0.92 + 120;
          _targetLook.set(rCenter.x, 8, rCenter.z);
          _targetPos.set(rCenter.x - camDist * 0.48, Math.max(180, camDist * 0.62), rCenter.z + camDist * 0.68);
          transitioning = true;
        }
        requestRender();
      };

      const applyCameraTarget = (
        pos: [number, number, number],
        look: [number, number, number],
      ) => {
        _targetPos.set(...pos);
        _targetLook.set(...look);
        transitioning = true;
        requestRender();
      };

      const exportGLB = async () => {
        const filename = 'IITH_Campus360_Final_Release.glb';
        stateRef.current.onExportStatus?.(`Exporting ${filename}...`);
        const hidden: THREE.Object3D[] = [];
        fullCampusRoot.traverse((o) => {
          if (o.userData?.isHitProxy && o.visible) {
            o.visible = false;
            hidden.push(o);
          }
        });
        const exporter = new GLTFExporter();
        return new Promise<void>((resolve) => {
          exporter.parse(
            fullCampusRoot,
            (result) => {
              hidden.forEach((o) => (o.visible = true));
              if (result instanceof ArrayBuffer) {
                downloadBinaryGLB(result, filename);
              } else {
                downloadBinaryGLB(
                  new TextEncoder().encode(JSON.stringify(result)).buffer,
                  filename.replace('.glb', '.gltf'),
                );
              }
              stateRef.current.onExportStatus?.(`Saved ${filename}`);
              window.setTimeout(() => stateRef.current.onExportStatus?.(null), 2800);
              resolve();
            },
            (err) => {
              hidden.forEach((o) => (o.visible = true));
              console.error('Full campus GLB export failed:', err);
              stateRef.current.onExportStatus?.('Full Campus GLB export failed');
              window.setTimeout(() => stateRef.current.onExportStatus?.(null), 2800);
              resolve();
            },
            { binary: true },
          );
        });
      };

      const capturePng = () => {
        renderer.render(scene, camera);
        const filename = `IITH_Campus360_FullCampus_${stateRef.current.lighting}.png`;
        const a = document.createElement('a');
        a.href = renderer.domElement.toDataURL('image/png');
        a.download = filename;
        document.body.appendChild(a);
        a.click();
        document.body.removeChild(a);
        stateRef.current.onExportStatus?.(`Saved ${filename}`);
        window.setTimeout(() => stateRef.current.onExportStatus?.(null), 2400);
      };

      apiRef.current = {
        applyCameraTarget,
        applyLighting,
        applyVisibility,
        updateSelection,
        updateRoute,
        exportGLB,
        capturePng,
      };

      controls.addEventListener('start', () => {
        transitioning = false;
      });
      controls.addEventListener('change', requestRender);

      const raycaster = new THREE.Raycaster();
      const pointer = new THREE.Vector2();
      let downPos = { x: 0, y: 0 };

      const onPointerDown = (e: PointerEvent) => {
        downPos = { x: e.clientX, y: e.clientY };
      };
      const onPointerUp = (e: PointerEvent) => {
        if (Math.hypot(e.clientX - downPos.x, e.clientY - downPos.y) > 6) return;
        const rect = renderer.domElement.getBoundingClientRect();
        pointer.x = ((e.clientX - rect.left) / rect.width) * 2 - 1;
        pointer.y = -((e.clientY - rect.top) / rect.height) * 2 + 1;

        // First test layer-1 hit proxies for S04/S05 registered buildings
        raycaster.layers.set(1);
        raycaster.setFromCamera(pointer, camera);
        const vis = stateRef.current.sectorVisibility;
        const activeProxies = registeredHitProxies.filter(
          (p) => vis[p.userData.sector as SectorCode],
        );
        const proxyHits = raycaster.intersectObjects(activeProxies, false);
        if (proxyHits.length > 0) {
          stateRef.current.onSelect(String(proxyHits[0].object.userData.canonicalId));
          return;
        }

        // Next test S01/S02/S03 visible building meshes on default layer 0
        raycaster.layers.set(0);
        raycaster.setFromCamera(pointer, camera);
        const roots = pickableRoots.filter((r) => {
          if (r === s01Group) return vis.S01;
          if (r === s02Res.root) return vis.S02;
          return vis.S03;
        });
        const hits = raycaster.intersectObjects(roots, true);
        for (const h of hits) {
          const cid = resolveCanonicalId(h.object);
          if (cid) {
            stateRef.current.onSelect(cid);
            return;
          }
        }
        stateRef.current.onSelect(null);
      };

      renderer.domElement.addEventListener('pointerdown', onPointerDown);
      renderer.domElement.addEventListener('pointerup', onPointerUp);

      const onResize = () => {
        if (!container) return;
        const w = container.clientWidth || window.innerWidth;
        const h = container.clientHeight || window.innerHeight;
        camera.aspect = w / h;
        camera.updateProjectionMatrix();
        renderer.setSize(w, h);
        requestRender();
      };
      window.addEventListener('resize', onResize);

      if (!isSoftwareGl) renderer.compile(scene, camera);
      applyLighting(stateRef.current.lighting);
      applyVisibility();
      if (stateRef.current.activeRoute?.ok) updateRoute(stateRef.current.activeRoute);
      requestRender();

      return () => {
        window.removeEventListener('resize', onResize);
        renderer.domElement.removeEventListener('pointerdown', onPointerDown);
        renderer.domElement.removeEventListener('pointerup', onPointerUp);
        renderer.domElement.removeEventListener('webglcontextlost', onContextLost);
        cancelAnimationFrame(frameId);
        clearTimeout(frameId);
        controls.dispose();

        // Dispose unique geometries & S03 materials
        const seenGeos = new Set<THREE.BufferGeometry>();
        const seenS03Mats = new Set<THREE.Material>();
        Object.values(s03Mats).forEach((m) => {
          if (m instanceof THREE.Material) seenS03Mats.add(m);
        });
        scene.traverse((obj) => {
          if (obj instanceof THREE.Mesh || obj instanceof THREE.Line || obj instanceof THREE.LineSegments) {
            if (obj.geometry && !seenGeos.has(obj.geometry)) {
              seenGeos.add(obj.geometry);
              obj.geometry.dispose();
            }
          }
        });
        seenS03Mats.forEach((m) => {
          const std = m as THREE.MeshStandardMaterial;
          std.map?.dispose();
          std.roughnessMap?.dispose();
          std.normalMap?.dispose();
          m.dispose();
        });
        selRingMat.dispose();
        campusMats.dispose();
        s01Mats.dispose();
        s02Mats.dispose();
        s04Mats.dispose();
        envRT.dispose();
        renderer.dispose();
        if (renderer.domElement.parentNode === container) {
          container.removeChild(renderer.domElement);
        }
        apiRef.current = null;
      };
    }, []);

    return <div ref={mountRef} className="w-full h-full select-none" />;
  },
);
