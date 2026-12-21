import { notFound } from "next/navigation";
import { CustomerLetter } from "../../operate/d/[token]/customer-letter";
import { dealToLetter, getRitrovaDeal } from "@/lib/operate/deals";

export const dynamic = "force-dynamic";

export const metadata = {
  robots: { index: false, follow: false },
  title: "Ritrova pricing — Bloom",
};

export default async function RitrovaPricingPage() {
  if (!process.env.DATABASE_URL) notFound();

  const deal = await getRitrovaDeal();
  if (!deal) notFound();

  return <CustomerLetter token={deal.token} deal={dealToLetter(deal)} />;
}
