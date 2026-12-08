"use client";

import Link from "next/link";
import { useCallback, useEffect, useMemo, useState } from "react";
import { ArrowLeft, Check, RotateCcw, Shuffle, Trophy, X } from "lucide-react";
import { courseById, deckById, type Deck, type Flashcard } from "@/lib/data";
import { useContentVersion } from "@/lib/content";
import NotFound from "@/app/not-found";
import { useMastery, type CardState } from "@/lib/store";
import { S } from "@/components/Salawat";
import { getQueryParam } from "@/lib/query";

function shuffle<T>(arr: T[]) {
  const a = [...arr];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

export function FlashcardSession({ deckId }: { deckId: string }) {
  const v = useContentVersion();
  const deck = deckById(deckId);
  if (!deck) return <NotFound />;
  return <Session key={v} deck={deck} />;
}

function Session({ deck }: { deck: Deck }) {
  const course = courseById(deck.courseId);
  const [mastery, setMastery, ready] = useMastery();

  const [queue, setQueue] = useState<Flashcard[]>(deck.cards);
  const [i, setI] = useState(0);
  const [flipped, setFlipped] = useState(false);
  const [results, setResults] = useState<Record<string, CardState>>({});
  const [shuffled, setShuffled] = useState(false);

  // ?mode=review → only the cards marked "still learning"
  useEffect(() => {
    if (!ready) return;
    const mode = getQueryParam("mode");
    if (mode === "review") {
      const missed = deck.cards.filter((c) => mastery[deck.id]?.[c.id] === "review");
      if (missed.length) setQueue(missed);
    }
    // only on first load
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [ready]);

  const card = queue[i];
  const done = i >= queue.length;

  const restart = useCallback((cards: Flashcard[]) => {
    setQueue(shuffled ? shuffle(cards) : cards);
    setI(0);
    setFlipped(false);
    setResults({});
  }, [shuffled]);

  const answer = useCallback(
    (state: CardState) => {
      if (!card) return;
      setResults((r) => ({ ...r, [card.id]: state }));
      setMastery((m) => ({ ...m, [deck.id]: { ...(m[deck.id] ?? {}), [card.id]: state } }));
      setFlipped(false);
      // let the card flip back before advancing
      setTimeout(() => setI((n) => n + 1), 180);
    },
    [card, deck.id, setMastery],
  );

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (done) return;
      if (e.code === "Space" || e.code === "Enter") {
        e.preventDefault();
        setFlipped((f) => !f);
      } else if (flipped && (e.key === "1" || e.key === "ArrowLeft")) answer("review");
      else if (flipped && (e.key === "2" || e.key === "ArrowRight")) answer("known");
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [answer, done, flipped]);

  const known = Object.values(results).filter((v) => v === "known").length;
  const missed = useMemo(() => queue.filter((c) => results[c.id] === "review"), [queue, results]);

  return (
    <div className="mx-auto max-w-2xl">
      <div className="mb-6 flex items-center justify-between gap-3">
        <Link href="/revise" className="inline-flex items-center gap-2 text-sm font-medium text-ink-soft hover:text-ink">
          <ArrowLeft className="h-4 w-4" /> All decks
        </Link>
        <button
          onClick={() => {
            // only reorder the cards not yet answered
            const next = !shuffled;
            setShuffled(next);
            setQueue((q) => {
              const remaining = q.slice(i);
              const reordered = next ? shuffle(remaining) : deck.cards.filter((c) => remaining.includes(c));
              return [...q.slice(0, i), ...reordered];
            });
            setFlipped(false);
          }}
          aria-pressed={shuffled}
          className={`inline-flex items-center gap-2 rounded-lg px-3 py-1.5 text-sm font-medium transition ${
            shuffled ? "bg-accent-soft text-accent" : "text-ink-soft hover:bg-sunken"
          }`}
        >
          <Shuffle className="h-4 w-4" /> Shuffle
        </button>
      </div>

      <div className="mb-2 flex items-baseline justify-between">
        <h1 className="font-display text-2xl font-bold"><S>{deck.title}</S></h1>
        <span className="text-sm tabular-nums text-muted">
          {Math.min(i + 1, queue.length)} / {queue.length}
        </span>
      </div>
      <div className="mb-8 h-1.5 overflow-hidden rounded-full bg-sunken">
        <div className="h-full rounded-full transition-all duration-500" style={{ width: `${(i / queue.length) * 100}%`, background: course.hue }} />
      </div>

      {!done && card ? (
        <>
          <div className="flip-scene">
            <button
              onClick={() => setFlipped((f) => !f)}
              aria-label={flipped ? "Show question" : "Show answer"}
              className={`flip-card relative block aspect-[4/3] w-full sm:aspect-[16/10] ${flipped ? "is-flipped" : ""}`}
            >
              {/* Front */}
              <div className="flip-face absolute inset-0 flex flex-col rounded-3xl border border-line bg-elev p-6 text-left shadow-card sm:p-10">
                <span className="text-xs font-semibold uppercase tracking-[0.16em] text-accent">Question</span>
                <p className="my-auto font-display text-2xl font-semibold leading-snug sm:text-3xl"><S>{card.front}</S></p>
                <span className="text-sm text-muted">Tap the card or press Space to see the answer</span>
              </div>
              {/* Back */}
              <div className="flip-face flip-back pattern-girih absolute inset-0 flex flex-col rounded-3xl bg-panel dark:bg-panel-2 dark:ring-1 dark:ring-line p-6 text-left text-on-panel shadow-card sm:p-10">
                <span className="text-xs font-semibold uppercase tracking-[0.16em] text-panel-accent">Answer</span>
                <div className="my-auto">
                  <p className="font-display text-3xl font-bold leading-tight sm:text-4xl">{card.back}</p>
                  {card.detail && <p className="mt-4 text-[15px] leading-relaxed text-on-panel/75">{card.detail}</p>}
                </div>
                <span className="text-sm text-on-panel/55"><S>{course.title}</S></span>
              </div>
            </button>
          </div>

          <div className={`mt-6 grid grid-cols-2 gap-3 transition ${flipped ? "opacity-100" : "pointer-events-none opacity-0"}`} aria-hidden={!flipped}>
            <button
              onClick={() => answer("review")}
              tabIndex={flipped ? 0 : -1}
              className="inline-flex items-center justify-center gap-2 rounded-2xl border-2 border-live/30 bg-live-soft py-4 font-semibold text-live transition hover:border-live"
            >
              <X className="h-5 w-5" /> Still learning
            </button>
            <button
              onClick={() => answer("known")}
              tabIndex={flipped ? 0 : -1}
              className="inline-flex items-center justify-center gap-2 rounded-2xl border-2 border-success/30 bg-success-soft py-4 font-semibold text-success transition hover:border-success"
            >
              <Check className="h-5 w-5" /> I knew it
            </button>
          </div>
          <p className="mt-4 hidden text-center text-xs text-muted sm:block">
            Keyboard: <kbd className="rounded border border-line px-1.5">Space</kbd> flip ·{" "}
            <kbd className="rounded border border-line px-1.5">←</kbd> still learning ·{" "}
            <kbd className="rounded border border-line px-1.5">→</kbd> knew it
          </p>
        </>
      ) : (
        <div className="rise rounded-3xl border border-line bg-elev p-8 text-center shadow-card sm:p-12">
          <span className="mx-auto grid h-16 w-16 place-items-center rounded-full bg-accent-soft text-accent">
            <Trophy className="h-8 w-8" />
          </span>
          <h2 className="mt-5 font-display text-3xl font-bold">Deck complete</h2>
          <p className="mt-2 text-ink-soft">
            You knew <span className="font-semibold text-success">{known}</span> of {queue.length} cards.
            {missed.length > 0 ? " Review the ones you missed while they're fresh." : " MashaAllah, a perfect round."}
          </p>
          <div className="mt-8 flex flex-wrap justify-center gap-3">
            {missed.length > 0 && (
              <button
                onClick={() => restart(missed)}
                className="inline-flex items-center gap-2 rounded-xl bg-brand px-5 py-3 font-semibold text-brand-fg transition hover:opacity-90"
              >
                <RotateCcw className="h-4 w-4" /> Review {missed.length} missed
              </button>
            )}
            <button
              onClick={() => restart(deck.cards)}
              className="inline-flex items-center gap-2 rounded-xl border border-line bg-bg px-5 py-3 font-semibold transition hover:border-ink-soft/40"
            >
              Study whole deck again
            </button>
            <Link href="/revise" className="inline-flex items-center rounded-xl px-5 py-3 font-semibold text-ink-soft hover:text-ink">
              Back to decks
            </Link>
          </div>
        </div>
      )}
    </div>
  );
}
