import MiniSearch from "minisearch";
import { roomVertices } from "../../data/campus-graph";
import { campusPlaces, type Destination } from "../../data/campus-places";
import { parseVertexId } from "./shortest-route";

const destinations: Destination[] = [...campusPlaces];
for (const [name, vertex] of roomVertices) {
  destinations.push({ name, vertex, aliases: [] });
}

function normalize(value: string) {
  return value
    .normalize("NFD")
    .replace(/\p{M}/gu, "")
    .toLowerCase()
    .trim()
    .replace(/\s+/g, " ")
    .replace(/^(?:sala|room) (?=[a-z] ?-?\d)/, "")
    .replace(/^([a-z]) ?(-?\d+[a-z]?)$/, "$1$2");
}

const index = new MiniSearch<Destination>({
  idField: "name",
  fields: ["name", "aliases"],
  extractField: function extract(destination, field) {
    if (field === "aliases") {
      return destination.aliases.join(" ");
    }
    return destination.name;
  },
  processTerm: normalize,
  searchOptions: {
    boost: { name: 2 },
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

index.addAll(destinations);

const destinationsByName = new Map(
  destinations.map(function entry(destination) {
    return [destination.name, destination] as const;
  }),
);

const exactMatches = new Map<string, Destination | undefined>();
for (const destination of destinations) {
  for (const phrase of [destination.name, ...destination.aliases]) {
    const key = normalize(phrase);
    if (exactMatches.has(key)) {
      exactMatches.set(key, undefined);
    } else {
      exactMatches.set(key, destination);
    }
  }
}

export function resolveEndpoint(input: string) {
  const match = exactMatches.get(normalize(input));
  if (match) {
    return match.vertex;
  }
  return parseVertexId(input);
}

export function searchDestinations(input: string) {
  const query = normalize(input);
  if (!query) {
    return [];
  }
  const exact = exactMatches.get(query);
  if (/^[a-z]-?\d+[a-z]?$/.test(query)) {
    if (exact) {
      return [exact];
    }
    return destinations.filter(function codePrefix(place) {
      return place.name.toLowerCase().startsWith(query);
    });
  }
  const matches = [];
  if (exact) {
    matches.push(exact);
  }
  for (const result of index.search(query)) {
    const destination = destinationsByName.get(result.id);
    if (destination && destination !== exact) {
      matches.push(destination);
    }
  }
  return matches;
}
