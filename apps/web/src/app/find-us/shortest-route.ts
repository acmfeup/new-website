import {
  type CampusEdge,
  campusEdges,
  campusVertices,
  type VertexId,
} from "@/data/campus-graph";

const basementDistanceMultiplier = 1.3;
const floorChangeCost = 15;

export function parseVertexId(value: string): VertexId | undefined {
  const id = value.trim();
  if (/^\d{3}(\d{2})?$/.test(id) && Object.hasOwn(campusVertices, id)) {
    return id as VertexId;
  }
}

export function findShortestRoute(
  start: VertexId,
  destination: VertexId,
): VertexId[] {
  const edges: readonly CampusEdge[] = campusEdges;
  const distances = new Map<VertexId, number>([[start, 0]]);
  const previous = new Map<VertexId, VertexId>();
  const unvisited = new Set(Object.keys(campusVertices) as VertexId[]);

  while (unvisited.size > 0) {
    let closest: VertexId | undefined;
    let bestDistance = Infinity;
    for (const id of unvisited) {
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

    unvisited.delete(closest);
    for (const [from, to, weight] of edges) {
      let neighbor = to;
      if (to === closest) {
        neighbor = from;
      } else if (from !== closest) {
        continue;
      }
      if (!unvisited.has(neighbor)) {
        continue;
      }

      const a = campusVertices[closest];
      const b = campusVertices[neighbor];
      let distance = Math.hypot(b.x - a.x, b.y - a.y);
      if (a.floor === -1 && b.floor === -1) {
        distance *= basementDistanceMultiplier;
      }
      const verticalCost = Math.abs(b.floor - a.floor) * floorChangeCost;
      const candidate = bestDistance + (weight ?? distance) + verticalCost;
      if (candidate < (distances.get(neighbor) ?? Infinity)) {
        distances.set(neighbor, candidate);
        previous.set(neighbor, closest);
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
    if (start.floor === end.floor) {
      return [];
    }
    return [{ from, to, start, end }];
  });
}
