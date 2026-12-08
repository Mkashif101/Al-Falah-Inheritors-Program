"use client";

import { useEffect, useMemo, useState } from "react";
import { upcomingSessions } from "@/lib/data";
import { useContentVersion } from "@/lib/content";
import { ExternalLink, Video } from "lucide-react";
import type { LiveSession } from "@/lib/data";
import { countdownParts } from "@/lib/format";
import { getQueryParam } from "@/lib/query";

export type LiveState = "live" | "soon" | "upcoming";

/** "soon" = the Join button unlocks 15 minutes before the start. */
export function liveState(s: LiveSession, now: Date): LiveState {
  if (now >= s.start && now < s.end) return "live";
  if (+s.start - +now <= 15 * 60_000) return "soon";
  return "upcoming";
}

export function LiveBadge({ state }: { state: LiveState }) {
  if (state === "live")
    return (
      <span className="inline-flex items-center gap-2 rounded-full bg-live px-3 py-1 text-xs font-bold uppercase tracking-wider text-white">
        <span className="live-dot h-2 w-2 rounded-full bg-white" /> Live now
      </span>
    );
  if (state === "soon")
    return (
      <span className="inline-flex items-center gap-2 rounded-full bg-accent-soft px-3 py-1 text-xs font-bold uppercase tracking-wider text-accent">
        Starting soon
      </span>
    );
  return null;
}

export function Countdown({ to, now, tone = "light" }: { to: Date; now: Date; tone?: "light" | "dark" }) {
  const p = countdownParts(+to - +now);
  const units = [
    ["days", p.days],
    ["hrs", p.hours],
    ["min", p.minutes],
    ["sec", p.seconds],
  ] as const;
  return (
    <div className="flex gap-2" role="timer" aria-label="Time until the lesson starts">
      {units.map(([label, v]) => (
        <div
          key={label}
          className={`min-w-[58px] rounded-xl px-2 py-2 text-center ${
            tone === "dark" ? "bg-on-panel/10 text-on-panel" : "bg-sunken text-ink"
          }`}
        >
          <div className="font-display text-2xl font-bold tabular-nums">{String(v).padStart(2, "0")}</div>
          <div className="text-[10px] font-semibold uppercase tracking-wider opacity-70">{label}</div>
        </div>
      ))}
    </div>
  );
}

export function JoinButton({ session, state, size = "md" }: { session: LiveSession; state: LiveState; size?: "md" | "lg" }) {
  const enabled = state !== "upcoming";
  const cls = size === "lg" ? "px-6 py-3.5 text-base" : "px-4 py-2.5 text-sm";
  if (!enabled)
    return (
      <span
        className={`inline-flex cursor-not-allowed items-center gap-2 rounded-xl border border-current/20 font-semibold opacity-60 ${cls}`}
        title="The Join button unlocks 15 minutes before the lesson"
      >
        <Video className="h-4 w-4" /> Opens 15 min before
      </span>
    );
  return (
    <a
      href={session.zoomUrl}
      target="_blank"
      rel="noopener noreferrer"
      className={`inline-flex items-center gap-2 rounded-xl font-semibold transition hover:brightness-110 ${cls} ${
        state === "live" ? "bg-live text-white" : "bg-accent text-panel"
      }`}
    >
      <Video className="h-4 w-4" /> Join on Zoom <ExternalLink className="h-3.5 w-3.5 opacity-70" />
    </a>
  );
}


/**
 * Upcoming sessions from the weekly timetable.
 * Add ?demo=live to any URL to preview what a lesson looks like while it's live.
 */
export function useSessions(now: Date | null, count = 8) {
  const v = useContentVersion();
  const [demo, setDemo] = useState(false);
  useEffect(() => {
    const q = getQueryParam("demo");
    if (q === "live") sessionStorage.setItem("ta.demo", "live");
    if (q === "off") sessionStorage.removeItem("ta.demo");
    setDemo(sessionStorage.getItem("ta.demo") === "live");
  }, []);
  const minute = now ? Math.floor(+now / 60_000) : 0;
  return useMemo(() => {
    if (!now) return [];
    const list = upcomingSessions(now, count);
    if (demo && list[0]) {
      const start = new Date(Math.floor(+now / 60_000) * 60_000 - 12 * 60_000);
      list[0] = { ...list[0], start, end: new Date(+start + list[0].durationMin * 60_000) };
    }
    return list;
    // recompute once a minute, not every second
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [minute, demo, count, v]);
}
