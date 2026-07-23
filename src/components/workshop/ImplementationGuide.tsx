"use client";

import { useState } from "react";

import type { ConceptId } from "@/lib/concepts";
import { getImplementationGuide } from "@/lib/implementation-guides";

type ImplementationGuideProps = {
  conceptId: ConceptId;
};

export function ImplementationGuide({ conceptId }: ImplementationGuideProps) {
  const guide = getImplementationGuide(conceptId);
  const [copiedCode, setCopiedCode] = useState(false);
  const [copiedQuestion, setCopiedQuestion] = useState<number | null>(null);

  const copyCode = async () => {
    await navigator.clipboard.writeText(guide.code);
    setCopiedCode(true);
    window.setTimeout(() => setCopiedCode(false), 1500);
  };

  const copyQuestion = async (question: string, index: number) => {
    await navigator.clipboard.writeText(question);
    setCopiedQuestion(index);
    window.setTimeout(() => setCopiedQuestion(null), 1500);
  };

  return (
    <section className="rounded-2xl border border-[var(--border)] bg-[var(--panel)] shadow-sm">
      <div className="flex items-center justify-between border-b border-[var(--border)] px-5 py-3">
        <h3 className="text-sm font-semibold text-[var(--ink)]">
          How to implement
        </h3>
        <button
          type="button"
          onClick={copyCode}
          className="rounded-md bg-[var(--accent-soft)] px-2.5 py-1 text-xs font-medium text-[var(--accent)]"
        >
          {copiedCode ? "Copied!" : "Copy code"}
        </button>
      </div>

      <div className="px-5 py-4">
        <p className="text-sm text-[var(--ink-muted)]">{guide.tip}</p>

        <pre className="panel-scroll mt-3 max-h-56 overflow-auto rounded-xl bg-[var(--code-bg)] p-4 text-xs leading-relaxed text-stone-200">
          <code>{guide.code}</code>
        </pre>

        {guide.link ? (
          <a
            href={guide.link.href}
            target="_blank"
            rel="noopener noreferrer"
            className="mt-3 inline-block text-xs font-medium text-[var(--accent)] hover:underline"
          >
            {guide.link.label} →
          </a>
        ) : null}
      </div>

      <div className="border-t border-[var(--border)] px-5 py-4">
        <h4 className="text-xs font-semibold uppercase tracking-wide text-[var(--ink-muted)]">
          Try asking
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
                onClick={() => copyQuestion(question, index)}
                className="shrink-0 rounded-md bg-[var(--accent-soft)] px-2 py-1 text-[10px] font-medium text-[var(--accent)]"
              >
                {copiedQuestion === index ? "Copied!" : "Copy"}
              </button>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
