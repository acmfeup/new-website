import { memo } from "react";
import {
  campusEdges,
  campusVertices,
  type VertexId,
} from "@/data/campus-graph";
import { type GraphFilters, typeColors } from "./graph-controls";
import { getFloorChanges } from "./shortest-route";

export const floorColors = {
  [-1]: "#1d4ed8",
  0: "#047857",
  1: "#7e22ce",
  2: "#b45309",
  3: "#be123c",
  4: "var(--accent)",
  5: "var(--color-teal-700)",
  6: "var(--color-pink-600)",
  7: "var(--color-indigo-800)",
};
export const campusFloors = [-1, 0, 1, 2, 3, 4, 5, 6, 7] as const;
export type CampusFloor = (typeof campusFloors)[number];
const ghostOpacity = 0.25;

export const CampusMapLayers = memo(function CampusMapLayers({
  filters,
  selected,
  route,
  ghostEnabled,
  selectedFloors,
  graphScale,
}: {
  route: readonly VertexId[];
  ghostEnabled: boolean;
  selectedFloors: readonly CampusFloor[];
  graphScale: number;
  filters: GraphFilters;
  selected?: string;
}) {
  const visible = new Map<string, boolean>();
  let normal = "",
    ghost = "";
  if (selectedFloors.length > 0 || ghostEnabled) {
    for (const [id, v] of Object.entries(campusVertices)) {
      if (filters.building && v.building !== filters.building) {
        continue;
      }
      if (
        (!filters.showEstimates && v.estimated) ||
        filters.hidden.includes(v.type)
      ) {
        continue;
      }
      const active = selectedFloors.includes(v.elevation as CampusFloor);
      if (active || ghostEnabled) {
        visible.set(id, active);
      }
    }
    for (const [from, to] of campusEdges) {
      if (!visible.has(from) || !visible.has(to)) {
        continue;
      }
      const a = campusVertices[from],
        b = campusVertices[to];
      const segment = `M${a.x} ${a.y}L${b.x} ${b.y}`;
      if (visible.get(from) && visible.get(to)) {
        normal += segment;
      } else {
        ghost += segment;
      }
    }
  }
  function marker(id: string, active: boolean) {
    const v = campusVertices[id];
    let color = floorColors[v.elevation as CampusFloor];
    if (filters.byType) {
      color = typeColors[v.type];
    }
    let radius = 2.3;
    if (filters.showIds) {
      radius = 5;
    }
    let opacity = ghostOpacity;
    if (active) {
      opacity = 1;
    }
    return (
      <g
        key={id}
        data-vertex={id}
        className="cursor-pointer"
        transform={`translate(${v.x} ${v.y}) scale(${graphScale})`}
        opacity={opacity}
      >
        <title>
          {id} · {v.building} · Floor {v.floor} · {v.type} {v.code}
        </title>
        {selected === id && (
          <circle r={radius + 1.6} className="fill-none stroke-red-600" />
        )}
        <circle
          r={radius}
          fill={color}
          className="stroke-white"
          strokeWidth={0.55}
        />
        {filters.showIds && (
          <text
            textAnchor="middle"
            dominantBaseline="central"
            className="fill-white text-[3px] font-semibold"
          >
            {id}
          </text>
        )}
      </g>
    );
  }
  const activePoints = [],
    ghostPoints = [];
  for (const [id, active] of visible) {
    if (active) {
      activePoints.push(marker(id, true));
    } else {
      ghostPoints.push(marker(id, false));
    }
  }
  return (
    <>
      <image
        href="/maps/feup-map.svg"
        x={-505}
        y={-54}
        width={1640}
        height={636}
      />

      <g
        className="pointer-events-none fill-foreground stroke-background text-[7px] font-semibold"
        strokeWidth={2}
        paintOrder="stroke"
        textAnchor="middle"
      >
        <text x={395} y={45}>
          INESC TEC
        </text>
        <text x={463} y={31}>
          INEGI
        </text>
        <text x={266} y={496}>
          AEFEUP
        </text>
        <text x={404} y={475}>
          Cantina
        </text>
        <text x={522} y={431}>
          Pavilhão
        </text>
      </g>
      <g className="fill-none stroke-blue-600" strokeWidth={graphScale}>
        <path d={ghost} opacity={ghostOpacity} />
        <path d={normal} />
      </g>
      {ghostPoints}
      <g pointerEvents="none">
        {route.length > 1 && (
          <polyline
            points={route
              .map(function routePoint(id) {
                const { x, y } = campusVertices[id];
                return `${x},${y}`;
              })
              .join(" ")}
            className="fill-none stroke-red-600"
            strokeWidth={3 * graphScale}
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        )}
        {getFloorChanges(route).map(({ from, to, start, end }) => (
          <g
            key={`${from}-${to}`}
            transform={`translate(${(start.x + end.x) / 2} ${(start.y + end.y) / 2}) scale(${graphScale})`}
          >
            <title>{`${start.building} floor ${start.floor} to ${end.building} floor ${end.floor}`}</title>
            <path
              d="M0 -6 L6 0 L0 6 L-6 0 Z"
              className="fill-background stroke-red-600"
              strokeWidth={1.5}
            />
          </g>
        ))}
      </g>
      {activePoints}
    </>
  );
});
