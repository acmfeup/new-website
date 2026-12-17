import type { BuildingPlan } from "./types";

export const r: BuildingPlan = {
  building: "R",
  offset: 1,
  floors: {
    0: [
      ["11063", 286.55, 163.89, "entrance", "11064"],
      ["11064", 286.55, 156.55, "corridor", "11065", "11067"],
      ["11065", 290.09, 140.66, "corridor", "11066"],
      ["11066", 288.3, 137.54, "corridor", "11069"],
      ["11067", 285.82, 156.55, "roomDoor", "11068"],
      ["11068", 285.27, 159.27, "room"],
      ["11069", 287.99, 138.34, "roomDoor", "11070"],
      ["11070", 290.4, 135.93, "room"],
    ],
  },
};
