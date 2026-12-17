"use client";

import Link from "next/link";
import { useHubUser } from "./HubShell";

export default function HubWelcome() {
  const user = useHubUser();
  if (!user) return null;

  const chips = [user.department, user.role.replace("_", " ")].filter(Boolean);

  return (
    <header className="mb-12 text-center md:mb-16">
      <h1 className="text-3xl font-semibold md:text-4xl">
        Welcome,{" "}
        <Link
          href="/hub/profile"
          className="underline decoration-1 underline-offset-8 hover:decoration-2"
        >
          {user.name}
        </Link>
      </h1>
      <div className="mt-5 flex flex-wrap justify-center gap-3 text-sm capitalize">
        {chips.map((chip) => (
          <span
            key={chip}
            className="rounded-md border border-border px-3 py-1.5"
          >
            {chip}
          </span>
        ))}
      </div>
    </header>
  );
}
