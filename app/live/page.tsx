"use client";

import { useContentVersion } from "@/lib/content";
import { useState } from "react";
import Link from "next/link";
import {
  CalendarPlus,
  Check,
  Clock,
  Copy,
  KeyRound,
  Hash,
  PlayCircle,
} from "lucide-react";
import {
  ACADEMY_TZ_LABEL,
  TOPIC_TBA,
  courseById,
  currentCourse,
  currentTerm,
  recordings,
  slotText,
  sydneyDate,
  termSessions,
  weeklyTimetable,
  type LiveSession,
} from "@/lib/data";
import { TearCalendar } from "@/components/TearCalendar";
import { fmtDay, fmtShortDay, fmtTime, relativeStart } from "@/lib/format";
import { PageHeader } from "@/components/PageHeader";
import { S } from "@/components/Salawat";
import { CourseTag } from "@/components/CourseTag";
import { useNow } from "@/components/useNow";
import {
  Countdown,
  JoinButton,
  LiveBadge,
  liveState,
  useSessions,
} from "@/components/LiveBits";

function icsFor(s: LiveSession) {
  const stamp = (d: Date) =>
    d
      .toISOString()
      .replace(/[-:]/g, "")
      .replace(/\.\d{3}/, "");
  const c = courseById(s.courseId);
  const body = [
    "BEGIN:VCALENDAR",
    "VERSION:2.0",
    "PRODID:-//Tarikh Academy//EN",
    "BEGIN:VEVENT",
    `UID:${s.id}-${+s.start}@tarikhacademy.com`,
    `DTSTAMP:${stamp(new Date())}`,
    `DTSTART:${stamp(s.start)}`,
    `DTEND:${stamp(s.end)}`,
    `SUMMARY:${c.title}: ${s.title}`,
    `DESCRIPTION:Join on Zoom: ${s.zoomUrl}`,
    `URL:${s.zoomUrl}`,
    "BEGIN:VALARM",
    "TRIGGER:-PT15M",
    "ACTION:DISPLAY",
    "DESCRIPTION:Tarikh Academy class in 15 minutes",
    "END:VALARM",
    "END:VEVENT",
    "END:VCALENDAR",
  ].join("\r\n");
  return `data:text/calendar;charset=utf-8,${encodeURIComponent(body)}`;
}

function CopyField({
  icon: Icon,
  label,
  value,
}: {
  icon: typeof Hash;
  label: string;
  value: string;
}) {
  const [copied, setCopied] = useState(false);
  return (
    <button
      onClick={async () => {
        try {
          await navigator.clipboard.writeText(value);
          setCopied(true);
          setTimeout(() => setCopied(false), 1500);
        } catch {
          /* clipboard blocked */
        }
      }}
      className="flex items-center gap-3 rounded-xl border border-line bg-bg px-3 py-2.5 text-left transition hover:border-ink-soft/40"
    >
      <Icon className="h-4 w-4 text-muted" />
      <span className="min-w-0 flex-1">
        <span className="block text-[11px] font-semibold uppercase tracking-wider text-muted">
          {label}
        </span>
        <span className="block truncate font-mono text-sm">{value}</span>
      </span>
      {copied ? (
        <Check className="h-4 w-4 text-success" />
      ) : (
        <Copy className="h-4 w-4 text-muted" />
      )}
    </button>
  );
}

export default function LivePage() {
  useContentVersion();
  const now = useNow();
  const sessions = useSessions(now, 10);
  const featured = sessions[0];
  const state = featured && now ? liveState(featured, now) : "upcoming";
  const rest = sessions.slice(1, 5);

  return (
    <div>
      <PageHeader
        eyebrow="Live lessons"
        title="Join a class"
        description="All classes are held on Zoom. The Join button unlocks 15 minutes before each lesson starts. Classes run on Sydney time; every time below is converted to your own time zone."
      />

      {/* Featured / next session */}
      {featured && now ? (
        <section
          className={`rise relative overflow-hidden rounded-3xl border p-6 shadow-card sm:p-8 ${
            state === "live"
              ? "border-live/40 bg-live-soft"
              : "border-line bg-elev"
          }`}
        >
          <div className="grid gap-8 lg:grid-cols-[1.4fr_1fr]">
            <div>
              <div className="mb-4 flex flex-wrap items-center gap-3">
                <LiveBadge state={state} />
                {state === "upcoming" && (
                  <span className="text-xs font-semibold uppercase tracking-[0.16em] text-muted">
                    Up next · {relativeStart(featured.start, now)}
                  </span>
                )}
              </div>
              <CourseTag id={featured.courseId} />
              <h2 className="mt-2 font-display text-2xl font-bold leading-tight sm:text-4xl">
                {featured.title}
              </h2>
              <p className="mt-3 flex items-center gap-2 text-ink-soft">
                <Clock className="h-4 w-4" />
                {fmtDay(featured.start)} · {fmtTime(featured.start)} –{" "}
                {fmtTime(featured.end)}
              </p>

              <div className="mt-6">
                {state === "live" ? (
                  <p className="font-medium">
                    The class is happening now. It started{" "}
                    {Math.max(1, Math.round((+now - +featured.start) / 60000))}{" "}
                    minutes ago.
                  </p>
                ) : (
                  <Countdown to={featured.start} now={now} />
                )}
              </div>

              <div className="mt-6 flex flex-wrap items-center gap-3">
                <JoinButton session={featured} state={state} size="lg" />
                <a
                  href={icsFor(featured)}
                  download={`tarikh-${featured.id}.ics`}
                  className="inline-flex items-center gap-2 rounded-xl border border-line bg-bg px-4 py-3 text-sm font-semibold transition hover:border-ink-soft/40"
                >
                  <CalendarPlus className="h-4 w-4" /> Add to calendar
                </a>
              </div>
            </div>

            <div className="flex flex-col gap-3 lg:border-l lg:border-line lg:pl-8">
              <p className="text-xs font-semibold uppercase tracking-[0.16em] text-muted">
                Zoom details
              </p>
              <CopyField
                icon={Hash}
                label="Meeting ID"
                value={featured.meetingId}
              />
              <CopyField
                icon={KeyRound}
                label="Passcode"
                value={featured.passcode}
              />
              <ul className="mt-2 space-y-2 text-sm text-ink-soft">
                <li>
                  • Join with your full name so the teacher can take the
                  register.
                </li>
                <li>
                  • Keep your microphone muted unless you&apos;re asking a
                  question.
                </li>
                <li>• Missed it? The recording goes up within 24 hours.</li>
              </ul>
            </div>
          </div>
        </section>
      ) : (
        <div className="h-72 animate-pulse rounded-3xl bg-sunken" />
      )}

      {/* Upcoming list */}
      {rest.length > 0 && (
        <section className="mt-10">
          <h2 className="mb-4 font-display text-2xl font-bold">Coming up</h2>
          <ol className="divide-y divide-line overflow-hidden rounded-2xl border border-line bg-elev shadow-card">
            {now &&
              rest.map((s) => {
                const st = liveState(s, now);
                return (
                  <li
                    key={s.id + +s.start}
                    className="flex flex-col gap-4 p-4 sm:flex-row sm:items-center sm:p-5"
                  >
                    <div className="flex w-full items-center gap-4 sm:w-auto">
                      <div className="grid w-16 shrink-0 place-items-center rounded-xl bg-sunken py-2 text-center">
                        <span className="text-[11px] font-semibold uppercase tracking-wider text-muted">
                          {fmtShortDay(s.start).split(" ")[0].replace(",", "")}
                        </span>
                        <span className="font-display text-2xl font-bold leading-none">
                          {s.start.getDate()}
                        </span>
                      </div>
                      <div className="min-w-0 flex-1 sm:w-[28rem]">
                        <CourseTag id={s.courseId} />
                        <p
                          className={`mt-0.5 truncate ${s.title === TOPIC_TBA ? "italic text-muted" : "font-semibold"}`}
                        >
                          {s.title}
                        </p>
                        <p className="text-sm text-muted">
                          {fmtTime(s.start)} – {fmtTime(s.end)} ·{" "}
                          {relativeStart(s.start, now)}
                        </p>
                      </div>
                    </div>
                    <div className="flex items-center gap-2 sm:ml-auto">
                      <a
                        href={icsFor(s)}
                        download={`tarikh-${s.id}.ics`}
                        aria-label={`Add ${s.title} to calendar`}
                        className="grid h-10 w-10 place-items-center rounded-xl border border-line text-ink-soft transition hover:text-ink"
                      >
                        <CalendarPlus className="h-4 w-4" />
                      </a>
                      <JoinButton session={s} state={st} />
                    </div>
                  </li>
                );
              })}
          </ol>
        </section>
      )}

      {/* Timetable band (navy): tear-away calendar + the whole term */}
      <section className="relative mt-10 overflow-hidden rounded-3xl bg-navy p-6 text-on-navy shadow-card sm:p-10">
        <div
          aria-hidden
          className="pointer-events-none absolute -right-20 -top-24 h-72 w-72 rounded-full bg-[#9e2a3c]/40 blur-3xl"
        />
        <div
          aria-hidden
          className="pointer-events-none absolute -bottom-28 left-10 h-72 w-72 rounded-full bg-[#e2b57f]/20 blur-3xl"
        />
        <div className="relative grid gap-10 lg:grid-cols-[auto_1fr]">
          <div>
            <p className="text-xs font-semibold uppercase tracking-[0.18em] text-on-navy/60">
              Timetable
            </p>
            <h2 className="mb-6 mt-1 font-display text-2xl font-bold">
              Every {slotText().day}, {slotText().time}
            </h2>
            <TearCalendar sessions={sessions} now={now} />
          </div>
          <div>
            <p className="text-xs font-semibold uppercase tracking-[0.18em] text-on-navy/60">
              {currentTerm.name}
            </p>
            <h3 className="mt-1 font-display text-xl font-bold">
              <S>{currentCourse.title}</S>
            </h3>
            <p className="mt-1 text-sm text-on-navy/70">
              {weeklyTimetable[0].durationMin} minutes on Zoom ·{" "}
              {ACADEMY_TZ_LABEL}, shown below in your time
            </p>
            <ol className="mt-5 divide-y divide-on-navy/10 overflow-hidden rounded-2xl border border-on-navy/15 bg-on-navy/[0.04]">
              {termSessions().map((s) => {
                const done = now ? s.end <= now : false;
                const isNext = featured && +s.start === +featured.start;
                const rec = recordings.find(
                  (r) =>
                    r.courseId === s.courseId && r.date === sydneyDate(s.start),
                );
                return (
                  <li
                    key={s.week}
                    className={`flex items-center gap-4 px-4 py-3 ${isNext ? "bg-on-navy/10" : ""}`}
                  >
                    <span className="w-14 shrink-0 text-xs font-semibold uppercase tracking-wider text-on-navy/60">
                      Wk {s.week}
                    </span>
                    <div className="min-w-0 flex-1">
                      <p
                        className={`truncate text-sm ${done ? "text-on-navy/60" : "font-semibold"}`}
                      >
                        {s.title}
                      </p>
                      <p className="text-xs text-on-navy/55">
                        {fmtShortDay(s.start)} · {fmtTime(s.start)}
                      </p>
                    </div>
                    {rec ? (
                      <Link
                        href={`/recordings/${rec.id}`}
                        className="inline-flex shrink-0 items-center gap-1 rounded-full border border-on-navy/25 px-3 py-1 text-xs font-semibold transition hover:bg-on-navy/10"
                      >
                        <PlayCircle className="h-3.5 w-3.5" /> Watch
                      </Link>
                    ) : isNext ? (
                      <span className="shrink-0 rounded-full bg-[#e2b57f] px-3 py-1 text-xs font-bold text-navy">
                        Next
                      </span>
                    ) : done ? (
                      <span className="shrink-0 text-xs text-on-navy/50">
                        Recording soon
                      </span>
                    ) : null}
                  </li>
                );
              })}
            </ol>
          </div>
        </div>
      </section>
    </div>
  );
}
