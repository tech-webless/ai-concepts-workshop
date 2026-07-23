import type { ConceptId } from "@/lib/concepts";

export type ElaborationEvaluation = {
  score: number;
  passed: boolean;
  feedback: string;
  modelAnswer: string;
  strengths: string[];
  gaps: string[];
};

export type ElaborationEvaluateRequest = {
  conceptId: ConceptId;
  question: string;
  learnerAnswer: string;
  idealAnswer: string;
  recap: string;
};

function parseEvaluation(raw: string): ElaborationEvaluation {
  const trimmed = raw.trim();
  const jsonMatch = trimmed.match(/\{[\s\S]*\}/);
  if (!jsonMatch) throw new Error("Invalid evaluation response");
  const parsed = JSON.parse(jsonMatch[0]) as Partial<ElaborationEvaluation>;

  const score = Math.min(5, Math.max(1, Number(parsed.score) || 3));
  return {
    score,
    passed: parsed.passed ?? score >= 3,
    feedback: parsed.feedback ?? "Thanks for reflecting on this concept.",
    modelAnswer: parsed.modelAnswer ?? "",
    strengths: Array.isArray(parsed.strengths) ? parsed.strengths : [],
    gaps: Array.isArray(parsed.gaps) ? parsed.gaps : [],
  };
}

export function fallbackEvaluation(
  idealAnswer: string,
  recap: string,
): ElaborationEvaluation {
  return {
    score: 3,
    passed: true,
    feedback:
      "AI evaluation unavailable — compare your answer to the model answer below.",
    modelAnswer: idealAnswer,
    strengths: [],
    gaps: ["Could not reach evaluation service — review the ideal answer."],
  };
}

export { parseEvaluation };
