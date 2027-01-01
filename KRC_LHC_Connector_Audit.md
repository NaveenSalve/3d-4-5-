# KRC → LHC & `Connector_KRC_LHC` Forensic Audit

**Journey:** `Library KRC` → `Lecture Hall Complex (LHC)`
**Canonical Origin ID:** `IITH-AC-002` (`IITH-OSM-1249792333`, center `(81.23, 1.71)`, west wall `x = 49.93`, east wall `x = 111.48`)
**Canonical Destination ID:** `IITH-AC-003` (`IITH-OSM-1249792334`, center `(-77.71, -27.81)`, east wall `x = 9.44`, west wall `x = -181.89`)

---

## 1. Summary Verdict — **CONFIRMED INTERNAL GRAPH DEFECT**

The `1,423.58 m` (`5.89×` straight-line `241.50 m`) internal route is **NOT** a legitimate campus detour. It is caused by **three compounding defects in `Full_Campus_Navigation_Graph.json`**:
1. **`Connector_KRC_LHC` is visually rendered in 3D (`src/sector01/environment/pathwaysBuilder.ts:101`) at `{ x: 46, z: 2 } → { x: 12, z: -13 }` (`37.16 m`), yet is COMPLETELY ABSENT from ALL four navigation graph JSON files** (`Full_Campus_Navigation_Graph.json`, `Full_Campus_Integration/Full_Campus_Navigation_Graph.json`, `src/data/campus_walk_graph.json`, `public/data/campus_walk_graph.json`).
2. **Both entrance nodes sit on the opposite outer sides of their buildings:**
   - `DEST-IITH-AC-002` (KRC) is placed on the **east** perimeter `(113.43, 30.67)` snapped `25.18 m` east to `N-123 (138.6, 31.2)` (degree `1` dead-end spur!).
   - `DEST-IITH-AC-003` (LHC) is placed on the **far west** perimeter `(-125.78, -2.56)` snapped `6.28 m` west to `N-804 (-130.2, 1.9)` (degree `1` dead-end spur!).
3. **Zero pedestrian nodes exist inside the entire `270 m × 120 m` Academic Core plaza between KRC and LHC** (`x ∈ [-125, 113], z ∈ [-60, 60]`), forcing a `1.42 km` southern perimeter loop around Isthara Circle and back north along `Main Road IITH`.

---

## 2. `Connector_KRC_LHC` Checklist

| Check | Result | Evidence |
|---|---|---|
| Rendered geometry exists in scene | **PASS** | `src/sector01/environment/pathwaysBuilder.ts:101`: `{ name: 'Connector_KRC_LHC', pts: [{ x: 46, z: 2 }, { x: 12, z: -13 }], width: 5.5 }` |
| Rendered geometry position accurate | **PASS** | Connects KRC west arch (`46, 2`, just outside KRC west wall `x=49.93`) directly to LHC east gateway (`12, -13`, just outside LHC east wall `x=9.44`). |
| Metric length | **PASS** | `37.16 m` Euclidean (`√((12-46)² + (-13-2)²) = √(1156 + 225) = 37.16 m`). |
| Clear of all building polygons | **PASS** | **`0` intersections** with all `58` true enclosed OSM building polygons in `campus_buildings.json`. |
| Both endpoints connected to active nav graph nodes | **FAIL** | Nearest node to `(46, 2)` is **`DEST-IITH-AC-002` at `73.3 m` away**; nearest node to `(12, -13)` is **`N-620` at `106.1 m` away**. Neither endpoint exists in the graph! |
| Bidirectional walkability in graph | **FAIL** | Not present in the graph at all (`0` edges matching `krc`, `lhc`, or `connector`). |
| Edge weights use metric distances | **N/A** (missing) | All existing route edges match Euclidean geometry (`distanceM == geomD` to `0.01 m`). |

*(Note: The companion visual connector `Connector_Admin_KRC` `{93, 44} → {88, 36}`, length `9.43 m`, also has `0` building polygon hits and is unmodelled in the graph. In contrast, `Connector_DoD_LHC` and `Connector_ResCtr_SouthSpine` DO intersect building polygons in `campus_buildings.json` and should NOT be blindly added.)*

---

## 3. Exact Internal Route Trace (`1,423.58 m`, `32` Edges, `0` Blocked, `0` Polygon Hits)

- **Origin:** `DEST-IITH-AC-002 (113.4, 30.7)` → snapped `25.18 m` to `N-123`
- **Destination:** `DEST-IITH-AC-003 (-125.8, -2.6)` → snapped `6.28 m` to `N-804`
- **Full ordered node sequence (`33` nodes):**
  `DEST-IITH-AC-002 → N-123 → N-122 → N-334 → N-318 → N-333 → N-332 → N-331 → N-330 → N-329 → N-328 → N-327 → N-326 → N-152 → N-153 → N-154 → N-155 → N-140 → N-139 → N-138 → N-359 → N-360 → N-361 → N-362 → N-363 → N-364 → N-365 → N-801 → N-802 → N-178 → N-805 → N-804 → DEST-IITH-AC-003`
- **Key detour turning points:** Leaves KRC east (`138.6, 31.2`) → marches **south** to `N-138 (-295.7, 493.9)` (`463 m` south of KRC!) → marches **north** along `Main Road IITH` to `N-365 (-301.4, 33.9)` → walks **east** to LHC west door `N-804 (-130.2, 1.9)`.
- **Overlay visualization:** See left panel of `Route_Geometry_Overlay.png`.

---

## 4. External Router Comparison (Real Live Queries)

| Router | Profile | Distance | Snap Origin / Dest | Behavior |
|---|---|---:|---:|---|
| `router.project-osrm.org` | Public demo (routes **car** profile!) | **`9,056.9 m`** (`10.29 m/s` driving speed!) | `317.3 m` / `357.7 m` | Ignores campus walkways, snaps to outer public roads, loops `9.06 km` around campus. Entrance-node query collapses to **`0.0 m`** (both snapped to same node!). |
| `routing.openstreetmap.de/routed-foot` | True OSM **foot** (`1.25 m/s`) | **`290.5 m`** (centers) / **`332.0 m`** (nav ent.) | `49.8 m` ("Acad Block Footpath") / `76.4 m` | Uses OSM `"Acad Block Footpath"` — much closer to reality than our `1,423.6 m` internal loop, confirming the internal graph defect! |

---

## 5. Smallest Proposed Fix (Not Applied Yet)

Do **NOT** rebuild any buildings or alter sectors. In `Full_Campus_Navigation_Graph.json`:
1. Add plaza nodes for `Connector_KRC_LHC`: `PLZ-KRC-W (46, 2)` and `PLZ-LHC-E (12, -13)` connected by a bidirectional `paved_walkway` edge (`37.16 m`).
2. Add short perimeter-hugging plaza spurs (verified clear of KRC and LHC polygons) linking `N-123` (east side of KRC) → south/north perimeter of KRC → `PLZ-KRC-W`, and `PLZ-LHC-E` → south facade promenade of LHC (`z = +13.5`) → `N-804` (west side of LHC).
3. Also add an optional secondary entrance on KRC west (`46, 2`) and LHC east (`12, -13`) so door-to-door KRC → LHC drops from **`1,423.6 m`** to **`~37 m` (west–east doors)** or **`~290–330 m` (east KRC → west LHC)**.
