import {
  campusEdges,
  campusVertices,
  roomVertices,
  type VertexId,
} from "../../data/campus-graph";

const basementDistanceMultiplier = 1.35;
const floorChangeCost = 15;
const outdoorDistanceMultiplier = 1.25;

export function parseVertexId(value: string): VertexId | undefined {
  let id = value.trim().toUpperCase();
  const room = roomVertices.get(id);
  if (room) {
    return room;
  }
  if (/^\d{3}$/.test(id)) {
    id = `${id[0]}00${id.slice(1)}`;
  }
  if (/^\d{5}$/.test(id) && Object.hasOwn(campusVertices, id)) {
    return id;
  }
}

const neighbors = new Map<VertexId, Map<VertexId, number>>();
for (const id of Object.keys(campusVertices)) {
  neighbors.set(id, new Map());
}
for (const [from, to] of campusEdges) {
  const a = campusVertices[from];
  const b = campusVertices[to];
  let cost = Math.hypot(b.x - a.x, b.y - a.y);
  if (a.elevation === -1 && b.elevation === -1) {
    cost *= basementDistanceMultiplier;
  }
  if (
    (a.building === "Campus" || a.type === "outdoor") &&
    (b.building === "Campus" || b.type === "outdoor")
  ) {
    cost *= outdoorDistanceMultiplier;
  }
  cost += Math.abs(b.elevation - a.elevation) * floorChangeCost;
  neighbors.get(from)?.set(to, cost);
  neighbors.get(to)?.set(from, cost);
}

export function findShortestRoute(
  start: VertexId,
  destination: VertexId,
): VertexId[] {
  const distances = new Map<VertexId, number>([[start, 0]]);
  const previous = new Map<VertexId, VertexId>();
  const frontier = new Set([start]);

  while (frontier.size > 0) {
    let closest: VertexId | undefined;
    let bestDistance = Infinity;
    for (const id of frontier) {
      const distance = distances.get(id) ?? Infinity;
      if (distance < bestDistance) {
        closest = id;
        bestDistance = distance;
      }
    }

    if (closest === undefined) {
      break;
    }
    if (closest === destination) {
      const path: VertexId[] = [];
      for (
        let id: VertexId | undefined = destination;
        id !== undefined;
        id = previous.get(id)
      ) {
        path.push(id);
      }
      return path.reverse();
    }

    frontier.delete(closest);
    const adjacent = neighbors.get(closest);
    if (!adjacent) {
      continue;
    }
    for (const [neighbor, cost] of adjacent) {
      const candidate = bestDistance + cost;
      if (candidate < (distances.get(neighbor) ?? Infinity)) {
        distances.set(neighbor, candidate);
        previous.set(neighbor, closest);
        frontier.add(neighbor);
      }
    }
  }

  return [];
}

export function getFloorChanges(route: readonly VertexId[]) {
  return route.slice(1).flatMap((to, index) => {
    const from = route[index];
    const start = campusVertices[from];
    const end = campusVertices[to];
    if (start.elevation === end.elevation) {
      return [];
    }
    return [{ from, to, start, end }];
  });
}
