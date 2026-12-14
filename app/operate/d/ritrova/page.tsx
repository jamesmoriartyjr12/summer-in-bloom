import type { Metadata } from "next";
import { RitrovaPresentation } from "@/components/operate/RitrovaPresentation";

export const metadata: Metadata = {
  robots: { index: false, follow: false },
  title: "Ritrova — Bloom",
};

export default function RitrovaPresentationPage() {
  return <RitrovaPresentation />;
}
