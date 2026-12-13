/** Browser drafts are editable suggestions, never submitted or trusted as prices. */
export function requestDetailsFromState(
  state: unknown,
): Record<string, string> | undefined {
  if (!state || typeof state !== "object") return undefined;
  const source = state as Record<string, unknown>;
  const draft = source.preparedDetails ?? source.aiDraft;
  if (!draft || typeof draft !== "object" || Array.isArray(draft))
    return undefined;
  return Object.fromEntries(
    Object.entries(draft)
      .slice(0, 30)
      .filter(([, value]) => typeof value === "string")
      .map(([key, value]) => [key, String(value).slice(0, 4000)]),
  );
}
