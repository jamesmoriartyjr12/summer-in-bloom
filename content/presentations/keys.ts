export const BUILT_PRESENTATION_KEYS = ["ritrova"] as const;

export type BuiltPresentationKey = (typeof BUILT_PRESENTATION_KEYS)[number];

export function isBuiltPresentationKey(key: string): key is BuiltPresentationKey {
  return (BUILT_PRESENTATION_KEYS as readonly string[]).includes(key);
}
