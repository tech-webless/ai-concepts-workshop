import type { ConceptId } from "@/lib/concepts";
import { CONCEPTS } from "@/lib/concepts";
import type { LearningProgressState } from "@/lib/learning-progress";

export type Badge = {
  id: string;
  label: string;
  icon: string;
  description: string;
  conceptId?: ConceptId;
};

export const BADGES: Badge[] = [
  {
    id: "first-steps",
    label: "First Steps",
    icon: "🔑",
    description: "Completed OpenRouter — your agent has a brain",
    conceptId: "openrouter",
  },
  {
    id: "prompt-master",
    label: "Prompt Master",
    icon: "📝",
    description: "Completed System Prompt — your agent has a job description",
    conceptId: "system-prompt",
  },
  {
    id: "safety-first",
    label: "Safety First",
    icon: "🛡",
    description: "Completed Guardrails — bad input blocked before the LLM",
    conceptId: "guardrails",
  },
  {
    id: "tool-builder",
    label: "Tool Builder",
    icon: "🔧",
    description: "Completed Agent — your LLM can call real code",
    conceptId: "agent",
  },
  {
    id: "deep-thinker",
    label: "Deep Thinker",
    icon: "🧠",
    description: "Completed Deep Agents — multi-step planning mastered",
    conceptId: "deep-agent",
  },
  {
    id: "cache-smart",
    label: "Cache Smart",
    icon: "⚡",
    description: "Completed Prompt Caching — faster & cheaper follow-ups",
    conceptId: "prompt-caching",
  },
  {
    id: "ui-pilot",
    label: "UI Pilot",
    icon: "🎨",
    description: "Completed AG-UI — agents that control the interface",
    conceptId: "ag-ui",
  },
  {
    id: "production-ready",
    label: "Production Ready",
    icon: "📊",
    description: "Completed Observability — trace, measure, evaluate",
    conceptId: "observability",
  },
  {
    id: "bug-hunter",
    label: "Bug Hunter",
    icon: "🐛",
    description: "Fixed bugs in all error playground challenges",
  },
  {
    id: "agent-architect",
    label: "Agent Architect",
    icon: "🏗",
    description: "Verified starter kit end-to-end — ready to ship",
  },
];

function isConceptDone(
  progress: LearningProgressState,
  conceptId: ConceptId,
): boolean {
  const cp = progress.concepts[conceptId];
  return (
    (cp.preQuiz.completed || cp.preQuiz.skipped) &&
    (cp.learn.completed || cp.learn.skipped) &&
    (cp.exercise.completed || cp.exercise.skipped) &&
    (cp.postQuiz.completed || cp.postQuiz.skipped)
  );
}

export function getEarnedBadges(progress: LearningProgressState): Badge[] {
  const earned: Badge[] = [];

  for (const badge of BADGES) {
    if (badge.conceptId) {
      if (isConceptDone(progress, badge.conceptId)) earned.push(badge);
      continue;
    }
    if (badge.id === "bug-hunter") {
      const allFixed = CONCEPTS.every(
        (c) => progress.errorPlayground?.[c.id]?.completed,
      );
      if (allFixed) earned.push(badge);
    }
    if (badge.id === "agent-architect") {
      if (progress.capstoneVerified) earned.push(badge);
      else if (progress.capstoneDownloaded) earned.push(badge);
    }
  }

  return earned;
}
