"use client";

import { CONCEPTS } from "@/lib/concepts";
import { OpenRouterKeyPanel } from "@/components/workshop/OpenRouterKeyPanel";
import { useOpenRouterKey } from "@/components/workshop/OpenRouterKeyContext";

type WelcomeScreenProps = {
  onStart: () => void;
};

export function WelcomeScreen({ onStart }: WelcomeScreenProps) {
  const { hasApiKey, hydrated } = useOpenRouterKey();

  return (
    <div className="flex min-h-screen items-center justify-center px-4 py-12">
      <div className="learning-card max-w-2xl rounded-3xl border border-[var(--border)] bg-[var(--bg-elevated)] p-8 shadow-lg md:p-12">
        <p className="text-sm font-semibold uppercase tracking-widest text-[var(--accent)]">
          New developer onboarding
        </p>
        <h1 className="mt-3 font-[family-name:var(--font-instrument-serif)] text-4xl leading-tight text-[var(--ink)] md:text-5xl">
          Build your first AI agent
        </h1>
        <p className="mt-4 text-base leading-relaxed text-[var(--ink-muted)]">
          Welcome to the AI Concepts Workshop — an interactive learning platform
          designed for developers joining the team. You&apos;ll master every
          building block through quizzes, live demos, and hands-on exercises.
        </p>

        <div className="mt-8 grid gap-3 sm:grid-cols-2">
          {[
            { icon: "?", label: "Pre-quiz", desc: "See what you already know" },
            { icon: "📖", label: "Learn & demo", desc: "Interactive chat + code" },
            { icon: "🛠", label: "Exercise", desc: "Hands-on practice" },
            { icon: "✓", label: "Post-quiz", desc: "Confirm you got it" },
          ].map((item) => (
            <div
              key={item.label}
              className="rounded-xl border border-[var(--border)] bg-[var(--panel)] p-4"
            >
              <span className="text-xl">{item.icon}</span>
              <p className="mt-2 text-sm font-semibold text-[var(--ink)]">
                {item.label}
              </p>
              <p className="text-xs text-[var(--ink-muted)]">{item.desc}</p>
            </div>
          ))}
        </div>

        <div className="mt-8 rounded-xl border border-[var(--accent-soft)] bg-[var(--accent-soft)]/20 p-4">
          <p className="text-sm text-[var(--ink)]">
            <strong>{CONCEPTS.length} concepts</strong> — from OpenRouter to
            observability. By the end, you&apos;ll have everything you need to
            ship your own agent. You can skip any section, but we recommend
            completing each one.
          </p>
        </div>

        <div className="mt-6">
          <OpenRouterKeyPanel variant="full" />
        </div>

        <button
          type="button"
          onClick={onStart}
          disabled={!hydrated || !hasApiKey}
          className="mt-8 w-full rounded-xl bg-[var(--accent)] px-6 py-4 text-base font-semibold text-white transition hover:opacity-90 disabled:opacity-40"
        >
          {hasApiKey ? "Start learning →" : "Save your API key to start →"}
        </button>
      </div>
    </div>
  );
}
