"use client";

import { CONCEPTS } from "@/lib/concepts";
import type { LearningProgressState } from "@/lib/learning-progress";

import { BadgesDisplay } from "@/components/workshop/BadgesDisplay";
import { CapstoneSection } from "@/components/workshop/CapstoneSection";
import { CursorPromptsPanel } from "@/components/workshop/CursorPromptsPanel";
import { RunChecksPanel } from "@/components/workshop/RunChecksPanel";
import { ResourcesPanel } from "@/components/workshop/ResourcesPanel";
import { STARTER_KIT_CURSOR_PROMPTS } from "@/lib/cursor-prompts";

type CourseCompleteScreenProps = {
  progress: LearningProgressState;
  onRestart: () => void;
  onReviewConcept: (step: number) => void;
  onCapstoneDownloaded: () => void;
  onCapstoneVerified: () => void;
  onOpenStarterKit: () => void;
};

export function CourseCompleteScreen({
  progress,
  onRestart,
  onReviewConcept,
  onCapstoneDownloaded,
  onCapstoneVerified,
  onOpenStarterKit,
}: CourseCompleteScreenProps) {
  const completedCount = CONCEPTS.filter((c) => {
    const cp = progress.concepts[c.id];
    return (
      cp.preQuiz.completed &&
      cp.learn.completed &&
      cp.exercise.completed &&
      cp.postQuiz.completed
    );
  }).length;

  return (
    <div className="mx-auto max-w-3xl space-y-8 px-4 py-12">
      <div className="learning-card rounded-3xl border border-[var(--border)] bg-[var(--bg-elevated)] p-8 shadow-lg md:p-10">
        <div className="text-center">
          <div className="mx-auto flex h-24 w-24 items-center justify-center rounded-full bg-[var(--accent-soft)] text-4xl">
            🚀
          </div>
          <h1 className="mt-6 font-[family-name:var(--font-instrument-serif)] text-4xl text-[var(--ink)]">
            You&apos;re ready to build!
          </h1>
          <p className="mt-4 text-base text-[var(--ink-muted)]">
            Completed {completedCount}/{CONCEPTS.length} concepts. Download the
            starter kit below — copy, run, open in browser.
          </p>
        </div>

        <div className="mt-8">
          <BadgesDisplay progress={progress} />
        </div>

        <div className="mt-6 rounded-xl border border-[var(--border)] bg-[var(--panel)] p-5">
          <h2 className="text-sm font-semibold text-[var(--ink)]">
            Your agent stack
          </h2>
          <ol className="mt-3 space-y-2">
            {CONCEPTS.map((concept, index) => {
              const cp = progress.concepts[concept.id];
              const fullyDone =
                cp.preQuiz.completed &&
                cp.learn.completed &&
                cp.exercise.completed &&
                cp.postQuiz.completed;

              return (
                <li
                  key={concept.id}
                  className="flex items-center justify-between rounded-lg border border-[var(--border)] bg-[var(--bg-elevated)] px-4 py-2"
                >
                  <span className="flex items-center gap-3 text-sm text-[var(--ink)]">
                    <span
                      className={`flex h-6 w-6 items-center justify-center rounded-full text-xs font-bold ${
                        fullyDone
                          ? "badge-success"
                          : "border border-[var(--border)] text-muted"
                      }`}
                    >
                      {fullyDone ? "✓" : index + 1}
                    </span>
                    {concept.title}
                  </span>
                  <button
                    type="button"
                    onClick={() => onReviewConcept(concept.step)}
                    className="text-xs text-[var(--accent)] hover:underline"
                  >
                    Review
                  </button>
                </li>
              );
            })}
          </ol>
        </div>

        <div className="mt-6 flex flex-wrap gap-3">
          <button
            type="button"
            onClick={() => onReviewConcept(1)}
            className="rounded-xl border border-[var(--border)] px-5 py-3 text-sm text-[var(--ink-muted)]"
          >
            Review from start
          </button>
          <button
            type="button"
            onClick={onRestart}
            className="rounded-xl border border-[var(--border)] px-5 py-3 text-sm text-[var(--ink-muted)]"
          >
            Reset progress
          </button>
        </div>
      </div>

      <CursorPromptsPanel prompts={STARTER_KIT_CURSOR_PROMPTS} />

      <div className="flex justify-center">
        <button
          type="button"
          onClick={onOpenStarterKit}
          className="rounded-xl border border-[var(--accent)] bg-[var(--accent-soft)]/30 px-6 py-3 text-sm font-semibold text-[var(--accent)]"
        >
          Open starter kit guide (stay in workshop)
        </button>
      </div>

      <RunChecksPanel
        onVerified={onCapstoneVerified}
        compact
      />

      {!progress.capstoneVerified ? (
        <p className="text-center text-sm text-[var(--warning-heading)]">
          Run all starter kit checks above to earn the verified Agent Architect badge.
        </p>
      ) : (
        <p className="text-center text-sm text-[var(--success-heading)]">
          ✓ Starter kit verified — you built a working agent end-to-end.
        </p>
      )}

      <CapstoneSection
        onDownloaded={() => {
          onCapstoneDownloaded();
        }}
      />

      <ResourcesPanel />
    </div>
  );
}
