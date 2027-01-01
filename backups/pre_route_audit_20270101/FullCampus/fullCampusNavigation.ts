import rawNavGraph from './data/Full_Campus_Navigation_Graph.json';
import rawRegistry from './data/Canonical_Building_Registry.json';

export interface CanonicalEntity {
  id: string;
  name: string;
  shortName: string;
  sector: 'S01' | 'S02' | 'S03' | 'S04' | 'S05';
  entityType: string;
  category: string;
  osmWayId: string;
  position: { x: number; z: number };
  wgs84: { lat: number; lon: number };
  floors: number | null;
  heightM: number;
  renderInFullCampus: boolean;
  verificationStatus: string;
  crossSectorRefs: string[];
  sourceRef: string;
}

export interface FullCampusNavNode {
  id: string;
  label: string;
  x: number;
  z: number;
  type: string;
  sector?: string;
  canonicalId?: string;
}

export interface FullCampusNavEdge {
  from: string;
  to: string;
  surface: string;
  accessible: boolean;
  distanceM?: number;
}

export interface FullCampusDestination {
  canonicalId: string;
  name: string;
  sector: string;
  nodeId: string;
  snappedRoadNode: string;
  connectorM: number;
}

export interface FullCampusRouteResult {
  ok: boolean;
  error?: string;
  fromName?: string;
  toName?: string;
  distanceM?: number;
  walkMin?: number;
  nodes?: FullCampusNavNode[];
  steps?: string[];
}

export const CANONICAL_ENTITIES: CanonicalEntity[] = (rawRegistry as { entities: CanonicalEntity[] }).entities;

const graphData = rawNavGraph as {
  nodes: FullCampusNavNode[];
  edges: FullCampusNavEdge[];
  destinations: Record<string, FullCampusDestination>;
};

export const FULL_CAMPUS_DESTINATIONS: FullCampusDestination[] = Object.values(graphData.destinations);

const nodeMap = new Map<string, FullCampusNavNode>();
const adj = new Map<string, Array<{ to: string; w: number }>>();

for (const n of graphData.nodes) {
  nodeMap.set(n.id, n);
  adj.set(n.id, []);
}
for (const e of graphData.edges) {
  const a = nodeMap.get(e.from);
  const b = nodeMap.get(e.to);
  if (!a || !b) continue;
  const w = Math.hypot(a.x - b.x, a.z - b.z);
  adj.get(e.from)?.push({ to: e.to, w });
  adj.get(e.to)?.push({ to: e.from, w });
}

export function findFullCampusRoute(sourceId: string, destId: string): FullCampusRouteResult {
  const src = graphData.destinations[sourceId];
  const dst = graphData.destinations[destId];
  if (!src) {
    return { ok: false, error: `Invalid or unverified origin destination: "${sourceId}"` };
  }
  if (!dst) {
    return { ok: false, error: `Invalid or unverified target destination: "${destId}"` };
  }
  if (src.nodeId === dst.nodeId) {
    return { ok: false, error: 'Origin and destination are the same building.' };
  }

  const start = src.nodeId;
  const goal = dst.nodeId;
  const goalNode = nodeMap.get(goal);
  if (!goalNode || !nodeMap.has(start)) {
    return { ok: false, error: 'Destination entrance node is missing from graph.' };
  }

  const gScore = new Map<string, number>([[start, 0]]);
  const fScore = new Map<string, number>([
    [start, Math.hypot(nodeMap.get(start)!.x - goalNode.x, nodeMap.get(start)!.z - goalNode.z)],
  ]);
  const prev = new Map<string, string>();
  const open = new Set<string>([start]);
  const closed = new Set<string>();

  while (open.size > 0) {
    let cur: string | null = null;
    let bestF = Infinity;
    for (const id of open) {
      const f = fScore.get(id) ?? Infinity;
      if (f < bestF) {
        bestF = f;
        cur = id;
      }
    }
    if (!cur) break;
    if (cur === goal) {
      const pathIds: string[] = [];
      let k: string | undefined = goal;
      while (k) {
        pathIds.push(k);
        k = prev.get(k);
      }
      pathIds.reverse();
      const pathNodes = pathIds.map((id) => nodeMap.get(id)!);
      const distM = gScore.get(goal) ?? 0;
      const steps: string[] = [
        `Start at ${src.name} (${src.sector})`,
        `Follow connected campus pedestrian paths (${pathNodes.length - 2} waypoints)`,
        `Arrive at ${dst.name} (${dst.sector})`,
      ];
      return {
        ok: true,
        fromName: src.name,
        toName: dst.name,
        distanceM: Number(distM.toFixed(1)),
        walkMin: Number((distM / 80).toFixed(1)),
        nodes: pathNodes,
        steps,
      };
    }

    open.delete(cur);
    closed.add(cur);
    const curG = gScore.get(cur) ?? Infinity;
    for (const ed of adj.get(cur) ?? []) {
      if (closed.has(ed.to)) continue;
      const tentative = curG + ed.w;
      if (tentative < (gScore.get(ed.to) ?? Infinity)) {
        prev.set(ed.to, cur);
        gScore.set(ed.to, tentative);
        const nb = nodeMap.get(ed.to)!;
        fScore.set(ed.to, tentative + Math.hypot(nb.x - goalNode.x, nb.z - goalNode.z));
        open.add(ed.to);
      }
    }
  }

  return { ok: false, error: `No connected pedestrian path found between "${src.name}" and "${dst.name}".` };
}
