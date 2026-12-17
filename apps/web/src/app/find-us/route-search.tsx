"use client";

import { ArrowDownUp, ArrowRight, Search } from "lucide-react";
import { type FormEvent, useState } from "react";
import { Button } from "@/components/ui/button";
import {
  campusVertices,
  roomVertices,
  type VertexId,
} from "@/data/campus-graph";
import { CampusMap } from "./campus-map";
import type { MapPoint } from "./campus-map-geometry";
import {
  findShortestRoute,
  getFloorChanges,
  parseVertexId,
} from "./shortest-route";

const inputClassName =
  "h-10 w-full rounded-md border bg-background px-3 text-base focus-visible:outline-2 focus-visible:outline-ring";
export function RouteSearch() {
  const [start, setStart] = useState("");
  const [destination, setDestination] = useState("");
  const [route, setRoute] = useState<VertexId[]>([]);
  const [error, setError] = useState("");

  function setStartFromLocation(point: MapPoint) {
    const nearest = (Object.keys(campusVertices) as VertexId[])
      .sort()
      .reduce((closest, id) => {
        const a = campusVertices[closest];
        const b = campusVertices[id];
        return Math.hypot(b.x - point.x, b.y - point.y) <
          Math.hypot(a.x - point.x, a.y - point.y)
          ? id
          : closest;
      });
    setStart((current) => (current.trim() === "" ? nearest : current));
  }

  function searchRoute(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const from = parseVertexId(start);
    const to = parseVertexId(destination);
    if (from === undefined || to === undefined) {
      setRoute([]);
      setError("Enter valid room codes or vertex numbers for both endpoints.");
      return;
    }
    const path = findShortestRoute(from, to);
    setRoute(path);
    if (path.length === 0) {
      setError("No route found.");
      return;
    }
    setError("");
  }

  function clearRoute() {
    setRoute([]);
    setError("");
  }

  function swapEndpoints() {
    clearRoute();
    setStart(destination);
    setDestination(start);
  }

  return (
    <>
      <div className="absolute top-4 right-4 left-4 z-10 max-w-sm space-y-2 text-foreground md:top-6 md:left-6">
        <form
          aria-labelledby="route-search-title"
          onSubmit={searchRoute}
          className="rounded-xl border bg-background p-2 shadow-sm"
        >
          <h2
            id="route-search-title"
            className="mb-2 px-1 text-xs font-semibold"
          >
            Route search (provisional)
          </h2>
          <div className="flex items-center gap-2">
            <div className="flex min-w-0 flex-1 flex-col gap-2">
              <input
                aria-label="Start"
                name="start"
                placeholder="Start · room or ID"
                value={start}
                onChange={function updateStart(event) {
                  setStart(event.target.value);
                  clearRoute();
                }}
                className={inputClassName}
              />
              <input
                aria-label="Destination"
                name="destination"
                placeholder="Destination · room or ID"
                value={destination}
                onChange={function updateDestination(event) {
                  setDestination(event.target.value);
                  clearRoute();
                }}
                className={inputClassName}
              />
            </div>
            <div className="flex shrink-0 flex-col gap-2">
              <Button
                type="submit"
                size="icon"
                className="size-10"
                aria-label="Find shortest route"
              >
                <ArrowRight aria-hidden="true" className="size-4" />
              </Button>
              <Button
                type="button"
                size="icon"
                className="size-10"
                aria-label="Swap start and destination"
                onClick={swapEndpoints}
              >
                <ArrowDownUp aria-hidden="true" />
              </Button>
            </div>
          </div>
          <output className="block">
            {(error || route.length > 0) && (
              <span className="mt-2 block max-h-36 overflow-auto rounded-md border bg-background px-3 py-2 text-sm shadow-sm">
                {route.some(function estimated(id) {
                  return campusVertices[id].estimated;
                }) && (
                  <span className="block font-semibold">
                    Estimated route · Check access on site
                  </span>
                )}
                {error || route.join(" → ")}
                {getFloorChanges(route).map(({ from, to, start, end }) => (
                  <span key={`${from}-${to}`} className="block">
                    {start.building} floor {start.floor} to {end.building} floor{" "}
                    {end.floor} ({from} → {to})
                  </span>
                ))}
              </span>
            )}
          </output>
        </form>
        <RoomSearch />
      </div>
      <CampusMap route={route} onLocated={setStartFromLocation} />
    </>
  );
}

function RoomSearch() {
  const [room, setRoom] = useState("");
  const [roomResult, setRoomResult] = useState("");

  function searchRoom(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const code = room.trim().toUpperCase();
    const vertex = roomVertices.get(code);
    if (vertex === undefined) {
      setRoomResult("Room not found.");
      return;
    }
    setRoomResult(`${code} → Vertex ${vertex}`);
  }

  return (
    <form
      aria-labelledby="room-search-title"
      onSubmit={searchRoom}
      className="rounded-xl border bg-background p-2 shadow-sm"
    >
      <h2 id="room-search-title" className="mb-2 px-1 text-xs font-semibold">
        Room search (provisional)
      </h2>
      <div className="flex items-center gap-2">
        <input
          aria-label="Room code"
          name="room"
          placeholder="e.g. B001"
          required
          value={room}
          className={inputClassName}
          onChange={function updateRoom(event) {
            setRoom(event.target.value);
            setRoomResult("");
          }}
        />
        <Button
          type="submit"
          size="icon"
          className="size-10 shrink-0"
          aria-label="Search room"
        >
          <Search aria-hidden="true" className="size-4" />
        </Button>
      </div>
      <output className="block px-1 text-sm empty:hidden">{roomResult}</output>
    </form>
  );
}
