# IIT Hyderabad Campus360 — Sectors 04 & 05 Design Verification Audit

**Status: AUDIT ONLY — ZERO MODELS, GLBS, OR COORDINATES WERE MODIFIED.**

This audit independently inspects all **22 modeled buildings** across Sector 04 (14 buildings) and Sector 05 (8 buildings) against real-world IIT Hyderabad architectural documentation retrieved from official references.

## Workspace Boundary
- Sectors 01, 02, and 03 live in another workspace and are **unavailable here**.
- Canonical Zone 2 cross-references (`Admin Building`, `KRC`, `RCC`, `Old Sports Facilities`, `Badminton Shed near Old Hostels`) are verified as reference metadata only — **no duplicate 3D geometry exists** inside Sector 05.

## Headline Scores (out of 10)
| Metric | Sector 04 | Sector 05 |
| --- | --- | --- |
| Architectural Accuracy | 6.4 | 5.7 |
| Building Proportions | 6.9 | 6.5 |
| Facade Accuracy | 6.1 | 5.1 |
| Material Accuracy | 6.2 | 4.9 |
| Roof Accuracy | 6.0 | 6.2 |
| Visual Realism | 6.8 | 6.0 |

## Highest-Priority Discrepancies Found
1. **HIGH — Hospital (`IITH-HR-HOSP-001`)**: Current teal louver fins and bright red canopy deviate from the documented JICA fair-faced exposed concrete exterior.
2. **HIGH — Convention Centre (`IITH-SUP-CCE-001`)**: Roof overhangs (3.6–4.8 m) understate the documented 36 curved cantilevers reaching up to 9 m; Block E red fascia trim is unconfirmed.
3. **HIGH — TIP (`IITH-SUP-TIP-001`)**: Features an unverified bengara red entrance portico (palette bleed from International Guest House).
4. **HIGH — FT-2 & FT-3**: Terracotta / bengara accent fins deviate from documented neutral grey/off-white concrete tower finishes.
5. **MEDIUM — IGH (`IITH-SUP-IGH-001`)**: Central courtyard shallow reflecting pool is unconfirmed in APLdw documentation.
6. **MEDIUM — MSH-A/B, ST-1/2, School, PG Labs, Substation**: Require field elevation photography and live OSM polygon vertices to exit `PENDING_VERIFICATION`.

## Generated Reports
All detailed JSON reports live under `Design_Verification_04_05/reports/`:
- `complete_asset_inventory.json`
- `sector_04_design_audit.json`
- `sector_05_design_audit.json`
- `building_level_scores.json`
- `architectural_discrepancies.json`
- `facade_material_audit.json`
- `roof_structure_audit.json`
- `building_proportion_audit.json`
- `image_research_report.json`
- `prioritized_improvement_roadmap.json`

## Next Step
**Waiting for explicit user approval** before implementing any geometry or material changes in Phase 1–3 of the improvement roadmap.
