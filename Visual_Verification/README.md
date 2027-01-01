# Visual Verification — `NOT VERIFIED`

**Status:** `NOT VERIFIED` (Live WebGL screenshots could not be captured in this environment.)

**Checked Environments (2027-01-01):**
- `which google-chrome chromium chromium-browser firefox xvfb-run wkhtmltoimage` → none found.
- `python3 -c "import playwright"` / `selenium` → `ModuleNotFoundError`.
- `node` `require.resolve('playwright')` / `require.resolve('puppeteer')` → none found.
- `/home/appuser/.cache/ms-playwright/b` → empty directory (no browser binary downloaded).
- `find /opt /usr /home/appuser -maxdepth 4 \( -name "chrome" -o -name "chromium*" -o -name "headless_shell" \)` → none found.

Per project rules, `package.json` was not modified to install large browser automation binaries, and no static mockups or synthetic renders were created in place of real browser screenshots.

## Manual Verification Checklist (Run in a WebGL-capable Browser)
1. **Default Landing (`FULL CAMPUS`)**: Confirm all 5 sectors align with OSM roads and zero duplicate meshes appear.
2. **S01 Internal Route**: `Dept of Design → RCC` (`694.6 m`).
3. **S02 Internal Route (Remediated Entrance)**: `Admin Block ↔ Sarabhai Hostel` (`1,661.23 m`, verify courtyard path between Sarabhai and Bhabha).
4. **S03 Internal Route**: `Swimming Pool → Football Ground` (`1,318.0 m`).
5. **S04 Internal Route**: `FT-1 → CCE` (`495.5 m`).
6. **S05 Internal Route**: `Hospital → Central Workshop` (`1,574.8 m`).
7. **Three Cross-Sector Routes**: `KRC → Hospital` (`1,061.63 m`), `Hostel Circle → SNCC` (`1,605.3 m`), `S04 IGH → S01 KRC` (`1,179.7 m`).
8. **Longest Campus Route**: `Swimming Pool → FT-2` (`3,096.76 m`, verify `Box3` camera framing fits both beacons).
9. **Cross-View Persistence**: Switch to `OSM Map` and `S02`, confirm Active Route Banner appears at `bottom-24 left-4`, click `Full Map`, verify route remains intact, then click `Clear` and generate a new route.
