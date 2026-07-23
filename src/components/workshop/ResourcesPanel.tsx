"use client";

import type { ConceptId } from "@/lib/concepts";
import {
  CONCEPT_RESOURCES,
  GLOBAL_RESOURCES,
  getConceptResources,
} from "@/lib/resources";

type ResourcesPanelProps = {
  conceptId?: ConceptId;
  compact?: boolean;
};

export function ResourcesPanel({ conceptId, compact }: ResourcesPanelProps) {
  const conceptLinks = conceptId ? getConceptResources(conceptId) : [];

  return (
    <section
      className={`rounded-xl border border-[var(--border)] bg-[var(--panel)] ${compact ? "p-3" : "p-4"}`}
    >
      <h3 className="text-xs font-semibold uppercase tracking-wide text-[var(--ink-muted)]">
        Helpful links
      </h3>
      <ul className="mt-2 space-y-2">
        {(compact ? conceptLinks : GLOBAL_RESOURCES).map((link) => (
          <li key={link.href}>
            <a
              href={link.href}
              target="_blank"
              rel="noopener noreferrer"
              className="group block rounded-lg border border-transparent px-2 py-1.5 hover:border-[var(--border)] hover:bg-[var(--bg-elevated)]"
            >
              <span className="text-sm font-medium text-[var(--accent)] group-hover:underline">
                {link.label} →
              </span>
              {link.description ? (
                <span className="mt-0.5 block text-xs text-[var(--ink-muted)]">
                  {link.description}
                </span>
              ) : null}
            </a>
          </li>
        ))}
      </ul>
      {!compact ? (
        <>
          <h4 className="mt-4 text-[10px] font-semibold uppercase text-[var(--ink-muted)]">
            Per-concept docs
          </h4>
          <div className="mt-2 flex flex-wrap gap-1">
            {Object.entries(CONCEPT_RESOURCES).map(([id, links]) => (
              <a
                key={id}
                href={links[0]?.href}
                target="_blank"
                rel="noopener noreferrer"
                className="rounded-full bg-[var(--bg-elevated)] px-2 py-0.5 text-[10px] text-[var(--ink-muted)] hover:text-[var(--accent)]"
              >
                {id}
              </a>
            ))}
          </div>
        </>
      ) : null}
    </section>
  );
}
