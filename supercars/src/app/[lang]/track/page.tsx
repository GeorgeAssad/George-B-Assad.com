import type { Metadata } from "next";
import { Suspense } from "react";
import { TrackLookup, TrackWaiting } from "@/components/orders/TrackLookup";
import { messages } from "@/i18n";
import { toLang } from "@/i18n/config";

type Props = { params: Promise<{ lang: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const t = messages(toLang((await params).lang)).track;
  return { title: t.metaTitle, description: t.metaDescription, alternates: { canonical: "/track" } };
}

export default function TrackPage() {
  return <Suspense fallback={<TrackWaiting />}><TrackLookup /></Suspense>;
}
