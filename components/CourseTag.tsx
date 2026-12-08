import { courseById } from "@/lib/data";
import { S } from "./Salawat";

export function CourseTag({ id, className = "" }: { id: string; className?: string }) {
  const c = courseById(id);
  return (
    <span className={`inline-flex items-center gap-1.5 text-xs font-medium text-ink-soft ${className}`}>
      <span className="h-2 w-2 rounded-full" style={{ background: c.hue }} />
      <S>{c.title}</S>
    </span>
  );
}
