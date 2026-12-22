import type { Metadata } from "next";
import { OpeningFilm } from "@/components/operate/OpeningFilm";
import { RitrovaPresentation } from "@/components/operate/RitrovaPresentation";
import { ritrovaPricingHref } from "@/lib/operate/deals";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  robots: { index: false, follow: false },
  title: "Ritrova — Bloom",
};

export default async function RitrovaPresentationPage() {
  const pricingHref = await ritrovaPricingHref();
  return (
    <OpeningFilm>
      <RitrovaPresentation pricingHref={pricingHref ?? undefined} />
    </OpeningFilm>
  );
}
