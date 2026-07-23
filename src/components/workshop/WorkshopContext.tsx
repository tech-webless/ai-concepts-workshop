"use client";

import {
  createContext,
  useCallback,
  useContext,
  useMemo,
  useState,
  type ReactNode,
} from "react";

export type UiState = {
  status: "idle" | "loading" | "ready" | "error";
  theme?: "dark" | "light";
  message?: string;
};

export type CacheStats = {
  cachedTokens: number;
  freshTokens: number;
  savingsPercent: number;
  requestNumber: number;
  totalTokens: number;
};

export type WorkshopLiveData = {
  agUi?: {
    events: Array<{ type: string; timestamp: string; data: Record<string, unknown> }>;
  };
  observability?: {
    traceId: string;
    model: string;
    spans: Array<{
      id: string;
      name: string;
      durationMs?: number;
      status: string;
    }>;
    tokenUsage?: { input: number; output: number; cached?: number };
    costUsd?: number;
  };
  evaluation?: {
    accuracy: number;
    toolCorrectness: number;
    hallucinationRisk: number;
    responseQuality: number;
    latencyMs: number;
    costUsd: number;
    summary: string;
  } | null;
  cache?: CacheStats | null;
  uiState?: UiState;
};

export type LastChatResult = {
  text?: string;
  blocked?: boolean;
  at: number;
};

type WorkshopContextValue = {
  liveData: WorkshopLiveData;
  setLiveData: React.Dispatch<React.SetStateAction<WorkshopLiveData>>;
  pendingDemoMessage: string | null;
  queueDemoMessage: (message: string) => void;
  clearPendingDemoMessage: () => void;
  lastChatResult: LastChatResult | null;
  setLastChatResult: (result: LastChatResult | null) => void;
};

const WorkshopContext = createContext<WorkshopContextValue | null>(null);

export function WorkshopProvider({ children }: { children: ReactNode }) {
  const [liveData, setLiveData] = useState<WorkshopLiveData>({});
  const [pendingDemoMessage, setPendingDemoMessage] = useState<string | null>(
    null,
  );
  const [lastChatResult, setLastChatResult] = useState<LastChatResult | null>(
    null,
  );

  const queueDemoMessage = useCallback((message: string) => {
    setPendingDemoMessage(message);
  }, []);

  const clearPendingDemoMessage = useCallback(() => {
    setPendingDemoMessage(null);
  }, []);

  const value = useMemo(
    () => ({
      liveData,
      setLiveData,
      pendingDemoMessage,
      queueDemoMessage,
      clearPendingDemoMessage,
      lastChatResult,
      setLastChatResult,
    }),
    [
      liveData,
      pendingDemoMessage,
      queueDemoMessage,
      clearPendingDemoMessage,
      lastChatResult,
    ],
  );

  return (
    <WorkshopContext.Provider value={value}>{children}</WorkshopContext.Provider>
  );
}

export function useWorkshop() {
  const context = useContext(WorkshopContext);
  if (!context) {
    throw new Error("useWorkshop must be used within WorkshopProvider");
  }
  return context;
}
