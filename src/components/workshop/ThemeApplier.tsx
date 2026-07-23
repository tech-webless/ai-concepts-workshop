"use client";

import { useEffect } from "react";

import { useWorkshop } from "@/components/workshop/WorkshopContext";
import type { ConceptId } from "@/lib/concepts";

export function ThemeApplier({ conceptId }: { conceptId: ConceptId }) {
  const { liveData } = useWorkshop();
  const uiState = liveData.uiState;

  useEffect(() => {
    const root = document.documentElement;

    if (conceptId !== "ag-ui") {
      root.classList.remove("theme-dark");
      return;
    }

    // Only switch theme once agent finishes — not during loading
    if (uiState?.status === "ready" && uiState.theme === "dark") {
      root.classList.add("theme-dark");
    } else if (uiState?.status === "ready" && uiState.theme === "light") {
      root.classList.remove("theme-dark");
    }
  }, [conceptId, uiState?.status, uiState?.theme]);

  return null;
}
