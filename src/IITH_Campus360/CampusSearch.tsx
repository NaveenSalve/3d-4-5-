import { useMemo, useState } from 'react';
import { Search, X } from 'lucide-react';
import { ALL_CAMPUS_BUILDINGS } from './Campus360Scene';
import s01Data from '../sector01/data/sector_01_buildings.json';
import s02Data from '../sector02/data/sector_02_buildings.json';
import s03Data from '../sector03/data/sector_03_buildings.json';

export type SearchSectorId =
  | 'sector01'
  | 'sector02'
  | 'sector03'
  | 'sector04'
  | 'sector05';

interface SearchEntry {
  id: string;
  buildingId: string;
  sector: SearchSectorId;
  sectorLabel: string;
  name: string;
  kind: 'building' | 'poi';
  meta: string;
  description: string;
}

interface CampusSearchProps {
  open: boolean;
  dark?: boolean;
  onClose: () => void;
  onSelectBuilding: (buildingId: string, sector: SearchSectorId) => void;
}

export function CampusSearch({
  open,
  dark = false,
  onClose,
  onSelectBuilding,
}: CampusSearchProps) {
  const [query, setQuery] = useState('');

  const allItems = useMemo<SearchEntry[]>(() => {
    const s04s05: SearchEntry[] = ALL_CAMPUS_BUILDINGS.flatMap((b) => [
      {
        id: b.id,
        buildingId: b.id,
        sector: b.sector,
        sectorLabel: b.sector === 'sector05' ? 'Sector 05' : 'Sector 04',
        name: b.name,
        kind: 'building' as const,
        meta: b.floorLabel,
        description: b.summary,
      },
      ...b.pois.map((poi) => ({
        id: poi.id,
        buildingId: b.id,
        sector: b.sector,
        sectorLabel: b.sector === 'sector05' ? 'Sector 05' : 'Sector 04',
        name: poi.name,
        kind: 'poi' as const,
        meta: poi.floor,
        description: poi.description,
      })),
    ]);

    const s01: SearchEntry[] = (s01Data.buildings || []).map((b) => ({
      id: b.id,
      buildingId: b.id,
      sector: 'sector01',
      sectorLabel: 'Sector 01 · OSM',
      name: b.name,
      kind: 'building',
      meta: b.floors ? `${b.floors} floors` : 'Academic Core',
      description: (b.keyFeatures || []).join(' '),
    }));

    const s02: SearchEntry[] = (s02Data.buildings || []).map((b) => ({
      id: b.id,
      buildingId: b.id,
      sector: 'sector02',
      sectorLabel: 'Sector 02 · OSM',
      name: b.name,
      kind: 'building',
      meta: b.category || (b.floors ? `${b.floors} floors` : 'Residential'),
      description: b.archNote || b.cluster || '',
    }));

    const s03: SearchEntry[] = (s03Data.buildings || []).map((b) => ({
      id: b.id,
      buildingId: b.id,
      sector: 'sector03',
      sectorLabel: 'Sector 03 · OSM',
      name: b.name,
      kind: 'building',
      meta: b.category || b.subzone || 'Sports & Research',
      description: b.notes || '',
    }));

    return [...s04s05, ...s01, ...s02, ...s03];
  }, []);

  const results = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return allItems.slice(0, 24);
    return allItems.filter(
      (item) =>
        item.name.toLowerCase().includes(q) ||
        item.id.toLowerCase().includes(q) ||
        item.sectorLabel.toLowerCase().includes(q) ||
        item.meta.toLowerCase().includes(q) ||
        item.description.toLowerCase().includes(q),
    );
  }, [allItems, query]);

  if (!open) return null;

  return (
    <div
      className={`fixed bottom-24 left-1/2 -translate-x-1/2 z-40 w-[min(500px,92vw)] border shadow-xl ${
        dark
          ? 'bg-[#0e151e]/96 border-white/18 text-slate-100'
          : 'bg-[rgba(252,251,248,0.97)] border-[rgba(20,32,44,0.18)] text-[#14202c]'
      }`}
      role="dialog"
      aria-label="Search all 5 sectors of IIT Hyderabad Campus360"
    >
      <div
        className={`flex items-center gap-2 px-3 py-2.5 border-b ${
          dark ? 'border-white/12' : 'border-[rgba(20,32,44,0.1)]'
        }`}
      >
        <Search className={`w-4 h-4 shrink-0 ${dark ? 'text-slate-400' : 'text-[#4b6375]'}`} />
        <input
          type="text"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="Search all 5 sectors: Hospital, IGH, CCE, Admin, Hostels, SNCC, TiHAN..."
          autoFocus
          className={`w-full bg-transparent text-sm outline-none ${
            dark ? 'placeholder:text-slate-500 text-white' : 'placeholder:text-[#6b7b89]'
          }`}
        />
        <button
          type="button"
          onClick={onClose}
          aria-label="Close search"
          className={`p-1 cursor-pointer ${
            dark ? 'text-slate-400 hover:text-white' : 'text-[#4b6375] hover:text-[#14202c]'
          }`}
        >
          <X className="w-4 h-4" />
        </button>
      </div>

      <div
        className={`max-h-72 overflow-y-auto divide-y ${
          dark
            ? 'campus-scroll divide-white/8'
            : 's04-scroll divide-[rgba(20,32,44,0.06)]'
        }`}
      >
        {results.length === 0 ? (
          <div className={`px-4 py-6 text-center text-xs ${dark ? 'text-slate-400' : 'text-[#5d6f7f]'}`}>
            No matching buildings or POIs found across Sectors 01–05.
          </div>
        ) : (
          results.map((item) => (
            <button
              key={`${item.sector}-${item.kind}-${item.id}`}
              type="button"
              onClick={() => {
                onSelectBuilding(item.buildingId, item.sector);
                onClose();
              }}
              className={`w-full text-left px-3.5 py-2.5 transition-colors cursor-pointer ${
                dark ? 'hover:bg-white/8' : 'hover:bg-[rgba(20,32,44,0.05)]'
              }`}
            >
              <div className="flex items-center justify-between gap-3">
                <span className="text-sm font-semibold truncate">{item.name}</span>
                <span className={`font-mono text-[10px] shrink-0 ${dark ? 'text-amber-300' : 'text-[#5d6f7f]'}`}>
                  {item.id}
                </span>
              </div>
              <div className={`mt-0.5 text-[11px] truncate ${dark ? 'text-slate-400' : 'text-[#5d6f7f]'}`}>
                {item.sectorLabel} · {item.kind === 'poi' ? 'POI' : 'Building'} · {item.meta}
              </div>
            </button>
          ))
        )}
      </div>
    </div>
  );
}
