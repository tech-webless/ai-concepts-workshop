"use client";

import { useState } from "react";

import { useWorkshop } from "@/components/workshop/WorkshopContext";
import type { ConceptId } from "@/lib/concepts";
import { getConceptSnippet } from "@/lib/concept-snippets";
import { getImplementationGuide } from "@/lib/implementation-guides";

type ImplementPanelProps = {
  conceptId: ConceptId;
};

export function ImplementPanel({ conceptId }: ImplementPanelProps) {
  const guide = getImplementationGuide(conceptId);
  const snippet = getConceptSnippet(conceptId);
  const { queueDemoMessage } = useWorkshop();
  const [copiedCode, setCopiedCode] = useState(false);

  const copyCode = async () => {
    await navigator.clipboard.writeText(guide.code);
    setCopiedCode(true);
    window.setTimeout(() => setCopiedCode(false), 1500);
  };

  const copyQuestion = async (question: string) => {
    queueDemoMessage(question);
  };

  return (
    <section className="rounded-2xl border border-[var(--border)] bg-[var(--panel)] shadow-sm">
      <div className="flex flex-wrap items-start justify-between gap-3 border-b border-[var(--border)] px-5 py-4">
        <div>
          <p className="text-[10px] font-semibold uppercase tracking-wide text-[var(--accent)]">
            Copy into your app
          </p>
          <h3 className="text-sm font-semibold text-[var(--ink)]">
            How to implement
          </h3>
          <p className="mt-1 text-sm text-[var(--ink-muted)]">{guide.tip}</p>
        </div>
        <button
          type="button"
          onClick={copyCode}
          className="shrink-0 rounded-lg bg-[var(--accent)] px-3 py-1.5 text-xs font-semibold text-white"
        >
          {copiedCode ? "Copied!" : "Copy code"}
        </button>
      </div>

      <div className="px-5 py-3">
        <code className="font-[family-name:var(--font-jetbrains-mono)] text-xs text-[var(--accent)]">
          {snippet.filename}
        </code>
      </div>

      <div className="mx-5 overflow-hidden rounded-xl border border-stone-700">
        <pre className="panel-scroll max-h-52 overflow-x-auto bg-[var(--code-bg)] p-4 font-[family-name:var(--font-jetbrains-mono)] text-xs leading-relaxed text-stone-200">
          <code>{guide.code}</code>
        </pre>
      </div>

      {guide.link ? (
        <div className="px-5 pt-3">
          <a
            href={guide.link.href}
            target="_blank"
            rel="noopener noreferrer"
            className="text-xs font-medium text-[var(--accent)] hover:underline"
          >
            {guide.link.label} →
          </a>
        </div>
      ) : null}

      <div className="border-t border-[var(--border)] px-5 py-4">
        <h4 className="text-xs font-semibold uppercase tracking-wide text-[var(--ink-muted)]">
          Try in the live demo →
        </h4>
        <div className="mt-2 space-y-2">
          {guide.demoQuestions.map((question, index) => (
            <div
              key={question}
              className="flex items-center justify-between gap-2 rounded-lg border border-[var(--border)] bg-[var(--bg-elevated)] px-3 py-2"
            >
              <p className="text-sm text-[var(--ink)]">{question}</p>
              <button
                type="button"
                onClick={() => copyQuestion(question)}
                className="shrink-0 rounded-md bg-[var(--accent)] px-2 py-1 text-[10px] font-medium text-white"
              >
                Try in demo →
              </button>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
