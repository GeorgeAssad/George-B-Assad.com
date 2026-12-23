import type { Metadata } from "next";
import { Suspense } from "react";
import { TrackLookup, TrackWaiting } from "@/components/orders/TrackLookup";

export const metadata: Metadata = {
  title: "Track your order",
  description: "Enter your order number to see where your SuperCars poster is: design, print, shipped, delivered.",
  alternates: { canonical: "/track" },
};

export default function TrackPage() {
  return <Suspense fallback={<TrackWaiting />}><TrackLookup /></Suspense>;
}
