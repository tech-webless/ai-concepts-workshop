export const OPENROUTER_KEY_STORAGE = "ai-workshop-openrouter-key";

export function isValidOpenRouterKey(key: string): boolean {
  const trimmed = key.trim();
  return trimmed.length >= 20 && /^sk-or-/.test(trimmed);
}

export function maskOpenRouterKey(key: string): string {
  const trimmed = key.trim();
  if (!trimmed) return "";
  if (trimmed.length <= 12) return "••••••••";
  return `${trimmed.slice(0, 8)}••••${trimmed.slice(-4)}`;
}

export function readStoredOpenRouterKey(): string {
  if (typeof window === "undefined") return "";
  return window.localStorage.getItem(OPENROUTER_KEY_STORAGE)?.trim() ?? "";
}

export function writeStoredOpenRouterKey(key: string): void {
  if (typeof window === "undefined") return;
  const trimmed = key.trim();
  if (trimmed) {
    window.localStorage.setItem(OPENROUTER_KEY_STORAGE, trimmed);
  } else {
    window.localStorage.removeItem(OPENROUTER_KEY_STORAGE);
  }
}
