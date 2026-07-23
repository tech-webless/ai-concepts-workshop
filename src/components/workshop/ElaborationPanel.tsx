"use client";

import { useState } from "react";

import { useOpenRouterKey } from "@/components/workshop/OpenRouterKeyContext";
import type { ConceptId } from "@/lib/concepts";
import type { ElaborationEvaluation } from "@/lib/elaboration-eval";
import { evaluateElaborationClient } from "@/lib/elaboration-client";
import { getElaboration } from "@/lib/elaboration";

type ElaborationPanelProps = {
  conceptId: ConceptId;
  initialValue?: string;
  onComplete: (text: string) => void;
  onSkip?: () => void;
};

type Step = "write" | "feedback" | "break";

export function ElaborationPanel({
  conceptId,
  initialValue = "",
  onComplete,
  onSkip,
}: ElaborationPanelProps) {
  const prompt = getElaboration(conceptId);
  const { apiKey, hasApiKey } = useOpenRouterKey();
  const [text, setText] = useState(initialValue);
  const [step, setStep] = useState<Step>("write");
  const [loading, setLoading] = useState(false);
  const [evaluation, setEvaluation] = useState<ElaborationEvaluation | null>(
    null,
  );
  const [error, setError] = useState<string | null>(null);

  const submit = async () => {
    if (text.trim().length < 10) return;
    if (!hasApiKey) {
      setError("Add your OpenRouter API key above to get AI feedback.");
      return;
    }
    setLoading(true);
    setError(null);

    try {
      const result = await evaluateElaborationClient(apiKey, {
        conceptId,
        question: prompt.question,
        learnerAnswer: text.trim(),
        idealAnswer: prompt.idealAnswer,
        recap: prompt.recap,
      });
      setEvaluation(result);
      setStep("feedback");
    } catch {
      setError("Could not evaluate — check your API key or try again.");
    } finally {
      setLoading(false);
    }
  };

  const finish = () => {
    onComplete(text.trim());
  };

  if (step === "break") {
    return (
      <section className="learning-card rounded-2xl border border-[var(--border)] bg-[var(--panel)] p-6 shadow-sm">
        <div className="text-center">
          <p className="text-3xl">☕</p>
          <h2 className="mt-3 font-[family-name:var(--font-instrument-serif)] text-xl text-[var(--ink)]">
            {prompt.breakMessage}
          </h2>
          <p className="mt-3 rounded-xl border border-[var(--border)] bg-[var(--bg-elevated)] px-4 py-3 text-sm text-body">
            <strong>Recap:</strong> {prompt.recap}
          </p>
        </div>
        <button
          type="button"
          onClick={finish}
          className="mt-6 w-full rounded-xl bg-[var(--accent)] px-4 py-3 text-sm font-semibold text-white"
        >
          Continue →
        </button>
      </section>
    );
  }

  if (step === "feedback" && evaluation) {
    return (
      <section className="learning-card rounded-2xl border border-[var(--border)] bg-[var(--panel)] p-6 shadow-sm">
        <p className="text-xs font-semibold uppercase tracking-widest text-[var(--accent)]">
          AI feedback on your answer
        </p>

        <div className="mt-4 flex items-center gap-4">
          <div
            className={`inline-flex shrink-0 items-center justify-center rounded-full px-4 py-2.5 text-base font-bold tabular-nums leading-none ${
              evaluation.passed ? "score-ring-pass" : "score-ring-review"
            }`}
          >
            {evaluation.score}/5
          </div>
          <div>
            <p className="font-semibold text-body">
              {evaluation.passed ? "Solid reflection" : "Review recommended"}
            </p>
            <p className="text-sm text-muted">{evaluation.feedback}</p>
          </div>
        </div>

        {evaluation.strengths.length > 0 ? (
          <div className="feedback-success mt-4 rounded-xl px-4 py-3">
            <p className="feedback-success-heading text-xs uppercase">
              What you got right
            </p>
            <ul className="mt-1 list-inside list-disc text-sm">
              {evaluation.strengths.map((s) => (
                <li key={s}>{s}</li>
              ))}
            </ul>
          </div>
        ) : null}

        {evaluation.gaps.length > 0 ? (
          <div className="feedback-warning mt-3 rounded-xl px-4 py-3">
            <p className="feedback-warning-heading text-xs uppercase">
              Gaps to review
            </p>
            <ul className="mt-1 list-inside list-disc text-sm">
              {evaluation.gaps.map((g) => (
                <li key={g}>{g}</li>
              ))}
            </ul>
          </div>
        ) : null}

        <div className="mt-4 rounded-xl border border-[var(--border)] bg-[var(--bg-elevated)] px-4 py-3">
          <p className="text-xs font-semibold uppercase text-[var(--accent)]">
            Model answer
          </p>
          <p className="mt-1 text-sm text-body">{evaluation.modelAnswer}</p>
        </div>

        <div className="mt-4 rounded-xl border border-[var(--border)] bg-[var(--bg-elevated)] px-4 py-3">
          <p className="text-xs font-semibold uppercase text-muted">Your answer</p>
          <p className="mt-1 text-sm text-body">{text.trim()}</p>
        </div>

        <div className="mt-5 flex flex-wrap gap-3">
          <button
            type="button"
            onClick={() => setStep("break")}
            className="rounded-xl bg-[var(--accent)] px-5 py-2.5 text-sm font-semibold text-white"
          >
            Take a break →
          </button>
          {!evaluation.passed ? (
            <button
              type="button"
              onClick={() => setStep("write")}
              className="rounded-xl border border-[var(--border)] px-4 py-2.5 text-sm text-muted"
            >
              Revise answer
            </button>
          ) : null}
        </div>
      </section>
    );
  }

  return (
    <section className="learning-card rounded-2xl border border-[var(--border)] bg-[var(--panel)] p-6 shadow-sm">
      <p className="text-xs font-semibold uppercase tracking-widest text-[var(--accent)]">
        Reflect — write it in your own words
      </p>
      <h2 className="mt-2 font-[family-name:var(--font-instrument-serif)] text-xl text-[var(--ink)]">
        {prompt.question}
      </h2>
      <p className="mt-1 text-xs text-muted">
        AI will evaluate your answer and show the ideal response.
      </p>
      <textarea
        value={text}
        onChange={(e) => setText(e.target.value)}
        placeholder={prompt.placeholder}
        rows={4}
        disabled={loading}
        className="mt-4 w-full rounded-xl border border-[var(--border)] bg-[var(--bg-elevated)] px-4 py-3 text-sm text-body outline-none focus:ring-2 focus:ring-[var(--accent)] disabled:opacity-60"
      />
      <p className="mt-1 text-[10px] text-muted">Minimum 10 characters.</p>
      {error ? (
        <p className="feedback-error mt-2 rounded-lg px-3 py-2 text-sm">{error}</p>
      ) : null}
      <div className="mt-4 flex flex-wrap gap-3">
        <button
          type="button"
          onClick={submit}
          disabled={text.trim().length < 10 || loading}
          className="rounded-xl bg-[var(--accent)] px-5 py-2.5 text-sm font-semibold text-white disabled:opacity-40"
        >
          {loading ? "Evaluating…" : "Submit for AI feedback →"}
        </button>
        {onSkip ? (
          <button
            type="button"
            onClick={onSkip}
            disabled={loading}
            className="rounded-xl border border-[var(--border)] px-4 py-2.5 text-sm text-muted"
          >
            Skip
          </button>
        ) : null}
      </div>
    </section>
  );
}
