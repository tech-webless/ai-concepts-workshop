"use client";

import { CONCEPTS } from "@/lib/concepts";

type ConceptStepBarProps = {
  currentStep: number;
  onSelectStep: (step: number) => void;
};

export function ConceptStepBar({ currentStep, onSelectStep }: ConceptStepBarProps) {
  return (
    <nav
      aria-label="Course concepts"
      className="flex gap-1 overflow-x-auto pb-1"
    >
      {CONCEPTS.map((concept) => {
        const active = concept.step === currentStep;
        return (
          <button
            key={concept.id}
            type="button"
            onClick={() => onSelectStep(concept.step)}
            title={concept.title}
            className={`shrink-0 rounded-lg px-2.5 py-1.5 text-xs font-medium transition ${
              active
                ? "bg-[var(--accent)] text-white shadow-sm"
                : "bg-[var(--panel)] text-[var(--ink-muted)] hover:bg-[var(--accent-soft)]/40 hover:text-[var(--ink)]"
            }`}
          >
            <span className="font-semibold">{concept.step}</span>
            <span className="ml-1 hidden md:inline">{concept.title}</span>
          </button>
        );
      })}
    </nav>
  );
}
