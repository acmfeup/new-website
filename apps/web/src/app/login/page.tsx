import type { Metadata } from "next";
import { Suspense } from "react";
import LoginCard from "./login-card";

export const metadata: Metadata = {
  title: "Sign in | ACM FEUP",
  robots: { index: false, follow: false },
};

export default function LoginPage() {
  return (
    <main className="flex min-h-screen items-center justify-center bg-background px-4 py-12">
      <Suspense>
        <LoginCard />
      </Suspense>
    </main>
  );
}
