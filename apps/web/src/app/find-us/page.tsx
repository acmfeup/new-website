import { CornerUpRight, Search } from "lucide-react";
import type { Metadata } from "next";
import { Button } from "@/components/ui/button";
import { CampusMap } from "./campus-map";

export const metadata: Metadata = {
  title: "Find Us | ACM FEUP",
};

export default function FindUsPage() {
  return (
    <main className="min-h-screen bg-background p-4 md:p-6">
      <section
        aria-label="Campus search"
        className="flex w-full max-w-sm items-center gap-2 rounded-xl border bg-card p-2 text-card-foreground shadow-sm"
      >
        <label className="relative min-w-0 flex-1">
          <span className="sr-only">Search FEUP</span>
          <Search
            aria-hidden="true"
            className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-primary"
          />
          <input
            name="place"
            type="search"
            placeholder="Search FEUP"
            className="h-11 w-full rounded-md bg-background pr-3 pl-9 text-base focus-visible:outline-2 focus-visible:outline-ring"
          />
        </label>
        <Button
          type="button"
          size="icon"
          className="size-11"
          aria-label="Directions"
          disabled
        >
          <CornerUpRight aria-hidden="true" />
        </Button>
      </section>
      <CampusMap />
    </main>
  );
}
