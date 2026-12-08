import { notFound } from "next/navigation";
import type { Metadata } from "next";
import { decks } from "@/lib/data";
import { FlashcardSession } from "./FlashcardSession";

export function generateStaticParams() {
  return decks.map((d) => ({ deck: d.id }));
}

export async function generateMetadata({ params }: { params: Promise<{ deck: string }> }): Promise<Metadata> {
  const { deck } = await params;
  return { title: decks.find((d) => d.id === deck)?.title ?? "Revise" };
}

export default async function Page({ params }: { params: Promise<{ deck: string }> }) {
  const { deck } = await params;
  if (!decks.some((d) => d.id === deck)) notFound();
  return <FlashcardSession deckId={deck} />;
}
