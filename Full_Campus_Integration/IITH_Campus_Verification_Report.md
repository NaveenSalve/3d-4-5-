# IITH Campus360 — Full Campus Verification Report

Generated: `2027-01-01`

## Executive Summary

All five sectors (`S01`, `S02`, `S03`, `S04`, `S05`) are now integrated into a single unified **FULL CAMPUS** 3D scene (`src/IITH_Campus360/FullCampus/FullCampusScene.tsx`) aligned to one common WGS84 → Local ENU coordinate plane centered on the OpenStreetMap campus boundary centroid (`17.5922973° N, 78.1237173° E`, `way/305851274`, 565.7 acres, `+X = East`, `+Y = Up`, `-Z = North`).

Original sector source files, models, and backups (`backups/pre_integration_20270101/`) were left untouched. Per-building OSM anchor registration is applied at integration time inside `FullCampusScene.tsx` so that all 12 OSM-anchored S04/S05 buildings snap to their real campus locations instead of the legacy schematic S04/S05 frame.

## Key Metrics

| Metric | Value |
|---|---|
| Total canonical registry entities | `61` |
| Physical meshes rendered in `FULL CAMPUS` | `59` |
| Duplicate canonical IDs | `0` |
| Application views | `8` (`S01`, `S02`, `S03`, `S04`, `S05`, `S04+05`, `FULL CAMPUS`, `OSM Map`) |
| Unified navigation nodes / edges / destinations | `907` / `1,046` / `62` |
| Cross-sector A* route tests passed | `9 / 9` valid + `1 / 1` explicit invalid rejection |

## Per-Sector Verification Status

- **S01 — Academic Core (5 rendered / 5 registered):** Native OSM ENU alignment; Admin Block (`way/1249792332`), KRC (`way/1249792333`), LHC (`way/1249792334`), Department of Design (`way/1252801129`), Research Centre (`way/1110938613`). Admin/KRC/RCC are canonically owned here and only cross-referenced by Zone 2 (S05).
- **S02 — Hostels & Student Amenities (26 rendered / 27 registered):** Native OSM ENU alignment. `IITH-RES-ADD-02` (Ramanuja Hostel East Compound Footprint, `way/1021365358`) is retained in the registry as `UNVERIFIED_DUPLICATE_FLAGGED` and excluded from duplicate rendering in `FULL CAMPUS`.
- **S03 — Sports & Recreation (7 rendered / 7 registered):** Native OSM ENU alignment, **strictly Sports & Recreation only**. The 4 out-of-scope research items (`TRP` and `TiHAN` main/hangar/GCS) present in the standalone S03 view are excluded from `FULL CAMPUS` (`buildSportsZone` only; `buildResearchZone` omitted).
- **S04 — Faculty, Staff & Support (13 rendered / 14 registered):** Re-registered per building from the legacy schematic origin (`17.5949° N, 78.1230° E`) to real OSM ENU coordinates. 9 buildings are `OSM_ALIGNED` (`FT-1..3`, `ST-1..2`, `IGH`, `CCE`, `TRP` [sole canonical owner], `TIP`); 3 are `INFERRED` (`Isthara`, `School`, `PG Labs`); 1 is `UNVERIFIED` (`Badminton Shed`); `IITH-SUP-SPS-001` (`Swimming Pool Shed`) is `CROSS_REF_ONLY` linking to canonical `S03:IITH-S03-POOL-01` and not drawn.
- **S05 — Hospital & Research (8 rendered / 8 registered):** Re-registered per building to real OSM ENU coordinates. 3 buildings are `OSM_ALIGNED` (`Hospital`, `MSH-A`, `Central Workshop`); 5 are `INFERRED` (`MSH-B`, `Core Labs`, `Shed 02A`, `Shed 02B`, `Zone 2 Utility Block`).

## Unverified / Residual Limitations

1. **Inferred footprints:** 8 buildings (`Isthara`, `School`, `PG Labs`, `MSH-B`, `Core Labs`, `Shed 02A`, `Shed 02B`, `Utility`) plus 1 unverified shed (`Badminton Shed`) lack exact OSM way centroids and remain clearly labeled `INFERRED` / `UNVERIFIED`.
2. **Duplicate Ramanuja footprint:** `IITH-RES-ADD-02` (`way/1021365358`) awaits on-ground confirmation against `IITH-RES-NEW-02` (`way/1270804258`).
3. **Browser WebGL visual capture:** Live headless browser screenshots could not be captured inside this execution environment and are reported as `NOT VERIFIED`.
