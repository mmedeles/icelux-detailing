import type { Metadata } from "next";

// Loyalty pages are private for now: not linked anywhere and kept out of search engines.
export const metadata: Metadata = {
  title: "IceLux Rewards",
  robots: { index: false, follow: false, nocache: true, googleBot: { index: false, follow: false } },
};

export default function LoyaltyLayout({ children }: { children: React.ReactNode }) {
  return children;
}
