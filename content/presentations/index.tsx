import type { ComponentType } from "react";
import { RitrovaPresentation } from "@/components/operate/RitrovaPresentation";
import { BUILT_PRESENTATION_KEYS, type BuiltPresentationKey } from "./keys";

export type PresentationProps = {
  companyName: string;
  pricingHref: string;
};

const PRESENTATIONS: Record<BuiltPresentationKey, ComponentType<PresentationProps>> = {
  ritrova: RitrovaPresentation,
};

export function presentationFor(key: string): ComponentType<PresentationProps> | null {
  if (!(BUILT_PRESENTATION_KEYS as readonly string[]).includes(key)) return null;
  return PRESENTATIONS[key as BuiltPresentationKey];
}

export function livePresentationsAgree(): boolean {
  return BUILT_PRESENTATION_KEYS.every((key) => PRESENTATIONS[key] != null);
}
