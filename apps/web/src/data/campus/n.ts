import type { BuildingPlan } from "./types";

export const n: BuildingPlan = {
  building: "N",
  offset: 0,
  floors: {
    0: [
      ["00811", 458.54, 295.81, "corridor", "00812"],
      ["00812", 458.54, 268.56, "intersection", "00813", "00815"],
      ["00813", 485.24, 268.56, "corridor", "00814"],
      ["00814", 485.24, 299.93, "corridor"],
      ["00815", 458.54, 265.55, "entrance"],
    ],
  },
};
