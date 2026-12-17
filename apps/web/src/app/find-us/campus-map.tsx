"use client";

import {
  ArrowDown,
  ArrowLeft,
  ArrowRight,
  ArrowUp,
  LocateFixed,
  Minus,
  Plus,
} from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { Button } from "@/components/ui/button";
import type { VertexId } from "@/data/campus-graph";
import type { MapPoint } from "./campus-map-geometry";
import {
  type CampusFloor,
  CampusMapLayers,
  campusFloors,
  floorColors,
} from "./campus-map-layers";
import { GraphControls, initialFilters } from "./graph-controls";
import { locationMessages, useCampusLocation } from "./use-campus-location";
import { useCampusMapView } from "./use-campus-map-view";

export function CampusMap({
  route,
  compact = false,
  locationControl,
  onLocated,
}: {
  route: readonly VertexId[];
  compact?: boolean;
  locationControl?: HTMLDivElement | null;
  onLocated?: (point: MapPoint) => void;
}) {
  const [filters, setFilters] = useState(initialFilters);
  const [selected, inspect] = useState<string>();
  const [ghostEnabled, setGhostEnabled] = useState(false);
  const [selectedFloors, setSelectedFloors] = useState<readonly CampusFloor[]>(
    [],
  );
  const allFloorsSelected = selectedFloors.length === campusFloors.length;
  const {
    centerOn,
    svgRef,
    viewportWidth,
    visible,
    width,
    height,
    pin,
    canZoomIn,
    canZoomOut,
    zoomIn,
    zoomOut,
    handleWheel,
    handleKeyDown,
    panInDirection,
    startDrag,
    moveDrag,
    endDrag,
    placePin,
  } = useCampusMapView();
  const { locateUser, locationStatus, userLocation } = useCampusLocation(
    function handleLocated(point) {
      centerOn(point);
      onLocated?.(point);
    },
  );
  const isLocating = locationStatus === "locating";
  const mapRef = useRef<HTMLElement>(null);

  useEffect(
    function captureMapWheel() {
      const map = mapRef.current;
      if (!compact || !map) {
        return;
      }

      function zoomWithWheel(event: WheelEvent) {
        if (event.ctrlKey || event.deltaY === 0) {
          return;
        }

        event.preventDefault();
        handleWheel(event);
      }

      map.addEventListener("wheel", zoomWithWheel, { passive: false });
      return function releaseMapWheel() {
        map.removeEventListener("wheel", zoomWithWheel);
      };
    },
    [compact, handleWheel],
  );

  let wheelHandler: typeof handleWheel | undefined;
  if (!compact) {
    wheelHandler = handleWheel;
  }

  function toggleGhost() {
    setGhostEnabled((current) => !current);
  }

  function toggleFloor(floor: CampusFloor) {
    setSelectedFloors((current) => {
      if (current.includes(floor)) {
        return current.filter((selected) => selected !== floor);
      }

      return [...current, floor];
    });
  }

  function toggleAllFloors() {
    setSelectedFloors((current) => {
      if (current.length === campusFloors.length) {
        return [];
      }

      return campusFloors;
    });
  }

  return (
    <figure ref={mapRef} className="relative h-full">
      <svg
        ref={svgRef}
        role="img"
        aria-label="FEUP campus"
        viewBox={`${visible.x} ${visible.y} ${width} ${height}`}
        className="block h-full w-full touch-none cursor-grab select-none bg-slate-100 active:cursor-grabbing data-[compact=true]:touch-pan-y"
        data-compact={compact}
        onWheel={wheelHandler}
        onPointerDown={startDrag}
        onPointerMove={moveDrag}
        onPointerUp={function selectPoint(event) {
          placePin(event, inspect);
        }}
        onLostPointerCapture={endDrag}
      >
        <CampusMapLayers
          route={route}
          filters={filters}
          selected={selected}
          ghostEnabled={ghostEnabled}
          selectedFloors={selectedFloors}
          graphScale={Math.min(1.5, (3.2 * width) / viewportWidth)}
        />
        {pin && (
          <g
            pointerEvents="none"
            transform={`translate(${pin.x} ${pin.y}) scale(${width / viewportWidth})`}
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
        {userLocation && (
          <circle
            cx={userLocation.x}
            cy={userLocation.y}
            r={(7 * width) / viewportWidth}
            className="fill-blue-600 stroke-white"
            strokeWidth={2}
            vectorEffect="non-scaling-stroke"
            pointerEvents="none"
          />
        )}
      </svg>
      <div className="absolute pointer-events-none right-16 bottom-4 left-4 z-10 flex flex-col gap-2">
        <output className="w-fit empty:absolute">
          {locationStatus && (
            <span className="block rounded bg-background px-2 py-1 text-xs">
              {locationMessages[locationStatus]}
            </span>
          )}
        </output>
        <aside
          aria-label="Graph controls"
          hidden={compact}
          className="pointer-events-auto max-h-[42vh] max-w-full overflow-auto w-fit space-y-2 rounded-md border bg-background px-3 py-2 shadow-sm"
        >
          <div className="flex items-center justify-between gap-2">
            <div className="text-xs font-semibold">Levels</div>
            <Button
              type="button"
              size="sm"
              variant="outline"
              onClick={toggleAllFloors}
            >
              {allFloorsSelected ? "Clear all" : "Select all"}
            </Button>
            <Button
              type="button"
              size="sm"
              variant="outline"
              aria-pressed={ghostEnabled}
              className="aria-pressed:bg-accent aria-pressed:text-accent-foreground"
              onClick={toggleGhost}
            >
              Ghost
            </Button>
          </div>
          <ul className="flex flex-wrap gap-2 text-xs">
            {campusFloors.map(function renderFloor(floor) {
              return (
                <li key={floor}>
                  <label className="flex cursor-pointer items-center gap-1">
                    <input
                      type="checkbox"
                      aria-label={`Floor ${floor}`}
                      checked={selectedFloors.includes(floor)}
                      onChange={() => toggleFloor(floor)}
                    />
                    <span
                      aria-hidden="true"
                      className="size-2 rounded-full"
                      style={{ backgroundColor: floorColors[floor] }}
                    />
                    {floor}
                  </label>
                </li>
              );
            })}
          </ul>
          <GraphControls
            filters={filters}
            update={setFilters}
            selected={selected}
          />
        </aside>
        {!compact && (
          <a
            href="https://www.openstreetmap.org/copyright"
            className="pointer-events-auto w-fit rounded bg-background px-2 py-1 text-xs underline"
          >
            &copy; OpenStreetMap contributors
          </a>
        )}
      </div>
      <div className="absolute right-4 bottom-4 z-10 flex items-end gap-2">
        <div className="absolute right-12 bottom-0 pointer-events-none grid grid-cols-3 gap-1 opacity-0 focus-within:pointer-events-auto focus-within:opacity-100">
          <Button
            type="button"
            size="icon"
            className="col-start-2"
            aria-label="Move map up"
            onClick={() => panInDirection("ArrowUp")}
            onKeyDown={handleKeyDown}
          >
            <ArrowUp aria-hidden="true" />
          </Button>
          <Button
            type="button"
            size="icon"
            className="row-start-2"
            aria-label="Move map left"
            onClick={() => panInDirection("ArrowLeft")}
            onKeyDown={handleKeyDown}
          >
            <ArrowLeft aria-hidden="true" />
          </Button>
          <Button
            type="button"
            size="icon"
            className="row-start-2"
            aria-label="Move map down"
            onClick={() => panInDirection("ArrowDown")}
            onKeyDown={handleKeyDown}
          >
            <ArrowDown aria-hidden="true" />
          </Button>
          <Button
            type="button"
            size="icon"
            className="row-start-2"
            aria-label="Move map right"
            onClick={() => panInDirection("ArrowRight")}
            onKeyDown={handleKeyDown}
          >
            <ArrowRight aria-hidden="true" />
          </Button>
        </div>
        <div className="flex flex-col gap-1">
          <Button
            type="button"
            size="icon"
            aria-label="Zoom in"
            onClick={zoomIn}
            disabled={!canZoomIn}
          >
            <Plus aria-hidden="true" />
          </Button>
          <Button
            type="button"
            size="icon"
            aria-label="Zoom out"
            onClick={zoomOut}
            disabled={!canZoomOut}
          >
            <Minus aria-hidden="true" />
          </Button>
          {!compact && (
            <Button
              type="button"
              size="icon"
              aria-label="My location"
              onClick={locateUser}
              disabled={isLocating}
            >
              <LocateFixed aria-hidden="true" />
            </Button>
          )}
        </div>
      </div>
      {locationControl &&
        createPortal(
          <button
            type="button"
            className="cursor-pointer rounded text-sm text-muted-foreground underline underline-offset-4 hover:text-foreground disabled:cursor-wait disabled:opacity-60"
            onClick={locateUser}
            disabled={isLocating}
          >
            Share location
          </button>,
          locationControl,
        )}
    </figure>
  );
}
