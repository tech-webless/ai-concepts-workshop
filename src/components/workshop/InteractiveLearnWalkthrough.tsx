"use client";

import { useState } from "react";

import type { ConceptId } from "@/lib/concepts";
import { getLearnSteps } from "@/lib/learn-steps";

type InteractiveLearnWalkthroughProps = {
  conceptId: ConceptId;
  compact?: boolean;
  onAllStepsComplete?: () => void;
  onSkipToDemo?: () => void;
};

export function InteractiveLearnWalkthrough({
  conceptId,
  compact = false,
  onAllStepsComplete,
  onSkipToDemo,
}: InteractiveLearnWalkthroughProps) {
  const { intro, steps } = getLearnSteps(conceptId);
  const [completedCount, setCompletedCount] = useState(0);
  const [copiedStep, setCopiedStep] = useState<string | null>(null);
  const [expanded, setExpanded] = useState(!compact);

  const allDone = completedCount >= steps.length;
  const currentStep = steps[completedCount];

  const markDone = () => {
    if (completedCount < steps.length) {
      const next = completedCount + 1;
      setCompletedCount(next);
      if (next >= steps.length) {
        onAllStepsComplete?.();
      }
    }
  };

  const copyCode = async (code: string, stepId: string) => {
    await navigator.clipboard.writeText(code);
    setCopiedStep(stepId);
    window.setTimeout(() => setCopiedStep(null), 1500);
  };

  if (compact && allDone) {
    return (
      <section className="feedback-success rounded-xl p-4">
        <button
          type="button"
          onClick={() => setExpanded((e) => !e)}
          className="flex w-full items-center justify-between text-left"
        >
          <div className="flex items-center gap-2">
            <span className="flex h-6 w-6 items-center justify-center rounded-full bg-[var(--success-border)] text-xs text-white">
              ✓
            </span>
            <span className="feedback-success-heading text-sm">
              Setup complete ({steps.length} steps)
            </span>
          </div>
          <span className="text-xs text-muted">
            {expanded ? "Collapse" : "Review steps"}
          </span>
        </button>
        {expanded ? (
          <ul className="mt-3 space-y-1 border-t border-[var(--success-border)] pt-3">
            {steps.map((step, i) => (
              <li key={step.id} className="text-xs text-muted">
                {i + 1}. {step.title}{" "}
                <span className="text-subtle">({step.where})</span>
              </li>
            ))}
          </ul>
        ) : null}
      </section>
    );
  }

  return (
    <section className="learning-card rounded-2xl border border-[var(--border)] bg-[var(--panel)] shadow-sm">
      <div className="border-b border-[var(--border)] px-6 py-4">
        <p className="text-xs font-semibold uppercase tracking-widest text-[var(--accent)]">
          Build it in your app
        </p>
        <h2 className="mt-1 font-[family-name:var(--font-instrument-serif)] text-xl text-[var(--ink)]">
          Step-by-step setup
        </h2>
        <p className="mt-1 text-sm text-[var(--ink-muted)]">{intro}</p>
        <div className="mt-3 flex gap-1">
          {steps.map((step, i) => (
            <div
              key={step.id}
              className={`learn-step-dot h-1.5 flex-1 rounded-full transition-colors ${
                i < completedCount
                  ? "bg-emerald-500"
                  : i === completedCount
                    ? "bg-[var(--accent)]"
                    : "bg-[var(--border)]"
              }`}
              title={step.title}
            />
          ))}
        </div>
      </div>

      <div className="px-6 py-4">
        {steps.slice(0, completedCount).map((step, i) => (
          <div
            key={step.id}
            className="learn-step-done-row mb-2 flex items-center gap-3 rounded-lg px-4 py-2.5"
          >
            <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-[var(--success-border)] text-xs font-bold text-white">
              ✓
            </span>
            <div className="min-w-0 flex-1">
              <p className="feedback-success-heading text-sm font-medium">
                Step {i + 1}: {step.title}
              </p>
              <p className="truncate text-xs text-muted">{step.where}</p>
            </div>
          </div>
        ))}

        {currentStep && !allDone ? (
          <div className="learn-step-active rounded-xl border-2 border-[var(--accent)] bg-[var(--bg-elevated)] p-5">
            <div className="flex items-start gap-3">
              <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-[var(--accent)] text-sm font-bold text-white">
                {completedCount + 1}
              </span>
              <div className="min-w-0 flex-1">
                <h3 className="text-base font-semibold text-[var(--ink)]">
                  {currentStep.title}
                </h3>
                <p className="mt-2 text-sm leading-relaxed text-[var(--ink-muted)]">
                  {currentStep.instruction}
                </p>

                <div className="mt-3 inline-flex items-center gap-2 rounded-md bg-[var(--panel)] px-3 py-1.5">
                  <span className="text-[10px] font-semibold uppercase tracking-wide text-[var(--ink-muted)]">
                    File
                  </span>
                  <code className="font-[family-name:var(--font-jetbrains-mono)] text-xs text-[var(--accent)]">
                    {currentStep.where}
                  </code>
                </div>

                {currentStep.code ? (
                  <div className="mt-3 overflow-hidden rounded-xl border border-stone-700">
                    <div className="flex items-center justify-between bg-stone-800 px-4 py-2">
                      <span className="text-[10px] font-semibold uppercase tracking-wide text-stone-400">
                        Code
                      </span>
                      <button
                        type="button"
                        onClick={() =>
                          copyCode(currentStep.code!, currentStep.id)
                        }
                        className="rounded-md bg-white/10 px-3 py-1 text-xs text-stone-200 hover:bg-white/20"
                      >
                        {copiedStep === currentStep.id ? "Copied!" : "Copy"}
                      </button>
                    </div>
                    <pre className="panel-scroll max-h-64 overflow-x-auto bg-[var(--code-bg)] p-4 font-[family-name:var(--font-jetbrains-mono)] text-xs leading-relaxed text-stone-200">
                      {currentStep.code}
                    </pre>
                  </div>
                ) : null}

                {currentStep.tip ? (
                  <p className="mt-3 rounded-lg border border-[var(--accent-soft)] bg-[var(--accent-soft)]/30 px-3 py-2 text-xs text-[var(--ink)]">
                    💡 {currentStep.tip}
                  </p>
                ) : null}

                <button
                  type="button"
                  onClick={markDone}
                  className="mt-4 rounded-xl bg-[var(--accent)] px-5 py-2.5 text-sm font-semibold text-white transition hover:opacity-90"
                >
                  {completedCount < steps.length - 1
                    ? "Done — next step →"
                    : "Done — all steps complete ✓"}
                </button>
              </div>
            </div>
          </div>
        ) : null}

        {!allDone && onSkipToDemo ? (
          <button
            type="button"
            onClick={onSkipToDemo}
            className="mt-4 text-xs text-[var(--ink-muted)] underline hover:text-[var(--ink)]"
          >
            Skip setup steps →
          </button>
        ) : null}
      </div>
    </section>
  );
}
