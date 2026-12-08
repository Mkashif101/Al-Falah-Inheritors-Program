"use client";

import { useContentVersion } from "@/lib/content";
import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { Download, ExternalLink, PlayCircle, Search, X } from "lucide-react";
import { recordings, resources, type ResourceType } from "@/lib/data";
import { fmtDate } from "@/lib/format";
import { PageHeader } from "@/components/PageHeader";
import { CourseChips } from "@/components/CourseChips";
import { CourseTag } from "@/components/CourseTag";
import { RESOURCE_TYPES, ResourceIcon } from "@/components/ResourceIcon";
import { getQueryParam } from "@/lib/query";

export default function ResourcesPage() {
  const contentVersion = useContentVersion();
  const [course, setCourse] = useState("all");
  const [type, setType] = useState<ResourceType | "all">("all");
  const [q, setQ] = useState("");
  const [highlight, setHighlight] = useState<string | null>(null);
  const [toast, setToast] = useState<string | null>(null);

  useEffect(() => {
    const id = getQueryParam("open");
    if (!id) return;
    setHighlight(id);
    requestAnimationFrame(() => document.getElementById(id)?.scrollIntoView({ behavior: "smooth", block: "center" }));
    const t = setTimeout(() => setHighlight(null), 2500);
    return () => clearTimeout(t);
  }, []);

  useEffect(() => {
    if (!toast) return;
    const t = setTimeout(() => setToast(null), 2800);
    return () => clearTimeout(t);
  }, [toast]);

  const list = useMemo(() => {
    const term = q.trim().toLowerCase();
    return [...resources]
      .sort((a, b) => b.added.localeCompare(a.added))
      .filter((r) => course === "all" || r.courseId === course)
      .filter((r) => type === "all" || r.type === type)
      .filter((r) => !term || r.title.toLowerCase().includes(term) || r.description.toLowerCase().includes(term));
  }, [course, type, q, contentVersion]);

  return (
    <div>
      <PageHeader
        eyebrow="Study materials"
        title="Resources"
        description="Maps, primary sources, slides and notes for every lesson. Download them or open them straight from here."
      />

      <div className="mb-6 space-y-4">
        <label className="relative block">
          <span className="sr-only">Search resources</span>
          <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-muted" />
          <input
            value={q}
            onChange={(e) => setQ(e.target.value)}
            placeholder="Search maps, sources, timelines…"
            className="w-full rounded-xl border border-line bg-elev py-3 pl-10 pr-4 text-[15px] outline-none transition placeholder:text-muted focus:border-accent"
          />
        </label>
        <CourseChips value={course} onChange={setCourse} only={[...new Set(resources.map((r) => r.courseId))]} />
        <div className="no-scrollbar -mx-4 flex gap-2 overflow-x-auto px-4 sm:mx-0 sm:px-0" role="tablist" aria-label="Filter by type">
          {(["all", ...RESOURCE_TYPES] as const).map((t) => (
            <button
              key={t}
              role="tab"
              aria-selected={type === t}
              onClick={() => setType(t)}
              className={`shrink-0 rounded-lg px-3 py-1.5 text-sm font-medium transition ${
                type === t ? "bg-accent-soft text-accent" : "text-ink-soft hover:text-ink"
              }`}
            >
              {t === "all" ? "All types" : t === "Source" ? "Primary sources" : t === "Map" ? "Maps" : t}
            </button>
          ))}
        </div>
      </div>

      {list.length ? (
        <div className="grid gap-4 md:grid-cols-2">
          {list.map((r) => {
            const lesson = recordings.find((rec) => rec.resourceIds.includes(r.id));
            return (
              <article
                id={r.id}
                key={r.id}
                className={`flex flex-col rounded-2xl border bg-elev p-5 shadow-card transition ${
                  highlight === r.id ? "border-accent ring-4 ring-accent/20" : "border-line"
                }`}
              >
                <div className="flex gap-4">
                  <ResourceIcon type={r.type} size="lg" />
                  <div className="min-w-0 flex-1">
                    <CourseTag id={r.courseId} />
                    <h2 className="mt-1 font-display text-lg font-semibold leading-snug">{r.title}</h2>
                    <p className="mt-1 text-sm leading-relaxed text-ink-soft">{r.description}</p>
                  </div>
                </div>
                <div className="mt-5 flex flex-wrap items-center gap-x-4 gap-y-3 border-t border-line pt-4">
                  <span className="text-xs text-muted">
                    {r.type} · {r.size} · Added {fmtDate(r.added)}
                  </span>
                  <div className="ml-auto flex items-center gap-2">
                    {lesson && (
                      <Link
                        href={`/recordings/${lesson.id}`}
                        className="inline-flex items-center gap-1.5 rounded-lg px-2.5 py-2 text-sm font-medium text-ink-soft transition hover:bg-sunken hover:text-ink"
                      >
                        <PlayCircle className="h-4 w-4" /> Lesson
                      </Link>
                    )}
                    <a
                      href={r.url || "#"}
                      target={r.url ? "_blank" : undefined}
                      rel="noopener noreferrer"
                      onClick={(e) => {
                        if (!r.url) {
                          e.preventDefault();
                          setToast(`"${r.title}" hasn't been uploaded yet. Check back soon.`);
                        }
                      }}
                      className="inline-flex items-center gap-1.5 rounded-lg bg-brand px-3 py-2 text-sm font-semibold text-brand-fg transition hover:opacity-90"
                    >
                      {r.type === "Audio" ? <ExternalLink className="h-4 w-4" /> : <Download className="h-4 w-4" />}
                      {r.type === "Audio" ? "Listen" : "Download"}
                    </a>
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      ) : (
        <div className="rounded-2xl border border-dashed border-line p-12 text-center">
          <p className="font-display text-xl font-semibold">Nothing here yet</p>
          <p className="mt-1 text-sm text-muted">Try another course or file type.</p>
        </div>
      )}

      {toast && (
        <div role="status" className="rise fixed inset-x-4 bottom-24 z-50 mx-auto flex max-w-md items-start gap-3 rounded-2xl bg-panel p-4 text-sm text-on-panel shadow-card lg:bottom-8">
          <span className="flex-1">{toast}</span>
          <button onClick={() => setToast(null)} aria-label="Dismiss">
            <X className="h-4 w-4 opacity-70" />
          </button>
        </div>
      )}
    </div>
  );
}
