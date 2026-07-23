"use client";

import { useEffect, useState } from "react";

import { useOpenRouterKey } from "@/components/workshop/OpenRouterKeyContext";
import { isValidOpenRouterKey } from "@/lib/openrouter-key-storage";

type OpenRouterKeyPanelProps = {
  variant?: "compact" | "full";
  className?: string;
};

export function OpenRouterKeyPanel({
  variant = "compact",
  className = "",
}: OpenRouterKeyPanelProps) {
  const { apiKey, hasApiKey, maskedApiKey, hydrated, setApiKey, clearApiKey } =
    useOpenRouterKey();
  const [draft, setDraft] = useState("");
  const [showKey, setShowKey] = useState(false);
  const [saved, setSaved] = useState(false);

  useEffect(() => {
    if (!hydrated) return;
    setDraft(apiKey);
  }, [apiKey, hydrated]);

  const save = () => {
    setApiKey(draft);
    setSaved(true);
    window.setTimeout(() => setSaved(false), 1500);
  };

  const isFull = variant === "full";
  const draftValid = !draft.trim() || isValidOpenRouterKey(draft);

  return (
    <section
      className={`rounded-xl border border-[var(--border)] bg-[var(--panel)] ${
        isFull ? "p-5" : "px-3 py-2"
      } ${className}`}
    >
      <div className={`flex flex-wrap items-start justify-between gap-3 ${isFull ? "" : "items-center"}`}>
        <div className="min-w-0">
          <p
            className={`font-semibold uppercase tracking-wide text-[var(--accent)] ${
              isFull ? "text-xs" : "text-[10px]"
            }`}
          >
            OpenRouter API key
          </p>
          {isFull ? (
            <p className="mt-1 text-sm text-[var(--ink-muted)]">
              Your key stays in this browser&apos;s local storage — never in the
              repo or on a server. Get one free at{" "}
              <a
                href="https://openrouter.ai/keys"
                target="_blank"
                rel="noopener noreferrer"
                className="text-[var(--accent)] underline"
              >
                openrouter.ai/keys
              </a>
              .
            </p>
          ) : hasApiKey ? (
            <p className="mt-0.5 font-[family-name:var(--font-jetbrains-mono)] text-[10px] text-[var(--ink-muted)]">
              {maskedApiKey}
            </p>
          ) : (
            <p className="mt-0.5 text-[10px] text-[var(--warning-heading)]">
              Required for live demo &amp; AI feedback
            </p>
          )}
        </div>
        {hasApiKey && !isFull ? (
          <span className="badge-success rounded-full px-2 py-0.5 text-[10px] font-semibold">
            Saved
          </span>
        ) : null}
      </div>

      <div className={`flex flex-wrap gap-2 ${isFull ? "mt-4" : "mt-2"}`}>
        <div className="relative min-w-[220px] flex-1">
          <input
            type={showKey ? "text" : "password"}
            value={draft}
            onChange={(event) => setDraft(event.target.value)}
            placeholder="sk-or-v1-..."
            autoComplete="off"
            spellCheck={false}
            className={`w-full rounded-lg border bg-[var(--bg-elevated)] pr-16 text-[var(--ink)] outline-none focus:ring-2 focus:ring-[var(--accent)] ${
              isFull ? "px-3 py-2.5 text-sm" : "px-2.5 py-1.5 text-xs"
            } ${draftValid ? "border-[var(--border)]" : "border-[var(--warning-border)]"}`}
          />
          <button
            type="button"
            onClick={() => setShowKey((current) => !current)}
            className="absolute right-2 top-1/2 -translate-y-1/2 text-[10px] font-medium text-[var(--ink-muted)]"
          >
            {showKey ? "Hide" : "Show"}
          </button>
        </div>
        <button
          type="button"
          onClick={save}
          disabled={!draft.trim() || !isValidOpenRouterKey(draft)}
          className={`rounded-lg bg-[var(--accent)] font-semibold text-white disabled:opacity-40 ${
            isFull ? "px-4 py-2.5 text-sm" : "px-3 py-1.5 text-xs"
          }`}
        >
          {saved ? "Saved!" : "Save key"}
        </button>
        {hasApiKey ? (
          <button
            type="button"
            onClick={() => {
              clearApiKey();
              setDraft("");
            }}
            className={`rounded-lg border border-[var(--border)] text-[var(--ink-muted)] ${
              isFull ? "px-4 py-2.5 text-sm" : "px-3 py-1.5 text-xs"
            }`}
          >
            Clear
          </button>
        ) : null}
      </div>
      {!draftValid ? (
        <p className="mt-1 text-[10px] text-[var(--warning-heading)]">
          Keys usually start with <code className="font-mono">sk-or-v1-</code>
        </p>
      ) : null}
    </section>
  );
}
