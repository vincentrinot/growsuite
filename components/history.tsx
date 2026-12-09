"use client";
import { CalendarDays, ChevronLeft, ChevronRight, Download, History, Leaf, Moon, Plus, Sun, Upload } from "lucide-react";
import { useState } from "react";
import { dateKey, dateLabel, daysBetween, harvestWindow, parentStrainsForStrain, shiftDate } from "@/lib/domain";
import { Empty, PageTitle, SectionTitle } from "./common";
import { Dialog } from "./forms";
import { useWorkspace, type View } from "./state";
import { Button } from "./ui/button";

type CalendarEvent = { id: string; from: string; to: string; title: string; type: string; target: View | "reminder"; record: string; done?: boolean; reminderKind?: string; plantId?: string | null };

export function Calendar() {
  const { data, today, open, go, mutate } = useWorkspace();
  const [month, setMonth] = useState(today.slice(0, 7) + "-01");
  const [selected, setSelected] = useState(today);
  const [kind, setKind] = useState("");
  const [error, setError] = useState("");
  const events: CalendarEvent[] = data.plants.flatMap(plant => {
    const strain = data.strains.find(row => row.id === plant.strainId);
    const harvest = harvestWindow(plant, strain, parentStrainsForStrain(data, plant.strainId));
    return [
      ["Germination", plant.germination, plant.germination], ["Flowering", plant.flowering, plant.flowering],
      ["Estimated harvest", harvest.from, harvest.to], ["Harvest", plant.harvested, plant.harvested],
    ].filter(([, from]) => from).map(([type, from, to]) => ({ id: plant.id + type, from, to, title: plant.name, type, target: "plants", record: plant.id }));
  });
  for (const row of data.journal) events.push({ id: row.id, from: row.date.slice(0, 10), to: row.date.slice(0, 10), title: row.title, type: "Journal", record: row.id, target: "journal" });
  for (const row of data.reminders) events.push({ id: row.id, from: row.date.slice(0, 10), to: row.date.slice(0, 10), title: row.title, type: "Reminder", record: row.id, target: "reminder", done: row.done, reminderKind: row.kind, plantId: row.plantId });
  const first = new Date(month + "T12:00:00");
  const start = shiftDate(month, -first.getDay());
  const following = new Date(first.getFullYear(), first.getMonth() + 1, 1);
  const cellCount = Math.ceil((first.getDay() + daysBetween(month, dateKey(following))) / 7) * 7;
  const onDay = (day: string) => events.filter(event => (!kind || event.type === kind) && event.from <= day && event.to >= day);
  const selectedEvents = onDay(selected);
  const move = (delta: number) => {
    const date = dateKey(new Date(first.getFullYear(), first.getMonth() + delta, 1));
    setMonth(date);
    setSelected(date);
  };
  return <><PageTitle title="Calendar" subtitle="See plant milestones, harvest windows, journal entries and reminders." actions={<Button onClick={() => open({ kind: "reminder", defaults: { date: selected } })}><Plus size={17} /> Add reminder</Button>} />
    <div className="calendar-layout">
      <section className="panel calendar">
        <div className="calendar-toolbar"><strong>{dateLabel(month, { month: "long", year: "numeric" })}</strong><div>
          <Button variant="secondary" size="icon" aria-label="Previous month" onClick={() => move(-1)}><ChevronLeft size={17} /></Button>
          <Button variant="secondary" size="small" onClick={() => { setMonth(today.slice(0, 7) + "-01"); setSelected(today); }}>Today</Button>
          <Button variant="secondary" size="icon" aria-label="Next month" onClick={() => move(1)}><ChevronRight size={17} /></Button>
        </div></div>
        <div className="calendar-grid">{["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"].map(title => <span className="weekday" key={title}>{title}</span>)}
          {Array.from({ length: cellCount }, (_, i) => {
            const date = shiftDate(start, i);
            const rows = onDay(date);
            return <button key={date} aria-pressed={date === selected} aria-label={dateLabel(date, { month: "long", day: "numeric", year: "numeric" }) + `, ${rows.length} events`} className={`calendar-day ${date === selected ? "selected" : ""} ${date === today ? "today" : ""} ${date.slice(0, 7) !== month.slice(0, 7) ? "off-month" : ""}`} onClick={() => setSelected(date)}>
              <span>{Number(date.slice(-2))}</span><div className="day-events">{rows.slice(0, 2).map(event => <small className={`event-${event.type.toLowerCase().split(" ")[0]}`} key={event.id}>{event.title}</small>)}{rows.length > 2 && <small>+{rows.length - 2} more</small>}</div>
            </button>;
          })}
        </div>
      </section>
      <section className="panel record-panel calendar-agenda"><SectionTitle>{dateLabel(selected, { month: "long", day: "numeric" })}</SectionTitle><select aria-label="Event type" value={kind} onChange={event => setKind(event.target.value)}><option value="">All event types</option>{["Germination", "Flowering", "Estimated harvest", "Harvest", "Journal", "Reminder"].map(type => <option key={type}>{type}</option>)}</select>
        {!selectedEvents.length && <Empty text="No events for this date." />}
        {selectedEvents.map(event => <div key={event.id} className="agenda-line"><button className="simple-row" onClick={() => event.target === "reminder" ? open({ kind: "reminder", id: event.record }) : go(event.target, event.record)}><CalendarDays size={17} /><span><strong>{event.title}</strong><small>{event.type}{event.done ? " · Completed" : ""}</small></span></button>
          {event.target === "reminder" && event.reminderKind === "Watering" && !event.done && event.plantId ? <Button size="small" variant="secondary" onClick={() => open({ kind: "journal", defaults: { category: "Watering", plantIds: [event.plantId] } })}>Watered</Button> : event.target === "reminder" && <input type="checkbox" aria-label={`Complete ${event.title}`} checked={Boolean(event.done)} onChange={e => { setError(""); void mutate("toggleReminder", { id: event.record, done: e.target.checked }).catch(err => setError(err.message)); }} />}</div>)}
        {error && <p className="form-error" role="alert">{error}</p>}
      </section>
    </div>
  </>;
}

export function Settings() {
  const { data, mutate } = useWorkspace();
  const [mode, setMode] = useState<"demo" | "restore" | null>(null);
  const [file, setFile] = useState<File>();
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");
  const hasDemo = [...data.strains, ...data.plants, ...data.projects, ...data.spaces, ...data.batches, ...data.journal, ...data.reminders, ...data.photos].some(row => row.demo);
  async function run(action: string, input: Record<string, unknown>, success: string) {
    setBusy(true); setError(""); setMessage("");
    try { await mutate(action, input); setMessage(success); setMode(null); setFile(undefined); }
    catch (exception) { setError(exception instanceof Error ? exception.message : "Something went wrong."); }
    finally { setBusy(false); }
  }
  return <><PageTitle title="Settings" subtitle="Manage your workspace appearance, exports and backups." />
    {message && <p className="form-success" role="status">{message}</p>}{error && !mode && <p className="form-error" role="alert">{error}</p>}
    <div className="settings-stack">
      <section className="panel settings-panel"><div className="metric-icon metric-green"><Sun size={20} /></div><div><h2>Appearance</h2><p>Choose a light or dark workspace theme.</p><div className="segmented">
        <button className={data.workspace.theme === "dark" ? "selected" : ""} disabled={busy} onClick={() => void run("theme", { theme: "dark" }, "Dark theme selected.")}><Moon size={16} /> Dark</button>
        <button className={data.workspace.theme === "light" ? "selected" : ""} disabled={busy} onClick={() => void run("theme", { theme: "light" }, "Light theme selected.")}><Sun size={16} /> Light</button>
      </div></div></section>
      <section className="panel settings-panel"><div className="metric-icon metric-blue"><Download size={20} /></div><div><h2>Data export</h2><p>Download workspace records for reporting or analysis.</p>
        <div className="section-actions"><Button asChild variant="secondary"><a href="/api/workspace?format=json" download><Download size={16} /> Export JSON</a></Button><Button asChild variant="secondary"><a href="/api/workspace?format=csv" download><Download size={16} /> Export CSV</a></Button></div>
      </div></section>
      <section className="panel settings-panel"><div className="metric-icon metric-gold"><History size={20} /></div><div><h2>Backup and restore</h2><p>Download a complete backup of your records and original photographs, or restore a previous backup.</p>
        <div className="section-actions"><Button asChild variant="secondary"><a href="/api/workspace?format=backup" download><Download size={16} /> Download backup</a></Button><Button variant="secondary" onClick={() => { setFile(undefined); setError(""); setMode("restore"); }}><Upload size={16} /> Restore backup</Button></div>
      </div></section>
      <section className="panel settings-panel"><div className="metric-icon metric-purple"><Leaf size={20} /></div><div><h2>Demonstration data</h2><p>{hasDemo ? "Remove sample records and keep records you have created or edited, along with the records they depend on." : "There are no removable sample records in this workspace."}</p>
        <Button variant="danger" disabled={!hasDemo || busy} onClick={() => { setError(""); setMode("demo"); }}>Remove demo data</Button>
      </div></section>
    </div>
    {mode && <Dialog title={mode === "restore" ? "Restore a backup" : "Remove demo data"} close={() => { if (!busy) setMode(null); }}>
      <div className="record-form"><p>{mode === "restore" ? "Restoring replaces the entire current workspace, including photographs." : "Sample records without links to your work will be permanently removed."}</p>
      {mode === "restore" && <input aria-label="Backup file" type="file" accept=".json,application/json" onChange={e => setFile(e.target.files?.[0])} />}
      {error && <p className="form-error" role="alert">{error}</p>}
      <footer className="dialog-footer"><Button variant="secondary" disabled={busy} onClick={() => setMode(null)}>Cancel</Button><Button variant="danger" disabled={busy || mode === "restore" && !file} onClick={async () => {
        if (mode === "demo") { await run("clearDemo", {}, "Demonstration data removed."); return; }
        if (!file) return;
        try { await run("restore", { backup: JSON.parse(await file.text()) }, "Workspace restored."); }
        catch { setError("Choose a valid GrowSuite backup file."); }
      }}>{busy ? "Working…" : mode === "restore" ? "Replace workspace" : "Remove demo data"}</Button></footer></div>
    </Dialog>}
  </>;
}
