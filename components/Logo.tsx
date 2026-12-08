import Link from "next/link";

export function LogoMark({ className = "", onDark = false }: { className?: string; onDark?: boolean }) {
  return (
    <span
      aria-hidden
      className={`grid place-items-center rounded-xl font-arabic leading-none ${
        onDark ? "bg-[#f4efe7] text-[#0e2a35]" : "bg-brand text-brand-fg"
      } ${className}`}
    >
      <span className="translate-y-[2px]">تاريخ</span>
    </span>
  );
}

/** `onDark` forces the light-on-navy version (for navy brand panels in either theme). */
export function Logo({ compact = false, onDark = false }: { compact?: boolean; onDark?: boolean }) {
  return (
    <Link href="/" className="group flex items-center gap-3" aria-label="Tarikh Academy home">
      <LogoMark className="h-10 w-10 text-[15px]" onDark={onDark} />
      {!compact && (
        <span className={`flex flex-col leading-none ${onDark ? "text-[#f4efe7]" : ""}`}>
          <span className="font-display text-[22px] font-bold tracking-tight">Tarikh</span>
          <span className={`font-display text-[13px] italic ${onDark ? "text-[#f4efe7]/70" : "text-ink-soft"}`}>Academy</span>
        </span>
      )}
    </Link>
  );
}
