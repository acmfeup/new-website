import { readFileSync } from "node:fs";
import { expect, it } from "vitest";
import { campusEdges, campusVertices, roomVertices } from "./campus-graph";

const footprints: Record<string, number[]> = {
  A: [11],
  B: [22, 24, 27],
  C: [0],
  D: [12],
  E: [2],
  F: [3],
  G: [4],
  H: [7],
  I: [5],
  J: [9],
  K: [8],
  L: [6],
  M: [10],
  O: [21],
  Q: [18],
  R: [17],
  S: [13],
  T: [14],
  U: [15, 16],
  X: [1],
};

type Point = { x: number; y: number };

function readFootprints() {
  const svg = readFileSync(
    new URL("../../public/maps/feup-map.svg", import.meta.url),
    "utf8",
  );
  const group = svg
    .split('id="campus-building-footprints"')[1]
    .split("</g>")[0];
  const paths: Point[][] = [];
  for (const [, path] of group.matchAll(/<path d="([^"]+)"/g)) {
    const points: Point[] = [];
    for (const [, x, y] of path.matchAll(/([\d.]+),([\d.]+)/g)) {
      points.push({ x: Number(x), y: Number(y) });
    }
    paths.push(points);
  }
  return paths;
}
const polygons = readFootprints();

function contains(building: string, point: Point) {
  for (const index of footprints[building]) {
    const polygon = polygons[index];
    let inside = false;
    let last = polygon[polygon.length - 1];
    for (const next of polygon) {
      if (next.y > point.y !== last.y > point.y) {
        const x =
          last.x + ((point.y - last.y) * (next.x - last.x)) / (next.y - last.y);
        if (point.x < x) {
          inside = !inside;
        }
      }
      last = next;
    }
    if (inside) {
      return true;
    }
  }
  return false;
}

it("keeps vertices and indoor segments inside their mapped buildings", function checkGeometry() {
  const outside = new Set<string>();
  for (const [id, v] of Object.entries(campusVertices)) {
    if (footprints[v.building] && !contains(v.building, v)) {
      outside.add(id);
    }
  }
  for (const [from, to] of campusEdges) {
    const a = campusVertices[from];
    const b = campusVertices[to];
    if (
      a.building !== b.building ||
      !footprints[a.building] ||
      a.elevation !== b.elevation
    ) {
      continue;
    }
    const steps = Math.ceil(4 * Math.hypot(b.x - a.x, b.y - a.y));
    for (let step = 1; step < steps; step++) {
      const x = a.x + ((b.x - a.x) * step) / steps;
      const y = a.y + ((b.y - a.y) * step) / steps;
      if (!contains(a.building, { x, y })) {
        outside.add(`${from}-${to}`);
        break;
      }
    }
  }
  expect([...outside]).toEqual([]);
});

it("maps space codes to distinct interiors in the corresponding building", function codes() {
  expect(new Set(roomVertices.values()).size).toBe(roomVertices.size);
  for (const [code, id] of roomVertices) {
    const v = campusVertices[id];
    expect(v.building).toBe(code[0]);
    expect(["room", "restroom"]).toContain(v.type);
  }
});
