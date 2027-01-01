# IITH Campus360 — v2 Targeted Corrections & Verification Report

**Backup location:** `backups/pre_v2_foliage_nh65_20270101/`
**Exported GLB target:** `IITH_Campus360_Updated_v2.glb` (dynamic export from `FullCampusScene.tsx`; no static `.glb` files exist on disk, and all original sector assets remain untouched).

---

## 1. Files Modified

1. `src/materials/campusMaterials.ts`
   - Changed `treeFoliage` base color from `0xffffff` to `0x4d733e` (named `Tree_Foliage_Deccan_Base`).
2. `src/sector03/Sector03Landscaping.tsx`
   - Split Sector 03 `canopies` into 4 dedicated natural-green `InstancedMesh` shade buckets (`S03_Tree_Foliage_Shade_1..4`: `#426836`, `#4f7a40`, `#5c8547`, `#3b5c30`) and removed `setColorAt()`.
   - Preserved exact tree positions, rotations, scales, and counts.
3. `src/geography/campusEnvironment.ts`
   - Added Liang–Barsky clipping (`[-2480, 2480]`, 220 m inside the `5400 × 5400 m` terrain `±2700`) and `subdividePolyline(55)` terrain elevation snapping for all OSM roads (`userData.layer = 'roads'`).
   - Added `buildNH65AndMainGateNetwork(mats)` closing the missing ~1,150 m NH-65 frontage gap between western OSM trunk ways (`OSM-WAY-1549539597/1549539599`) and eastern OSM trunk ways (`OSM-WAY-1239017017/1239017018`).
   - Refined east NH-65 curve points (`x = 468..529`) and eastbound/westbound arrow alignments so both carriageways and the raised median stay cleanly separated where they merge into the northeastward OSM trunk ways.
   - Bucketed OSM tree canopies into dedicated natural-green `MeshStandardMaterial` `InstancedMesh` layers (`OSM_Tree_Foliage_A_Shade_1..5`, `OSM_Tree_Foliage_B_Shade_1..5`, no `setColorAt()` on foliage; `userData.layer = 'trees'`). Only non-foliage `rockInst` (`Deccan_Granite_Outcrops`) retains `setColorAt()`.
   - Added NH-65 corridor exclusion (`x ∈ [-680, 540]`, `z ∈ [1290, 1485]`) to prevent random trees from spawning on the new highway roadbed.
4. `src/IITH_Campus360/FullCampus/FullCampusScene.tsx`
   - Added `main_gate_nh65` and `kandi_uturn` camera presets.
   - Embedded `fullCampusRoot.userData.georeference` metadata (ENU origin, supplied reference, axes, NH-65 note, Convention Centre reference).
   - Updated tree/road layer discovery to match `userData.layer`.
   - Updated GLB export filename from `IITH_Campus360_FullCampus.glb` to `IITH_Campus360_Updated_v2.glb`.

---

## 2. Tree Foliage Instance-Color Fix

- **Root cause:** `treeFoliage` used `color: 0xffffff` relying on `InstancedMesh.setColorAt()`, which glTF 2.0 / Blender importers commonly drop or ignore in `baseColorFactor`, producing white canopy spheres.
- **Fix:** Eliminated white base color and foliage `setColorAt()` across `campusMaterials.ts`, `Sector03Landscaping.tsx`, and `campusEnvironment.ts`, replacing them with distinct natural-green `MeshStandardMaterial` shade buckets so color variation persists identically in both Three.js WebGL and Blender glTF imports.
- **Verification:** `0` white foliage materials and `0` foliage `setColorAt()` calls remain in all three modified foliage files.

---

## 3. NH-65, Main Gate & Kandi Junction Connectivity

- **Evidence used:** Official IITH travel guidance (`https://mae.iith.ac.in/files/2022/Guidelines%20for%20Traveling%20to%20IIT%20Hyderabad%20Campus%20from%20Railway%20Station%20and%20Airport.pdf`): Main Gate is on NH-65; the old gate is closed; vehicles arriving from Hyderabad pass the Main Gate westbound, take a U-turn at **Kandi Junction**, and turn left into the Main Gate eastbound.
- **Floating western road fix:** Raw OSM trunk ways `OSM-WAY-1549539597` and `OSM-WAY-1549539599` extended west to `x = -4825.3 m` (over 2,125 m past the terrain edge at `-2700 m`). Clipping to `±2480 m` and snapping every ribbon vertex to `groundHeightAt(x, z)` removes the floating road.
- **Modelled highway elements:**
  - `NH65_Carriageway_Eastbound_Hyderabad` (north carriageway, connects to Main Road IITH entry/exit flares `OSM-WAY-305851979` / `OSM-WAY-742766566` and `OSM-WAY-1239017018`).
  - `NH65_Carriageway_Westbound_Kandi` (south carriageway, joins `OSM-WAY-1239017017` and passes Main Gate toward Kandi Junction).
  - `NH65_Highway_Shoulder_Apron`, dashed lane markings, directional arrow cones.
  - `NH65_Median_Barrier_West` and `NH65_Median_Barrier_East_MainGate` with amber bullnose caps framing the Kandi Junction opening (`x ∈ [-662, -592]`).
  - `NH65_Kandi_Junction_UTurn_Apron` and painted curved U-turn guide arrow.
  - Closed old gate remains unconnected as a vehicle entrance.
- **Building overlap check:** `0` intersections against all `64` building polygons in `campus_buildings.json`.

---

## 4. Georeferencing & Convention Centre Verification

- **ENU origin:** `17.5922973° N, 78.1237173° E` (`+X` East, `−Z` North, `+Z` South, `+Y` Up).
- **Supplied reference:** `17.596188° N, 78.125242° E` → local ENU `(161.79, -430.62)` (`WGS84` exact: `(161.84, -430.61)`), `50.0 m` from `Girls Hostel Block I - maitreyi`, `69.2 m` from `Hostel Circle`, `109.8 m` from `CSE/EE`.
- **Convention Centre (verified, NOT modified/rebuilt):** Present in Sector 04 and unified full campus scene as `IITH-SUP-CCE-001` (`IITH-OSM-1217761063`, `OSM way/1217761063`), object name `IITH-SUP-CCE-001_CCE`, position `(-401.75, 0, 500.08)`.
- **Five sectors:** Untouched and unshifted.

---

## 5. Pedestrian Navigation Regression Results

`src/IITH_Campus360/FullCampus/data/Full_Campus_Navigation_Graph.json` was left unmodified and re-verified:
- `844` nodes, `983` total edges (`979` active, `4` blocked), single connected component `[844]`.
- `0` active edges intersect the `58` true enclosed OSM building polygons.
- `3,782` ordered destination pairs (`62 × 61`): **`3,422 PASS`**, **`360 PARTIAL`** (solely 3 SNCC Gym wing fallbacks), **`0 FAIL`**.
- **NH-65 separation:** `0` pedestrian edges cross the NH-65 median; `0` cross the westbound carriageway. Only the two pre-existing `Main Road IITH` curb apron edges (`N-1→N-2` and `N-120→N-121`) meet the north/eastbound gate mouth.
- Spot checks (symmetric): Admin ↔ Sarabhai `1661.2 m`, KRC ↔ Hospital `1061.6 m`, Swimming Pool ↔ FT-2 `3096.8 m`, FT-1 ↔ CCE `495.5 m`.

---

## 6. Remaining Uncertainties & Visual Verification Status

- **Kandi Junction geometry:** Opening placement (`x ∈ [-662, -592]`) aligns directly to the western OSM trunk endpoints; exact survey dimensions of the physical median gap and service roads are approximated.
- **Screenshots / Browser verification:** **`NOT VERIFIED`** — no headless browser (`chromium`/`chrome`/`playwright`/`puppeteer`/`selenium`/`xvfb-run`) is installed in this environment, so before/after visual renders were not captured. Please open the app, switch to the `Main Gate / NH-65` and `Kandi U-Turn` presets, and inspect the exported `IITH_Campus360_Updated_v2.glb` in Blender.
