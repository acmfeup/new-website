import { Search, Square } from "lucide-react";
import type { Metadata } from "next";
import { Button } from "@/components/ui/button";
import { CampusMap } from "./campus-map";

export const metadata: Metadata = {
  title: "Find Us | ACM FEUP",
};

export default function FindUsPage() {
  return (
    <main className="relative h-dvh overflow-hidden bg-background">
      <section
        aria-label="Campus search"
        className="absolute top-4 right-4 left-4 z-10 flex max-w-sm items-center gap-2 rounded-xl border bg-background p-2 text-foreground shadow-sm md:top-6 md:left-6"
      >
        <label className="min-w-0 flex-1">
          <span className="sr-only">Search FEUP</span>
          <input
            name="place"
            type="search"
            placeholder="Search FEUP"
            className="h-11 w-full rounded-md bg-background px-3 text-base focus-visible:outline-2 focus-visible:outline-ring"
          />
        </label>
        <Search aria-hidden="true" className="size-4 shrink-0 text-primary" />
        <Button
          type="button"
          size="icon"
          className="size-8"
          aria-label="Directions"
          disabled
        >
          <Square aria-hidden="true" className="size-3 rotate-45" />
        </Button>
      </section>
      <CampusMap />
    </main>
  );
}
