"use client";

import { useRef, useState } from "react";
import { ArrowUpRight, RotateCcw } from "lucide-react";
import { ACADEMY_TZ, currentTerm, upcomingCourses, type LiveSession } from "@/lib/data";
import { countdownParts, fmtTime } from "@/lib/format";
import { S } from "./Salawat";

const inSydney = (d: Date, o: Intl.DateTimeFormatOptions) =>
  d.toLocaleString("en-AU", { timeZone: ACADEMY_TZ, ...o });

function Rings() {
  return (
    <div aria-hidden className="absolute inset-x-0 -top-2 z-20 flex justify-center gap-10">
      {[0, 1, 2, 3].map((i) => (
        <span key={i} className="h-5 w-2.5 rounded-full bg-gradient-to-b from-white/90 to-white/40 shadow-[0_2px_4px_rgb(0_0_0/0.35)]" />
      ))}
    </div>
  );
}

function Page({ s, now, first }: { s: LiveSession; now: Date | null; first: boolean }) {
  const localDiffers = inSydney(s.start, { hour: "numeric", minute: "2-digit" }) !== fmtTime(s.start);
  const p = now ? countdownParts(+s.start - +now) : null;
  const live = now && now >= s.start && now < s.end;
  return (
    <div className="flex h-full flex-col">
      <div className="flex items-center justify-between rounded-t-[22px] bg-[#9e2a3c]/85 px-5 pb-2.5 pt-5 text-white">
        <span className="text-[13px] font-bold uppercase tracking-[0.22em]">{inSydney(s.start, { month: "long" })}</span>
        <span className="text-xs font-medium text-white/75">Week {s.week} of {currentTerm.weeks}</span>
      </div>
      <div className="flex flex-1 flex-col items-center px-5 pb-5 pt-3 text-center text-on-navy">
        <span className="text-sm font-semibold uppercase tracking-[0.2em] text-on-navy/70">{inSydney(s.start, { weekday: "long" })}</span>
        <span className="font-display text-[88px] font-bold leading-[0.95] tabular-nums">{inSydney(s.start, { day: "numeric" })}</span>
        <span className="mt-1 text-sm font-semibold">
          {inSydney(s.start, { hour: "numeric", minute: "2-digit" })} · Sydney time
        </span>
        {localDiffers && <span className="text-xs text-on-navy/60">{fmtTime(s.start)} where you are</span>}
        <span className="mt-3 line-clamp-2 min-h-[2.6em] font-display text-[15px] italic leading-snug text-on-navy/90">{s.title}</span>
        <div className="mt-auto pt-3 text-xs font-semibold uppercase tracking-[0.14em] text-[#e2b57f]">
          {live ? "Live now" : first && p ? (p.days > 0 ? `In ${p.days}d ${p.hours}h ${p.minutes}m` : `In ${p.hours}h ${p.minutes}m ${p.seconds}s`) : "Following class"}
        </div>
      </div>
    </div>
  );
}

function ComingSoonPage() {
  const c = upcomingCourses[0];
  return (
    <div className="flex h-full flex-col">
      <div className="rounded-t-[22px] bg-[#96653f]/85 px-5 pb-2.5 pt-5 text-white">
        <span className="text-[13px] font-bold uppercase tracking-[0.22em]">Next term</span>
      </div>
      <div className="flex flex-1 flex-col items-center justify-center px-5 pb-5 text-center text-on-navy">
        <span className="text-xs font-semibold uppercase tracking-[0.2em] text-[#e2b57f]">Coming soon</span>
        <span className="mt-2 font-display text-2xl font-bold leading-tight">{c ? <S>{c.title}</S> : "New course"}</span>
        <span className="mt-2 text-sm text-on-navy/70">That&apos;s the end of {currentTerm.name}.</span>
        {c?.enrolUrl && (
          <a
            href={c.enrolUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="mt-4 inline-flex items-center gap-1.5 rounded-full bg-on-navy px-4 py-2 text-sm font-semibold text-navy transition hover:brightness-95"
          >
            Register interest <ArrowUpRight className="h-4 w-4" />
          </a>
        )}
      </div>
    </div>
  );
}

/**
 * Apple-style glass desk calendar. The top page is the next class with a live countdown;
 * tear it away (click, swipe down or press the button) to see the class after.
 */
export function TearCalendar({ sessions, now }: { sessions: LiveSession[]; now: Date | null }) {
  const [index, setIndex] = useState(0);
  const [tearing, setTearing] = useState(false);
  const drag = useRef<{ x: number; y: number } | null>(null);
  const total = sessions.length + 1; // + the "coming soon" page
  const atEnd = index >= total - 1;

  const tear = () => {
    if (tearing || atEnd) return;
    setTearing(true);
    setTimeout(() => {
      setIndex((i) => i + 1);
      setTearing(false);
    }, 650);
  };

  const pageAt = (i: number) =>
    i < sessions.length ? <Page s={sessions[i]} now={now} first={i === 0} /> : <ComingSoonPage />;

  return (
    <div className="flex flex-col items-center">
      <div
        className="relative h-[330px] w-[250px] select-none"
        onPointerDown={(e) => (drag.current = { x: e.clientX, y: e.clientY })}
        onPointerUp={(e) => {
          const d = drag.current;
          drag.current = null;
          if (!d) return;
          const dy = e.clientY - d.y;
          const dx = Math.abs(e.clientX - d.x);
          if (dy > 40 || dx > 70) tear();
        }}
        style={{ touchAction: "pan-x" }}
      >
        <Rings />
        {/* paper stack edges */}
        {!atEnd && (
          <>
            <div aria-hidden className="glass absolute inset-0 translate-x-[6px] translate-y-[8px] rounded-[22px] opacity-50" />
            <div aria-hidden className="glass absolute inset-0 translate-x-[3px] translate-y-[4px] rounded-[22px] opacity-70" />
          </>
        )}
        {/* page underneath */}
        {index + 1 < total && (
          <div aria-hidden className={`glass glass-page absolute inset-0 rounded-[22px] transition-opacity duration-300 ${tearing ? "opacity-100 delay-300" : "opacity-0"}`}>
            {pageAt(index + 1)}
          </div>
        )}
        {/* top page */}
        <div
          key={index}
          className={`glass glass-page perforated absolute inset-0 rounded-[22px] ${tearing ? "tear-off" : "page-in"} ${atEnd ? "" : "cursor-grab active:cursor-grabbing"}`}
          onClick={tear}
          role={atEnd ? undefined : "button"}
          aria-label={atEnd ? undefined : "Tear off this page to see the next class"}
          aria-live="polite"
        >
          {pageAt(index)}
        </div>
      </div>

      <div className="mt-5 flex items-center gap-3 text-xs text-on-navy/70">
        {atEnd ? (
          <button onClick={() => setIndex(0)} className="inline-flex items-center gap-1.5 rounded-full border border-on-navy/25 px-3 py-1.5 font-semibold text-on-navy transition hover:bg-on-navy/10">
            <RotateCcw className="h-3.5 w-3.5" /> Back to next class
          </button>
        ) : (
          <>
            <span>Tap or swipe down to tear</span>
            <span aria-hidden>·</span>
            <span>
              {index + 1} / {total}
            </span>
          </>
        )}
      </div>
    </div>
  );
}
