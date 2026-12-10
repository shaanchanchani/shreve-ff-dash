import type { Metadata } from "next";
import { NewsletterEdition } from "@/components/newsletter/newsletter-edition";
import { NEWSLETTER_2026_W14 } from "@/data/newsletter-2026-w14";

export const metadata: Metadata = {
  title: "Week 14 Playoff Dispatch — Shreve League",
  description:
    "Mobile-first Week 14 playoff picture, interactive Playoff Machine, 0.06-pt Week 13 shockwave, rooting guides, Survivor crown, and side-prize ledger.",
  openGraph: {
    title: "Week 14 Playoff Dispatch — Shreve League",
    description:
      "Interactive Week 14 Playoff Machine, 100k simulation odds, 13-week standings trajectories, and personalized team rooting guides.",
    type: "article",
  },
};

export default function NewsletterPage() {
  return <NewsletterEdition issue={NEWSLETTER_2026_W14} />;
}
