"use client";

import { BADGES, getEarnedBadges } from "@/lib/badges";
import type { LearningProgressState } from "@/lib/learning-progress";

type BadgesDisplayProps = {
  progress: LearningProgressState;
  compact?: boolean;
};

export function BadgesDisplay({ progress, compact }: BadgesDisplayProps) {
  const earned = getEarnedBadges(progress);
  const earnedIds = new Set(earned.map((b) => b.id));

  if (compact) {
    return (
      <div
        className="flex items-center gap-1 rounded-lg border border-[var(--border)] bg-[var(--panel)] px-2 py-1"
        title={`${earned.length}/${BADGES.length} badges earned`}
      >
        <span className="text-sm">🏅</span>
        <span className="text-xs font-semibold text-[var(--ink)]">
          {earned.length}/{BADGES.length}
        </span>
      </div>
    );
  }

  return (
    <section className="rounded-xl border border-[var(--border)] bg-[var(--panel)] p-4">
      <h3 className="text-xs font-semibold uppercase tracking-wide text-[var(--ink-muted)]">
        Your badges ({earned.length}/{BADGES.length})
      </h3>
      <div className="mt-3 grid grid-cols-2 gap-2 sm:grid-cols-3">
        {BADGES.map((badge) => {
          const has = earnedIds.has(badge.id);
          return (
            <div
              key={badge.id}
              className={`rounded-lg border p-3 text-center transition ${
                has
                  ? "feedback-success"
                  : "border-[var(--border)] bg-[var(--bg-elevated)] opacity-60"
              }`}
              title={badge.description}
            >
              <span className="text-2xl">{badge.icon}</span>
              <p className="mt-1 text-xs font-semibold text-[var(--ink)]">
                {badge.label}
              </p>
            </div>
          );
        })}
      </div>
    </section>
  );
}
