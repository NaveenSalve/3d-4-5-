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
  blocked?: boolean;
  collisionReason?: string;
}

export interface FullCampusDestination {
  canonicalId: string;
  name: string;
  sector: string;
  nodeId: string;
  snappedRoadNode: string;
  connectorM: number;
  entrance?: {
    x: number;
    z: number;
    lat: number;
    lon: number;
  };
  entranceMethod?: string;
  clearanceVerified?: boolean;
}

export type RouteErrorCode =
  | 'INVALID_ORIGIN'
  | 'INVALID_DESTINATION'
  | 'SAME_LOCATION'
  | 'NO_CONNECTED_PATH';

export interface RouteStep {
  instruction: string;
  distanceM: number;
  kind: 'start' | 'straight' | 'slight-left' | 'left' | 'slight-right' | 'right' | 'u-turn' | 'arrive';
}

export interface FullCampusRouteResult {
  ok: boolean;
  errorCode?: RouteErrorCode;
  error?: string;
  fromId?: string;
  toId?: string;
  fromName?: string;
  toName?: string;
  fromSector?: string;
  toSector?: string;
  distanceM?: number;
  walkMin?: number;
  turnsCount?: number;
  connectorM?: { origin: number; destination: number };
  entranceClearance?: {
    originVerified: boolean;
    originMethod: string;
    destinationVerified: boolean;
    destinationMethod: string;
  };
  usedBlockedEdge?: boolean;
  nodes?: FullCampusNavNode[];
  steps?: string[];
  turnSteps?: RouteStep[];
}

export const CANONICAL_ENTITIES: CanonicalEntity[] = (rawRegistry as { entities: CanonicalEntity[] }).entities;

const graphData = rawNavGraph as {
  nodes: FullCampusNavNode[];
  edges: FullCampusNavEdge[];
  destinations: Record<string, FullCampusDestination>;
};

export const FULL_CAMPUS_DESTINATIONS: FullCampusDestination[] = Object.values(graphData.destinations);

export const FULL_CAMPUS_DESTINATION_MAP = new Map<string, FullCampusDestination>(
  Object.entries(graphData.destinations),
);

const nodeMap = new Map<string, FullCampusNavNode>();
const adj = new Map<string, Array<{ to: string; w: number; blocked: boolean }>>();

let activeEdgesCount = 0;
let blockedEdgesCount = 0;

for (const n of graphData.nodes) {
  nodeMap.set(n.id, n);
  adj.set(n.id, []);
}

for (const e of graphData.edges) {
  const a = nodeMap.get(e.from);
  const b = nodeMap.get(e.to);
  if (!a || !b) continue;
  if (e.blocked || e.accessible === false) {
    blockedEdgesCount++;
    continue;
  }
  const w = typeof e.distanceM === 'number' && Number.isFinite(e.distanceM) && e.distanceM > 0
    ? e.distanceM
    : Math.hypot(a.x - b.x, a.z - b.z);
  adj.get(e.from)?.push({ to: e.to, w, blocked: false });
  adj.get(e.to)?.push({ to: e.from, w, blocked: false });
  activeEdgesCount++;
}

export const FULL_CAMPUS_GRAPH_STATS = {
  nodes: graphData.nodes.length,
  totalEdges: graphData.edges.length,
  activeEdges: activeEdgesCount,
  blockedEdges: blockedEdgesCount,
  destinations: FULL_CAMPUS_DESTINATIONS.length,
  verifiedEntrances: FULL_CAMPUS_DESTINATIONS.filter((d) => d.clearanceVerified === true).length,
  fallbackEntrances: FULL_CAMPUS_DESTINATIONS.filter((d) => d.clearanceVerified !== true).length,
};

const COMPASS_LABELS = [
  'north',
  'northeast',
  'east',
  'southeast',
  'south',
  'southwest',
  'west',
  'northwest',
];

function getCompassDirection(dx: number, dz: number): string {
  // Campus ENU convention: +X = East, -Z = North, +Z = South
  const deg = ((Math.atan2(dx, -dz) * 180) / Math.PI + 360) % 360;
  return COMPASS_LABELS[Math.round(deg / 45) % 8];
}

function normalizeSignedDeg(deg: number): number {
  let d = deg % 360;
  if (d > 180) d -= 360;
  if (d <= -180) d += 360;
  return d;
}

function buildTurnByTurn(
  pathNodes: FullCampusNavNode[],
  src: FullCampusDestination,
  dst: FullCampusDestination,
): { turnSteps: RouteStep[]; turnsCount: number } {
  const turnSteps: RouteStep[] = [
    {
      instruction: `Start at ${src.name} (${src.sector}) exterior entrance`,
      distanceM: 0,
      kind: 'start',
    },
  ];

  if (pathNodes.length < 2) {
    turnSteps.push({
      instruction: `Arrive at ${dst.name} (${dst.sector})`,
      distanceM: 0,
      kind: 'arrive',
    });
    return { turnSteps, turnsCount: 0 };
  }

  let prevHeading: number | null = null;
  let accumDist = 0;
  let currentKind: RouteStep['kind'] = 'straight';
  let currentAction = '';
  let turnsCount = 0;

  const flushSegment = () => {
    if (accumDist < 0.5 || !currentAction) return;
    turnSteps.push({
      instruction: `${currentAction} for ${Math.round(accumDist)} m`,
      distanceM: Number(accumDist.toFixed(1)),
      kind: currentKind,
    });
    accumDist = 0;
  };

  for (let i = 0; i < pathNodes.length - 1; i++) {
    const a = pathNodes[i];
    const b = pathNodes[i + 1];
    const dx = b.x - a.x;
    const dz = b.z - a.z;
    const segLen = Math.hypot(dx, dz);
    if (segLen < 0.1) continue;

    // Bearing clockwise from North (-Z)
    const heading = ((Math.atan2(dx, -dz) * 180) / Math.PI + 360) % 360;
    const compass = getCompassDirection(dx, dz);

    if (prevHeading === null) {
      currentKind = 'straight';
      currentAction = `Head ${compass}`;
      accumDist = segLen;
    } else {
      const delta = normalizeSignedDeg(heading - prevHeading);
      const absDelta = Math.abs(delta);
      if (absDelta < 22) {
        accumDist += segLen;
      } else {
        flushSegment();
        if (absDelta >= 140) {
          currentKind = 'u-turn';
          currentAction = `Make a sharp turn ${compass}`;
          turnsCount++;
        } else if (absDelta >= 55) {
          currentKind = delta > 0 ? 'right' : 'left';
          currentAction = delta > 0 ? `Turn right heading ${compass}` : `Turn left heading ${compass}`;
          turnsCount++;
        } else {
          currentKind = delta > 0 ? 'slight-right' : 'slight-left';
          currentAction = delta > 0
            ? `Bear slight right heading ${compass}`
            : `Bear slight left heading ${compass}`;
          turnsCount++;
        }
        accumDist = segLen;
      }
    }

    prevHeading = heading;
  }

  flushSegment();

  turnSteps.push({
    instruction:
      dst.clearanceVerified === true
        ? `Arrive at ${dst.name} (${dst.sector}) exterior entrance`
        : `Arrive at nearest road access point for ${dst.name} (${dst.sector})`,
    distanceM: 0,
    kind: 'arrive',
  });

  return { turnSteps, turnsCount };
}

export function findFullCampusRoute(sourceId: string, destId: string): FullCampusRouteResult {
  const src = graphData.destinations[sourceId];
  const dst = graphData.destinations[destId];
  if (!src) {
    return {
      ok: false,
      errorCode: 'INVALID_ORIGIN',
      error: `Invalid or unverified origin destination: "${sourceId}"`,
    };
  }
  if (!dst) {
    return {
      ok: false,
      errorCode: 'INVALID_DESTINATION',
      error: `Invalid or unverified target destination: "${destId}"`,
    };
  }
  if (src.nodeId === dst.nodeId || sourceId === destId) {
    return {
      ok: false,
      errorCode: 'SAME_LOCATION',
      error: 'Origin and destination are the same location.',
    };
  }

  const start = src.nodeId;
  const goal = dst.nodeId;
  const goalNode = nodeMap.get(goal);
  const startNode = nodeMap.get(start);
  if (!goalNode || !startNode) {
    return {
      ok: false,
      errorCode: 'NO_CONNECTED_PATH',
      error: 'Destination entrance node is missing from the active navigation graph.',
    };
  }

  const gScore = new Map<string, number>([[start, 0]]);
  const fScore = new Map<string, number>([
    [start, Math.hypot(startNode.x - goalNode.x, startNode.z - goalNode.z)],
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
      const { turnSteps, turnsCount } = buildTurnByTurn(pathNodes, src, dst);

      return {
        ok: true,
        fromId: src.canonicalId,
        toId: dst.canonicalId,
        fromName: src.name,
        toName: dst.name,
        fromSector: src.sector,
        toSector: dst.sector,
        distanceM: Number(distM.toFixed(1)),
        // Estimated walking time at 4.8 km/h (80 m/min) — clearly labeled as estimate in UI
        walkMin: Number(Math.max(0.1, distM / 80).toFixed(1)),
        turnsCount,
        connectorM: {
          origin: Number((src.connectorM ?? 0).toFixed(1)),
          destination: Number((dst.connectorM ?? 0).toFixed(1)),
        },
        entranceClearance: {
          originVerified: src.clearanceVerified === true,
          originMethod: src.entranceMethod ?? 'UNKNOWN',
          destinationVerified: dst.clearanceVerified === true,
          destinationMethod: dst.entranceMethod ?? 'UNKNOWN',
        },
        usedBlockedEdge: false,
        nodes: pathNodes,
        steps: turnSteps.map((s) => s.instruction),
        turnSteps,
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

  return {
    ok: false,
    errorCode: 'NO_CONNECTED_PATH',
    error: `No connected pedestrian path found between "${src.name}" and "${dst.name}".`,
  };
}
