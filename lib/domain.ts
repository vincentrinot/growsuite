export const stages = ["Germinating", "Seedling", "Vegetative", "Flowering", "Harvested", "Archived"];
export function plantStage(plant: { stage: string; sprout: string }) {
  return plant.stage === "Germinating" || plant.stage === "Seedling"
    ? plant.sprout ? "Seedling" : "Germinating"
    : plant.stage;
}
export const categories = ["Watering", "Feeding", "Environmental changes", "General observations", "Plant health", "Transplanting", "Photographs", "Harvest", "Other"];
export const transactionTypes = ["Acquired", "Planted", "Produced", "Gifted", "Discarded"];
export const wateringReminderPrefix = "growsuite:watering:";
export const germinationReminderPrefix = "growsuite:germination:";
export function wateringReminderPlantId(notes: string) {
  return notes.startsWith(wateringReminderPrefix) ? notes.slice(wateringReminderPrefix.length) : null;
}
export function germinationReminderPlantId(notes: string) {
  return notes.startsWith(germinationReminderPrefix) ? notes.slice(germinationReminderPrefix.length) : null;
}
export function countedSeeds(batches: { quantity: number; includeInCount: boolean }[]) {
  const included = batches.filter(batch => batch.includeInCount);
  return { seeds: included.reduce((total, batch) => total + batch.quantity, 0), batches: included.length };
}
export const day = 86400000;

export function dateKey(date = new Date()) {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  return `${year}-${month}-${String(date.getDate()).padStart(2, "0")}`;
}

export function dateTimeKey(date = new Date()) {
  return `${dateKey(date)}T${String(date.getHours()).padStart(2, "0")}:${String(date.getMinutes()).padStart(2, "0")}`;
}

export function shiftWateringTime(value: string, days: number) {
  const local = value.includes("T") ? value.slice(0, 16) : value.slice(0, 10) + "T12:00";
  return new Date(Date.parse(local + "Z") + days * day).toISOString().slice(0, 16);
}

export function reminderDateLabel(value: string) {
  return dateLabel(value) + (value.includes("T") ? ` · ${new Intl.DateTimeFormat("en-US", { hour: "numeric", minute: "2-digit" }).format(new Date(value))}` : "");
}

export function shiftDate(date: string, days: number) {
  return new Date(Date.parse(date.slice(0, 10) + "T12:00:00Z") + days * day).toISOString().slice(0, 10);
}

export function daysBetween(a: string, b: string) {
  return Math.round((Date.parse(b.slice(0, 10)) - Date.parse(a.slice(0, 10))) / day);
}

export function dateLabel(value?: string | null, options: Intl.DateTimeFormatOptions = { month: "short", day: "numeric" }) {
  return value ? new Intl.DateTimeFormat("en-US", options).format(new Date(value.slice(0, 10) + "T12:00:00")) : "—";
}

export function breederCycle(description = "") {
  const match = description.match(/(?:^|\n)Cycle time:\s*(\d+)\s+to\s+(\d+)\s+days(?: from sprout)?\b/i);
  if (!match) return null;
  const min = Number(match[1]);
  const max = Number(match[2]);
  return min <= max ? { min, max } : null;
}

// Mephisto identifies this cross as Grape Walker Kush × Mephmosa.
// https://ca.mephistogenetics.com/blogs/news/mephmosa-a-brand-new-signature-series-strain
export const knownStrainParents: Record<string, string[]> = {
  "Grape Walker, Texas Ranger": ["Grape Walker Kush", "Mephmosa"],
};

type HarvestStrain = { id: string; name: string; description: string; breeder: string; harvestMin: number | null; harvestMax: number | null };
type LineageData = {
  strains: HarvestStrain[];
  nodes: { id: string; strainId: string | null }[];
  ancestry: { childId: string; parentId: string; role: string }[];
};

export function parentStrainsForStrain(data: LineageData, strainId: string) {
  const strain = data.strains.find(row => row.id === strainId);
  const node = data.nodes.find(row => row.strainId === strainId);
  const linked = node ? data.ancestry.filter(edge => edge.childId === node.id && ["Maternal", "Paternal"].includes(edge.role)).flatMap(edge => {
    const parentId = data.nodes.find(row => row.id === edge.parentId)?.strainId;
    const parent = data.strains.find(row => row.id === parentId);
    return parent ? [parent] : [];
  }) : [];
  if (linked.length) return linked;
  return (knownStrainParents[strain?.name || ""] || []).flatMap(name => {
    const parent = data.strains.find(row => row.name === name);
    return parent ? [parent] : [];
  });
}

export function parentDescriptionsForStrain(data: LineageData, strainId: string) {
  return parentStrainsForStrain(data, strainId).map(parent => parent.description);
}

export function strainHarvestCycle(strain: HarvestStrain | null | undefined, parents: HarvestStrain[] = []) {
  if (strain?.harvestMin != null && strain.harvestMax != null) return { min: strain.harvestMin, max: strain.harvestMax, source: "Strain estimate" };
  const published = breederCycle(strain?.description);
  if (published) return { ...published, source: "Published strain cycle" };
  const parentCycles = parents.map(parent => parent.harvestMin != null && parent.harvestMax != null ? { min: parent.harvestMin, max: parent.harvestMax } : breederCycle(parent.description)).filter((cycle): cycle is NonNullable<typeof cycle> => cycle !== null);
  const parentCycle = parentCycles.length ? { min: Math.min(...parentCycles.map(cycle => cycle.min)), max: Math.max(...parentCycles.map(cycle => cycle.max)) } : null;
  if (parentCycle) return { ...parentCycle, source: "Parent strain estimates" };
  return { min: 80, max: 90, source: "Default estimate (80–90 days)" };
}

export function harvestWindow(plant: { harvestFrom: string; harvestTo: string; flowering: string; sprout?: string; germination?: string; durationMin: number | null; durationMax: number | null }, strain?: HarvestStrain | null, parents: HarvestStrain[] = []) {
  const cycle = strainHarvestCycle(strain, parents);
  const start = plant.sprout || plant.germination || "";
  const durationFrom = plant.flowering && plant.durationMin !== null ? shiftDate(plant.flowering, plant.durationMin) : "";
  const durationTo = plant.flowering && plant.durationMax !== null ? shiftDate(plant.flowering, plant.durationMax) : "";
  const cycleFrom = start ? shiftDate(start, cycle.min) : "";
  const cycleTo = start ? shiftDate(start, cycle.max) : "";
  const from = plant.harvestFrom || durationFrom || cycleFrom;
  const to = plant.harvestTo || durationTo || cycleTo || from;
  const source = plant.harvestFrom || plant.harvestTo ? "Manually set dates" : durationFrom || durationTo ? "Flowering duration" : start ? `${cycle.source} from ${plant.sprout ? "sprout" : "germination"}` : `Add a sprout or germination date · ${cycle.source}`;
  return { from, to, source, text: from ? dateLabel(from) + (to && to !== from ? " – " + dateLabel(to) : "") : "Not scheduled" };
}
