import { useMemo, useState } from 'react';
import { Search, X } from 'lucide-react';
import { SECTOR_04_LOCATIONS } from '../sector04Data';

interface Sector04SearchProps {
  open: boolean;
  onClose: () => void;
  onSelectBuilding: (buildingId: string) => void;
}

export function Sector04Search({
  open,
  onClose,
  onSelectBuilding,
}: Sector04SearchProps) {
  const [query, setQuery] = useState('');

  const results = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return SECTOR_04_LOCATIONS.slice(0, 14);
    return SECTOR_04_LOCATIONS.filter(
      (item) =>
        item.name.toLowerCase().includes(q) ||
        item.id.toLowerCase().includes(q) ||
        item.shortName.toLowerCase().includes(q) ||
        item.category.toLowerCase().includes(q) ||
        item.description.toLowerCase().includes(q),
    );
  }, [query]);

  if (!open) return null;

  return (
    <div
      className="fixed bottom-24 left-1/2 -translate-x-1/2 z-40 w-[min(460px,92vw)] bg-[rgba(252,251,248,0.97)] border border-[rgba(20,32,44,0.18)] shadow-xl text-[#14202c]"
      role="dialog"
      aria-label="Search Sector 04 buildings and facilities"
    >
      <div className="flex items-center gap-2 px-3 py-2.5 border-b border-[rgba(20,32,44,0.1)]">
        <Search className="w-4 h-4 text-[#4b6375] shrink-0" />
        <input
          type="text"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="Search buildings, IDs, iTIC, Block E, TRP, TIP, labs..."
          autoFocus
          className="w-full bg-transparent text-sm outline-none placeholder:text-[#6b7b89]"
        />
        <button
          type="button"
          onClick={onClose}
          aria-label="Close search"
          className="p-1 text-[#4b6375] hover:text-[#14202c] cursor-pointer"
        >
          <X className="w-4 h-4" />
        </button>
      </div>

      <div className="max-h-72 overflow-y-auto s04-scroll divide-y divide-[rgba(20,32,44,0.06)]">
        {results.length === 0 ? (
          <div className="px-4 py-6 text-center text-xs text-[#5d6f7f]">
            No matching buildings or POIs found in Sector 04.
          </div>
        ) : (
          results.map((item) => (
            <button
              key={`${item.kind}-${item.id}`}
              type="button"
              onClick={() => {
                onSelectBuilding(item.buildingId);
                onClose();
              }}
              className="w-full text-left px-3.5 py-2.5 hover:bg-[rgba(20,32,44,0.05)] transition-colors cursor-pointer"
            >
              <div className="flex items-center justify-between gap-3">
                <span className="text-sm font-semibold text-[#14202c] truncate">
                  {item.name}
                </span>
                <span className="font-mono text-[10px] text-[#5d6f7f] shrink-0">
                  {item.id}
                </span>
              </div>
              <div className="mt-0.5 text-[11px] text-[#5d6f7f] truncate">
                {item.kind === 'poi' ? 'Facility POI' : 'Building'} · {item.floor}
              </div>
            </button>
          ))
        )}
      </div>
    </div>
  );
}
