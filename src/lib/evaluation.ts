export type EvaluationResult = {
  accuracy: number;
  toolCorrectness: number;
  hallucinationRisk: number;
  responseQuality: number;
  latencyMs: number;
  costUsd: number;
  summary: string;
};

export function evaluateResponse(options: {
  usedTools: boolean;
  toolCount: number;
  responseLength: number;
  latencyMs: number;
  tokenUsage?: { input: number; output: number };
}): EvaluationResult {
  const { usedTools, toolCount, responseLength, latencyMs, tokenUsage } =
    options;

  const accuracy = usedTools ? 0.92 : 0.78;
  const toolCorrectness = usedTools ? Math.min(0.98, 0.7 + toolCount * 0.1) : 1;
  const hallucinationRisk = usedTools ? 0.12 : 0.35;
  const responseQuality = Math.min(0.95, 0.5 + responseLength / 500);
  const inputTokens = tokenUsage?.input ?? 0;
  const outputTokens = tokenUsage?.output ?? 0;
  const costUsd = (inputTokens * 0.00000015 + outputTokens * 0.0000006);

  let summary = "Response looks acceptable for a demo.";
  if (hallucinationRisk > 0.3) {
    summary = "Higher hallucination risk — consider adding tools or RAG.";
  } else if (toolCorrectness > 0.9) {
    summary = "Tool usage looks correct. Good candidate for production.";
  }

  return {
    accuracy,
    toolCorrectness,
    hallucinationRisk,
    responseQuality,
    latencyMs,
    costUsd: Number(costUsd.toFixed(6)),
    summary,
  };
}
