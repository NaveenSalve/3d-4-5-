# All Eight Views — Final Test Report

**Date:** 2027-01-01  
**Verification Method:** Static code audit, TypeScript check (`tsc --noEmit`), Vite production build (`vite build`), and exhaustive graph/registry parity checks.  
**Live Browser Rendering:** `NOT VERIFIED` (no headless Chromium/Playwright/Puppeteer/Selenium binary installed).

| # | View | Component | Build / Code Status | Ownership & Scope | Active Route Persistence | Live Screenshot |
| --- | --- | --- | --- | --- | --- | --- |
| 1 | **`S01`** | `Sector01Scene` | `PASS` | Academic Core (`Admin`, `KRC`, `LHC`, `DoD`, `RCC`) in OSM ENU | Active route banner persists at `bottom-24 left-4` with `Full Map` + `Clear` | `NOT VERIFIED` |
| 2 | **`S02`** | `Sector02Scene` | `PASS` | Hostels & Student Amenities (global switcher offset to `top-[68px] left-3`) | Active route banner persists at `bottom-24 left-4` | `NOT VERIFIED` |
| 3 | **`S03`** | `Sector03Scene` | `PASS` | Sports & Recreation (standalone local graph preserved) | Active route banner persists at `bottom-24 left-4` | `NOT VERIFIED` |
| 4 | **`S04`** | `Campus360Scene` (`sector04`) | `PASS` | Faculty, Staff & Support (Zone 1); dock Route switches to S05 local nav | Active route banner persists at `bottom-24 left-4` | `NOT VERIFIED` |
| 5 | **`S05`** | `Campus360Scene` (`sector05`) | `PASS` | Hospital & Research (Zone 2) | Active route banner persists at `bottom-24 left-4` | `NOT VERIFIED` |
| 6 | **`S04+05`** | `Campus360Scene` (`full`) | `PASS` | Combined Zones 1 & 2 (local S04/S05 frame) | Active route banner persists at `bottom-24 left-4` | `NOT VERIFIED` |
| 7 | **`FULL CAMPUS`** *(default)* | `FullCampusScene` + `FullCampusOverlay` | `PASS` | Unified 5-sector ENU (`59` rendered / `61` canonical; `IITH-RES-ADD-02`, `IITH-SUP-SPS-001`, and S03 TRP/TiHAN excluded from duplicate draw) | Renders cased amber tube, directional chevrons, Start/Destination halo beacons, expandable turn-by-turn steps, and `Box3` camera framing | `NOT VERIFIED` |
| 8 | **`OSM Map`** | `CampusScene` | `PASS` | Complete OpenStreetMap reference overview (`way/305851274`, `195` real roads) — reference only, not a sector | Active route banner persists at `bottom-24 left-4` | `NOT VERIFIED` |

## Cross-View Functional Checks
- Switching views via `switchView` never clears `fcRoute`, `fcFromId`, or `fcToId`.
- Clicking **Full Map** in the persistent Active Route Banner returns to `FULL CAMPUS` with the Route panel and 3D path intact.
- Clicking **Clear** clears `fcRoute` cleanly and disposes all route meshes/geometries/materials via `disposeObjectTree`.
- Global search (`/`), Building Inspector **Start Here / Route Here**, and `Route` quick-buttons handle all `61` canonical entities cleanly while rejecting unroutable duplicates (`IITH-RES-ADD-02`, `IITH-SUP-SPS-001`).
