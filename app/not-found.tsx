import Link from "next/link";

export default function NotFound() {
  return (
    <div className="grid min-h-[60vh] place-items-center text-center">
      <div>
        <p className="font-arabic text-7xl text-ink/15">تاريخ</p>
        <h1 className="mt-4 font-display text-3xl font-bold">This page has been lost to history</h1>
        <p className="mt-2 text-ink-soft">We couldn&apos;t find what you were looking for.</p>
        <Link href="/" className="mt-6 inline-block rounded-xl bg-brand px-5 py-3 font-semibold text-brand-fg">
          Back to home
        </Link>
      </div>
    </div>
  );
}
