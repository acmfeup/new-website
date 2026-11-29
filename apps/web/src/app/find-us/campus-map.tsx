import { campusBuildings } from "@/data/campus-buildings";

type CampusBuilding = (typeof campusBuildings)[number];

function renderBuilding([id, x, y, outline]: CampusBuilding) {
  return (
    <g key={id}>
      <polygon
        points={outline}
        className="fill-primary/10 stroke-primary/55"
        strokeWidth="1.25"
      />
      <text
        x={x}
        y={y}
        textAnchor="middle"
        dominantBaseline="central"
        className="fill-primary text-[9px] font-semibold"
      >
        {id}
      </text>
    </g>
  );
}

export function CampusMap() {
  return (
    <figure className="mt-4 rounded-xl border bg-card p-4">
      <svg
        role="img"
        aria-label="Schematic map of FEUP campus buildings"
        viewBox="100 -15 430 558"
        className="mx-auto block h-[min(65vh,36rem)] w-full"
      >
        {campusBuildings.map(renderBuilding)}
      </svg>
      <figcaption className="text-sm text-muted-foreground">
        FEUP campus map · C: Library · P: Canteen · X: Students’ Association
      </figcaption>
    </figure>
  );
}
