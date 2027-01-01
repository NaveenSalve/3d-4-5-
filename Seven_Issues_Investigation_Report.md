# Phase 2 — Seven Issues Investigation Report

## Source Availability Disclosure

Before executing any analysis, the workspace was re-checked for the previously referenced dual-map sources:
- **Source A (`IITH_Campus360_v2_Road_Surface_Extraction.png`)**: **NOT PRESENT** in the workspace.
- **Source B (User-provided 2D campus reference maps)**: **NOT PRESENT** in the workspace.
- **Static GLB (`IITH_Campus360_Updated_v2.glb`)**: **NOT PRESENT** on disk (exported dynamically in-browser by `FullCampusScene.tsx`).
- **Headless Browser / Blender**: **NOT AVAILABLE** in this container; all PNG overlays in `Before_After_Route_Overlays/` were rendered directly from the canonical coordinate datasets using a pure-Python rasterizer (`struct` + `zlib`).

No dual-map visual comparison was fabricated. All evidence below derives strictly from:
1. Canonical OSM building polygons (`src/data/campus_buildings.json`, 64 entries / 58 enclosed OSM buildings).
2. Canonical OSM road/footpath geometry (`src/data/osm_campus_gis.json`, 195 ways).
3. Canonical navigation graphs (`Full_Campus_Integration/Full_Campus_Navigation_Graph.json`, `src/IITH_Campus360/FullCampus/data/Full_Campus_Navigation_Graph.json`, `src/data/campus_walk_graph.json`, `public/data/campus_walk_graph.json`).
4. Live external pedestrian routing via `https://routing.openstreetmap.de/routed-foot/route/v1/foot/...`.
5. Actual TypeScript ribbon source (`src/sector01/environment/pathwaysBuilder.ts`).

---

## A. Three Geometry Overlaps

### 1. `Connector_DoD_LHC × LHC` (`IITH-OSM-1249792334`) — **CONFIRMED DEFECT → FIXED**
- **Source:** Visual-only ribbon in `src/sector01/environment/pathwaysBuilder.ts:99` (`width = 4.5 m`, half-width `2.25 m`).
- **Before measurement:** Total length `83.72 m`; interior penetration **`7.90 m`** (between `72.82 m` and `80.62 m` along polyline); approx overlap area **`35.53 m²`**. Clips the SE corner of Lecture Hall Complex between `(2.93, -5.96)` and `(8.01, -9.34)`.
- **Navigation edges affected:** **None** (visual ribbon only).
- **Evidence-based fix:** Realigned to `[(-39, 46), (-28, 20), (16, 20), (16, -12), (12, -12)]`.
- **After measurement:** **`0.00 m`** penetration, **`0.00 m²`** overlap, minimum centerline-to-wall clearance **`2.56 m`** (full `4.5 m` ribbon clears all 64 polygons). Terminates at original `(12, -12)` tying seamlessly to `Connector_KRC_LHC` `(12, -13)`.

### 2. `Connector_ResCtr_SouthSpine × Math/Phys/LA` (`IITH-OSM-1270800308`) — **CONFIRMED DEFECT → FIXED**
- **Source:** Visual-only ribbon in `src/sector01/environment/pathwaysBuilder.ts:105` (`width = 3.6 m`, half-width `1.80 m`).
- **Before measurement:** Total length `180.00 m`; interior penetration **`144.30 m` (`80.2%` of total length)** between `21.0 m` and `165.2 m`; approx overlap area **`519.48 m²`**. Sliced directly through the interior of MPLA (`x ∈ [30.0, 102.5], z ∈ [-194.1, -45.6]`) from `(58.0, -193.0)` to `(58.0, -50.5)`.
- **Navigation edges affected:** **None** (visual ribbon only).
- **Evidence-based fix:** Realigned along the west edge of MPLA following real mapped OSM pedestrian way `OSM-WAY-1261897174` (*Acad Block Footpath*): `[(58, -209), (22.1, -209), (25.0, -135.2), (26.5, -34), (58, -34)]`.
- **After measurement:** **`0.00 m`** penetration, **`0.00 m²`** overlap, minimum centerline-to-wall clearance **`5.02 m`** (full `3.6 m` ribbon clears all 64 polygons).

### 3. `OSM-WAY-1261897182 × MSME Building` (`IITH-OSM-1021431280`) — **BOUNDARY TOUCH → NO DEFECT (UNCHANGED)**
- **Source:** OSM pedestrian way `OSM-WAY-1261897182` (`length = 45.73 m`, 4 vertices ending at `(-28.13, -102.83)`).
- **Exact measurement:** Interior penetration **`0.00 m`**, overlap area **`0.00 m²`**. Endpoint `(-28.13, -102.83)` matches MSME polygon vertex `[2]` (`{x: -28.13, z: -102.83}`) identically — an exterior doorway/arcade meeting point in OSM.
- **Navigation edges affected:** **None**.
- **Action:** **Left unchanged** (`BOUNDARY_TOUCH_NO_DEFECT`).

---

## B. Four High-Ratio Pedestrian Routes

| Route | Straight (m) | Before (m / ratio) | Live OSM `routed-foot` | After (m / ratio) | Saved | Status |
|---|---:|---:|---:|---:|---:|---|
| `SNCC → OAT` | 152.98 | 876.87 (5.73×) | 66.0 m *(snapped 131.83 m off origin)* | 876.87 (5.73×) | 0.00 m | **UNVERIFIED** |
| `Sarabhai → Bhaskara` | 315.07 | 1,233.32 (3.91×) | 401.4 m *(59.13 m origin snap)* | **459.60 (1.46×)** | **773.72 m (62.7%)** | **FIXED** |
| `LHC → DoD` | 177.23 | 686.50 (3.87×) | 393.2 m *(104.44 m origin snap)* | **274.69 (1.55×)** | **411.81 m (60.0%)** | **FIXED** |
| `Hostel Circle → SNCC` | 639.38 | 1,823.28 (2.85×) | 6,428.1 m *(214.7–226.7 m snap, off-campus)* | 1,823.28 (2.85×) | 0.00 m | **UNVERIFIED** |

### Root-Cause Findings
1. **`Sarabhai → Bhaskara` (FIXED):** Live OSM `routed-foot` returned **`401.4 m`** via three named ways already present in `osm_campus_gis.json`: *New Block Pedestrian Lane* (`OSM-WAY-1270804261`), *New Mess - Old Hostel* (`OSM-WAY-1258853412`), and *Old Hostel outer path* (`OSM-WAY-742764917`). Our graph terminated `CY-SARABHAI-EAST (-2.0, -707.0)` just **`9.13 m`** west of `OSM-WAY-1270804261` with no junction node. Splitting `N-624↔N-463` at `N-NBPL-SARABHAI (7.13, -707.00)` (`21.70 m` building clearance) reduced the route to **`459.60 m (1.46×)`** and also fixed **`Raman Hostel → Sarabhai Hostel`** (**`1,639.33 m → 195.53 m`**, saving **`1,443.80 m`**).
2. **`LHC → DoD` (FIXED):** Real OSM pedestrian way `OSM-WAY-1261897174` (*Acad Block Footpath*) runs across the open `AcademicCore_CentralPlaza` (`x ∈ [-12, 120], z ∈ [-24, 108]`) just **`19.90 m`** east of `PLZ-LHC-SE (12.0, 14.5)` with no junction node, forcing a `412 m` loop around KRC and Admin. Live OSM `routed-foot` likewise routes via *Acad Block Footpath* (`231 m`). Splitting `N-602↔N-603` at `PLZ-ABF-LHC (31.90, 14.50)` (`20.36 m` building clearance) reduced `LHC → DoD` to **`274.69 m (1.55×)`**.
3. **`SNCC → OAT` & `Hostel Circle → SNCC` (UNCHANGED / `UNVERIFIED`):** `N-753 (10.9, -1110.8)` is an isolated dead-end service spur (`OSM-WAY-1468742428`). Neither `osm_campus_gis.json` nor live OSM has a mapped footpath bridging `N-753` to `OSM-WAY-1468742425` (`N-740`/`N-742`). Without verified ground truth confirming open pedestrian access (vs. gates/walls/fences), no artificial shortcut was fabricated.

---

## C. `KRC → LHC` (`325.77 m`) Distance Clarification

The `37.16 m` `Connector_KRC_LHC` geometry **is actively used**, accounting for **`11.4%`** of the `325.77 m` total route. The remaining **`288.61 m`** is legitimate exterior perimeter walking because KRC's canonical entrance faces **east** (`113.4, 30.7`) while LHC's canonical entrance faces **far west** (`-125.8, -2.6`):
- `DEST-IITH-AC-002 → PLZ-KRC-S`: `8.09 m`
- `PLZ-KRC-S → PLZ-KRC-SW → PLZ-KRC-W`: `64.00 m + 36.00 m = 100.00 m` (around KRC south/west)
- **`PLZ-KRC-W → PLZ-LHC-E`: `37.16 m` (`Connector_KRC_LHC`)**
- `PLZ-LHC-E → PLZ-LHC-SE → PLZ-LHC-S → PLZ-LHC-SW`: `27.50 m + 57.00 m + 70.00 m = 154.50 m` (LHC front/south promenade)
- `PLZ-LHC-SW → N-804 → DEST-IITH-AC-003`: `19.74 m + 6.28 m = 26.02 m`
- **Total: `325.77 m`**. Full segment CSV: `Route_Distance_Breakdown.csv`.
