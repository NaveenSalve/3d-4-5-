# View & Rendering Audit — All 8 Campus360 Views

**Scope:** Static source-code and data-flow inspection across all 8 view buttons in `src/App.tsx`.  
**Live Pixel Verification:** `NOT VERIFIED` — no headless Chromium/Playwright runtime is available in this container.

| View | Component | Scope & Ownership | Route & Search Behavior | Known Caveats |
| --- | --- | --- | --- | --- |
| **`S01`** | `Sector01Scene` | Academic Core (`Admin`, `KRC`, `LHC`, `DoD`, `RCC`) in OSM ENU coordinates. | Active `FULL CAMPUS` route persists via compact `bottom-24 left-4` banner (`Full Map` + `Clear`). | Standalone view shows S01 only; full cross-sector route tube renders inside `FULL CAMPUS`. |
| **`S02`** | `Sector02Scene` | Hostels & Student Amenities (local `sector_02_walk_graph.json`: `182` nodes, `573` edges, `1` component). | Top global switcher shifted to `top-[68px] left-3` to avoid overlapping S02 header. Active route banner persists at `bottom-24 left-4`. | Standalone S02 graph uses S02 local frame rather than global OSM graph; `IITH-RES-ADD-02` duplicate exists only inside standalone S02 if unguarded, suppressed in `FULL CAMPUS`. |
| **`S03`** | `Sector03Scene` | Sports & Recreation (local `sector_03_walk_graph.json`: `33` nodes, `35` edges, `1` component). | Active route banner persists at `bottom-24 left-4`. | Standalone S03 scene may contain legacy TRP/TiHAN references; strictly excluded from `FULL CAMPUS` S03 group (TRP owned solely by S04 `IITH-SUP-TRP-001`). |
| **`S04`** | `Campus360Scene` (`sector04`) | Faculty, Staff & Support (Zone 1). | Clicking `Route` in S04 dock automatically switches to `sector05` local navigator; active `FULL CAMPUS` route banner persists at `bottom-24 left-4`. | **No standalone S04 navigation graph.** Cross-sector routing for S04 uses `FULL CAMPUS`. |
| **`S05`** | `Campus360Scene` (`sector05`) | Hospital & Research Facilities (Zone 2). | Inline TypeScript `Sector05Navigation` covers S05 local coordinates; active `FULL CAMPUS` route banner persists. | Separate S05 local coordinate origin (`17.5949° N, 78.1230° E`, ~288 m N / 76 m W offset from OSM centroid). |
| **`S04+05`** | `Campus360Scene` (`full`) | Combined Zones 1 & 2 (`S04` + `S05`). | Displays S05 local route when invoked there; active `FULL CAMPUS` route banner persists. | Shares S04/S05 local frame — use `FULL CAMPUS` for OSM-aligned routing with S01–S03. |
| **`FULL CAMPUS`** *(default)* | `FullCampusScene` + `FullCampusOverlay` | Unified 5-sector ENU scene (`59` rendered / `61` canonical), `buildCampusEnvironment` OSM base, oversized ground planes (`>= 700 m`) stripped to prevent Z-fighting. | Global search (`/`), `Start Here` & `Route Here` in Inspector, `Route` quick-button in Search, Swap button, expandable turn-by-turn directions, dark-cased amber tube + directional cones + green Start / crimson Destination beacons, `Box3` route camera framing. | Visual frame check on WebGL canvas is `NOT VERIFIED` without a headless browser. `4` inferred S04/S05 footprints overlap real OSM roads (`Main Road IITH`, `TRP–TIP` corridor); real OSM roads preserved. |
| **`OSM Map`** | `CampusScene` | Complete OpenStreetMap geographic reference overview (`way/305851274`, `195` real roads). | Active route banner persists at `bottom-24 left-4`. | Reference overview layer (not a separate sector). |

## Cross-View Persistence Check

- Switching between any of the 8 views in `src/App.tsx` **does NOT clear `fcRoute`**, `fcFromId`, or `fcToId`.
- Whenever `fcRoute?.ok` is true and `viewMode !== 'full_campus'`, a compact **Active Route Banner** displays `<origin> → <destination>`, distance (`m`), estimated walk time (`min @ 4.8 km/h`), turn count, a **`Full Map`** button (returns straight to `FULL CAMPUS` with the Route modal and 3D tube visible), and a **`Clear`** button.
- Note: `handleSelectBuilding` for `S01`/`S02`/`S03` search items routes directly into `FULL CAMPUS` and focuses the canonical entity cleanly.
