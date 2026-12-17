import { a } from "./campus/a";
import { b } from "./campus/b";
import { c } from "./campus/c";
import { d } from "./campus/d";
import { g } from "./campus/g";
import { j } from "./campus/j";
import { k } from "./campus/k";
import { outdoorVertices } from "./campus/outdoor";
import { pavilionVertices } from "./campus/pavilions-b";

export type VertexId = string;
export type CampusEdge = readonly [VertexId, VertexId, weight?: number];

export const campusVertices: Record<
  VertexId,
  { x: number; y: number; floor: -1 | 0 | 1 | 2 | 3 | 4 | 5 | 6 | 7 }
> = {
  ...outdoorVertices,
  ...pavilionVertices,
  "17001": { x: 430.45, y: 137, floor: 1 },
  "17002": { x: 408, y: 137, floor: 1 },
  "17003": { x: 396, y: 181.7, floor: 1 },
  "11079": { x: 402, y: 141, floor: 1 },
};

function currentVertexId(id: VertexId): VertexId {
  if (id.length === 5 && id.slice(1, 3) === "00") {
    const legacy = id[0] + id.slice(3);
    if (Object.hasOwn(campusVertices, legacy)) {
      return legacy;
    }
  }
  return id;
}

const indoorEdges: CampusEdge[] = [];
for (const plan of [a, b, c, d, g, j, k]) {
  for (const [floor, points] of Object.entries(plan.floors)) {
    const elevation = Number(floor) + plan.offset;
    if (
      elevation !== -1 &&
      elevation !== 0 &&
      elevation !== 1 &&
      elevation !== 2 &&
      elevation !== 3 &&
      elevation !== 4 &&
      elevation !== 5 &&
      elevation !== 6 &&
      elevation !== 7
    ) {
      throw new Error("Unsupported campus elevation");
    }
    for (const [id, x, y, , ...neighbors] of points) {
      const vertex = currentVertexId(id);
      campusVertices[vertex] = { x, y, floor: elevation };
      for (const neighbor of neighbors) {
        indoorEdges.push([vertex, currentVertexId(neighbor)]);
      }
    }
  }
}

const existingEdges: readonly CampusEdge[] = [
  ["902", "903"],
  ["917", "903"],
  ["904", "903"],
  ["904", "003"],
  ["917", "915"],
  ["915", "913"],
  ["915", "914"],
  ["913", "912"],
  ["912", "906"],
  ["906", "907"],
  ["906", "905"],
  ["905", "901"],
  ["901", "902"],
  ["917", "916"],
  ["916", "915"],
  ["914", "913"],
  ["912", "910"],
  ["912", "908"],
  ["912", "909"],
  ["908", "909"],
  ["910", "909"],
  ["909", "911"],
  ["906", "908"],
  ["908", "006"],
  ["906", "007"],
  ["007", "010"],
  ["010", "015"],
  ["907", "003"],
  ["003", "004"],
  ["004", "005"],
  ["007", "005"],
  ["005", "011"],
  ["011", "014"],
  ["014", "016"],
  ["016", "015"],
  ["016", "018"],
  ["016", "017"],
  ["018", "019"],
  ["019", "022"],
  ["018", "017"],
  ["015", "013"],
  ["910", "008"],
  ["006", "007"],
  ["006", "008"],
  ["008", "009"],
  ["009", "012"],
  ["010", "009"],
  ["012", "013"],
  ["012", "120"],
  ["013", "020"],
  ["020", "021"],
  ["020", "119"],
  ["021", "112"],
  ["112", "110"],
  ["110", "023"],
  ["110", "111"],
  ["023", "022"],
  ["112", "113"],
  ["113", "114"],
  ["114", "117"],
  ["117", "17003"],
  ["17003", "119"],
  ["17003", "15001"],
  ["119", "120"],
  ["120", "121"],
  ["121", "116"],
  ["116", "115"],
  ["116", "17001"],
  ["17001", "117"],
  ["17001", "17002"],
  ["17002", "11079"],
  ["11079", "11080"],
  ["115", "114"],
  ["113", "111"],
  ["913", "002"],
  ["002", "001"],
  ["002", "120"],
  ["101", "102"],
  ["102", "103"],
  ["103", "104"],
  ["104", "105"],
  ["105", "106"],
  ["106", "107"],
  ["107", "108"],
  ["108", "109"],
  ["109", "110"],
  ["110", "113"],
  ["101", "004"],
  ["102", "005"],
  ["011", "103"],
  ["104", "014"],
  ["019", "105"],
  ["022", "106"],
  ["201", "202"],
  ["202", "203"],
  ["203", "204"],
  ["205", "206"],
  ["101", "201"],
  ["102", "202"],
  ["103", "203"],
  ["104", "204"],
  ["105", "205"],
  ["106", "206"],
  ["301", "302"],
  ["302", "303"],
  ["303", "304"],
  ["305", "306"],
  ["201", "301"],
  ["202", "302"],
  ["203", "303"],
  ["204", "304"],
  ["205", "305"],
  ["206", "306"],
  ["903", "90450"],
  ["917", "90448"],
  ["015", "016"],
  ["111", "19001"],
] as const satisfies readonly CampusEdge[];

const edgeKeys = new Set<string>();
export const campusEdges: CampusEdge[] = [];
for (const edge of [...indoorEdges, ...existingEdges]) {
  const key = [edge[0], edge[1]].sort().join("-");
  if (!edgeKeys.has(key)) {
    campusEdges.push(edge);
    edgeKeys.add(key);
  }
}
