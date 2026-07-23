"use client";

import { useState } from "react";

import type { ConceptId } from "@/lib/concepts";
import { getErrorChallenge } from "@/lib/error-playground";

type ErrorPlaygroundPanelProps = {
  conceptId: ConceptId;
  onComplete: () => void;
  onSkip: () => void;
  alreadyDone?: boolean;
};

export function ErrorPlaygroundPanel({
  conceptId,
  onComplete,
  onSkip,
  alreadyDone,
}: ErrorPlaygroundPanelProps) {
  const challenge = getErrorChallenge(conceptId);
  const [selected, setSelected] = useState<number | null>(null);
  const [revealed, setRevealed] = useState(alreadyDone ?? false);
  const [solved, setSolved] = useState(alreadyDone ?? false);

  const check = () => {
    if (selected === null) return;
    setRevealed(true);
    const line = challenge.lines[selected];
    if (line?.isBug) {
      setSolved(true);
    }
  };

  return (
    <section className="learning-card rounded-2xl border border-[var(--border)] bg-[var(--panel)] shadow-sm">
      <div className="border-b border-[var(--border)] px-6 py-4">
        <div className="flex items-start justify-between gap-4">
          <div>
            <p className="text-xs font-semibold uppercase tracking-widest text-[var(--accent)]">
              🐛 Error playground
            </p>
            <h2 className="mt-1 font-[family-name:var(--font-instrument-serif)] text-xl text-[var(--ink)]">
              {challenge.title}
            </h2>
            <p className="mt-1 text-sm text-[var(--ink-muted)]">
              {challenge.scenario}
            </p>
          </div>
          {!solved ? (
            <button
              type="button"
              onClick={onSkip}
              className="shrink-0 text-xs text-[var(--ink-muted)] underline"
            >
              Skip
            </button>
          ) : null}
        </div>
      </div>

      <div className="px-6 py-5">
        <p className="mb-3 text-xs font-semibold uppercase text-[var(--ink-muted)]">
          Click the buggy line
        </p>
        <pre className="rounded-xl bg-[var(--code-bg)] p-4 font-[family-name:var(--font-jetbrains-mono)] text-xs leading-relaxed">
          {challenge.lines.map((line, index) => {
            let cls = "text-stone-300";
            if (revealed && line.isBug) cls = "quiz-option-correct rounded px-2 py-1 !text-emerald-900";
            if (revealed && selected === index && !line.isBug)
              cls = "quiz-option-wrong rounded px-2 py-1 !text-red-900";
            if (selected === index && !revealed) cls = "bg-white/10 text-white rounded px-2 py-1 ring-1 ring-[var(--accent)]";

            return (
              <button
                key={index}
                type="button"
                disabled={revealed && solved}
                onClick={() => setSelected(index)}
                className={`mb-1 block w-full text-left ${cls}`}
              >
                <span className="mr-3 text-stone-500">{index + 1}.</span>
                {line.text}
              </button>
            );
          })}
        </pre>

        {revealed ? (
          <div
            className={`mt-4 rounded-xl p-4 ${
              solved ? "feedback-success" : "feedback-warning"
            }`}
          >
            <p className="text-xs font-semibold uppercase">
              {solved ? "Correct!" : "Not quite"}
            </p>
            <p className="mt-1 text-sm">{challenge.explanation}</p>
            {selected !== null && challenge.lines[selected]?.fix ? (
              <p className="mt-2 text-sm font-semibold">
                Fix: {challenge.lines[selected].fix}
              </p>
            ) : null}
          </div>
        ) : null}

        <div className="mt-4 flex gap-3">
          {!solved ? (
            <button
              type="button"
              onClick={check}
              disabled={selected === null}
              className="rounded-xl bg-[var(--accent)] px-5 py-2.5 text-sm font-semibold text-white disabled:opacity-40"
            >
              Check my answer
            </button>
          ) : (
            <button
              type="button"
              onClick={onComplete}
              className="rounded-xl bg-[var(--accent)] px-5 py-2.5 text-sm font-semibold text-white"
            >
              Continue →
            </button>
          )}
        </div>
      </div>
    </section>
  );
}
