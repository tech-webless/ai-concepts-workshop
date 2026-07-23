import { createOpenRouter } from "@openrouter/ai-sdk-provider";
import { generateText } from "ai";

import {
  fallbackEvaluation,
  parseEvaluation,
  type ElaborationEvaluateRequest,
  type ElaborationEvaluation,
} from "@/lib/elaboration-eval";
import { DEFAULT_MODEL } from "@/lib/free-models";

const EVAL_SYSTEM = `You evaluate workshop learner elaboration answers for AI agent concepts.
Return ONLY valid JSON (no markdown fences) with this exact shape:
{
  "score": number from 1 to 5,
  "passed": boolean (true if score >= 3 or core idea is correct),
  "feedback": "2-3 sentences, encouraging but specific",
  "modelAnswer": "ideal concise answer in plain language",
  "strengths": ["what they got right"],
  "gaps": ["what was missing or incorrect, if any"]
}
Be fair: partial credit is OK. passed=true if they captured the main idea even if wording differs.`;

export async function evaluateElaborationClient(
  apiKey: string,
  body: ElaborationEvaluateRequest,
): Promise<ElaborationEvaluation> {
  const { question, learnerAnswer, idealAnswer, recap } = body;

  if (!apiKey.trim()) {
    throw new Error("OpenRouter API key required");
  }

  const openrouter = createOpenRouter({ apiKey: apiKey.trim() });

  try {
    const { text } = await generateText({
      model: openrouter(DEFAULT_MODEL),
      system: EVAL_SYSTEM,
      prompt: `Question: ${question}

Ideal answer guide:
${idealAnswer}

Recap:
${recap}

Learner's answer:
${learnerAnswer}

Evaluate the learner's answer.`,
    });

    const evaluation = parseEvaluation(text);
    if (!evaluation.modelAnswer) {
      evaluation.modelAnswer = idealAnswer;
    }
    return evaluation;
  } catch {
    return fallbackEvaluation(idealAnswer, recap);
  }
}
