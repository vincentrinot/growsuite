"use client";
import { ArrowUpRight, BookOpen, CalendarDays, Camera, Check, ChevronDown, Clock3, Dna, Droplets, Flower2, Leaf, MapPin, Plus, Sprout, Wheat } from "lucide-react";
import { useMemo, useState } from "react";
import { countedSeeds, dateLabel, daysBetween, harvestWindow, parentStrainsForStrain, plantStage, reminderDateLabel } from "@/lib/domain";
import { breederImageFor } from "@/lib/breeder-images";
import { Empty, PageTitle, SectionTitle, Stage, categoryIcons, stageIcons } from "./common";
import { type Plant, photoUrl, plantSpace, sortPlants, strainName, useWorkspace } from "./state";
import { PlantCardGrid, PlantSortSelect } from "./plant-order";
import { Button } from "./ui/button";

export function PlantCard({ plant }: { plant: Plant }) {
  const { data, today, go } = useWorkspace();
  const photos = data.photos.filter(photo => photo.plantId === plant.id || (photo.journalId && data.journalPlants.some(link => link.journalId === photo.journalId && link.plantId === plant.id)));
  const photo = photos.at(0);
  const ageDate = plant.sprout || plant.germination;
  const age = ageDate ? Math.max(0, daysBetween(ageDate, plant.harvested || today)) : null;
  const space = plantSpace(data, plant.id);
  const strain = data.strains.find(strain => strain.id === plant.strainId);
  const referenceName = strain?.name || "";
  const strainPhoto = !photo ? data.photos.find(item => item.strainId === plant.strainId) : undefined;
  const breederImage = !photo && !strainPhoto ? breederImageFor(referenceName) : undefined;
  const harvest = harvestWindow(plant, strain, parentStrainsForStrain(data, plant.strainId));
  return <button className="plant-card" onClick={() => go("plants", plant.id)}>
    <div className="plant-image">
      {photo ? <img src={photoUrl(photo)} alt={photo.caption || plant.name} /> : strainPhoto ? <><img src={photoUrl(strainPhoto)} alt={`Strain reference for ${referenceName}`} /><span className="plant-reference-label">Strain reference</span></> : breederImage ? <><img src={breederImage.path} alt={`Reference photo of ${referenceName} featured by Mephisto Genetics`} /><span className="plant-reference-label">Breeder reference</span></> : <Sprout size={42} strokeWidth={1} />}
      <Stage stage={plantStage(plant)} />
      <span className="plant-open"><ArrowUpRight size={16} /></span>
    </div>
    <div className="plant-content">
      <div className="plant-name"><h3>{plant.name}</h3><span>{plant.code}</span></div>
      {(plant.name !== strainName(data, plant.strainId)) && <p className="strain-sub">{strainName(data, plant.strainId)}</p>}
      <div className="plant-meta"><span><Clock3 size={14} />{age === null ? "Age unknown" : `${age} days · ${Math.floor(age / 7)}w ${age % 7}d`}</span>{space && <span><MapPin size={14} />{space.name}</span>}</div>
      <div className="plant-harvest"><span><CalendarDays size={14} /> Est. harvest</span><strong>{harvest.text}</strong></div>
      <small className="harvest-source">{harvest.source}</small>
    </div>
  </button>;
}

export function JournalRows({ entries, compact = false }: { entries: ReturnType<typeof useWorkspace>["data"]["journal"]; compact?: boolean }) {
  const { data, go } = useWorkspace();
  if (!entries.length) return <Empty text="No journal entries yet." />;
  return <div className="journal-rows">{entries.map(entry => {
    const Icon = categoryIcons[entry.category as keyof typeof categoryIcons] || BookOpen;
    const space = data.spaces.find(s => s.id === entry.spaceId);
    return <button onClick={() => go("journal", entry.id)} className="journal-row" key={entry.id}>
      <span className={`activity-icon activity-${entry.category.toLowerCase().split(" ")[0]}`}><Icon size={17} /></span>
      <span className="journal-row-copy"><strong>{entry.title}</strong><small>{entry.category}{space ? " · " + space.name : ""}</small>{!compact && entry.notes && <span className="journal-note">{entry.notes}</span>}</span>
      <time>{dateLabel(entry.date)}</time>
    </button>;
  })}</div>;
}

export function Overview() {
  const { data, go, today, open, mutate, showPhotos } = useWorkspace();
  const [filter, setFilter] = useState("All plants");
  const [showAll, setShowAll] = useState(false);
  const [error, setError] = useState("");
  const active = useMemo(() => sortPlants(data.plants.filter(plant => !plant.archived), data.workspace.plantSort), [data.plants, data.workspace.plantSort]);
  const growing = active.filter(plant => plantStage(plant) !== "Germinating");
  const germinatingCount = active.length - growing.length;
  const filtered = filter === "All plants" ? active : active.filter(plant => plantStage(plant) === filter);
  const windowFor = (plant: Plant) => {
    const strain = data.strains.find(row => row.id === plant.strainId);
    return harvestWindow(plant, strain, parentStrainsForStrain(data, plant.strainId));
  };
  const upcoming = active.filter(plant => { const window = windowFor(plant); return window.from && window.to >= today; }).sort((a, b) => windowFor(a).from.localeCompare(windowFor(b).from));
  const seedCount = countedSeeds(data.batches);
  const projects = data.projects.filter(project => ["Planned", "In progress"].includes(project.status));
  const pending = data.reminders.filter(reminder => !reminder.done);
  const photos = data.photos.slice(0, 3);
  const stats = [
    { name: "Growing plants", value: growing.length, context: `${growing.filter(p => plantStage(p) === "Flowering").length} in flowering · ${germinatingCount} germinating`, icon: Sprout, target: "plants", color: "green" },
    { name: "Seeds in vault", value: seedCount.seeds, context: `Across ${seedCount.batches} counted seed batches`, icon: Wheat, target: "seeds", color: "gold" },
    { name: "Breeding projects", value: projects.length, context: "Active projects", icon: Dna, target: "projects", color: "purple" },
    { name: "Harvest windows", value: upcoming.length, context: upcoming.length ? `Next begins ${dateLabel(windowFor(upcoming[0]).from)}` : "No upcoming windows", icon: CalendarDays, target: "calendar", color: "blue" },
  ] as const;
  return <>
    <PageTitle title="Cultivation Overview" subtitle="Here’s what’s happening in your grow today." actions={<>
      <Button variant="secondary" onClick={() => open({ kind: "journal" })}><BookOpen size={17} /> Log entry</Button>
      <Button onClick={() => open({ kind: "plant" })}><Plus size={19} /> Add plant</Button>
    </>} />
    <div className="metric-grid">{stats.map(({ name, value, context, icon: Icon, target, color }) => <button className="metric" key={name} onClick={() => go(target)}>
      <span className={`metric-icon metric-${color}`}><Icon size={19} strokeWidth={1.7} /></span><ArrowUpRight className="metric-arrow" size={15} />
      <span className="metric-label">{name}</span><strong>{value}</strong><small>{context}</small>
    </button>)}</div>
    <div className="dashboard-grid">
      <div className="dashboard-main">
        <section>
          <SectionTitle actions={<div className="section-actions"><PlantSortSelect /><button className="text-button" onClick={() => go("plants")}>View all plants <ArrowUpRight size={14} /></button></div>}>Active plants</SectionTitle>
          <div className="plant-tabs" aria-label="Filter by cultivation stage">{["All plants", "Flowering", "Vegetative", "Seedling", "Germinating"].map(stage => {
            const Icon = stageIcons[stage as keyof typeof stageIcons];
            const count = stage === "All plants" ? active.length : active.filter(p => plantStage(p) === stage).length;
            return <button aria-pressed={filter === stage} className={filter === stage ? "selected" : ""} onClick={() => { setFilter(stage); setShowAll(false); }} key={stage}>{Icon && <Icon size={14} />}{stage}<span>{count}</span></button>;
          })}</div>
          {filtered.length ? <PlantCardGrid className="plant-grid" plants={filtered.slice(0, showAll ? filtered.length : 3)} canReorder={filter === "All plants" && (showAll || filtered.length <= 3)} /> : <Empty text="No plants in this stage." action="Add plant" onClick={() => open({ kind: "plant" })} />}
          {filtered.length > 3 && <button className="text-button show-plants" onClick={() => setShowAll(!showAll)} aria-expanded={showAll}><ChevronDown size={15} />{showAll ? "Show fewer plants" : `Show ${filtered.length - 3} more plants`}</button>}
        </section>
        <section className="dashboard-journal">
          <SectionTitle actions={<button className="text-button" onClick={() => go("journal")}>Open journal <ArrowUpRight size={14} /></button>}>Recent journal</SectionTitle>
          <div className="panel"><JournalRows entries={data.journal.slice(0, 4)} compact /></div>
        </section>
        <section>
          <SectionTitle actions={<button className="text-button" onClick={() => go("projects")}>View projects <ArrowUpRight size={14} /></button>}>Breeding projects</SectionTitle>
          <div className="panel list-panel">{projects.length ? projects.slice(0, 3).map(project => <button className="simple-row" key={project.id} onClick={() => go("projects", project.id)}><Dna size={18} /><span><strong>{project.name}</strong><small>{project.generation || "Generation unknown"} · {project.status}</small></span><ArrowUpRight size={15} /></button>) : <Empty text="No active breeding projects." />}</div>
        </section>
      </div>
      <aside className="dashboard-rail">
        <section className="panel rail-panel">
          <div className="rail-title"><span className="rail-icon"><CalendarDays size={18} /></span><h2>Upcoming</h2><button aria-label="Open calendar" className="icon-action" onClick={() => go("calendar")}><ArrowUpRight size={15} /></button></div>
          <div className="upcoming-list">{pending.slice(0, 3).map(item => <div className="upcoming-row" key={item.id}>
            <div className="date-tile"><span>{dateLabel(item.date, { month: "short" })}</span><strong>{dateLabel(item.date, { day: "numeric" })}</strong></div>
            <button className="upcoming-copy" onClick={() => open({ kind: "reminder", id: item.id })}><strong>{item.title}</strong><small>{item.kind === "Watering" ? reminderDateLabel(item.date) : item.notes || "Reminder"}</small></button>
            <button className={`complete-reminder${item.kind === "Watering" ? " watering-reminder" : ""}`} aria-label={item.kind === "Watering" && item.plantId ? `Log watering for ${item.title}` : `Complete ${item.title}`} onClick={() => { if (item.kind === "Watering" && item.plantId) { open({ kind: "journal", defaults: { category: "Watering", plantIds: [item.plantId] } }); return; } setError(""); void mutate("toggleReminder", { id: item.id, done: true }).catch(e => setError(e.message)); }}>{item.kind === "Watering" ? <Droplets size={13} /> : <Check size={13} />}</button>
          </div>)}
          {!pending.length && <p className="muted rail-empty">You’re caught up on reminders.</p>}
          {error && <p className="form-error">{error}</p>}</div>
          <button className="rail-footer" onClick={() => open({ kind: "reminder" })}><Plus size={16} /> Add reminder</button>
        </section>
        <section className="panel rail-panel harvest-panel">
          <div className="rail-title"><span className="rail-icon gold"><Flower2 size={18} /></span><h2>Harvest outlook</h2><button aria-label="Open harvest calendar" className="icon-action" onClick={() => go("calendar")}><ArrowUpRight size={15} /></button></div>
          {upcoming.length ? upcoming.slice(0, 3).map(plant => <button className="harvest-row" onClick={() => go("plants", plant.id)} key={plant.id}>
            <span className="harvest-dot" /><span><strong>{plant.name}</strong><small>{windowFor(plant).text}</small></span><span className="harvest-code">{plant.code}</span>
          </button>) : <p className="muted rail-empty">No estimated harvest windows.</p>}
        </section>
        <section className="panel rail-panel quick-panel">
          <div className="rail-title"><span className="rail-icon blue"><BookOpen size={17} /></span><h2>Quick log</h2></div>
          <div className="quick-buttons">
            {[[Droplets, "Watering"], [Leaf, "Feeding"], [BookOpen, "General observations"], [Camera, "Photographs"]].map(([Item, category]) => {
              const Icon = Item as typeof Droplets;
              return <button key={String(category)} onClick={() => open({ kind: "journal", defaults: { category } })}><Icon size={16} />{category === "Watering" ? "Mark watered" : category === "General observations" ? "Observation" : category === "Photographs" ? "Photo" : String(category)}</button>;
            })}
          </div>
        </section>
        <section className="panel rail-panel">
          <div className="rail-title"><span className="rail-icon"><Camera size={17} /></span><h2>Recent photos</h2></div>
          <div className="mini-gallery">{photos.map((photo, i) => <button key={photo.id} onClick={() => showPhotos(photos, i)}><img src={photoUrl(photo)} alt={photo.caption || "Plant photo"} loading="lazy" /></button>)}</div>
          {!photos.length && <p className="muted rail-empty">Photos from your records appear here.</p>}
        </section>
        <section className="panel rail-panel">
          <div className="rail-title"><span className="rail-icon gold"><Wheat size={17} /></span><h2>Seed vault</h2><button aria-label="Open seed vault" className="icon-action" onClick={() => go("seeds")}><ArrowUpRight size={15} /></button></div>
          <p className="seed-summary"><strong>{seedCount.seeds} seeds</strong> <span>in {seedCount.batches} counted batches</span></p>
        </section>
      </aside>
    </div>
  </>;
}
