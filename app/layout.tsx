import type { Metadata } from "next";
import "reactflow/dist/style.css";
import "./globals.css";

export const metadata: Metadata = { title: "GrowSuite — Cultivation Workspace", description: "A private workspace for cultivation records, seed inventory and genetic lineages." };

export default function Layout({ children }: Readonly<{ children: React.ReactNode }>) {
  return <html lang="en"><body>{children}</body></html>;
}
