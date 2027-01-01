import type { ProjectedLabel } from '../types';

interface Sector04LabelsProps {
  labels: ProjectedLabel[];
  selectedId: string | null;
  hoveredId: string | null;
  onSelect: (id: string) => void;
}

export function Sector04Labels({
  labels,
  selectedId,
  hoveredId,
  onSelect,
}: Sector04LabelsProps) {
  return (
    <div className="pointer-events-none absolute inset-0 overflow-hidden z-10">
      {labels.map((lbl) => {
        if (!lbl.visible) return null;
        const isActive = lbl.id === selectedId || lbl.id === hoveredId;
        return (
          <button
            key={lbl.id}
            type="button"
            onClick={() => onSelect(lbl.id)}
            style={{
              transform: `translate(${Math.round(lbl.x)}px, ${Math.round(lbl.y)}px) translate(-50%, -100%)`,
            }}
            className={`pointer-events-auto absolute top-0 left-0 whitespace-nowrap px-2 py-0.5 text-[11px] font-semibold tracking-tight transition-colors duration-150 cursor-pointer border ${
              isActive
                ? 'bg-[#a63c2d] text-white border-[#7e2a1e] z-20'
                : 'bg-[rgba(252,250,246,0.92)] text-[#14202c] border-[rgba(20,32,44,0.22)] hover:bg-[#14202c] hover:text-white'
            }`}
          >
            <span>{lbl.shortName}</span>
          </button>
        );
      })}
    </div>
  );
}
