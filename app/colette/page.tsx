import { notFound } from "next/navigation";
import { OpeningFilm } from "@/components/operate/OpeningFilm";
import { CustomerLetter } from "../operate/d/[token]/customer-letter";
import { dealToLetter, getColetteDeal } from "@/lib/operate/deals";

export const dynamic = "force-dynamic";

export const metadata = {
  robots: { index: false, follow: false },
  title: "Colette — Bloom",
};

export default async function ColettePage() {
  if (!process.env.DATABASE_URL) notFound();

  const deal = await getColetteDeal();
  if (!deal) notFound();

  return (
    <OpeningFilm>
      <CustomerLetter token={deal.token} deal={dealToLetter(deal)} />
    </OpeningFilm>
  );
}
