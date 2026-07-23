"use client";

import { ConceptChat } from "@/components/workshop/ConceptChat";
import { ConceptPanel } from "@/components/workshop/ConceptPanel";
import { CursorPromptsPanel } from "@/components/workshop/CursorPromptsPanel";
import { DemoTaskPanel } from "@/components/workshop/DemoTaskPanel";
import { ImplementPanel } from "@/components/workshop/ImplementPanel";
import { InteractiveLearnWalkthrough } from "@/components/workshop/InteractiveLearnWalkthrough";
import { PlaygroundTabs } from "@/components/workshop/PlaygroundTabs";
import { PromptCachingVisual } from "@/components/workshop/PromptCachingVisual";
import { ResourcesPanel } from "@/components/workshop/ResourcesPanel";
import type { ConceptId } from "@/lib/concepts";
import type { PanelType } from "@/lib/concepts";
import { MODEL_OPTIONS, FREE_MODEL_NOTE } from "@/lib/free-models";
import type { CacheStats } from "@/components/workshop/WorkshopContext";
import { getConceptCursorPrompts } from "@/lib/cursor-prompts";

type LearnDemoSectionProps = {
  conceptId: ConceptId;
  model: string;
  modelSelectable?: boolean;
  onModelChange?: (model: string) => void;
  panel: PanelType;
  walkthroughComplete: boolean;
  cache?: CacheStats | null;
  onWalkthroughComplete: () => void;
  onCompleteLesson: () => void;
  onDemoTasksComplete?: () => void;
  demoTasksComplete?: boolean;
};

export function LearnDemoSection({
  conceptId,
  model,
  modelSelectable = false,
  onModelChange,
  panel,
  walkthroughComplete,
  cache,
  onWalkthroughComplete,
  onCompleteLesson,
  onDemoTasksComplete,
  demoTasksComplete,
}: LearnDemoSectionProps) {
  const hasSidePanel = panel !== "none";

  const demoColumn = (
    <div className="space-y-4">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div className="flex items-center gap-2">
          <h3 className="text-sm font-semibold uppercase tracking-wide text-[var(--ink)]">
            Live demo
          </h3>
          <span className="badge-success rounded-full px-2 py-0.5 text-[10px] font-semibold">
            Interactive
          </span>
        </div>
        {modelSelectable && onModelChange ? (
          <label className="text-xs text-[var(--ink-muted)]">
            <span className="mb-1 block font-medium uppercase tracking-wide">
              Free OpenRouter model
            </span>
            <select
              value={model}
              onChange={(event) => onModelChange(event.target.value)}
              className="block min-w-[220px] rounded-lg border border-[var(--border)] bg-[var(--bg-elevated)] px-3 py-2 text-sm text-[var(--ink)]"
            >
              {MODEL_OPTIONS.map((option) => (
                <option key={option.id} value={option.id}>
                  {option.label}
                </option>
              ))}
            </select>
            <span className="mt-1 block max-w-[220px] text-[10px] leading-snug text-muted">
              {FREE_MODEL_NOTE}
            </span>
          </label>
        ) : null}
      </div>
      <ConceptChat key={conceptId} conceptId={conceptId} model={model} />
      {conceptId === "prompt-caching" ? (
        <PromptCachingVisual cache={cache} />
      ) : null}
      {hasSidePanel ? <ConceptPanel panel={panel} /> : null}
    </div>
  );

  const learnColumn = (
    <div className="space-y-4">
      <InteractiveLearnWalkthrough
        key={`walkthrough-${conceptId}`}
        conceptId={conceptId}
        compact={walkthroughComplete}
        onAllStepsComplete={onWalkthroughComplete}
        onSkipToDemo={onWalkthroughComplete}
      />
      <DemoTaskPanel
        conceptId={conceptId}
        onAllComplete={onDemoTasksComplete}
        alreadyComplete={demoTasksComplete}
      />
      {walkthroughComplete ? <PlaygroundTabs conceptId={conceptId} /> : null}
      <ResourcesPanel conceptId={conceptId} compact />
      {walkthroughComplete ? (
        <CursorPromptsPanel
          prompts={getConceptCursorPrompts(conceptId)}
          compact
        />
      ) : null}
      {walkthroughComplete ? <ImplementPanel conceptId={conceptId} /> : null}
      {walkthroughComplete ? (
        <button
          type="button"
          onClick={onCompleteLesson}
          className="w-full rounded-xl bg-[var(--accent)] px-5 py-3 text-sm font-semibold text-white sm:w-auto"
        >
          Complete lesson → Exercise
        </button>
      ) : null}
    </div>
  );

  return (
    <div className="w-full">
      <div className="grid grid-cols-1 items-start gap-6 md:grid-cols-2">
        <div className="min-w-0 space-y-4">{learnColumn}</div>
        <div className="min-w-0 space-y-4">{demoColumn}</div>
      </div>
    </div>
  );
}
