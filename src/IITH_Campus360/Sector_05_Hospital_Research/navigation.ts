import { SECTOR_05_WALK_GRAPH } from './sector05Data';
import type { WalkNode } from './types';

export interface RouteResult {
  found: boolean;
  nodes: WalkNode[];
  distanceM: number;
  message: string;
  restricted?: boolean;
}

/**
 * Pure client-side A* pathfinding over the verified Sector 05 pedestrian graph.
 * Explicitly blocks ambulance-only emergency lanes, high-voltage substation yards,
 * and returns explicit unavailable states for restricted/unverified targets.
 */
export function findSector05Route(fromId: string, toId: string): RouteResult {
  const nodeMap = new Map<string, WalkNode>();
  SECTOR_05_WALK_GRAPH.nodes.forEach((n) => nodeMap.set(n.id, n));

  const start = nodeMap.get(fromId);
  const goal = nodeMap.get(toId);
  if (!start || !goal) {
    return {
      found: false,
      nodes: [],
      distanceM: 0,
      message: 'Selected origin or destination entrance is not yet verified.',
    };
  }
  if (fromId === toId) {
    return {
      found: true,
      nodes: [start],
      distanceM: 0,
      message: `Already at ${start.label}.`,
    };
  }
  if (start.restricted || goal.restricted) {
    return {
      found: false,
      nodes: [],
      distanceM: 0,
      restricted: true,
      message: `Restricted area: ${goal.restricted ? goal.label : start.label} is closed to ordinary pedestrian routing.`,
    };
  }

  // Build undirected adjacency list excluding restricted edges
  const adj = new Map<string, Array<{ to: string; cost: number }>>();
  SECTOR_05_WALK_GRAPH.nodes.forEach((n) => adj.set(n.id, []));

  SECTOR_05_WALK_GRAPH.edges.forEach((edge) => {
    if (edge.restricted) return;
    const a = nodeMap.get(edge.from);
    const b = nodeMap.get(edge.to);
    if (!a || !b || a.restricted || b.restricted) return;
    const cost = Math.hypot(b.x - a.x, b.z - a.z);
    adj.get(a.id)?.push({ to: b.id, cost });
    adj.get(b.id)?.push({ to: a.id, cost });
  });

  const heuristic = (id: string) => {
    const n = nodeMap.get(id)!;
    return Math.hypot(goal.x - n.x, goal.z - n.z);
  };

  const openSet = new Set<string>([fromId]);
  const cameFrom = new Map<string, string>();
  const gScore = new Map<string, number>([[fromId, 0]]);
  const fScore = new Map<string, number>([[fromId, heuristic(fromId)]]);

  while (openSet.size > 0) {
    let current = '';
    let bestF = Infinity;
    openSet.forEach((id) => {
      const f = fScore.get(id) ?? Infinity;
      if (f < bestF) {
        bestF = f;
        current = id;
      }
    });

    if (current === toId) {
      const path: WalkNode[] = [];
      let curr: string | undefined = current;
      while (curr) {
        path.unshift(nodeMap.get(curr)!);
        curr = cameFrom.get(curr);
      }
      const dist = Math.round(gScore.get(toId) ?? 0);
      return {
        found: true,
        nodes: path,
        distanceM: dist,
        message: `Verified pedestrian route: ${dist} m (${Math.max(1, Math.round(dist / 78))} min walk).`,
      };
    }

    openSet.delete(current);
    const neighbors = adj.get(current) ?? [];
    neighbors.forEach(({ to, cost }) => {
      const tentativeG = (gScore.get(current) ?? Infinity) + cost;
      if (tentativeG < (gScore.get(to) ?? Infinity)) {
        cameFrom.set(to, current);
        gScore.set(to, tentativeG);
        fScore.set(to, tentativeG + heuristic(to));
        openSet.add(to);
      }
    });
  }

  return {
    found: false,
    nodes: [],
    distanceM: 0,
    message: 'No safe public pedestrian route connects these two entrances.',
  };
}
