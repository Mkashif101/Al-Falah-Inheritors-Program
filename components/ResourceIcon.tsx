import { FileText, Headphones, Map, Presentation, ScrollText } from "lucide-react";
import type { ResourceType } from "@/lib/data";

// One palette, varied by tint only: sand / copper / burgundy (no rainbow).
const MAP = {
  PDF: { icon: FileText, cls: "bg-accent-soft text-accent" },
  Slides: { icon: Presentation, cls: "bg-accent-soft text-accent" },
  Map: { icon: Map, cls: "bg-sunken text-ink-soft" },
  Source: { icon: ScrollText, cls: "bg-[#f3dfe2] text-[#5a1e2b] dark:bg-[#3a1a21] dark:text-[#f0c9cf]" },
  Audio: { icon: Headphones, cls: "bg-sunken text-ink-soft" },
} as const;

export function ResourceIcon({ type, size = "md" }: { type: ResourceType; size?: "md" | "lg" }) {
  const { icon: Icon, cls } = MAP[type];
  return (
    <span className={`grid shrink-0 place-items-center rounded-xl ${cls} ${size === "lg" ? "h-12 w-12" : "h-10 w-10"}`}>
      <Icon className={size === "lg" ? "h-6 w-6" : "h-5 w-5"} />
    </span>
  );
}

export const RESOURCE_TYPES = Object.keys(MAP) as ResourceType[];
