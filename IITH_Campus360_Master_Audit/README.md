# IIT Hyderabad Campus360 — Five-Sector Master Audit & Quality Verification

**Audit Date:** 2027-01-01  
**Audit Mode:** STRICT READ-ONLY (`AUDIT_ONLY` — zero existing sector models, GLBs, coordinates, or app source files modified)  
**Scope:** All 5 3D Sectors (`S01–S05`), Combined View (`S04 + S05`), and Full-Campus Reference (`OSM Map`) — all 7 application views.

## Headline Readiness Scores (Out of 10)

| Domain | Score | Key Reason |
| :--- | :---: | :--- |
| **Geographical** | **4.6** | S01–S03 align to real OSM polygons (`17.5923° N, 78.1237° E`); S04 & S05 sit on a schematic PDF layout with **292 m – 1,182 m** real-world position errors. |
| **Architectural** | **6.3** | Strong flagship craft on IGH (`7.76`), KRC, LHC, and TRP; Hospital accents, CCE cantilever sweep, TIP portico, FT-2/3 fins, and S02 Wet Canteen need photo-backed alignment. |
| **Functional** | **7.1** | All 7 views switch cleanly and render; S04/S05 cross-sector search drops selected target ID on jump to S01–S03, and 3/10 inter-sector routes miss dedicated OSM endpoints. |
| **Technical** | **7.4** | Clean TypeScript & Vite build, RoomEnvironment PBR, software-WebGL guards, proper disposal; lacks `React.lazy` splitting, S03 GLB export, and deduplicated `src/data` vs `public/data`. |
| **Visual** | **6.8** | Crisp architectural readability, `day`/`golden`/`night`/`clay` lighting, live compass; inconsistent dark-vs-light UI styling between S01–S03 and S04–S05. |
| **Overall Master Score** | **6.44 / 10** | Strong foundation across all 65 buildings; requires **coordinate registration of S04+S05 to OSM** and **Sector 03 scope cleanup (remove TRP/TiHAN)** before unified single-canvas release. |

## Report Index (`reports/`)
1. `executive_summary.md` — Concise leadership & engineering summary
2. `building_inventory_audit.json` — Unified 65-building master inventory across S01–S05 + 64 OSM overview records
3. `global_geographical_validation.json` — Exact meter-by-meter CRS & OSM position errors
4. `cross_sector_asset_audit.json` — Duplicate IDs, duplicate physical geometry, Sector 03 scope violations, broken links
5. `architectural_audit.json` — Sector-by-sector architectural findings & verification statuses
6. `environment_audit.json` — Roads, pathways, landscaping, infrastructure, and inter-sector gaps
7. `full_campus_navigation_audit.json` — Connected-component check & all 10 required cross-sector routes
8. `global_search_audit.json` — 65-building search coverage, duplicate names, cross-view focus bug
9. `view_mode_test_report.json` — Static & architectural audit of all 7 views (`S01`–`S05`, `S04+S05`, `OSM Map`)
10. `technical_audit.json` — GLB export matrix, disposal, WebGL safety, error handling
11. `performance_audit.json` — Code/data sizes, eager bundle imports, duplicate JSON payload
12. `improvement_roadmap.json` — Prioritized CRITICAL → LOW remediation phases
13. `final_readiness_score.json` — Evidence-backed dimension & sector scores

## Transparent Environment Limitations
- **Live Browser Screenshots & Side-by-Side Comparison PNGs:** Automated headless WebGL screenshots (`screenshots/*.png`) and binary photo comparison sheets (`comparisons/sector_01..05/*.png`) were **not generated** in this headless environment. All findings are grounded in direct JSON/GeoJSON/TypeScript forensic inspection and prior web-search architectural evidence.
- **No Modifications Performed:** All 5 sectors, GLB exports, coordinates, and app files remain untouched pending explicit user approval.
