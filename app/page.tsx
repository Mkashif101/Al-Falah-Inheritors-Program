"use client";

import Link from "next/link";
import { ArrowRight, CalendarClock, FolderOpen, Layers, PlayCircle, Radio } from "lucide-react";
import { courseById, courses, decks, recordings, resources, weeklyTimetable } from "@/lib/data";
import { fmtDay, fmtTime, relativeStart } from "@/lib/format";
import { useMastery, useUser, useWatched } from "@/lib/store";
import { useNow } from "@/components/useNow";
import { Countdown, JoinButton, LiveBadge, liveState, useSessions } from "@/components/LiveBits";
import { RecordingCard } from "@/components/RecordingCard";
import { S } from "@/components/Salawat";

export default function HomePage() {
  const now = useNow();
  const sessions = useSessions(now, 4);
  const [user] = useUser();
  const [watched] = useWatched();
  const [mastery] = useMastery();

  const next = sessions[0];
  const state = next && now ? liveState(next, now) : "upcoming";
  const course = next ? courseById(next.courseId) : null;

  const totalCards = decks.reduce((n, d) => n + d.cards.length, 0);
  const knownCards = Object.values(mastery).reduce(
    (n, deck) => n + Object.values(deck).filter((v) => v === "known").length,
    0,
  );
  const continueList = [...recordings]
    .sort((a, b) => b.date.localeCompare(a.date))
    .filter((r) => !watched.includes(r.id))
    .slice(0, 3);

  const sections = [
    { href: "/live", title: "Live lessons", desc: "Timetable and Zoom links for every class.", icon: Radio, stat: weeklyTimetable.length === 1 ? "Every week" : `${weeklyTimetable.length} classes a week` },
    { href: "/recordings", title: "Recordings", desc: "Catch up on any lesson you missed.", icon: PlayCircle, stat: `${recordings.length} lessons` },
    { href: "/resources", title: "Resources", desc: "Maps, sources, slides and notes.", icon: FolderOpen, stat: `${resources.length} files` },
    { href: "/revise", title: "Revise", desc: "Flashcards to lock in what you learned.", icon: Layers, stat: `${totalCards} cards` },
  ];

  return (
    <div className="space-y-10">
      {/* Hero: next live lesson */}
      <section className="rise pattern-girih relative overflow-hidden rounded-3xl bg-[#0e2a35] p-6 text-[#f4efe7] shadow-card sm:p-10">
        <span aria-hidden className="pointer-events-none absolute -bottom-10 -right-4 font-arabic text-[200px] leading-none text-[#f4efe7]/[0.06] sm:text-[280px]">
          تاريخ
        </span>
        <div className="relative grid gap-8 lg:grid-cols-[1.3fr_1fr] lg:items-end">
          <div>
            <p className="text-sm text-[#f4efe7]/70">
              Assalamu alaikum
              {user ? `, ${user.name.split(" ")[0]}` : ""}
            </p>
            <h1 className="mt-2 font-display text-3xl font-bold leading-tight sm:text-5xl">
              Islamic history,
              <br />
              <span className="italic text-[#d2b37e]">taught unfiltered.</span>
            </h1>
            <p className="mt-4 max-w-md text-[15px] leading-relaxed text-[#f4efe7]/75">
              Join your next class, catch up on what you missed, and revise with flashcards, all in one place.
            </p>
          </div>

          {next && now && course ? (
            <div className="rounded-2xl border border-[#f4efe7]/12 bg-[#f4efe7]/[0.06] p-5 backdrop-blur">
              <div className="mb-3 flex items-center justify-between gap-2">
                <p className="text-xs font-semibold uppercase tracking-[0.16em] text-[#f4efe7]/60">Next live lesson</p>
                <LiveBadge state={state} />
              </div>
              <p className="text-xs font-medium text-[#d2b37e]"><S>{course.title}</S></p>
              <p className="mt-1 font-display text-xl font-semibold leading-snug">{next.title}</p>
              <p className="mt-1 flex items-center gap-1.5 text-sm text-[#f4efe7]/70">
                <CalendarClock className="h-4 w-4" />
                {fmtDay(next.start)} · {fmtTime(next.start)}
              </p>
              <div className="mt-4">
                {state === "live" ? (
                  <p className="text-sm text-[#f4efe7]/80">Class started {Math.max(1, Math.round((+now - +next.start) / 60000))} min ago.</p>
                ) : (
                  <Countdown to={next.start} now={now} tone="dark" />
                )}
              </div>
              <div className="mt-5 flex flex-wrap items-center gap-3">
                <JoinButton session={next} state={state} />
                <Link href="/live" className="text-sm font-medium text-[#f4efe7]/75 underline-offset-4 hover:text-[#f4efe7] hover:underline">
                  Full timetable
                </Link>
              </div>
            </div>
          ) : (
            <div className="h-[260px] animate-pulse rounded-2xl bg-[#f4efe7]/[0.06]" />
          )}
        </div>
      </section>

      {/* Progress strip */}
      <section className="grid grid-cols-3 gap-3 sm:gap-4">
        {[
          { label: "Lessons watched", value: `${watched.length}/${recordings.length}`, pct: watched.length / recordings.length },
          { label: "Cards mastered", value: `${knownCards}/${totalCards}`, pct: knownCards / totalCards },
          {
            label: "Next class",
            value: next && now ? relativeStart(next.start, now) : "…",
            pct: null,
          },
        ].map((s) => (
          <div key={s.label} className="rounded-2xl border border-line bg-elev p-4 shadow-card">
            <p className="text-[11px] font-semibold uppercase tracking-wider text-muted sm:text-xs">{s.label}</p>
            <p className="mt-1 font-display text-xl font-bold sm:text-2xl">{s.value}</p>
            {s.pct !== null && (
              <div className="mt-3 h-1.5 overflow-hidden rounded-full bg-sunken">
                <div className="h-full rounded-full bg-accent transition-all" style={{ width: `${Math.round(s.pct * 100)}%` }} />
              </div>
            )}
          </div>
        ))}
      </section>

      {/* The four sections */}
      <section>
        <h2 className="mb-4 font-display text-2xl font-bold">Your academy</h2>
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {sections.map(({ href, title, desc, icon: Icon, stat }) => (
            <Link
              key={href}
              href={href}
              className="group flex flex-col rounded-2xl border border-line bg-elev p-5 shadow-card transition hover:-translate-y-0.5 hover:border-ink-soft/40"
            >
              <span className="grid h-11 w-11 place-items-center rounded-xl bg-accent-soft text-accent">
                <Icon className="h-5 w-5" />
              </span>
              <p className="mt-4 font-display text-lg font-semibold">{title}</p>
              <p className="mt-1 text-sm leading-relaxed text-ink-soft">{desc}</p>
              <div className="mt-4 flex items-center justify-between pt-1 text-sm">
                <span className="text-muted">{stat}</span>
                <ArrowRight className="h-4 w-4 text-ink-soft transition group-hover:translate-x-1 group-hover:text-ink" />
              </div>
            </Link>
          ))}
        </div>
      </section>

      {/* Continue watching */}
      {continueList.length > 0 && (
        <section>
          <div className="mb-4 flex items-end justify-between">
            <h2 className="font-display text-2xl font-bold">Catch up</h2>
            <Link href="/recordings" className="text-sm font-medium text-ink-soft hover:text-ink">
              All recordings →
            </Link>
          </div>
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {continueList.map((r) => (
              <RecordingCard key={r.id} rec={r} watched={false} />
            ))}
          </div>
        </section>
      )}

      {/* Courses */}
      <section>
        <h2 className="mb-4 font-display text-2xl font-bold">Courses</h2>
        <div className="grid gap-4 sm:grid-cols-2">
          {courses.map((c) => {
            const recs = recordings.filter((r) => r.courseId === c.id);
            const done = recs.filter((r) => watched.includes(r.id)).length;
            return (
              <div key={c.id} className="relative overflow-hidden rounded-2xl border border-line bg-elev p-5 shadow-card">
                <span aria-hidden className="pointer-events-none absolute -right-2 -top-4 font-arabic text-6xl text-ink/[0.06]">
                  {c.arabic}
                </span>
                <span className="mb-3 block h-1 w-10 rounded-full" style={{ background: c.hue }} />
                <p className="font-display text-lg font-semibold"><S>{c.title}</S></p>
                <p className="text-xs font-medium text-muted">{c.era}</p>
                <p className="mt-2 text-sm leading-relaxed text-ink-soft">{c.blurb}</p>
                <div className="mt-4 flex items-center gap-3">
                  <div className="h-1.5 flex-1 overflow-hidden rounded-full bg-sunken">
                    <div className="h-full rounded-full" style={{ width: `${recs.length ? (done / recs.length) * 100 : 0}%`, background: c.hue }} />
                  </div>
                  <span className="text-xs text-muted">
                    {done}/{recs.length} watched
                  </span>
                </div>
              </div>
            );
          })}
        </div>
      </section>

      {/* Hadith */}
      <section className="rounded-3xl border border-line bg-elev px-6 py-10 text-center shadow-card sm:px-12">
        <p dir="rtl" lang="ar" className="font-naskh text-2xl leading-loose sm:text-3xl">
          وَمَنْ سَلَكَ طَرِيقًا يَلْتَمِسُ فِيهِ عِلْمًا سَهَّلَ اللَّهُ لَهُ بِهِ طَرِيقًا إِلَى الْجَنَّةِ
        </p>
        <p className="mx-auto mt-4 max-w-xl font-display text-lg italic text-ink-soft">
          &ldquo;Whoever travels a path in search of knowledge, Allah will make easy for him a path to Paradise.&rdquo;
        </p>
        <p className="mt-2 text-xs font-semibold uppercase tracking-wider text-muted">Ṣaḥīḥ Muslim 2699</p>
      </section>
    </div>
  );
}
