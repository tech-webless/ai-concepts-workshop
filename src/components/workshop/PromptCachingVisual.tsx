"use client";

import type { CacheStats } from "@/components/workshop/WorkshopContext";

type PromptCachingVisualProps = {
  cache?: CacheStats | null;
};

export function PromptCachingVisual({ cache }: PromptCachingVisualProps) {
  const isSecondRequest = (cache?.requestNumber ?? 0) > 1;
  const cachedTokens = cache?.cachedTokens ?? 0;
  const freshTokens = cache?.freshTokens ?? 30;

  return (
    <section className="rounded-2xl border border-[var(--border)] bg-[var(--panel)] p-5 shadow-sm">
      <h3 className="text-sm font-semibold text-[var(--ink)]">
        How prompt caching works
      </h3>

      {/* Step 1: Text → Tokens */}
      <div className="mt-4">
        <p className="text-xs font-semibold uppercase tracking-wide text-[var(--accent)]">
          Step 1 · Text becomes tokens (not whole words)
        </p>
        <div className="mt-2 flex flex-wrap items-center gap-2">
          {["The", "history", "of", "AI", "is", "fascinating"].map((word, index) => (
            <div key={word} className="flex items-center gap-1">
              <span className="rounded-md border border-[var(--border)] bg-[var(--bg-elevated)] px-2 py-1 text-xs text-[var(--ink)]">
                {word}
              </span>
              <span className="text-[var(--ink-muted)]">→</span>
              <span className="rounded-md bg-[var(--code-bg)] px-2 py-1 font-[family-name:var(--font-jetbrains-mono)] text-[10px] text-stone-300">
                {["792", "3923", "16", "15592", "16", "8123"][index]}
              </span>
            </div>
          ))}
        </div>
        <p className="mt-2 text-xs text-[var(--ink-muted)]">
          ~1,000 words ≈ 1,200–1,500 tokens. Token IDs are cheap — the expensive
          part is running them through the model.
        </p>
      </div>

      {/* Step 2: Request comparison */}
      <div className="mt-6 grid gap-4 md:grid-cols-2">
        <RequestDiagram
          title="Request #1 — first message"
          subtitle="Everything is computed (slow, full cost)"
          active={!isSecondRequest}
          segments={[
            { label: "System prompt", width: 35, type: "computed" },
            { label: "History", width: 0, type: "computed" },
            { label: "Your message", width: 15, type: "computed" },
          ]}
          footer="Provider stores computed states for system prompt + history"
        />
        <RequestDiagram
          title="Request #2 — follow-up message"
          subtitle="Prefix reused from cache (fast, cheaper)"
          active={isSecondRequest}
          segments={[
            { label: "System prompt", width: 35, type: "cached" },
            { label: "Previous chat", width: 40, type: "cached" },
            { label: "New message", width: 10, type: "fresh" },
          ]}
          footer={
            isSecondRequest
              ? `${cachedTokens.toLocaleString()} cached + ${freshTokens} fresh tokens`
              : "Send a second message to see this light up"
          }
        />
      </div>

      {/* Analogy */}
      <div className="mt-6 rounded-xl border border-[var(--border)] bg-[var(--bg-elevated)] p-4">
        <p className="text-xs font-semibold uppercase tracking-wide text-[var(--ink-muted)]">
          Simple analogy
        </p>
        <div className="mt-3 grid gap-3 md:grid-cols-2">
          <AnalogyCard
            emoji="📖"
            title="Without cache"
            text="Re-read the entire textbook every time you ask a new question."
            muted
          />
          <AnalogyCard
            emoji="⚡"
            title="With cache"
            text="Textbook already read — only process the new question at the end."
            highlight={isSecondRequest}
          />
        </div>
      </div>

      {/* What's NOT cached */}
      <div className="mt-4 rounded-lg border border-dashed border-[var(--border)] px-3 py-2 text-xs text-[var(--ink-muted)]">
        <strong className="text-[var(--ink)]">Not cached:</strong> word → number
        lookup (tokenization).{" "}
        <strong className="text-[var(--ink)]">Cached:</strong> the expensive neural
        network computation on unchanged prefix text.
      </div>
    </section>
  );
}

function RequestDiagram({
  title,
  subtitle,
  segments,
  footer,
  active,
}: {
  title: string;
  subtitle: string;
  segments: Array<{ label: string; width: number; type: "computed" | "cached" | "fresh" }>;
  footer: string;
  active: boolean;
}) {
  return (
    <div
      className={`rounded-xl border p-4 transition-all ${
        active
          ? "border-[var(--accent)] bg-[var(--accent-soft)]/30"
          : "border-[var(--border)] bg-[var(--bg-elevated)] opacity-80"
      }`}
    >
      <p className="text-sm font-semibold text-[var(--ink)]">{title}</p>
      <p className="text-xs text-[var(--ink-muted)]">{subtitle}</p>

      <div className="mt-3 flex h-8 w-full overflow-hidden rounded-lg border border-[var(--border)]">
        {segments.map((segment) =>
          segment.width > 0 ? (
            <div
              key={segment.label}
              style={{ width: `${segment.width}%` }}
              className={`flex items-center justify-center text-[9px] font-semibold uppercase tracking-wide ${
                segment.type === "cached"
                  ? "bg-emerald-600 text-white"
                  : segment.type === "fresh"
                    ? "bg-[var(--accent)] text-white"
                    : "bg-amber-500 text-white"
              }`}
              title={segment.label}
            >
              {segment.width > 12 ? segment.label.split(" ")[0] : ""}
            </div>
          ) : null,
        )}
      </div>

      <div className="mt-2 flex flex-wrap gap-3 text-[10px] text-[var(--ink-muted)]">
        <Legend color="bg-amber-500" label="Computed" />
        <Legend color="bg-emerald-600" label="Cached" />
        <Legend color="bg-[var(--accent)]" label="Fresh only" />
      </div>

      <p className="mt-2 text-xs text-[var(--ink-muted)]">{footer}</p>
    </div>
  );
}

function Legend({ color, label }: { color: string; label: string }) {
  return (
    <span className="flex items-center gap-1">
      <span className={`inline-block h-2 w-2 rounded-full ${color}`} />
      {label}
    </span>
  );
}

function AnalogyCard({
  emoji,
  title,
  text,
  highlight = false,
  muted = false,
}: {
  emoji: string;
  title: string;
  text: string;
  highlight?: boolean;
  muted?: boolean;
}) {
  return (
    <div
      className={`rounded-lg p-3 ${
        highlight
          ? "feedback-success border"
          : muted
            ? "opacity-80"
            : "border border-[var(--border)] bg-[var(--bg-elevated)]"
      }`}
    >
      <p className="text-lg">{emoji}</p>
      <p className="mt-1 text-sm font-semibold text-[var(--ink)]">{title}</p>
      <p className="mt-1 text-xs text-muted">{text}</p>
    </div>
  );
}
