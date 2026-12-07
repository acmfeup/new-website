"use client";

import { Minus, Plus } from "lucide-react";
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
const mapWidth = 580;
const campusFocusOutline =
  "M54 138 C88 138 127 150 149 150 C194 152 230 142 248 121 C265 105 265 91 277 71 " +
  "C286 57 296 43 307 37 C322 28 353 22 380 13 C406 4 424 -4 444 -3 C469 -4 501 -3 519 2 " +
  "C538 10 552 28 564 53 C572 71 580 79 588 104 C594 128 605 153 605 176 C607 205 603 247 601 285 " +
  "C600 310 598 331 585 364 C572 389 566 415 553 436 C545 451 526 462 511 480 C501 489 489 497 475 502 " +
  "C453 511 433 519 407 529 C382 538 348 538 325 544 C306 550 288 551 270 547 C239 543 210 531 181 518 " +
  "C163 510 142 501 129 492 C120 484 118 479 119 463 C118 438 120 413 122 388 C126 364 115 355 109 342 " +
  "C105 332 100 327 89 324 C71 318 51 312 35 304 C23 298 21 291 12 282 C12 271 11 265 15 250 " +
  "C22 213 40 178 54 138 Z";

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

function restrictView(x: number, y: number, width: number, height: number) {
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
  const [showGraph, setShowGraph] = useState(false);
  const [pin, setPin] = useState<{ x: number; y: number } | null>(null);
  const drag = useRef<{
    id: number;
    x: number;
    y: number;
    moved: boolean;
  } | null>(null);
  const baseWidth = Math.min(mapWidth, campusHeight * aspectRatio);
  const baseHeight = Math.min(campusHeight, mapWidth / aspectRatio);
  const minZoom =
    Math.min(baseWidth / mapWidth, baseHeight / campusHeight) * 0.9;
  const zoom = Math.max(minZoom, view.zoom);
  const width = baseWidth / zoom;
  const height = baseHeight / zoom;
  const visible = restrictView(
    view.x - width / 2,
    view.y - height / 2,
    width,
    height,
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

  function toggleGraph() {
    setShowGraph(!showGraph);
  }

  function renderLayer() {
    const artworkId = `${mapId}-artwork`;
    const blurId = `${mapId}-surroundings-blur`;
    const clipId = `${mapId}-campus-focus`;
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
              width={mapWidth}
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
          <clipPath id={clipId}>
            <path d={campusFocusOutline} />
          </clipPath>
        </defs>
        <use href={`#${artworkId}`} filter={`url(#${blurId})`} />
        <use href={`#${artworkId}`} clipPath={`url(#${clipId})`} />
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
        <a
          href="https://www.openstreetmap.org/copyright"
          className="w-fit rounded bg-background px-2 py-1 text-xs underline"
        >
          &copy; OpenStreetMap contributors
        </a>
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
      </div>
    </figure>
  );
}
