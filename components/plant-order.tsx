"use client";
import { GripVertical } from "lucide-react";
import { Fragment, useState, type PointerEvent } from "react";
import { plantStage } from "@/lib/domain";
import { type Plant, useWorkspace } from "./state";
import { PlantCard } from "./overview";

export function PlantSortSelect() {
  const { data, mutate } = useWorkspace();
  const [error, setError] = useState("");
  return <><label className="plant-sort-label">Order
    <select aria-label="Plant order" value={data.workspace.plantSort} onChange={event => {
      setError("");
      void mutate("setPlantSort", { sort: event.target.value }).catch(error => setError(error.message));
    }}>
      <option value="stage">Growth stage</option>
      <option value="youngest">Youngest first</option>
      <option value="oldest">Oldest first</option>
      <option value="custom">My arrangement</option>
    </select>
  </label>{error && <span className="form-error" role="alert">{error}</span>}</>;
}

export function PlantCardGrid({ plants, className, archived = false, canReorder = false, sections }: { plants: Plant[]; className: string; archived?: boolean; canReorder?: boolean; sections?: { index: number; title: string; count: number; description?: string }[] }) {
  const { mutate } = useWorkspace();
  const [dragged, setDragged] = useState<string | null>(null);
  const [over, setOver] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const order = (source: string, target: string) => {
    if (source === target || saving) return;
    const sourcePlant = plants.find(row => row.id === source);
    const targetPlant = plants.find(row => row.id === target);
    if (!sourcePlant || !targetPlant) return;
    if (sections && (plantStage(sourcePlant) === "Germinating") !== (plantStage(targetPlant) === "Germinating")) return;
    const ids = plants.map(plant => plant.id);
    const targetIndex = ids.indexOf(target);
    ids.splice(ids.indexOf(source), 1);
    ids.splice(targetIndex, 0, source);
    setError("");
    setSaving(true);
    void mutate("reorderPlants", { ids, archived }).catch(error => setError(error.message)).finally(() => setSaving(false));
  };
  const pointTarget = (event: PointerEvent<HTMLElement>) => document.elementFromPoint(event.clientX, event.clientY)?.closest<HTMLElement>("[data-plant-id]")?.dataset.plantId;
  return <>
    {canReorder && <p className="plant-order-hint">Drag a handle to arrange plants. Use arrow keys when a handle is focused.</p>}
    <div className={className}>{plants.map((plant, index) => <Fragment key={plant.id}>
      {sections?.filter(section => section.index === index).map(section => <div className={`plant-list-heading${index ? " separated" : ""}`} key={section.title}><div><h2>{section.title}</h2>{section.description && <p>{section.description}</p>}</div><span>{section.count}</span></div>)}
      <div data-plant-id={plant.id} className={`plant-order-item${dragged === plant.id ? " dragging" : ""}${over === plant.id && dragged !== plant.id ? " drop-target" : ""}`}>
      <PlantCard plant={plant} />
      {canReorder && <button type="button" className="plant-drag-handle" disabled={saving} aria-label={`Move ${plant.name}`} title={`Drag to move ${plant.name}`} onPointerDown={event => {
        if (event.button !== 0) return;
        event.preventDefault();
        event.currentTarget.setPointerCapture(event.pointerId);
        setDragged(plant.id);
        setOver(plant.id);
      }} onPointerMove={event => { if (dragged === plant.id) setOver(pointTarget(event) || null); }} onPointerUp={event => {
        if (dragged === plant.id) {
          const target = pointTarget(event);
          if (target) order(plant.id, target);
        }
        setDragged(null); setOver(null);
      }} onPointerCancel={() => { setDragged(null); setOver(null); }} onKeyDown={event => {
        const index = plants.findIndex(row => row.id === plant.id);
        const columns = window.getComputedStyle(event.currentTarget.parentElement?.parentElement as Element).gridTemplateColumns.split(" ").length;
        const offset = event.key === "ArrowLeft" ? -1 : event.key === "ArrowRight" ? 1 : event.key === "ArrowUp" ? -columns : event.key === "ArrowDown" ? columns : 0;
        if (!offset) return;
        event.preventDefault();
        const next = Math.max(0, Math.min(plants.length - 1, index + offset));
        if (next !== index) order(plant.id, plants[next].id);
      }}><GripVertical size={17} /></button>}
      </div>
    </Fragment>)}</div>
    {error && <p className="form-error" role="alert">{error}</p>}
  </>;
}
