"use client";

import { lazy, type ReactNode, Suspense, useEffect, useState } from "react";

const CampusMap = lazy(async function loadCampusMap() {
  const module = await import("./campus-map");
  return { default: module.CampusMap };
});

export function HomeCampusMap({ children }: { children: ReactNode }) {
  const [ready, setReady] = useState(false);
  const [locationControl, setLocationControl] = useState<HTMLDivElement | null>(
    null,
  );

  useEffect(function loadAfterPage() {
    let timer: number | undefined;

    function scheduleMap() {
      timer = window.setTimeout(function showMap() {
        setReady(true);
      }, 0);
    }

    if (document.readyState === "complete") {
      scheduleMap();
    } else {
      window.addEventListener("load", scheduleMap, { once: true });
    }

    return function cancelMapLoad() {
      window.removeEventListener("load", scheduleMap);
      window.clearTimeout(timer);
    };
  }, []);

  const loading = (
    <output className="grid h-full place-items-center text-sm text-muted-foreground">
      Loading campus map…
    </output>
  );

  let map = loading;
  if (ready) {
    map = (
      <Suspense fallback={loading}>
        <CampusMap compact route={[]} locationControl={locationControl} />
      </Suspense>
    );
  }

  return (
    <>
      <div className="space-y-2">
        {children}
        <div ref={setLocationControl} className="min-h-5" />
      </div>
      <div className="relative aspect-video overflow-hidden rounded-2xl border bg-muted/40">
        <div className="absolute inset-0">{map}</div>
      </div>
    </>
  );
}
