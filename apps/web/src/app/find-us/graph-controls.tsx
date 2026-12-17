import {
  campusBuildings,
  campusVertices,
  type VertexType,
  vertexTypes,
} from "@/data/campus-graph";

export const typeColors: Record<VertexType, string> = {
  outdoor: "var(--color-slate-600)",
  entrance: "var(--color-emerald-700)",
  corridor: "var(--color-blue-600)",
  intersection: "var(--color-indigo-800)",
  stairs: "var(--color-orange-600)",
  elevator: "var(--color-purple-600)",
  roomDoor: "var(--color-amber-600)",
  room: "var(--color-teal-700)",
  restroomDoor: "var(--color-pink-600)",
  restroom: "var(--color-rose-800)",
};
const labels: Record<VertexType, string> = {
  outdoor: "Outside",
  entrance: "Entrance",
  corridor: "Corridor",
  intersection: "Junction",
  stairs: "Stairs",
  elevator: "Lift",
  roomDoor: "Room door",
  room: "Room",
  restroomDoor: "WC door",
  restroom: "WC",
};
export type GraphFilters = {
  building: string;
  hidden: VertexType[];
  showIds: boolean;
  byType: boolean;
  showEstimates: boolean;
};
export const initialFilters: GraphFilters = {
  building: "",
  hidden: [],
  showIds: false,
  byType: true,
  showEstimates: true,
};
export function GraphControls({
  filters,
  update,
  selected,
}: {
  filters: GraphFilters;
  update: (value: GraphFilters) => void;
  selected?: string;
}) {
  function toggle(type: VertexType) {
    let hidden = [...filters.hidden, type];
    if (filters.hidden.includes(type)) {
      hidden = filters.hidden.filter(function keep(other) {
        return other !== type;
      });
    }
    update({ ...filters, hidden });
  }
  function toggleTypes() {
    let hidden: VertexType[] = [];
    if (filters.hidden.length === 0) {
      hidden = [...vertexTypes];
    }
    update({ ...filters, hidden });
  }
  function details() {
    if (!selected) {
      return null;
    }
    const vertex = campusVertices[selected];
    return (
      <output className="block rounded border px-2 py-1 text-xs">
        <strong>
          {selected} · {labels[vertex.type]} {vertex.code}
        </strong>
        <div>
          {vertex.building} · Floor {vertex.floor} · Level {vertex.elevation}
        </div>
        {vertex.estimated && <div>Estimated position</div>}
      </output>
    );
  }
  return (
    <>
      {details()}
      <details className="text-xs">
        <summary className="cursor-pointer font-semibold">
          Graph options
        </summary>
        <div className="mt-2 space-y-2">
          <label className="flex items-center justify-between">
            Building
            <select
              className="rounded border bg-background p-1"
              value={filters.building}
              onChange={function choose(event) {
                update({ ...filters, building: event.target.value });
              }}
            >
              <option value="">All buildings</option>
              {campusBuildings.map(function option(name) {
                return <option key={name}>{name}</option>;
              })}
            </select>
          </label>
          <div className="flex gap-4">
            <label>
              <input
                type="checkbox"
                checked={filters.showIds}
                onChange={function ids() {
                  update({ ...filters, showIds: !filters.showIds });
                }}
              />{" "}
              Show IDs
            </label>
            <label>
              <input
                type="checkbox"
                checked={filters.byType}
                onChange={function colors() {
                  update({ ...filters, byType: !filters.byType });
                }}
              />{" "}
              Colour by type
            </label>
          </div>
          <label className="block">
            <input
              type="checkbox"
              checked={filters.showEstimates}
              onChange={function toggleEstimates() {
                update({ ...filters, showEstimates: !filters.showEstimates });
              }}
            />{" "}
            Estimated points
          </label>
          <button
            type="button"
            className="cursor-pointer underline"
            onClick={toggleTypes}
          >
            {filters.hidden.length === 0 && "Hide all types"}
            {filters.hidden.length > 0 && "Show all types"}
          </button>
          <div className="grid grid-cols-2 gap-1">
            {vertexTypes.map(function control(type) {
              return (
                <label
                  key={type}
                  className="flex cursor-pointer items-center gap-1"
                >
                  <input
                    type="checkbox"
                    checked={!filters.hidden.includes(type)}
                    onChange={function change() {
                      toggle(type);
                    }}
                  />
                  <span
                    className="size-2 rounded-full"
                    style={{ backgroundColor: typeColors[type] }}
                  />
                  {labels[type]}
                </label>
              );
            })}
          </div>
        </div>
      </details>
    </>
  );
}
