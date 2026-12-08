"use client";

import Link from "next/link";
import { ArrowLeft, ArrowRight, CheckCircle2, Circle, Clock, Download, Layers, ListVideo } from "lucide-react";
import { courseById, recordings, resources, type Recording } from "@/lib/data";
import { useContentVersion } from "@/lib/content";
import NotFound from "@/app/not-found";
import { fmtDate, fmtDuration, toEmbed } from "@/lib/format";
import { useWatched } from "@/lib/store";
import { Poster } from "@/components/RecordingCard";
import { ResourceIcon } from "@/components/ResourceIcon";
import { S } from "@/components/Salawat";

export function RecordingView({ id }: { id: string }) {
  const v = useContentVersion();
  const rec = recordings.find((r) => r.id === id);
  if (!rec) return <NotFound />;
  return <RecordingDetail key={v} rec={rec} />;
}

function RecordingDetail({ rec }: { rec: Recording }) {
  const course = courseById(rec.courseId);
  const [watched, setWatched] = useWatched();
  const isWatched = watched.includes(rec.id);
  const embed = toEmbed(rec.videoUrl);

  const siblings = recordings.filter((r) => r.courseId === rec.courseId).sort((a, b) => a.lesson - b.lesson);
  const idx = siblings.findIndex((r) => r.id === rec.id);
  const prev = siblings[idx - 1];
  const next = siblings[idx + 1];
  const files = resources.filter((r) => rec.resourceIds.includes(r.id));

  const toggleWatched = () =>
    setWatched((w) => (w.includes(rec.id) ? w.filter((x) => x !== rec.id) : [...w, rec.id]));

  return (
    <div>
      <Link href="/recordings" className="mb-5 inline-flex items-center gap-2 text-sm font-medium text-ink-soft hover:text-ink">
        <ArrowLeft className="h-4 w-4" /> All recordings
      </Link>

      <div className="grid gap-8 lg:grid-cols-[1fr_320px]">
        <div className="min-w-0">
          {/* Player */}
          <div className="rise overflow-hidden rounded-2xl border border-line bg-black shadow-card">
            {embed?.kind === "iframe" ? (
              <iframe
                src={embed.src}
                title={rec.title}
                className="aspect-video w-full"
                allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; fullscreen"
                allowFullScreen
              />
            ) : embed?.kind === "video" ? (
              <video src={embed.src} controls className="aspect-video w-full" />
            ) : (
              <div className="relative">
                <Poster rec={rec} size="lg" hideTitle />
                <div className="absolute inset-0 grid place-items-center p-6 text-center">
                  <div className="max-w-sm rounded-2xl bg-black/45 px-5 py-4 text-sm text-white/90 backdrop-blur">
                    {rec.videoUrl ? (
                      <>
                        <p className="font-semibold">This recording opens in a new tab</p>
                        <a href={rec.videoUrl} target="_blank" rel="noopener noreferrer" className="mt-3 inline-block rounded-xl bg-white px-4 py-2 font-semibold text-black">
                          Watch the recording
                        </a>
                      </>
                    ) : (
                      <>
                        <p className="font-semibold">Recording coming soon</p>
                        <p className="mt-1 text-white/70">It&apos;s usually uploaded within 24 hours of the class.</p>
                      </>
                    )}
                  </div>
                </div>
              </div>
            )}
          </div>

          <div className="mt-6">
            <span className="inline-flex items-center gap-1.5 text-sm font-medium text-ink-soft">
              <span className="h-2 w-2 rounded-full" style={{ background: course.hue }} />
              <S>{course.title}</S> · Lesson {rec.lesson}
            </span>
            <h1 className="mt-2 font-display text-3xl font-bold leading-tight sm:text-4xl">{rec.title}</h1>
            <p className="mt-2 flex items-center gap-3 text-sm text-muted">
              <span>{fmtDate(rec.date)}</span>
              <span className="inline-flex items-center gap-1">
                <Clock className="h-3.5 w-3.5" /> {fmtDuration(rec.durationMin)}
              </span>
            </p>
            <p className="mt-4 max-w-2xl text-[15px] leading-relaxed text-ink-soft">{rec.summary}</p>

            <div className="mt-6 flex flex-wrap gap-3">
              <button
                onClick={toggleWatched}
                aria-pressed={isWatched}
                className={`inline-flex items-center gap-2 rounded-xl px-4 py-2.5 text-sm font-semibold transition ${
                  isWatched ? "bg-success-soft text-success" : "bg-brand text-brand-fg hover:opacity-90"
                }`}
              >
                {isWatched ? <CheckCircle2 className="h-4 w-4" /> : <Circle className="h-4 w-4" />}
                {isWatched ? "Watched" : "Mark as watched"}
              </button>
              {rec.deckId && (
                <Link
                  href={`/revise/${rec.deckId}`}
                  className="inline-flex items-center gap-2 rounded-xl border border-line bg-elev px-4 py-2.5 text-sm font-semibold transition hover:border-ink-soft/40"
                >
                  <Layers className="h-4 w-4" /> Revise with flashcards
                </Link>
              )}
            </div>
          </div>

          {/* Prev / next */}
          <div className="mt-10 grid gap-3 sm:grid-cols-2">
            {prev ? (
              <Link href={`/recordings/${prev.id}`} className="group rounded-2xl border border-line bg-elev p-4 transition hover:border-ink-soft/40">
                <p className="flex items-center gap-1 text-xs font-semibold uppercase tracking-wider text-muted">
                  <ArrowLeft className="h-3.5 w-3.5" /> Previous
                </p>
                <p className="mt-1 font-semibold">{prev.title}</p>
              </Link>
            ) : (
              <span />
            )}
            {next && (
              <Link href={`/recordings/${next.id}`} className="group rounded-2xl border border-line bg-elev p-4 text-right transition hover:border-ink-soft/40">
                <p className="flex items-center justify-end gap-1 text-xs font-semibold uppercase tracking-wider text-muted">
                  Next <ArrowRight className="h-3.5 w-3.5" />
                </p>
                <p className="mt-1 font-semibold">{next.title}</p>
              </Link>
            )}
          </div>
        </div>

        {/* Sidebar */}
        <aside className="space-y-6">
          <div className="rounded-2xl border border-line bg-elev p-5 shadow-card">
            <p className="mb-3 flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.16em] text-muted">
              <ListVideo className="h-4 w-4" /> Chapters
            </p>
            <ol className="space-y-1">
              {rec.chapters.map((c) => (
                <li key={c.t} className="flex gap-3 rounded-lg px-2 py-1.5 text-sm transition hover:bg-sunken">
                  <span className="w-12 shrink-0 font-mono text-xs leading-5 text-accent">{c.t}</span>
                  <span>{c.label}</span>
                </li>
              ))}
            </ol>
          </div>

          {files.length > 0 && (
            <div className="rounded-2xl border border-line bg-elev p-5 shadow-card">
              <p className="mb-3 text-xs font-semibold uppercase tracking-[0.16em] text-muted">Lesson resources</p>
              <ul className="space-y-2">
                {files.map((f) => (
                  <li key={f.id}>
                    <Link href={`/resources?open=${f.id}`} className="flex items-center gap-3 rounded-xl p-2 transition hover:bg-sunken">
                      <ResourceIcon type={f.type} />
                      <span className="min-w-0 flex-1">
                        <span className="block truncate text-sm font-medium">{f.title}</span>
                        <span className="text-xs text-muted">
                          {f.type} · {f.size}
                        </span>
                      </span>
                      <Download className="h-4 w-4 text-muted" />
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          )}

          <div className="rounded-2xl border border-line bg-elev p-5 shadow-card">
            <p className="mb-3 text-xs font-semibold uppercase tracking-[0.16em] text-muted">In this course</p>
            <ol className="space-y-1">
              {siblings.map((s) => (
                <li key={s.id}>
                  <Link
                    href={`/recordings/${s.id}`}
                    aria-current={s.id === rec.id ? "page" : undefined}
                    className={`flex items-center gap-3 rounded-lg px-2 py-2 text-sm transition ${
                      s.id === rec.id ? "bg-sunken font-semibold" : "hover:bg-sunken"
                    }`}
                  >
                    {watched.includes(s.id) ? (
                      <CheckCircle2 className="h-4 w-4 shrink-0 text-success" />
                    ) : (
                      <span className="grid h-4 w-4 shrink-0 place-items-center text-[11px] text-muted">{s.lesson}</span>
                    )}
                    <span className="truncate">{s.title}</span>
                  </Link>
                </li>
              ))}
            </ol>
          </div>
        </aside>
      </div>
    </div>
  );
}
