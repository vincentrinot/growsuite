"use client";
import type { ReactNode } from "react";
import { BookOpen, Camera, Droplets, Flower2, FlaskConical, HeartPulse, Leaf, MoveUpRight, Plus, Sprout, Sun, Wind } from "lucide-react";
import { breederImageFor } from "@/lib/breeder-images";
import { Button } from "./ui/button";

export const categoryIcons = { Watering: Droplets, Feeding: FlaskConical, "Environmental changes": Wind, "General observations": BookOpen, "Plant health": HeartPulse, Transplanting: Sprout, Photographs: Camera, Harvest: Flower2, Other: BookOpen };
export const stageIcons = { Germinating: Sprout, Seedling: Sprout, Vegetative: Leaf, Flowering: Flower2, Harvested: Sun, Archived: Leaf };

export function Stage({ stage }: { stage: string }) {
  return <span className={`stage stage-${stage.toLowerCase()}`}><span />{stage}</span>;
}

export function Tags({ value }: { value?: string }) {
  const tags = value?.split(",").map(tag => tag.trim()).filter(Boolean);
  if (!tags?.length) return null;
  return <div className="tags">{tags.map((tag, i) => <span key={tag + i}>{tag}</span>)}</div>;
}

export function Empty({ text, action, onClick }: { text: string; action?: string; onClick?: () => void }) {
  return <div className="empty"><Sprout size={23} /><p>{text}</p>{action && <Button size="small" variant="secondary" onClick={onClick}><Plus size={15} />{action}</Button>}</div>;
}

export function LinkButton({ children, onClick }: { children: ReactNode; onClick: () => void }) {
  return <button className="text-button" onClick={onClick}>{children}<MoveUpRight size={13} /></button>;
}

export function PageTitle({ title, subtitle, actions }: { title: string; subtitle?: string; actions?: ReactNode }) {
  return <div className="page-heading"><div><h1>{title}</h1>{subtitle && <p>{subtitle}</p>}</div>{actions && <div className="page-actions">{actions}</div>}</div>;
}

export function SectionTitle({ children, actions }: { children: ReactNode; actions?: ReactNode }) {
  return <div className="section-heading"><h2>{children}</h2>{actions}</div>;
}

export function BreederReferencePhoto({ name }: { name: string }) {
  const image = breederImageFor(name);
  if (!image) return null;
  return <figure className="breeder-feature">
    <img src={image.path} alt={`Reference photo of ${name} featured by Mephisto Genetics`} />
    <figcaption>Breeder site reference{image.credit ? ` · ${image.credit}` : ""}<a href={image.source} target="_blank" rel="noopener noreferrer">View source <span aria-hidden="true">↗</span></a></figcaption>
  </figure>;
}

export function Facts({ values, wide = [] }: { values: [string, ReactNode][]; wide?: string[] }) {
  return <dl className="facts">{values.filter(([, value]) => value !== "" && value != null).map(([name, value]) => <div className={wide.includes(name) ? "fact-wide" : undefined} key={name}><dt>{name}</dt><dd>{value}</dd></div>)}</dl>;
}
