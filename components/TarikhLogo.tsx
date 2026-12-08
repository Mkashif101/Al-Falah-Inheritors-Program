import Link from "next/link";
import type { CSSProperties } from "react";
import { LOGO_PIECES, LOGO_VIEWBOX } from "@/lib/logo";

/** The square Kufic "دار التاريخ" mark, as on tarikhacademy.com. Colour comes from `currentColor`. */
export function KufiMark({ className = "", title = "دار التاريخ" }: { className?: string; title?: string }) {
  return (
    <svg viewBox={LOGO_VIEWBOX} className={className} role="img" aria-label={title} fill="currentColor">
      {LOGO_PIECES.map((p, i) => (
        <path key={i} d={p.d} fillRule="evenodd" />
      ))}
    </svg>
  );
}

/**
 * The logo rising in 3D: each Kufic block lifts out of the page in reading order (right to left)
 * with a few stacked layers behind it to give the letters depth while the stage tilts upright.
 */
export function KufiMark3D({ width = 320, depth = 8 }: { width?: number; depth?: number }) {
  const height = Math.round((width * 975) / 1533);
  return (
    <div className="logo3d" style={{ width, height }} aria-label="دار التاريخ" role="img">
      <div className="logo3d-stage" style={{ width, height }}>
        {LOGO_PIECES.map((p, i) => (
          <div key={i} className="logo3d-piece" style={{ animationDelay: `${0.12 + i * 0.09}s` } as CSSProperties}>
            {Array.from({ length: depth }, (_, k) => depth - k).map((k) => (
              <svg
                key={k}
                viewBox={LOGO_VIEWBOX}
                className="logo3d-layer"
                style={{ transform: `translateZ(${-k * 2.2}px)`, color: k === 1 ? "#0b3341" : "#021219", opacity: 1 - k * 0.05 }}
                aria-hidden
              >
                <path d={p.d} fillRule="evenodd" fill="currentColor" />
              </svg>
            ))}
            <svg viewBox={LOGO_VIEWBOX} className="logo3d-layer" style={{ color: "#062330" }} aria-hidden>
              <path d={p.d} fillRule="evenodd" fill="currentColor" />
            </svg>
          </div>
        ))}
      </div>
    </div>
  );
}

/** Wordmark set like the posters: TARIKH | ACADEMY in Playfair Display SC. */
export function Wordmark({ className = "", onDark = false }: { className?: string; onDark?: boolean }) {
  return (
    <span className={`flex flex-col leading-none ${className}`}>
      <span className={`font-display-sc text-[19px] font-bold tracking-[0.14em] ${onDark ? "text-on-panel" : "text-ink"}`}>Tarikh</span>
      <span className={`mt-1 font-display-sc text-[10.5px] tracking-[0.42em] ${onDark ? "text-on-panel/75" : "text-ink-soft"}`}>Academy</span>
    </span>
  );
}

/** Logo for navigation: Kufic mark (navy on beige, the original colours) + wordmark. */
export function Logo({ onDark = false, compact = false }: { onDark?: boolean; compact?: boolean }) {
  return (
    <Link href="/" className="group flex items-center gap-3" aria-label="Tarikh Academy home">
      <span
        className={`grid h-11 w-11 shrink-0 place-items-center rounded-xl transition group-hover:-translate-y-0.5 ${
          onDark ? "bg-[#e8e0d5] text-[#062330]" : "bg-[#e8e0d5] text-[#062330] ring-1 ring-line dark:ring-0"
        }`}
      >
        <KufiMark className="w-8" />
      </span>
      {!compact && <Wordmark onDark={onDark} />}
    </Link>
  );
}
