# Known Connector & Key Destination Verification

| Connector / Entity | Geometry & Length | In Visual GLB? | In Nav Graph? | Building Polygon Hits | Current Status |
|---|---:|---|---|---|---|
| **`Connector_KRC_LHC`** | `(46, 2) → (12, -13)`, **`37.16 m`**, width `5.5 m` | **YES** (`pathwaysBuilder.ts:101`) | **YES** (`PLZ-KRC-W ↔ PLZ-LHC-E` in all 4 graphs!) | **`0`** | **PASS** — `KRC→LHC = 325.77 m` (fixed from `1,423.58 m`). |
| **`Connector_Admin_KRC`** | `(93, 44) → (88, 36)`, **`9.43 m`**, width `10.0 m` | **YES** (`pathwaysBuilder.ts:97`) | **NO** | **`0`** | **PARTIAL / UNNEEDED** — Admin nav entrance faces east (`N-122`); `Admin→KRC = 122.41 m` valid. |
| **`Connector_DoD_LHC`** | `(-39, 48) → (-30, 16) → (12, -12)`, **`83.72 m`** | **YES** (`pathwaysBuilder.ts:99`) | **NO** | **`1` (`Lecture Hall Complex`)** | **MISALIGNED** — Needs realigned visual/graph path outside LHC polygon (`LHC→DoD = 686.5 m`). |
| **`Connector_ResCtr_RoadToRCC`** | `(84, -248) → (100, -236)`, **`20.00 m`** | **YES** (`pathwaysBuilder.ts:103`) | **YES** (`DEST-IITH-AC-005 ↔ N-461`) | **`0`** | **PASS** |
| **`Connector_ResCtr_SouthSpine`** | `(58, -214) → (58, -145) → (58, -34)`, **`180.00 m`** | **YES** (`pathwaysBuilder.ts:105`) | **NO** | **`2` (`Dept of Math, Phys & LA`)** | **MISALIGNED** — Slices through MPLA polygon; must NOT be added to nav graph as-is. |
| **`DEST-HOSTEL-CIRCLE`** | **`(176.2, -493.2)`** (was `(74.6, -568.4)`) | **YES** | **YES** (snapped `2.66 m` to `N-66`) | **`0`** | **PASS** — Fixed `129.3 m` misplacement; `RCC→HC = 407.93 m`. |
| **`MAIN-GATE`** | **`(-305.21, 1224.93)`** | **YES** (`IITH-NODE-GATE`) | **YES** (snapped `7.37 m` to `N-177`) | **`0`** | **PASS** — Registered (`63` dests), searchable, NH-65 separated. |
| **SNCC Gym Wings (`GYM-1/2/3`)** | West / Central / East arenas | **YES** | **YES** (fallback access) | **`0`** | **PARTIAL** — Transparent fallback (`366` PARTIAL pairs across `3,906`). |
| **Sarabhai Hostel (`IITH-RES-NEW-05`)** | `(-52, -707)` → `CY-SARABHAI-EAST` → `N-650` | **YES** | **YES** (`110.1 m` courtyard link) | **`0`** | **PASS** |
| **Old Hostels / Hospital / CCE / TRP / IGH** | Verified perimeter entrances | **YES** | **YES** | **`0`** | **PASS** (Source B cross-check `NOT VERIFIED`). |
