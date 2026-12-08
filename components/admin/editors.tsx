"use client";

import { useMemo, useState } from "react";
import { AlertTriangle, CheckCircle2, ExternalLink, Plus, Upload, X } from "lucide-react";
import type { Content, Course, CourseStatus, Deck, Flashcard, Recording, Resource, ResourceType } from "@/lib/data";
import { ZOOM_PLACEHOLDER } from "@/lib/data";
import { toEmbed } from "@/lib/format";
import { Area, Btn, Card, DeleteBtn, Field, Grid, IconBtn, MasterDetail, Num, Select, StringList, Text, inputCls, isUrl, makeId, today } from "./ui";

export type Update = (fn: (d: Content) => void) => void;
type Props = { draft: Content; update: Update };

const WEEKDAYS = ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"];
const STATUS: { value: CourseStatus; label: string }[] = [
  { value: "current", label: "This term (current)" },
  { value: "upcoming", label: "Coming soon" },
  { value: "previous", label: "Previous (open to everyone)" },
];
const TYPES: ResourceType[] = ["PDF", "Slides", "Map", "Source", "Audio"];

function courseOptions(d: Content) {
  return d.courses.map((c) => ({ value: c.id, label: c.title }));
}

function Note({ tone, children }: { tone: "warn" | "ok"; children: React.ReactNode }) {
  return (
    <p className={`mt-1.5 flex items-start gap-1.5 text-xs font-medium ${tone === "warn" ? "text-live" : "text-success"}`}>
      {tone === "warn" ? <AlertTriangle className="mt-px h-3.5 w-3.5 shrink-0" /> : <CheckCircle2 className="mt-px h-3.5 w-3.5 shrink-0" />}
      {children}
    </p>
  );
}

/* ------------------------------------------------------------------ */
/* Live classes & Zoom                                                 */
/* ------------------------------------------------------------------ */

export function LiveEditor({ draft, update }: Props) {
  const t = draft.term;
  const last = new Date(t.startDate + "T12:00:00");
  last.setDate(last.getDate() + (Math.max(1, t.weeks) - 1) * 7);
  const startDay = new Date(t.startDate + "T12:00:00").getDay();

  return (
    <div className="space-y-5">
      {draft.timetable.map((slot, i) => {
        const set = (fn: (s: typeof slot) => void) => update((d) => fn(d.timetable[i]));
        const placeholder = slot.zoomUrl === ZOOM_PLACEHOLDER || !slot.zoomUrl;
        const time = `${String(slot.hour).padStart(2, "0")}:${String(slot.minute).padStart(2, "0")}`;
        return (
          <div key={slot.id} className="space-y-5">
            <Card title="Zoom link" desc="Students see the Join button 15 minutes before class. It opens this link.">
              <Grid>
                <Field label="Zoom meeting link" wide>
                  <Text mono value={slot.zoomUrl} onChange={(v) => set((s) => (s.zoomUrl = v.trim()))} placeholder="https://us02web.zoom.us/j/…" />
                  {placeholder ? (
                    <Note tone="warn">This is still the placeholder link. Paste your real Zoom link.</Note>
                  ) : !isUrl(slot.zoomUrl) ? (
                    <Note tone="warn">That doesn&apos;t look like a web link. It should start with https://</Note>
                  ) : !/zoom\.us\//.test(slot.zoomUrl) ? (
                    <Note tone="warn">This isn&apos;t a zoom.us link. That&apos;s fine if it&apos;s intentional.</Note>
                  ) : (
                    <Note tone="ok">Looks like a valid Zoom link.</Note>
                  )}
                </Field>
                <Field label="Meeting ID" hint="Shown so students can join from the Zoom app.">
                  <Text mono value={slot.meetingId} onChange={(v) => set((s) => (s.meetingId = v))} placeholder="812 3456 7890" />
                </Field>
                <Field label="Passcode">
                  <Text mono value={slot.passcode} onChange={(v) => set((s) => (s.passcode = v))} />
                </Field>
              </Grid>
            </Card>

            <Card title="Class time" desc="Set in Sydney time. Students see it converted to their own time zone.">
              <div className="grid gap-4 sm:grid-cols-3">
                <Field label="Day">
                  <Select value={String(slot.weekday)} onChange={(v) => set((s) => (s.weekday = Number(v)))} options={WEEKDAYS.map((d, n) => ({ value: String(n), label: d }))} />
                </Field>
                <Field label="Start time (Sydney)">
                  <input
                    type="time"
                    value={time}
                    onChange={(e) => {
                      const [h, m] = e.target.value.split(":").map(Number);
                      if (Number.isFinite(h)) set((s) => ((s.hour = h), (s.minute = m || 0)));
                    }}
                    className={inputCls}
                  />
                </Field>
                <Field label="Length (minutes)">
                  <Num value={slot.durationMin} min={15} max={240} onChange={(v) => set((s) => (s.durationMin = v))} />
                </Field>
              </div>
            </Card>
          </div>
        );
      })}

      <Card title="This term" desc="The weekly schedule, countdown calendar and progress are all generated from this.">
        <Grid>
          <Field label="Term name">
            <Text value={t.name} onChange={(v) => update((d) => (d.term.name = v))} placeholder="Term 1, 2027" />
          </Field>
          <Field label="Course taught this term">
            <Select
              value={t.courseId}
              onChange={(v) =>
                update((d) => {
                  d.term.courseId = v;
                  d.courses.forEach((c) => {
                    if (c.id === v) c.status = "current";
                    else if (c.status === "current") c.status = "previous";
                  });
                })
              }
              options={courseOptions(draft)}
            />
          </Field>
          <Field label="First class" hint={`Last class: ${last.toLocaleDateString(undefined, { weekday: "short", day: "numeric", month: "short", year: "numeric" })}`}>
            <input type="date" value={t.startDate} onChange={(e) => update((d) => (d.term.startDate = e.target.value))} className={inputCls} />
            {draft.timetable[0] && startDay !== draft.timetable[0].weekday && (
              <Note tone="warn">That date is a {WEEKDAYS[startDay]}, but classes are on {WEEKDAYS[draft.timetable[0].weekday]}s.</Note>
            )}
          </Field>
          <Field label="Number of weeks">
            <Num value={t.weeks} min={1} max={20} onChange={(v) => update((d) => (d.term.weeks = v))} />
          </Field>
          <Field label="Weekly topics" hint="One per week, in order. Weeks without a topic show “Topic announced in class”." wide>
            <StringList numbered items={t.topics} onChange={(v) => update((d) => (d.term.topics = v))} placeholder="Topic" addLabel="Add week" />
            {t.topics.length !== t.weeks && (
              <Note tone="warn">
                {t.topics.length} topics for {t.weeks} weeks.
              </Note>
            )}
          </Field>
        </Grid>
      </Card>
    </div>
  );
}

/* ------------------------------------------------------------------ */
/* Courses                                                             */
/* ------------------------------------------------------------------ */

function readImage(file: File, done: (url: string) => void) {
  if (file.size > 1_500_000) return alert("Please use an image under 1.5 MB (a 600×600 poster is plenty).");
  const r = new FileReader();
  r.onload = () => done(String(r.result));
  r.readAsDataURL(file);
}

export function CoursesEditor({ draft, update }: Props) {
  const [sel, setSel] = useState<string | null>(draft.courses[0]?.id ?? null);
  const i = draft.courses.findIndex((c) => c.id === sel);
  const c = draft.courses[i];
  const set = (fn: (c: Course) => void) => update((d) => fn(d.courses[i]));
  const label = (s: CourseStatus) => STATUS.find((x) => x.value === s)!.label.split(" (")[0];

  const usage = c
    ? [
        [draft.recordings.filter((r) => r.courseId === c.id).length, "recordings"],
        [draft.resources.filter((r) => r.courseId === c.id).length, "resources"],
        [draft.decks.filter((r) => r.courseId === c.id).length, "flashcard decks"],
      ].filter(([n]) => n)
    : [];

  return (
    <MasterDetail
      items={draft.courses}
      selected={sel}
      onSelect={setSel}
      getId={(x) => x.id}
      render={(x) => ({ title: x.title, sub: label(x.status), dot: x.hue })}
      addLabel="New"
      empty="No courses yet."
      onAdd={() => {
        const id = makeId("new-course", draft.courses.map((x) => x.id));
        update((d) => d.courses.push({ id, title: "New course", arabic: "", era: "", blurb: "", status: "upcoming", covering: [], hue: "#8c3445" }));
        setSel(id);
      }}
      detail={
        c ? (
          <Card
            title={c.title || "Untitled course"}
            actions={
              <DeleteBtn
                label="Delete course"
                blocked={
                  draft.term.courseId === c.id
                    ? "This is the course being taught this term. Pick a different course on the Live & Zoom tab first."
                    : usage.length
                      ? `This course still has ${usage.map(([n, w]) => `${n} ${w}`).join(", ")}. Move or delete those first.`
                      : undefined
                }
                onConfirm={() => {
                  update((d) => d.courses.splice(i, 1));
                  setSel(draft.courses[0]?.id ?? null);
                }}
              />
            }
          >
            <Grid>
              <Field label="Title" wide>
                <Text value={c.title} onChange={(v) => set((x) => (x.title = v))} />
              </Field>
              <Field label="Status">
                <Select
                  value={c.status}
                  onChange={(v) =>
                    update((d) => {
                      if (v === "current") {
                        d.courses.forEach((x) => x.status === "current" && (x.status = "previous"));
                        d.term.courseId = c.id;
                      }
                      d.courses[i].status = v;
                    })
                  }
                  options={STATUS}
                />
              </Field>
              <Field label="Era / dates" hint="e.g. 1–11 AH · 622–632 CE, or “Coming soon”">
                <Text value={c.era} onChange={(v) => set((x) => (x.era = v))} />
              </Field>
              <Field label="Arabic title" hint="Used as a faint watermark on cards.">
                <input dir="rtl" value={c.arabic} onChange={(e) => set((x) => (x.arabic = e.target.value))} className={`${inputCls} font-arabic`} />
              </Field>
              <Field label="Accent colour">
                <div className="flex items-center gap-3">
                  <input type="color" value={c.hue} onChange={(e) => set((x) => (x.hue = e.target.value))} className="h-11 w-14 cursor-pointer rounded-lg border border-line bg-bg p-1" />
                  <span className="font-mono text-sm text-muted">{c.hue}</span>
                </div>
              </Field>
              <Field label="Description" wide>
                <Area value={c.blurb} onChange={(v) => set((x) => (x.blurb = v))} />
              </Field>
              <Field label="Covering" hint="Short list shown under the description." wide>
                <StringList items={c.covering} onChange={(v) => set((x) => (x.covering = v))} placeholder="e.g. Badr" />
              </Field>
              <Field label="Sign-up / register interest link" hint="Google Form or similar. Shown on “Coming soon” courses." wide>
                <Text mono value={c.enrolUrl ?? ""} onChange={(v) => set((x) => (x.enrolUrl = v.trim() || undefined))} placeholder="https://forms.gle/…" />
                {c.enrolUrl && !isUrl(c.enrolUrl) && <Note tone="warn">That doesn&apos;t look like a web link.</Note>}
              </Field>
              <Field label="Poster" hint="Paste an image link or upload a square image (under 1.5 MB)." wide>
                <div className="flex flex-wrap items-start gap-4">
                  {c.poster ? (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img src={c.poster} alt="" className="h-28 w-28 rounded-xl border border-line object-cover" />
                  ) : (
                    <div className="grid h-28 w-28 place-items-center rounded-xl border border-dashed border-line text-xs text-muted">No poster</div>
                  )}
                  <div className="min-w-0 flex-1 space-y-2">
                    <Text mono value={c.poster?.startsWith("data:") ? "(uploaded image)" : (c.poster ?? "")} onChange={(v) => set((x) => (x.poster = v.trim() || undefined))} placeholder="https://…/poster.jpg" />
                    <div className="flex gap-2">
                      <label className="inline-flex cursor-pointer items-center gap-2 rounded-xl border border-line bg-elev px-3 py-1.5 text-sm font-semibold transition hover:border-ink-soft/40">
                        <Upload className="h-4 w-4" /> Upload image
                        <input type="file" accept="image/*" className="sr-only" onChange={(e) => e.target.files?.[0] && readImage(e.target.files[0], (u) => set((x) => (x.poster = u)))} />
                      </label>
                      {c.poster && (
                        <Btn small tone="ghost" onClick={() => set((x) => (x.poster = undefined))}>
                          Remove
                        </Btn>
                      )}
                    </div>
                  </div>
                </div>
              </Field>
            </Grid>
          </Card>
        ) : (
          <Card>
            <p className="text-sm text-muted">Select a course to edit it.</p>
          </Card>
        )
      }
    />
  );
}

/* ------------------------------------------------------------------ */
/* Recordings                                                          */
/* ------------------------------------------------------------------ */

export function RecordingsEditor({ draft, update }: Props) {
  const [q, setQ] = useState("");
  const sorted = useMemo(
    () =>
      [...draft.recordings]
        .sort((a, b) => b.date.localeCompare(a.date))
        .filter((r) => !q || r.title.toLowerCase().includes(q.toLowerCase())),
    [draft.recordings, q],
  );
  const [sel, setSel] = useState<string | null>(sorted[0]?.id ?? null);
  const i = draft.recordings.findIndex((r) => r.id === sel);
  const r = draft.recordings[i];
  const set = (fn: (r: Recording) => void) => update((d) => fn(d.recordings[i]));
  const course = (id: string) => draft.courses.find((c) => c.id === id);
  const embed = r ? toEmbed(r.videoUrl) : null;
  const courseFiles = r ? draft.resources.filter((x) => x.courseId === r.courseId) : [];

  return (
    <MasterDetail
      items={sorted}
      selected={sel}
      onSelect={setSel}
      getId={(x) => x.id}
      search={{ value: q, onChange: setQ }}
      render={(x) => ({ title: x.title, sub: `${course(x.courseId)?.title ?? "No course"} · Lesson ${x.lesson} · ${x.date}${x.videoUrl ? "" : " · no video"}`, dot: course(x.courseId)?.hue })}
      addLabel="New"
      empty="No recordings match."
      onAdd={() => {
        const courseId = draft.term.courseId;
        const lesson = Math.max(0, ...draft.recordings.filter((x) => x.courseId === courseId).map((x) => x.lesson)) + 1;
        const id = makeId(`${courseId}-${String(lesson).padStart(2, "0")}`, draft.recordings.map((x) => x.id));
        update((d) =>
          d.recordings.push({ id, courseId, lesson, title: d.term.topics[lesson - 1] ?? `Lesson ${lesson}`, date: today(), durationMin: 60, summary: "", chapters: [], resourceIds: [], videoUrl: "" }),
        );
        setQ("");
        setSel(id);
      }}
      detail={
        r ? (
          <Card
            title={r.title || "Untitled recording"}
            actions={
              <DeleteBtn
                label="Delete recording"
                onConfirm={() => {
                  update((d) => d.recordings.splice(i, 1));
                  setSel(null);
                }}
              />
            }
          >
            <Grid>
              <Field label="Video link" hint="YouTube (unlisted is fine), Vimeo, Google Drive or a direct .mp4 link." wide>
                <Text mono value={r.videoUrl} onChange={(v) => set((x) => (x.videoUrl = v.trim()))} placeholder="https://youtu.be/…" />
                {!r.videoUrl ? (
                  <Note tone="warn">No video yet. Students will see “Recording coming soon”.</Note>
                ) : embed ? (
                  <Note tone="ok">{embed.kind === "video" ? "Video file" : "Embeddable link"} detected. It will play on the lesson page.</Note>
                ) : (
                  <Note tone="warn">This link can&apos;t be embedded. Students will get a button to open it instead.</Note>
                )}
              </Field>
              <Field label="Title" wide>
                <Text value={r.title} onChange={(v) => set((x) => (x.title = v))} />
              </Field>
              <Field label="Course">
                <Select value={r.courseId} onChange={(v) => set((x) => ((x.courseId = v), (x.resourceIds = []), (x.deckId = undefined)))} options={courseOptions(draft)} />
              </Field>
              <Field label="Lesson number">
                <Num value={r.lesson} min={1} onChange={(v) => set((x) => (x.lesson = v))} />
              </Field>
              <Field label="Class date">
                <input type="date" value={r.date} onChange={(e) => set((x) => (x.date = e.target.value))} className={inputCls} />
              </Field>
              <Field label="Length (minutes)">
                <Num value={r.durationMin} min={1} onChange={(v) => set((x) => (x.durationMin = v))} />
              </Field>
              <Field label="Summary" wide>
                <Area value={r.summary} rows={4} onChange={(v) => set((x) => (x.summary = v))} placeholder="What this lesson covered, in two or three sentences." />
              </Field>
              <Field label="Chapters" hint="Timestamps students can jump to, e.g. 12:30." wide>
                <div className="space-y-2">
                  {r.chapters.map((c, n) => (
                    <div key={n} className="flex gap-2">
                      <input value={c.t} onChange={(e) => set((x) => (x.chapters[n].t = e.target.value))} placeholder="0:00" className={`${inputCls} w-24 font-mono text-sm`} />
                      <input value={c.label} onChange={(e) => set((x) => (x.chapters[n].label = e.target.value))} placeholder="Chapter title" className={inputCls} />
                      <IconBtn label="Remove chapter" onClick={() => set((x) => x.chapters.splice(n, 1))}>
                        <X className="h-4 w-4" />
                      </IconBtn>
                    </div>
                  ))}
                  <Btn small tone="ghost" onClick={() => set((x) => x.chapters.push({ t: "", label: "" }))}>
                    <Plus className="h-4 w-4" /> Add chapter
                  </Btn>
                </div>
              </Field>
              <Field label="Lesson resources" hint="Files from this course to show under the video." wide>
                {courseFiles.length ? (
                  <div className="grid gap-2 sm:grid-cols-2">
                    {courseFiles.map((f) => (
                      <label key={f.id} className="flex cursor-pointer items-center gap-2.5 rounded-xl border border-line bg-bg px-3 py-2 text-sm">
                        <input
                          type="checkbox"
                          checked={r.resourceIds.includes(f.id)}
                          onChange={(e) => set((x) => (x.resourceIds = e.target.checked ? [...x.resourceIds, f.id] : x.resourceIds.filter((y) => y !== f.id)))}
                          className="h-4 w-4 accent-[var(--brand)]"
                        />
                        <span className="truncate">{f.title}</span>
                      </label>
                    ))}
                  </div>
                ) : (
                  <p className="text-sm text-muted">This course has no resources yet. Add them on the Resources tab.</p>
                )}
              </Field>
              <Field label="Flashcard deck" hint="Shown as “Revise this lesson”.">
                <Select
                  value={r.deckId ?? ""}
                  onChange={(v) => set((x) => (x.deckId = v || undefined))}
                  options={[{ value: "", label: "None" }, ...draft.decks.filter((d) => d.courseId === r.courseId).map((d) => ({ value: d.id, label: d.title }))]}
                />
              </Field>
            </Grid>
          </Card>
        ) : (
          <Card>
            <p className="text-sm text-muted">Select a recording, or add a new one after each class.</p>
          </Card>
        )
      }
    />
  );
}

/* ------------------------------------------------------------------ */
/* Resources                                                           */
/* ------------------------------------------------------------------ */

export function ResourcesEditor({ draft, update }: Props) {
  const [q, setQ] = useState("");
  const list = draft.resources.filter((r) => !q || r.title.toLowerCase().includes(q.toLowerCase()));
  const [sel, setSel] = useState<string | null>(list[0]?.id ?? null);
  const i = draft.resources.findIndex((r) => r.id === sel);
  const r = draft.resources[i];
  const set = (fn: (r: Resource) => void) => update((d) => fn(d.resources[i]));
  const course = (id: string) => draft.courses.find((c) => c.id === id);

  return (
    <MasterDetail
      items={list}
      selected={sel}
      onSelect={setSel}
      getId={(x) => x.id}
      search={{ value: q, onChange: setQ }}
      render={(x) => ({ title: x.title, sub: `${x.type} · ${course(x.courseId)?.title ?? "No course"}${x.url ? "" : " · no link"}`, dot: course(x.courseId)?.hue })}
      addLabel="New"
      empty="No resources match."
      onAdd={() => {
        const id = makeId("r-new-resource", draft.resources.map((x) => x.id));
        update((d) => d.resources.unshift({ id, courseId: d.term.courseId, title: "New resource", type: "PDF", description: "", size: "", added: today(), url: "" }));
        setQ("");
        setSel(id);
      }}
      detail={
        r ? (
          <Card
            title={r.title || "Untitled resource"}
            actions={
              <DeleteBtn
                label="Delete resource"
                onConfirm={() => {
                  update((d) => {
                    d.resources.splice(i, 1);
                    d.recordings.forEach((x) => (x.resourceIds = x.resourceIds.filter((y) => y !== r.id)));
                  });
                  setSel(null);
                }}
              />
            }
          >
            <Grid>
              <Field label="File link" hint="Paste a Google Drive, Dropbox or OneDrive share link (set to “Anyone with the link can view”)." wide>
                <div className="flex gap-2">
                  <Text mono value={r.url} onChange={(v) => set((x) => (x.url = v.trim()))} placeholder="https://drive.google.com/…" />
                  {isUrl(r.url) && (
                    <a href={r.url} target="_blank" rel="noopener noreferrer" className="grid h-11 w-11 shrink-0 place-items-center rounded-xl border border-line text-ink-soft hover:text-ink" aria-label="Open link">
                      <ExternalLink className="h-4 w-4" />
                    </a>
                  )}
                </div>
                {!r.url ? <Note tone="warn">No link yet. Students will see “Coming soon”.</Note> : !isUrl(r.url) && <Note tone="warn">That doesn&apos;t look like a web link.</Note>}
              </Field>
              <Field label="Title" wide>
                <Text value={r.title} onChange={(v) => set((x) => (x.title = v))} />
              </Field>
              <Field label="Course">
                <Select value={r.courseId} onChange={(v) => set((x) => (x.courseId = v))} options={courseOptions(draft)} />
              </Field>
              <Field label="Type">
                <Select value={r.type} onChange={(v) => set((x) => (x.type = v))} options={TYPES.map((t) => ({ value: t, label: t }))} />
              </Field>
              <Field label="Description" wide>
                <Area value={r.description} onChange={(v) => set((x) => (x.description = v))} />
              </Field>
              <Field label="File size" hint="Optional, e.g. 2.4 MB">
                <Text value={r.size} onChange={(v) => set((x) => (x.size = v))} />
              </Field>
              <Field label="Date added">
                <input type="date" value={r.added} onChange={(e) => set((x) => (x.added = e.target.value))} className={inputCls} />
              </Field>
            </Grid>
          </Card>
        ) : (
          <Card>
            <p className="text-sm text-muted">Select a resource to edit it.</p>
          </Card>
        )
      }
    />
  );
}

/* ------------------------------------------------------------------ */
/* Revision decks & flashcards                                         */
/* ------------------------------------------------------------------ */

export function DecksEditor({ draft, update }: Props) {
  const [sel, setSel] = useState<string | null>(draft.decks[0]?.id ?? null);
  const [bulk, setBulk] = useState("");
  const i = draft.decks.findIndex((d) => d.id === sel);
  const deck = draft.decks[i];
  const set = (fn: (d: Deck) => void) => update((d) => fn(d.decks[i]));
  const course = (id: string) => draft.courses.find((c) => c.id === id);
  const newCardId = (d: Deck) => makeId(`c${d.cards.length + 1}`, d.cards.map((c) => c.id));

  const addBulk = () => {
    const rows = bulk
      .split("\n")
      .map((l) => l.split("|").map((x) => x.trim()))
      .filter(([f, b]) => f && b);
    if (!rows.length) return alert("Write one card per line as: Question | Answer | optional extra detail");
    set((d) =>
      rows.forEach(([front, back, detail]) => {
        const c: Flashcard = { id: newCardId(d), front, back };
        if (detail) c.detail = detail;
        d.cards.push(c);
      }),
    );
    setBulk("");
  };

  return (
    <MasterDetail
      items={draft.decks}
      selected={sel}
      onSelect={setSel}
      getId={(x) => x.id}
      render={(x) => ({ title: x.title, sub: `${x.cards.length} cards · ${course(x.courseId)?.title ?? "No course"}`, dot: course(x.courseId)?.hue })}
      addLabel="New deck"
      empty="No decks yet."
      onAdd={() => {
        const id = makeId(`${draft.term.courseId}-deck`, draft.decks.map((x) => x.id));
        update((d) => d.decks.push({ id, courseId: d.term.courseId, title: "New deck", cards: [{ id: "c1", front: "", back: "" }] }));
        setSel(id);
      }}
      detail={
        deck ? (
          <div className="space-y-5">
            <Card
              title={deck.title || "Untitled deck"}
              actions={
                <DeleteBtn
                  label="Delete deck"
                  onConfirm={() => {
                    update((d) => {
                      d.decks.splice(i, 1);
                      d.recordings.forEach((x) => x.deckId === deck.id && (x.deckId = undefined));
                    });
                    setSel(null);
                  }}
                />
              }
            >
              <Grid>
                <Field label="Deck title">
                  <Text value={deck.title} onChange={(v) => set((d) => (d.title = v))} />
                </Field>
                <Field label="Course">
                  <Select value={deck.courseId} onChange={(v) => set((d) => (d.courseId = v))} options={courseOptions(draft)} />
                </Field>
              </Grid>
            </Card>

            <Card title={`Cards (${deck.cards.length})`} desc="Front is the question; back is the answer. The extra detail appears under the answer.">
              <ol className="space-y-3">
                {deck.cards.map((c, n) => {
                  const setCard = (fn: (c: Flashcard) => void) => set((d) => fn(d.cards[n]));
                  const move = (dir: number) =>
                    set((d) => {
                      [d.cards[n], d.cards[n + dir]] = [d.cards[n + dir], d.cards[n]];
                    });
                  return (
                    <li key={c.id} className="rounded-xl border border-line bg-bg p-3 sm:p-4">
                      <div className="mb-2 flex items-center justify-between">
                        <span className="text-xs font-bold uppercase tracking-wider text-muted">Card {n + 1}</span>
                        <div className="flex gap-1.5">
                          <IconBtn label="Move up" onClick={() => move(-1)} disabled={n === 0}>
                            <span className="text-sm">↑</span>
                          </IconBtn>
                          <IconBtn label="Move down" onClick={() => move(1)} disabled={n === deck.cards.length - 1}>
                            <span className="text-sm">↓</span>
                          </IconBtn>
                          <IconBtn label="Delete card" onClick={() => set((d) => d.cards.splice(n, 1))}>
                            <X className="h-4 w-4" />
                          </IconBtn>
                        </div>
                      </div>
                      <div className="grid gap-2 sm:grid-cols-2">
                        <Area rows={2} value={c.front} onChange={(v) => setCard((x) => (x.front = v))} placeholder="Front: question" />
                        <Area rows={2} value={c.back} onChange={(v) => setCard((x) => (x.back = v))} placeholder="Back: answer" />
                      </div>
                      <input
                        value={c.detail ?? ""}
                        onChange={(e) => setCard((x) => (x.detail = e.target.value || undefined))}
                        placeholder="Extra detail (optional)"
                        className={`${inputCls} mt-2 text-sm`}
                      />
                      {(!c.front.trim() || !c.back.trim()) && <Note tone="warn">Both sides need text, or students will see a blank card.</Note>}
                    </li>
                  );
                })}
              </ol>
              <div className="mt-4">
                <Btn onClick={() => set((d) => d.cards.push({ id: newCardId(d), front: "", back: "" }))}>
                  <Plus className="h-4 w-4" /> Add card
                </Btn>
              </div>
            </Card>

            <Card title="Add many cards at once" desc="One card per line: Question | Answer | optional detail">
              <Area rows={4} value={bulk} onChange={setBulk} placeholder={"In what year did the Battle of Badr take place? | 2 AH (624 CE) | 17 Ramadan\nWho led the Muslims at Mu'tah first? | Zayd ibn Harithah"} />
              <div className="mt-3">
                <Btn tone="primary" onClick={addBulk} disabled={!bulk.trim()}>
                  <Plus className="h-4 w-4" /> Add these cards
                </Btn>
              </div>
            </Card>
          </div>
        ) : (
          <Card>
            <p className="text-sm text-muted">Select a deck to edit its cards.</p>
          </Card>
        )
      }
    />
  );
}
