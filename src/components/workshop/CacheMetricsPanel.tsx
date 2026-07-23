"use client";

import { useWorkshop } from "@/components/workshop/WorkshopContext";

export function CacheMetricsPanel() {
  const { liveData } = useWorkshop();
  const cache = liveData.cache;

  if (!cache) {
    return (
      <Panel title="Prompt cache">
        <p className="text-sm text-[var(--ink-muted)]">
          Send a first message to process the system prompt and history.
        </p>
        <div className="mt-4 space-y-2">
          <MetricRow label="Request" value="—" />
          <MetricRow label="Cached tokens" value="0" />
          <MetricRow label="Fresh tokens" value="—" />
          <MetricRow label="Savings" value="0%" highlight={false} />
        </div>
      </Panel>
    );
  }

  const isCached = cache.requestNumber > 1 && cache.cachedTokens > 0;

  return (
    <Panel title="Prompt cache">
      <p className="text-sm text-[var(--ink-muted)]">
        {isCached
          ? "Same system prompt + history reused — only your new message was processed fresh."
          : "First request — full system prompt and history processed and stored in cache."}
      </p>
      <div className="mt-4 space-y-2">
        <MetricRow label="Request" value={`#${cache.requestNumber}`} />
        <MetricRow
          label="Cached tokens"
          value={cache.cachedTokens.toLocaleString()}
          highlight={isCached}
        />
        <MetricRow label="Fresh tokens" value={cache.freshTokens.toLocaleString()} />
        <MetricRow
          label="Savings"
          value={`${cache.savingsPercent}%`}
          highlight={isCached}
        />
      </div>
      {isCached ? (
        <div className="feedback-success mt-4 rounded-lg px-3 py-2 text-xs">
          Cache hit — faster response, lower cost.
        </div>
      ) : (
        <div className="mt-4 rounded-lg border border-[var(--border)] bg-[var(--bg-elevated)] px-3 py-2 text-xs text-[var(--ink-muted)]">
          Send another message to see cache savings on request #2.
        </div>
      )}
    </Panel>
  );
}

function MetricRow({
  label,
  value,
  highlight = false,
}: {
  label: string;
  value: string;
  highlight?: boolean;
}) {
  return (
    <div className="flex items-center justify-between rounded-lg bg-[var(--bg-elevated)] px-3 py-2 text-sm">
      <span className="text-[var(--ink-muted)]">{label}</span>
      <span
        className={
          highlight
            ? "font-semibold text-[var(--success-heading)]"
            : "font-semibold text-[var(--ink)]"
        }
      >
        {value}
      </span>
    </div>
  );
}

function Panel({
  title,
  children,
}: {
  title: string;
  children: React.ReactNode;
}) {
  return (
    <section className="rounded-2xl border border-[var(--border)] bg-[var(--panel)] p-4 shadow-sm">
      <h3 className="text-sm font-semibold text-[var(--ink)]">{title}</h3>
      <div className="mt-3">{children}</div>
    </section>
  );
}
