"use client";

import { useEffect, useRef, useState, type CSSProperties, type ReactNode } from "react";
import { KufiMark, KufiMark3D } from "./TarikhLogo";

/** Every visit: the Kufic logo rises in 3D, the wordmark settles beneath it, then the page is revealed. */
let splashPlayed = false;

export function Splash() {
  // Plays once per visit (page load), not again when moving between pages.
  const [show, setShow] = useState(() => !splashPlayed);
  useEffect(() => {
    splashPlayed = true;
    const t = setTimeout(() => setShow(false), 2950);
    return () => clearTimeout(t);
  }, []);
  if (!show) return null;
  return (
    <div className="splash" aria-hidden>
      <div className="flex flex-col items-center">
        <div className="rounded-[28px] bg-[#e8e0d5] px-10 py-10 sm:px-14 sm:py-12">
          <KufiMark3D width={260} />
        </div>
        <div className="splash-rule mt-8 h-px w-40 bg-accent/60" />
        <p className="splash-word mt-5 font-display-sc text-2xl tracking-[0.3em] text-ink">Tarikh Academy</p>
        <p className="splash-word mt-2 text-sm text-ink-soft" style={{ animationDelay: "1.35s" }}>
          Islamic history, taught unfiltered
        </p>
      </div>
    </div>
  );
}

/** After signing in: two dark-red doors carrying the logo swing open onto the home page. */
export function Doors() {
  const [show, setShow] = useState(true);
  useEffect(() => {
    const t = setTimeout(() => setShow(false), 1900);
    return () => clearTimeout(t);
  }, []);
  if (!show) return null;
  const mark = (side: "l" | "r") => (
    <div
      className="pattern-girih absolute inset-y-0 grid w-[100vw] place-items-center"
      style={side === "l" ? { left: 0 } : { right: 0 }}
    >
      <div className="flex flex-col items-center text-on-panel">
        <span className="rounded-3xl bg-[#e8e0d5] p-6 text-[#062330]">
          <KufiMark className="w-40" />
        </span>
        <p className="mt-5 font-display-sc text-xl tracking-[0.3em]">Welcome back</p>
      </div>
    </div>
  );
  return (
    <div className="doors doors-end" aria-hidden>
      <div className="door door-l">{mark("l")}</div>
      <div className="door door-r">{mark("r")}</div>
    </div>
  );
}

/** A card that floats gently, tilts towards the pointer and catches the light. */
export function FloatCard({
  children,
  className = "",
  delay = 0,
}: {
  children: ReactNode;
  className?: string;
  delay?: number;
}) {
  const ref = useRef<HTMLDivElement>(null);
  const move = (e: React.PointerEvent) => {
    const el = ref.current;
    if (!el || e.pointerType === "touch") return;
    const r = el.getBoundingClientRect();
    const x = (e.clientX - r.left) / r.width;
    const y = (e.clientY - r.top) / r.height;
    el.style.setProperty("--ry", `${(x - 0.5) * 14}deg`);
    el.style.setProperty("--rx", `${(0.5 - y) * 12}deg`);
    el.style.setProperty("--gx", `${x * 100}%`);
    el.style.setProperty("--gy", `${y * 100}%`);
  };
  const leave = () => {
    ref.current?.style.setProperty("--rx", "0deg");
    ref.current?.style.setProperty("--ry", "0deg");
  };
  return (
    <div className="float-bob h-full" style={{ animationDelay: `${-delay}s` } as CSSProperties}>
      <div ref={ref} onPointerMove={move} onPointerLeave={leave} className={`float-card relative h-full ${className}`}>
        {children}
        <span aria-hidden className="float-glare pointer-events-none absolute inset-0 rounded-[inherit]" />
      </div>
    </div>
  );
}
