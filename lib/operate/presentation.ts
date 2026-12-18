import { BUILT_PRESENTATION_KEYS } from "../../content/presentations/keys";

const KEY = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;

export const PRESENTATION_KEY_ERROR = "Presentation key must be a short name like ritrova.";

export function storedPresentationKey(
  raw: string | null,
): { ok: true; value: string | null } | { ok: false; error: string } {
  if (raw === null) return { ok: true, value: null };
  const value = raw.trim().toLowerCase();
  if (value === "") return { ok: true, value: null };
  if (value.length > 64 || !KEY.test(value)) return { ok: false, error: PRESENTATION_KEY_ERROR };
  return { ok: true, value };
}

// A blank or unknown key opens pricing. A built key opens that presentation.
export function presentationToOpen(
  key: string | null | undefined,
  built: readonly string[] = BUILT_PRESENTATION_KEYS,
): string | null {
  const stored = storedPresentationKey(key ?? null);
  if (!stored.ok || stored.value === null) return null;
  return built.includes(stored.value) ? stored.value : null;
}
