"use client";

import { useSyncExternalStore } from "react";
import { applyContent, defaultContent, snapshotContent, type Content } from "./data";

/**
 * Prototype content store for the admin portal.
 * Edits are saved in this browser (localStorage). To make them reach every student,
 * replace load/save below with calls to a backend; the pages don't need to change.
 */

const KEY = "ta.content";
let version = 0;
let loaded = false;
const listeners = new Set<() => void>();

function emit() {
  version++;
  listeners.forEach((l) => l());
}

function isContent(v: unknown): v is Content {
  const c = v as Content;
  return !!c && Array.isArray(c.courses) && !!c.term && Array.isArray(c.timetable) && Array.isArray(c.recordings) && Array.isArray(c.resources) && Array.isArray(c.decks);
}

/** Apply saved admin edits once, after the first render (so server and client markup match). */
export function loadSavedContent() {
  if (loaded) return;
  loaded = true;
  try {
    const raw = localStorage.getItem(KEY);
    const saved = raw ? JSON.parse(raw) : null;
    if (isContent(saved)) {
      applyContent(saved);
      emit();
    }
  } catch {
    /* storage blocked or bad JSON: keep the defaults */
  }
}

export function saveContent(c: Content) {
  applyContent(c);
  try {
    localStorage.setItem(KEY, JSON.stringify(c));
  } catch {
    /* storage blocked: changes last until the tab is closed */
  }
  emit();
}

export function resetContent() {
  applyContent(defaultContent);
  try {
    localStorage.removeItem(KEY);
  } catch {}
  emit();
}

export function parseContent(text: string): Content | null {
  try {
    const v = JSON.parse(text);
    return isContent(v) ? v : null;
  } catch {
    return null;
  }
}

export const currentContent = snapshotContent;

function subscribe(l: () => void) {
  listeners.add(l);
  return () => listeners.delete(l);
}

/** Re-render when the admin saves. Call at the top of any page that reads lib/data. */
export function useContentVersion() {
  return useSyncExternalStore(subscribe, () => version, () => 0);
}
