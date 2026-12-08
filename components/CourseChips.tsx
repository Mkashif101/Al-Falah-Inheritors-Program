"use client";
import { courses } from "@/lib/data";
import { S } from "./Salawat";

export function CourseChips({
  value,
  onChange,
  only,
}: {
  value: string;
  onChange: (id: string) => void;
  /** Course ids that have content on this page; courses without any are hidden. */
  only?: string[];
}) {
  const items = [{ id: "all", title: "All courses", hue: "" }, ...courses.filter((c) => !only || only.includes(c.id))];
  return (
    <div className="no-scrollbar -mx-4 flex gap-2 overflow-x-auto px-4 sm:mx-0 sm:flex-wrap sm:px-0" role="tablist" aria-label="Filter by course">
      {items.map((c) => {
        const active = value === c.id;
        return (
          <button
            key={c.id}
            role="tab"
            aria-selected={active}
            onClick={() => onChange(c.id)}
            className={`flex shrink-0 items-center gap-2 rounded-full border px-3.5 py-1.5 text-sm font-medium transition ${
              active
                ? "border-brand bg-brand text-brand-fg"
                : "border-line bg-elev text-ink-soft hover:border-ink-soft hover:text-ink"
            }`}
          >
            {c.hue && <span className="h-2 w-2 rounded-full" style={{ background: c.hue }} />}
            <S>{c.title}</S>
          </button>
        );
      })}
    </div>
  );
}
