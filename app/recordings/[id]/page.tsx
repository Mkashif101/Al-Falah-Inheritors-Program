import type { Metadata } from "next";
import { recordings } from "@/lib/data";
import { RecordingView } from "./RecordingView";

export function generateStaticParams() {
  return recordings.map((r) => ({ id: r.id }));
}

export async function generateMetadata({ params }: { params: Promise<{ id: string }> }): Promise<Metadata> {
  const { id } = await params;
  const rec = recordings.find((r) => r.id === id);
  return { title: rec?.title ?? "Recording" };
}

export default async function Page({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  return <RecordingView id={id} />;
}
