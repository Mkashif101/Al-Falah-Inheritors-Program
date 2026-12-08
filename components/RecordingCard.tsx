import Link from "next/link";
import { CheckCircle2, Play } from "lucide-react";
import { courseById, type Recording } from "@/lib/data";
import { fmtDate, fmtDuration } from "@/lib/format";
import { S } from "./Salawat";

/** Poster built from brand colours (no thumbnails needed until real videos exist). */
export function Poster({ rec, size = "md", hideTitle = false }: { rec: Recording; size?: "md" | "lg"; hideTitle?: boolean }) {
  const c = courseById(rec.courseId);
  return (
    <div
      className="pattern-girih relative flex aspect-video w-full flex-col justify-between overflow-hidden bg-[#0e2a35] p-4 text-[#f4efe7]"
      style={{ boxShadow: `inset 0 -80px 80px -40px ${c.hue}55` }}
    >
      <span
        aria-hidden
        className={`pointer-events-none absolute -right-3 -top-6 font-arabic leading-none text-[#f4efe7]/10 ${
          size === "lg" ? "text-[180px]" : "text-[110px]"
        }`}
      >
        {c.arabic.split(" ").pop()}
      </span>
      <span className="relative w-fit rounded-full bg-[#f4efe7]/12 px-2.5 py-1 text-[11px] font-semibold uppercase tracking-wider backdrop-blur">
        Lesson {rec.lesson}
      </span>
      <p className={`relative max-w-[85%] ${hideTitle ? "invisible" : ""} font-display font-semibold leading-tight ${size === "lg" ? "text-2xl sm:text-3xl" : "text-lg"}`}>
        {rec.title}
      </p>
    </div>
  );
}

export function RecordingCard({ rec, watched }: { rec: Recording; watched: boolean }) {
  const c = courseById(rec.courseId);
  return (
    <Link
      href={`/recordings/${rec.id}`}
      className="group flex flex-col overflow-hidden rounded-2xl border border-line bg-elev shadow-card transition hover:-translate-y-0.5 hover:border-ink-soft/40"
    >
      <div className="relative">
        <Poster rec={rec} />
        <span className="absolute inset-0 grid place-items-center bg-black/0 transition group-hover:bg-black/25">
          <span className="grid h-12 w-12 scale-90 place-items-center rounded-full bg-[#f4efe7] text-[#0e2a35] opacity-0 transition group-hover:scale-100 group-hover:opacity-100">
            <Play className="ml-0.5 h-5 w-5 fill-current" />
          </span>
        </span>
        <span className="absolute bottom-3 right-3 rounded-md bg-black/60 px-1.5 py-0.5 text-xs font-medium text-white">
          {fmtDuration(rec.durationMin)}
        </span>
      </div>
      <div className="flex flex-1 flex-col gap-2 p-4">
        <div className="flex items-center justify-between gap-2">
          <span className="inline-flex items-center gap-1.5 text-xs font-medium text-ink-soft">
            <span className="h-2 w-2 rounded-full" style={{ background: c.hue }} />
            <S>{c.title}</S>
          </span>
          {watched && (
            <span className="inline-flex items-center gap-1 text-xs font-semibold text-success">
              <CheckCircle2 className="h-3.5 w-3.5" /> Watched
            </span>
          )}
        </div>
        <p className="line-clamp-2 text-sm leading-relaxed text-ink-soft">{rec.summary}</p>
        <p className="mt-auto pt-1 text-xs text-muted">{fmtDate(rec.date)}</p>
      </div>
    </Link>
  );
}
