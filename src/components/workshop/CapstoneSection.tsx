"use client";

import { useState } from "react";

import {
  CAPSTONE_CHECKLIST,
  STARTER_KIT_FILES,
  STARTER_KIT_QUICK_START,
  starterKitFileUrl,
} from "@/lib/starter-kit";

type CapstoneSectionProps = {
  onDownloaded: () => void;
  demoHref?: string;
};

export function CapstoneSection({ onDownloaded, demoHref = "http://localhost:3456/" }: CapstoneSectionProps) {
  const [copiedFile, setCopiedFile] = useState<string | null>(null);
  const [checked, setChecked] = useState<Set<number>>(new Set());

  const copyFile = async (path: string, name: string) => {
    try {
      const res = await fetch(path);
      if (!res.ok) {
        throw new Error(`Failed to load ${name}`);
      }
      const text = await res.text();
      await navigator.clipboard.writeText(text);
      setCopiedFile(name);
      window.setTimeout(() => setCopiedFile(null), 1500);
    } catch {
      window.open(path, "_blank");
    }
  };

  const downloadAll = () => {
    onDownloaded();
    window.open(starterKitFileUrl("README.md"), "_blank");
  };

  const toggleCheck = (i: number) => {
    setChecked((prev) => {
      const next = new Set(prev);
      if (next.has(i)) next.delete(i);
      else next.add(i);
      return next;
    });
  };

  return (
    <div className="space-y-6">
      <section className="learning-card rounded-2xl border-2 border-[var(--accent)] bg-[var(--panel)] p-6 shadow-sm">
        <p className="text-xs font-semibold uppercase tracking-widest text-[var(--accent)]">
          Capstone — Build your agent
        </p>
        <h2 className="mt-2 font-[family-name:var(--font-instrument-serif)] text-2xl text-[var(--ink)]">
          Runnable starter kit
        </h2>
        <p className="mt-2 text-sm text-[var(--ink-muted)]">
          Everything from the workshop in one folder: OpenRouter, system prompt,
          guardrails, weather tool, tracing — plus an HTML chat UI. Copy, run,
          open in browser.
        </p>

        <div className="mt-4 rounded-xl bg-[var(--code-bg)] p-4 font-[family-name:var(--font-jetbrains-mono)] text-xs leading-relaxed text-stone-300">
          <pre>{STARTER_KIT_QUICK_START}</pre>
        </div>

        <div className="mt-4 flex flex-wrap gap-3">
          <a
            href={demoHref}
            target="_blank"
            rel="noopener noreferrer"
            onClick={onDownloaded}
            className="rounded-xl bg-[var(--accent)] px-5 py-3 text-sm font-semibold text-white"
          >
            Run live demo (port 3456) →
          </a>
          <button
            type="button"
            onClick={downloadAll}
            className="rounded-xl border border-[var(--border)] px-5 py-3 text-sm font-medium text-[var(--ink)]"
          >
            Mark as downloaded 🏗
          </button>
        </div>
      </section>

      <section className="rounded-2xl border border-[var(--border)] bg-[var(--panel)] p-6">
        <h3 className="text-sm font-semibold text-[var(--ink)]">
          Copy each file
        </h3>
        <p className="mt-1 text-xs text-[var(--ink-muted)]">
          Copy each file below into your project
        </p>
        <ul className="mt-4 space-y-2">
          {STARTER_KIT_FILES.map((file) => (
            <li
              key={file.name}
              className="flex items-center justify-between rounded-lg border border-[var(--border)] bg-[var(--bg-elevated)] px-4 py-3"
            >
              <div>
                <p className="font-[family-name:var(--font-jetbrains-mono)] text-sm text-[var(--ink)]">
                  {file.name}
                </p>
                <p className="text-xs text-[var(--ink-muted)]">
                  {file.description}
                </p>
              </div>
              <div className="flex gap-2">
                <button
                  type="button"
                  onClick={() => copyFile(file.path, file.name)}
                  className="rounded-lg bg-[var(--accent-soft)] px-3 py-1 text-xs font-medium text-[var(--accent)]"
                >
                  {copiedFile === file.name ? "Copied!" : "Copy"}
                </button>
                <a
                  href={file.path}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="rounded-lg border border-[var(--border)] px-3 py-1 text-xs text-[var(--ink-muted)]"
                >
                  View
                </a>
              </div>
            </li>
          ))}
        </ul>
      </section>

      <section className="rounded-2xl border border-[var(--border)] bg-[var(--panel)] p-6">
        <h3 className="text-sm font-semibold text-[var(--ink)]">
          Agent stack checklist
        </h3>
        <p className="mt-1 text-xs text-[var(--ink-muted)]">
          Every item is implemented in server.js — click to track your review
        </p>
        <ul className="mt-4 space-y-2">
          {CAPSTONE_CHECKLIST.map((item, i) => (
            <li key={item.concept}>
              <button
                type="button"
                onClick={() => toggleCheck(i)}
                className={`flex w-full items-start gap-3 rounded-lg border px-4 py-3 text-left text-sm transition ${
                  checked.has(i)
                    ? "feedback-success"
                    : "border-[var(--border)] bg-[var(--bg-elevated)] text-body"
                }`}
              >
                <span
                  className={`flex h-5 w-5 shrink-0 items-center justify-center rounded-full text-xs ${
                    checked.has(i)
                      ? "bg-[var(--success-border)] text-white"
                      : "border border-[var(--border)] text-muted"
                  }`}
                >
                  {checked.has(i) ? "✓" : ""}
                </span>
                <span>
                  <strong>{item.concept}</strong>
                  <span className="mt-0.5 block text-xs text-[var(--ink-muted)]">
                    {item.item}
                  </span>
                </span>
              </button>
            </li>
          ))}
        </ul>
      </section>
    </div>
  );
}
