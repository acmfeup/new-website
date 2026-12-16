export const vertexTypes = [
  "outdoor",
  "entrance",
  "corridor",
  "intersection",
  "stairs",
  "elevator",
  "roomDoor",
  "room",
  "restroomDoor",
  "restroom",
] as const;
export type VertexType = (typeof vertexTypes)[number];
export type VertexId = string;
type PlanPoint = [
  id: VertexId,
  x: number,
  y: number,
  type: VertexType,
  ...connections: VertexId[],
];
export type BuildingPlan = {
  building: string;
  offset: number;
  rooms?: Record<string, VertexId>;
  floors: Record<number, PlanPoint[]>;
};
export type CampusVertex = {
  building: string;
  floor: number;
  elevation: number;
  x: number;
  y: number;
  type: VertexType;
  estimated: boolean;
  code?: string;
};
