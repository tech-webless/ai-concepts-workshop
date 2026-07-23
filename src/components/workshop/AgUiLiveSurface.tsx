"use client";

import { useWorkshop } from "@/components/workshop/WorkshopContext";

export function AgUiLiveSurface() {
  const { liveData } = useWorkshop();
  const ui = liveData.uiState ?? { status: "idle" as const };
  const events = liveData.agUi?.events ?? [];
  const theme = ui.theme ?? "light";

  return (
    <section className="rounded-2xl border border-[var(--border)] bg-[var(--panel)] p-4 shadow-sm">
      <div className="mb-3 flex items-center justify-between">
        <h3 className="text-sm font-semibold text-[var(--ink)]">Live UI</h3>
        <StatusBadge status={ui.status} />
      </div>

      <p className="mb-4 text-xs text-[var(--ink-muted)]">
        {ui.status === "loading"
          ? (ui.message ?? "Agent is calling set_ui_theme…")
          : "Agent events drive the page theme — watch the whole app change."}
      </p>

      <div
        className={`rounded-xl border p-5 transition-colors duration-500 ${
          theme === "dark"
            ? "border-stone-700 bg-stone-900 text-stone-100"
            : "border-[var(--border)] bg-[var(--bg-elevated)] text-[var(--ink)]"
        }`}
      >
        <p className="text-xs uppercase tracking-wide opacity-60">Theme preview</p>
        <p className="mt-2 font-[family-name:var(--font-instrument-serif)] text-xl">
          {theme === "dark" ? "Dark mode" : "Light mode"}
        </p>
        <p className="mt-1 text-sm opacity-70">
          {ui.status === "loading"
            ? "Applying…"
            : theme === "dark"
              ? "Entire page switched to dark"
              : "Entire page switched to light"}
        </p>
        <div className="mt-4 flex gap-2">
          <div
            className={`h-8 flex-1 rounded-md ${theme === "dark" ? "bg-stone-700" : "bg-[var(--accent-soft)]"}`}
          />
          <div
            className={`h-8 flex-1 rounded-md ${theme === "dark" ? "bg-stone-600" : "bg-[var(--panel)]"}`}
          />
          <div
            className={`h-8 flex-1 rounded-md ${theme === "dark" ? "bg-orange-900" : "bg-[var(--accent)]"}`}
          />
        </div>
      </div>

      {events.length > 0 ? (
        <div className="mt-4 border-t border-[var(--border)] pt-3">
          <p className="mb-2 text-[10px] font-semibold uppercase tracking-wide text-[var(--ink-muted)]">
            AG-UI events
          </p>
          <div className="space-y-1">
            {events.slice(-5).map((event, index) => (
              <p
                key={`${event.type}-${index}`}
                className="font-[family-name:var(--font-jetbrains-mono)] text-[10px] text-[var(--ink-muted)]"
              >
                → {event.type}
              </p>
            ))}
          </div>
        </div>
      ) : null}
    </section>
  );
}

function StatusBadge({
  status,
}: {
  status: "idle" | "loading" | "ready" | "error";
}) {
  const colors = {
    idle: "badge-idle",
    loading: "badge-loading",
    ready: "badge-ready",
    error: "badge-error",
  };

  return (
    <span
      className={`rounded-full px-2 py-0.5 text-[10px] font-semibold uppercase ${colors[status]}`}
    >
      {status}
    </span>
  );
}
