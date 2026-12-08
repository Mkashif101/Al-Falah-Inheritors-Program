"use client";

import { useContentVersion } from "@/lib/content";
import Link from "next/link";
import { useLayoutEffect, useState } from "react";
import { ArrowRight, ArrowUpRight, CalendarClock, Check, FolderOpen, Layers, PlayCircle, Radio } from "lucide-react";
import {
  courseById,
  currentCourse,
  currentTerm,
  decks,
  previousCourses,
  recordings,
  resources,
  slotText,
  sydneyDate,
  termSessions,
  upcomingCourses,
} from "@/lib/data";
import { fmtDay, fmtTime } from "@/lib/format";
import { useMastery, useUser, useWatched } from "@/lib/store";
import { useNow } from "@/components/useNow";
import { Countdown, JoinButton, LiveBadge, liveState, useSessions } from "@/components/LiveBits";
import { RecordingCard } from "@/components/RecordingCard";
import { S } from "@/components/Salawat";
import { Doors, FloatCard } from "@/components/Motion";
import { TearCalendar } from "@/components/TearCalendar";

/** "login" right after signing in (doors open), "visit" otherwise (gentle unfold). */
function useEntrance() {
  const [mode, setMode] = useState<"pending" | "visit" | "login">("pending");
  useLayoutEffect(() => {
    let login = false;
    try {
      login = sessionStorage.getItem("ta.justLoggedIn") === "1";
      sessionStorage.removeItem("ta.justLoggedIn");
    } catch {}
    setMode(login ? "login" : "visit");
  }, []);
  return mode;
}

export default function HomePage() {
  useContentVersion();
  const slot = slotText();
  const now = useNow();
  const sessions = useSessions(now, 10);
  const [user] = useUser();
  const [watched] = useWatched();
  const [mastery] = useMastery();
  const entrance = useEntrance();

  const next = sessions[0];
  const state = next && now ? liveState(next, now) : "upcoming";

  const totalCards = decks.reduce((n, d) => n + d.cards.length, 0);
  const knownCards = Object.values(mastery).reduce(
    (n, deck) => n + Object.values(deck).filter((v) => v === "known").length,
    0,
  );
  const continueList = [...recordings]
    .sort((a, b) => b.date.localeCompare(a.date))
    .filter((r) => !watched.includes(r.id))
    .slice(0, 3);

  const term = termSessions();
  const doneWeeks = now ? term.filter((s) => s.end <= now).length : 0;

  const sections = [
    { href: "/live", title: "Live lessons", desc: `Join ${slot.day}'s class on Zoom.`, icon: Radio, stat: `${slot.day}s · ${slot.time}` },
    { href: "/recordings", title: "Recordings", desc: "Catch up on any lesson you missed.", icon: PlayCircle, stat: `${recordings.length} lessons` },
    { href: "/resources", title: "Resources", desc: "Maps, sources, slides and notes.", icon: FolderOpen, stat: `${resources.length} files` },
    { href: "/revise", title: "Revise", desc: "Flashcards to lock in what you learned.", icon: Layers, stat: `${totalCards} cards` },
  ];

  const courseProgress = (id: string) => {
    const recs = recordings.filter((r) => r.courseId === id);
    return { total: recs.length, done: recs.filter((r) => watched.includes(r.id)).length };
  };
  const cur = courseProgress(currentCourse.id);

  return (
    <>
      {entrance === "login" && <Doors />}
      <div
        key={entrance}
        className={`space-y-12 ${entrance === "pending" ? "opacity-0" : `unfold ${entrance === "login" ? "after-login" : ""}`}`}
      >
        {/* 1. Hero: what's next */}
        <section className="pattern-girih relative overflow-hidden rounded-3xl bg-panel p-6 text-on-panel shadow-card sm:p-10">
          <span aria-hidden className="pointer-events-none absolute -bottom-10 -right-4 font-arabic text-[200px] leading-none text-on-panel/[0.06] sm:text-[280px]">
            تاريخ
          </span>
          <div className="relative grid gap-8 lg:grid-cols-[1.3fr_1fr] lg:items-end">
            <div>
              <p className="text-sm text-on-panel/70">
                Assalamu alaikum
                {user ? `, ${user.name.split(" ")[0]}` : ""}
              </p>
              <h1 className="mt-2 font-display text-3xl font-bold leading-tight sm:text-5xl">
                Islamic history,
                <br />
                <span className="italic text-panel-accent">taught unfiltered.</span>
              </h1>
              <p className="mt-4 max-w-md text-[15px] leading-relaxed text-on-panel/75">
                This term: <S>{currentCourse.title}</S>. Join {slot.day}&apos;s class, catch up on what you missed, and revise with flashcards.
              </p>
            </div>

            {next && now ? (
              <div className="rounded-2xl border border-on-panel/12 bg-on-panel/[0.06] p-5 backdrop-blur">
                <div className="mb-3 flex items-center justify-between gap-2">
                  <p className="text-xs font-semibold uppercase tracking-[0.16em] text-on-panel/60">Next live lesson</p>
                  <LiveBadge state={state} />
                </div>
                <p className="text-xs font-medium text-panel-accent">
                  Week {next.week} · <S>{courseById(next.courseId).title}</S>
                </p>
                <p className="mt-1 font-display text-xl font-semibold leading-snug">{next.title}</p>
                <p className="mt-1 flex items-center gap-1.5 text-sm text-on-panel/70">
                  <CalendarClock className="h-4 w-4" />
                  {fmtDay(next.start)} · {fmtTime(next.start)}
                </p>
                <div className="mt-4">
                  {state === "live" ? (
                    <p className="text-sm text-on-panel/80">Class started {Math.max(1, Math.round((+now - +next.start) / 60000))} min ago.</p>
                  ) : (
                    <Countdown to={next.start} now={now} tone="dark" />
                  )}
                </div>
                <div className="mt-5 flex flex-wrap items-center gap-3">
                  <JoinButton session={next} state={state} />
                  <Link href="/live" className="text-sm font-medium text-on-panel/75 underline-offset-4 hover:text-on-panel hover:underline">
                    Zoom details
                  </Link>
                </div>
              </div>
            ) : now ? (
              <div className="rounded-2xl border border-on-panel/12 bg-on-panel/[0.06] p-5">
                <p className="text-xs font-semibold uppercase tracking-[0.16em] text-on-panel/60">{currentTerm.name} is complete</p>
                <p className="mt-2 font-display text-xl font-semibold">Next up: <S>{upcomingCourses[0]?.title ?? "a new course"}</S></p>
                <p className="mt-1 text-sm text-on-panel/70">All {term.length} lessons are in Recordings.</p>
              </div>
            ) : (
              <div className="h-[260px] animate-pulse rounded-2xl bg-on-panel/[0.06]" />
            )}
          </div>
        </section>

        {/* 2. Your academy: floating cards */}
        <section>
          <h2 className="mb-5 font-display text-2xl font-bold">Your academy</h2>
          <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {sections.map(({ href, title, desc, icon: Icon, stat }, i) => (
              <FloatCard key={href} delay={i * 1.3} className="rounded-2xl">
                <Link href={href} className="group flex h-full flex-col rounded-2xl border border-line bg-elev p-5 shadow-card">
                  <span className="float-pop grid h-12 w-12 place-items-center rounded-2xl bg-panel text-on-panel shadow-card">
                    <Icon className="h-5 w-5" />
                  </span>
                  <p className="mt-4 font-display text-lg font-semibold">{title}</p>
                  <p className="mt-1 text-sm leading-relaxed text-ink-soft">{desc}</p>
                  <div className="mt-auto flex items-center justify-between pt-5 text-sm">
                    <span className="font-medium text-accent">{stat}</span>
                    <ArrowRight className="h-4 w-4 text-ink-soft transition group-hover:translate-x-1 group-hover:text-ink" />
                  </div>
                </Link>
              </FloatCard>
            ))}
          </div>
        </section>

        {/* 3. Timetable band (navy): tear-away calendar + term progress */}
        <section className="relative overflow-hidden rounded-3xl bg-navy p-6 text-on-navy shadow-card sm:p-10">
          <div aria-hidden className="pointer-events-none absolute -left-24 -top-24 h-72 w-72 rounded-full bg-[#9e2a3c]/40 blur-3xl" />
          <div aria-hidden className="pointer-events-none absolute -bottom-28 right-10 h-72 w-72 rounded-full bg-[#e2b57f]/25 blur-3xl" />
          <div className="relative grid gap-10 lg:grid-cols-[auto_1fr] lg:items-center">
            <TearCalendar sessions={sessions} now={now} />
            <div>
              <p className="text-xs font-semibold uppercase tracking-[0.18em] text-on-navy/60">{currentTerm.name}</p>
              <h2 className="mt-1 font-display text-2xl font-bold sm:text-3xl">
                <S>{currentCourse.title}</S>
              </h2>
              <p className="mt-2 text-sm text-on-navy/70">
                {slot.day}s at {slot.time} Sydney time · {doneWeeks} of {currentTerm.weeks} weeks done
              </p>
              <ol className="mt-5 grid gap-1.5 sm:grid-cols-2">
                {term.map((s) => {
                  const done = now ? s.end <= now : false;
                  const isNext = next && +s.start === +next.start;
                  const rec = recordings.find((r) => r.courseId === s.courseId && r.date === sydneyDate(s.start));
                  const row = (
                    <>
                      <span
                        className={`grid h-6 w-6 shrink-0 place-items-center rounded-full text-[11px] font-bold ${
                          done ? "bg-on-navy/90 text-navy" : isNext ? "bg-[#e2b57f] text-navy" : "border border-on-navy/30 text-on-navy/70"
                        }`}
                      >
                        {done ? <Check className="h-3.5 w-3.5" /> : s.week}
                      </span>
                      <span className={`min-w-0 truncate text-sm ${done ? "text-on-navy/60" : isNext ? "font-semibold" : "text-on-navy/85"}`}>
                        {s.title}
                      </span>
                    </>
                  );
                  return (
                    <li key={s.week}>
                      {rec ? (
                        <Link href={`/recordings/${rec.id}`} className="flex items-center gap-2.5 rounded-lg px-2 py-1.5 transition hover:bg-on-navy/10">
                          {row}
                        </Link>
                      ) : (
                        <div className={`flex items-center gap-2.5 rounded-lg px-2 py-1.5 ${isNext ? "bg-on-navy/10" : ""}`}>{row}</div>
                      )}
                    </li>
                  );
                })}
              </ol>
              <div className="mt-6 grid max-w-md grid-cols-2 gap-3">
                {[
                  { label: "Lessons watched", value: `${watched.length}/${recordings.length}`, pct: watched.length / recordings.length },
                  { label: "Cards mastered", value: `${knownCards}/${totalCards}`, pct: knownCards / totalCards },
                ].map((s) => (
                  <div key={s.label} className="rounded-xl border border-on-navy/15 bg-on-navy/[0.06] p-3">
                    <p className="text-[11px] font-semibold uppercase tracking-wider text-on-navy/60">{s.label}</p>
                    <p className="mt-0.5 font-display text-xl font-bold">{s.value}</p>
                    <div className="mt-2 h-1 overflow-hidden rounded-full bg-on-navy/15">
                      <div className="h-full rounded-full bg-[#e2b57f]" style={{ width: `${Math.round(s.pct * 100)}%` }} />
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </section>

        {/* 4. Catch up */}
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

        {/* 5. Courses */}
        <section>
          <h2 className="mb-4 font-display text-2xl font-bold">Courses</h2>
          <div className="grid gap-4 lg:grid-cols-2">
            {[currentCourse, ...upcomingCourses].map((c) => {
              const isCurrent = c.status === "current";
              return (
                <article key={c.id} className="flex gap-4 overflow-hidden rounded-2xl border border-line bg-elev p-4 shadow-card sm:gap-5">
                  {c.poster && (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img src={c.poster} alt={`${c.title} poster`} className="h-36 w-36 shrink-0 rounded-xl object-cover sm:h-44 sm:w-44" />
                  )}
                  <div className="flex min-w-0 flex-1 flex-col">
                    <span
                      className={`w-fit rounded-full px-2.5 py-0.5 text-[11px] font-bold uppercase tracking-wider ${
                        isCurrent ? "bg-brand text-brand-fg" : "bg-accent-soft text-accent"
                      }`}
                    >
                      {isCurrent ? "This term" : "Coming soon"}
                    </span>
                    <p className="mt-2 font-display text-lg font-semibold leading-snug">
                      <S>{c.title}</S>
                    </p>
                    <p className="mt-1 line-clamp-2 text-sm leading-relaxed text-ink-soft">{c.blurb}</p>
                    <p className="mt-2 text-xs text-muted">Covering {c.covering.join(", ")}</p>
                    <div className="mt-auto pt-3">
                      {isCurrent ? (
                        <div className="flex items-center gap-3">
                          <div className="h-1.5 flex-1 overflow-hidden rounded-full bg-sunken">
                            <div className="h-full rounded-full bg-brand" style={{ width: `${cur.total ? (cur.done / cur.total) * 100 : 0}%` }} />
                          </div>
                          <span className="text-xs text-muted">
                            {cur.done}/{cur.total} watched
                          </span>
                        </div>
                      ) : (
                        c.enrolUrl && (
                          <a
                            href={c.enrolUrl}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="inline-flex items-center gap-1.5 text-sm font-semibold text-accent hover:underline"
                          >
                            Register interest <ArrowUpRight className="h-4 w-4" />
                          </a>
                        )
                      )}
                    </div>
                  </div>
                </article>
              );
            })}
          </div>

          <h3 className="mb-3 mt-8 text-xs font-semibold uppercase tracking-[0.16em] text-muted">Previous courses · open to everyone</h3>
          <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
            {previousCourses.map((c) => {
              const p = courseProgress(c.id);
              return (
                <Link
                  key={c.id}
                  href={`/recordings?course=${c.id}`}
                  className="group relative overflow-hidden rounded-2xl border border-line bg-elev p-4 shadow-card transition hover:-translate-y-0.5 hover:border-ink-soft/40"
                >
                  <span aria-hidden className="pointer-events-none absolute -right-1 -top-3 font-arabic text-5xl text-ink/[0.06]">
                    {c.arabic}
                  </span>
                  <span className="mb-3 block h-1 w-8 rounded-full" style={{ background: c.hue }} />
                  <p className="font-display font-semibold leading-snug">{c.title}</p>
                  <p className="text-xs text-muted">{c.era}</p>
                  <p className="mt-3 flex items-center justify-between text-xs text-ink-soft">
                    {p.done}/{p.total} watched
                    <ArrowRight className="h-3.5 w-3.5 transition group-hover:translate-x-1" />
                  </p>
                </Link>
              );
            })}
          </div>
        </section>

        {/* 6. Hadith */}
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
    </>
  );
}
