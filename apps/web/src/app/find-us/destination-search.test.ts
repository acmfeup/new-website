import { expect, it } from "vitest";
import { searchDestinations } from "./destination-search";

it("matches prefixes and tolerates typos in campus names", function searchPlaces() {
  expect(searchDestinations("bibliotca")[0]?.name).toBe("Biblioteca");
  expect(searchDestinations("bar de mins")[0]?.name).toBe("Bar de Minas");
  expect(searchDestinations("  INESc  ")[0]?.name).toBe("INESC TEC");
  expect(searchDestinations("   ")).toEqual([]);
});
