"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from "react";

import {
  maskOpenRouterKey,
  readStoredOpenRouterKey,
  writeStoredOpenRouterKey,
} from "@/lib/openrouter-key-storage";

type OpenRouterKeyContextValue = {
  apiKey: string;
  hasApiKey: boolean;
  maskedApiKey: string;
  hydrated: boolean;
  setApiKey: (key: string) => void;
  clearApiKey: () => void;
};

const OpenRouterKeyContext = createContext<OpenRouterKeyContextValue | null>(
  null,
);

export function OpenRouterKeyProvider({ children }: { children: ReactNode }) {
  const [apiKey, setApiKeyState] = useState("");
  const [hydrated, setHydrated] = useState(false);

  useEffect(() => {
    setApiKeyState(readStoredOpenRouterKey());
    setHydrated(true);
  }, []);

  const setApiKey = useCallback((key: string) => {
    const trimmed = key.trim();
    setApiKeyState(trimmed);
    writeStoredOpenRouterKey(trimmed);
  }, []);

  const clearApiKey = useCallback(() => {
    setApiKeyState("");
    writeStoredOpenRouterKey("");
  }, []);

  const value = useMemo(
    () => ({
      apiKey,
      hasApiKey: apiKey.length > 0,
      maskedApiKey: maskOpenRouterKey(apiKey),
      hydrated,
      setApiKey,
      clearApiKey,
    }),
    [apiKey, hydrated, setApiKey, clearApiKey],
  );

  return (
    <OpenRouterKeyContext.Provider value={value}>
      {children}
    </OpenRouterKeyContext.Provider>
  );
}

export function useOpenRouterKey() {
  const context = useContext(OpenRouterKeyContext);
  if (!context) {
    throw new Error("useOpenRouterKey must be used within OpenRouterKeyProvider");
  }
  return context;
}
