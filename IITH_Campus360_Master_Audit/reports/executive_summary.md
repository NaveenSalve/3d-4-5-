# Executive Summary — IIT Hyderabad Campus360 Master Audit

## 1. What We Audited
We performed a strict read-only audit of all **7 views** in Campus360:
- **S01 (Academic Core):** 5 buildings (`src/sector01/`, OSM origin `17.5923° N, 78.1237° E`)
- **S02 (Hostel & Student Amenities):** 27 buildings (`src/sector02/`, OSM origin)
- **S03 (Sports & Recreation):** 11 building records (`src/sector03/`, OSM origin)
- **S04 (Faculty, Staff & Support):** 14 buildings (`src/IITH_Campus360/Sector_04_Faculty_Staff_Support/`, origin `17.5949° N, 78.1230° E`)
- **S05 (Hospital & Research):** 8 buildings (`src/IITH_Campus360/Sector_05_Hospital_Research/`, origin `17.5949° N, 78.1230° E`)
- **S04 + S05 (Combined View):** 22 buildings inside one shared WebGL canvas (`0` internal bounding-box overlaps)
- **OSM Map (Overview Reference):** 64 OSM buildings, `565.7` acres (`way/305851274`), `845` walk-graph nodes / `984` edges (1 connected component)

## 2. Five Critical Blockers Found
1. **CRITICAL — S04 & S05 Are Not Geographically Registered to OSM (`292 m` – `1,182 m` Errors):**
   Sectors 04 and 05 were built on a schematic PDF-derived layout centered on `17.5949° N, 78.1230° E` (`299.2 m` from the OSM centroid). Comparing matched buildings against real OSM `campus_buildings.json` coordinates shows severe displacement: `FT-3` (`1,182.0 m`), `FT-1` (`1,163.5 m`), `FT-2` (`1,154.2 m`), `ST-2` (`1,126.2 m`), `ST-1` (`1,122.3 m`), `IGH` (`1,118.6 m`), `CCE` (`951.5 m`), `Hospital` (`919.4 m`), `MSH-A` (`903.3 m`), `TRP` (`728.3 m`), `TIP` (`538.2 m`), and `Central Workshop` (`292.0 m`).
2. **CRITICAL — Sector 03 Contains 4 Non-Sports Research Assets:**
   `sector_03_buildings.json` and `Sector03Scene.tsx` actively own and render **TRP** (`IITH-OSM-1110938615`), **TiHAN Main** (`IITH-S03-TIHAN-MAIN`), **TiHAN Hangar** (`IITH-S03-TIHAN-HANGAR`), and **TiHAN GCS** (`IITH-S03-TIHAN-GCS`), violating the exclusive Sports & Recreation scope.
3. **CRITICAL — Duplicate Physical Assets & Broken Canonical Links:**
   - **Technology Research Park (TRP)** is duplicated in **S03** (`IITH-OSM-1110938615`) and **S04** (`IITH-SUP-TRP-001`) at locations `729.7 m` apart.
   - **Swimming Pool** is duplicated between **S03** (`IITH-S03-POOL-01`) and **S04** (`IITH-SUP-SPS-001`), `913.4 m` apart; S04 links to non-existent ID `IITH-SPT-SWP-001` (and Badminton Shed links to non-existent `IITH-SPT-BAD-001`).
   - **S02** duplicates **Ramanuja Hostel** (`IITH-RES-NEW-02` and `IITH-RES-ADD-02`).
   - **S03** shares parent OSM way `way/1242150847` across 5 distinct SNCC entries.
4. **CRITICAL — Navigation Fragmentation & 3 Missing Cross-Sector Endpoints:**
   Although the unified OSM walk graph (`845` nodes, `984` edges) is 1 single connected component, 3 of the 10 tested cross-sector routes lack explicit destination endpoint labels (`Mess A`, `Core Labs`, `Football Ground`), and S02/S03/S05 sector graphs are isolated from each other.
5. **HIGH — Architectural & Export Gaps:**
   - S04/S05 architectural audit highlights Hospital teal/red accents vs fair-faced exposed concrete, CCE curved cantilever radius, TIP bengara portico, and FT-2/FT-3 speculative accent fins.
   - `Sector03Scene.tsx` has **no `GLTFExporter`**.
   - All 5 scenes are statically imported (no `React.lazy()`), and `src/data/*.json` (`341.8 KB`) is duplicated inside `public/data/*.json` (`339.0 KB`).

## 3. Recommended Next Step
Await user approval before executing **Phase 1 (Re-register S04/S05 to real OSM coordinates & clean S03 TRP/TiHAN scope)**, **Phase 2 (Deduplicate TRP/Pool/Ramanuja & wire unified A\* endpoints)**, and **Phase 3 (Architectural photo-backed fixes, lazy loading, and S03 GLB export)**.
