import type { Metadata } from "next";
import CommercialClient from "./CommercialClient";

export const metadata: Metadata = {
  title: "Commercial & Fleet Vehicle Detailing",
  description:
    "Mobile detailing for commercial vans, work trucks, and fleet vehicles across the Greater Houston area. Small commercial van pricing and custom fleet quotes from IceLux Detailing.",
  alternates: { canonical: "/commercial" },
};

export default function CommercialPage() {
  return <CommercialClient />;
}
