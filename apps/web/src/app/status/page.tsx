import type { Metadata } from "next";
import StatusCheck from "./status-check";

export const metadata: Metadata = {
  title: "Status | ACM FEUP",
  robots: { index: false },
};

export default function StatusPage() {
  return (
    <main className="min-h-[calc(100dvh-4rem)] flex items-center justify-center bg-background px-4 py-12">
      <StatusCheck />
    </main>
  );
}
