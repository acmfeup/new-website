import type { Metadata } from "next";
import HubShell from "@/components/hub/HubShell";

export const metadata: Metadata = {
  title: "Hub | ACM FEUP",
  robots: { index: false, follow: false }, // dont come here bots!
};

export default function HubLayout({ children }: { children: React.ReactNode }) {
  return <HubShell>{children}</HubShell>;
}
