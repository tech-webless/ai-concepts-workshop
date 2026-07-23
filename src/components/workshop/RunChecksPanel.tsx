"use client";

import { useState } from "react";

import {
  allChecksPassed,
  runStarterKitVerification,
  STARTER_KIT_CHECKS,
  type VerifyResult,
} from "@/lib/verification";

type RunChecksPanelProps = {
  onVerified?: () => void;
  compact?: boolean;
};

export function RunChecksPanel({ onVerified, compact }: RunChecksPanelProps) {
  const [running, setRunning] = useState(false);
  const [results, setResults] = useState<VerifyResult[] | null>(null);

  const run = async () => {
    setRunning(true);
    try {
      const res = await runStarterKitVerification();
      setResults(res);
      if (allChecksPassed(res)) {
        onVerified?.();
      }
    } finally {
      setRunning(false);
    }
  };

  return (
    <section
      className={`rounded-xl border border-[var(--border)] bg-[var(--panel)] ${compact ? "p-4" : "p-6"}`}
    >
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <h3 className="text-sm font-semibold text-[var(--ink)]">
            Verify starter kit
          </h3>
          <p className="mt-1 text-xs text-[var(--ink-muted)]">
            Run automated checks against{" "}
            <code className="font-mono">localhost:3456</code> — start with{" "}
            <code className="font-mono">npm start</code> in agent-starter-kit.
          </p>
        </div>
        <button
          type="button"
          onClick={run}
          disabled={running}
          className="shrink-0 rounded-lg bg-[var(--accent)] px-4 py-2 text-sm font-semibold text-white disabled:opacity-50"
        >
          {running ? "Running…" : "Run checks"}
        </button>
      </div>

      <ul className="mt-4 space-y-2">
        {STARTER_KIT_CHECKS.map((check) => {
          const result = results?.find((r) => r.id === check.id);
          return (
            <li
              key={check.id}
              className="flex items-center justify-between gap-3 rounded-lg border border-[var(--border)] bg-[var(--bg-elevated)] px-3 py-2"
            >
              <div>
                <p className="text-sm font-medium text-[var(--ink)]">
                  {check.label}
                </p>
                <p className="text-[10px] text-[var(--ink-muted)]">
                  {check.description}
                </p>
              </div>
              <span className="text-sm">
                {result === undefined
                  ? "—"
                  : result.passed
                    ? "✅"
                    : "❌"}
              </span>
            </li>
          );
        })}
      </ul>

      {results ? (
        <p
          className={`mt-3 text-sm ${
            allChecksPassed(results)
              ? "text-[var(--success-heading)]"
              : "text-[var(--warning-heading)]"
          }`}
        >
          {allChecksPassed(results)
            ? "All checks passed — starter kit is working end-to-end!"
            : "Some checks failed. See details below or use Cursor prompts to fix server.js."}
        </p>
      ) : null}

      {results?.some((r) => !r.passed) ? (
        <ul className="mt-2 space-y-1 text-xs text-[var(--ink-muted)]">
          {results
            .filter((r) => !r.passed)
            .map((r) => (
              <li key={r.id}>
                <strong>{r.id}:</strong> {r.detail}
              </li>
            ))}
        </ul>
      ) : null}
    </section>
  );
}
