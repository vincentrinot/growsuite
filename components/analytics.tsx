"use client";
import { useState } from "react";
import { Area, AreaChart, Bar, BarChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";
import { dateLabel, daysBetween } from "@/lib/domain";
import { Empty, PageTitle, SectionTitle } from "./common";
import { strainName, useWorkspace } from "./state";

export function Analytics() {
  const { data } = useWorkspace();
  const [strain, setStrain] = useState("");
  const [batch, setBatch] = useState("");
  const [space, setSpace] = useState("");
  const [generation, setGeneration] = useState("");
  const [from, setFrom] = useState("");
  const [to, setTo] = useState("");
  const inRange = (date: string) => (!from || date.slice(0, 10) >= from) && (!to || date.slice(0, 10) <= to);
  const filteredBatches = data.batches.filter(row => (!strain || row.strainId === strain) && (!batch || row.id === batch) && (!generation || row.generation === generation));
  const batchIds = new Set(filteredBatches.map(row => row.id));
  const matchingPlants = data.plants.filter(row => (!strain || row.strainId === strain) && (!(batch || generation) || row.batchId && batchIds.has(row.batchId)) && (!space || data.assignments.some(assignment => assignment.plantId === row.id && assignment.spaceId === space)));
  const plants = matchingPlants.filter(row => [row.germination, row.sprout, row.flowering, row.harvested, row.createdAt].some(date => date && inRange(date)));
  const plantIds = new Set(matchingPlants.map(row => row.id));
  const completed = matchingPlants.filter(row => row.harvested && inRange(row.harvested));
  const journal = data.journal.filter(row => inRange(row.date) && (!space || row.spaceId === space) && (!(strain || batch || generation) || data.journalPlants.some(association => association.journalId === row.id && plantIds.has(association.plantId))));
  const inventory = data.transactions.filter(row => batchIds.has(row.batchId) && inRange(row.date) && (!space || row.plantId && plantIds.has(row.plantId) || matchingPlants.some(plant => plant.batchId === row.batchId)));
  const duration = completed.flatMap(row => row.sprout || row.germination ? [daysBetween(row.sprout || row.germination, row.harvested)] : []).filter(value => value >= 0);
  const floweringDurations = completed.flatMap(row => row.flowering ? [daysBetween(row.flowering, row.harvested)] : []).filter(value => value >= 0);
  const average = (values: number[]) => values.length ? Math.round(values.reduce((sum, value) => sum + value, 0) / values.length) + " d" : "—";
  const months = Array.from(new Set([...journal.map(row => row.date), ...inventory.map(row => row.date), ...completed.map(row => row.harvested)].map(date => date.slice(0, 7)))).sort();
  const activity = months.map(month => ({ label: dateLabel(month + "-01", { month: "short", year: "2-digit" }),
    journal: journal.filter(row => row.date.startsWith(month)).length,
    seeds: inventory.filter(row => row.date.startsWith(month)).reduce((sum, row) => sum + row.delta, 0),
    completed: completed.filter(row => row.harvested.startsWith(month)).length }));
  const readings = [...journal].reverse().filter(row => row.temperature !== null || row.humidity !== null).map(row => ({ label: dateLabel(row.date), temperature: row.temperature, humidity: row.humidity }));
  const cards = [
    ["Plants recorded", plants.length], ["Completed cycles", completed.length], ["Average grow", average(duration)],
    ["Average flowering", average(floweringDurations)], ["Journal entries", journal.length], ["Net seed movement", inventory.reduce((sum, row) => sum + row.delta, 0)],
  ];
  const tooltipStyle = { background: "var(--panel)", border: "1px solid var(--line)", borderRadius: 8, color: "var(--text)" };
  const axis = { fontSize: 12, fill: "var(--muted)" };
  return <><PageTitle title="Analytics" subtitle="Review completed grows, seed movement and observations over time." />
    <div className="filter-bar analytics-filter">
      <select aria-label="Filter by strain" value={strain} onChange={e => { setStrain(e.target.value); setBatch(""); }}><option value="">All strains</option>{data.strains.map(row => <option key={row.id} value={row.id}>{row.name}</option>)}</select>
      <select aria-label="Filter by seed batch" value={batch} onChange={e => setBatch(e.target.value)}><option value="">All batches</option>{data.batches.filter(row => !strain || row.strainId === strain).map(row => <option key={row.id} value={row.id}>{strainName(data, row.strainId)} · {row.generation || row.acquired}</option>)}</select>
      <select aria-label="Filter by space" value={space} onChange={e => setSpace(e.target.value)}><option value="">All spaces</option>{data.spaces.map(row => <option key={row.id} value={row.id}>{row.name}</option>)}</select>
      <select aria-label="Filter by generation" value={generation} onChange={e => setGeneration(e.target.value)}><option value="">All generations</option>{[...new Set(data.batches.map(row => row.generation).filter(Boolean))].sort().map(value => <option key={value}>{value}</option>)}</select>
      <label>From <input aria-label="From date" type="date" value={from} max={to || undefined} onChange={e => setFrom(e.target.value)} /></label>
      <label>To <input aria-label="To date" type="date" value={to} min={from || undefined} onChange={e => setTo(e.target.value)} /></label>
    </div>
    <div className="metric-grid analytics-metrics">{cards.map(([label, value]) => <div className="metric" key={label}><span className="metric-label">{label}</span><strong>{value}</strong></div>)}</div>
    <div className="record-top charts">
      <section className="panel record-panel"><SectionTitle>Recorded activity</SectionTitle><p className="chart-key"><span>Journal entries</span><span>Completed cycles</span><span>Net seed movement</span></p>{activity.length ? <div className="chart"><ResponsiveContainer width="100%" height="100%"><BarChart data={activity}><CartesianGrid vertical={false} stroke="var(--line)" /><XAxis dataKey="label" tick={axis} tickLine={false} /><YAxis tick={axis} tickLine={false} width={34} /><Tooltip contentStyle={tooltipStyle} cursor={{ fill: "var(--soft)" }} />
        <Bar dataKey="journal" name="Journal entries" fill="#8db99c" radius={[4, 4, 0, 0]} /><Bar dataKey="completed" name="Completed cycles" fill="#a895bf" radius={[4, 4, 0, 0]} /><Bar dataKey="seeds" name="Net seed movement" fill="#c29b67" radius={[4, 4, 0, 0]} /></BarChart></ResponsiveContainer></div> : <Empty text="No activity for the current filters." />}</section>
      <section className="panel record-panel"><SectionTitle>Environmental measurements</SectionTitle><p className="chart-key environment-key"><span>Temperature (°C)</span><span>Humidity (%)</span></p>{readings.length ? <div className="chart"><ResponsiveContainer width="100%" height="100%"><AreaChart data={readings}><CartesianGrid vertical={false} stroke="var(--line)" /><XAxis dataKey="label" tick={axis} tickLine={false} /><YAxis yAxisId="temperature" tick={axis} tickLine={false} width={30} /><YAxis yAxisId="humidity" orientation="right" domain={[0, 100]} tick={axis} tickLine={false} width={30} /><Tooltip contentStyle={tooltipStyle} />
        <Area yAxisId="temperature" dataKey="temperature" name="Temperature" unit=" °C" stroke="#8db99c" fill="#8db99c" fillOpacity={0.16} connectNulls /><Area yAxisId="humidity" dataKey="humidity" name="Humidity" unit="%" stroke="#9aaac9" fill="#9aaac9" fillOpacity={0.14} connectNulls /></AreaChart></ResponsiveContainer></div> : <Empty text="No environmental readings for the current filters." />}</section>
    </div>
    <section className="record-section"><SectionTitle>Completed cultivation cycles</SectionTitle>{completed.length ? <div className="panel table-scroll"><table><thead><tr><th>Plant</th><th>Strain</th><th>Harvested</th><th>Grow duration</th><th>Flowering duration</th></tr></thead><tbody>{completed.map(row => <tr key={row.id}><td>{row.name}</td><td>{strainName(data, row.strainId)}</td><td>{dateLabel(row.harvested)}</td><td>{row.sprout || row.germination ? daysBetween(row.sprout || row.germination, row.harvested) + " days" : "—"}</td><td>{row.flowering ? daysBetween(row.flowering, row.harvested) + " days" : "—"}</td></tr>)}</tbody></table></div> : <Empty text="No completed cycles for the current filters." />}</section>
  </>;
}

