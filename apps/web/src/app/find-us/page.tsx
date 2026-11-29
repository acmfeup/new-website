import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Find Us | ACM FEUP",
};

export default function FindUsPage() {
  return (
    <main className="min-h-screen bg-background">
      <div className="mx-auto max-w-lg px-4 py-16">
        <h1 className="text-center text-4xl font-bold md:text-5xl">Find Us</h1>
        <div className="mt-8 grid gap-4 rounded-lg border bg-card p-6 text-card-foreground">
          <label className="grid gap-2 text-sm font-medium">
            From
            <input
              name="origin"
              type="text"
              placeholder="Main entrance"
              className="w-full rounded-md border border-input bg-background px-3 py-2 text-base focus-visible:outline-2 focus-visible:outline-ring"
            />
          </label>
          <label className="grid gap-2 text-sm font-medium">
            To
            <input
              name="destination"
              type="text"
              placeholder="ACM room"
              className="w-full rounded-md border border-input bg-background px-3 py-2 text-base focus-visible:outline-2 focus-visible:outline-ring"
            />
          </label>
        </div>
      </div>
    </main>
  );
}
