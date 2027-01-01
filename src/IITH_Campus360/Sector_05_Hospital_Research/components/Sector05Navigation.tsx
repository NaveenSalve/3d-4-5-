import { useMemo, useState } from 'react';
import { Navigation, X } from 'lucide-react';
import { SECTOR_05_WALK_GRAPH } from '../sector05Data';
import { findSector05Route, type RouteResult } from '../navigation';

interface Sector05NavigationProps {
  open: boolean;
  onClose: () => void;
  onRouteChange: (route: RouteResult | null) => void;
}

export function Sector05Navigation({
  open,
  onClose,
  onRouteChange,
}: Sector05NavigationProps) {
  const selectableNodes = useMemo(
    () =>
      SECTOR_05_WALK_GRAPH.nodes.filter(
        (n) => n.kind === 'entrance' || n.kind === 'road_link' || n.restricted,
      ),
    [],
  );

  const [fromId, setFromId] = useState('ENT_MSH1');
  const [toId, setToId] = useState('ENT_HOSP_MAIN');
  const [result, setResult] = useState<RouteResult | null>(null);

  if (!open) return null;

  const handleCompute = () => {
    const r = findSector05Route(fromId, toId);
    setResult(r);
    onRouteChange(r);
  };

  const handleClear = () => {
    setResult(null);
    onRouteChange(null);
  };

  return (
    <div
      className="fixed bottom-24 left-4 z-40 w-[min(340px,92vw)] bg-[rgba(252,251,248,0.97)] border border-[rgba(20,32,44,0.2)] shadow-xl text-[#14202c]"
      role="dialog"
      aria-label="Sector 05 Pedestrian A* Navigation"
    >
      <div className="flex items-center justify-between px-3.5 py-2.5 border-b border-[rgba(20,32,44,0.1)]">
        <div className="flex items-center gap-2 text-xs font-bold">
          <Navigation className="w-3.5 h-3.5 text-[#1e6c78]" />
          <span>Pedestrian Route (A*)</span>
        </div>
        <button
          type="button"
          onClick={onClose}
          aria-label="Close navigation"
          className="p-1 text-[#4b6375] hover:text-[#14202c] cursor-pointer"
        >
          <X className="w-4 h-4" />
        </button>
      </div>

      <div className="p-3.5 space-y-2.5 text-xs">
        <div>
          <label className="block text-[10px] font-semibold text-[#5d6f7f] mb-1">
            Origin
          </label>
          <select
            value={fromId}
            onChange={(e) => setFromId(e.target.value)}
            className="w-full px-2.5 py-1.5 border border-[rgba(20,32,44,0.2)] bg-white text-xs text-[#14202c]"
          >
            {selectableNodes.map((n) => (
              <option key={n.id} value={n.id}>
                {n.label}
              </option>
            ))}
          </select>
        </div>

        <div>
          <label className="block text-[10px] font-semibold text-[#5d6f7f] mb-1">
            Destination
          </label>
          <select
            value={toId}
            onChange={(e) => setToId(e.target.value)}
            className="w-full px-2.5 py-1.5 border border-[rgba(20,32,44,0.2)] bg-white text-xs text-[#14202c]"
          >
            {selectableNodes.map((n) => (
              <option key={n.id} value={n.id}>
                {n.label}
              </option>
            ))}
          </select>
        </div>

        <div className="flex items-center gap-2 pt-1">
          <button
            type="button"
            onClick={handleCompute}
            className="flex-1 px-3 py-1.5 bg-[#1e6c78] text-white font-semibold hover:bg-[#175560] cursor-pointer transition-colors"
          >
            Find Route
          </button>
          <button
            type="button"
            onClick={handleClear}
            className="px-3 py-1.5 border border-[rgba(20,32,44,0.2)] text-[#2b3b4a] hover:bg-[rgba(20,32,44,0.06)] cursor-pointer transition-colors"
          >
            Clear
          </button>
        </div>

        {result && (
          <div
            className={`px-2.5 py-2 border text-[11px] leading-snug ${
              result.found
                ? 'bg-[rgba(30,108,120,0.08)] border-[rgba(30,108,120,0.28)] text-[#14434b]'
                : 'bg-[rgba(166,60,45,0.08)] border-[rgba(166,60,45,0.28)] text-[#6d2217]'
            }`}
          >
            <div className="font-semibold">{result.message}</div>
            {result.found && result.nodes.length > 1 && (
              <div className="mt-1 text-[10.5px] opacity-85">
                {result.nodes.map((n) => n.label.split(' (')[0]).join(' → ')}
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
