import { FileText, Headphones, Map, Presentation, ScrollText } from "lucide-react";
import type { ResourceType } from "@/lib/data";

const MAP = {
  PDF: { icon: FileText, cls: "bg-[#efe4cf] text-[#8a6a3a] dark:bg-[#3a3123] dark:text-[#d2b37e]" },
  Slides: { icon: Presentation, cls: "bg-[#dcebe1] text-[#3f7a5a] dark:bg-[#16342a] dark:text-[#7cc29a]" },
  Map: { icon: Map, cls: "bg-[#e3e9f0] text-[#36566e] dark:bg-[#1a2f40] dark:text-[#8fb3cf]" },
  Source: { icon: ScrollText, cls: "bg-[#ece3ef] text-[#6d4f7c] dark:bg-[#2c2333] dark:text-[#c3a5d1]" },
  Audio: { icon: Headphones, cls: "bg-[#f6e1da] text-[#a14a35] dark:bg-[#3a2420] dark:text-[#e07a5f]" },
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
