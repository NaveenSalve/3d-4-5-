import { forwardRef, useEffect, useImperativeHandle, useRef } from 'react';
import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import { GLTFExporter } from 'three/addons/exporters/GLTFExporter.js';
import { SECTOR_04_BUILDINGS } from './sector04Data';
import type { LightingPreset, ProjectedLabel } from './types';
import { createSector04Materials } from './models/materials';
import { buildInternationalGuestHouse } from './models/InternationalGuestHouse';
import { buildConventionCentre } from './models/ConventionCentre';
import { buildFacultyTower } from './models/FacultyTower';
import { buildStaffTower } from './models/StaffTower';
import {
  buildIstharaFoodCourt,
  buildTechnologyResearchPark,
} from './models/TechnologyResearchPark';
import { buildTechnologyInnovationPark } from './models/TechnologyInnovationPark';
import { buildSchoolBuilding } from './models/SchoolBuilding';
import { buildPGLabs } from './models/PGLabs';
import {
  buildBadmintonShed,
  buildSwimmingPoolShed,
} from './models/SupportSheds';
import { buildSector04Roads } from './models/Sector04Roads';
import { buildSector04Pathways } from './models/Sector04Pathways';
import { buildSector04Landscaping } from './models/Sector04Landscaping';

export interface Sector04SceneHandle {
  focusBuilding: (buildingId: string) => void;
  focusPreset: (preset: 'overview' | 'igh' | 'cce' | 'trp_tip' | 'towers') => void;
  exportFullGLB: () => Promise<void>;
  exportBuildingGLB: (buildingId: string) => Promise<void>;
}

interface Sector04SceneProps {
  selectedId: string | null;
  hoveredId: string | null;
  lighting: LightingPreset;
  showRoads: boolean;
  showTrees: boolean;
  showLabels: boolean;
  onSelect: (id: string | null) => void;
  onHover: (id: string | null) => void;
  onLabelsUpdate: (labels: ProjectedLabel[]) => void;
  onAzimuthUpdate?: (deg: number) => void;
  onExportStatus?: (msg: string | null) => void;
}

// Pre-allocated math helpers (zero GC inside frame loop)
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

const CAMERA_PRESETS = {
  overview: { pos: [-225, 225, 315] as const, look: [20, 8, 12] as const },
  igh: { pos: [30, 62, -62] as const, look: [-60, 8, -165] as const },
  cce: { pos: [205, 58, 36] as const, look: [112, 8, -56] as const },
  trp_tip: { pos: [285, 92, 232] as const, look: [148, 10, 134] as const },
  towers: { pos: [-168, 86, 126] as const, look: [-68, 28, -10] as const },
};

export const Sector04Scene = forwardRef<Sector04SceneHandle, Sector04SceneProps>(
  function Sector04Scene(
    {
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
    },
    ref,
  ) {
    const mountRef = useRef<HTMLDivElement>(null);

    // Refs to hold live state without tearing down WebGL canvas
    const stateRef = useRef({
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
      applyLighting: (preset: LightingPreset) => void;
      applyVisibility: () => void;
      updateSelectionBox: (id: string | null, hoverId: string | null) => void;
      exportTarget: (target: THREE.Object3D, filename: string) => Promise<void>;
      buildingGroups: Map<string, THREE.Group>;
      exportRoot: THREE.Group | null;
      requestRender: () => void;
    } | null>(null);

    useImperativeHandle(ref, () => ({
      focusBuilding: (buildingId: string) => {
        const b = SECTOR_04_BUILDINGS.find((x) => x.id === buildingId);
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
      focusPreset: (preset) => {
        if (!apiRef.current) return;
        const p = CAMERA_PRESETS[preset];
        apiRef.current.applyCameraTarget([...p.pos], [...p.look]);
      },
      exportFullGLB: async () => {
        if (!apiRef.current?.exportRoot) return;
        await apiRef.current.exportTarget(
          apiRef.current.exportRoot,
          'IITH_Sector_04_Final.glb',
        );
      },
      exportBuildingGLB: async (buildingId: string) => {
        const grp = apiRef.current?.buildingGroups.get(buildingId);
        if (!grp || !apiRef.current) return;
        await apiRef.current.exportTarget(grp, `${buildingId}.glb`);
      },
    }));

    // Sync lighting changes smoothly without rebuilding WebGL context
    useEffect(() => {
      apiRef.current?.applyLighting(lighting);
    }, [lighting]);

    // Sync visibility toggles
    useEffect(() => {
      apiRef.current?.applyVisibility();
    }, [showRoads, showTrees, showLabels]);

    // Sync selection / hover highlight wireframe
    useEffect(() => {
      apiRef.current?.updateSelectionBox(selectedId, hoveredId);
    }, [selectedId, hoveredId]);

    useEffect(() => {
      const container = mountRef.current;
      if (!container) return;

      // Software WebGL probe (never inspect userAgent)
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

      // Context loss safety
      const handleContextLost = (e: Event) => {
        e.preventDefault();
      };
      renderer.domElement.addEventListener('webglcontextlost', handleContextLost);

      const scene = new THREE.Scene();
      scene.background = new THREE.Color(0xdce6f0);
      scene.fog = new THREE.Fog(0xdce6f0, 420, 1150);

      // Mandatory procedural studio environment map for crisp metallic & glass PBR reflections
      const pmremGenerator = new THREE.PMREMGenerator(renderer);
      const envRT = pmremGenerator.fromScene(new RoomEnvironment(), 0.04);
      scene.environment = envRT.texture;
      pmremGenerator.dispose();

      const camera = new THREE.PerspectiveCamera(
        42,
        container.clientWidth / container.clientHeight,
        1.5,
        2400,
      );
      camera.position.set(...CAMERA_PRESETS.overview.pos);

      const controls = new OrbitControls(camera, renderer.domElement);
      controls.target.set(...CAMERA_PRESETS.overview.look);
      controls.enableDamping = !isSoftwareGl;
      controls.dampingFactor = 0.07;
      controls.maxPolarAngle = Math.PI * 0.485;
      controls.minDistance = 28;
      controls.maxDistance = 780;
      controls.update();

      // Balanced 3-point warm/cool outdoor rig (single primary shadow caster)
      const hemiLight = new THREE.HemisphereLight(0xbdd6ef, 0x8d836f, 0.85);
      hemiLight.position.set(0, 200, 0);
      scene.add(hemiLight);

      const sunLight = new THREE.DirectionalLight(0xfff1dc, 2.05);
      sunLight.position.set(220, 280, 180);
      sunLight.castShadow = true;
      sunLight.shadow.mapSize.set(2048, 2048);
      const sd = 290;
      sunLight.shadow.camera.left = -sd;
      sunLight.shadow.camera.right = sd;
      sunLight.shadow.camera.top = sd;
      sunLight.shadow.camera.bottom = -sd;
      sunLight.shadow.camera.near = 60;
      sunLight.shadow.camera.far = 920;
      sunLight.shadow.bias = -0.0005;
      sunLight.shadow.normalBias = 0.04;
      scene.add(sunLight);

      const rimLight = new THREE.DirectionalLight(0xa4c8eb, 0.55);
      rimLight.position.set(-220, 110, -240);
      scene.add(rimLight);

      // Build shared procedural PBR materials
      const mats = createSector04Materials(renderer.capabilities.getMaxAnisotropy());

      // Root exportable Sector 04 hierarchy
      const exportRoot = new THREE.Group();
      exportRoot.name = 'IITH_Sector_04_Faculty_Staff_Support';
      scene.add(exportRoot);

      // Environment layers
      const { terrainGroup, foliageGroup } = buildSector04Landscaping(mats);
      const roadsGroup = buildSector04Roads(mats);
      const pathwaysGroup = buildSector04Pathways(mats);
      exportRoot.add(terrainGroup, roadsGroup, pathwaysGroup, foliageGroup);

      // Modular architectural building instances
      const buildingsRoot = new THREE.Group();
      buildingsRoot.name = 'Sector_04_Buildings';
      exportRoot.add(buildingsRoot);

      const buildingGroups = new Map<string, THREE.Group>();
      const hitProxies: THREE.Object3D[] = [];
      const originalMaterials = new Map<THREE.Mesh, THREE.Material | THREE.Material[]>();

      const builders: Record<string, () => THREE.Group> = {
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
      };

      SECTOR_04_BUILDINGS.forEach((rec) => {
        const make = builders[rec.id];
        if (!make) return;
        const grp = make();
        grp.position.set(rec.position.x, 0, rec.position.z);
        if (rec.footprint.rotationDeg) {
          grp.rotation.y = THREE.MathUtils.degToRad(rec.footprint.rotationDeg);
        }
        grp.traverse((obj) => {
          if (obj.userData?.isHitProxy) {
            hitProxies.push(obj);
          } else if (obj instanceof THREE.Mesh) {
            originalMaterials.set(obj, obj.material);
          }
        });
        buildingsRoot.add(grp);
        buildingGroups.set(rec.id, grp);
      });

      // Selection & hover wireframe highlight cage (always clean & lightweight)
      const highlightCage = new THREE.Mesh(
        new THREE.BoxGeometry(1, 1, 1),
        mats.selectionOutline,
      );
      highlightCage.visible = false;
      highlightCage.renderOrder = 10;
      scene.add(highlightCage);

      // Camera smooth transition state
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
        const out: ProjectedLabel[] = [];

        SECTOR_04_BUILDINGS.forEach((b) => {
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
            category: b.category,
            x: ((_projVec.x + 1) / 2) * w,
            y: ((-_projVec.y + 1) / 2) * h,
            visible,
            distance: dist,
          });
        });
        stateRef.current.onLabelsUpdate(out);

        if (stateRef.current.onAzimuthUpdate) {
          const deg = Math.round(THREE.MathUtils.radToDeg(controls.getAzimuthalAngle()));
          stateRef.current.onAzimuthUpdate(deg);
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

      const applyLighting = (preset: LightingPreset) => {
        const isClay = preset === 'clay';
        originalMaterials.forEach((origMat, mesh) => {
          mesh.material = isClay ? mats.clayNeutral : origMat;
        });

        if (preset === 'day') {
          scene.background = new THREE.Color(0xdce6f0);
          (scene.fog as THREE.Fog).color.setHex(0xdce6f0);
          sunLight.color.setHex(0xfff1dc);
          sunLight.intensity = 2.05;
          sunLight.position.set(220, 280, 180);
          hemiLight.color.setHex(0xbdd6ef);
          hemiLight.groundColor.setHex(0x8d836f);
          hemiLight.intensity = 0.85;
          renderer.toneMappingExposure = 1.06;
        } else if (preset === 'sunset') {
          scene.background = new THREE.Color(0xe6c7a8);
          (scene.fog as THREE.Fog).color.setHex(0xe6c7a8);
          sunLight.color.setHex(0xffb470);
          sunLight.intensity = 2.4;
          sunLight.position.set(-280, 92, 160);
          hemiLight.color.setHex(0xa89ec2);
          hemiLight.groundColor.setHex(0x6e5848);
          hemiLight.intensity = 0.65;
          renderer.toneMappingExposure = 1.02;
        } else {
          scene.background = new THREE.Color(0xe8e9ec);
          (scene.fog as THREE.Fog).color.setHex(0xe8e9ec);
          sunLight.color.setHex(0xffffff);
          sunLight.intensity = 1.55;
          sunLight.position.set(180, 260, 160);
          hemiLight.color.setHex(0xf2f4f7);
          hemiLight.groundColor.setHex(0x9a9c9f);
          hemiLight.intensity = 1.0;
          renderer.toneMappingExposure = 1.0;
        }
        requestRender();
      };

      const applyVisibility = () => {
        roadsGroup.visible = stateRef.current.showRoads;
        pathwaysGroup.visible = stateRef.current.showRoads;
        foliageGroup.visible = stateRef.current.showTrees;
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
        mats.selectionOutline.color.setHex(selId ? 0xa63c2d : 0x2c5c78);
        highlightCage.visible = true;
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
          // Temporarily hide invisible raycast hit proxies during export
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
                stateRef.current.onExportStatus?.(`Saved ${filename}`);
              } else {
                const json = JSON.stringify(result);
                const buf = new TextEncoder().encode(json).buffer;
                downloadBinaryGLB(buf, filename.replace('.glb', '.gltf'));
                stateRef.current.onExportStatus?.(`Saved ${filename}`);
              }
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

      apiRef.current = {
        applyCameraTarget,
        applyLighting,
        applyVisibility,
        updateSelectionBox,
        exportTarget,
        buildingGroups,
        exportRoot,
        requestRender,
      };

      // Cancel camera transition immediately if user manually orbits
      controls.addEventListener('start', () => {
        transitioning = false;
      });
      controls.addEventListener('change', () => {
        requestRender();
      });

      // Layer-1 throttled raycasting for smooth hover & selection
      const raycaster = new THREE.Raycaster();
      raycaster.layers.set(1);
      const pointer = new THREE.Vector2();
      let pointerDownPos = { x: 0, y: 0 };
      let lastHoverCheck = 0;

      const pickBuilding = (e: PointerEvent): string | null => {
        const rect = renderer.domElement.getBoundingClientRect();
        pointer.x = ((e.clientX - rect.left) / rect.width) * 2 - 1;
        pointer.y = -((e.clientY - rect.top) / rect.height) * 2 + 1;
        raycaster.setFromCamera(pointer, camera);
        const hits = raycaster.intersectObjects(hitProxies, false);
        return hits.length > 0 ? (hits[0].object.userData.buildingId as string) : null;
      };

      const onPointerMove = (e: PointerEvent) => {
        const now = performance.now();
        if (now - lastHoverCheck < 55) return;
        lastHoverCheck = now;
        const id = pickBuilding(e);
        renderer.domElement.style.cursor = id ? 'pointer' : 'grab';
        if (id !== stateRef.current.hoveredId) {
          stateRef.current.onHover(id);
        }
      };

      const onPointerDown = (e: PointerEvent) => {
        pointerDownPos = { x: e.clientX, y: e.clientY };
      };

      const onPointerUp = (e: PointerEvent) => {
        const dx = e.clientX - pointerDownPos.x;
        const dy = e.clientY - pointerDownPos.y;
        if (Math.hypot(dx, dy) > 6) return; // Ignore orbit drags
        const id = pickBuilding(e);
        stateRef.current.onSelect(id);
      };

      renderer.domElement.addEventListener('pointermove', onPointerMove);
      renderer.domElement.addEventListener('pointerdown', onPointerDown);
      renderer.domElement.addEventListener('pointerup', onPointerUp);

      const onResize = () => {
        if (!container) return;
        const w = container.clientWidth;
        const h = container.clientHeight;
        camera.aspect = w / h;
        camera.updateProjectionMatrix();
        renderer.setSize(w, h);
        requestRender();
      };
      window.addEventListener('resize', onResize);

      // Pre-warm shaders on GPU devices only
      if (!isSoftwareGl) {
        renderer.compile(scene, camera);
      }
      applyLighting(stateRef.current.lighting);
      applyVisibility();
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
