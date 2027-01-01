import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  Camera,
  ChevronDown,
  ChevronUp,
  Compass,
  Download,
  ExternalLink,
  Focus,
  Layers,
  Map as MapIcon,
  Navigation,
  Search,
  X,
} from 'lucide-react';
import {
  ALL_CAMPUS_BUILDINGS,
  Campus360Scene,
  type ActiveSectorMode,
  type Campus360SceneHandle,
  type CampusLightingPreset,
} from './IITH_Campus360/Campus360Scene';
import { CampusSearch, type SearchSectorId } from './IITH_Campus360/CampusSearch';
import { Sector04Labels } from './IITH_Campus360/Sector_04_Faculty_Staff_Support/components/Sector04Labels';
import { Sector05Navigation } from './IITH_Campus360/Sector_05_Hospital_Research/components/Sector05Navigation';
import { SECTOR_05_CROSS_SECTOR } from './IITH_Campus360/Sector_05_Hospital_Research/sector05Data';
import type { RouteResult } from './IITH_Campus360/Sector_05_Hospital_Research/navigation';
import type { ProjectedLabel } from './IITH_Campus360/Sector_04_Faculty_Staff_Support/types';
import { Sector01Scene } from './sector01/Sector01Scene';
import { Sector02Scene } from './sector02/Sector02Scene';
import { Sector03Scene } from './sector03/Sector03Scene';
import { CampusScene } from './scenes/CampusScene';
import { InspectorPanel } from './components/InspectorPanel';
import { BottomDock } from './components/BottomDock';
import { DataAttributionModal } from './components/DataAttributionModal';
import { GisComparisonModal } from './components/GisComparisonModal';
import { useCampusStore } from './stores/useCampusStore';

type CampusViewMode =
  | 'sector01'
  | 'sector02'
  | 'sector03'
  | 'sector04'
  | 'sector05'
  | 'full'
  | 'osm_full';

const GLOBAL_VIEW_OPTIONS: ReadonlyArray<{
  mode: CampusViewMode;
  label: string;
  title: string;
}> = [
  { mode: 'sector01', label: 'S01', title: 'Sector 01 — Academic Core (OSM)' },
  { mode: 'sector02', label: 'S02', title: 'Sector 02 — Residential & Hostels (OSM)' },
  { mode: 'sector03', label: 'S03', title: 'Sector 03 — Sports & TiHAN (OSM)' },
  { mode: 'sector04', label: 'S04', title: 'Sector 04 — Faculty, Staff & Support (Zone 1)' },
  { mode: 'sector05', label: 'S05', title: 'Sector 05 — Hospital & Research (Zone 2)' },
  { mode: 'full', label: 'S04+05', title: 'Combined Zones 1 & 2 (Sectors 04 & 05)' },
  { mode: 'osm_full', label: 'OSM Map', title: 'Full Campus OpenStreetMap Digital Twin' },
];

export default function App() {
  const sceneRef = useRef<Campus360SceneHandle>(null);

  const [viewMode, setViewMode] = useState<CampusViewMode>('sector05');
  const activeSector: ActiveSectorMode =
    viewMode === 'sector04' || viewMode === 'sector05' || viewMode === 'full'
      ? viewMode
      : 'sector05';
  const setShowDataModal = useCampusStore((s) => s.setShowDataModal);
  const setShowGisModal = useCampusStore((s) => s.setShowGisModal);
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [hoveredId, setHoveredId] = useState<string | null>(null);
  const [lighting, setLighting] = useState<CampusLightingPreset>('day');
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

  const switchView = useCallback((mode: CampusViewMode) => {
    setViewMode(mode);
    setSelectedId(null);
    if (mode === 'sector04') {
      setNavOpen(false);
      setActiveRoute(null);
      window.setTimeout(() => sceneRef.current?.focusSectorPreset('s04_overview'), 40);
    } else if (mode === 'sector05') {
      window.setTimeout(() => sceneRef.current?.focusSectorPreset('s05_overview'), 40);
    } else if (mode === 'full') {
      window.setTimeout(() => sceneRef.current?.focusSectorPreset('full_overview'), 40);
    }
  }, []);

  const switchSector = useCallback(
    (mode: ActiveSectorMode) => switchView(mode),
    [switchView],
  );

  const handleSelectBuilding = useCallback(
    (buildingId: string, sector?: SearchSectorId) => {
      if (sector === 'sector01' || sector === 'sector02' || sector === 'sector03') {
        setSearchOpen(false);
        setSelectedId(null);
        setViewMode(sector);
        return;
      }
      if (sector && viewMode !== 'full' && viewMode !== sector) {
        setViewMode(sector);
      }
      setSelectedId(buildingId);
      window.setTimeout(() => sceneRef.current?.focusBuilding(buildingId), 40);
    },
    [viewMode],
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

  const isNight = lighting === 'night';

  const surfaceBg =
    lighting === 'golden'
      ? 'bg-[rgba(250,244,236,0.95)]'
      : isNight
        ? 'bg-[rgba(14,21,30,0.94)]'
        : 'bg-[rgba(252,251,248,0.95)]';

  const sectorSubtitle =
    activeSector === 'sector04'
      ? 'Sector 04 · Faculty, Staff & Support Facilities'
      : activeSector === 'sector05'
        ? 'Sector 05 · Hospital & Research Facilities (Zone 2)'
        : 'Full Campus · Sectors 04 & 05 Integrated';

  const isDarkView =
    viewMode === 'sector01' ||
    viewMode === 'sector02' ||
    viewMode === 'sector03' ||
    viewMode === 'osm_full' ||
    isNight;

  const globalSwitcher = (
    <nav
      aria-label="Campus sector switcher"
      className={`fixed z-50 flex items-center border shadow-md overflow-x-auto max-w-[94vw] select-none ${
        viewMode === 'sector02'
          ? 'top-[68px] left-3 sm:left-4'
          : 'top-3 left-1/2 -translate-x-1/2'
      } ${
        isDarkView
          ? 'bg-[#0e151e]/92 border-white/18 text-slate-200'
          : `${surfaceBg} border-[rgba(20,32,44,0.18)] text-[#2b3b4a]`
      }`}
    >
      {GLOBAL_VIEW_OPTIONS.map((opt, idx) => {
        const active = viewMode === opt.mode;
        return (
          <button
            key={opt.mode}
            type="button"
            title={opt.title}
            onClick={() => switchView(opt.mode)}
            className={`px-2.5 py-1.5 text-[11px] font-bold whitespace-nowrap cursor-pointer transition-colors ${
              idx > 0
                ? isDarkView
                  ? 'border-l border-white/12'
                  : 'border-l border-[rgba(20,32,44,0.12)]'
                : ''
            } ${
              active
                ? isDarkView
                  ? 'bg-amber-400 text-slate-950'
                  : 'bg-[#1e6c78] text-white'
                : isDarkView
                  ? 'hover:bg-white/10 hover:text-white'
                  : 'hover:bg-[rgba(20,32,44,0.06)] hover:text-[#14202c]'
            }`}
          >
            {opt.label}
          </button>
        );
      })}
    </nav>
  );

  if (viewMode === 'sector01') {
    return (
      <div className="relative w-full h-screen overflow-hidden bg-[#0f1419]">
        {globalSwitcher}
        <Sector01Scene onSwitchToFullCampus={() => switchView('osm_full')} />
      </div>
    );
  }

  if (viewMode === 'sector02') {
    return (
      <div className="relative w-full h-screen overflow-hidden bg-[#0f1419]">
        {globalSwitcher}
        <Sector02Scene
          onSwitchToSector01={() => switchView('sector01')}
          onSwitchToFullCampus={() => switchView('osm_full')}
        />
      </div>
    );
  }

  if (viewMode === 'sector03') {
    return (
      <div className="relative w-full h-screen overflow-hidden bg-[#0f1419]">
        {globalSwitcher}
        <Sector03Scene
          onSwitchToSector01={() => switchView('sector01')}
          onSwitchToSector02={() => switchView('sector02')}
          onSwitchToFullCampus={() => switchView('osm_full')}
        />
      </div>
    );
  }

  if (viewMode === 'osm_full') {
    return (
      <main className="relative w-full h-screen overflow-hidden bg-[#0f1419]">
        {globalSwitcher}
        <CampusScene />
        <header className="fixed top-4 left-4 z-20 select-none pointer-events-none">
          <div className="px-3.5 py-2 border bg-[#111821]/88 border-white/12 text-white">
            <h1 className="text-sm font-semibold tracking-tight leading-tight">
              IIT Hyderabad Campus360
            </h1>
            <div className="text-[11px] text-slate-300 mt-0.5 tabular-nums">
              17.5923° N, 78.1237° E · OSM way/305851274
            </div>
          </div>
        </header>
        <div className="fixed bottom-4 right-4 z-20 hidden lg:flex items-center gap-1.5">
          <button
            type="button"
            onClick={() => setShowGisModal(true)}
            className="px-2.5 py-1 bg-[#111821]/88 hover:bg-[#1a2431] border border-[#f59e0b]/40 text-[11px] text-[#fcd34d] transition-colors cursor-pointer"
          >
            GIS Alignment
          </button>
          <button
            type="button"
            onClick={() => setShowDataModal(true)}
            className="px-2.5 py-1 bg-[#111821]/88 hover:bg-[#1a2431] border border-white/12 text-[11px] text-slate-300 hover:text-white transition-colors cursor-pointer"
          >
            © OSM (ODbL)
          </button>
        </div>
        <InspectorPanel />
        <BottomDock />
        <DataAttributionModal />
        <GisComparisonModal />
      </main>
    );
  }

  return (
    <div className="relative w-full h-full overflow-hidden bg-[#dce6f0]">
      {globalSwitcher}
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
        <div
          className={`pointer-events-auto px-3.5 py-2 border ${
            isNight
              ? 'border-white/15 bg-[#0e151e]/92 text-white'
              : `border-[rgba(20,32,44,0.16)] ${surfaceBg} text-[#14202c]`
          }`}
        >
          <h1 className="text-[15px] font-bold tracking-tight leading-tight">
            IIT Hyderabad Campus360
          </h1>
          <div className={`text-[11px] leading-snug mt-0.5 ${isNight ? 'text-slate-300' : 'text-[#4b6375]'}`}>
            {sectorSubtitle}
          </div>
        </div>
      </header>

      {/* Top-Right North Compass */}
      {showCompass && (
        <div
          className={`fixed top-4 right-4 z-20 px-3 py-2 border flex items-center gap-2.5 select-none ${
            isNight
              ? 'border-white/15 bg-[#0e151e]/92 text-white'
              : `border-[rgba(20,32,44,0.16)] ${surfaceBg} text-[#14202c]`
          }`}
          title="True Geographic North (−Z). S04/S05 origin: 17.5949° N, 78.1230° E · OSM centroid: 17.5923° N, 78.1237° E"
        >
          <div
            className={`w-6 h-6 flex items-center justify-center ${isNight ? 'text-amber-300' : 'text-[#1e6c78]'}`}
            style={{ transform: `rotate(${azimuthDeg}deg)` }}
          >
            <Compass className="w-5 h-5" />
          </div>
          <div className="leading-tight">
            <div className="font-mono text-[11px] font-semibold">N ↑</div>
            <div className={`font-mono text-[10px] tabular-nums ${isNight ? 'text-slate-300' : 'text-[#5d6f7f]'}`}>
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

      {/* Unified Search Dialog (All 5 Sectors) */}
      <CampusSearch
        open={searchOpen}
        dark={isNight}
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
            setViewMode('full');
          }
        }}
      />

      {/* Cross-Sector Zone 2 Ownership Audit Panel */}
      {crossOpen && (
        <div
          className={`fixed bottom-24 left-1/2 -translate-x-1/2 z-40 w-[min(560px,94vw)] max-h-[55vh] flex flex-col border shadow-xl ${surfaceBg} ${
            isNight
              ? 'border-white/18 text-slate-100'
              : 'border-[rgba(20,32,44,0.2)] text-[#14202c]'
          }`}
          role="dialog"
          aria-label="Zone 2 Cross-Sector Ownership Table"
        >
          <div className={`flex items-center justify-between px-4 py-2.5 border-b ${isNight ? 'border-white/12' : 'border-[rgba(20,32,44,0.1)]'}`}>
            <span className="text-xs font-bold">
              Zone 2 Asset Ownership &amp; Duplicate Audit
            </span>
            <button
              type="button"
              onClick={() => setCrossOpen(false)}
              className={`p-1 cursor-pointer ${isNight ? 'text-slate-400 hover:text-white' : 'text-[#4b6375] hover:text-[#14202c]'}`}
            >
              <X className="w-4 h-4" />
            </button>
          </div>
          <div className={`p-3 overflow-y-auto text-xs ${isNight ? 'campus-scroll' : 's04-scroll'}`}>
            <div className={`divide-y ${isNight ? 'divide-white/8' : 'divide-[rgba(20,32,44,0.08)]'}`}>
              {SECTOR_05_CROSS_SECTOR.mappings.map((m) => (
                <div key={m.zone2Item} className="py-2 flex items-start justify-between gap-3">
                  <div>
                    <div className="font-semibold">{m.zone2Item}</div>
                    <div className={`text-[11px] ${isNight ? 'text-slate-400' : 'text-[#5d6f7f]'}`}>{m.ownerSector}</div>
                  </div>
                  <div className="text-right shrink-0">
                    <div className={`font-mono text-[10px] font-semibold ${isNight ? 'text-amber-300' : 'text-[#1e6c78]'}`}>
                      {m.canonicalId}
                    </div>
                    <div className={`text-[10px] ${isNight ? 'text-slate-400' : 'text-[#5d6f7f]'}`}>{m.status}</div>
                  </div>
                </div>
              ))}
            </div>
            <div className={`mt-3 pt-2.5 border-t space-y-1.5 text-[11px] ${isNight ? 'border-white/12 text-slate-300' : 'border-[rgba(20,32,44,0.12)] text-[#2b3b4a]'}`}>
              <div className={`font-bold ${isNight ? 'text-white' : 'text-[#14202c]'}`}>5-Sector Sync &amp; Overlap Notes (Git Import)</div>
              <div>
                <span className="font-semibold">Coordinate Offset:</span> S01–S03 use OSM centroid{' '}
                <span className="font-mono text-[10px]">17.5923° N, 78.1237° E</span>; S04–S05 use{' '}
                <span className="font-mono text-[10px]">17.5949° N, 78.1230° E</span> (~288 m N, 76 m W).
              </div>
              <div>
                <span className="font-semibold">Overlap Watch:</span> Technology Research Park (TRP) appears in both Sector 03 and Sector 04 (<span className="font-mono text-[10px]">IITH-SUP-TRP-001</span>); Swimming Pool overlaps between Sector 03 and Sector 04 shed.
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Contextual Building Details Drawer */}
      {selectedBuilding && (
        <aside
          aria-label={selectedBuilding.name}
          className={`fixed bottom-24 right-4 z-30 w-[min(365px,92vw)] max-h-[62vh] flex flex-col border shadow-lg ${surfaceBg} ${
            isNight
              ? 'border-white/18 text-slate-100'
              : 'border-[rgba(20,32,44,0.2)] text-[#14202c]'
          }`}
        >
          <div className={`flex items-start justify-between gap-2 px-4 py-3 border-b ${isNight ? 'border-white/12' : 'border-[rgba(20,32,44,0.1)]'}`}>
            <div className="min-w-0">
              <div className={`font-mono text-[10px] font-semibold tracking-wide ${isNight ? 'text-amber-300' : 'text-[#1e6c78]'}`}>
                {selectedBuilding.id}
                {selectedBuilding.verificationStatus
                  ? ` · ${selectedBuilding.verificationStatus}`
                  : ''}
              </div>
              <h2 className="text-[15px] font-bold leading-snug">
                {selectedBuilding.name}
              </h2>
              <div className={`text-[11px] mt-0.5 ${isNight ? 'text-slate-400' : 'text-[#5d6f7f]'}`}>
                {selectedBuilding.zone}
              </div>
            </div>
            <button
              type="button"
              onClick={() => setSelectedId(null)}
              aria-label="Close details"
              className={`p-1 cursor-pointer shrink-0 ${isNight ? 'text-slate-400 hover:text-white' : 'text-[#4b6375] hover:text-[#14202c]'}`}
            >
              <X className="w-4 h-4" />
            </button>
          </div>

          <div className={`p-4 overflow-y-auto space-y-3 text-xs leading-relaxed ${isNight ? 'campus-scroll' : 's04-scroll'}`}>
            <p className={isNight ? 'text-slate-200' : 'text-[#2b3b4a]'}>{selectedBuilding.summary}</p>

            <div className={`grid grid-cols-2 gap-x-4 gap-y-2 py-2.5 border-y ${isNight ? 'border-white/12' : 'border-[rgba(20,32,44,0.1)]'}`}>
              <div>
                <div className={`text-[10px] ${isNight ? 'text-slate-400' : 'text-[#5d6f7f]'}`}>Floors</div>
                <div className="font-semibold">
                  {selectedBuilding.floorLabel}
                </div>
              </div>
              <div>
                <div className={`text-[10px] ${isNight ? 'text-slate-400' : 'text-[#5d6f7f]'}`}>Height</div>
                <div className="font-mono font-semibold tabular-nums">
                  {selectedBuilding.heightM.toFixed(1)} m
                </div>
              </div>
              <div>
                <div className={`text-[10px] ${isNight ? 'text-slate-400' : 'text-[#5d6f7f]'}`}>Footprint</div>
                <div className="font-mono font-semibold tabular-nums">
                  {selectedBuilding.footprint.width} × {selectedBuilding.footprint.depth} m
                </div>
              </div>
              <div>
                <div className={`text-[10px] ${isNight ? 'text-slate-400' : 'text-[#5d6f7f]'}`}>WGS84</div>
                <div className="font-mono text-[10.5px] font-medium tabular-nums">
                  {selectedBuilding.wgs84.lat.toFixed(5)}, {selectedBuilding.wgs84.lon.toFixed(5)}
                </div>
              </div>
            </div>

            {selectedBuilding.linkedCanonicalId && (
              <div className={`px-2.5 py-2 border text-[11px] ${isNight ? 'bg-amber-500/12 border-amber-400/30 text-amber-200' : 'bg-[rgba(166,60,45,0.08)] border-[rgba(166,60,45,0.22)] text-[#6d2217]'}`}>
                Linked to {selectedBuilding.linkedSector} canonical asset{' '}
                <span className="font-mono font-semibold">
                  {selectedBuilding.linkedCanonicalId}
                </span>
                .
              </div>
            )}

            <div>
              <div className={`text-[10px] mb-1 ${isNight ? 'text-slate-400' : 'text-[#5d6f7f]'}`}>Architectural Features</div>
              <ul className={`space-y-1 list-disc pl-4 ${isNight ? 'text-slate-200' : 'text-[#2b3b4a]'}`}>
                {selectedBuilding.architecturalFeatures.map((feat) => (
                  <li key={feat}>{feat}</li>
                ))}
              </ul>
            </div>

            {selectedBuilding.pois.length > 0 && (
              <div>
                <div className={`text-[10px] mb-1 ${isNight ? 'text-slate-400' : 'text-[#5d6f7f]'}`}>POIs &amp; Internal Facilities</div>
                <div className="space-y-1.5">
                  {selectedBuilding.pois.map((poi) => (
                    <div
                      key={poi.id}
                      className={`pb-1.5 border-b last:border-b-0 ${isNight ? 'border-white/8' : 'border-[rgba(20,32,44,0.06)]'}`}
                    >
                      <div className="font-semibold">{poi.name}</div>
                      <div className={`text-[10.5px] ${isNight ? 'text-slate-400' : 'text-[#5d6f7f]'}`}>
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
                <div className={`text-[10px] mb-1 ${isNight ? 'text-slate-400' : 'text-[#5d6f7f]'}`}>Official References</div>
                <div className="flex flex-col gap-1">
                  {selectedBuilding.sourceRefs.slice(0, 3).map((url) => (
                    <a
                      key={url}
                      href={url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className={`inline-flex items-center gap-1 text-[11px] hover:underline truncate ${isNight ? 'text-amber-300' : 'text-[#1e6c78]'}`}
                    >
                      <ExternalLink className="w-3 h-3 shrink-0" />
                      <span className="truncate">{url.replace(/^https?:\/\//, '')}</span>
                    </a>
                  ))}
                </div>
              </div>
            )}
          </div>

          <div className={`flex items-center gap-2 px-4 py-2.5 border-t ${isNight ? 'border-white/12 bg-white/4' : 'border-[rgba(20,32,44,0.1)] bg-[rgba(20,32,44,0.03)]'}`}>
            <button
              type="button"
              onClick={() => sceneRef.current?.focusBuilding(selectedBuilding.id)}
              className={`flex-1 inline-flex items-center justify-center gap-1.5 px-3 py-1.5 text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap ${
                isNight ? 'bg-amber-400 text-slate-950 hover:bg-amber-300' : 'bg-[#14202c] text-white hover:bg-[#233447]'
              }`}
            >
              <Focus className="w-3.5 h-3.5" />
              Focus
            </button>
            <button
              type="button"
              onClick={() => sceneRef.current?.exportBuildingGLB(selectedBuilding.id)}
              className={`inline-flex items-center justify-center gap-1.5 px-3 py-1.5 text-xs font-semibold border transition-colors cursor-pointer whitespace-nowrap ${
                isNight
                  ? 'border-white/22 text-white hover:bg-white/10'
                  : 'border-[rgba(20,32,44,0.22)] text-[#14202c] hover:bg-[rgba(20,32,44,0.06)]'
              }`}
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
          className={`inline-flex items-center gap-1 px-3 py-1 text-[11px] font-semibold border border-b-0 cursor-pointer ${surfaceBg} ${
            isNight
              ? 'border-white/18 text-slate-200 hover:text-white'
              : 'border-[rgba(20,32,44,0.18)] text-[#2b3b4a] hover:text-[#14202c]'
          }`}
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
            className={`flex items-center gap-1.5 px-2.5 py-2 border shadow-md overflow-x-auto max-w-[97vw] ${surfaceBg} ${
              isNight ? 'border-white/18 text-slate-200' : 'border-[rgba(20,32,44,0.18)] text-[#14202c]'
            }`}
          >
            {/* Sector Switcher */}
            <div className={`flex items-center border shrink-0 ${isNight ? 'border-white/16' : 'border-[rgba(20,32,44,0.16)]'}`}>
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
                      ? isNight
                        ? 'bg-amber-400 text-slate-950'
                        : 'bg-[#1e6c78] text-white'
                      : isNight
                        ? 'text-slate-300 hover:text-white'
                        : 'text-[#4b6375] hover:text-[#14202c]'
                  }`}
                >
                  {label}
                </button>
              ))}
            </div>

            <div className={`w-px h-5 mx-0.5 shrink-0 ${isNight ? 'bg-white/14' : 'bg-[rgba(20,32,44,0.14)]'}`} />

            {/* Search & Route */}
            <button
              type="button"
              onClick={() => setSearchOpen((p) => !p)}
              className={`inline-flex items-center gap-1 px-2.5 py-1.5 text-xs font-semibold cursor-pointer whitespace-nowrap shrink-0 border ${
                searchOpen
                  ? isNight
                    ? 'bg-amber-400 text-slate-950 border-amber-400'
                    : 'bg-[#14202c] text-white border-[#14202c]'
                  : isNight
                    ? 'text-slate-100 border-white/18 hover:bg-white/10'
                    : 'text-[#14202c] border-[rgba(20,32,44,0.16)] hover:bg-[rgba(20,32,44,0.06)]'
              }`}
            >
              <Search className="w-3.5 h-3.5" />
              <span>Search</span>
            </button>

            <button
              type="button"
              onClick={() => {
                if (activeSector === 'sector04') setViewMode('sector05');
                setNavOpen((p) => !p);
              }}
              className={`inline-flex items-center gap-1 px-2.5 py-1.5 text-xs font-semibold cursor-pointer whitespace-nowrap shrink-0 border ${
                navOpen
                  ? 'bg-[#1e6c78] text-white border-[#1e6c78]'
                  : isNight
                    ? 'text-slate-100 border-white/18 hover:bg-white/10'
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
                  ? isNight
                    ? 'bg-amber-400 text-slate-950 border-amber-400'
                    : 'bg-[#14202c] text-white border-[#14202c]'
                  : isNight
                    ? 'text-slate-200 border-white/18 hover:bg-white/10'
                    : 'text-[#2b3b4a] border-[rgba(20,32,44,0.14)] hover:bg-[rgba(20,32,44,0.06)]'
              }`}
              title="Zone 2 cross-sector ownership table & 5-sector overlap notes"
            >
              <Layers className="w-3.5 h-3.5" />
              <span>Audit</span>
            </button>

            <div className={`w-px h-5 mx-0.5 shrink-0 ${isNight ? 'bg-white/14' : 'bg-[rgba(20,32,44,0.14)]'}`} />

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
                className={`px-2 py-1.5 text-xs font-medium cursor-pointer whitespace-nowrap shrink-0 ${
                  isNight
                    ? 'text-slate-200 hover:text-white hover:bg-white/10'
                    : 'text-[#2b3b4a] hover:text-[#14202c] hover:bg-[rgba(20,32,44,0.06)]'
                }`}
              >
                {label}
              </button>
            ))}

            <div className={`w-px h-5 mx-0.5 shrink-0 ${isNight ? 'bg-white/14' : 'bg-[rgba(20,32,44,0.14)]'}`} />

            {/* Lighting (includes Golden & Night from Git repo + Clay massing mode) */}
            <div className={`flex items-center border shrink-0 ${isNight ? 'border-white/16' : 'border-[rgba(20,32,44,0.14)]'}`}>
              {(['day', 'golden', 'night', 'clay'] as const).map((mode) => (
                <button
                  key={mode}
                  type="button"
                  onClick={() => setLighting(mode)}
                  className={`px-2 py-1 text-[11px] font-semibold capitalize cursor-pointer whitespace-nowrap ${
                    lighting === mode
                      ? isNight
                        ? 'bg-amber-400 text-slate-950'
                        : 'bg-[#14202c] text-white'
                      : isNight
                        ? 'text-slate-300 hover:text-white'
                        : 'text-[#4b6375] hover:text-[#14202c]'
                  }`}
                >
                  {mode}
                </button>
              ))}
            </div>

            <div className={`w-px h-5 mx-0.5 shrink-0 ${isNight ? 'bg-white/14' : 'bg-[rgba(20,32,44,0.14)]'}`} />

            {/* Layers */}
            <button
              type="button"
              onClick={() => setShowLabels((p) => !p)}
              className={`px-1.5 py-1 text-[11px] font-semibold cursor-pointer whitespace-nowrap shrink-0 ${
                showLabels
                  ? isNight
                    ? 'text-amber-300 underline'
                    : 'text-[#14202c] underline'
                  : isNight
                    ? 'text-slate-400'
                    : 'text-[#6b7b89]'
              }`}
            >
              Labels
            </button>
            <button
              type="button"
              onClick={() => setShowRoads((p) => !p)}
              className={`px-1.5 py-1 text-[11px] font-semibold cursor-pointer whitespace-nowrap shrink-0 ${
                showRoads
                  ? isNight
                    ? 'text-amber-300 underline'
                    : 'text-[#14202c] underline'
                  : isNight
                    ? 'text-slate-400'
                    : 'text-[#6b7b89]'
              }`}
            >
              Roads
            </button>
            <button
              type="button"
              onClick={() => setShowTrees((p) => !p)}
              className={`px-1.5 py-1 text-[11px] font-semibold cursor-pointer whitespace-nowrap shrink-0 ${
                showTrees
                  ? isNight
                    ? 'text-amber-300 underline'
                    : 'text-[#14202c] underline'
                  : isNight
                    ? 'text-slate-400'
                    : 'text-[#6b7b89]'
              }`}
            >
              Trees
            </button>

            <div className={`w-px h-5 mx-0.5 shrink-0 ${isNight ? 'bg-white/14' : 'bg-[rgba(20,32,44,0.14)]'}`} />

            {/* OSM GIS Alignment & Attribution (from Git repo) */}
            <button
              type="button"
              onClick={() => setShowGisModal(true)}
              className={`inline-flex items-center gap-1 px-2 py-1.5 text-xs font-semibold cursor-pointer whitespace-nowrap shrink-0 border ${
                isNight
                  ? 'border-amber-400/40 text-amber-300 hover:bg-white/10'
                  : 'border-[rgba(166,112,24,0.35)] text-[#87580d] hover:bg-[rgba(166,112,24,0.08)]'
              }`}
              title="Open North-Up OSM GIS alignment comparison"
            >
              <MapIcon className="w-3.5 h-3.5" />
              <span>GIS</span>
            </button>

            <button
              type="button"
              onClick={() => setShowDataModal(true)}
              className={`px-2 py-1.5 text-[11px] font-semibold cursor-pointer whitespace-nowrap shrink-0 border ${
                isNight
                  ? 'border-white/18 text-slate-300 hover:bg-white/10'
                  : 'border-[rgba(20,32,44,0.16)] text-[#4b6375] hover:bg-[rgba(20,32,44,0.06)]'
              }`}
              title="OpenStreetMap data attribution & transparency"
            >
              © OSM
            </button>

            {/* One-Click PNG Screenshot Capture (from Git repo) */}
            <button
              type="button"
              onClick={() => sceneRef.current?.captureScreenshot()}
              className={`inline-flex items-center gap-1 px-2.5 py-1.5 text-xs font-semibold cursor-pointer whitespace-nowrap shrink-0 border ${
                isNight
                  ? 'border-white/20 text-white hover:bg-white/10'
                  : 'border-[rgba(20,32,44,0.2)] text-[#14202c] hover:bg-[rgba(20,32,44,0.06)]'
              }`}
              title="Save PNG screenshot of current 3D view"
            >
              <Camera className="w-3.5 h-3.5" />
              <span>PNG</span>
            </button>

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

      {/* Shared OSM Attribution & GIS Alignment Modals */}
      <DataAttributionModal />
      <GisComparisonModal />
    </div>
  );
}
