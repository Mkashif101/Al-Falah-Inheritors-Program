"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useEffect, type ReactNode } from "react";
import { loadSavedContent } from "@/lib/content";
import { BookOpenText, FolderOpen, House, Layers, LogOut, Moon, PlayCircle, Radio, Sun } from "lucide-react";
import { Logo } from "./Logo";
import { Splash } from "./Motion";
import { useStored, useUser } from "@/lib/store";

const NAV = [
  { href: "/", label: "Home", icon: House },
  { href: "/live", label: "Live", icon: Radio },
  { href: "/recordings", label: "Recordings", icon: PlayCircle },
  { href: "/resources", label: "Resources", icon: FolderOpen },
  { href: "/revise", label: "Revise", icon: Layers },
];

function isActive(path: string, href: string) {
  return href === "/" ? path === "/" : path === href || path.startsWith(href + "/");
}

function ThemeToggle() {
  const [theme, setTheme] = useStored<"light" | "dark" | null>("ta.theme", null);
  const toggle = () => {
    const isDark = document.documentElement.classList.contains("dark");
    const next = isDark ? "light" : "dark";
    document.documentElement.classList.toggle("dark", next === "dark");
    setTheme(next);
  };
  return (
    <button
      onClick={toggle}
      className="grid h-10 w-10 place-items-center rounded-xl border border-line bg-elev text-ink-soft transition hover:text-ink"
      aria-label="Switch light or dark mode"
      data-theme={theme ?? "system"}
    >
      <Sun className="hidden h-[18px] w-[18px] dark:block" />
      <Moon className="h-[18px] w-[18px] dark:hidden" />
    </button>
  );
}

function UserChip() {
  const [user, setUser] = useUser();
  const router = useRouter();
  if (!user)
    return (
      <Link
        href="/login"
        className="rounded-xl bg-brand px-4 py-2.5 text-sm font-semibold text-brand-fg transition hover:opacity-90"
      >
        Sign in
      </Link>
    );
  const initials = user.name
    .split(" ")
    .map((p) => p[0])
    .slice(0, 2)
    .join("")
    .toUpperCase();
  return (
    <div className="flex items-center gap-3">
      <span className="grid h-10 w-10 place-items-center rounded-full bg-accent-soft font-semibold text-accent">
        {initials}
      </span>
      <div className="hidden min-w-0 flex-1 lg:block">
        <p className="truncate text-sm font-semibold">{user.name}</p>
        <p className="truncate text-xs text-muted">{user.email}</p>
      </div>
      <button
        onClick={() => {
          setUser(null);
          router.push("/login");
        }}
        className="hidden h-9 w-9 place-items-center rounded-lg text-muted transition hover:bg-sunken hover:text-ink lg:grid"
        aria-label="Sign out"
      >
        <LogOut className="h-4 w-4" />
      </button>
    </div>
  );
}

export function AppShell({ children }: { children: ReactNode }) {
  const path = usePathname();
  useEffect(() => loadSavedContent(), []);
  if (path === "/admin" || path.startsWith("/admin/")) return <>{children}</>;
  if (path === "/login")
    return (
      <>
        <Splash />
        {children}
      </>
    );

  return (
    <div className="min-h-dvh lg:grid lg:grid-cols-[260px_1fr]">
      <Splash />
      {/* Desktop sidebar */}
      <aside className="sticky top-0 hidden h-dvh flex-col border-r border-line bg-elev/60 px-5 py-6 backdrop-blur lg:flex">
        <Logo />
        <nav className="mt-10 flex flex-col gap-1" aria-label="Main">
          {NAV.map(({ href, label, icon: Icon }) => {
            const active = isActive(path, href);
            return (
              <Link
                key={href}
                href={href}
                aria-current={active ? "page" : undefined}
                className={`group flex items-center gap-3 rounded-xl px-3 py-2.5 text-[15px] font-medium transition ${
                  active ? "bg-brand text-brand-fg shadow-card" : "text-ink-soft hover:bg-sunken hover:text-ink"
                }`}
              >
                <Icon className="h-[18px] w-[18px]" />
                {label}
              </Link>
            );
          })}
        </nav>

        <div className="mt-auto space-y-5">
          <div className="rounded-2xl border border-line bg-bg p-4">
            <BookOpenText className="mb-2 h-5 w-5 text-accent" />
            <p className="font-display text-[15px] font-semibold leading-snug">Islamically accurate. Historically authentic.</p>
          </div>
          <Link href="/admin" className="block text-xs font-medium text-muted transition hover:text-ink">
            Staff: admin portal →
          </Link>
          <div className="flex items-center justify-between gap-3">
            <UserChip />
            <ThemeToggle />
          </div>
        </div>
      </aside>

      {/* Mobile top bar */}
      <header className="sticky top-0 z-30 flex items-center justify-between border-b border-line bg-bg/85 px-4 py-3 backdrop-blur lg:hidden">
        <Logo />
        <div className="flex items-center gap-2">
          <ThemeToggle />
          <UserChip />
        </div>
      </header>

      <main className="mx-auto w-full max-w-6xl px-4 pb-28 pt-6 sm:px-6 lg:px-10 lg:pb-16 lg:pt-10">{children}</main>

      {/* Mobile bottom tabs */}
      <nav
        aria-label="Main"
        className="fixed inset-x-0 bottom-0 z-40 border-t border-line bg-elev/95 px-2 pb-[max(env(safe-area-inset-bottom),8px)] pt-2 backdrop-blur lg:hidden"
      >
        <ul className="grid grid-cols-5">
          {NAV.map(({ href, label, icon: Icon }) => {
            const active = isActive(path, href);
            return (
              <li key={href}>
                <Link
                  href={href}
                  aria-current={active ? "page" : undefined}
                  className={`flex flex-col items-center gap-1 rounded-xl py-1.5 text-[11px] font-medium transition ${
                    active ? "text-ink" : "text-muted"
                  }`}
                >
                  <span className={`grid h-8 w-12 place-items-center rounded-full transition ${active ? "bg-accent-soft text-accent" : ""}`}>
                    <Icon className="h-5 w-5" />
                  </span>
                  {label}
                </Link>
              </li>
            );
          })}
        </ul>
      </nav>
    </div>
  );
}
