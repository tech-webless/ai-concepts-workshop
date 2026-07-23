export function parseThemeIntent(text: string): "dark" | "light" | null {
  const lower = text.toLowerCase();
  if (
    /dark\s*mode/.test(lower) ||
    /enable\s+dark/.test(lower) ||
    /switch\s+to\s+dark/.test(lower) ||
    /turn\s+on\s+dark/.test(lower)
  ) {
    return "dark";
  }
  if (
    /light\s*mode/.test(lower) ||
    /enable\s+light/.test(lower) ||
    /switch\s+to\s+light/.test(lower) ||
    /turn\s+on\s+light/.test(lower)
  ) {
    return "light";
  }
  return null;
}
