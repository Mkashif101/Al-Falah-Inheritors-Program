"use client";

import { useContentVersion } from "@/lib/content";
import { useEffect, useMemo, useState } from "react";
import { getQueryParam } from "@/lib/query";
import { Search } from "lucide-react";
import { recordings } from "@/lib/data";
import { useWatched } from "@/lib/store";
import { PageHeader } from "@/components/PageHeader";
import { CourseChips } from "@/components/CourseChips";
import { RecordingCard } from "@/components/RecordingCard";

type Show = "all" | "unwatched" | "watched";

export default function RecordingsPage() {
  const contentVersion = useContentVersion();
  const [course, setCourse] = useState("all");
  const [q, setQ] = useState("");
  const [show, setShow] = useState<Show>("all");
  const [watched] = useWatched();

  useEffect(() => {
    const c = getQueryParam("course");
    if (c && recordings.some((r) => r.courseId === c)) setCourse(c);
  }, []);

  const list = useMemo(() => {
    const term = q.trim().toLowerCase();
    return [...recordings]
      .sort((a, b) => b.date.localeCompare(a.date))
      .filter((r) => course === "all" || r.courseId === course)
      .filter((r) => (show === "all" ? true : show === "watched" ? watched.includes(r.id) : !watched.includes(r.id)))
      .filter(
        (r) =>
          !term ||
          r.title.toLowerCase().includes(term) ||
          r.summary.toLowerCase().includes(term) ||
          r.chapters.some((c) => c.label.toLowerCase().includes(term)),
      );
  }, [course, q, show, watched, contentVersion]);

  return (
    <div>
      <PageHeader
        eyebrow="Past lessons"
        title="Recordings"
        description="Every live class is recorded and uploaded here, with chapters so you can jump to the part you need."
      />

      <div className="mb-6 space-y-4">
        <div className="flex flex-col gap-3 sm:flex-row">
          <label className="relative flex-1">
            <span className="sr-only">Search recordings</span>
            <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-muted" />
            <input
              value={q}
              onChange={(e) => setQ(e.target.value)}
              placeholder="Search lessons, battles, people…"
              className="w-full rounded-xl border border-line bg-elev py-3 pl-10 pr-4 text-[15px] outline-none transition placeholder:text-muted focus:border-accent"
            />
          </label>
          <div className="flex rounded-xl border border-line bg-elev p-1" role="tablist" aria-label="Watched filter">
            {(["all", "unwatched", "watched"] as Show[]).map((s) => (
              <button
                key={s}
                role="tab"
                aria-selected={show === s}
                onClick={() => setShow(s)}
                className={`flex-1 rounded-lg px-3 py-2 text-sm font-medium capitalize transition sm:flex-none ${
                  show === s ? "bg-brand text-brand-fg" : "text-ink-soft hover:text-ink"
                }`}
              >
                {s}
              </button>
            ))}
          </div>
        </div>
        <CourseChips value={course} onChange={setCourse} only={[...new Set(recordings.map((r) => r.courseId))]} />
      </div>

      {list.length ? (
        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {list.map((r) => (
            <RecordingCard key={r.id} rec={r} watched={watched.includes(r.id)} />
          ))}
        </div>
      ) : (
        <div className="rounded-2xl border border-dashed border-line p-12 text-center">
          <p className="font-display text-xl font-semibold">No lessons match</p>
          <p className="mt-1 text-sm text-muted">Try a different search or course.</p>
        </div>
      )}
    </div>
  );
}
