"use client";

import type { PanelType } from "@/lib/concepts";
import { AgUiLiveSurface } from "@/components/workshop/AgUiLiveSurface";
import { CacheMetricsPanel } from "@/components/workshop/CacheMetricsPanel";
import { ObservabilityPanel } from "@/components/workshop/ObservabilityPanel";

export function ConceptPanel({ panel }: { panel: PanelType }) {
  switch (panel) {
    case "cache":
      return (
        <div className="space-y-4">
          <CacheMetricsPanel />
        </div>
      );
    case "ag-ui":
      return <AgUiLiveSurface />;
    case "observability":
      return <ObservabilityPanel />;
    default:
      return null;
  }
}
