"use client";

import { useState } from "react";

import type { ConceptId } from "@/lib/concepts";
import {
  checkExercise,
  createEmptyExerciseState,
  getExercise,
  type ExerciseState,
} from "@/lib/exercises";

type ExercisePanelProps = {
  conceptId: ConceptId;
  onComplete: () => void;
  onSkip: () => void;
};

export function ExercisePanel({
  conceptId,
  onComplete,
  onSkip,
}: ExercisePanelProps) {
  const exercise = getExercise(conceptId);
  const [state, setState] = useState<ExerciseState>(createEmptyExerciseState());
  const [showHint, setShowHint] = useState(false);
  const [hintLevel, setHintLevel] = useState(0);
  const [showSolution, setShowSolution] = useState(false);
  const [solved, setSolved] = useState(false);
  const [attempts, setAttempts] = useState(0);

  const check = () => {
    setAttempts((a) => a + 1);
    if (checkExercise(exercise, state)) {
      setSolved(true);
    }
  };

  const reset = () => {
    setState(createEmptyExerciseState());
    setSolved(false);
  };

  return (
    <section className="learning-card rounded-2xl border border-[var(--border)] bg-[var(--panel)] shadow-sm">
      <div className="border-b border-[var(--border)] px-6 py-4">
        <div className="flex items-start justify-between gap-4">
          <div>
            <p className="text-xs font-semibold uppercase tracking-widest text-[var(--accent)]">
              Hands-on exercise
            </p>
            <h2 className="mt-1 font-[family-name:var(--font-instrument-serif)] text-xl text-[var(--ink)]">
              {exercise.title}
            </h2>
            <p className="mt-1 text-sm text-[var(--ink-muted)]">
              {exercise.instruction}
            </p>
          </div>
          <button
            type="button"
            onClick={onSkip}
            className="shrink-0 text-xs text-[var(--ink-muted)] underline hover:text-[var(--ink)]"
          >
            Skip
          </button>
        </div>
      </div>

      <div className="px-6 py-5">
        {exercise.type === "match" && exercise.matchPairs ? (
          <MatchExercise
            pairs={exercise.matchPairs}
            state={state}
            solved={solved}
            onUpdate={setState}
          />
        ) : null}

        {exercise.type === "order" && exercise.orderSteps ? (
          <OrderExercise
            steps={exercise.orderSteps}
            selection={state.orderSelection ?? []}
            solved={solved}
            correctOrder={exercise.correctOrder ?? []}
            onSelect={(id) => {
              setState((prev) => {
                const current = prev.orderSelection ?? [];
                if (current.includes(id)) {
                  return {
                    ...prev,
                    orderSelection: current.filter((s) => s !== id),
                  };
                }
                return { ...prev, orderSelection: [...current, id] };
              });
            }}
            onReset={() =>
              setState((prev) => ({ ...prev, orderSelection: [] }))
            }
          />
        ) : null}

        {exercise.type === "spot_bug" && exercise.spotBugOptions ? (
          <SpotBugExercise
            options={exercise.spotBugOptions}
            selected={state.spotBugIndex}
            revealed={attempts > 0}
            onSelect={(index) =>
              setState((prev) => ({ ...prev, spotBugIndex: index }))
            }
          />
        ) : null}

        {exercise.type === "fill_blank" && exercise.fillBlank ? (
          <FillBlankExercise
            fillBlank={exercise.fillBlank}
            selected={state.fillBlankChoice}
            revealed={attempts > 0}
            onSelect={(index) =>
              setState((prev) => ({ ...prev, fillBlankChoice: index }))
            }
          />
        ) : null}

        {solved ? (
          <div className="feedback-success mt-5 rounded-xl p-4">
            <p className="text-sm font-semibold">
              ✓ {exercise.successMessage}
            </p>
            <button
              type="button"
              onClick={onComplete}
              className="mt-3 rounded-xl bg-[var(--accent)] px-5 py-2.5 text-sm font-semibold text-white"
            >
              Continue to debug challenge →
            </button>
          </div>
        ) : (
          <div className="mt-5 flex flex-wrap gap-3">
            <button
              type="button"
              onClick={check}
              className="rounded-xl bg-[var(--accent)] px-5 py-2.5 text-sm font-semibold text-white"
            >
              Check answer
            </button>
            <button
              type="button"
              onClick={() => {
                if (showSolution) {
                  setShowSolution(false);
                  return;
                }
                if (hintLevel < (exercise.hints?.length ?? 1) - 1) {
                  setHintLevel((h) => h + 1);
                  setShowHint(true);
                } else if (exercise.solution) {
                  setShowSolution(true);
                } else {
                  setShowHint((h) => !h);
                }
              }}
              className="rounded-xl border border-[var(--border)] px-4 py-2.5 text-sm text-[var(--ink-muted)]"
            >
              {showSolution
                ? "Hide solution"
                : hintLevel >= (exercise.hints?.length ?? 1) - 1 && exercise.solution
                  ? "Show solution"
                  : showHint
                    ? `More hints (${hintLevel + 1}/${exercise.hints?.length ?? 1})`
                    : "Need a hint?"}
            </button>
            {(state.orderSelection?.length ?? 0) > 0 ? (
              <button
                type="button"
                onClick={reset}
                className="rounded-xl border border-[var(--border)] px-4 py-2.5 text-sm text-[var(--ink-muted)]"
              >
                Reset
              </button>
            ) : null}
          </div>
        )}

        {showHint && !solved && !showSolution ? (
          <div className="mt-3 space-y-2">
            {(exercise.hints ?? [exercise.hint])
              .slice(0, hintLevel + 1)
              .map((hint, i) => (
                <p
                  key={hint}
                  className="feedback-warning rounded-lg px-3 py-2 text-sm"
                >
                  💡 Hint {i + 1}: {hint}
                </p>
              ))}
          </div>
        ) : null}

        {showSolution && exercise.solution && !solved ? (
          <div className="mt-3 rounded-lg border border-[var(--border)] bg-[var(--bg-elevated)] px-3 py-2">
            <p className="text-xs font-semibold uppercase text-[var(--accent)]">
              Solution
            </p>
            <p className="mt-1 text-sm text-body">{exercise.solution}</p>
          </div>
        ) : null}

        {showHint && !solved && !exercise.hints ? (
          <p className="mt-3 text-sm italic text-[var(--ink-muted)]">
            💡 {exercise.hint}
          </p>
        ) : null}

        {attempts > 0 && !solved ? (
          <p className="feedback-warning mt-3 rounded-lg px-3 py-2 text-sm">
            Not quite — try again or use the hint.
          </p>
        ) : null}
      </div>
    </section>
  );
}

function MatchExercise({
  pairs,
  state,
  solved,
  onUpdate,
}: {
  pairs: { term: string; definition: string }[];
  state: ExerciseState;
  solved: boolean;
  onUpdate: (state: ExerciseState) => void;
}) {
  const terms = pairs.map((p) => p.term);
  const definitions = pairs.map((p) => p.definition);
  const matched = state.matchedPairs ?? {};

  const selectTerm = (term: string) => {
    if (matched[term]) return;
    onUpdate({ ...state, selectedTerm: term });
  };

  const selectDefinition = (definition: string) => {
    if (!state.selectedTerm) return;
    const alreadyUsed = Object.values(matched).includes(definition);
    if (alreadyUsed) return;
    onUpdate({
      ...state,
      matchedPairs: { ...matched, [state.selectedTerm]: definition },
      selectedTerm: undefined,
    });
  };

  return (
    <div className="grid gap-4 sm:grid-cols-2">
      <div className="space-y-2">
        <p className="text-xs font-semibold uppercase text-[var(--ink-muted)]">
          Terms
        </p>
        {terms.map((term) => {
          const isMatched = !!matched[term];
          const isSelected = state.selectedTerm === term;
          return (
            <button
              key={term}
              type="button"
              disabled={isMatched || solved}
              onClick={() => selectTerm(term)}
              className={`exercise-chip w-full rounded-lg border px-3 py-2 text-left text-sm ${
                isMatched
                  ? "feedback-success opacity-90"
                  : isSelected
                    ? "border-[var(--accent)] bg-[var(--accent-soft)] text-body"
                    : "border-[var(--border)] bg-[var(--bg-elevated)] text-body"
              }`}
            >
              {term}
            </button>
          );
        })}
      </div>
      <div className="space-y-2">
        <p className="text-xs font-semibold uppercase text-[var(--ink-muted)]">
          Definitions
        </p>
        {definitions.map((def) => {
          const isUsed = Object.values(matched).includes(def);
          return (
            <button
              key={def}
              type="button"
              disabled={isUsed || solved || !state.selectedTerm}
              onClick={() => selectDefinition(def)}
              className={`exercise-chip w-full rounded-lg border px-3 py-2 text-left text-sm ${
                isUsed
                  ? "feedback-success opacity-90"
                  : "border-[var(--border)] bg-[var(--bg-elevated)] text-body hover:border-[var(--accent)]"
              }`}
            >
              {def}
            </button>
          );
        })}
      </div>
    </div>
  );
}

function OrderExercise({
  steps,
  selection,
  solved,
  correctOrder,
  onSelect,
  onReset,
}: {
  steps: { id: string; label: string }[];
  selection: string[];
  solved: boolean;
  correctOrder: string[];
  onSelect: (id: string) => void;
  onReset: () => void;
}) {
  const orderNum = (id: string) => {
    const index = selection.indexOf(id);
    return index >= 0 ? index + 1 : null;
  };

  return (
    <div>
      <p className="mb-3 text-xs text-[var(--ink-muted)]">
        Your order:{" "}
        {selection.length === 0
          ? "Click items below in sequence"
          : selection
              .map((id) => steps.find((s) => s.id === id)?.label)
              .join(" → ")}
      </p>
      <div className="space-y-2">
        {steps.map((step) => {
          const num = orderNum(step.id);
          const isCorrectPos =
            solved &&
            num !== null &&
            correctOrder[num - 1] === step.id;
          return (
            <button
              key={step.id}
              type="button"
              disabled={solved}
              onClick={() => onSelect(step.id)}
              className={`exercise-chip flex w-full items-center gap-3 rounded-lg border px-4 py-3 text-left text-sm ${
                num
                  ? "border-[var(--accent)] bg-[var(--accent-soft)]/30"
                  : "border-[var(--border)] bg-[var(--bg-elevated)]"
              } ${isCorrectPos ? "ring-2 ring-emerald-400" : ""}`}
            >
              <span
                className={`flex h-7 w-7 shrink-0 items-center justify-center rounded-full text-xs font-bold ${
                  num ? "bg-[var(--accent)] text-white" : "bg-[var(--border)]"
                }`}
              >
                {num ?? "·"}
              </span>
              {step.label}
            </button>
          );
        })}
      </div>
      {selection.length > 0 && !solved ? (
        <button
          type="button"
          onClick={onReset}
          className="mt-3 text-xs text-[var(--ink-muted)] underline"
        >
          Clear order
        </button>
      ) : null}
    </div>
  );
}

function SpotBugExercise({
  options,
  selected,
  revealed,
  onSelect,
}: {
  options: { line: string; isBug: boolean }[];
  selected?: number;
  revealed: boolean;
  onSelect: (index: number) => void;
}) {
  return (
    <pre className="space-y-1 rounded-xl bg-[var(--code-bg)] p-4 font-[family-name:var(--font-jetbrains-mono)] text-xs leading-relaxed">
      {options.map((opt, index) => {
        let style = "text-stone-300";
        if (revealed && opt.isBug) style = "text-red-400 font-semibold";
        if (revealed && index === selected && !opt.isBug)
          style = "text-amber-400";
        return (
          <button
            key={opt.line}
            type="button"
            disabled={revealed}
            onClick={() => onSelect(index)}
            className={`block w-full rounded px-2 py-1 text-left transition hover:bg-white/5 ${
              selected === index ? "bg-white/10 ring-1 ring-[var(--accent)]" : ""
            } ${style}`}
          >
            <span className="mr-3 text-stone-500">{index + 1}.</span>
            {opt.line}
          </button>
        );
      })}
    </pre>
  );
}

function FillBlankExercise({
  fillBlank,
  selected,
  revealed,
  onSelect,
}: {
  fillBlank: {
    code: string;
    options: string[];
    correctIndex: number;
  };
  selected?: number;
  revealed: boolean;
  onSelect: (index: number) => void;
}) {
  const codeDisplay = fillBlank.code.replace(
    "___BLANK___",
    selected !== undefined
      ? fillBlank.options[selected]
      : "________",
  );

  return (
    <div>
      <pre className="rounded-xl bg-[var(--code-bg)] p-4 font-[family-name:var(--font-jetbrains-mono)] text-xs leading-relaxed text-stone-200">
        {codeDisplay}
      </pre>
      <div className="mt-4 flex flex-wrap gap-2">
        {fillBlank.options.map((opt, index) => (
          <button
            key={opt}
            type="button"
            disabled={revealed}
            onClick={() => onSelect(index)}
            className={`rounded-lg border px-4 py-2 font-[family-name:var(--font-jetbrains-mono)] text-sm ${
              selected === index
                ? "border-[var(--accent)] bg-[var(--accent-soft)]/40"
                : "border-[var(--border)] bg-[var(--bg-elevated)]"
            } ${
              revealed && index === fillBlank.correctIndex
                ? "ring-2 ring-emerald-400"
                : ""
            }`}
          >
            {opt}
          </button>
        ))}
      </div>
    </div>
  );
}
