import MiniSearch from "minisearch";
import { campusPlaces, type Destination } from "../../data/campus-places";

function normalize(value: string) {
  return value
    .normalize("NFD")
    .replace(/\p{M}/gu, "")
    .toLowerCase()
    .trim()
    .replace(/\s+/g, " ");
}

const index = new MiniSearch<Destination>({
  idField: "name",
  fields: ["name"],
  processTerm: normalize,
  searchOptions: {
    combineWith: "AND",
    prefix: true,
    fuzzy: function allowTypo(term) {
      if (/^[a-z]{4,}$/.test(term)) {
        return 1;
      }
      return false;
    },
  },
});

index.addAll(campusPlaces);

const destinationsByName = new Map(
  campusPlaces.map(function entry(destination) {
    return [destination.name, destination] as const;
  }),
);

export function searchDestinations(input: string) {
  const query = normalize(input);
  if (!query) {
    return [];
  }
  const matches = [];
  for (const result of index.search(query)) {
    const destination = destinationsByName.get(result.id);
    if (destination) {
      matches.push(destination);
    }
  }
  return matches;
}
