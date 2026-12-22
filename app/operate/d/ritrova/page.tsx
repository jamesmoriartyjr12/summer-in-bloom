import type { Metadata } from "next";
import { RitrovaPresentation } from "@/components/operate/RitrovaPresentation";
import { ritrovaPricingHref } from "@/lib/operate/deals";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  robots: { index: false, follow: false },
  title: "Ritrova — Bloom",
};

export default async function RitrovaPresentationPage() {
  const pricingHref = (await ritrovaPricingHref()) ?? "/ritrova/pricing";
  return <RitrovaPresentation pricingHref={pricingHref} />;
}
