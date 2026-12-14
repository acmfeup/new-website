"use client";

import { lazy, Suspense, useEffect, useState } from "react";

const CampusMap = lazy(async () => {
  const module = await import("./campus-map");
  return { default: module.CampusMap };
});

export function HomeCampusMap() {
  const [ready, setReady] = useState(false);

  useEffect(function loadAfterPage() {
    let timer: number | undefined;

    function scheduleMap() {
      timer = window.setTimeout(() => setReady(true), 0);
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

  return (
    <div className="relative aspect-video overflow-hidden rounded-2xl border bg-muted/40">
      <div className="absolute inset-0">
        {ready ? (
          <Suspense fallback={loading}>
            <CampusMap compact route={[]} />
          </Suspense>
        ) : (
          loading
        )}
      </div>
    </div>
  );
}
