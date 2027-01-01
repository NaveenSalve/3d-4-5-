# Pedestrian Network Audit

- **Inventory file:** `Pedestrian_Path_Inventory.csv` (`81` OSM pedestrian/cycle/path ways + `5` named Sector 01 academic connectors = `86` total rows).
- **OSM breakdown:** `footway: 38`, `pedestrian: 20`, `path: 15`, `cycleway: 8`.
- **Nav graph breakdown (`Full_Campus_Navigation_Graph.json`):** `672` `road_sidewalk` edges, `258` `paved_walkway` edges (including `Connector_KRC_LHC`), `62` `entrance_walkway` edges (`988` active, `4` blocked).
- **Building-polygon overlaps in OSM pedestrian ways:** **`1 / 81`** — **`OSM-WAY-1261897182`** (`pedestrian`) intersects **`MSME Building`** (shown in `Visual_Comparison/06_Hospital_And_Support_Area.png`).
- **Building-polygon overlaps in active nav graph:** **`0 / 988`** (**PASS**).
- **Visual-only Sector 01 connectors overlapping buildings (NOT in nav graph):**
  - `Connector_DoD_LHC` (`83.72 m`) intersects `Lecture Hall Complex` polygon.
  - `Connector_ResCtr_SouthSpine` (`180.00 m`) intersects `Department of Mathematics, Physics & Liberal Arts` polygon.
- **Separation from NH-65 vehicle highway:** **`0`** pedestrian edges cross the NH-65 median (west or east) or westbound carriageway (**PASS**).
- **High-ratio pedestrian routes flagged for ground-truth check:**
  - `#22 SNCC → OAT`: `876.9 m` vs `153.0 m` straight-line (**`5.73×`**)
  - `#13 Sarabhai → Bhaskara`: `1,233.3 m` vs `315.1 m` straight-line (**`3.91×`**)
  - `#8 LHC → DoD`: `686.5 m` vs `177.2 m` straight-line (**`3.87×`**)
  - `#15 Hostel Circle → SNCC`: `1,823.3 m` vs `639.4 m` straight-line (**`2.85×`**)
- **Visual reference check:** Source A & Source B are **NOT PRESENT** in workspace (`NOT VERIFIED`).
