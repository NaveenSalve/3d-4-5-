import { useMemo, useState } from 'react';
import {
  AlertTriangle,
  ArrowUpDown,
  CheckCircle2,
  ChevronDown,
  ChevronUp,
  Navigation,
  Search,
  ShieldAlert,
  X,
} from 'lucide-react';
import {
  CANONICAL_ENTITIES,
  FULL_CAMPUS_DESTINATIONS,
  FULL_CAMPUS_DESTINATION_MAP,
  FULL_CAMPUS_GRAPH_STATS,
  findFullCampusRoute,
  type CanonicalEntity,
  type FullCampusRouteResult,
} from './fullCampusNavigation';
import type { FullCampusLabel, SectorCode } from './FullCampusScene';

const SECTOR_BADGE: Record<SectorCode, string> = {
  S01: 'bg-sky-500/18 text-sky-200 border-sky-400/35',
  S02: 'bg-emerald-500/18 text-emerald-200 border-emerald-400/35',
  S03: 'bg-violet-500/18 text-violet-200 border-violet-400/35',
  S04: 'bg-amber-500/18 text-amber-200 border-amber-400/35',
  S05: 'bg-rose-500/18 text-rose-200 border-rose-400/35',
};

export function FullCampusLabelsOverlay({
  labels,
  selectedId,
  onSelect,
}: {
  labels: FullCampusLabel[];
  selectedId: string | null;
  onSelect: (id: string) => void;
}) {
  return (
    <div className="pointer-events-none fixed inset-0 z-10 overflow-hidden">
      {labels.map((lbl) => {
        if (!lbl.visible) return null;
        const selected = lbl.id === selectedId;
        return (
          <button
            key={lbl.id}
            type="button"
            onClick={() => onSelect(lbl.id)}
            style={{ transform: `translate(${lbl.x}px, ${lbl.y}px) translate(-50%, -100%)` }}
            className={`pointer-events-auto absolute top-0 left-0 px-1.5 py-0.5 text-[10px] font-semibold leading-none whitespace-nowrap border cursor-pointer transition-colors ${
              selected
                ? 'bg-amber-400 text-slate-950 border-amber-300 z-20 shadow-md'
                : 'bg-[#0e151e]/86 text-slate-100 border-white/18 hover:border-amber-400/70'
            }`}
          >
            <span className="font-mono opacity-75 mr-1">{lbl.sector}</span>
            {lbl.shortName}
          </button>
        );
      })}
    </div>
  );
}

export function FullCampusSearchModal({
  open,
  onClose,
  onSelectEntity,
  onRouteToEntity,
}: {
  open: boolean;
  onClose: () => void;
  onSelectEntity: (entity: CanonicalEntity) => void;
  onRouteToEntity?: (entity: CanonicalEntity) => void;
}) {
  const [query, setQuery] = useState('');
  const [sectorFilter, setSectorFilter] = useState<'ALL' | SectorCode>('ALL');

  const results = useMemo(() => {
    const q = query.trim().toLowerCase();
    const gateDest = FULL_CAMPUS_DESTINATIONS.find((d) => d.canonicalId === 'MAIN-GATE');
    const searchEntities: CanonicalEntity[] =
      gateDest?.entrance && !CANONICAL_ENTITIES.some((e) => e.id === 'MAIN-GATE')
        ? [
            ...CANONICAL_ENTITIES,
            {
              id: 'MAIN-GATE',
              name: gateDest.name,
              shortName: 'Main Gate',
              sector: gateDest.sector as SectorCode,
              entityType: 'landmark',
              category: 'gate',
              osmWayId: '11728381308',
              position: { x: gateDest.entrance.x, z: gateDest.entrance.z },
              wgs84: { lat: gateDest.entrance.lat, lon: gateDest.entrance.lon },
              floors: 1,
              heightM: 9.5,
              renderInFullCampus: false,
              verificationStatus: 'OSM_NODE_REFERENCE',
              crossSectorRefs: [],
              sourceRef: 'OpenStreetMap node/11728381308 (NH-65 Entrance)',
            },
          ]
        : CANONICAL_ENTITIES;
    return searchEntities.filter((e) => {
      if (sectorFilter !== 'ALL' && e.sector !== sectorFilter) return false;
      if (!q) return true;
      return (
        e.name.toLowerCase().includes(q) ||
        e.shortName.toLowerCase().includes(q) ||
        e.id.toLowerCase().includes(q) ||
        e.category.toLowerCase().includes(q) ||
        e.sector.toLowerCase().includes(q) ||
        e.osmWayId.includes(q)
      );
    });
  }, [query, sectorFilter]);

  if (!open) return null;

  return (
    <div
      className="fixed bottom-24 left-1/2 -translate-x-1/2 z-40 w-[min(560px,94vw)] border border-white/18 bg-[#0e151e]/96 text-slate-100 shadow-2xl"
      role="dialog"
      aria-label="Global Canonical Building Search (Sectors 01–05)"
    >
      <div className="flex items-center gap-2 px-3 py-2.5 border-b border-white/12">
        <Search className="w-4 h-4 text-slate-400 shrink-0" />
        <input
          type="text"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          autoFocus
          placeholder="Search 61 canonical entities across S01–S05 (ID, name, OSM way)..."
          className="w-full bg-transparent text-sm text-white placeholder:text-slate-500 outline-none"
        />
        <button
          type="button"
          onClick={onClose}
          className="p-1 text-slate-400 hover:text-white cursor-pointer"
          aria-label="Close global search"
        >
          <X className="w-4 h-4" />
        </button>
      </div>

      <div className="flex items-center gap-1 px-3 py-2 border-b border-white/10 overflow-x-auto">
        {(['ALL', 'S01', 'S02', 'S03', 'S04', 'S05'] as const).map((s) => (
          <button
            key={s}
            type="button"
            onClick={() => setSectorFilter(s)}
            className={`px-2 py-0.5 text-[10.5px] font-semibold border cursor-pointer whitespace-nowrap ${
              sectorFilter === s
                ? 'bg-amber-400 text-slate-950 border-amber-400'
                : 'border-white/14 text-slate-300 hover:bg-white/10'
            }`}
          >
            {s === 'ALL' ? `All (${CANONICAL_ENTITIES.length})` : s}
          </button>
        ))}
      </div>

      <div className="max-h-72 overflow-y-auto divide-y divide-white/8 campus-scroll">
        {results.length === 0 ? (
          <div className="px-4 py-6 text-center text-xs text-slate-400">
            No canonical building matches your filter.
          </div>
        ) : (
          results.map((e) => {
            const routable = FULL_CAMPUS_DESTINATION_MAP.has(e.id);
            return (
              <div
                key={e.id}
                className="flex items-center gap-2 px-3.5 py-2 hover:bg-white/8 transition-colors"
              >
                <button
                  type="button"
                  onClick={() => {
                    onSelectEntity(e);
                    onClose();
                  }}
                  className="flex-1 min-w-0 text-left cursor-pointer"
                >
                  <div className="flex items-center justify-between gap-2">
                    <div className="flex items-center gap-2 min-w-0">
                      <span className={`px-1.5 py-0.5 text-[9.5px] font-bold border shrink-0 ${SECTOR_BADGE[e.sector]}`}>
                        {e.sector}
                      </span>
                      <span className="text-xs font-semibold truncate">{e.name}</span>
                    </div>
                    <span className="font-mono text-[10px] text-amber-300 shrink-0">{e.id}</span>
                  </div>
                  <div className="mt-0.5 text-[10.5px] text-slate-400 truncate">
                    {e.verificationStatus}
                    {e.osmWayId ? ` · OSM ${e.osmWayId}` : ''}
                    {!e.renderInFullCampus ? ' · Reference/duplicate (not drawn)' : ''}
                  </div>
                </button>
                {onRouteToEntity && routable && (
                  <button
                    type="button"
                    title={`Route to ${e.shortName}`}
                    onClick={() => {
                      onRouteToEntity(e);
                      onClose();
                    }}
                    className="shrink-0 inline-flex items-center gap-1 px-2 py-1 text-[10px] font-semibold border border-amber-400/40 text-amber-300 hover:bg-amber-400 hover:text-slate-950 cursor-pointer"
                  >
                    <Navigation className="w-3 h-3" />
                    Route
                  </button>
                )}
              </div>
            );
          })
        )}
      </div>
    </div>
  );
}

export function FullCampusRouteModal({
  open,
  fromId,
  toId,
  onChangeFrom,
  onChangeTo,
  activeRoute,
  onClose,
  onRouteChange,
}: {
  open: boolean;
  fromId: string;
  toId: string;
  onChangeFrom: (id: string) => void;
  onChangeTo: (id: string) => void;
  activeRoute: FullCampusRouteResult | null;
  onClose: () => void;
  onRouteChange: (route: FullCampusRouteResult | null) => void;
}) {
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [showSteps, setShowSteps] = useState(false);

  const sortedDests = useMemo(
    () =>
      [...FULL_CAMPUS_DESTINATIONS].sort((a, b) =>
        `${a.sector}:${a.name}`.localeCompare(`${b.sector}:${b.name}`),
      ),
    [],
  );

  if (!open) return null;

  const compute = (f: string, t: string) => {
    const res = findFullCampusRoute(f, t);
    if (!res.ok) {
      setErrorMsg(res.error || 'Route could not be computed.');
      onRouteChange(null);
      return;
    }
    setErrorMsg(null);
    onRouteChange(res);
  };

  const handleSwap = () => {
    const nextFrom = toId;
    const nextTo = fromId;
    onChangeFrom(nextFrom);
    onChangeTo(nextTo);
    if (activeRoute?.ok) {
      compute(nextFrom, nextTo);
    }
  };

  const bothVerified =
    activeRoute?.entranceClearance?.originVerified &&
    activeRoute?.entranceClearance?.destinationVerified;

  return (
    <div
      className="fixed bottom-24 left-1/2 -translate-x-1/2 z-40 w-[min(470px,94vw)] border border-white/18 bg-[#0e151e]/96 text-slate-100 shadow-2xl p-3.5"
      role="dialog"
      aria-label="Unified Full Campus A* Pedestrian Navigation"
    >
      <div className="flex items-center justify-between pb-2.5 border-b border-white/12">
        <div className="flex items-center gap-2 text-xs font-bold">
          <Navigation className="w-4 h-4 text-amber-400" />
          <span>Full Campus Pedestrian Route (A*)</span>
        </div>
        <button
          type="button"
          onClick={onClose}
          className="p-1 text-slate-400 hover:text-white cursor-pointer"
          aria-label="Close navigation"
        >
          <X className="w-4 h-4" />
        </button>
      </div>

      <div className="mt-3 space-y-2.5 text-xs">
        <div className="flex items-end gap-2">
          <div className="flex-1 min-w-0 space-y-2">
            <div>
              <label className="block text-[10.5px] text-slate-400 mb-1">
                Origin ({sortedDests.length} destinations)
              </label>
              <select
                value={fromId}
                onChange={(e) => onChangeFrom(e.target.value)}
                className="w-full px-2.5 py-1.5 bg-[#15202e] border border-white/16 text-white text-xs outline-none"
              >
                {sortedDests.map((d) => (
                  <option key={d.canonicalId} value={d.canonicalId}>
                    [{d.sector}] {d.name}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-[10.5px] text-slate-400 mb-1">Destination</label>
              <select
                value={toId}
                onChange={(e) => onChangeTo(e.target.value)}
                className="w-full px-2.5 py-1.5 bg-[#15202e] border border-white/16 text-white text-xs outline-none"
              >
                {sortedDests.map((d) => (
                  <option key={d.canonicalId} value={d.canonicalId}>
                    [{d.sector}] {d.name}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <button
            type="button"
            onClick={handleSwap}
            title="Swap origin and destination"
            aria-label="Swap origin and destination"
            className="mb-0.5 p-2 border border-white/18 text-slate-200 hover:bg-white/10 hover:text-amber-300 cursor-pointer shrink-0"
          >
            <ArrowUpDown className="w-4 h-4" />
          </button>
        </div>

        <div className="flex items-center gap-2 pt-1">
          <button
            type="button"
            onClick={() => compute(fromId, toId)}
            className="flex-1 px-3 py-1.5 bg-amber-400 hover:bg-amber-300 text-slate-950 font-bold text-xs cursor-pointer"
          >
            Compute Walk Route
          </button>
          <button
            type="button"
            onClick={() => {
              setErrorMsg(null);
              setShowSteps(false);
              onRouteChange(null);
            }}
            className="px-3 py-1.5 border border-white/18 text-slate-200 hover:bg-white/10 text-xs cursor-pointer"
          >
            Clear
          </button>
        </div>

        {errorMsg && (
          <div className="flex items-start gap-2 px-2.5 py-2 bg-rose-500/15 border border-rose-400/40 text-rose-200 text-[11px]">
            <AlertTriangle className="w-4 h-4 shrink-0 mt-0.5" />
            <span>{errorMsg}</span>
          </div>
        )}

        {activeRoute?.ok && (
          <div className="px-2.5 py-2 bg-emerald-500/12 border border-emerald-400/35 text-emerald-100 space-y-1.5">
            <div className="flex items-center justify-between gap-2 font-semibold text-xs">
              <span className="inline-flex items-center gap-1.5">
                <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400 shrink-0" />
                {activeRoute.distanceM} m
              </span>
              <span className="font-mono text-[10.5px] text-emerald-300 tabular-nums">
                Est. {activeRoute.walkMin} min (@ 4.8 km/h)
              </span>
            </div>

            <div className="flex items-center justify-between gap-2 text-[10.5px] text-slate-200">
              <span className="truncate">
                {activeRoute.fromName} → {activeRoute.toName}
              </span>
              <span className="font-mono text-[10px] text-slate-300 shrink-0 tabular-nums">
                {activeRoute.turnsCount ?? 0} turns · {activeRoute.nodes?.length ?? 0} nodes
              </span>
            </div>

            {activeRoute.corridorName && (
              <div className="text-[10px] text-cyan-200 leading-snug">
                Corridor: <span className="font-medium">{activeRoute.corridorName}</span>
                {activeRoute.waypoints && activeRoute.waypoints.length > 0 && (
                  <div className="text-slate-300/90 mt-0.5">
                    Via: {activeRoute.waypoints.join(' → ')}
                  </div>
                )}
              </div>
            )}

            {activeRoute.usedConnectors && activeRoute.usedConnectors.length > 0 && (
              <div className="text-[9.5px] font-mono text-teal-300">
                Connectors: {activeRoute.usedConnectors.join(', ')}
              </div>
            )}

            <div className="flex items-center gap-1.5 text-[10px]">
              {activeRoute.verificationStatus === 'UNVERIFIED_CORRIDOR' ? (
                <span className="inline-flex items-center gap-1 text-amber-300">
                  <ShieldAlert className="w-3 h-3 shrink-0" />
                  {activeRoute.verificationNote ?? 'Unverified corridor — inspect on site'}
                </span>
              ) : bothVerified ? (
                <span className="inline-flex items-center gap-1 text-emerald-300">
                  <CheckCircle2 className="w-3 h-3 shrink-0" />
                  Graph-verified perimeter access (estimate, not surveyed)
                </span>
              ) : (
                <span className="inline-flex items-center gap-1 text-amber-300">
                  <ShieldAlert className="w-3 h-3 shrink-0" />
                  Road access fallback used (direct perimeter clearance unverified)
                </span>
              )}
            </div>

            {activeRoute.turnSteps && activeRoute.turnSteps.length > 0 && (
              <div className="pt-1 border-t border-white/10">
                <button
                  type="button"
                  onClick={() => setShowSteps((s) => !s)}
                  className="w-full flex items-center justify-between text-[10.5px] font-semibold text-amber-200 hover:text-amber-100 cursor-pointer"
                >
                  <span>Turn-by-turn directions ({activeRoute.turnSteps.length} steps)</span>
                  {showSteps ? <ChevronUp className="w-3.5 h-3.5" /> : <ChevronDown className="w-3.5 h-3.5" />}
                </button>
                {showSteps && (
                  <ol className="mt-1.5 max-h-40 overflow-y-auto space-y-1 pr-1 text-[10.5px] text-slate-200 list-decimal list-inside campus-scroll">
                    {activeRoute.turnSteps.map((step, i) => (
                      <li key={i} className="leading-snug">
                        {step.instruction}
                      </li>
                    ))}
                  </ol>
                )}
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
}

export function FullCampusRegistryModal({
  open,
  onClose,
}: {
  open: boolean;
  onClose: () => void;
}) {
  if (!open) return null;

  const renderedCount = CANONICAL_ENTITIES.filter((e) => e.renderInFullCampus).length;
  const countBySector = (['S01', 'S02', 'S03', 'S04', 'S05'] as SectorCode[]).map((s) => ({
    sector: s,
    total: CANONICAL_ENTITIES.filter((e) => e.sector === s).length,
    rendered: CANONICAL_ENTITIES.filter((e) => e.sector === s && e.renderInFullCampus).length,
  }));

  return (
    <div
      className="fixed bottom-24 left-1/2 -translate-x-1/2 z-40 w-[min(560px,94vw)] max-h-[60vh] flex flex-col border border-white/18 bg-[#0e151e]/96 text-slate-100 shadow-2xl"
      role="dialog"
      aria-label="Full Campus Canonical Registry & Alignment Audit"
    >
      <div className="flex items-center justify-between px-4 py-2.5 border-b border-white/12">
        <span className="text-xs font-bold">Full Campus Registry &amp; OSM Alignment Summary</span>
        <button
          type="button"
          onClick={onClose}
          className="p-1 text-slate-400 hover:text-white cursor-pointer"
        >
          <X className="w-4 h-4" />
        </button>
      </div>
      <div className="p-4 overflow-y-auto space-y-3 text-[11px] campus-scroll">
        <div className="grid grid-cols-3 gap-2 text-center">
          <div className="p-2 bg-white/5 border border-white/10">
            <div className="font-mono text-base font-bold text-amber-300">{CANONICAL_ENTITIES.length}</div>
            <div className="text-[10px] text-slate-400">Canonical Entities</div>
          </div>
          <div className="p-2 bg-white/5 border border-white/10">
            <div className="font-mono text-base font-bold text-emerald-300">{renderedCount}</div>
            <div className="text-[10px] text-slate-400">Rendered 3D Meshes</div>
          </div>
          <div className="p-2 bg-white/5 border border-white/10">
            <div className="font-mono text-base font-bold text-sky-300">0</div>
            <div className="text-[10px] text-slate-400">Duplicate IDs</div>
          </div>
        </div>

        <div className="border border-white/10 divide-y divide-white/8">
          {countBySector.map((row) => (
            <div key={row.sector} className="px-3 py-1.5 flex items-center justify-between">
              <span className="font-mono font-semibold">{row.sector}</span>
              <span className="text-slate-300 tabular-nums">
                {row.rendered} rendered / {row.total} registered
              </span>
            </div>
          ))}
        </div>

        <div className="space-y-1 text-slate-300 leading-relaxed border-t border-white/10 pt-2.5">
          <div>
            <span className="font-semibold text-white">Common Frame:</span> Local ENU tangent plane
            (origin <span className="font-mono text-[10px]">17.5922973° N, 78.1237173° E</span>, OSM{' '}
            <span className="font-mono text-[10px]">way/305851274</span>, 565.7 acres, +X East, −Z North).
          </div>
          <div>
            <span className="font-semibold text-white">Scope Enforcement:</span> S03 excludes TRP &amp;
            TiHAN in Full Campus (TRP owned solely by S04: <span className="font-mono text-[10px]">IITH-SUP-TRP-001</span>).
            Swimming Pool owned by S03 (<span className="font-mono text-[10px]">IITH-S03-POOL-01</span>);
            S04 pool shed &amp; S02 Ramanuja duplicate (<span className="font-mono text-[10px]">IITH-RES-ADD-02</span>)
            are excluded from duplicate draw.
          </div>
          <div>
            <span className="font-semibold text-white">Navigation Graph:</span>{' '}
            {FULL_CAMPUS_GRAPH_STATS.nodes} nodes, {FULL_CAMPUS_GRAPH_STATS.activeEdges} active edges (
            {FULL_CAMPUS_GRAPH_STATS.blockedEdges} colliding shortcuts blocked),{' '}
            {FULL_CAMPUS_GRAPH_STATS.destinations} destinations (
            {FULL_CAMPUS_GRAPH_STATS.verifiedEntrances} verified exterior entrances,{' '}
            {FULL_CAMPUS_GRAPH_STATS.fallbackEntrances} road-access fallbacks).
          </div>
          <div>
            <span className="font-semibold text-white">GPS Limitation:</span> Live device GPS tracking
            is not implemented; users select Origin and Destination manually.
          </div>
        </div>
      </div>
    </div>
  );
}
