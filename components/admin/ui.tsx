"use client";

import type { ReactNode } from "react";
import { ArrowDown, ArrowUp, Plus, Search, Trash2, X } from "lucide-react";

export const inputCls =
  "w-full rounded-xl border border-line bg-bg px-3.5 py-2.5 text-[15px] outline-none transition placeholder:text-muted focus:border-accent focus:ring-2 focus:ring-accent/20";

export function Field({ label, hint, children, wide }: { label: string; hint?: string; children: ReactNode; wide?: boolean }) {
  return (
    <label className={`block ${wide ? "sm:col-span-2" : ""}`}>
      <span className="mb-1.5 block text-sm font-semibold">{label}</span>
      {children}
      {hint && <span className="mt-1 block text-xs text-muted">{hint}</span>}
    </label>
  );
}

export function Text({ value, onChange, placeholder, type = "text", mono }: { value: string; onChange: (v: string) => void; placeholder?: string; type?: string; mono?: boolean }) {
  return <input type={type} value={value} placeholder={placeholder} onChange={(e) => onChange(e.target.value)} className={`${inputCls} ${mono ? "font-mono text-sm" : ""}`} />;
}

export function Num({ value, onChange, min, max }: { value: number; onChange: (v: number) => void; min?: number; max?: number }) {
  return (
    <input
      type="number"
      value={Number.isFinite(value) ? value : ""}
      min={min}
      max={max}
      onChange={(e) => onChange(e.target.value === "" ? 0 : Number(e.target.value))}
      className={inputCls}
    />
  );
}

export function Area({ value, onChange, rows = 3, placeholder }: { value: string; onChange: (v: string) => void; rows?: number; placeholder?: string }) {
  return <textarea rows={rows} value={value} placeholder={placeholder} onChange={(e) => onChange(e.target.value)} className={`${inputCls} resize-y leading-relaxed`} />;
}

export function Select<T extends string>({ value, onChange, options }: { value: T; onChange: (v: T) => void; options: { value: T; label: string }[] }) {
  return (
    <select value={value} onChange={(e) => onChange(e.target.value as T)} className={`${inputCls} appearance-none bg-[length:16px] bg-[right_12px_center] bg-no-repeat pr-9`}>
      {options.map((o) => (
        <option key={o.value} value={o.value}>
          {o.label}
        </option>
      ))}
    </select>
  );
}

export function Btn({
  children,
  onClick,
  tone = "default",
  type = "button",
  disabled,
  small,
}: {
  children: ReactNode;
  onClick?: () => void;
  tone?: "default" | "primary" | "danger" | "ghost";
  type?: "button" | "submit";
  disabled?: boolean;
  small?: boolean;
}) {
  const tones = {
    default: "border border-line bg-elev hover:border-ink-soft/40",
    primary: "bg-brand text-brand-fg hover:opacity-90",
    danger: "border border-live/30 text-live hover:bg-live-soft",
    ghost: "text-ink-soft hover:bg-sunken hover:text-ink",
  };
  return (
    <button
      type={type}
      onClick={onClick}
      disabled={disabled}
      className={`inline-flex items-center justify-center gap-2 rounded-xl font-semibold transition disabled:cursor-not-allowed disabled:opacity-50 ${small ? "px-3 py-1.5 text-sm" : "px-4 py-2.5 text-sm"} ${tones[tone]}`}
    >
      {children}
    </button>
  );
}

export function Card({ title, desc, children, actions }: { title?: string; desc?: string; children: ReactNode; actions?: ReactNode }) {
  return (
    <section className="rounded-2xl border border-line bg-elev p-5 shadow-card sm:p-6">
      {(title || actions) && (
        <div className="mb-5 flex flex-wrap items-start justify-between gap-3">
          <div>
            {title && <h3 className="font-display text-lg font-bold">{title}</h3>}
            {desc && <p className="mt-0.5 text-sm text-ink-soft">{desc}</p>}
          </div>
          {actions}
        </div>
      )}
      {children}
    </section>
  );
}

export const Grid = ({ children }: { children: ReactNode }) => <div className="grid gap-4 sm:grid-cols-2">{children}</div>;

/** Editable list of short strings (topics, "covering" items). */
export function StringList({ items, onChange, placeholder, numbered, addLabel = "Add" }: { items: string[]; onChange: (v: string[]) => void; placeholder?: string; numbered?: boolean; addLabel?: string }) {
  const set = (i: number, v: string) => onChange(items.map((x, j) => (j === i ? v : x)));
  const move = (i: number, d: number) => {
    const a = [...items];
    [a[i], a[i + d]] = [a[i + d], a[i]];
    onChange(a);
  };
  return (
    <div className="space-y-2">
      {items.map((it, i) => (
        <div key={i} className="flex items-center gap-2">
          {numbered && <span className="w-7 shrink-0 text-right text-sm font-semibold text-muted">{i + 1}</span>}
          <input value={it} placeholder={placeholder} onChange={(e) => set(i, e.target.value)} className={inputCls} />
          <IconBtn label="Move up" onClick={() => move(i, -1)} disabled={i === 0}>
            <ArrowUp className="h-4 w-4" />
          </IconBtn>
          <IconBtn label="Move down" onClick={() => move(i, 1)} disabled={i === items.length - 1}>
            <ArrowDown className="h-4 w-4" />
          </IconBtn>
          <IconBtn label="Remove" onClick={() => onChange(items.filter((_, j) => j !== i))}>
            <X className="h-4 w-4" />
          </IconBtn>
        </div>
      ))}
      <Btn small tone="ghost" onClick={() => onChange([...items, ""])}>
        <Plus className="h-4 w-4" /> {addLabel}
      </Btn>
    </div>
  );
}

export function IconBtn({ children, label, onClick, disabled }: { children: ReactNode; label: string; onClick: () => void; disabled?: boolean }) {
  return (
    <button
      type="button"
      aria-label={label}
      title={label}
      onClick={onClick}
      disabled={disabled}
      className="grid h-10 w-10 shrink-0 place-items-center rounded-xl border border-line text-ink-soft transition hover:text-ink disabled:opacity-30"
    >
      {children}
    </button>
  );
}

/** List on the left, editor on the right. */
export function MasterDetail<T>({
  items,
  selected,
  onSelect,
  getId,
  render,
  onAdd,
  addLabel,
  search,
  detail,
  empty,
}: {
  items: T[];
  selected: string | null;
  onSelect: (id: string) => void;
  getId: (t: T) => string;
  render: (t: T) => { title: ReactNode; sub?: ReactNode; dot?: string };
  onAdd: () => void;
  addLabel: string;
  search?: { value: string; onChange: (v: string) => void };
  detail: ReactNode;
  empty: string;
}) {
  return (
    <div className="grid gap-5 lg:grid-cols-[320px_1fr] lg:items-start">
      <div className="rounded-2xl border border-line bg-elev p-3 shadow-card lg:sticky lg:top-32">
        <div className="mb-2 flex gap-2">
          {search && (
            <div className="relative min-w-0 flex-1">
              <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted" />
              <input value={search.value} onChange={(e) => search.onChange(e.target.value)} placeholder="Search" className={`${inputCls} py-2 pl-9`} />
            </div>
          )}
          <Btn small tone="primary" onClick={onAdd}>
            <Plus className="h-4 w-4" /> {addLabel}
          </Btn>
        </div>
        <ul className="max-h-[60vh] space-y-0.5 overflow-y-auto lg:max-h-[calc(100dvh-14rem)]">
          {items.length === 0 && <li className="px-3 py-6 text-center text-sm text-muted">{empty}</li>}
          {items.map((t) => {
            const id = getId(t);
            const r = render(t);
            const active = id === selected;
            return (
              <li key={id}>
                <button
                  onClick={() => onSelect(id)}
                  className={`flex w-full items-start gap-2.5 rounded-xl px-3 py-2.5 text-left transition ${active ? "bg-brand text-brand-fg" : "hover:bg-sunken"}`}
                >
                  {r.dot && <span className="mt-1.5 h-2 w-2 shrink-0 rounded-full" style={{ background: r.dot }} />}
                  <span className="min-w-0">
                    <span className="block truncate text-sm font-semibold">{r.title}</span>
                    {r.sub && <span className={`block truncate text-xs ${active ? "text-brand-fg/75" : "text-muted"}`}>{r.sub}</span>}
                  </span>
                </button>
              </li>
            );
          })}
        </ul>
      </div>
      <div className="min-w-0">{detail}</div>
    </div>
  );
}

export function DeleteBtn({ onConfirm, label = "Delete", blocked }: { onConfirm: () => void; label?: string; blocked?: string }) {
  return (
    <Btn
      tone="danger"
      small
      onClick={() => {
        if (blocked) return alert(blocked);
        if (confirm(`${label}? You can still discard this before saving.`)) onConfirm();
      }}
    >
      <Trash2 className="h-4 w-4" /> {label}
    </Btn>
  );
}

/** URL-safe id from a title, unique among `taken`. */
export function makeId(base: string, taken: string[]) {
  const slug =
    base
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/^-|-$/g, "")
      .slice(0, 40) || "item";
  let id = slug;
  for (let n = 2; taken.includes(id); n++) id = `${slug}-${n}`;
  return id;
}

export const today = () => new Date().toISOString().slice(0, 10);

export function isUrl(v: string) {
  return /^https?:\/\/\S+\.\S+/.test(v.trim());
}
