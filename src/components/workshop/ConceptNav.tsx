type ConceptNavProps = {
  step: number;
  total: number;
  onPrev: () => void;
  onNext: () => void;
};

export function ConceptNav({ step, total, onPrev, onNext }: ConceptNavProps) {
  return (
    <div className="flex items-center gap-2">
      <button
        type="button"
        onClick={onPrev}
        disabled={step <= 1}
        className="rounded-full border border-[var(--border)] bg-[var(--bg-elevated)] px-4 py-2 text-sm font-medium text-[var(--ink)] transition hover:border-[var(--accent)] disabled:cursor-not-allowed disabled:opacity-40"
        aria-label="Previous concept"
      >
        ← Previous
      </button>
      <span className="min-w-[4.5rem] text-center text-sm text-[var(--ink-muted)]">
        {step}/{total}
      </span>
      <button
        type="button"
        onClick={onNext}
        disabled={step >= total}
        className="rounded-full border border-[var(--accent)] bg-[var(--accent)] px-4 py-2 text-sm font-medium text-white transition hover:opacity-90 disabled:cursor-not-allowed disabled:border-[var(--border)] disabled:bg-[var(--bg-elevated)] disabled:text-[var(--ink-muted)]"
        aria-label="Next concept"
      >
        Next →
      </button>
    </div>
  );
}
