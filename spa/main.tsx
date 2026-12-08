import { createRoot } from "react-dom/client";
import { useEffect, useState } from "react";
import { AppShell } from "@/components/AppShell";
import HomePage from "@/app/page";
import LivePage from "@/app/live/page";
import RecordingsPage from "@/app/recordings/page";
import { RecordingView } from "@/app/recordings/[id]/RecordingView";
import ResourcesPage from "@/app/resources/page";
import RevisePage from "@/app/revise/page";
import { FlashcardSession } from "@/app/revise/[deck]/FlashcardSession";
import LoginPage from "@/app/login/page";
import { AdminApp } from "@/app/admin/AdminApp";
import NotFound from "@/app/not-found";
import { decks, recordings } from "@/lib/data";
import { currentPath } from "./next-navigation";
import { useContentVersion } from "@/lib/content";

function route(path: string) {
  const parts = path.split("/").filter(Boolean);
  if (parts.length === 0) return <HomePage />;
  const [a, b] = parts;
  if (a === "live") return <LivePage />;
  if (a === "login") return <LoginPage />;
  if (a === "admin") return <AdminApp />;
  if (a === "resources") return <ResourcesPage />;
  if (a === "recordings") {
    if (!b) return <RecordingsPage />;
    if (recordings.some((r) => r.id === b)) return <RecordingView id={b} />;
  }
  if (a === "revise") {
    if (!b) return <RevisePage />;
    if (decks.some((d) => d.id === b)) return <FlashcardSession deckId={b} />;
  }
  return <NotFound />;
}

function App() {
  useContentVersion();
  const [hash, setHash] = useState(window.location.hash);
  useEffect(() => {
    const on = () => setHash(window.location.hash);
    window.addEventListener("hashchange", on);
    return () => window.removeEventListener("hashchange", on);
  }, []);
  const path = currentPath();
  return <AppShell><div key={hash}>{route(path)}</div></AppShell>;
}

createRoot(document.getElementById("root")!).render(<App />);
