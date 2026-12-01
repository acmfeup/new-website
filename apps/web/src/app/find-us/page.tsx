import type { Metadata } from "next";
import { RouteSearch } from "./route-search";

export const metadata: Metadata = {
  title: "Find Us | ACM FEUP",
};

export default function FindUsPage() {
  return (
    <main className="relative h-dvh overflow-hidden bg-background">
      <RouteSearch />
    </main>
  );
}
