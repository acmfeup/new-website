import { a } from "./campus/a";
import { b } from "./campus/b";
import { c } from "./campus/c";
import { campus } from "./campus/campus";
import { d } from "./campus/d";
import { e } from "./campus/e";
import { f } from "./campus/f";
import { g } from "./campus/g";
import { h } from "./campus/h";
import { i } from "./campus/i";
import { j } from "./campus/j";
import { k } from "./campus/k";
import { l } from "./campus/l";
import { m } from "./campus/m";
import { n } from "./campus/n";
import { o } from "./campus/o";
import { q } from "./campus/q";
import { r } from "./campus/r";
import { s } from "./campus/s";
import { t } from "./campus/t";
import type { BuildingPlan, CampusVertex, VertexId } from "./campus/types";
import { u } from "./campus/u";
import { x } from "./campus/x";

export type { CampusVertex, VertexId, VertexType } from "./campus/types";
export { vertexTypes } from "./campus/types";

const plans: BuildingPlan[] = [
  a,
  b,
  c,
  campus,
  d,
  e,
  f,
  g,
  h,
  i,
  j,
  k,
  l,
  m,
  n,
  o,
  q,
  r,
  s,
  t,
  u,
  x,
  {
    building: "Cantina",
    offset: -1,
    floors: { 0: [["98720", 378, 481, "entrance"]] },
  },
  {
    building: "Pavilhão",
    offset: -1,
    floors: { 0: [["98721", 505, 417, "entrance"]] },
  },
];
export const campusVertices: Record<VertexId, CampusVertex> = {};
export const roomVertices = new Map<string, VertexId>();
export const campusBuildings: string[] = [];
export const campusEdges: CampusEdge[] = [];
export type CampusEdge = [
  from: VertexId,
  to: VertexId,
  type: ReturnType<typeof edgeType>,
];

function edgeType(start: CampusVertex, end: CampusVertex) {
  if (start.elevation !== end.elevation) {
    if (start.type === "elevator" && end.type === "elevator") {
      return "elevator";
    }
    if (start.type === "stairs" && end.type === "stairs") {
      return "stairs";
    }
    return "levelChange";
  }
  if (start.type === "outdoor" || end.type === "outdoor") {
    return "outdoor";
  }
  if (start.type === "entrance" || end.type === "entrance") {
    return "entrance";
  }
  if (start.type.endsWith("Door") || end.type.endsWith("Door")) {
    return "door";
  }
  return "corridor";
}

for (const { building, offset, floors } of plans) {
  campusBuildings.push(building);
  for (const [localFloor, points] of Object.entries(floors)) {
    const floor = Number(localFloor);
    for (const [id, x, y, type] of points) {
      if (Object.hasOwn(campusVertices, id)) {
        throw new Error(`Duplicate vertex ${id}`);
      }
      campusVertices[id] = {
        building,
        floor,
        elevation: floor + offset,
        x,
        y,
        type,
        estimated: Number(id.slice(1)) > 100,
      };
    }
  }
}
for (const { floors, rooms } of plans) {
  if (rooms) {
    for (const [code, id] of Object.entries(rooms)) {
      campusVertices[id].code = code;
      roomVertices.set(code, id);
    }
  }
  for (const points of Object.values(floors)) {
    for (const [from, , , , ...neighbors] of points) {
      for (const to of neighbors) {
        campusEdges.push([
          from,
          to,
          edgeType(campusVertices[from], campusVertices[to]),
        ]);
      }
    }
  }
}
