# IITH Campus360 v2 — Export Integrity Report

**Target Export Filename:** `IITH_Campus360_Updated_v2.glb`
**Audit Mode:** Verification only (no visual or model modifications made).

---

## 1. Environment & Export Availability

| Check | Result | Evidence |
|---|---|---|
| Static `.glb` / `.gltf` file on disk | **NOT PRESENT** | `find . -name "*.glb" -o -name "*.gltf"` returned empty. The app exports `IITH_Campus360_Updated_v2.glb` dynamically client-side in `FullCampusScene.tsx` via `GLTFExporter`. |
| Blender installed in environment | **NOT AVAILABLE** | `command -v blender` returned missing. Actual Blender GUI/headless import and screenshots could not be executed. |
| Headless browser installed | **NOT AVAILABLE** | `chromium`, `chromium-browser`, `google-chrome`, `firefox`, `playwright`, `puppeteer`, `xvfb-run` are all missing. |
| Original backups & 5 sectors preserved | **PASS** | `backups/pre_v2_foliage_nh65_20270101/` and earlier backups intact; no sector GLBs or source datasets overwritten. |

---

## 2. Programmatic glTF 2.0 Export Check (Real Three.js `GLTFExporter`)

Using the actual Three.js `GLTFExporter` (`binary: true`) on `buildCampusEnvironment(...)` + `buildSector03Landscaping(...)` (with `CanvasTexture` maps temporarily stripped **in-memory only** because `Canvas.toBlob` is unavailable in Node; **no stripped file was saved as a substitute for the browser export**):

| Metric | Result | Status |
|---|---|---|
| Binary GLB Header | `magic=glTF`, `version=2`, valid JSON chunk (`552,264` bytes), total `1,666,628` bytes (geometry/materials only without textures) | **PASS** (structure) |
| Nodes / Meshes / Materials | `536` nodes, `528` meshes, `34` materials | **PASS** |
| Extensions Used | `KHR_materials_unlit`, `EXT_mesh_gpu_instancing` (`17` GPU-instanced nodes) | **PARTIAL** (verify `EXT_mesh_gpu_instancing` support in your Blender version; Blender 4.x+ supports it natively) |
| Exported Foliage Materials | `14` materials (`Tree_Foliage_Deccan_Shade_1..5`, `Tree_Foliage_Deccan_Sun_1..5`, `S03_Tree_Foliage_Shade_1..4`) | **PASS** |
| White Foliage Materials (`baseColorFactor > 0.9`) | `0` | **PASS** |
| Foliage `instanceColor` attributes in env + S03 | `0` | **PASS** |
| NH-65 Dedicated Materials | `4` (`NH65_Lane_Marking_White`, `NH65_Median_Chevron_Amber`, `NH65_UTurn_Apron_Asphalt`, `NH65_Traffic_Direction_Arrow`) | **PASS** |
| Unnamed near-white materials in stripped run | `4` (textured materials whose `CanvasTexture` maps were stripped for headless serialization — **NOT** foliage; confirm rendered appearance in browser/Blender) | **PARTIAL** |
| Full textured GLB opened & inspected in Blender | **NOT VERIFIED** | Blender is not installed in this environment. |

---

## 3. Exact Exported Foliage Materials (Linear `baseColorFactor`)

| glTF Material Name | `baseColorFactor` (RGBA Linear) | Instances |
|---|---|---:|
| `Tree_Foliage_Deccan_Shade_1` | `[0.060, 0.147, 0.042, 1.000]` | 144 |
| `Tree_Foliage_Deccan_Shade_2` | `[0.084, 0.195, 0.054, 1.000]` | 128 |
| `Tree_Foliage_Deccan_Shade_3` | `[0.044, 0.107, 0.031, 1.000]` | 119 |
| `Tree_Foliage_Deccan_Shade_4` | `[0.109, 0.223, 0.063, 1.000]` | 129 |
| `Tree_Foliage_Deccan_Shade_5` | `[0.147, 0.212, 0.048, 1.000]` | 100 |
| `Tree_Foliage_Deccan_Sun_1` | `[0.079, 0.228, 0.062, 1.000]` | 144 |
| `Tree_Foliage_Deccan_Sun_2` | `[0.104, 0.276, 0.073, 1.000]` | 128 |
| `Tree_Foliage_Deccan_Sun_3` | `[0.066, 0.187, 0.051, 1.000]` | 119 |
| `Tree_Foliage_Deccan_Sun_4` | `[0.133, 0.305, 0.081, 1.000]` | 129 |
| `Tree_Foliage_Deccan_Sun_5` | `[0.190, 0.297, 0.063, 1.000]` | 100 |
| `S03_Tree_Foliage_Shade_1` | `[0.054, 0.138, 0.037, 1.000]` | 22 |
| `S03_Tree_Foliage_Shade_2` | `[0.078, 0.195, 0.051, 1.000]` | 22 |
| `S03_Tree_Foliage_Shade_3` | `[0.107, 0.235, 0.063, 1.000]` | 22 |
| `S03_Tree_Foliage_Shade_4` | `[0.044, 0.107, 0.030, 1.000]` | 21 |

**Total OSM foliage instances:** `1,240` (`620` trees × 2 spheres).
**Total Sector 03 foliage instances:** `87`.

---

## 4. Remaining Standalone-Sector Observation (Not Modified)

A full-repository scan for `setColorAt` found **two remaining calls in standalone sector landscaping files** that are **not mounted inside `FullCampusScene.tsx`** (and therefore do **not** affect `IITH_Campus360_Updated_v2.glb`):
- `src/IITH_Campus360/Sector_04_Faculty_Staff_Support/models/Sector04Landscaping.tsx:98` (`canopyInst.setColorAt`)
- `src/IITH_Campus360/Sector_05_Hospital_Research/models/Sector05Environment.tsx:154` (`canopyInst.setColorAt`)

Both use `mats.foliageCanopy`, whose base color is **`0x5d8247` (natural green, NOT white)** in `src/IITH_Campus360/Sector_04_Faculty_Staff_Support/models/materials.ts:378`. If standalone S04/S05 scenes are ever exported individually to Blender, they would render **uniform green** rather than shaded variation (not white spheres). No edit was made per the verification-only instruction.

---

## 5. NH-65 & Clipped Road Bounds in Export

| Road / Mesh Name | X Range (m) | Y Range (m) | Z Range (m) | Status |
|---|---:|---:|---:|---|
| `OSM-WAY-1549539597` (WB West Trunk, clipped) | `[-2481.4, -627.8]` | `[0.22, 17.77]` | `[796.8, 1325.1]` | **PASS** (inside ±2700 terrain, terrain-snapped) |
| `OSM-WAY-1549539599` (EB West Trunk, clipped) | `[-2481.3, -626.0]` | `[0.22, 18.39]` | `[773.6, 1315.5]` | **PASS** (inside ±2700 terrain, terrain-snapped) |
| `NH65_Carriageway_Eastbound_Hyderabad` | `[-628.5, 518.8]` | `[0.23, 0.23]` | `[1303.7, 1441.8]` | **PASS** |
| `NH65_Carriageway_Westbound_Kandi` | `[-630.2, 531.7]` | `[0.23, 0.23]` | `[1319.9, 1457.8]` | **PASS** |
| `NH65_Highway_Shoulder_Apron` | `[-631.5, 529.0]` | `[0.16, 0.16]` | `[1301.8, 1460.0]` | **PASS** |
| `NH65_Kandi_Junction_UTurn_Apron` | `[-660.0, -594.0]` | `[0.24, 0.24]` | `[1300.0, 1338.0]` | **PASS** |
| `MainGate_Entry_Apron_From_NH65_EB` | `[-344.6, -310.7]` | `[0.25, 0.25]` | `[1353.3, 1381.3]` | **PASS** |
| `MainGate_Exit_Apron_To_NH65_EB` | `[-237.4, -205.3]` | `[0.25, 0.25]` | `[1373.6, 1406.2]` | **PASS** |
| `OSM-WAY-1239017017` (WB East Trunk) | `[522.9, 840.8]` | `[0.22, 0.22]` | `[451.4, 1404.3]` | **PASS** |
| `OSM-WAY-1239017018` (EB East Trunk) | `[511.5, 825.0]` | `[0.22, 0.22]` | `[446.7, 1406.5]` | **PASS** |

Road meshes exceeding `±2700 m` terrain bounds: **`0 / 424`**.
Road meshes exceeding `±2490 m` clip buffer: **`0 / 424`**.
