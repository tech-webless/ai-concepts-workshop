"use client";

import { useState } from "react";

import type { ConceptId } from "@/lib/concepts";
import { getConceptSnippet } from "@/lib/concept-snippets";

type StarterSnippetCardProps = {
  conceptId: ConceptId;
};

export function StarterSnippetCard({ conceptId }: StarterSnippetCardProps) {
  const snippet = getConceptSnippet(conceptId);
  const [copied, setCopied] = useState(false);

  const copy = async () => {
    await navigator.clipboard.writeText(snippet.code);
    setCopied(true);
    window.setTimeout(() => setCopied(false), 1500);
  };

  return (
    <section className="rounded-xl border border-[var(--border)] bg-[var(--panel)] shadow-sm">
      <div className="flex items-center justify-between border-b border-[var(--border)] px-4 py-3">
        <div>
          <p className="text-[10px] font-semibold uppercase tracking-wide text-[var(--accent)]">
            Copy into your app
          </p>
          <p className="text-xs text-[var(--ink-muted)]">{snippet.description}</p>
        </div>
        <button
          type="button"
          onClick={copy}
          className="shrink-0 rounded-lg bg-[var(--accent)] px-3 py-1.5 text-xs font-semibold text-white"
        >
          {copied ? "Copied!" : "Copy all"}
        </button>
      </div>
      <div className="px-4 py-2">
        <code className="font-[family-name:var(--font-jetbrains-mono)] text-[10px] text-[var(--accent)]">
          {snippet.filename}
        </code>
      </div>
      <pre className="panel-scroll mx-4 mb-4 max-h-48 overflow-auto rounded-xl bg-[var(--code-bg)] p-4 font-[family-name:var(--font-jetbrains-mono)] text-xs leading-relaxed text-stone-200">
        {snippet.code}
      </pre>
    </section>
  );
}
