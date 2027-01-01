import { forwardRef, useEffect, useImperativeHandle, useRef } from 'react';
import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import { GLTFExporter } from 'three/addons/exporters/GLTFExporter.js';
import { SECTOR_04_BUILDINGS } from './Sector_04_Faculty_Staff_Support/sector04Data';
import { SECTOR_05_BUILDINGS } from './Sector_05_Hospital_Research/sector05Data';
import type { ProjectedLabel } from './Sector_04_Faculty_Staff_Support/types';
import type { RouteResult } from './Sector_05_Hospital_Research/navigation';

export type CampusLightingPreset = 'day' | 'golden' | 'night' | 'clay';
import { createSector04Materials } from './Sector_04_Faculty_Staff_Support/models/materials';
import { buildInternationalGuestHouse } from './Sector_04_Faculty_Staff_Support/models/InternationalGuestHouse';
import { buildConventionCentre } from './Sector_04_Faculty_Staff_Support/models/ConventionCentre';
import { buildFacultyTower } from './Sector_04_Faculty_Staff_Support/models/FacultyTower';
import { buildStaffTower } from './Sector_04_Faculty_Staff_Support/models/StaffTower';
import {
  buildIstharaFoodCourt,
  buildTechnologyResearchPark,
} from './Sector_04_Faculty_Staff_Support/models/TechnologyResearchPark';
import { buildTechnologyInnovationPark } from './Sector_04_Faculty_Staff_Support/models/TechnologyInnovationPark';
import { buildSchoolBuilding } from './Sector_04_Faculty_Staff_Support/models/SchoolBuilding';
import { buildPGLabs } from './Sector_04_Faculty_Staff_Support/models/PGLabs';
import {
  buildBadmintonShed,
  buildSwimmingPoolShed,
} from './Sector_04_Faculty_Staff_Support/models/SupportSheds';
import { buildSector04Roads } from './Sector_04_Faculty_Staff_Support/models/Sector04Roads';
import { buildSector04Pathways } from './Sector_04_Faculty_Staff_Support/models/Sector04Pathways';
import { buildSector04Landscaping } from './Sector_04_Faculty_Staff_Support/models/Sector04Landscaping';
import { buildHospitalBuilding } from './Sector_05_Hospital_Research/models/HospitalBuilding';
import { buildMarriedStudentHousing } from './Sector_05_Hospital_Research/models/MarriedStudentHousing';
import { buildCoreLabs } from './Sector_05_Hospital_Research/models/CoreLabs';
import { buildCentralWorkshop } from './Sector_05_Hospital_Research/models/CentralWorkshop';
import {
  buildShedLab02A,
  buildShedLab02B,
} from './Sector_05_Hospital_Research/models/WorkshopShed';
import { buildZone2UtilityBuilding } from './Sector_05_Hospital_Research/models/Zone2UtilityBuildings';
import { buildSector05Environment } from './Sector_05_Hospital_Research/models/Sector05Environment';

export type ActiveSectorMode = 'sector04' | 'sector05' | 'full';

export interface CampusBuildingSummary {
  id: string;
  name: string;
  shortName: string;
  sector: 'sector04' | 'sector05';
  zone: string;
  position: { x: number; z: number };
  wgs84: { lat: number; lon: number };
  footprint: { width: number; depth: number };
  floorLabel: string;
  heightM: number;
  summary: string;
  architecturalFeatures: string[];
  pois: Array<{ id: string; name: string; category: string; floor: string; description: string; restricted?: boolean }>;
  sourceRefs: string[];
  cameraOffset: { dx: number; dy: number; dz: number };
  verificationStatus?: string;
  linkedCanonicalId?: string;
  linkedSector?: string;
  architect?: string;
  completed?: string;
  category: string;
}

export const ALL_CAMPUS_BUILDINGS: CampusBuildingSummary[] = [
  ...SECTOR_04_BUILDINGS.map((b) => ({ ...b, sector: 'sector04' as const })),
  ...SECTOR_05_BUILDINGS.map((b) => ({ ...b, sector: 'sector05' as const })),
];

export interface Campus360SceneHandle {
  focusBuilding: (buildingId: string) => void;
  focusSectorPreset: (key: string) => void;
  exportActiveGLB: () => Promise<void>;
  exportBuildingGLB: (buildingId: string) => Promise<void>;
  captureScreenshot: () => void;
}

interface Campus360SceneProps {
  activeSector: ActiveSectorMode;
  selectedId: string | null;
  hoveredId: string | null;
  lighting: CampusLightingPreset;
  showRoads: boolean;
  showTrees: boolean;
  showLabels: boolean;
  activeRoute: RouteResult | null;
  onSelect: (id: string | null) => void;
  onHover: (id: string | null) => void;
  onLabelsUpdate: (labels: ProjectedLabel[]) => void;
  onAzimuthUpdate?: (deg: number) => void;
  onExportStatus?: (msg: string | null) => void;
}

const _projVec = new THREE.Vector3();
const _targetPos = new THREE.Vector3();
const _targetLook = new THREE.Vector3();
const _tempBox = new THREE.Box3();
const _boxSize = new THREE.Vector3();
const _boxCenter = new THREE.Vector3();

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

const SECTOR_PRESETS: Record<
  string,
  { pos: [number, number, number]; look: [number, number, number] }
> = {
  s04_overview: { pos: [-225, 225, 315], look: [20, 8, 12] },
  s04_igh: { pos: [30, 62, -62], look: [-60, 8, -165] },
  s04_cce: { pos: [205, 58, 36], look: [112, 8, -56] },
  s04_trp_tip: { pos: [285, 92, 232], look: [148, 10, 134] },
  s04_towers: { pos: [-168, 86, 126], look: [-68, 28, -10] },
  s05_overview: { pos: [-510, 175, 240], look: [-372, 6, 48] },
  s05_hospital: { pos: [-282, 48, 92], look: [-352, 6, 24] },
  s05_msh: { pos: [-265, 52, -32], look: [-348, 8, -90] },
  s05_corelabs: { pos: [-520, 56, 198], look: [-448, 8, 128] },
  s05_workshop: { pos: [-260, 48, 225], look: [-340, 6, 148] },
  full_overview: { pos: [-260, 320, 520], look: [-140, 8, 38] },
};

export const Campus360Scene = forwardRef<Campus360SceneHandle, Campus360SceneProps>(
  function Campus360Scene(
    {
      activeSector,
      selectedId,
      hoveredId,
      lighting,
      showRoads,
      showTrees,
      showLabels,
      activeRoute,
      onSelect,
      onHover,
      onLabelsUpdate,
      onAzimuthUpdate,
      onExportStatus,
    },
    ref,
  ) {
    const mountRef = useRef<HTMLDivElement>(null);

    const stateRef = useRef({
      activeSector,
      selectedId,
      hoveredId,
      lighting,
      showRoads,
      showTrees,
      showLabels,
      onSelect,
      onHover,
      onLabelsUpdate,
      onAzimuthUpdate,
      onExportStatus,
    });
    stateRef.current = {
      activeSector,
      selectedId,
      hoveredId,
      lighting,
      showRoads,
      showTrees,
      showLabels,
      onSelect,
      onHover,
      onLabelsUpdate,
      onAzimuthUpdate,
      onExportStatus,
    };

    const apiRef = useRef<{
      applyCameraTarget: (pos: [number, number, number], look: [number, number, number]) => void;
      applyLighting: (preset: CampusLightingPreset) => void;
      applySectorAndVisibility: () => void;
      updateSelectionBox: (id: string | null, hoverId: string | null) => void;
      updateRouteMesh: (route: RouteResult | null) => void;
      exportTarget: (target: THREE.Object3D, filename: string) => Promise<void>;
      capturePng: () => void;
      buildingGroups: Map<string, THREE.Group>;
      s04Root: THREE.Group;
      s05Root: THREE.Group;
      fullRoot: THREE.Group;
    } | null>(null);

    useImperativeHandle(ref, () => ({
      focusBuilding: (buildingId: string) => {
        const b = ALL_CAMPUS_BUILDINGS.find((x) => x.id === buildingId);
        if (!b || !apiRef.current) return;
        apiRef.current.applyCameraTarget(
          [
            b.position.x + b.cameraOffset.dx,
            b.cameraOffset.dy,
            b.position.z + b.cameraOffset.dz,
          ],
          [b.position.x, Math.min(b.heightM * 0.4, 20), b.position.z],
        );
      },
      focusSectorPreset: (key: string) => {
        const p = SECTOR_PRESETS[key];
        if (!p || !apiRef.current) return;
        apiRef.current.applyCameraTarget(p.pos, p.look);
      },
      exportActiveGLB: async () => {
        if (!apiRef.current) return;
        if (stateRef.current.activeSector === 'sector04') {
          await apiRef.current.exportTarget(
            apiRef.current.s04Root,
            'IITH_Sector_04_Final.glb',
          );
        } else if (stateRef.current.activeSector === 'sector05') {
          await apiRef.current.exportTarget(
            apiRef.current.s05Root,
            'IITH_Sector_05_Final.glb',
          );
        } else {
          await apiRef.current.exportTarget(
            apiRef.current.fullRoot,
            'IITH_Campus360_S04_S05.glb',
          );
        }
      },
      exportBuildingGLB: async (buildingId: string) => {
        const grp = apiRef.current?.buildingGroups.get(buildingId);
        if (!grp || !apiRef.current) return;
        await apiRef.current.exportTarget(grp, `${buildingId}.glb`);
      },
      captureScreenshot: () => {
        apiRef.current?.capturePng();
      },
    }));

    useEffect(() => {
      apiRef.current?.applyLighting(lighting);
    }, [lighting]);

    useEffect(() => {
      apiRef.current?.applySectorAndVisibility();
    }, [activeSector, showRoads, showTrees, showLabels]);

    useEffect(() => {
      apiRef.current?.updateSelectionBox(selectedId, hoveredId);
    }, [selectedId, hoveredId]);

    useEffect(() => {
      apiRef.current?.updateRouteMesh(activeRoute);
    }, [activeRoute]);

    useEffect(() => {
      const container = mountRef.current;
      if (!container) return;

      const isSoftwareGl = (() => {
        const gl = document.createElement('canvas').getContext('webgl2');
        if (!gl) return true;
        const ext = gl.getExtension('WEBGL_debug_renderer_info');
        const param = ext ? ext.UNMASKED_RENDERER_WEBGL : gl.RENDERER;
        const gpu = String(gl.getParameter(param));
        gl.getExtension('WEBGL_lose_context')?.loseContext();
        return /SwiftShader|llvmpipe|softpipe|Software|Basic Render/i.test(gpu);
      })();

      const renderer = new THREE.WebGLRenderer({
        antialias: !isSoftwareGl,
        powerPreference: 'high-performance',
      });
      renderer.outputColorSpace = THREE.SRGBColorSpace;
      renderer.toneMapping = THREE.ACESFilmicToneMapping;
      renderer.toneMappingExposure = 1.06;
      renderer.setPixelRatio(isSoftwareGl ? 1 : Math.min(window.devicePixelRatio, 2));
      renderer.shadowMap.enabled = !isSoftwareGl;
      renderer.shadowMap.type = THREE.PCFSoftShadowMap;
      renderer.setSize(container.clientWidth, container.clientHeight);
      container.appendChild(renderer.domElement);

      const handleContextLost = (e: Event) => e.preventDefault();
      renderer.domElement.addEventListener('webglcontextlost', handleContextLost);

      const scene = new THREE.Scene();
      scene.background = new THREE.Color(0xdce6f0);
      scene.fog = new THREE.Fog(0xdce6f0, 560, 1480);

      const pmremGenerator = new THREE.PMREMGenerator(renderer);
      const envRT = pmremGenerator.fromScene(new RoomEnvironment(), 0.04);
      scene.environment = envRT.texture;
      pmremGenerator.dispose();

      const camera = new THREE.PerspectiveCamera(
        42,
        container.clientWidth / container.clientHeight,
        1.5,
        2900,
      );
      camera.position.set(...SECTOR_PRESETS.s05_overview.pos);

      const controls = new OrbitControls(camera, renderer.domElement);
      controls.target.set(...SECTOR_PRESETS.s05_overview.look);
      controls.enableDamping = !isSoftwareGl;
      controls.dampingFactor = 0.07;
      controls.maxPolarAngle = Math.PI * 0.485;
      controls.minDistance = 28;
      controls.maxDistance = 1050;
      controls.update();

      const hemiLight = new THREE.HemisphereLight(0xbdd6ef, 0x8d836f, 0.85);
      hemiLight.position.set(0, 220, 0);
      scene.add(hemiLight);

      const sunLight = new THREE.DirectionalLight(0xfff1dc, 2.05);
      sunLight.position.set(220, 320, 220);
      sunLight.castShadow = true;
      sunLight.shadow.mapSize.set(2048, 2048);
      const sd = 460;
      sunLight.shadow.camera.left = -sd;
      sunLight.shadow.camera.right = sd;
      sunLight.shadow.camera.top = sd;
      sunLight.shadow.camera.bottom = -sd;
      sunLight.shadow.camera.near = 60;
      sunLight.shadow.camera.far = 1150;
      sunLight.shadow.bias = -0.0005;
      sunLight.shadow.normalBias = 0.04;
      scene.add(sunLight);

      const rimLight = new THREE.DirectionalLight(0xa4c8eb, 0.55);
      rimLight.position.set(-320, 140, -260);
      scene.add(rimLight);

      const mats = createSector04Materials(renderer.capabilities.getMaxAnisotropy());

      const fullRoot = new THREE.Group();
      fullRoot.name = 'IITH_Campus360_Full';
      scene.add(fullRoot);

      // ----- SECTOR 04 (Unmodified existing builders) -----
      const s04Root = new THREE.Group();
      s04Root.name = 'IITH_Sector_04_Faculty_Staff_Support';
      const s04Env = buildSector04Landscaping(mats);
      const s04Roads = buildSector04Roads(mats);
      const s04Paths = buildSector04Pathways(mats);
      s04Root.add(s04Env.terrainGroup, s04Roads, s04Paths, s04Env.foliageGroup);
      const s04BuildingsGrp = new THREE.Group();
      s04Root.add(s04BuildingsGrp);

      // ----- SECTOR 05 (Independent Zone 2 digital twin) -----
      const s05Root = new THREE.Group();
      s05Root.name = 'IITH_Sector_05_Hospital_Research';
      const s05Env = buildSector05Environment(mats);
      s05Root.add(s05Env.terrainGroup, s05Env.roadsGroup, s05Env.foliageGroup);
      const s05BuildingsGrp = new THREE.Group();
      s05Root.add(s05BuildingsGrp);

      fullRoot.add(s04Root, s05Root);

      const buildingGroups = new Map<string, THREE.Group>();
      const hitProxies: THREE.Object3D[] = [];
      const originalMaterials = new Map<THREE.Mesh, THREE.Material | THREE.Material[]>();

      const builders: Record<string, () => THREE.Group> = {
        // Sector 04
        'IITH-SUP-IGH-001': () => buildInternationalGuestHouse(mats),
        'IITH-RES-FT1-001': () => buildFacultyTower('FT-1', 'IITH-RES-FT1-001', mats),
        'IITH-RES-FT2-001': () => buildFacultyTower('FT-2', 'IITH-RES-FT2-001', mats),
        'IITH-RES-FT3-001': () => buildFacultyTower('FT-3', 'IITH-RES-FT3-001', mats),
        'IITH-RES-ST1-001': () => buildStaffTower('ST-1', 'IITH-RES-ST1-001', mats),
        'IITH-RES-ST2-001': () => buildStaffTower('ST-2', 'IITH-RES-ST2-001', mats),
        'IITH-SUP-CCE-001': () => buildConventionCentre(mats),
        'IITH-SUP-TRP-001': () => buildTechnologyResearchPark(mats),
        'IITH-SUP-IST-001': () => buildIstharaFoodCourt(mats),
        'IITH-SUP-TIP-001': () => buildTechnologyInnovationPark(mats),
        'IITH-SUP-SCH-001': () => buildSchoolBuilding(mats),
        'IITH-SUP-PGL-001': () => buildPGLabs(mats),
        'IITH-SUP-BDS-001': () => buildBadmintonShed(mats),
        'IITH-SUP-SPS-001': () => buildSwimmingPoolShed(mats),
        // Sector 05
        'IITH-HR-HOSP-001': () => buildHospitalBuilding(mats),
        'IITH-HR-MSH-001': () => buildMarriedStudentHousing('MSH-A', 'IITH-HR-MSH-001', mats),
        'IITH-HR-MSH-002': () => buildMarriedStudentHousing('MSH-B', 'IITH-HR-MSH-002', mats),
        'IITH-HR-CORELAB-001': () => buildCoreLabs(mats),
        'IITH-HR-CWS-001': () => buildCentralWorkshop(mats),
        'IITH-HR-SHED-02A': () => buildShedLab02A(mats),
        'IITH-HR-SHED-02B': () => buildShedLab02B(mats),
        'IITH-HR-UTIL-001': () => buildZone2UtilityBuilding(mats),
      };

      ALL_CAMPUS_BUILDINGS.forEach((rec) => {
        const make = builders[rec.id];
        if (!make) return;
        const grp = make();
        grp.position.set(rec.position.x, 0, rec.position.z);
        grp.traverse((obj) => {
          if (obj.userData?.isHitProxy) {
            obj.userData.sector = rec.sector;
            hitProxies.push(obj);
          } else if (obj instanceof THREE.Mesh) {
            originalMaterials.set(obj, obj.material);
          }
        });
        if (rec.sector === 'sector04') s04BuildingsGrp.add(grp);
        else s05BuildingsGrp.add(grp);
        buildingGroups.set(rec.id, grp);
      });

      // Selection cage & 3D navigation route line
      const highlightCage = new THREE.Mesh(
        new THREE.BoxGeometry(1, 1, 1),
        mats.selectionOutline,
      );
      highlightCage.visible = false;
      highlightCage.renderOrder = 10;
      scene.add(highlightCage);

      const routeGroup = new THREE.Group();
      routeGroup.name = 'Sector_05_Active_Route';
      scene.add(routeGroup);

      let transitioning = false;
      let lastTime = performance.now();
      let frameId = 0;
      let renderBusy = false;
      let renderDirty = false;
      let lastLabelUpdate = 0;

      const updateProjectedLabels = (force = false) => {
        if (!stateRef.current.showLabels) {
          stateRef.current.onLabelsUpdate([]);
          return;
        }
        const now = performance.now();
        if (!force && now - lastLabelUpdate < 60) return;
        lastLabelUpdate = now;

        const w = container.clientWidth;
        const h = container.clientHeight;
        const mode = stateRef.current.activeSector;
        const out: ProjectedLabel[] = [];

        ALL_CAMPUS_BUILDINGS.forEach((b) => {
          if (mode === 'sector04' && b.sector !== 'sector04') return;
          if (mode === 'sector05' && b.sector !== 'sector05') return;
          _projVec.set(b.position.x, b.heightM + 4.5, b.position.z);
          const dist = camera.position.distanceTo(_projVec);
          _projVec.project(camera);
          const visible =
            _projVec.z >= -1 &&
            _projVec.z <= 1 &&
            _projVec.x >= -1.08 &&
            _projVec.x <= 1.08 &&
            _projVec.y >= -1.08 &&
            _projVec.y <= 1.08;
          out.push({
            id: b.id,
            name: b.name,
            shortName: b.shortName,
            code: b.id,
            category: b.category as ProjectedLabel['category'],
            x: ((_projVec.x + 1) / 2) * w,
            y: ((-_projVec.y + 1) / 2) * h,
            visible,
            distance: dist,
          });
        });
        stateRef.current.onLabelsUpdate(out);
        if (stateRef.current.onAzimuthUpdate) {
          stateRef.current.onAzimuthUpdate(
            Math.round(THREE.MathUtils.radToDeg(controls.getAzimuthalAngle())),
          );
        }
      };

      const afterDraw = (cb: () => void) => {
        const gl = renderer.getContext() as WebGL2RenderingContext;
        if (!gl.fenceSync) {
          frameId = window.setTimeout(cb, 80);
          return;
        }
        const sync = gl.fenceSync(gl.SYNC_GPU_COMMANDS_COMPLETE, 0);
        gl.flush();
        const poll = () => {
          const status = sync && gl.getSyncParameter(sync, gl.SYNC_STATUS);
          if (status === gl.UNSIGNALED) {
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
              camera.position.distanceTo(_targetPos) < 0.8 &&
              controls.target.distanceTo(_targetLook) < 0.6
            ) {
              camera.position.copy(_targetPos);
              controls.target.copy(_targetLook);
              transitioning = false;
            }
          }

          controls.update();
          renderer.render(scene, camera);
          updateProjectedLabels(transitioning);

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
        originalMaterials.forEach((origMat, mesh) => {
          mesh.material = isClay ? mats.clayNeutral : origMat;
        });

        if (preset === 'day') {
          scene.background = new THREE.Color(0xdce6f0);
          (scene.fog as THREE.Fog).color.setHex(0xdce6f0);
          sunLight.color.setHex(0xfff1dc);
          sunLight.intensity = 2.05;
          sunLight.position.set(220, 320, 220);
          hemiLight.color.setHex(0xbdd6ef);
          hemiLight.groundColor.setHex(0x8d836f);
          hemiLight.intensity = 0.85;
          rimLight.color.setHex(0xa4c8eb);
          rimLight.intensity = 0.55;
          renderer.toneMappingExposure = 1.06;
          mats.glassFacade.emissive.setHex(0x000000);
          mats.glassFacade.emissiveIntensity = 0;
          mats.glassDark.emissive.setHex(0x000000);
          mats.glassDark.emissiveIntensity = 0;
        } else if (preset === 'golden') {
          scene.background = new THREE.Color(0xecc29c);
          (scene.fog as THREE.Fog).color.setHex(0xe5bd9b);
          sunLight.color.setHex(0xffb268);
          sunLight.intensity = 2.65;
          sunLight.position.set(-340, 88, 175);
          hemiLight.color.setHex(0xf4c9a2);
          hemiLight.groundColor.setHex(0x624f42);
          hemiLight.intensity = 0.82;
          rimLight.color.setHex(0x9fb8db);
          rimLight.intensity = 0.45;
          renderer.toneMappingExposure = 1.12;
          mats.glassFacade.emissive.setHex(0xf5b873);
          mats.glassFacade.emissiveIntensity = 0.24;
          mats.glassDark.emissive.setHex(0xeaa055);
          mats.glassDark.emissiveIntensity = 0.18;
        } else if (preset === 'night') {
          scene.background = new THREE.Color(0x0e1624);
          (scene.fog as THREE.Fog).color.setHex(0x101928);
          sunLight.color.setHex(0x8db0e6);
          sunLight.intensity = 0.78;
          sunLight.position.set(-180, 220, -160);
          hemiLight.color.setHex(0x2a3f66);
          hemiLight.groundColor.setHex(0x1b1e24);
          hemiLight.intensity = 0.58;
          rimLight.color.setHex(0x476a9c);
          rimLight.intensity = 0.35;
          renderer.toneMappingExposure = 0.98;
          mats.glassFacade.emissive.setHex(0xffd28a);
          mats.glassFacade.emissiveIntensity = 0.52;
          mats.glassDark.emissive.setHex(0xf5ba68);
          mats.glassDark.emissiveIntensity = 0.42;
        } else {
          scene.background = new THREE.Color(0xe8e9ec);
          (scene.fog as THREE.Fog).color.setHex(0xe8e9ec);
          sunLight.color.setHex(0xffffff);
          sunLight.intensity = 1.55;
          sunLight.position.set(180, 280, 180);
          hemiLight.color.setHex(0xf2f4f7);
          hemiLight.groundColor.setHex(0x9a9c9f);
          hemiLight.intensity = 1.0;
          rimLight.color.setHex(0xd4d8de);
          rimLight.intensity = 0.4;
          renderer.toneMappingExposure = 1.02;
          mats.glassFacade.emissive.setHex(0x000000);
          mats.glassFacade.emissiveIntensity = 0;
          mats.glassDark.emissive.setHex(0x000000);
          mats.glassDark.emissiveIntensity = 0;
        }
        requestRender();
      };

      const applySectorAndVisibility = () => {
        const mode = stateRef.current.activeSector;
        s04Root.visible = mode === 'sector04' || mode === 'full';
        s05Root.visible = mode === 'sector05' || mode === 'full';

        s04Roads.visible = stateRef.current.showRoads;
        s04Paths.visible = stateRef.current.showRoads;
        s05Env.roadsGroup.visible = stateRef.current.showRoads;

        s04Env.foliageGroup.visible = stateRef.current.showTrees;
        s05Env.foliageGroup.visible = stateRef.current.showTrees;

        updateProjectedLabels(true);
        requestRender();
      };

      const updateSelectionBox = (selId: string | null, hovId: string | null) => {
        const activeId = selId || hovId;
        if (!activeId) {
          highlightCage.visible = false;
          requestRender();
          return;
        }
        const grp = buildingGroups.get(activeId);
        if (!grp) {
          highlightCage.visible = false;
          requestRender();
          return;
        }
        _tempBox.setFromObject(grp);
        _tempBox.getSize(_boxSize);
        _tempBox.getCenter(_boxCenter);
        highlightCage.scale.set(_boxSize.x + 2, _boxSize.y + 1.5, _boxSize.z + 2);
        highlightCage.position.copy(_boxCenter);
        mats.selectionOutline.color.setHex(selId ? 0x1e6c78 : 0x2c5c78);
        highlightCage.visible = true;
        requestRender();
      };

      const updateRouteMesh = (route: RouteResult | null) => {
        while (routeGroup.children.length > 0) {
          const child = routeGroup.children.pop()!;
          if (child instanceof THREE.Mesh) {
            child.geometry.dispose();
            (child.material as THREE.Material).dispose();
          }
        }
        if (route && route.found && route.nodes.length >= 2) {
          const pts = route.nodes.map((n) => new THREE.Vector3(n.x, 1.15, n.z));
          const curve = new THREE.CatmullRomCurve3(pts, false, 'catmullrom', 0.05);
          const tube = new THREE.Mesh(
            new THREE.TubeGeometry(curve, pts.length * 8, 0.72, 8, false),
            new THREE.MeshBasicMaterial({ color: 0x1e6c78 }),
          );
          routeGroup.add(tube);

          // Start & destination marker discs
          [pts[0], pts[pts.length - 1]].forEach((p, idx) => {
            const marker = new THREE.Mesh(
              new THREE.CylinderGeometry(2.2, 2.2, 0.6, 16),
              new THREE.MeshBasicMaterial({ color: idx === 0 ? 0x16a34a : 0xc0322b }),
            );
            marker.position.set(p.x, 1.0, p.z);
            routeGroup.add(marker);
          });
        }
        requestRender();
      };

      const applyCameraTarget = (
        pos: [number, number, number],
        look: [number, number, number],
      ) => {
        _targetPos.set(pos[0], pos[1], pos[2]);
        _targetLook.set(look[0], look[1], look[2]);
        transitioning = true;
        requestRender();
      };

      const exportTarget = async (target: THREE.Object3D, filename: string) => {
        stateRef.current.onExportStatus?.(`Exporting ${filename}...`);
        const exporter = new GLTFExporter();
        return new Promise<void>((resolve) => {
          const hidden: THREE.Object3D[] = [];
          target.traverse((o) => {
            if (o.userData?.isHitProxy && o.visible) {
              o.visible = false;
              hidden.push(o);
            }
          });
          exporter.parse(
            target,
            (result) => {
              hidden.forEach((o) => (o.visible = true));
              if (result instanceof ArrayBuffer) {
                downloadBinaryGLB(result, filename);
              } else {
                const json = JSON.stringify(result);
                downloadBinaryGLB(new TextEncoder().encode(json).buffer, filename.replace('.glb', '.gltf'));
              }
              stateRef.current.onExportStatus?.(`Saved ${filename}`);
              window.setTimeout(() => stateRef.current.onExportStatus?.(null), 2600);
              resolve();
            },
            (err) => {
              hidden.forEach((o) => (o.visible = true));
              console.error('GLB export error:', err);
              stateRef.current.onExportStatus?.('Export failed');
              window.setTimeout(() => stateRef.current.onExportStatus?.(null), 2600);
              resolve();
            },
            { binary: true },
          );
        });
      };

      const capturePng = () => {
        renderer.render(scene, camera);
        const dataUrl = renderer.domElement.toDataURL('image/png');
        const mode = stateRef.current.activeSector;
        const filename = `IITH_Campus360_${mode}_${stateRef.current.lighting}.png`;
        const a = document.createElement('a');
        a.href = dataUrl;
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
        applySectorAndVisibility,
        updateSelectionBox,
        updateRouteMesh,
        exportTarget,
        capturePng,
        buildingGroups,
        s04Root,
        s05Root,
        fullRoot,
      };

      controls.addEventListener('start', () => {
        transitioning = false;
      });
      controls.addEventListener('change', () => requestRender());

      const raycaster = new THREE.Raycaster();
      raycaster.layers.set(1);
      const pointer = new THREE.Vector2();
      let pointerDownPos = { x: 0, y: 0 };
      let lastHoverCheck = 0;

      const pickBuilding = (e: PointerEvent): string | null => {
        const mode = stateRef.current.activeSector;
        const activeProxies = hitProxies.filter(
          (p) => mode === 'full' || p.userData.sector === mode,
        );
        const rect = renderer.domElement.getBoundingClientRect();
        pointer.x = ((e.clientX - rect.left) / rect.width) * 2 - 1;
        pointer.y = -((e.clientY - rect.top) / rect.height) * 2 + 1;
        raycaster.setFromCamera(pointer, camera);
        const hits = raycaster.intersectObjects(activeProxies, false);
        return hits.length > 0 ? (hits[0].object.userData.buildingId as string) : null;
      };

      const onPointerMove = (e: PointerEvent) => {
        const now = performance.now();
        if (now - lastHoverCheck < 55) return;
        lastHoverCheck = now;
        const id = pickBuilding(e);
        renderer.domElement.style.cursor = id ? 'pointer' : 'grab';
        if (id !== stateRef.current.hoveredId) stateRef.current.onHover(id);
      };
      const onPointerDown = (e: PointerEvent) => {
        pointerDownPos = { x: e.clientX, y: e.clientY };
      };
      const onPointerUp = (e: PointerEvent) => {
        if (Math.hypot(e.clientX - pointerDownPos.x, e.clientY - pointerDownPos.y) > 6) return;
        stateRef.current.onSelect(pickBuilding(e));
      };

      renderer.domElement.addEventListener('pointermove', onPointerMove);
      renderer.domElement.addEventListener('pointerdown', onPointerDown);
      renderer.domElement.addEventListener('pointerup', onPointerUp);

      const onResize = () => {
        if (!container) return;
        camera.aspect = container.clientWidth / container.clientHeight;
        camera.updateProjectionMatrix();
        renderer.setSize(container.clientWidth, container.clientHeight);
        requestRender();
      };
      window.addEventListener('resize', onResize);

      if (!isSoftwareGl) renderer.compile(scene, camera);
      applyLighting(stateRef.current.lighting);
      applySectorAndVisibility();
      requestRender();

      return () => {
        window.removeEventListener('resize', onResize);
        renderer.domElement.removeEventListener('pointermove', onPointerMove);
        renderer.domElement.removeEventListener('pointerdown', onPointerDown);
        renderer.domElement.removeEventListener('pointerup', onPointerUp);
        renderer.domElement.removeEventListener('webglcontextlost', handleContextLost);
        cancelAnimationFrame(frameId);
        clearTimeout(frameId);
        controls.dispose();
        mats.dispose();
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
