import { Workspace } from "@/components/workspace";
import type { View } from "@/components/state";
import { dateKey } from "@/lib/domain";
import { loadWorkspace } from "@/lib/workspace";

export const dynamic = "force-dynamic";
const views: View[] = ["overview", "plants", "seeds", "genetics", "projects", "journal", "spaces", "calendar", "analytics", "settings", "strains"];

export default async function Home({ searchParams }: { searchParams: Promise<{ view?: string; id?: string }> }) {
  const { view, id } = await searchParams;
  const page = views.includes(view as View) ? view as View : "overview";
  return <Workspace initial={await loadWorkspace()} initialDate={dateKey()} initialRoute={{ view: page, id: typeof id === "string" ? id : undefined }} />;
}
