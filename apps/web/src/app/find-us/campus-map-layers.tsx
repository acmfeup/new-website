import {
  campusEdges,
  campusVertices,
  type VertexId,
} from "@/data/campus-graph";
import { getFloorChanges } from "./shortest-route";

export const floorColors: Record<number, string> = {
  [-1]: "#1d4ed8",
  0: "#047857",
  1: "#7e22ce",
  2: "#b45309",
  3: "#be123c",
  4: "var(--accent)",
  5: "#0f766e",
  6: "#be185d",
  7: "#4338ca",
};
export const campusFloors = [-1, 0, 1, 2, 3, 4, 5, 6, 7] as const;
export type CampusFloor = (typeof campusFloors)[number];
const ghostOpacity = 0.25;

export function CampusMapLayers({
  route,
  ghostEnabled,
  selectedFloors,
  graphScale,
}: {
  route: readonly VertexId[];
  ghostEnabled: boolean;
  selectedFloors: readonly CampusFloor[];
  graphScale: number;
}) {
  return (
    <>
      <image
        href="/maps/feup-map.svg"
        x={-505}
        y={-54}
        width={1640}
        height={636}
      />
      <g>
        <title>Campus navigation graph</title>
        {campusEdges.map(function renderEdge([from, to]) {
          const start = campusVertices[from];
          const end = campusVertices[to];

          const selected =
            selectedFloors.some((floor) => floor === start.elevation) &&
            selectedFloors.some((floor) => floor === end.elevation);

          if (!selected && !ghostEnabled) {
            return null;
          }

          return (
            <line
              key={`${from}-${to}`}
              x1={start.x}
              y1={start.y}
              x2={end.x}
              y2={end.y}
              className="stroke-blue-600"
              strokeWidth={1.5 * graphScale}
              opacity={selected ? 1 : ghostOpacity}
            />
          );
        })}
        {route.length > 1 && (
          <polyline
            points={route
              .map(function routePoint(id) {
                const { x, y } = campusVertices[id];
                return `${x},${y}`;
              })
              .join(" ")}
            className="fill-none stroke-red-600"
            strokeWidth="3"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        )}
        {getFloorChanges(route).map(({ from, to, start, end }) => (
          <g
            key={`${from}-${to}`}
            transform={`translate(${(start.x + end.x) / 2} ${(start.y + end.y) / 2})`}
          >
            <title>{`Level ${start.elevation} to ${end.elevation}`}</title>
            <path
              d="M0 -6 L6 0 L0 6 L-6 0 Z"
              className="fill-background stroke-red-600"
              strokeWidth="2"
            />
          </g>
        ))}
        {Object.entries(campusVertices).map(function renderVertex([
          id,
          { x, y, elevation },
        ]) {
          const selected = selectedFloors.some((floor) => floor === elevation);

          if (!selected && !ghostEnabled) {
            return null;
          }

          return (
            <g
              key={id}
              transform={`translate(${x} ${y}) scale(${graphScale})`}
              opacity={selected ? 1 : ghostOpacity}
            >
              <circle
                r="4.5"
                fill={floorColors[elevation]}
                className="stroke-white"
              />
              <text
                textAnchor="middle"
                dominantBaseline="central"
                className="fill-white text-[6px] font-semibold"
              >
                {id}
              </text>
            </g>
          );
        })}
      </g>
    </>
  );
}
