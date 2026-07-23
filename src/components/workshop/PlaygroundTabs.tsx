"use client";

import { useState } from "react";

import type { ConceptId } from "@/lib/concepts";
import { getConceptDiff, STARTER_KIT_PLAYGROUND_PATH } from "@/lib/concept-diffs";
import { getConceptCursorPrompts } from "@/lib/cursor-prompts";

type PlaygroundTabsProps = {
  conceptId: ConceptId;
};

type TabId = "problem" | "solution" | "diff" | "playground";

export function PlaygroundTabs({ conceptId }: PlaygroundTabsProps) {
  const diff = getConceptDiff(conceptId);
  const cursorPrompt = getConceptCursorPrompts(conceptId)[0];
  const [tab, setTab] = useState<TabId>("problem");

  const tabs: { id: TabId; label: string }[] = [
    { id: "problem", label: "Problem" },
    { id: "solution", label: "Solution" },
    { id: "diff", label: "Diff" },
    { id: "playground", label: "Playground" },
  ];

  return (
    <section className="rounded-xl border border-[var(--border)] bg-[var(--panel)] p-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h3 className="text-xs font-semibold uppercase tracking-wide text-[var(--ink-muted)]">
          Starter kit — problem / solution
        </h3>
        <div className="flex flex-wrap gap-1">
          {tabs.map((t) => (
            <button
              key={t.id}
              type="button"
              onClick={() => setTab(t.id)}
              className={`rounded-lg px-2.5 py-1 text-xs font-medium ${
                tab === t.id
                  ? "bg-[var(--accent)] text-white"
                  : "bg-[var(--bg-elevated)] text-[var(--ink-muted)]"
              }`}
            >
              {t.label}
            </button>
          ))}
        </div>
      </div>

      {tab === "problem" ? (
        <CodeBlock label={diff.problem.label} summary={diff.problem.summary} code={diff.problem.code} />
      ) : null}
      {tab === "solution" ? (
        <CodeBlock label={diff.solution.label} summary={diff.solution.summary} code={diff.solution.code} />
      ) : null}
      {tab === "diff" ? (
        <div className="mt-3">
          <p className="text-xs text-[var(--ink-muted)]">
            Changes for this concept in{" "}
            <code className="font-mono text-[var(--accent)]">{STARTER_KIT_PLAYGROUND_PATH}</code>
          </p>
          <ul className="mt-2 space-y-1">
            {diff.diffSummary.map((line) => (
              <li
                key={line}
                className="rounded-lg bg-[var(--success-bg)] px-3 py-1.5 font-[family-name:var(--font-jetbrains-mono)] text-xs text-[var(--success-text)]"
              >
                {line}
              </li>
            ))}
          </ul>
        </div>
      ) : null}
      {tab === "playground" ? (
        <div className="mt-3 space-y-3">
          <p className="text-sm text-[var(--ink-muted)]">
            Work in{" "}
            <code className="font-mono text-xs">{STARTER_KIT_PLAYGROUND_PATH}</code>{" "}
            — paste the Cursor prompt below to apply this concept.
          </p>
          {cursorPrompt ? (
            <div className="rounded-lg border border-[var(--border)] bg-[var(--bg-elevated)] p-3">
              <p className="text-xs font-medium text-[var(--ink)]">{cursorPrompt.label}</p>
              <pre className="panel-scroll mt-2 max-h-32 overflow-auto whitespace-pre-wrap font-[family-name:var(--font-jetbrains-mono)] text-[10px] text-stone-400">
                {cursorPrompt.prompt}
              </pre>
            </div>
          ) : null}
        </div>
      ) : null}
    </section>
  );
}

function CodeBlock({
  label,
  summary,
  code,
}: {
  label: string;
  summary: string;
  code: string;
}) {
  return (
    <div className="mt-3">
      <p className="text-sm font-medium text-[var(--ink)]">{label}</p>
      <p className="mt-0.5 text-xs text-[var(--ink-muted)]">{summary}</p>
      <pre className="panel-scroll mt-2 max-h-48 overflow-auto rounded-lg bg-[var(--code-bg)] p-3 font-[family-name:var(--font-jetbrains-mono)] text-xs leading-relaxed text-stone-300">
        {code}
      </pre>
    </div>
  );
}
