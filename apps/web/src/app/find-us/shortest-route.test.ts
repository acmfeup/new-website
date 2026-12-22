import { describe, expect, it } from "vitest";
import { campusEdges, campusVertices } from "../../data/campus-graph";
import {
  findShortestRoute,
  getFloorChanges,
  parseVertexId,
} from "./shortest-route";

describe("Campus navigation", function campus() {
  it("connects every point without duplicate edges or skipped levels", function connected() {
    const positions = new Set<string>();
    const links = new Map<string, Set<string>>();
    for (const [id, v] of Object.entries(campusVertices)) {
      expect(id).toMatch(/^\d{5}$/);
      expect(id[0]).toBe(String((v.elevation + 10) % 10));
      positions.add(`${v.elevation}/${v.x}/${v.y}`);
      links.set(id, new Set());
    }
    expect(positions.size).toBe(links.size);
    for (const [a, b, type] of campusEdges) {
      if (type === "elevator") {
        expect(campusVertices[a].x).toBe(campusVertices[b].x);
        expect(campusVertices[a].y).toBe(campusVertices[b].y);
      }
      expect(a).not.toBe(b);
      expect(links.get(a)?.has(b)).toBe(false);
      expect(
        Math.abs(campusVertices[a].elevation - campusVertices[b].elevation),
      ).toBeLessThanOrEqual(1);
      links.get(a)?.add(b);
      links.get(b)?.add(a);
    }
    const seen = new Set(["90001"]);
    for (const id of seen) {
      for (const next of links.get(id) || []) {
        seen.add(next);
      }
    }
    expect(seen.size).toBe(links.size);
    for (const [id, v] of Object.entries(campusVertices)) {
      if (v.type !== "room" && v.type !== "restroom") {
        continue;
      }
      const neighbors = Array.from(links.get(id) || []);
      expect(neighbors).toHaveLength(1);
      const door = campusVertices[neighbors[0]];
      expect(door.type).toBe(`${v.type}Door`);
      expect(door.building).toBe(v.building);
      expect(door.floor).toBe(v.floor);
      expect(links.get(neighbors[0])?.size).toBeGreaterThanOrEqual(2);
    }
  });
  it("separates local floors from changes of elevation", function floors() {
    expect(campusVertices["10018"]).toMatchObject({
      building: "J",
      floor: 0,
      elevation: 1,
    });
    expect(campusVertices["40001"]).toMatchObject({
      building: "J",
      floor: 3,
      elevation: 4,
    });
    expect(getFloorChanges(findShortestRoute("10019", "10018"))).toHaveLength(
      0,
    );
    expect(getFloorChanges(findShortestRoute("10018", "40001"))).toHaveLength(
      3,
    );
  });
  it("keeps the first floor corridor and avoids a basement detour", function routes() {
    const route = findShortestRoute("30001", "10013");
    expect(getFloorChanges(route)).toHaveLength(2);
    expect(route.slice(route.indexOf("10001"))).toEqual([
      "10001",
      "10002",
      "10003",
      "10004",
      "10005",
      "10006",
      "10007",
      "10008",
      "10009",
      "10010",
      "10013",
    ]);
    expect(findShortestRoute("90001", "10019")).toContain("00007");
  });
  it("routes between J and K via the outdoor paths", function buildings() {
    const start = parseVertexId(" j101 ");
    const end = parseVertexId("k001");
    if (!start || !end) {
      throw new Error("Missing room code");
    }
    const route = findShortestRoute(start, end);
    expect(getFloorChanges(route)).toHaveLength(1);
    expect(route).toContain("17003");
    expect(route).toContain("17001");
    expect(route).not.toContain("10016");
  });
  it("prefers the parallel interior corridor to B201", function interior() {
    const route = findShortestRoute("90014", "22082");
    expect(route).toContain("00011");
    expect(route).toContain("00014");
    expect(route).not.toContain("00015");
    expect(route.at(-1)).toBe("22082");
    expect(getFloorChanges(route)).toHaveLength(3);
  });
  it("supports previous IDs and rejects unknown points", function ids() {
    expect(parseVertexId("901")).toBe("90001");
    expect(parseVertexId(" 00001 ")).toBe("00001");
    expect(parseVertexId("99999")).toBeUndefined();
  });
});
