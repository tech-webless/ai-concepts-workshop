"use client";

import type { ConceptId } from "@/lib/concepts";
import { getLearningContent } from "@/lib/learning-content";

type ConceptIntroCardProps = {
  conceptId: ConceptId;
  onContinue: () => void;
};

export function ConceptIntroCard({
  conceptId,
  onContinue,
}: ConceptIntroCardProps) {
  const content = getLearningContent(conceptId);

  return (
    <section className="learning-card rounded-2xl border border-[var(--border)] bg-[var(--panel)] p-6 shadow-sm">
      <p className="text-xs font-semibold uppercase tracking-widest text-[var(--accent)]">
        {content.subtitle}
      </p>
      <h2 className="mt-2 font-[family-name:var(--font-instrument-serif)] text-2xl text-[var(--ink)]">
        What you&apos;ll learn
      </h2>
      <p className="mt-3 text-sm leading-relaxed text-[var(--ink-muted)]">
        {content.whyItMatters}
      </p>

      <div className="mt-5 grid gap-4 sm:grid-cols-2">
        <div className="rounded-xl border border-[var(--border)] bg-[var(--bg-elevated)] p-4">
          <h3 className="text-xs font-semibold uppercase tracking-wide text-[var(--ink-muted)]">
            Objectives
          </h3>
          <ul className="mt-2 space-y-2">
            {content.objectives.map((obj) => (
              <li
                key={obj}
                className="flex gap-2 text-sm text-[var(--ink)]"
              >
                <span className="text-[var(--accent)]">→</span>
                {obj}
              </li>
            ))}
          </ul>
        </div>
        <div className="rounded-xl border border-[var(--border)] bg-[var(--bg-elevated)] p-4">
          <h3 className="text-xs font-semibold uppercase tracking-wide text-[var(--ink-muted)]">
            Key takeaways
          </h3>
          <ul className="mt-2 space-y-2">
            {content.keyTakeaways.map((item) => (
              <li
                key={item}
                className="flex gap-2 text-sm text-[var(--ink)]"
              >
                <span className="text-[var(--success)]">✓</span>
                {item}
              </li>
            ))}
          </ul>
        </div>
      </div>

      <div className="mt-5 rounded-xl border border-[var(--accent-soft)] bg-[var(--accent-soft)]/30 p-4">
        <p className="text-xs font-semibold uppercase tracking-wide text-[var(--accent)]">
          Build your agent
        </p>
        <p className="mt-1 text-sm text-[var(--ink)]">{content.buildYourAgent}</p>
      </div>

      <button
        type="button"
        onClick={onContinue}
        className="mt-5 w-full rounded-xl bg-[var(--accent)] px-4 py-3 text-sm font-semibold text-white transition hover:opacity-90 sm:w-auto"
      >
        Start interactive demo →
      </button>
    </section>
  );
}
