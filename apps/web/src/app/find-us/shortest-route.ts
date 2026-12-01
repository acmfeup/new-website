import {
  type CampusEdge,
  campusEdges,
  campusVertices,
  type VertexId,
} from "@/data/campus-graph";

export function parseVertexId(value: string): VertexId | undefined {
  const id = value.trim();
  if (/^[1-9]\d*$/.test(id) && Object.hasOwn(campusVertices, id)) {
    return Number(id) as VertexId;
  }
}

export function findShortestRoute(
  start: VertexId,
  destination: VertexId,
): VertexId[] {
  const edges: readonly CampusEdge[] = campusEdges;
  const distances = new Map<VertexId, number>([[start, 0]]);
  const previous = new Map<VertexId, VertexId>();
  const unvisited = new Set(
    Object.keys(campusVertices).map(Number) as VertexId[],
  );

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

    if (closest === undefined) break;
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
      if (to === closest) neighbor = from;
      else if (from !== closest) continue;
      if (!unvisited.has(neighbor)) continue;

      const a = campusVertices[closest];
      const b = campusVertices[neighbor];
      const candidate =
        bestDistance + (weight ?? Math.hypot(b.x - a.x, b.y - a.y));
      if (candidate < (distances.get(neighbor) ?? Infinity)) {
        distances.set(neighbor, candidate);
        previous.set(neighbor, closest);
      }
    }
  }

  return [];
}
