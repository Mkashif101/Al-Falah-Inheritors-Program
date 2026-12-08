"use client";

import { useContentVersion } from "@/lib/content";
import Link from "next/link";
import { ArrowRight, RotateCcw, Sparkles } from "lucide-react";
import { courseById, decks } from "@/lib/data";
import { useMastery } from "@/lib/store";
import { PageHeader } from "@/components/PageHeader";
import { S } from "@/components/Salawat";

function Ring({ pct, color }: { pct: number; color: string }) {
  const r = 26;
  const c = 2 * Math.PI * r;
  return (
    <svg viewBox="0 0 64 64" className="h-16 w-16 -rotate-90" aria-hidden>
      <circle cx="32" cy="32" r={r} fill="none" stroke="var(--bg-sunken)" strokeWidth="6" />
      <circle
        cx="32"
        cy="32"
        r={r}
        fill="none"
        stroke={color}
        strokeWidth="6"
        strokeLinecap="round"
        strokeDasharray={c}
        strokeDashoffset={c * (1 - pct)}
        className="transition-all duration-700"
      />
    </svg>
  );
}

export default function RevisePage() {
  useContentVersion();
  const [mastery] = useMastery();

  const total = decks.reduce((n, d) => n + d.cards.length, 0);
  const known = decks.reduce((n, d) => n + d.cards.filter((c) => mastery[d.id]?.[c.id] === "known").length, 0);
  const review = decks.reduce((n, d) => n + d.cards.filter((c) => mastery[d.id]?.[c.id] === "review").length, 0);

  return (
    <div>
      <PageHeader
        eyebrow="Revision"
        title="Revise with flashcards"
        description="Test yourself on the dates, people and events from each course. Mark each card as known or still learning, and come back to the ones you missed."
      />

      <section className="mb-8 grid grid-cols-3 gap-3 sm:gap-4">
        {[
          ["Cards mastered", known, "text-success"],
          ["Still learning", review, "text-live"],
          ["Not started", total - known - review, "text-ink"],
        ].map(([label, v, cls]) => (
          <div key={label as string} className="rounded-2xl border border-line bg-elev p-4 shadow-card">
            <p className="text-[11px] font-semibold uppercase tracking-wider text-muted sm:text-xs">{label}</p>
            <p className={`mt-1 font-display text-3xl font-bold ${cls}`}>{v}</p>
          </div>
        ))}
      </section>

      <div className="grid gap-5 md:grid-cols-2">
        {decks.map((d) => {
          const c = courseById(d.courseId);
          const m = mastery[d.id] ?? {};
          const k = d.cards.filter((x) => m[x.id] === "known").length;
          const r = d.cards.filter((x) => m[x.id] === "review").length;
          const pct = k / d.cards.length;
          return (
            <article key={d.id} className="group relative overflow-hidden rounded-3xl border border-line bg-elev p-6 shadow-card">
              {/* stacked-card motif */}
              <span aria-hidden className="absolute right-6 top-6 h-20 w-28 rotate-6 rounded-xl border border-line bg-bg transition group-hover:rotate-12" />
              <span aria-hidden className="absolute right-6 top-6 grid h-20 w-28 -rotate-3 place-items-center rounded-xl border border-line bg-sunken font-arabic text-2xl text-ink/30 transition group-hover:-rotate-6">
                {c.arabic.split(" ").pop()}
              </span>

              <div className="relative max-w-[60%]">
                <span className="mb-3 block h-1 w-10 rounded-full" style={{ background: c.hue }} />
                <h2 className="font-display text-xl font-bold leading-snug"><S>{d.title}</S></h2>
                <p className="mt-1 text-sm text-muted">{d.cards.length} cards · {c.era}</p>
              </div>

              <div className="relative mt-6 flex items-center gap-4">
                <div className="relative">
                  <Ring pct={pct} color={c.hue} />
                  <span className="absolute inset-0 grid place-items-center text-sm font-bold">{Math.round(pct * 100)}%</span>
                </div>
                <div className="text-sm">
                  <p>
                    <span className="font-semibold text-success">{k}</span> <span className="text-muted">known</span>
                  </p>
                  <p>
                    <span className="font-semibold text-live">{r}</span> <span className="text-muted">still learning</span>
                  </p>
                </div>
              </div>

              <div className="relative mt-6 flex flex-wrap gap-2">
                <Link
                  href={`/revise/${d.id}`}
                  className="inline-flex items-center gap-2 rounded-xl bg-brand px-4 py-2.5 text-sm font-semibold text-brand-fg transition hover:opacity-90"
                >
                  {k + r === 0 ? <Sparkles className="h-4 w-4" /> : null}
                  {k + r === 0 ? "Start deck" : "Study all"} <ArrowRight className="h-4 w-4" />
                </Link>
                {r > 0 && (
                  <Link
                    href={`/revise/${d.id}?mode=review`}
                    className="inline-flex items-center gap-2 rounded-xl border border-line bg-bg px-4 py-2.5 text-sm font-semibold transition hover:border-ink-soft/40"
                  >
                    <RotateCcw className="h-4 w-4" /> Review {r} missed
                  </Link>
                )}
              </div>
            </article>
          );
        })}
      </div>

      <p className="mt-10 rounded-2xl border border-dashed border-line p-5 text-center text-sm text-muted">
        Quizzes and timed tests can be added here later, using the same lesson content.
      </p>
    </div>
  );
}
