"use client";

import { useRouter } from "next/navigation";
import { createContext, useContext, useEffect, useState } from "react";
import HubSidebar from "@/components/hub/HubSidebar";
import { authClient } from "@/lib/auth";
import { getCurrentUser, type HubUser } from "@/lib/hub";

const HubUserContext = createContext<HubUser | null>(null);

export function useHubUser() {
  return useContext(HubUserContext);
}

export default function HubShell({ children }: { children: React.ReactNode }) {
  const router = useRouter();
  const [user, setUser] = useState<HubUser | null>(null);
  const [loadError, setLoadError] = useState(false);

  useEffect(() => {
    const request = new AbortController();
    getCurrentUser(request.signal)
      .then((currentUser) => {
        if (request.signal.aborted) return;
        if (currentUser) setUser(currentUser);
        else router.replace("/login");
      })
      .catch(() => {
        if (!request.signal.aborted) setLoadError(true);
      });
    return () => request.abort();
  }, [router]);

  async function handleSignOut() {
    try {
      await authClient.signOut();
    } finally {
      router.replace("/");
    }
  }

  if (!user) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-background text-sm text-muted-foreground">
        {loadError ? (
          <p role="alert">
            Couldn't load the hub. Refresh the page to try again.
          </p>
        ) : (
          <output>Loading...</output>
        )}
      </div>
    );
  }

  return (
    <HubUserContext value={user}>
      <div className="min-h-screen bg-background md:flex">
        <HubSidebar user={user} onSignOut={handleSignOut} />
        <main className="min-w-0 flex-1 px-6 py-10 md:px-12 md:py-16 lg:px-20">
          <div className="mx-auto max-w-5xl">{children}</div>
        </main>
      </div>
    </HubUserContext>
  );
}
