# Before / After Route & Geometry Overlays (Phase 2)

Generated directly from canonical project coordinates (`src/data/campus_buildings.json`, `src/data/osm_campus_gis.json`, and `Full_Campus_Integration/Full_Campus_Navigation_Graph.json`) using a pure-Python rasterizer (`struct` + `zlib`; North is up, `-Z`).

| File | Description |
|---|---|
| `01_Overlap_Connector_DoD_LHC_Before_After.png` | `Connector_DoD_LHC × LHC`: before `7.90 m` SE-corner clip vs after realigned (`2.56 m` min clearance). |
| `02_Overlap_Connector_ResCtr_SouthSpine_Before_After.png` | `Connector_ResCtr_SouthSpine × MPLA`: before `144.30 m` interior slice vs after following OSM *Acad Block Footpath* (`5.02 m` min clearance). |
| `03_Overlap_OSM_1261897182_MSME_BoundaryTouch.png` | `OSM-WAY-1261897182 × MSME`: exact exterior vertex touch at `(-28.13, -102.83)`, `0.00 m` interior overlap (unchanged). |
| `04_Route_KRC_to_LHC_Breakdown.png` | Active `KRC → LHC` route (`325.77 m`) with `37.16 m` `Connector_KRC_LHC` highlighted in teal. |
| `05_Route_Sarabhai_to_Bhaskara_Before_After.png` | `Sarabhai → Bhaskara`: `1,233.32 m` red dashed before vs `459.60 m` green after (`773.72 m` saved). |
| `06_Route_LHC_to_DoD_Before_After.png` | `LHC → DoD`: `686.50 m` red dashed before vs `274.69 m` green after (`411.81 m` saved). |
| `07_Routes_SNCC_OAT_and_HostelCircle_SNCC_Unverified.png` | `SNCC → OAT` and `Hostel Circle → SNCC` (unchanged / `UNVERIFIED` due to `N-753` dead-end OSM gap). |
