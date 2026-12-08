"use client";

import { useCallback, useEffect, useState } from "react";

/**
 * Prototype persistence: saves to the browser only.
 * When a real backend is added, swap these hooks for API calls
 * and keep the same signatures so the pages don't change.
 */

const EVENT = "ta-store";

function read<T>(key: string, fallback: T): T {
  try {
    const raw = window.localStorage.getItem(key);
    return raw ? (JSON.parse(raw) as T) : fallback;
  } catch {
    return fallback;
  }
}

function write<T>(key: string, value: T) {
  try {
    window.localStorage.setItem(key, JSON.stringify(value));
  } catch {
    /* private mode / storage blocked: keep working in memory */
  }
  window.dispatchEvent(new CustomEvent(EVENT, { detail: key }));
}

export function useStored<T>(key: string, fallback: T) {
  const [value, setValue] = useState<T>(fallback);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    setValue(read(key, fallback));
    setReady(true);
    const sync = (e: Event) => {
      const k = (e as CustomEvent).detail ?? (e as StorageEvent).key;
      if (k === key) setValue(read(key, fallback));
    };
    window.addEventListener(EVENT, sync);
    window.addEventListener("storage", sync);
    return () => {
      window.removeEventListener(EVENT, sync);
      window.removeEventListener("storage", sync);
    };
    // fallback is a literal at every call site; key is the identity
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [key]);

  const update = useCallback(
    (next: T | ((prev: T) => T)) => {
      const resolved =
        typeof next === "function" ? (next as (p: T) => T)(read(key, fallback)) : next;
      setValue(resolved);
      write(key, resolved);
    },
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [key],
  );

  return [value, update, ready] as const;
}

export type User = { name: string; email: string };
export const useUser = () => useStored<User | null>("ta.user", null);

export const useWatched = () => useStored<string[]>("ta.watched", []);

export type CardState = "known" | "review";
export type Mastery = Record<string, Record<string, CardState>>;
export const useMastery = () => useStored<Mastery>("ta.mastery", {});
