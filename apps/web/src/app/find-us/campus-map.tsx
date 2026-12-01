"use client";

import { Minus, Plus, RotateCcw } from "lucide-react";
import {
  type PointerEvent,
  useEffect,
  useRef,
  useState,
  type WheelEvent,
} from "react";
import { Button } from "@/components/ui/button";
import {
  campusBuildings,
  campusLawns,
  campusParkingRows,
  campusParkingSurfaces,
  campusRoadPath,
} from "@/data/campus-buildings";
import {
  campusEdges,
  campusVertices,
  type VertexId,
} from "@/data/campus-graph";

type CampusBuilding = (typeof campusBuildings)[number];
const floorColors = {
  [-1]: "#1d4ed8",
  0: "#047857",
  1: "#7e22ce",
  2: "#b45309",
  3: "#be123c",
};
const campusFloors = [-1, 0, 1, 2, 3] as const;
const initialView = { x: 100, y: -15, zoom: 1 };
const campusWidth = 430;
const campusHeight = 558;
// Position and scale of the campus in OpenStreetMap's zoom-18 tile grid.
const referenceLevel = 18;
const campusTileOrigin = { column: 124809.8, row: 98110 };
const referenceTileSize = campusWidth / 5;

function renderStreetTiles(
  visible: { x: number; y: number },
  width: number,
  height: number,
  screenWidth: number,
  onError: () => void,
) {
  const tilePixels = (referenceTileSize * screenWidth) / width;
  const level = Math.min(
    19,
    referenceLevel + Math.round(Math.log2(tilePixels / 256)),
  );
  const scale = 2 ** (level - referenceLevel);
  const size = referenceTileSize / scale;
  const left =
    campusTileOrigin.column * scale + (visible.x - initialView.x) / size;
  const top = campusTileOrigin.row * scale + (visible.y - initialView.y) / size;
  const tiles = [];

  for (let row = Math.floor(top); row < Math.ceil(top + height / size); row++) {
    for (
      let column = Math.floor(left);
      column < Math.ceil(left + width / size);
      column++
    ) {
      const href = `https://tile.openstreetmap.org/${level}/${column}/${row}.png`;
      tiles.push(
        <image
          key={href}
          href={href}
          x={initialView.x + (column - campusTileOrigin.column * scale) * size}
          y={initialView.y + (row - campusTileOrigin.row * scale) * size}
          width={size}
          height={size}
          preserveAspectRatio="none"
          onError={onError}
        />,
      );
    }
  }
  return tiles;
}

function restrictAxis(
  position: number,
  start: number,
  size: number,
  visibleSize: number,
) {
  if (visibleSize >= size) {
    return start + (size - visibleSize) / 2;
  }
  return Math.max(start, Math.min(position, start + size - visibleSize));
}

function restrictView(
  x: number,
  y: number,
  width: number,
  height: number,
  mapWidth: number,
) {
  return {
    x: restrictAxis(
      x,
      initialView.x - (mapWidth - campusWidth) / 2,
      mapWidth,
      width,
    ),
    y: restrictAxis(y, initialView.y, campusHeight, height),
  };
}

function renderBuilding([id, x, y, outline]: CampusBuilding) {
  return (
    <g key={id}>
      <polygon
        points={outline}
        transform="translate(0.9 1.4)"
        className="fill-primary/15"
      />
      <polygon
        points={outline}
        className="fill-card stroke-primary/50"
        strokeLinejoin="round"
        strokeWidth="0.9"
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

export function CampusMap({ route }: { route: readonly VertexId[] }) {
  const [view, setView] = useState({
    x: initialView.x + campusWidth / 2,
    y: initialView.y + campusHeight / 2,
    zoom: 1,
  });
  const [viewport, setViewport] = useState({
    width: campusWidth,
    height: campusHeight,
  });
  const aspectRatio = viewport.width / viewport.height;
  const svgRef = useRef<SVGSVGElement>(null);
  const [streetMap, setStreetMap] = useState(false);
  const [streetMapFailed, setStreetMapFailed] = useState(false);
  const [pin, setPin] = useState<{ x: number; y: number } | null>(null);
  const drag = useRef<{
    id: number;
    x: number;
    y: number;
    moved: boolean;
  } | null>(null);
  let mapWidth = campusWidth;
  if (!streetMap) {
    mapWidth = 580;
  }
  const baseWidth = Math.min(mapWidth, campusHeight * aspectRatio);
  const baseHeight = Math.min(campusHeight, mapWidth / aspectRatio);
  const overviewZoom =
    Math.min(baseWidth / mapWidth, baseHeight / campusHeight) * 0.9;
  let minZoom = overviewZoom;
  if (streetMap) {
    minZoom = overviewZoom / 2;
  }
  const zoom = Math.max(minZoom, view.zoom);
  const width = baseWidth / zoom;
  const height = baseHeight / zoom;
  const visible = restrictView(
    view.x - width / 2,
    view.y - height / 2,
    width,
    height,
    mapWidth,
  );

  useEffect(function observeMapSize() {
    const svg = svgRef.current;
    if (!svg) {
      return;
    }

    const observer = new ResizeObserver(function updateAspectRatio(entries) {
      const { width, height } = entries[0].contentRect;
      if (width > 0 && height > 0) {
        setViewport({ width, height });
      }
    });
    observer.observe(svg);
    return function stopObservingMapSize() {
      observer.disconnect();
    };
  }, []);

  function changeZoom(factor: number) {
    setView(function zoomView(current) {
      const zoom = Math.min(
        8,
        Math.max(minZoom, Math.max(minZoom, current.zoom) * factor),
      );
      return { ...current, zoom };
    });
  }

  function zoomIn() {
    changeZoom(1.25);
  }

  function zoomOut() {
    changeZoom(0.8);
  }

  function centerMap(useStreetMap: boolean) {
    let zoom = 1;
    if (useStreetMap) {
      zoom = overviewZoom;
    }
    setView({
      x: initialView.x + campusWidth / 2,
      y: initialView.y + campusHeight / 2,
      zoom,
    });
  }

  function resetView() {
    centerMap(streetMap);
  }

  function toggleLayer() {
    setStreetMap(!streetMap);
    setPin(null);
    setStreetMapFailed(false);
    centerMap(!streetMap);
  }

  function handleStreetMapError() {
    setStreetMapFailed(true);
  }

  function renderLayer() {
    if (streetMap) {
      return renderStreetTiles(
        visible,
        width,
        height,
        viewport.width,
        handleStreetMapError,
      );
    }

    return (
      <>
        <defs>
          <pattern
            id="parking-bays"
            patternUnits="userSpaceOnUse"
            width="4"
            height="8"
          >
            <rect width="4" height="8" className="fill-secondary" />
            <path
              d="M0 0 V7 H4"
              className="stroke-background"
              fill="none"
              strokeWidth="0.7"
            />
          </pattern>
        </defs>
        {campusLawns.map(function renderLawn(outline) {
          return (
            <path
              key={outline}
              d={outline}
              className="fill-emerald-100/70 stroke-emerald-200/60"
              strokeWidth="0.6"
            />
          );
        })}
        {campusParkingSurfaces.map(function renderParkingSurface(points) {
          return (
            <polygon
              key={points}
              points={points}
              className="fill-card stroke-border"
              strokeWidth="0.7"
              strokeLinejoin="round"
            />
          );
        })}
        <g fill="none" strokeLinecap="round" strokeLinejoin="round">
          <path
            d={campusRoadPath}
            className="stroke-primary/30"
            strokeWidth="5.8"
          />
          <path
            d={campusRoadPath}
            className="stroke-border"
            strokeWidth="4.6"
          />
        </g>
        {campusParkingRows.map(function renderParkingRow(row) {
          return (
            <rect
              key={row.x}
              transform={`translate(${row.x} ${row.y}) rotate(${row.angle})`}
              y="-4"
              width={row.length}
              height="8"
              rx="0.8"
              fill="url(#parking-bays)"
            />
          );
        })}
        {campusBuildings.map(renderBuilding)}
        <g>
          <title>Campus navigation graph</title>
          {campusEdges.map(function renderEdge([from, to]) {
            const start = campusVertices[from];
            const end = campusVertices[to];

            return (
              <line
                key={`${from}-${to}`}
                x1={start.x}
                y1={start.y}
                x2={end.x}
                y2={end.y}
                className="stroke-blue-600"
                strokeWidth="1.5"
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
          {Object.entries(campusVertices).map(function renderVertex([
            id,
            { x, y, floor },
          ]) {
            return (
              <g key={id} transform={`translate(${x} ${y})`}>
                <circle
                  r="4.5"
                  fill={floorColors[floor]}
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

  function handleWheel(event: WheelEvent<SVGSVGElement>) {
    if (event.ctrlKey) {
      return;
    }
    if (event.deltaY < 0) {
      zoomIn();
    } else if (event.deltaY > 0) {
      zoomOut();
    }
  }

  function startDrag(event: PointerEvent<SVGSVGElement>) {
    if (!event.isPrimary || event.button !== 0) {
      return;
    }
    event.currentTarget.setPointerCapture(event.pointerId);
    drag.current = {
      id: event.pointerId,
      x: event.clientX,
      y: event.clientY,
      moved: false,
    };
  }

  function moveDrag(event: PointerEvent<SVGSVGElement>) {
    const previous = drag.current;
    const transform = event.currentTarget.getScreenCTM();
    if (!previous || previous.id !== event.pointerId || !transform) {
      return;
    }
    if (
      !previous.moved &&
      Math.hypot(event.clientX - previous.x, event.clientY - previous.y) < 5
    ) {
      return;
    }
    const dx = (event.clientX - previous.x) / transform.a;
    const dy = (event.clientY - previous.y) / transform.d;
    drag.current = {
      id: event.pointerId,
      x: event.clientX,
      y: event.clientY,
      moved: true,
    };
    setView(function panView(current) {
      const next = restrictView(
        current.x - width / 2 - dx,
        current.y - height / 2 - dy,
        width,
        height,
        mapWidth,
      );
      return {
        x: next.x + width / 2,
        y: next.y + height / 2,
        zoom: current.zoom,
      };
    });
  }

  function endDrag(event: PointerEvent<SVGSVGElement>) {
    if (drag.current?.id === event.pointerId) {
      drag.current = null;
    }
  }

  function placePin(event: PointerEvent<SVGSVGElement>) {
    const gesture = drag.current;
    const transform = event.currentTarget.getScreenCTM();
    if (
      gesture?.id === event.pointerId &&
      !gesture.moved &&
      event.button === 0 &&
      transform
    ) {
      const point = new DOMPoint(event.clientX, event.clientY).matrixTransform(
        transform.inverse(),
      );
      setPin({ x: point.x, y: point.y });
    }
    endDrag(event);
  }

  return (
    <figure className="relative h-full">
      <svg
        ref={svgRef}
        role="img"
        aria-label="Map of the FEUP campus"
        viewBox={`${visible.x} ${visible.y} ${width} ${height}`}
        className="block h-full w-full touch-none cursor-grab select-none active:cursor-grabbing"
        onWheel={handleWheel}
        onPointerDown={startDrag}
        onPointerMove={moveDrag}
        onPointerUp={placePin}
        onLostPointerCapture={endDrag}
      >
        {renderLayer()}
        {pin && (
          <g
            pointerEvents="none"
            transform={`translate(${pin.x} ${pin.y}) scale(${width / viewport.width})`}
          >
            <path
              d="M0 0C-2 -4 -12 -15 -12 -22a12 12 0 0 1 24 0C12 -15 2 -4 0 0Z"
              fill="#dc2626"
              stroke="white"
              strokeWidth="1.5"
            />
            <circle cy="-22" r="4" fill="white" />
          </g>
        )}
      </svg>
      {!streetMap && (
        <aside
          aria-label="Floor legend"
          className="pointer-events-none absolute bottom-16 left-4 z-10 rounded-md border bg-background px-3 py-2 shadow-sm"
        >
          <div className="text-xs font-semibold">Floors</div>
          <ul className="mt-1 flex gap-2 text-xs">
            {campusFloors.map(function renderFloor(floor) {
              return (
                <li key={floor} className="flex items-center gap-1">
                  <span
                    className="size-2 rounded-full"
                    style={{ backgroundColor: floorColors[floor] }}
                  />
                  {floor}
                </li>
              );
            })}
          </ul>
        </aside>
      )}
      <div className="absolute right-16 bottom-4 left-4 z-10 flex flex-wrap items-center gap-2">
        <Button type="button" aria-pressed={streetMap} onClick={toggleLayer}>
          Street map
        </Button>
        {streetMap && (
          <a
            href="https://www.openstreetmap.org/copyright"
            className="rounded bg-background px-2 py-1 text-xs underline"
          >
            © OpenStreetMap contributors
          </a>
        )}
        {streetMapFailed && (
          <output className="rounded bg-background px-2 py-1 text-sm">
            Street map is unavailable.
          </output>
        )}
      </div>
      <div className="absolute right-4 bottom-4 z-10 flex flex-col gap-1">
        <Button
          type="button"
          size="icon"
          aria-label="Zoom in"
          onClick={zoomIn}
          disabled={view.zoom >= 8}
        >
          <Plus aria-hidden="true" />
        </Button>
        <Button
          type="button"
          size="icon"
          aria-label="Zoom out"
          onClick={zoomOut}
          disabled={zoom <= minZoom}
        >
          <Minus aria-hidden="true" />
        </Button>
        <Button
          type="button"
          size="icon"
          aria-label="Reset map view"
          onClick={resetView}
        >
          <RotateCcw aria-hidden="true" />
        </Button>
      </div>
    </figure>
  );
}
