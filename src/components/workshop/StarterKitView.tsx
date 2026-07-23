"use client";

import { useMemo } from "react";

import { CapstoneSection } from "@/components/workshop/CapstoneSection";
import { CursorPromptsPanel } from "@/components/workshop/CursorPromptsPanel";
import { RunChecksPanel } from "@/components/workshop/RunChecksPanel";
import { STARTER_KIT_CURSOR_PROMPTS } from "@/lib/cursor-prompts";

type StarterKitViewProps = {
  onBack: () => void;
  onDownloaded: () => void;
  onVerified?: () => void;
  returnLabel?: string;
};

export function StarterKitView({
  onBack,
  onDownloaded,
  onVerified,
  returnLabel = "Back to workshop",
}: StarterKitViewProps) {
  const demoHref = useMemo(() => {
    if (typeof window === "undefined") return "http://localhost:3456/";
    const from = encodeURIComponent(window.location.origin + "/");
    return `http://localhost:3456/?from=${from}`;
  }, []);

  return (
    <div className="workshop-grid min-h-screen">
      <header className="sticky top-0 z-40 border-b border-[var(--border)] bg-[var(--bg-elevated)]/95 backdrop-blur">
        <div className="mx-auto flex max-w-[1200px] items-center justify-between gap-4 px-4 py-3 md:px-8">
          <button
            type="button"
            onClick={onBack}
            className="flex items-center gap-2 rounded-lg border border-[var(--border)] bg-[var(--panel)] px-4 py-2 text-sm font-medium text-[var(--ink)] hover:border-[var(--accent)]"
          >
            ← {returnLabel}
          </button>
          <p className="text-sm font-semibold text-[var(--ink)]">
            Agent Starter Kit
          </p>
          <a
            href={demoHref}
            target="_blank"
            rel="noopener noreferrer"
            className="rounded-lg bg-[var(--accent)] px-4 py-2 text-sm font-semibold text-white"
          >
            Run demo :3456
          </a>
        </div>
      </header>

      <main className="mx-auto max-w-3xl space-y-6 px-4 py-8 md:px-8">
        <RunChecksPanel onVerified={onVerified} />
        <CursorPromptsPanel prompts={STARTER_KIT_CURSOR_PROMPTS} />
        <CapstoneSection onDownloaded={onDownloaded} demoHref={demoHref} />
      </main>
    </div>
  );
}
