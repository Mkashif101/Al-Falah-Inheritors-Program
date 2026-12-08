import { Fragment } from "react";

/** Renders text with ﷺ set in the Arabic font, so it sits correctly beside Latin headings. */
export function S({ children }: { children: string }) {
  const parts = children.split("ﷺ");
  if (parts.length === 1) return <>{children}</>;
  return (
    <>
      {parts.map((p, i) => (
        <Fragment key={i}>
          {p}
          {i < parts.length - 1 && <span className="font-naskh text-[0.95em] font-normal leading-none">ﷺ</span>}
        </Fragment>
      ))}
    </>
  );
}
