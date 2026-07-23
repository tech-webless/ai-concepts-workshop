"use client";

import type { LearningPhase } from "@/lib/learning-progress";

const PHASES: { id: LearningPhase; label: string; icon: string }[] = [
  { id: "pre-quiz", label: "Pre-quiz", icon: "?" },
  { id: "learn", label: "Learn", icon: "📖" },
  { id: "exercise", label: "Exercise", icon: "🛠" },
  { id: "error-playground", label: "Debug", icon: "🐛" },
  { id: "post-quiz", label: "Post-quiz", icon: "✓" },
  { id: "elaboration", label: "Reflect", icon: "✍️" },
];

type LearningPhaseStepperProps = {
  currentPhase: LearningPhase;
  onPhaseClick?: (phase: LearningPhase) => void;
  completedPhases: Set<LearningPhase>;
  skippedPhases: Set<LearningPhase>;
};

export function LearningPhaseStepper({
  currentPhase,
  onPhaseClick,
  completedPhases,
  skippedPhases,
}: LearningPhaseStepperProps) {
  const currentIndex = PHASES.findIndex((p) => p.id === currentPhase);

  return (
    <nav aria-label="Learning phases" className="learning-stepper">
      <ol className="flex flex-wrap items-center gap-1 sm:gap-2">
        {PHASES.map((phase, index) => {
          const isActive = phase.id === currentPhase;
          const isDone = completedPhases.has(phase.id);
          const isSkipped = skippedPhases.has(phase.id);
          const isPast = currentIndex > index;

          return (
            <li key={phase.id} className="flex items-center gap-1 sm:gap-2">
              {index > 0 ? (
                <span
                  className={`hidden h-px w-3 sm:block sm:w-6 ${
                    isPast || isDone
                      ? "bg-[var(--accent)]"
                      : "bg-[var(--border)]"
                  }`}
                />
              ) : null}
              <button
                type="button"
                onClick={() => onPhaseClick?.(phase.id)}
                className={`learning-step flex items-center gap-1 rounded-full px-2 py-1.5 text-xs font-medium transition sm:px-2.5 ${
                  isActive
                    ? "learning-step-active"
                    : isDone
                      ? "learning-step-done"
                      : isSkipped
                        ? "learning-step-skipped"
                        : "learning-step-pending"
                }`}
              >
                <span className="text-sm">{phase.icon}</span>
                <span className="hidden md:inline">{phase.label}</span>
                {isDone ? <span className="text-[10px]">✓</span> : null}
                {isSkipped ? <span className="text-[10px] opacity-60">↷</span> : null}
              </button>
            </li>
          );
        })}
      </ol>
    </nav>
  );
}

export function ProgressBar({ percent }: { percent: number }) {
  return (
    <div className="w-full">
      <div className="mb-1 flex justify-between text-[10px] text-[var(--ink-muted)]">
        <span>Course progress</span>
        <span>{percent}%</span>
      </div>
      <div className="h-2 overflow-hidden rounded-full bg-[var(--border)]">
        <div
          className="progress-fill h-full rounded-full bg-[var(--accent)] transition-all duration-500"
          style={{ width: `${percent}%` }}
        />
      </div>
    </div>
  );
}
