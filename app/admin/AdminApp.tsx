"use client";

import Link from "next/link";
import { useEffect, useMemo, useRef, useState } from "react";
import { ArrowUpRight, BookOpen, CheckCircle2, Download, FolderOpen, Gauge, KeyRound, Layers, LogOut, PlayCircle, Radio, RotateCcw, Upload } from "lucide-react";
import { ZOOM_PLACEHOLDER, type Content } from "@/lib/data";
import { currentContent, parseContent, resetContent, saveContent, useContentVersion } from "@/lib/content";
import { getQueryParam } from "@/lib/query";
import { KufiMark } from "@/components/TarikhLogo";
import { Btn, Card, Field, Text } from "@/components/admin/ui";
import { CoursesEditor, DecksEditor, LiveEditor, RecordingsEditor, ResourcesEditor, type Update } from "@/components/admin/editors";

/** Prototype only: a shared passcode kept in the browser. Replace with real staff accounts before launch. */
const DEFAULT_PASSCODE = "tarikh-admin";
const PASS_KEY = "ta.adminPasscode";
const SESSION_KEY = "ta.admin";

const TABS = [
  { id: "overview", label: "Overview", icon: Gauge },
  { id: "live", label: "Live & Zoom", icon: Radio },
  { id: "courses", label: "Courses", icon: BookOpen },
  { id: "recordings", label: "Recordings", icon: PlayCircle },
  { id: "resources", label: "Resources", icon: FolderOpen },
  { id: "revision", label: "Revision cards", icon: Layers },
] as const;
type Tab = (typeof TABS)[number]["id"];

function passcode() {
  try {
    return localStorage.getItem(PASS_KEY) || DEFAULT_PASSCODE;
  } catch {
    return DEFAULT_PASSCODE;
  }
}

function Gate({ onEnter }: { onEnter: () => void }) {
  const [value, setValue] = useState("");
  const [error, setError] = useState("");
  return (
    <div className="grid min-h-dvh place-items-center bg-bg px-4">
      <form
        onSubmit={(e) => {
          e.preventDefault();
          if (value.trim() !== passcode()) return setError("That passcode isn't right.");
          try {
            sessionStorage.setItem(SESSION_KEY, "1");
          } catch {}
          onEnter();
        }}
        className="w-full max-w-sm rounded-3xl border border-line bg-elev p-7 shadow-card"
      >
        <span className="inline-grid rounded-2xl bg-[#e8e0d5] p-3 text-[#062330] ring-1 ring-line">
          <KufiMark className="w-16" />
        </span>
        <h1 className="mt-5 font-display text-2xl font-bold">Admin portal</h1>
        <p className="mt-1 text-sm text-ink-soft">Staff only. Edit classes, courses, recordings, resources and flashcards.</p>
        <div className="mt-6">
          <Field label="Passcode" hint={`Prototype passcode: ${DEFAULT_PASSCODE} (change it on the Overview tab)`}>
            <Text type="password" value={value} onChange={(v) => (setValue(v), setError(""))} />
          </Field>
          {error && <p className="mt-2 text-sm font-medium text-live">{error}</p>}
        </div>
        <div className="mt-6 flex items-center justify-between">
          <Link href="/" className="text-sm font-medium text-ink-soft hover:text-ink">
            ← Student site
          </Link>
          <Btn type="submit" tone="primary">
            <KeyRound className="h-4 w-4" /> Enter
          </Btn>
        </div>
      </form>
    </div>
  );
}

function Overview({ draft, setDraft, go }: { draft: Content; setDraft: (c: Content) => void; go: (t: Tab) => void }) {
  const fileRef = useRef<HTMLInputElement>(null);
  const [newPass, setNewPass] = useState("");
  const [msg, setMsg] = useState("");
  const slot = draft.timetable[0];

  const checks = [
    { ok: !!slot && slot.zoomUrl !== ZOOM_PLACEHOLDER && !!slot.zoomUrl, text: "Zoom link added", tab: "live" as Tab },
    { ok: draft.term.topics.length >= draft.term.weeks, text: `A topic for every week of ${draft.term.name}`, tab: "live" as Tab },
    { ok: draft.recordings.every((r) => r.videoUrl), text: `Every recording has a video (${draft.recordings.filter((r) => !r.videoUrl).length} missing)`, tab: "recordings" as Tab },
    { ok: draft.resources.every((r) => r.url), text: `Every resource has a file link (${draft.resources.filter((r) => !r.url).length} missing)`, tab: "resources" as Tab },
    { ok: draft.decks.every((d) => d.cards.every((c) => c.front.trim() && c.back.trim())), text: "No blank flashcards", tab: "revision" as Tab },
  ];

  const exportJson = () => {
    const blob = new Blob([JSON.stringify(draft, null, 2)], { type: "application/json" });
    const a = document.createElement("a");
    a.href = URL.createObjectURL(blob);
    a.download = `tarikh-content-${new Date().toISOString().slice(0, 10)}.json`;
    a.click();
    URL.revokeObjectURL(a.href);
  };

  return (
    <div className="space-y-5">
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
        {[
          ["Courses", draft.courses.length, "courses"],
          ["Recordings", draft.recordings.length, "recordings"],
          ["Resources", draft.resources.length, "resources"],
          ["Flashcards", draft.decks.reduce((n, d) => n + d.cards.length, 0), "revision"],
        ].map(([label, n, tab]) => (
          <button key={label} onClick={() => go(tab as Tab)} className="rounded-2xl border border-line bg-elev p-4 text-left shadow-card transition hover:border-ink-soft/40">
            <p className="text-xs font-semibold uppercase tracking-wider text-muted">{label}</p>
            <p className="mt-1 font-display text-3xl font-bold">{n}</p>
          </button>
        ))}
      </div>

      <Card title="Checklist" desc="Things students will notice if they're missing.">
        <ul className="space-y-2">
          {checks.map((c) => (
            <li key={c.text}>
              <button onClick={() => go(c.tab)} className="flex w-full items-center gap-3 rounded-xl px-2 py-1.5 text-left text-sm transition hover:bg-sunken">
                {c.ok ? <CheckCircle2 className="h-5 w-5 text-success" /> : <span className="grid h-5 w-5 place-items-center rounded-full border-2 border-live/60" />}
                <span className={c.ok ? "text-ink-soft" : "font-semibold"}>{c.text}</span>
                {!c.ok && <span className="ml-auto text-xs font-semibold text-accent">Fix →</span>}
              </button>
            </li>
          ))}
        </ul>
      </Card>

      <Card title="Backup and move content" desc="Download everything as one file, or load a file you downloaded earlier (for example, to copy your edits to another computer).">
        <div className="flex flex-wrap gap-2">
          <Btn onClick={exportJson}>
            <Download className="h-4 w-4" /> Download content file
          </Btn>
          <Btn onClick={() => fileRef.current?.click()}>
            <Upload className="h-4 w-4" /> Load content file
          </Btn>
          <input
            ref={fileRef}
            type="file"
            accept="application/json,.json"
            className="sr-only"
            onChange={async (e) => {
              const f = e.target.files?.[0];
              e.target.value = "";
              if (!f) return;
              const c = parseContent(await f.text());
              if (!c) return setMsg("That file isn't a Tarikh Academy content file.");
              setDraft(c);
              setMsg("File loaded. Check it, then press Save to publish.");
            }}
          />
          <Btn
            tone="danger"
            onClick={() => {
              if (!confirm("Reset all content to the original version? Your saved edits will be removed.")) return;
              resetContent();
              setDraft(currentContent());
              setMsg("Content reset to the original version.");
            }}
          >
            <RotateCcw className="h-4 w-4" /> Reset to original
          </Btn>
        </div>
        {msg && <p className="mt-3 text-sm font-medium text-success">{msg}</p>}
      </Card>

      <Card title="Admin passcode">
        <div className="flex flex-wrap items-end gap-2">
          <div className="min-w-[220px] flex-1">
            <Field label="New passcode" hint="At least 8 characters. Stored in this browser only.">
              <Text type="password" value={newPass} onChange={setNewPass} />
            </Field>
          </div>
          <Btn
            disabled={newPass.length < 8}
            onClick={() => {
              try {
                localStorage.setItem(PASS_KEY, newPass);
              } catch {}
              setNewPass("");
              setMsg("Passcode changed.");
            }}
          >
            Change passcode
          </Btn>
        </div>
      </Card>
    </div>
  );
}

export function AdminApp() {
  const version = useContentVersion();
  const [authed, setAuthed] = useState<boolean | null>(null);
  const [tab, setTab] = useState<Tab>("overview");
  const [draft, setDraft] = useState<Content>(() => currentContent());
  const [saved, setSaved] = useState(() => JSON.stringify(currentContent()));
  const [toast, setToast] = useState("");

  useEffect(() => {
    let ok = false;
    try {
      ok = sessionStorage.getItem(SESSION_KEY) === "1";
    } catch {}
    setAuthed(ok);
    const t = getQueryParam("tab");
    if (TABS.some((x) => x.id === t)) setTab(t as Tab);
  }, []);

  // Saved edits load after the first render; pick them up if nothing has been changed yet.
  useEffect(() => {
    const now = JSON.stringify(currentContent());
    if (now === saved) return;
    setDraft((d) => (JSON.stringify(d) === saved ? currentContent() : d));
    setSaved(now);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [version]);

  const dirty = useMemo(() => JSON.stringify(draft) !== saved, [draft, saved]);

  useEffect(() => {
    if (!dirty) return;
    const warn = (e: BeforeUnloadEvent) => e.preventDefault();
    window.addEventListener("beforeunload", warn);
    return () => window.removeEventListener("beforeunload", warn);
  }, [dirty]);

  const update: Update = (fn) =>
    setDraft((d) => {
      const next = structuredClone(d);
      fn(next);
      return next;
    });

  const save = () => {
    saveContent(draft);
    setSaved(JSON.stringify(draft));
    setToast("Saved. The student site now shows your changes.");
    setTimeout(() => setToast(""), 3500);
  };

  if (authed === null) return null;
  if (!authed) return <Gate onEnter={() => setAuthed(true)} />;

  return (
    <div className="min-h-dvh bg-bg">
      <header className="sticky top-0 z-30 border-b border-line bg-elev/90 backdrop-blur">
        <div className="mx-auto flex max-w-7xl items-center gap-4 px-4 py-3 sm:px-6">
          <span className="grid shrink-0 place-items-center rounded-xl bg-[#e8e0d5] p-1.5 text-[#062330] ring-1 ring-line">
            <KufiMark className="w-9" />
          </span>
          <div className="min-w-0">
            <p className="font-display-sc text-[15px] font-bold leading-tight tracking-[0.12em]">Tarikh Academy</p>
            <p className="text-xs font-semibold uppercase tracking-[0.2em] text-accent">Admin</p>
          </div>
          <div className="ml-auto flex items-center gap-2">
            <Link href="/" className="inline-flex items-center gap-1.5 rounded-xl px-3 py-2 text-sm font-semibold text-ink-soft transition hover:bg-sunken hover:text-ink">
              View student site <ArrowUpRight className="h-4 w-4" />
            </Link>
            <button
              onClick={() => {
                if (dirty && !confirm("You have unsaved changes. Sign out anyway?")) return;
                try {
                  sessionStorage.removeItem(SESSION_KEY);
                } catch {}
                setAuthed(false);
              }}
              className="grid h-9 w-9 place-items-center rounded-lg text-muted transition hover:bg-sunken hover:text-ink"
              aria-label="Sign out of admin"
            >
              <LogOut className="h-4 w-4" />
            </button>
          </div>
        </div>
        <nav className="no-scrollbar mx-auto flex max-w-7xl gap-1 overflow-x-auto px-4 pb-2 sm:px-6" aria-label="Admin sections">
          {TABS.map(({ id, label, icon: Icon }) => (
            <button
              key={id}
              onClick={() => setTab(id)}
              aria-current={tab === id ? "page" : undefined}
              className={`flex shrink-0 items-center gap-2 rounded-xl px-3.5 py-2 text-sm font-semibold transition ${tab === id ? "bg-brand text-brand-fg" : "text-ink-soft hover:bg-sunken hover:text-ink"}`}
            >
              <Icon className="h-4 w-4" /> {label}
            </button>
          ))}
        </nav>
      </header>

      <main className="mx-auto max-w-7xl px-4 pb-32 pt-6 sm:px-6">
        <h1 className="mb-5 font-display text-3xl font-bold">{TABS.find((t) => t.id === tab)!.label}</h1>
        {tab === "overview" && <Overview draft={draft} setDraft={setDraft} go={setTab} />}
        {tab === "live" && <LiveEditor draft={draft} update={update} />}
        {tab === "courses" && <CoursesEditor draft={draft} update={update} />}
        {tab === "recordings" && <RecordingsEditor draft={draft} update={update} />}
        {tab === "resources" && <ResourcesEditor draft={draft} update={update} />}
        {tab === "revision" && <DecksEditor draft={draft} update={update} />}
      </main>

      {(dirty || toast) && (
        <div className="fixed inset-x-0 bottom-0 z-40 px-4 pb-[max(env(safe-area-inset-bottom),16px)]">
          <div className="rise mx-auto flex max-w-3xl flex-wrap items-center gap-3 rounded-2xl bg-panel px-5 py-3.5 text-on-panel shadow-[0_20px_40px_-12px_rgb(0_0_0/0.45)]">
            {dirty ? (
              <>
                <span className="h-2.5 w-2.5 rounded-full bg-panel-accent" />
                <p className="text-sm font-semibold">You have unsaved changes</p>
                <div className="ml-auto flex gap-2">
                  <button onClick={() => setDraft(JSON.parse(saved))} className="rounded-xl px-3.5 py-2 text-sm font-semibold text-on-panel/80 transition hover:bg-on-panel/10 hover:text-on-panel">
                    Discard
                  </button>
                  <button onClick={save} className="rounded-xl bg-on-panel px-4 py-2 text-sm font-bold text-panel transition hover:brightness-95">
                    Save changes
                  </button>
                </div>
              </>
            ) : (
              <p className="flex items-center gap-2 text-sm font-semibold">
                <CheckCircle2 className="h-4 w-4" /> {toast}
              </p>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
