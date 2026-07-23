"use client";

import { useEffect, useRef, useState } from "react";

import { CONCEPTS } from "@/lib/concepts";
import type { LearningPhase } from "@/lib/learning-progress";

type ConceptSearchProps = {
  onNavigate: (step: number, phase: LearningPhase) => void;
  onGoCapstone: () => void;
};

const PHASES: { id: LearningPhase; label: string }[] = [
  { id: "pre-quiz", label: "Pre-quiz" },
  { id: "learn", label: "Learn & demo" },
  { id: "exercise", label: "Exercise" },
  { id: "error-playground", label: "Debug" },
  { id: "post-quiz", label: "Post-quiz" },
  { id: "elaboration", label: "Reflect" },
];

export function ConceptSearch({ onNavigate, onGoCapstone }: ConceptSearchProps) {
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState("");
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    const handler = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key === "k") {
        e.preventDefault();
        setOpen(true);
      }
      if (e.key === "Escape") setOpen(false);
    };
    window.addEventListener("keydown", handler);
    return () => window.removeEventListener("keydown", handler);
  }, []);

  useEffect(() => {
    if (open) inputRef.current?.focus();
  }, [open]);

  const q = query.toLowerCase();
  const matches = CONCEPTS.filter(
    (c) =>
      c.title.toLowerCase().includes(q) ||
      c.id.replace("-", " ").includes(q),
  );

  return (
    <>
      <button
        type="button"
        onClick={() => setOpen(true)}
        className="flex items-center gap-2 rounded-lg border border-[var(--border)] bg-[var(--panel)] px-3 py-1.5 text-xs text-[var(--ink-muted)] hover:border-[var(--accent)]"
      >
        <span>🔍</span>
        <span className="hidden sm:inline">Jump to concept</span>
        <kbd className="hidden rounded bg-[var(--border)] px-1.5 py-0.5 font-mono text-[10px] sm:inline">
          ⌘K
        </kbd>
      </button>

      {open ? (
        <div
          className="fixed inset-0 z-50 flex items-start justify-center bg-black/40 p-4 pt-[15vh]"
          onClick={() => setOpen(false)}
        >
          <div
            className="w-full max-w-lg rounded-2xl border border-[var(--border)] bg-[var(--bg-elevated)] shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <input
              ref={inputRef}
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search concepts…"
              className="w-full border-b border-[var(--border)] bg-transparent px-4 py-3 text-sm outline-none"
            />
            <ul className="max-h-80 overflow-y-auto p-2">
              <li>
                <button
                  type="button"
                  onClick={() => {
                    onGoCapstone();
                    setOpen(false);
                  }}
                  className="flex w-full items-center gap-3 rounded-lg px-3 py-2 text-left text-sm hover:bg-[var(--accent-soft)]/40"
                >
                  <span>🏗</span>
                  <span>
                    <strong>Starter Kit & Capstone</strong>
                    <span className="block text-xs text-[var(--ink-muted)]">
                      Download runnable agent demo
                    </span>
                  </span>
                </button>
              </li>
              {matches.map((concept) => (
                <li key={concept.id} className="mt-1">
                  <p className="px-3 py-1 text-[10px] font-semibold uppercase text-[var(--ink-muted)]">
                    {concept.title}
                  </p>
                  {PHASES.map((phase) => (
                    <button
                      key={phase.id}
                      type="button"
                      onClick={() => {
                        onNavigate(concept.step, phase.id);
                        setOpen(false);
                        setQuery("");
                      }}
                      className="flex w-full items-center gap-2 rounded-lg px-3 py-2 text-left text-sm hover:bg-[var(--panel)]"
                    >
                      <span className="text-[var(--accent)]">→</span>
                      {phase.label}
                    </button>
                  ))}
                </li>
              ))}
            </ul>
          </div>
        </div>
      ) : null}
    </>
  );
}
