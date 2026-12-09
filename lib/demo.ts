import type { Prisma } from "@prisma/client";
import { dateKey, shiftDate } from "./domain";

export async function seedDemo(tx: Prisma.TransactionClient) {
  const today = dateKey();
  const offset = (days: number) => shiftDate(today, days);
  const strains = [
    ["blue", "Blue Dream", "Humboldt Seed Organization"],
    ["purple", "Purple Punch", "Barney’s Farm"],
    ["northern", "Northern Lights", "Sensi Seeds"],
    ["gelato", "Gelato 41", "Sherbinskis"],
    ["og", "OG Kush", "DNA Genetics"],
    ["jack", "Jack Herer", "Sensi Seeds"],
    ["berry", "Blueberry", "DJ Short"],
    ["haze", "Super Silver Haze", "Green House Seed Co."],
    ["larry", "Larry OG", ""],
    ["grand", "Granddaddy Purple", ""],
  ];
  const seedFields = { demo: true };
  for (const [id, name, breeder] of strains) {
    await tx.strain.create({ data: { id: "d-" + id, name, breeder, ...seedFields, node: { create: { id: "d-node-" + id, ...seedFields } } } });
  }
  await tx.space.createMany({ data: [
    { id: "d-tent-a", name: "Flower Tent", dimensions: "120 × 120 cm", equipment: "LED panel, circulation fan, carbon filter", environment: "Temperature and humidity logged in the journal.", ...seedFields },
    { id: "d-tent-b", name: "Veg Tent", dimensions: "90 × 90 cm", equipment: "LED bar, circulation fan", ...seedFields },
  ] });
  for (const [i, key] of ["blue", "purple", "northern", "gelato", "og", "jack"].entries()) {
    const id = "d-batch-" + key;
    const quantity = [12, 8, 10, 6, 7, 5][i];
    await tx.batch.create({ data: {
      id, strainId: "d-" + key, breeder: strains[i][2], quantity, original: quantity, generation: i === 3 ? "S1" : "F1",
      acquired: offset(-95 + i), storage: "Cold storage · Drawer A", source: "Breeder pack",
      lineage: ["Blueberry × Super Silver Haze", "Larry OG × Granddaddy Purple"][i] || "",
      ...seedFields, node: { create: { id: "d-node-batch-" + key, ...seedFields } },
      transactions: { create: { type: "Acquired", delta: quantity, date: offset(-95 + i), ...seedFields } },
    } });
  }
  const plantInfo = [
    ["blue", "BD-001", 73, "Flowering", "a"],
    ["purple", "PP-002", 61, "Flowering", "a"],
    ["northern", "NL-003", 32, "Vegetative", "b"],
    ["gelato", "GL-004", 24, "Vegetative", "b"],
    ["og", "OG-005", 11, "Seedling", "b"],
    ["jack", "JH-006", 8, "Seedling", "b"],
    ["blue", "BD-000", 153, "Harvested", "a"],
  ] as const;
  for (const [i, [key, code, age, stage, tent]] of plantInfo.entries()) {
    const id = "d-plant-" + code;
    await tx.plant.create({ data: { id, code, name: strains.find(row => row[0] === key)![1], strainId: "d-" + key, batchId: "d-batch-" + key,
      germination: offset(-age - 2), sprout: offset(-age), stage, sex: i < 4 || i === 6 ? "Female" : "Unknown", container: i < 4 ? "5 gal" : "1 gal",
      medium: "Living soil", flowering: i < 2 ? offset(-47 + i * 5) : i === 6 ? offset(-105) : "",
      harvestFrom: i < 2 ? offset(7 + i * 8) : "", harvestTo: i < 2 ? offset(12 + i * 8) : "",
      harvested: i === 6 ? offset(-46) : "", archived: i === 6, ...seedFields,
      node: { create: { id: "d-node-plant-" + code, ...seedFields } },
      assignments: { create: { spaceId: "d-tent-" + tent, from: offset(-age), to: i === 6 ? offset(-46) : null, ...seedFields } },
      ...(i < 3 ? { photos: { create: { id: "d-photo-" + key, date: offset(-i), caption: ["Flower canopy", "Flower detail", "Vegetative growth"][i], demoPath: "/demo/" + ["blue-dream", "purple-punch", "northern-lights"][i] + ".webp", ...seedFields } } } : {}),
    } });
  }
  await tx.photo.createMany({ data: [
    { id: "d-photo-blue-veg", plantId: "d-plant-BD-001", date: offset(-48), caption: "Vegetative growth", demoPath: "/demo/blue-dream-veg.webp", ...seedFields },
    { id: "d-photo-blue-early", plantId: "d-plant-BD-001", date: offset(-26), caption: "Early flowering", demoPath: "/demo/blue-dream-early-flower.webp", ...seedFields },
  ] });
  await tx.ancestry.createMany({ data: [
    ...plantInfo.map(([key, code]) => ({ childId: "d-node-plant-" + code, parentId: "d-node-batch-" + key, role: "Origin", ...seedFields })),
    ...["blue", "purple", "northern", "gelato", "og", "jack"].map(key => ({ childId: "d-node-batch-" + key, parentId: "d-node-" + key, role: "Origin", ...seedFields })),

    { childId: "d-node-blue", parentId: "d-node-berry", role: "Maternal", ...seedFields },
    { childId: "d-node-blue", parentId: "d-node-haze", role: "Paternal", ...seedFields },
    { childId: "d-node-purple", parentId: "d-node-larry", role: "Maternal", ...seedFields },
    { childId: "d-node-purple", parentId: "d-node-grand", role: "Paternal", ...seedFields },
  ] });
  await tx.project.create({ data: { id: "d-project-1", name: "Blue Horizon", motherId: "d-plant-BD-001", fatherId: "d-plant-PP-002", generation: "F1", started: offset(-18), crossed: offset(-5), status: "In progress", description: "Document the first generation and retain parent records.", ...seedFields } });
  await tx.project.create({ data: { id: "d-project-2", name: "Northern Selection", motherId: "d-plant-NL-003", generation: "S1", started: offset(-7), status: "Planned", description: "Record phenotype observations.", ...seedFields } });
  await tx.project.create({ data: { id: "d-project-3", name: "Blue Dream Preservation", motherId: "d-plant-BD-000", generation: "S1", started: offset(-108), crossed: offset(-89), completed: offset(-44), status: "Completed", description: "Historical preservation record. The maternal plant and resulting batch are retained in the archive.", ...seedFields } });
  await tx.batch.create({ data: { id: "d-batch-blue-s1", strainId: "d-blue", quantity: 0, original: 5, generation: "S1", acquired: offset(-44), storage: "Cold storage · Drawer B", source: "Blue Dream Preservation", projectId: "d-project-3", ...seedFields,
    node: { create: { id: "d-node-batch-blue-s1", ...seedFields } },
    transactions: { create: [{ type: "Produced", delta: 5, date: offset(-44), ...seedFields }, { type: "Gifted", delta: -5, date: offset(-29), ...seedFields }] },
  } });
  await tx.ancestry.create({ data: { childId: "d-node-batch-blue-s1", parentId: "d-node-plant-BD-000", role: "Maternal", ...seedFields } });
  await tx.milestone.create({ data: { id: "d-milestone-1", projectId: "d-project-1", date: offset(-3), title: "Parent records reviewed", notes: "Parent photographs added to the cultivation records.", ...seedFields } });
  const journal = [
    ["Watered Flower Tent", "Watering", "a", "BD-001", 0, "Recorded pot weights and watered both flowering plants."],
    ["Canopy check", "General observations", "b", "NL-003", -1, "New growth photographed during the morning check."],
    ["Humidity adjustment", "Environmental changes", "a", "PP-002", -2, "Updated the environmental log after checking the sensor."],
    ["Feeding log", "Feeding", "b", "GL-004", -4, "Recorded a feeding event in the vegetative tent."],
  ] as const;
  for (const [i, [title, category, space, code, days, notes]] of journal.entries()) {
    await tx.journal.create({ data: { id: "d-journal-" + i, title, category, spaceId: "d-tent-" + space, date: offset(days) + "T09:30", notes,
      temperature: [24, 25, 23, 24][i], humidity: [56, 62, 58, 60][i], ...seedFields,
      plants: { create: [{ plantId: "d-plant-" + code }, ...(i === 0 ? [{ plantId: "d-plant-PP-002" }] : [])] },
    } });
  }
  await tx.reminder.createMany({ data: [
    { id: "d-reminder-1", title: "Check trichomes", notes: "Blue Dream · Flower Tent", date: offset(1), ...seedFields },
    { id: "d-reminder-2", title: "Water vegetative plants", notes: "Veg Tent", date: offset(2), ...seedFields },
    { id: "d-reminder-3", title: "Rotate plant containers", notes: "Flower Tent", date: offset(4), ...seedFields },
  ] });
}
