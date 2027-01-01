# IITH Campus360 — Phase 3 Closure & Building Reconciliation Audit

> **Scope & Preservation Confirmation:** No geometry, scene files, materials, road meshes, or navigation graphs were created or modified during this audit. All findings are measured directly from the workspace files, pre-Phase-3 / pre-Phase-2 backups, and the attached `IITH_Student_Campus_Route_Report_c5e42b37.pdf` (8 pages, dated 1 January 2027, referencing `IITH_Campus360_Updated_v2.glb`).

---

## 1. Exact Physical Structure & Scene Object Reconciliation

### Why "10 Additions" Listed 11 Items
The prior Phase 3 summary mixed **canonical physical structures** with a **child landscape water feature** and loosely described the total `69` as "buildings." The exact breakdown is:

- **Pre-Phase-3 Canonical Registry (`Full_Campus_Integration/Canonical_Building_Registry.json`):** **`61` records**
  - **`59` rendered** (`58` `entityType: "building"` + `1` `entityType: "amenity"` — `IITH-SUP-IST-001` Isthara Food Court)
  - **`2` excluded duplicates** (`IITH-RES-ADD-02` Ramanuja East duplicate; `IITH-SUP-SPS-001` Swimming Pool Shed cross-reference)
- **Newly Created Phase 3 Scene Groups:** **`11` total**
  - **`9`** Sector 01 academic **buildings** (`IITH-OSM-1270800308` … `IITH-OSM-1110938612`) → **counted in 69: `YES`**
  - **`1`** Main Gatehouse & Security Complex **structure** (`IITH-NODE-GATE`) → **counted in 69: `YES`**
  - **`1`** IGH Stormwater Storage & Recharge Lake **water feature** (`IITH-IGH-LAKE`, child of `IITH-SUP-IGH-001`) → **counted in 69: `NO`**
- **Exact `59 → 69` Formula:**
  - `59 (pre-Phase-3 canonical rendered) + 9 (new S01 buildings) + 1 (Main Gatehouse structure) =` **`69`**
  - Exact composition of `69`: **`67` buildings + `1` amenity/landmark (`IITH-SUP-IST-001`) + `1` gatehouse structure (`IITH-NODE-GATE`)**
  - Adding the **`1` water feature** yields **`70`** tracked/rendered items in this audit (not counting auxiliary non-canonical Sector 02 props `WetCanteen`, `HCUPavilion`, and `HostelCircle` mounted inside `ResidentialZone.tsx` outside the 61-record registry).

### Complete ID-Wise Reconciliation Table (`70` Rendered + `2` Excluded Canonical Records)

#### A. Phase 3 Newly Added Scene Groups (`11` items: `10` in 69 count + `1` water feature excluded from 69 count)
| Canonical ID | Object ID (`group.name`) | Name | Sector | Entity Type | Rendered | In 69 Count | Evidence Source |
|---|---|---|---|---|---|---|---|
| `IITH-OSM-1270800308` | `IITH-OSM-1270800308_Math_Physics_LA` | Dept. of Math, Physics & Liberal Arts | S01 | building | YES | YES | OSM `way/1270800308` + CMD/ARCOP brief |
| `IITH-OSM-1213984496` | `IITH-OSM-1213984496_CS_EE_Dept_` | Dept. of Computer Science & Electrical Engineering | S01 | building | YES | YES | OSM `way/1213984496` + CMD brief (floor mismatch noted) |
| `IITH-OSM-742438559` | `IITH-OSM-742438559_Academic_Block_A` | Academic Block A | S01 | building | YES | YES | OSM `way/742438559` (ODbL) |
| `IITH-OSM-742763190` | `IITH-OSM-742763190_Academic_Block_B` | Academic Block B | S01 | building | YES | YES | OSM `way/742763190` (ODbL) |
| `IITH-OSM-742763191` | `IITH-OSM-742763191_Academic_Block_C` | Academic Block C | S01 | building | YES | YES | OSM `way/742763191` (ODbL) |
| `IITH-OSM-742763192` | `IITH-OSM-742763192_C_Block_Annex` | C Block Annex | S01 | building | YES | YES | OSM `way/742763192` (ODbL) |
| `IITH-OSM-1021431280` | `IITH-OSM-1021431280_MSME_Building` | MSME Building | S01 | building | YES | YES | OSM `way/1021431280` (ODbL) |
| `IITH-OSM-1078115928` | `IITH-OSM-1078115928_BioMed_Building` | BioMed Building | S01 | building | YES | YES | OSM `way/1078115928` (ODbL) |
| `IITH-OSM-1110938612` | `IITH-OSM-1110938612_Chemistry_Dept_` | Chemistry Department Building | S01 | building | YES | YES | OSM `way/1110938612` (ODbL) |
| `IITH-NODE-GATE` | `IITH_NODE_GATE_MainGateComplex` | Main Gatehouse & Security Complex | S04/Campus | structure | YES | YES | Official IITH gate layout + OSM lanes `305851979` / `742766566` |
| `IITH-IGH-LAKE` *(landscape child)* | `IITH_IGH_Stormwater_Recharge_Lake` | IGH Stormwater Storage & Recharge Lake | S04 | water feature | YES | **NO** | IITH sustainability / U-Tokyo / Nihon Sekkei / APLdw docs |

#### B. Pre-Phase-3 Canonical Registry (`61` records: `59` rendered + `2` excluded duplicates)
| Canonical ID | Object ID / Reference | Name | Sector | Entity Type | Rendered | In 69 Count | Evidence Source |
|---|---|---|---|---|---|---|---|
| `IITH-AC-001` | `IITH-AC-001` (S01) | Admin Block | S01 | building | YES | YES | OSM `way/1249792332` (`PARTIALLY_VERIFIED`) |
| `IITH-AC-002` | `IITH-AC-002` (S01) | KRC | S01 | building | YES | YES | OSM `way/1249792333` (`VERIFIED`) |
| `IITH-AC-003` | `IITH-AC-003` (S01) | LHC | S01 | building | YES | YES | OSM `way/1249792334` (`VERIFIED`) |
| `IITH-AC-004` | `IITH-AC-004` (S01) | Design Dept. | S01 | building | YES | YES | OSM `way/1252801129` (`PARTIALLY_VERIFIED`) |
| `IITH-AC-005` | `IITH_AC_005_ResearchCentre` *(was `..._PENDING`)* | Research Centre (RCC) | S01 | building | YES | YES | OSM `way/1110938613` + JICA ODA schematic report |
| `IITH-RES-NEW-01` | `IITH-RES-NEW-01` (S02) | Raman | S02 | building | YES | YES | OSM `way/1270804257` (`PARTIALLY_VERIFIED`) |
| `IITH-RES-NEW-02` | `IITH-RES-NEW-02` (S02) | Ramanuja | S02 | building | YES | YES | OSM `way/1270804258` (`PARTIALLY_VERIFIED`) |
| `IITH-RES-NEW-03` | `IITH-RES-NEW-03` (S02) | Kalam | S02 | building | YES | YES | OSM `way/1270804256` (`PARTIALLY_VERIFIED`) |
| `IITH-RES-NEW-04` | `IITH-RES-NEW-04` (S02) | New Hostel 1 | S02 | building | YES | YES | OSM `way/1270804259` (`PARTIALLY_VERIFIED`) |
| `IITH-RES-NEW-05` | `IITH-RES-NEW-05` (S02) | Sarabhai | S02 | building | YES | YES | OSM `way/1270804255` (`PARTIALLY_VERIFIED`) |
| `IITH-RES-NEW-06` | `IITH-RES-NEW-06` (S02) | New Hostel 2 | S02 | building | YES | YES | OSM `way/1270804260` (`PARTIALLY_VERIFIED`) |
| `IITH-RES-NEW-07` | `IITH-RES-NEW-07` (S02) | Visweswaraya | S02 | building | YES | YES | OSM `way/1270804253` (`PARTIALLY_VERIFIED`) |
| `IITH-RES-NEW-08` | `IITH-RES-NEW-08` (S02) | Bhabha | S02 | building | YES | YES | OSM `way/1270804254` (`PARTIALLY_VERIFIED`) |
| `IITH-RES-OLD-01` | `IITH-RES-OLD-01` (S02) | Aryabhatta | S02 | building | YES | YES | OSM `way/742764799` (`VERIFIED`) |
| `IITH-RES-OLD-02` | `IITH-RES-OLD-02` (S02) | Bhaskara | S02 | building | YES | YES | OSM `way/742764800` (`VERIFIED`) |
| `IITH-RES-OLD-03` | `IITH-RES-OLD-03` (S02) | Block C | S02 | building | YES | YES | OSM `way/742764801` (`PARTIALLY_VERIFIED`) |
| `IITH-RES-OLD-04` | `IITH-RES-OLD-04` (S02) | Block D | S02 | building | YES | YES | OSM `way/742764802` (`PARTIALLY_VERIFIED`) |
| `IITH-RES-OLD-05` | `IITH-RES-OLD-05` (S02) | Kautilya | S02 | building | YES | YES | OSM `way/742764806` (`VERIFIED`) |
| `IITH-RES-OLD-06` | `IITH-RES-OLD-06` (S02) | Block F | S02 | building | YES | YES | OSM `way/742764805` (`PARTIALLY_VERIFIED`) |
| `IITH-RES-OLD-07` | `IITH-RES-OLD-07` (S02) | Block G | S02 | building | YES | YES | OSM `way/742764804` (`PARTIALLY_VERIFIED`) |
| `IITH-RES-OLD-08` | `IITH-RES-OLD-08` (S02) | Varahamihira | S02 | building | YES | YES | OSM `way/742764803` (`VERIFIED`) |
| `IITH-RES-GIRLS-01` | `IITH-RES-GIRLS-01` (S02) | Maitreyi | S02 | building | YES | YES | OSM `way/742763426` (`VERIFIED`) |
| `IITH-RES-GIRLS-02` | `IITH-RES-GIRLS-02` (S02) | Gargi | S02 | building | YES | YES | OSM `way/742763425` (`VERIFIED`) |
| `IITH-RES-ADD-01` | `IITH-RES-ADD-01` (S02) | Kapila | S02 | building | YES | YES | OSM `way/1021365360` (`PARTIALLY_VERIFIED`) |
| `IITH-RES-ADD-02` | *(excluded duplicate)* | Ramanuja (East Footprint) | S02 | building | **NO** | **NO** | OSM `way/1021365358` (`UNVERIFIED_DUPLICATE_FLAGGED`) |
| `IITH-DIN-MESS-A` | `IITH-DIN-MESS-A_Mess_A` | Mess A (Old Hostel Mess) | S02 | building | YES | YES | OSM `way/742763407` + `hostel.iith.ac.in` (`VERIFIED`) |
| `IITH-DIN-MESS-B` | `IITH-DIN-MESS-B_Mess_B` | Mess B (New Hostel Mess) | S02 | building | YES | YES | OSM `way/1214028278` + `hostel.iith.ac.in` (`VERIFIED`) |
| `IITH-AMN-TINKERS` | `IITH-AMN-TINKERS` (S02) | Tinker's Lab | S02 | building | YES | YES | OSM `way/742764807` (`VERIFIED`) |
| `IITH-AMN-REC` | `IITH-AMN-REC` (S02) | Rec Room | S02 | building | YES | YES | OSM `way/742764808` (`VERIFIED`) |
| `IITH-AMN-GYM` | `IITH-AMN-GYM` (S02) | Hostel Gym | S02 | building | YES | YES | OSM `way/1021365359` (`VERIFIED`) |
| `IITH-AMN-NESCAFE` | `IITH-AMN-NESCAFE` (S02) | NESCAFÉ | S02 | building | YES | YES | OSM `way/743234721` (`VERIFIED`) |
| `IITH-AMN-OLD-GYM` | `IITH-AMN-OLD-GYM` (S02) | Old Gym | S02 | building | YES | YES | OSM `way/742764810` (`PARTIALLY_VERIFIED`) |
| `IITH-OSM-1242150847` | `IITH-OSM-1242150847` (S03) | SNCC | S03 | building | YES | YES | OSM `way/1242150847` (`VERIFIED`) |
| `IITH-S03-SNCC-GYM-1` | `IITH-S03-SNCC-GYM-1` (S03) | SNCC Gym 1 | S03 | building | YES | YES | OSM `way/1242150847` wing (`PARTIALLY_VERIFIED`) |
| `IITH-S03-SNCC-GYM-2` | `IITH-S03-SNCC-GYM-2` (S03) | SNCC Gym 2 | S03 | building | YES | YES | OSM `way/1242150847` wing (`PARTIALLY_VERIFIED`) |
| `IITH-S03-SNCC-GYM-3` | `IITH-S03-SNCC-GYM-3` (S03) | SNCC Gym 3 | S03 | building | YES | YES | OSM `way/1242150847` wing (`PARTIALLY_VERIFIED`) |
| `IITH-S03-SNCC-CULTURAL` | `IITH-S03-SNCC-CULTURAL` (S03) | SNCC Cultural Bldg | S03 | building | YES | YES | OSM `way/1242150847` wing (`PARTIALLY_VERIFIED`) |
| `IITH-S03-POOL-01` | `IITH-S03-POOL-01` (S03) | Swimming Pool | S03 | building | YES | YES | `sports.iith.ac.in` (`PARTIALLY_VERIFIED`) |
| `IITH-OSM-1242150846` | `IITH-OSM-1242150846` (S03) | OAT / Amphitheatre | S03 | building | YES | YES | OSM `way/1242150846` (`VERIFIED`) |
| `IITH-SUP-IGH-001` | `IITH-SUP-IGH-001_IGH` | International Guest House | S04 | building | YES | YES | OSM `way/1213984935` + APLdw / CMD (`OSM_ALIGNED`) |
| `IITH-RES-FT1-001` | `IITH-RES-FT1-001_FT-1` | FT-1 | S04 | building | YES | YES | OSM `way/742765533` (`OSM_ALIGNED`) |
| `IITH-RES-FT2-001` | `IITH-RES-FT2-001_FT-2` | FT-2 | S04 | building | YES | YES | OSM `way/742765534` (`OSM_ALIGNED`) |
| `IITH-RES-FT3-001` | `IITH-RES-FT3-001_FT-3` | FT-3 | S04 | building | YES | YES | OSM `way/742765715` (`OSM_ALIGNED`) |
| `IITH-RES-ST1-001` | `IITH-RES-ST1-001_ST-1` | ST-1 | S04 | building | YES | YES | OSM `way/742767992` (`OSM_ALIGNED`) |
| `IITH-RES-ST2-001` | `IITH-RES-ST2-001_ST-2` | ST-2 | S04 | building | YES | YES | OSM `way/742767993` (`OSM_ALIGNED`) |
| `IITH-SUP-CCE-001` | `IITH-SUP-CCE-001_CCE` | Convention Centre (CCE) | S04 | building | YES | YES | OSM `way/1217761063` (`OSM_ALIGNED`) |
| `IITH-SUP-TRP-001` | `IITH-SUP-TRP-001_TRP` | Technology Research Park | S04 | building | YES | YES | OSM `way/1110938615` (`OSM_ALIGNED`) |
| `IITH-SUP-IST-001` | `IITH-SUP-IST-001_Isthara` | Isthara Food Court | S04 | **amenity / landmark** | YES | YES | Reference dining pavilion (`INFERRED`) |
| `IITH-SUP-TIP-001` | `IITH-SUP-TIP-001_TIP` | Tech Innovation Park | S04 | building | YES | YES | OSM `way/1110938616` (`OSM_ALIGNED`) |
| `IITH-SUP-SCH-001` | `IITH-SUP-SCH-001_School` | IITH School (DAV) | S04 | building | YES | YES | CMD Zone 1 NIT (`INFERRED`) |
| `IITH-SUP-PGL-001` | `IITH-SUP-PGL-001_PG_Labs` | PG Labs | S04 | building | YES | YES | CMD reference (`INFERRED`) |
| `IITH-SUP-BDS-001` | `IITH-SUP-BDS-001_Badminton_Shed` | Badminton Shed | S04 | building | YES | YES | Support shed (`UNVERIFIED`) |
| `IITH-SUP-SPS-001` | *(cross-ref only)* | Pool Shed | S04 | building | **NO** | **NO** | Cross-ref to `IITH-S03-POOL-01` (`CROSS_REF_ONLY`) |
| `IITH-HR-HOSP-001` | `IITH-HR-HOSP-001_Hospital` | IITH Hospital | S05 | building | YES | YES | OSM `way/1213984937` (`OSM_ALIGNED`) |
| `IITH-HR-MSH-001` | `IITH-HR-MSH-001_MSH-A` | Married Student Housing A | S05 | building | YES | YES | OSM `way/1213984936` (`OSM_ALIGNED`) |
| `IITH-HR-MSH-02` (`002`) | `IITH-HR-MSH-002_MSH-B` | Married Student Housing B | S05 | building | YES | YES | Reference (`INFERRED`) |
| `IITH-HR-CORELAB-001` | `IITH-HR-CORELAB-001_Core_Labs` | Core Labs | S05 | building | YES | YES | CMD Zone 2 NIT-20 (`INFERRED`) |
| `IITH-HR-CWS-001` | `IITH-HR-CWS-001_Central_Workshop` | Central Workshop | S05 | building | YES | YES | OSM `way/1213984934` (`OSM_ALIGNED`) |
| `IITH-HR-SHED-02A` | `IITH-HR-SHED-02A_Shed_02A` | Shed 02A (IML) | S05 | building | YES | YES | Reference (`INFERRED`) |
| `IITH-HR-SHED-02B` | `IITH-HR-SHED-02B_Shed_02B` | Shed 02B | S05 | building | YES | YES | Reference (`INFERRED`) |
| `IITH-HR-UTIL-001` | `IITH-HR-UTIL-001_Substation` | Utility Substation | S05 | building | YES | YES | Reference (`INFERRED`) |

*(Note: Sector 02 `ResidentialZone.tsx` also renders auxiliary props `WetCanteen`, `HCUPavilion`, and `HostelCircle` outside the 61-record `Canonical_Building_Registry.json`. They are intentionally excluded from the 69 canonical physical-structure count.)*

---

## 2. New Dining Hall (2,000-Student, 2-Storey) Status Audit

### Inspected Sector 02 Dining Assets
| ID | Model / File | Name | OSM Way | Floors / Height | Footprint / Area | Position (x, z) |
|---|---|---|---|---|---|---|
| `IITH-DIN-MESS-A` | `src/sector02/MessA.tsx` | Mess A — Old Hostel Mess | `way/742763407` | 2 floors / `8.1 m` | `74.38 × 43.29 m` (`3,096 m²`) | `(206.01, -668.02)` |
| `IITH-DIN-MESS-B` | `src/sector02/MessB.tsx` (reuses `buildDiningHall`) | Mess B — New Hostel Mess | `way/1214028278` | 2 floors / `8.1 m` | `68.21 × 35.29 m` (`2,218 m²`) | `(-104.25, -619.27)` |
| `IITH-AMN-NESCAFE` | `src/sector02/Nescafe.tsx` | NESCAFÉ Coffee Shop | `way/743234721` | 1 floor / `4.8 m` | `16.45 × 19.57 m` (`320 m²`) | `(342.25, -458.88)` |
| *(non-canonical prop)* | `src/sector02/WetCanteen.tsx` | Wet Canteen | — | 1-storey kiosk/pavilion | — | Mounted in `ResidentialZone.tsx` |

### Official Evidence Check
1. **Official IITH mess/tender documentation (`iith.ac.in`):** Describes a centralized two-storey dining facility housing the **Upper Dining Hall (UDH, 1F)** and **Lower Dining Hall (LDH, GF)** sized around ~`2,000–2,200` resident students.
2. **Attached `IITH_Student_Campus_Route_Report_c5e42b37.pdf` (pp. 2 & 5):** Explicitly enumerates the official map's hostel/dining labels as: *New Hostels, Old Girls Hostels, Old Hostels, **Mess A, Mess B, Wet Canteen, Nescafe**, SNCC, Amphitheatre, Old Sports Ground* — **no separate 3rd "New Dining Hall" label appears on the campus map**.
3. **Model Architecture (`MessA.tsx` / `MessB.tsx`):** Both `Mess A` and `Mess B` are modeled as double-height (`8.1 m`, `2`-floor tag) dining halls with clerestory ribbons, metal roof canopies, perimeter colonnades, and monitor ridges.

### Final Status
- **Classification:** **`NOT_INDEPENDENTLY_IDENTIFIABLE`** *(likely mapped to `IITH-DIN-MESS-B` / New Hostel Mess, or to the UDH/LDH dual-level operational naming inside existing Mess A/B footprints, pending official building-ID/OSM cross-reference).*
- **Confirmed:** It is **not** proven to be a separate missing 3rd building, and **no geometry was created**.

---

## 3. Nine Newly Added Sector 01 Academic Buildings — Evidence Separation

> **Important Distinction:** Every building below has **verified OSM polygon geometry**, **NOT** verified architectural elevation drawings or surveyed door thresholds.

| ID / Name | OSM Ref & Area | Footprint Confidence | Geo Alignment | Floor Count Evidence | Architectural Evidence | Inferred Features (Unverified Design) | Unverified Features |
|---|---|---|---|---|---|---|---|
| `IITH-OSM-1270800308` Dept. of Math, Physics & LA | `way/1270800308` (`9,158 m²`, 7 pts) | HIGH (OSM ODbL) | Native ENU `(68.96, -112.83)` | `5` fl / `20.5 m` — matches CMD G+4 brief | CMD/ARCOP brief confirms G+4 modular RC + brise-soleil skin | Fin spacing (`4.8 m`), curtain texture, plinth height (`0.45 m`), MEP core, longest-edge canopy | Exact courtyard cutouts, stair towers, facade panel grid, door thresholds |
| `IITH-OSM-1213984496` Dept. of CSE & EE | `way/1213984496` (`10,083 m²`, 4 pts) | HIGH (OSM ODbL) | Native ENU `(64.84, -379.16)` | **DISCREPANCY:** OSM=`6` fl / `24.3 m`; published CMD brief notes **G+4** (`5` fl) | CMD modular RC reference (partial) | Fin spacing (`4.5 m`), secondary screen depth (`1.05 m`), glazing ratio, MEP core, canopy | True surveyed height/floor count, internal lightwells, exact facade openings |
| `IITH-OSM-742438559` Academic Block A | `way/742438559` (`3,848 m²`, 5 pts) | HIGH (OSM ODbL) | Native ENU `(-43.33, -261.39)` | OSM tag only (`7` fl / `28.1 m`) — no official structural sheet inspected | **None** (styled from general S01 CMD vocabulary) | Terracotta fin accent, `5.2 m` fin module, glazing band, parapet, MEP box, canopy | True elevation, cladding material/color, window pattern, exact entry locations |
| `IITH-OSM-742763190` Academic Block B | `way/742763190` (`4,104 m²`, 12 pts) | HIGH (OSM ODbL) | Native ENU `(-144.77, -319.63)` | OSM tag only (`6` fl / `24.3 m`) | **None** (general S01 CMD vocabulary) | White concrete fin accent, `5.0 m` module, glazing, MEP box, canopy | True elevation, cladding color, exact facade bays, entrances |
| `IITH-OSM-742763191` Academic Block C | `way/742763191` (`2,478 m²`, 4 pts) | HIGH (OSM ODbL) | Native ENU `(-37.86, -383.44)` | OSM tag only (`7` fl / `28.1 m`) | **None** (general S01 CMD vocabulary) | Terracotta fins, `4.8 m` module, glazing, MEP box, canopy | True elevation, cladding color, entrances, roof equipment |
| `IITH-OSM-742763192` C Block Annex | `way/742763192` (`1,156 m²`, 4 pts) | HIGH (OSM ODbL) | Native ENU `(-92.04, -379.51)` | OSM tag only (`7` fl / `28.1 m`) | **None** (general S01 CMD vocabulary) | Dark concrete fins, `4.6 m` module, glazing, MEP box, canopy | True elevation, exact linkage/bridges to Block C, entrances |
| `IITH-OSM-1021431280` MSME Building | `way/1021431280` (`1,536 m²`, 10 pts) | HIGH (OSM ODbL) | Native ENU `(-24.15, -98.18)`; shared vertex `(-28.13,-102.83)` preserved | OSM tag only (`4` fl / `16.7 m`) | **None** (general S01 CMD vocabulary) | Dark concrete fins, `4.4 m` module, flush plinth (`0` bleed), MEP box, canopy | True elevation, lab exhausts, bay doors, entrances |
| `IITH-OSM-1078115928` BioMed Building | `way/1078115928` (`3,978 m²`, 7 pts) | HIGH (OSM ODbL) | Native ENU `(-125.52, -139.70)` | OSM tag only (`5` fl / `20.5 m`) | **None** (general S01 CMD vocabulary) | White concrete fins, `4.6 m` module, glazing, MEP box, canopy | True elevation, lab venting, signage, entrances |
| `IITH-OSM-1110938612` Chemistry Dept. Building | `way/1110938612` (`2,584 m²`, 11 pts) | HIGH (OSM ODbL) | Native ENU `(-45.80, -174.96)` | OSM tag only (`5` fl / `20.5 m`) | **None** (general S01 CMD vocabulary) | Terracotta fins, `4.5 m` module, glazing, hooded MEP box, canopy | True elevation, fume-hood stack layout, service docks, entrances |

---

## 4. Research Centres Complex (`IITH-AC-005`) Upgrade Verification

Direct comparison of `backups/pre_phase3_buildings_20270101/ResearchCentre.tsx` (`sha256: 0fa11a0b2dbdb294`) vs current `src/sector01/ResearchCentre.tsx` (`sha256: 35b7f9992dacfe86`):

### Preserved (Geometric & Registry Identity)
- **Canonical ID:** **Preserved** (`IITH-AC-005`).
- **Original Footprint:** **Preserved** (`record.polygon`, 10-vertex OSM `way/1110938613`, `~54.3 × 72.0 m`, `3,103.6 m²`).
- **Original Coordinates:** **Preserved** (`record.position.x = 57.94`, `record.position.z = -250.51`).
- **JICA Floor Heights:** **Preserved exactly** (`[4.0, 4.0, 4.5, 4.5, 4.5]`, `21.5 m` above `0.5 m` plinth = `22.0 m` total).
- **Sector Integration:** **Preserved** (`s01Group`, `entityObjects`, `pickableRoots`).
- **Speculative Solar PV:** **Confirmed ABSENT** (`0` matches in executable code).

### Modified (Geometry Tightening, Facade Articulation & Materials)
- **Plinth Apron Inset:** Tightened from `-1.8 m` outward bleed to **`-0.6 m`** (`dryStone` plinth + `plazaGranite` cap).
- **Group Object Name:** Renamed from `IITH_AC_005_ResearchCentre_PENDING` → **`IITH_AC_005_ResearchCentre`** *(downstream tools matching `_PENDING` should note this rename)*.
- **Facade & Roof Articulation Added:** Instanced Mega Lab structural piers (G/1F), instanced Wet/Dry Lab vertical brise-soleil fins (2F–4F), horizontal dark transoms, instanced mullions, overhanging roof fascia, recessed dark roof membrane, louver-slat MEP enclosure, twin stainless lab exhaust ducts, upgraded east `Road to RCC` canopy with timber soffit & granite steps.
- **Materials Replaced:** Eliminated `mats.blockoutNeutral` and `mats.windowNeutral`. Current materials used: `brushedSteel`, `concreteDark`, `concreteLight` *(with new linear `roughnessMap`)*, `concreteWhite`, `darkMetal`, `dryStone` *(with new linear `roughnessMap`)*, `glassCurtain`, `plazaGranite`, `woodDeck`.

---

## 5. Navigation Graph & Route Preservation Audit

### Backup Comparison Limitation (Disclosed Honestly)
`backups/pre_phase3_buildings_20270101/` backed up **5 `.tsx`/`.ts` files** (`ResearchCentre.tsx`, `FullCampusScene.tsx`, `sector01Materials.ts`, `InternationalGuestHouse.tsx`, `ConventionCentre.tsx`) — it did **not** snapshot the JSON navigation graph files. Therefore, a direct byte-diff against a Phase-3-start copy of those JSONs is not possible.

### Available Preservation Proof
1. **Timestamp Proof (all nav/road files strictly pre-date Phase 3 edits at `18:16:07Z–18:17:46Z`):**
   - `src/sector01/environment/pathwaysBuilder.ts` (`sha256: 648fd51205bcbce0`, `mtime: 18:04:40.440Z`)
   - `Full_Campus_Integration/Full_Campus_Navigation_Graph.json` (`sha256: b4a8e44ed9ba6109`, `mtime: 18:04:40.647Z`)
   - `src/IITH_Campus360/FullCampus/data/Full_Campus_Navigation_Graph.json` (`sha256: 729a9e3fd61769a4`, `mtime: 18:04:40.661Z`)
   - `src/data/campus_walk_graph.json` (`sha256: effa97d804a6b162`, `mtime: 18:05:03.085Z`)
   - `public/data/campus_walk_graph.json` (`sha256: 0e6785bb24ee38d1`, `mtime: 18:05:03.092Z`) — **exact SHA-256 match** with `dist/data/campus_walk_graph.json` (`0e6785bb24ee38d1`)
   - `src/geography/campusEnvironment.ts` (`sha256: 487be30f36da8894`, `mtime: 17:32:23.459Z`)
   - `src/data/osm_campus_gis.json` (`sha256: a630ccdc662da0a1`, `mtime: 16:47:48.248Z`)
   - `Full_Campus_Integration/Canonical_Building_Registry.json` (`sha256: 3f69e6fb1c3ca0a6`, `mtime: 17:07:04.658Z`)
2. **Cross-Copy Structural Parity:** `Full_Campus_Integration/` vs `src/IITH_Campus360/FullCampus/data/` have **identical `nodes` (854), `edges` (996), and `destinations` (63)** (`sha256` differs solely in metadata/formatting). `src/data/campus_walk_graph.json` vs `public/data/campus_walk_graph.json` have **identical `nodes` (856) and `edges` (998)**.
3. **Prior-Backup Delta (`pre_phase2_remediation_20270101` → current):** `852 → 854` nodes, `992 → 996` edges, **identical `destinations`**, exact two documented Phase 2 splits (`PHASE2-FIX-SARABHAI-NBPL`, `PHASE2-FIX-LHC-ABF`) — zero Phase 3 additions or edits.

### Route Regression Classifications (`63 × 62 = 3,906` ordered pairs)
> **Critical Honesty Rule:** **`3,906` graph-reachable ordered pairs are NOT `3,906` ground-verified real-world student walking routes.**

| Classification | Count | Scope / Explanation |
|---|---:|---|
| **`PASS`** | **`3,540`** | Graph-reachable, symmetric, zero enclosed OSM building collisions, snapped to exterior perimeter access point (`Full_Route_Regression_After_Fixes.csv`). *(Still requires physical door-threshold verification per PDF pp. 7–8.)* |
| **`PARTIAL`** | **`366`** | Pairs touching the 3 SNCC Gym wing fallback destinations (`IITH-S03-SNCC-GYM-1`, `2`, `3`), all using `NEAREST_ROAD_ACCESS_POINT` with `clearanceVerified: false`. |
| **`FAIL`** | **`0`** | Zero unreachable pairs in the current navigation graph. |
| **`UNVERIFIED` (ground-truth / external conflict overlay)** | **Flagged subset** | **(a)** `SNCC → OAT` & `Hostel Circle → SNCC` (`N-753` dead-end spur gap in both model and OSM). **(b)** `KRC ↔ LHC`: attached PDF pp. 1, 4, 7 flag a conflict between the external routing service (`1.88 km` detour) and the direct `37.16 m` `Connector_KRC_LHC` GLB object — requires on-site check. **(c)** Door thresholds: PDF pp. 7–8 note model coordinates are building-area points, not surveyed entrances. |

---

## 6. Visual Verification Status

- **What IS verified from existing code/data/build:**
  - `compile_applet` (Vite production build) and `lint_applet` (`tsc --noEmit`) passed with zero errors.
  - Five pure-Python coordinate-accurate top-down plan diagrams (`Visual_Verification_Phase3/01–05*.png`) confirm polygon alignment, Main Gate pier/kiosk clearances against NH-65 lanes/footways, and `0` road overlaps for the IGH stormwater recharge lake.
  - Code-level tree clearance footprints match all new structures and the lake.
- **What STILL requires actual browser / Blender inspection:**
  - Live interactive WebGL rendering across all 8 views (`S01`, `S02`, `S03`, `S04`, `S05`, `S04+05`, `FULL CAMPUS`, `OSM MAP`).
  - Visual quality of new `roughnessMap` shading on `concreteLight` and `dryStone` under daylight/golden-hour/night presets.
  - Close-up appearance of the 9 newly added S01 academic facades, upgraded RCC facade/steps, Main Gate signage legibility & boom barrier clearance, and IGH stormwater lake embankment/water reflections.
  - Verification of **no static `.glb` on disk** (export remains client-side via `GLTFExporter` inside `FullCampusScene.tsx`).

---

## Final Closure Verdict

- **Implementation complete:** **`YES`** *(Phase 3 modules wired, zero TypeScript/build errors, zero duplicate IDs, zero road/lake overlaps, navigation graph preserved.)*
- **Evidence complete:** **`PARTIAL`** *(OSM footprints, RCC JICA heights, Main Gate corridor, and IGH lake existence are verified; architectural elevations for the 9 added S01 blocks, CSE/EE G+4 vs 6-level discrepancy, New Dining Hall OSM ID mapping, pre-Phase-3 nav JSON backup snapshot, and on-site entrance/connector continuity remain open.)*
- **Visually verified:** **`NO`** *(No headless browser, Playwright, or Blender exists in this container; live WebGL/Blender inspection is still required before final visual sign-off.)*
