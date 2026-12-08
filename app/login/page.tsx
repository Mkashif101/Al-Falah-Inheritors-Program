"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { ArrowRight, Eye, EyeOff } from "lucide-react";
import { Logo } from "@/components/Logo";
import { useUser } from "@/lib/store";

export default function LoginPage() {
  const router = useRouter();
  const [, setUser] = useUser();
  const [mode, setMode] = useState<"signin" | "signup">("signin");
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [show, setShow] = useState(false);
  const [error, setError] = useState("");

  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!/^\S+@\S+\.\S+$/.test(email)) return setError("Enter a valid email address.");
    if (password.length < 6) return setError("Password must be at least 6 characters.");
    if (mode === "signup" && !name.trim()) return setError("Enter your name.");
    // Prototype only: no real account is created yet.
    const display = name.trim() || email.split("@")[0].replace(/[._-]+/g, " ").replace(/\b\w/g, (c) => c.toUpperCase());
    setUser({ name: display, email });
    try { sessionStorage.setItem("ta.justLoggedIn", "1"); } catch {}
    router.push("/");
  };

  const input =
    "w-full rounded-xl border border-line bg-bg px-4 py-3 text-[15px] outline-none transition placeholder:text-muted focus:border-accent";

  return (
    <div className="grid min-h-dvh lg:grid-cols-2">
      {/* Brand panel */}
      <section className="pattern-girih relative hidden overflow-hidden bg-panel p-12 text-on-panel lg:flex lg:flex-col">
        <span aria-hidden className="pointer-events-none absolute -bottom-16 -right-10 font-arabic text-[340px] leading-none text-on-panel/[0.06]">
          تاريخ
        </span>
        <div className="relative">
          <Logo onDark />
        </div>
        <div className="relative mt-auto max-w-md">
          <h1 className="font-display text-5xl font-bold leading-tight">
            History, <span className="italic text-panel-accent">unfiltered.</span>
          </h1>
          <p className="mt-5 text-lg leading-relaxed text-on-panel/75">
            In a digital world filled with misguidance and propaganda, we commit to the truth.
          </p>
          <ul className="mt-8 space-y-2 text-[15px] text-on-panel/85">
            <li>— Islamically accurate</li>
            <li>— Historically authentic</li>
            <li>— No one-sided narratives</li>
          </ul>
        </div>
      </section>

      {/* Form */}
      <section className="flex flex-col px-5 py-8 sm:px-10">
        <div className="lg:hidden">
          <Logo />
        </div>
        <div className="m-auto w-full max-w-sm py-10">
          <h2 className="font-display text-3xl font-bold">{mode === "signin" ? "Welcome back" : "Create your account"}</h2>
          <p className="mt-2 text-ink-soft">
            {mode === "signin" ? "Sign in to join live lessons and track your progress." : "Join Tarikh Academy and start learning."}
          </p>

          <form onSubmit={submit} className="mt-8 space-y-4" noValidate>
            {mode === "signup" && (
              <label className="block">
                <span className="mb-1.5 block text-sm font-medium">Full name</span>
                <input className={input} value={name} onChange={(e) => setName(e.target.value)} autoComplete="name" placeholder="Your name" />
              </label>
            )}
            <label className="block">
              <span className="mb-1.5 block text-sm font-medium">Email</span>
              <input
                className={input}
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                autoComplete="email"
                placeholder="you@example.com"
              />
            </label>
            <label className="block">
              <span className="mb-1.5 flex items-center justify-between text-sm font-medium">
                Password
                {mode === "signin" && (
                  <button type="button" className="text-xs font-medium text-accent hover:underline">
                    Forgot password?
                  </button>
                )}
              </span>
              <span className="relative block">
                <input
                  className={`${input} pr-12`}
                  type={show ? "text" : "password"}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  autoComplete={mode === "signin" ? "current-password" : "new-password"}
                  placeholder="At least 6 characters"
                />
                <button
                  type="button"
                  onClick={() => setShow((s) => !s)}
                  className="absolute right-2 top-1/2 grid h-9 w-9 -translate-y-1/2 place-items-center rounded-lg text-muted hover:text-ink"
                  aria-label={show ? "Hide password" : "Show password"}
                >
                  {show ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                </button>
              </span>
            </label>

            {error && (
              <p role="alert" className="rounded-lg bg-live-soft px-3 py-2 text-sm text-live">
                {error}
              </p>
            )}

            <button
              type="submit"
              className="flex w-full items-center justify-center gap-2 rounded-xl bg-brand py-3.5 font-semibold text-brand-fg transition hover:opacity-90"
            >
              {mode === "signin" ? "Sign in" : "Create account"} <ArrowRight className="h-4 w-4" />
            </button>
          </form>

          <p className="mt-6 text-center text-sm text-ink-soft">
            {mode === "signin" ? "New to Tarikh Academy?" : "Already have an account?"}{" "}
            <button
              onClick={() => {
                setMode(mode === "signin" ? "signup" : "signin");
                setError("");
              }}
              className="font-semibold text-accent hover:underline"
            >
              {mode === "signin" ? "Create an account" : "Sign in"}
            </button>
          </p>
          <p className="mt-8 rounded-xl border border-dashed border-line p-3 text-center text-xs text-muted">
            Prototype: any email and password will sign you in. Real accounts are added in the next phase.
          </p>
        </div>
      </section>
    </div>
  );
}
