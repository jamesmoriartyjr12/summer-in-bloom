import { notFound, redirect } from "next/navigation";
import { presentationFor } from "@/content/presentations";
import { OpeningFilm } from "@/components/operate/OpeningFilm";
import { colettePublicHref, dealToLetter, getDealByToken } from "@/lib/operate/deals";
import { presentationToOpen } from "@/lib/operate/presentation";
import { CustomerLetter } from "./customer-letter";

export const dynamic = "force-dynamic";

export const metadata = {
  robots: { index: false, follow: false },
  title: "Bloom",
};

export default async function CustomerDealPage({ params }: { params: { token: string } }) {
  if (!process.env.DATABASE_URL) notFound();

  const deal = await getDealByToken(params.token);
  if (!deal) notFound();

  const coletteHref = await colettePublicHref(deal.id);
  if (coletteHref) redirect(coletteHref);

  const key = presentationToOpen(deal.presentationKey);
  const Presentation = key ? presentationFor(key) : null;
  if (Presentation) {
    return (
      <OpeningFilm>
        <Presentation companyName={deal.companyName} pricingHref={`/operate/d/${params.token}/pricing`} />
      </OpeningFilm>
    );
  }

  return (
    <OpeningFilm>
      <CustomerLetter token={params.token} deal={dealToLetter(deal)} />
    </OpeningFilm>
  );
}
