import { expect, it } from "vitest";
import { campusVertices, roomVertices } from "../../data/campus-graph";
import { campusPlaces } from "../../data/campus-places";
import { resolveEndpoint, searchDestinations } from "./destination-search";
import { findShortestRoute } from "./shortest-route";

it("matches room prefixes without mixing floors", function searchRooms() {
  expect(
    searchDestinations("B20").map(function name(room) {
      return room.name;
    }),
  ).toEqual(["B201", "B202", "B203", "B204", "B205", "B206", "B207", "B208"]);
  expect(searchDestinations("b 201")[0]?.name).toBe("B201");
  expect(searchDestinations("B209")).toEqual([]);
  expect(resolveEndpoint("sala b 201")).toBe("22082");
  expect(resolveEndpoint("room b -102")).toBe("92028");
  expect(resolveEndpoint("901")).toBe("90001");
  for (const [code, id] of roomVertices) {
    expect(searchDestinations(code)[0]?.vertex).toBe(id);
    expect(resolveEndpoint(code)).toBe(id);
  }
});

it("routes to rooms on their local floors", function roomRoutes() {
  const examples = new Map([
    ["A301", 3],
    ["C620", 6],
    ["E101C", 1],
    ["F205", 2],
    ["G110B", 1],
    ["H103", 1],
    ["I-101", -1],
    ["L202D", 2],
    ["M310", 3],
    ["O001", 0],
    ["R101A", 1],
    ["S1 1.6", 1],
    ["S2 103", 1],
    ["X107", 1],
  ]);
  for (const [code, floor] of examples) {
    const id = resolveEndpoint(code);
    if (!id) {
      throw new Error(`Missing room ${code}`);
    }
    expect(campusVertices[id].floor).toBe(floor);
    expect(findShortestRoute("22082", id).at(-1)).toBe(id);
  }
});

it("ranks Portuguese and English aliases and tolerates typos", function searchPlaces() {
  expect(searchDestinations("bibliotca")[0]?.name).toBe("Biblioteca");
  expect(searchDestinations("sala do acm")[0]?.name).toBe("ACM Room");
  expect(searchDestinations("bar de mins")[0]?.name).toBe("Bar de Minas");
  expect(searchDestinations("inesctec")[0]?.name).toBe("INESC TEC");
  expect(searchDestinations("servicos academicos")[0]?.name).toBe("Secretaria");
  expect(resolveEndpoint("student union")).toBe("90474");
  expect(resolveEndpoint("canteen")).toBe("98720");
  expect(resolveEndpoint("frei vicente")).toBeUndefined();
});

it("routes to and from every named place", function routes() {
  for (const place of campusPlaces) {
    expect(resolveEndpoint(place.name)).toBe(place.vertex);
    expect(findShortestRoute("22082", place.vertex).at(-1)).toBe(place.vertex);
    expect(findShortestRoute(place.vertex, "22082").at(-1)).toBe("22082");
  }
});
