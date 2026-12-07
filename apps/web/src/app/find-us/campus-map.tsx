"use client";

import { Minus, PersonStanding, Plus } from "lucide-react";
import {
  type PointerEvent,
  useEffect,
  useId,
  useRef,
  useState,
  type WheelEvent,
} from "react";
import { Button } from "@/components/ui/button";
import {
  campusEdges,
  campusVertices,
  type VertexId,
} from "@/data/campus-graph";

const floorColors = {
  [-1]: "#1d4ed8",
  0: "#047857",
  1: "#7e22ce",
  2: "#b45309",
  3: "#be123c",
};
const campusFloors = [-1, 0, 1, 2, 3] as const;
const initialView = { x: 100, y: -15 };
const campusWidth = 430;
const campusHeight = 558;
// Position and scale of the campus in OpenStreetMap's zoom-18 tile grid.
const referenceLevel = 18;
const campusTileOrigin = { column: 124809.8, row: 98110 };
const referenceTileSize = campusWidth / 5;
// Approximate campus outline, including the car parks and the separate X building.
const campusFocusOutline =
  "M66 189 Q75 172 114 173 L261 172 L268 128 L302 124 L300 72 Q300 54 330 48 L429 -7 L498 -9 Q522 11 537 53 Q556 75 566 108 L566 345 Q566 368 539 375 Q467 396 418 395 Q350 393 311 380 L57 308 Q41 299 48 271Z " +
  "M224 485 Q244 473 266 477 L291 489 Q313 493 313 514 L307 531 L240 538 Q226 527 224 485Z";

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

export function CampusMap({ route }: { route: readonly VertexId[] }) {
  const [view, setView] = useState({
    x: initialView.x + campusWidth / 2,
    y: initialView.y + campusHeight / 2,
    zoom: 0,
  });
  const [viewport, setViewport] = useState({
    width: campusWidth,
    height: campusHeight,
  });
  const aspectRatio = viewport.width / viewport.height;
  const svgRef = useRef<SVGSVGElement>(null);
  const mapId = useId();
  const [streetMap, setStreetMap] = useState(false);
  const [showGraph, setShowGraph] = useState(false);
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

  function toggleLayer() {
    setStreetMap(!streetMap);
    setPin(null);
    setStreetMapFailed(false);
    setView({
      x: initialView.x + campusWidth / 2,
      y: initialView.y + campusHeight / 2,
      zoom: 0,
    });
  }

  function toggleGraph() {
    setShowGraph(!showGraph);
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

    const artworkId = `${mapId}-artwork`;
    const blurId = `${mapId}-surroundings-blur`;
    const featherId = `${mapId}-focus-feather`;
    const maskId = `${mapId}-campus-focus`;
    // Keep the filters near the viewport, with room for their edges at any zoom.
    const filterBounds = {
      x: visible.x - 30,
      y: visible.y - 30,
      width: width + 60,
      height: height + 60,
    };

    return (
      <>
        <defs>
          <g id={artworkId}>
            <image
              href="/maps/feup-surroundings.svg"
              x={-505}
              y={-54}
              width={1640}
              height={636}
            />
            <image
              href="/maps/feup-campus-relief.svg"
              x={25}
              y={-15}
              width={580}
              height={558}
            />
          </g>
          <filter
            id={blurId}
            filterUnits="userSpaceOnUse"
            colorInterpolationFilters="sRGB"
            {...filterBounds}
          >
            <feGaussianBlur
              stdDeviation={Math.min(1.05, (2 * width) / viewport.width)}
            />
          </filter>
          <filter id={featherId} filterUnits="userSpaceOnUse" {...filterBounds}>
            <feGaussianBlur stdDeviation={9} />
          </filter>
          <mask id={maskId} maskUnits="userSpaceOnUse" {...filterBounds}>
            <path
              d={campusFocusOutline}
              fill="white"
              filter={`url(#${featherId})`}
            />
          </mask>
        </defs>
        <use href={`#${artworkId}`} filter={`url(#${blurId})`} />
        <use href={`#${artworkId}`} mask={`url(#${maskId})`} />
        <g>
          <title>Campus navigation graph</title>
          {showGraph &&
            campusEdges.map(function renderEdge([from, to]) {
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
          {showGraph &&
            Object.entries(campusVertices).map(function renderVertex([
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
        className="block h-full w-full touch-none cursor-grab select-none bg-slate-100 active:cursor-grabbing"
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
      <div className="absolute right-16 bottom-4 left-4 z-10 flex flex-col gap-2">
        {!streetMap && (
          <aside
            aria-label="Graph controls"
            className="w-fit space-y-2 rounded-md border bg-background px-3 py-2 shadow-sm"
          >
            <Button
              type="button"
              size="sm"
              variant="outline"
              aria-pressed={showGraph}
              onClick={toggleGraph}
            >
              Navigation graph
            </Button>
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
        <div className="flex flex-wrap items-center gap-2">
          <Button type="button" aria-pressed={streetMap} onClick={toggleLayer}>
            Street map
          </Button>
          <a
            href="https://www.openstreetmap.org/copyright"
            className="rounded bg-background px-2 py-1 text-xs underline"
          >
            &copy; OpenStreetMap contributors
          </a>
          {streetMapFailed && (
            <output className="rounded bg-background px-2 py-1 text-sm">
              Street map is unavailable.
            </output>
          )}
        </div>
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
          aria-label="Street View (unavailable)"
          disabled
          className="disabled:opacity-75"
        >
          <PersonStanding aria-hidden="true" />
        </Button>
      </div>
    </figure>
  );
}
