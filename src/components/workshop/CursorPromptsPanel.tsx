"use client";

import { useState } from "react";

import type { CursorPrompt } from "@/lib/cursor-prompts";

type CursorPromptsPanelProps = {
  title?: string;
  prompts: CursorPrompt[];
  compact?: boolean;
};

export function CursorPromptsPanel({
  title = "Use with Cursor (copy & paste)",
  prompts,
  compact,
}: CursorPromptsPanelProps) {
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [openId, setOpenId] = useState<string | null>(
    prompts.length === 1 ? prompts[0]?.id ?? null : null,
  );

  const copy = async (prompt: CursorPrompt) => {
    await navigator.clipboard.writeText(prompt.prompt);
    setCopiedId(prompt.id);
    window.setTimeout(() => setCopiedId(null), 1500);
  };

  if (prompts.length === 0) return null;

  return (
    <section
      className={`rounded-xl border border-[var(--border)] bg-[var(--panel)] ${compact ? "p-3" : "p-4"}`}
    >
      <h3 className="text-xs font-semibold uppercase tracking-wide text-[var(--ink-muted)]">
        {title}
      </h3>
      <p className="mt-1 text-xs text-[var(--ink-muted)]">
        Paste into Cursor, Copilot, or any AI code editor — agent builds it for you.
      </p>
      <ul className="mt-3 space-y-2">
        {prompts.map((item) => (
          <li
            key={item.id}
            className="rounded-lg border border-[var(--border)] bg-[var(--bg-elevated)]"
          >
            <button
              type="button"
              onClick={() =>
                setOpenId((current) => (current === item.id ? null : item.id))
              }
              className="flex w-full items-center justify-between gap-2 px-3 py-2 text-left"
            >
              <span className="text-sm font-medium text-[var(--ink)]">
                {item.label}
              </span>
              <span className="text-xs text-[var(--ink-muted)]">
                {openId === item.id ? "▲" : "▼"}
              </span>
            </button>
            {openId === item.id ? (
              <div className="border-t border-[var(--border)] px-3 py-3">
                <p className="text-[10px] uppercase text-[var(--accent)]">
                  When: {item.when}
                </p>
                <pre className="panel-scroll mt-2 max-h-40 overflow-auto whitespace-pre-wrap rounded-lg bg-[var(--code-bg)] p-3 font-[family-name:var(--font-jetbrains-mono)] text-xs leading-relaxed text-stone-300">
                  {item.prompt}
                </pre>
                <button
                  type="button"
                  onClick={() => copy(item)}
                  className="mt-2 rounded-lg bg-[var(--accent)] px-3 py-1.5 text-xs font-semibold text-white"
                >
                  {copiedId === item.id ? "Copied!" : "Copy prompt"}
                </button>
              </div>
            ) : null}
          </li>
        ))}
      </ul>
    </section>
  );
}
