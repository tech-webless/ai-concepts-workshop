"use client";

import type { ConceptId } from "@/lib/concepts";
import { CONCEPTS } from "@/lib/concepts";
import { getLearningContent } from "@/lib/learning-content";
import type { ConceptProgress } from "@/lib/learning-progress";
import { learningGain } from "@/lib/learning-progress";

type ConceptCompleteCardProps = {
  conceptId: ConceptId;
  step: number;
  progress: ConceptProgress;
  onNextConcept: () => void;
  onReview: () => void;
  isLast: boolean;
};

export function ConceptCompleteCard({
  conceptId,
  step,
  progress,
  onNextConcept,
  onReview,
  isLast,
}: ConceptCompleteCardProps) {
  const content = getLearningContent(conceptId);
  const concept = CONCEPTS.find((c) => c.id === conceptId)!;

  const gain = learningGain(
    progress.preQuiz.score,
    progress.postQuiz.score,
    progress.preQuiz.maxScore,
    progress.postQuiz.maxScore,
  );

  return (
    <section className="learning-card rounded-2xl border border-[var(--border)] bg-[var(--panel)] p-6 shadow-sm">
      <div className="text-center">
        <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-[var(--accent-soft)] text-2xl">
          🎉
        </div>
        <h2 className="mt-4 font-[family-name:var(--font-instrument-serif)] text-2xl text-[var(--ink)]">
          {concept.title} complete!
        </h2>
        <p className="mt-2 text-sm text-[var(--ink-muted)]">
          Step {step} of {CONCEPTS.length} — {content.realWorldUse}
        </p>
      </div>

      {gain ? (
        <div className="mt-6 rounded-xl border border-[var(--border)] bg-[var(--bg-elevated)] p-4">
          <p className="text-xs font-semibold uppercase text-[var(--accent)]">
            Learning gain
          </p>
          <div className="mt-2 flex items-center justify-center gap-4 text-sm">
            <span className="text-[var(--ink-muted)]">
              Pre: {gain.prePct}%
            </span>
            <span className="text-[var(--accent)]">→</span>
            <span className="font-semibold text-[var(--ink)]">
              Post: {gain.postPct}%
            </span>
            <span
              className={`rounded-full px-2 py-0.5 text-xs font-semibold ${
                gain.delta >= 0 ? "badge-success" : "badge-warning"
              }`}
            >
              {gain.delta >= 0 ? "+" : ""}
              {gain.delta}%
            </span>
          </div>
        </div>
      ) : null}

      <div className="mt-6 grid gap-3 sm:grid-cols-4">
        {[
          { label: "Pre-quiz", done: progress.preQuiz, icon: "?" },
          { label: "Learn", done: progress.learn, icon: "📖" },
          { label: "Exercise", done: progress.exercise, icon: "🛠" },
          { label: "Post-quiz", done: progress.postQuiz, icon: "✓" },
        ].map((phase) => (
          <div
            key={phase.label}
            className="rounded-xl border border-[var(--border)] bg-[var(--bg-elevated)] p-3 text-center"
          >
            <span className="text-lg">{phase.icon}</span>
            <p className="mt-1 text-xs font-medium text-[var(--ink)]">
              {phase.label}
            </p>
            <p className="text-[10px] text-[var(--ink-muted)]">
              {phase.done.skipped
                ? "Skipped"
                : phase.done.completed
                  ? "Done"
                  : "—"}
            </p>
          </div>
        ))}
      </div>

      <div className="mt-6 rounded-xl border border-[var(--border)] bg-[var(--bg-elevated)] p-4">
        <p className="text-xs font-semibold uppercase text-[var(--accent)]">
          Remember
        </p>
        <p className="mt-1 text-sm text-[var(--ink)]">{content.buildYourAgent}</p>
      </div>

      <div className="mt-6 flex flex-wrap gap-3">
        <button
          type="button"
          onClick={onNextConcept}
          className="flex-1 rounded-xl bg-[var(--accent)] px-5 py-3 text-sm font-semibold text-white sm:flex-none"
        >
          {isLast ? "Finish course →" : "Next concept →"}
        </button>
        <button
          type="button"
          onClick={onReview}
          className="rounded-xl border border-[var(--border)] px-5 py-3 text-sm text-[var(--ink-muted)]"
        >
          Review demo
        </button>
      </div>
    </section>
  );
}
