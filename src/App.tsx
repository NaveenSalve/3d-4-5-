import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  ChevronDown,
  ChevronUp,
  Compass,
  Download,
  ExternalLink,
  Focus,
  Layers,
  Navigation,
  Search,
  X,
} from 'lucide-react';
import {
  ALL_CAMPUS_BUILDINGS,
  Campus360Scene,
  type ActiveSectorMode,
  type Campus360SceneHandle,
} from './IITH_Campus360/Campus360Scene';
import { CampusSearch } from './IITH_Campus360/CampusSearch';
import { Sector04Labels } from './IITH_Campus360/Sector_04_Faculty_Staff_Support/components/Sector04Labels';
import { Sector05Navigation } from './IITH_Campus360/Sector_05_Hospital_Research/components/Sector05Navigation';
import { SECTOR_05_CROSS_SECTOR } from './IITH_Campus360/Sector_05_Hospital_Research/sector05Data';
import type { RouteResult } from './IITH_Campus360/Sector_05_Hospital_Research/navigation';
import type {
  LightingPreset,
  ProjectedLabel,
} from './IITH_Campus360/Sector_04_Faculty_Staff_Support/types';

export default function App() {
  const sceneRef = useRef<Campus360SceneHandle>(null);

  const [activeSector, setActiveSector] = useState<ActiveSectorMode>('sector05');
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [hoveredId, setHoveredId] = useState<string | null>(null);
  const [lighting, setLighting] = useState<LightingPreset>('day');
  const [showRoads, setShowRoads] = useState(true);
  const [showTrees, setShowTrees] = useState(true);
  const [showLabels, setShowLabels] = useState(true);
  const [showCompass, setShowCompass] = useState(true);
  const [dockOpen, setDockOpen] = useState(true);
  const [searchOpen, setSearchOpen] = useState(false);
  const [navOpen, setNavOpen] = useState(false);
  const [crossOpen, setCrossOpen] = useState(false);
  const [activeRoute, setActiveRoute] = useState<RouteResult | null>(null);
  const [labels, setLabels] = useState<ProjectedLabel[]>([]);
  const [azimuthDeg, setAzimuthDeg] = useState(0);
  const [exportStatus, setExportStatus] = useState<string | null>(null);

  const selectedBuilding = useMemo(
    () => ALL_CAMPUS_BUILDINGS.find((b) => b.id === selectedId) ?? null,
    [selectedId],
  );

  const switchSector = useCallback((mode: ActiveSectorMode) => {
    setActiveSector(mode);
    setSelectedId(null);
    if (mode === 'sector04') {
      setNavOpen(false);
      setActiveRoute(null);
      sceneRef.current?.focusSectorPreset('s04_overview');
    } else if (mode === 'sector05') {
      sceneRef.current?.focusSectorPreset('s05_overview');
    } else {
      sceneRef.current?.focusSectorPreset('full_overview');
    }
  }, []);

  const handleSelectBuilding = useCallback(
    (buildingId: string, sector?: 'sector04' | 'sector05') => {
      if (sector && activeSector !== 'full' && activeSector !== sector) {
        setActiveSector(sector);
      }
      setSelectedId(buildingId);
      window.setTimeout(() => sceneRef.current?.focusBuilding(buildingId), 40);
    },
    [activeSector],
  );

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement | null;
      const inInput = target?.tagName === 'INPUT' || target?.tagName === 'TEXTAREA' || target?.tagName === 'SELECT';
      if (e.key === 'Escape') {
        setSearchOpen(false);
        setNavOpen(false);
        setCrossOpen(false);
        setSelectedId(null);
      } else if (!inInput && (e.key === 'h' || e.key === 'H')) {
        setDockOpen((prev) => !prev);
      } else if (!inInput && e.key === '/') {
        e.preventDefault();
        setSearchOpen(true);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, []);

  const surfaceBg =
    lighting === 'sunset'
      ? 'bg-[rgba(250,244,236,0.95)]'
      : 'bg-[rgba(252,251,248,0.95)]';

  const sectorSubtitle =
    activeSector === 'sector04'
      ? 'Sector 04 · Faculty, Staff & Support Facilities'
      : activeSector === 'sector05'
        ? 'Sector 05 · Hospital & Research Facilities (Zone 2)'
        : 'Full Campus · Sectors 04 & 05 Integrated';

  return (
    <div className="relative w-full h-full overflow-hidden bg-[#dce6f0]">
      {/* Isolated Full-Viewport WebGL 3D Canvas */}
      <div className="absolute inset-0">
        <Campus360Scene
          ref={sceneRef}
          activeSector={activeSector}
          selectedId={selectedId}
          hoveredId={hoveredId}
          lighting={lighting}
          showRoads={showRoads}
          showTrees={showTrees}
          showLabels={showLabels}
          activeRoute={activeRoute}
          onSelect={setSelectedId}
          onHover={setHoveredId}
          onLabelsUpdate={setLabels}
          onAzimuthUpdate={setAzimuthDeg}
          onExportStatus={setExportStatus}
        />
      </div>

      {/* Projected Screen-Space Building Labels */}
      {showLabels && (
        <Sector04Labels
          labels={labels}
          selectedId={selectedId}
          hoveredId={hoveredId}
          onSelect={(id) => handleSelectBuilding(id)}
        />
      )}

      {/* Minimal Top-Left Title Block */}
      <header className="pointer-events-none fixed top-4 left-4 z-20 select-none">
        <div className={`pointer-events-auto px-3.5 py-2 border border-[rgba(20,32,44,0.16)] ${surfaceBg}`}>
          <h1 className="text-[15px] font-bold tracking-tight text-[#14202c] leading-tight">
            IIT Hyderabad Campus360
          </h1>
          <div className="text-[11px] text-[#4b6375] leading-snug mt-0.5">
            {sectorSubtitle}
          </div>
        </div>
      </header>

      {/* Top-Right North Compass */}
      {showCompass && (
        <div
          className={`fixed top-4 right-4 z-20 px-3 py-2 border border-[rgba(20,32,44,0.16)] ${surfaceBg} flex items-center gap-2.5 select-none`}
          title="True Geographic North (−Z). Source PDF map North points Right (−90° rotated)."
        >
          <div
            className="w-6 h-6 flex items-center justify-center text-[#1e6c78]"
            style={{ transform: `rotate(${azimuthDeg}deg)` }}
          >
            <Compass className="w-5 h-5" />
          </div>
          <div className="leading-tight">
            <div className="font-mono text-[11px] font-semibold text-[#14202c]">N ↑</div>
            <div className="font-mono text-[10px] text-[#5d6f7f] tabular-nums">
              17.5949° N
            </div>
          </div>
        </div>
      )}

      {/* Export Notification */}
      {exportStatus && (
        <div className="fixed top-16 left-1/2 -translate-x-1/2 z-50 px-3.5 py-1.5 bg-[#14202c] text-white text-xs font-medium border border-[#0b131b]">
          {exportStatus}
        </div>
      )}

      {/* Unified Search Dialog */}
      <CampusSearch
        open={searchOpen}
        onClose={() => setSearchOpen(false)}
        onSelectBuilding={(id, sector) => handleSelectBuilding(id, sector)}
      />

      {/* Sector 05 A* Pedestrian Navigation Panel */}
      <Sector05Navigation
        open={navOpen}
        onClose={() => setNavOpen(false)}
        onRouteChange={(r) => {
          setActiveRoute(r);
          if (r?.found && activeSector === 'sector04') {
            setActiveSector('full');
          }
        }}
      />

      {/* Cross-Sector Zone 2 Ownership Audit Panel */}
      {crossOpen && (
        <div
          className={`fixed bottom-24 left-1/2 -translate-x-1/2 z-40 w-[min(560px,94vw)] max-h-[55vh] flex flex-col border border-[rgba(20,32,44,0.2)] shadow-xl ${surfaceBg} text-[#14202c]`}
          role="dialog"
          aria-label="Zone 2 Cross-Sector Ownership Table"
        >
          <div className="flex items-center justify-between px-4 py-2.5 border-b border-[rgba(20,32,44,0.1)]">
            <span className="text-xs font-bold">
              Zone 2 Asset Ownership &amp; Duplicate Audit
            </span>
            <button
              type="button"
              onClick={() => setCrossOpen(false)}
              className="p-1 text-[#4b6375] hover:text-[#14202c] cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
          <div className="p-3 overflow-y-auto s04-scroll text-xs">
            <div className="divide-y divide-[rgba(20,32,44,0.08)]">
              {SECTOR_05_CROSS_SECTOR.mappings.map((m) => (
                <div key={m.zone2Item} className="py-2 flex items-start justify-between gap-3">
                  <div>
                    <div className="font-semibold text-[#14202c]">{m.zone2Item}</div>
                    <div className="text-[11px] text-[#5d6f7f]">{m.ownerSector}</div>
                  </div>
                  <div className="text-right shrink-0">
                    <div className="font-mono text-[10px] text-[#1e6c78] font-semibold">
                      {m.canonicalId}
                    </div>
                    <div className="text-[10px] text-[#5d6f7f]">{m.status}</div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* Contextual Building Details Drawer */}
      {selectedBuilding && (
        <aside
          aria-label={selectedBuilding.name}
          className={`fixed bottom-24 right-4 z-30 w-[min(365px,92vw)] max-h-[62vh] flex flex-col border border-[rgba(20,32,44,0.2)] shadow-lg ${surfaceBg} text-[#14202c]`}
        >
          <div className="flex items-start justify-between gap-2 px-4 py-3 border-b border-[rgba(20,32,44,0.1)]">
            <div className="min-w-0">
              <div className="font-mono text-[10px] text-[#1e6c78] font-semibold tracking-wide">
                {selectedBuilding.id}
                {selectedBuilding.verificationStatus
                  ? ` · ${selectedBuilding.verificationStatus}`
                  : ''}
              </div>
              <h2 className="text-[15px] font-bold leading-snug text-[#14202c]">
                {selectedBuilding.name}
              </h2>
              <div className="text-[11px] text-[#5d6f7f] mt-0.5">
                {selectedBuilding.zone}
              </div>
            </div>
            <button
              type="button"
              onClick={() => setSelectedId(null)}
              aria-label="Close details"
              className="p-1 text-[#4b6375] hover:text-[#14202c] cursor-pointer shrink-0"
            >
              <X className="w-4 h-4" />
            </button>
          </div>

          <div className="p-4 overflow-y-auto s04-scroll space-y-3 text-xs leading-relaxed">
            <p className="text-[#2b3b4a]">{selectedBuilding.summary}</p>

            <div className="grid grid-cols-2 gap-x-4 gap-y-2 py-2.5 border-y border-[rgba(20,32,44,0.1)]">
              <div>
                <div className="text-[10px] text-[#5d6f7f]">Floors</div>
                <div className="font-semibold text-[#14202c]">
                  {selectedBuilding.floorLabel}
                </div>
              </div>
              <div>
                <div className="text-[10px] text-[#5d6f7f]">Height</div>
                <div className="font-mono font-semibold tabular-nums text-[#14202c]">
                  {selectedBuilding.heightM.toFixed(1)} m
                </div>
              </div>
              <div>
                <div className="text-[10px] text-[#5d6f7f]">Footprint</div>
                <div className="font-mono font-semibold tabular-nums text-[#14202c]">
                  {selectedBuilding.footprint.width} × {selectedBuilding.footprint.depth} m
                </div>
              </div>
              <div>
                <div className="text-[10px] text-[#5d6f7f]">WGS84</div>
                <div className="font-mono text-[10.5px] font-medium tabular-nums text-[#14202c]">
                  {selectedBuilding.wgs84.lat.toFixed(5)}, {selectedBuilding.wgs84.lon.toFixed(5)}
                </div>
              </div>
            </div>

            {selectedBuilding.linkedCanonicalId && (
              <div className="px-2.5 py-2 bg-[rgba(166,60,45,0.08)] border border-[rgba(166,60,45,0.22)] text-[11px] text-[#6d2217]">
                Linked to {selectedBuilding.linkedSector} canonical asset{' '}
                <span className="font-mono font-semibold">
                  {selectedBuilding.linkedCanonicalId}
                </span>
                .
              </div>
            )}

            <div>
              <div className="text-[10px] text-[#5d6f7f] mb-1">Architectural Features</div>
              <ul className="space-y-1 text-[#2b3b4a] list-disc pl-4">
                {selectedBuilding.architecturalFeatures.map((feat) => (
                  <li key={feat}>{feat}</li>
                ))}
              </ul>
            </div>

            {selectedBuilding.pois.length > 0 && (
              <div>
                <div className="text-[10px] text-[#5d6f7f] mb-1">POIs &amp; Internal Facilities</div>
                <div className="space-y-1.5">
                  {selectedBuilding.pois.map((poi) => (
                    <div
                      key={poi.id}
                      className="pb-1.5 border-b border-[rgba(20,32,44,0.06)] last:border-b-0"
                    >
                      <div className="font-semibold text-[#14202c]">{poi.name}</div>
                      <div className="text-[10.5px] text-[#5d6f7f]">
                        {poi.category} · {poi.floor}
                        {poi.restricted ? ' · Restricted access' : ''}
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {selectedBuilding.sourceRefs.length > 0 && (
              <div>
                <div className="text-[10px] text-[#5d6f7f] mb-1">Official References</div>
                <div className="flex flex-col gap-1">
                  {selectedBuilding.sourceRefs.slice(0, 3).map((url) => (
                    <a
                      key={url}
                      href={url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1 text-[11px] text-[#1e6c78] hover:underline truncate"
                    >
                      <ExternalLink className="w-3 h-3 shrink-0" />
                      <span className="truncate">{url.replace(/^https?:\/\//, '')}</span>
                    </a>
                  ))}
                </div>
              </div>
            )}
          </div>

          <div className="flex items-center gap-2 px-4 py-2.5 border-t border-[rgba(20,32,44,0.1)] bg-[rgba(20,32,44,0.03)]">
            <button
              type="button"
              onClick={() => sceneRef.current?.focusBuilding(selectedBuilding.id)}
              className="flex-1 inline-flex items-center justify-center gap-1.5 px-3 py-1.5 text-xs font-semibold bg-[#14202c] text-white hover:bg-[#233447] transition-colors cursor-pointer whitespace-nowrap"
            >
              <Focus className="w-3.5 h-3.5" />
              Focus
            </button>
            <button
              type="button"
              onClick={() => sceneRef.current?.exportBuildingGLB(selectedBuilding.id)}
              className="inline-flex items-center justify-center gap-1.5 px-3 py-1.5 text-xs font-semibold border border-[rgba(20,32,44,0.22)] text-[#14202c] hover:bg-[rgba(20,32,44,0.06)] transition-colors cursor-pointer whitespace-nowrap"
            >
              <Download className="w-3.5 h-3.5" />
              GLB
            </button>
          </div>
        </aside>
      )}

      {/* Unified Collapsible Bottom Control Dock */}
      <div className="fixed bottom-4 left-1/2 -translate-x-1/2 z-30 flex flex-col items-center max-w-[97vw]">
        <button
          type="button"
          onClick={() => setDockOpen((prev) => !prev)}
          className={`inline-flex items-center gap-1 px-3 py-1 text-[11px] font-semibold border border-[rgba(20,32,44,0.18)] border-b-0 text-[#2b3b4a] hover:text-[#14202c] cursor-pointer ${surfaceBg}`}
          title="Toggle controls (H)"
        >
          {dockOpen ? (
            <>
              <ChevronDown className="w-3.5 h-3.5" />
              <span>Hide Controls</span>
            </>
          ) : (
            <>
              <ChevronUp className="w-3.5 h-3.5" />
              <span>Controls</span>
            </>
          )}
        </button>

        {dockOpen && (
          <div
            className={`flex items-center gap-1.5 px-2.5 py-2 border border-[rgba(20,32,44,0.18)] shadow-md overflow-x-auto max-w-[97vw] ${surfaceBg}`}
          >
            {/* Sector Switcher */}
            <div className="flex items-center border border-[rgba(20,32,44,0.16)] shrink-0">
              {(
                [
                  ['sector04', 'S04'],
                  ['sector05', 'S05'],
                  ['full', 'Full'],
                ] as const
              ).map(([mode, label]) => (
                <button
                  key={mode}
                  type="button"
                  onClick={() => switchSector(mode)}
                  className={`px-2 py-1 text-[11px] font-bold cursor-pointer whitespace-nowrap transition-colors ${
                    activeSector === mode
                      ? 'bg-[#1e6c78] text-white'
                      : 'text-[#4b6375] hover:text-[#14202c]'
                  }`}
                >
                  {label}
                </button>
              ))}
            </div>

            <div className="w-px h-5 bg-[rgba(20,32,44,0.14)] mx-0.5 shrink-0" />

            {/* Search & Route */}
            <button
              type="button"
              onClick={() => setSearchOpen((p) => !p)}
              className={`inline-flex items-center gap-1 px-2.5 py-1.5 text-xs font-semibold cursor-pointer whitespace-nowrap shrink-0 border ${
                searchOpen
                  ? 'bg-[#14202c] text-white border-[#14202c]'
                  : 'text-[#14202c] border-[rgba(20,32,44,0.16)] hover:bg-[rgba(20,32,44,0.06)]'
              }`}
            >
              <Search className="w-3.5 h-3.5" />
              <span>Search</span>
            </button>

            <button
              type="button"
              onClick={() => {
                if (activeSector === 'sector04') setActiveSector('sector05');
                setNavOpen((p) => !p);
              }}
              className={`inline-flex items-center gap-1 px-2.5 py-1.5 text-xs font-semibold cursor-pointer whitespace-nowrap shrink-0 border ${
                navOpen
                  ? 'bg-[#1e6c78] text-white border-[#1e6c78]'
                  : 'text-[#14202c] border-[rgba(20,32,44,0.16)] hover:bg-[rgba(20,32,44,0.06)]'
              }`}
            >
              <Navigation className="w-3.5 h-3.5" />
              <span>Route</span>
            </button>

            <button
              type="button"
              onClick={() => setCrossOpen((p) => !p)}
              className={`inline-flex items-center gap-1 px-2 py-1.5 text-xs font-semibold cursor-pointer whitespace-nowrap shrink-0 border ${
                crossOpen
                  ? 'bg-[#14202c] text-white border-[#14202c]'
                  : 'text-[#2b3b4a] border-[rgba(20,32,44,0.14)] hover:bg-[rgba(20,32,44,0.06)]'
              }`}
              title="Zone 2 cross-sector ownership table"
            >
              <Layers className="w-3.5 h-3.5" />
              <span>Audit</span>
            </button>

            <div className="w-px h-5 bg-[rgba(20,32,44,0.14)] mx-0.5 shrink-0" />

            {/* Contextual Camera Views */}
            {(activeSector === 'sector04'
              ? ([
                  ['s04_overview', 'Overview'],
                  ['s04_igh', 'IGH'],
                  ['s04_cce', 'CCE'],
                  ['s04_trp_tip', 'TRP/TIP'],
                  ['s04_towers', 'Towers'],
                ] as const)
              : activeSector === 'sector05'
                ? ([
                    ['s05_overview', 'Overview'],
                    ['s05_hospital', 'Hospital'],
                    ['s05_msh', 'MSH'],
                    ['s05_corelabs', 'Core Labs'],
                    ['s05_workshop', 'Workshop'],
                  ] as const)
                : ([
                    ['full_overview', 'Overview'],
                    ['s05_hospital', 'Hospital'],
                    ['s04_igh', 'IGH'],
                    ['s04_cce', 'CCE'],
                    ['s04_trp_tip', 'TRP/TIP'],
                  ] as const)
            ).map(([key, label]) => (
              <button
                key={key}
                type="button"
                onClick={() => sceneRef.current?.focusSectorPreset(key)}
                className="px-2 py-1.5 text-xs font-medium text-[#2b3b4a] hover:text-[#14202c] hover:bg-[rgba(20,32,44,0.06)] cursor-pointer whitespace-nowrap shrink-0"
              >
                {label}
              </button>
            ))}

            <div className="w-px h-5 bg-[rgba(20,32,44,0.14)] mx-0.5 shrink-0" />

            {/* Lighting */}
            <div className="flex items-center border border-[rgba(20,32,44,0.14)] shrink-0">
              {(['day', 'sunset', 'clay'] as const).map((mode) => (
                <button
                  key={mode}
                  type="button"
                  onClick={() => setLighting(mode)}
                  className={`px-2 py-1 text-[11px] font-semibold capitalize cursor-pointer whitespace-nowrap ${
                    lighting === mode
                      ? 'bg-[#14202c] text-white'
                      : 'text-[#4b6375] hover:text-[#14202c]'
                  }`}
                >
                  {mode}
                </button>
              ))}
            </div>

            <div className="w-px h-5 bg-[rgba(20,32,44,0.14)] mx-0.5 shrink-0" />

            {/* Layers */}
            <button
              type="button"
              onClick={() => setShowLabels((p) => !p)}
              className={`px-1.5 py-1 text-[11px] font-semibold cursor-pointer whitespace-nowrap shrink-0 ${
                showLabels ? 'text-[#14202c] underline' : 'text-[#6b7b89]'
              }`}
            >
              Labels
            </button>
            <button
              type="button"
              onClick={() => setShowRoads((p) => !p)}
              className={`px-1.5 py-1 text-[11px] font-semibold cursor-pointer whitespace-nowrap shrink-0 ${
                showRoads ? 'text-[#14202c] underline' : 'text-[#6b7b89]'
              }`}
            >
              Roads
            </button>
            <button
              type="button"
              onClick={() => setShowTrees((p) => !p)}
              className={`px-1.5 py-1 text-[11px] font-semibold cursor-pointer whitespace-nowrap shrink-0 ${
                showTrees ? 'text-[#14202c] underline' : 'text-[#6b7b89]'
              }`}
            >
              Trees
            </button>

            <div className="w-px h-5 bg-[rgba(20,32,44,0.14)] mx-0.5 shrink-0" />

            {/* Export Active Sector / Full Campus GLB */}
            <button
              type="button"
              onClick={() => sceneRef.current?.exportActiveGLB()}
              className="inline-flex items-center gap-1.5 px-2.5 py-1.5 text-xs font-semibold bg-[#a63c2d] text-white hover:bg-[#8c3023] cursor-pointer whitespace-nowrap shrink-0"
            >
              <Download className="w-3.5 h-3.5" />
              <span>Export GLB</span>
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
