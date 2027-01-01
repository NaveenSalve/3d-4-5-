import rawNavGraph from './data/Full_Campus_Navigation_Graph.json';
import rawRegistry from './data/Canonical_Building_Registry.json';
import rawCorridors from './data/Preferred_Campus_Corridor_Registry.json';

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
  connectorName?: string;
}

interface PreferredCorridor {
  id: string;
  name: string;
  pdfReference: string;
  sequence: string[];
  preferredConnector?: string;
  verificationStatus: 'VERIFIED_GRAPH' | 'PARTIAL_ENTRANCE' | 'UNVERIFIED_CORRIDOR';
  note: string;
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
  corridorId?: string;
  corridorName?: string;
  waypoints?: string[];
  usedConnectors?: string[];
  verificationStatus?: 'VERIFIED_GRAPH' | 'PARTIAL_ENTRANCE' | 'UNVERIFIED_CORRIDOR';
  verificationNote?: string;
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

const preferredCorridors: PreferredCorridor[] = (
  rawCorridors as { corridors: PreferredCorridor[] }
).corridors;

const nodeMap = new Map<string, FullCampusNavNode>();
const adj = new Map<string, Array<{ to: string; w: number; blocked: boolean; connectorName?: string }>>();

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
  adj.get(e.from)?.push({ to: e.to, w, blocked: false, connectorName: e.connectorName });
  adj.get(e.to)?.push({ to: e.from, w, blocked: false, connectorName: e.connectorName });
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

function findLegAStar(
  start: string,
  goal: string,
): { nodeIds: string[]; distM: number; connectors: string[] } | null {
  const goalNode = nodeMap.get(goal);
  const startNode = nodeMap.get(start);
  if (!goalNode || !startNode) return null;

  const gScore = new Map<string, number>([[start, 0]]);
  const fScore = new Map<string, number>([
    [start, Math.hypot(startNode.x - goalNode.x, startNode.z - goalNode.z)],
  ]);
  const prev = new Map<string, { from: string; connectorName?: string }>();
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
      const nodeIds: string[] = [];
      const connectors: string[] = [];
      let k: string | undefined = goal;
      while (k) {
        nodeIds.push(k);
        const p = prev.get(k);
        if (p?.connectorName) connectors.push(p.connectorName);
        k = p?.from;
      }
      nodeIds.reverse();
      connectors.reverse();
      return { nodeIds, distM: gScore.get(goal) ?? 0, connectors };
    }

    open.delete(cur);
    closed.add(cur);
    const curG = gScore.get(cur) ?? Infinity;
    for (const ed of adj.get(cur) ?? []) {
      if (closed.has(ed.to)) continue;
      const tentative = curG + ed.w;
      if (tentative < (gScore.get(ed.to) ?? Infinity)) {
        prev.set(ed.to, { from: cur, connectorName: ed.connectorName });
        gScore.set(ed.to, tentative);
        const nb = nodeMap.get(ed.to)!;
        fScore.set(ed.to, tentative + Math.hypot(nb.x - goalNode.x, nb.z - goalNode.z));
        open.add(ed.to);
      }
    }
  }
  return null;
}

function matchPreferredCorridor(
  sourceId: string,
  destId: string,
): { corridor: PreferredCorridor; legIds: string[] } | null {
  for (const corridor of preferredCorridors) {
    const si = corridor.sequence.indexOf(sourceId);
    const di = corridor.sequence.indexOf(destId);
    if (si === -1 || di === -1 || si === di) continue;
    const legIds =
      si < di
        ? corridor.sequence.slice(si, di + 1)
        : corridor.sequence.slice(di, si + 1).reverse();
    return { corridor, legIds };
  }
  return null;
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

  const matched = matchPreferredCorridor(sourceId, destId);
  let combinedNodeIds: string[] = [];
  let totalDistM = 0;
  const usedConnectorSet = new Set<string>();
  let waypointNames: string[] = [];
  let corridorMeta: PreferredCorridor | undefined;

  if (matched) {
    const legSequence = matched.legIds;
    let okChain = true;
    const tmpIds: string[] = [];
    let tmpDist = 0;
    for (let i = 0; i < legSequence.length - 1; i++) {
      const aDest = graphData.destinations[legSequence[i]];
      const bDest = graphData.destinations[legSequence[i + 1]];
      if (!aDest || !bDest) {
        okChain = false;
        break;
      }
      const leg = findLegAStar(aDest.nodeId, bDest.nodeId);
      if (!leg) {
        okChain = false;
        break;
      }
      if (i === 0) tmpIds.push(...leg.nodeIds);
      else tmpIds.push(...leg.nodeIds.slice(1));
      tmpDist += leg.distM;
      leg.connectors.forEach((c) => usedConnectorSet.add(c));
    }
    if (okChain && tmpIds.length >= 2) {
      combinedNodeIds = tmpIds;
      totalDistM = tmpDist;
      corridorMeta = matched.corridor;
      waypointNames = legSequence
        .slice(1, -1)
        .map((id) => graphData.destinations[id]?.name ?? id);
    }
  }

  // Fallback to shortest valid internal pedestrian route (never external vehicle/road API)
  if (combinedNodeIds.length === 0) {
    const direct = findLegAStar(src.nodeId, dst.nodeId);
    if (!direct) {
      return {
        ok: false,
        errorCode: 'NO_CONNECTED_PATH',
        error: `No connected pedestrian path found between "${src.name}" and "${dst.name}".`,
      };
    }
    combinedNodeIds = direct.nodeIds;
    totalDistM = direct.distM;
    direct.connectors.forEach((c) => usedConnectorSet.add(c));
  }

  const pathNodes = combinedNodeIds.map((id) => nodeMap.get(id)!).filter(Boolean);
  const { turnSteps, turnsCount } = buildTurnByTurn(pathNodes, src, dst);
  const bothClear = src.clearanceVerified === true && dst.clearanceVerified === true;
  const touchesUnverifiedSpur =
    sourceId === 'IITH-OSM-1242150847' ||
    destId === 'IITH-OSM-1242150847' ||
    sourceId === 'IITH-OSM-1242150846' ||
    destId === 'IITH-OSM-1242150846' ||
    corridorMeta?.verificationStatus === 'UNVERIFIED_CORRIDOR';

  const verificationStatus: FullCampusRouteResult['verificationStatus'] = touchesUnverifiedSpur
    ? 'UNVERIFIED_CORRIDOR'
    : !bothClear || corridorMeta?.verificationStatus === 'PARTIAL_ENTRANCE'
      ? 'PARTIAL_ENTRANCE'
      : 'VERIFIED_GRAPH';

  const verificationNote =
    verificationStatus === 'UNVERIFIED_CORRIDOR'
      ? 'Estimate only — N-753 spur near SNCC/OAT remains unverified on site.'
      : verificationStatus === 'PARTIAL_ENTRANCE'
        ? corridorMeta?.note ?? 'Uses nearest road access fallback at one or both ends.'
        : 'Graph-verified internal pedestrian corridor (estimated distance, not surveyed).';

  return {
    ok: true,
    fromId: src.canonicalId,
    toId: dst.canonicalId,
    fromName: src.name,
    toName: dst.name,
    fromSector: src.sector,
    toSector: dst.sector,
    distanceM: Number(totalDistM.toFixed(1)),
    walkMin: Number(Math.max(0.1, totalDistM / 80).toFixed(1)),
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
    corridorId: corridorMeta?.id,
    corridorName: corridorMeta?.name,
    waypoints: waypointNames.length > 0 ? waypointNames : undefined,
    usedConnectors: usedConnectorSet.size > 0 ? [...usedConnectorSet] : undefined,
    verificationStatus,
    verificationNote,
    nodes: pathNodes,
    steps: turnSteps.map((s) => s.instruction),
    turnSteps,
  };
}
