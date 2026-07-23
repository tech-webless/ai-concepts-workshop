"use client";

import { useWorkshop } from "@/components/workshop/WorkshopContext";

export function ObservabilityPanel() {
  const { liveData } = useWorkshop();
  const trace = liveData.observability;
  const evaluation = liveData.evaluation;

  return (
    <section className="space-y-4">
      <div className="rounded-2xl border border-[var(--border)] bg-[var(--panel)] p-4 shadow-sm">
        <h3 className="text-sm font-semibold text-[var(--ink)]">Arize trace</h3>
        {trace ? (
          <div className="mt-3 space-y-2 text-xs">
            <p className="font-[family-name:var(--font-jetbrains-mono)] text-[var(--ink-muted)]">
              {trace.traceId}
            </p>
            {trace.spans.map((span, index) => (
              <div
                key={span.id}
                className="flex items-center justify-between rounded-md bg-[var(--bg-elevated)] px-2 py-1"
              >
                <span>
                  {index + 1}. {span.name}
                </span>
                <span className="text-[var(--success)]">
                  {span.durationMs ? `${span.durationMs}ms` : span.status}
                </span>
              </div>
            ))}
            {trace.tokenUsage ? (
              <p className="text-[var(--ink-muted)]">
                {trace.tokenUsage.input} in / {trace.tokenUsage.output} out tokens
              </p>
            ) : null}
          </div>
        ) : (
          <p className="mt-2 text-xs text-[var(--ink-muted)]">
            Send a message to capture a trace.
          </p>
        )}
      </div>

      <div className="rounded-2xl border border-[var(--border)] bg-[var(--panel)] p-4 shadow-sm">
        <h3 className="text-sm font-semibold text-[var(--ink)]">Evaluation</h3>
        {evaluation ? (
          <div className="mt-3 space-y-2 text-xs">
            <Score label="Accuracy" value={evaluation.accuracy} />
            <Score label="Tool correctness" value={evaluation.toolCorrectness} />
            <Score label="Hallucination risk" value={evaluation.hallucinationRisk} invert />
            <Score label="Quality" value={evaluation.responseQuality} />
            <p className="pt-2 text-[var(--ink-muted)]">{evaluation.summary}</p>
          </div>
        ) : (
          <p className="mt-2 text-xs text-[var(--ink-muted)]">
            Scores appear after the assistant responds.
          </p>
        )}
      </div>
    </section>
  );
}

function Score({
  label,
  value,
  invert = false,
}: {
  label: string;
  value: number;
  invert?: boolean;
}) {
  const percent = Math.round(value * 100);
  const good = invert ? percent < 30 : percent > 70;

  return (
    <div className="flex items-center justify-between rounded-md bg-[var(--bg-elevated)] px-2 py-1">
      <span className="text-[var(--ink-muted)]">{label}</span>
      <span
        className={
          good ? "font-semibold text-[var(--success-heading)]" : "font-semibold text-[var(--ink)]"
        }
      >
        {percent}%
      </span>
    </div>
  );
}
