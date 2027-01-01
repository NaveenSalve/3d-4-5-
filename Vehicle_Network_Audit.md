# Vehicle Network Audit

- **Inventory file:** `Complete_Road_Inventory.csv` (`114` OSM vehicle ways + `8` synthesized NH-65/Main Gate/restricted features = `122` total rows).
- **OSM breakdown:** `trunk: 12`, `service: 77`, `unclassified: 19`, `residential: 6`.
- **Building-polygon overlaps:** **`0 / 114`** OSM vehicle ways intersect any of the `58` true enclosed OSM building polygons (**PASS**).
- **Terrain clipping & elevation:** Western trunk ways `OSM-WAY-1549539597/1549539599` (originally extending to `X = -4825.3 m`) are clipped cleanly inside `[-2480, 2480]` (220 m inside the `5400 × 5400 m` terrain) and vertex-snapped to Deccan terrain height (`Y = 0.22..18.39 m`).
- **NH-65, Main Gate & Kandi Junction:**
  - `NH65_Carriageway_Eastbound_Hyderabad` (`11.5 m` wide) ↔ `OSM-WAY-1549539599` (west), `MainGate_Entry/Exit_Apron`, and `OSM-WAY-1239017018` (east).
  - `NH65_Carriageway_Westbound_Kandi` (`11.5 m` wide) ↔ `OSM-WAY-1239017017` (east) and `OSM-WAY-1549539597` (west).
  - `0` EB↔WB crossings; `11.58 m` east-end carriageway spacing; `71.7 m` Kandi Junction median opening (`x ∈ [-662, -592]`, approximate survey width); raised concrete medians west and east of Kandi.
  - Closed old gate (`IITH_OLD_GATE_CLOSED`) remains **unconnected**.
- **Notable observations:**
  - **No separate vehicle routing graph exists** in the application; routing is pedestrian-only (`Full_Campus_Navigation_Graph.json`).
  - One small L-shaped unconnected OSM `service` stub sits east of `Main Road IITH` (`X ≈ +10..+200, Z ≈ 1150..1200`), visible in `Visual_Comparison/03_Main_Gate_And_NH65.png`. Preserved as real OSM data.
- **Visual reference check:** Source A (`IITH_Campus360_v2_Road_Surface_Extraction.png`) and Source B (user 2D reference map) are **NOT PRESENT** in workspace (`NOT VERIFIED`).
