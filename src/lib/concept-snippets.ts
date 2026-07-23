import type { ConceptId } from "@/lib/concepts";

export type ConceptSnippet = {
  filename: string;
  description: string;
  code: string;
};

export const CONCEPT_SNIPPETS: Record<ConceptId, ConceptSnippet> = {
  openrouter: {
    filename: "src/app/api/chat/route.ts",
    description: "Minimal OpenRouter call — copy into your Next.js API route",
    code: `import { createOpenRouter } from "@openrouter/ai-sdk-provider";
import { generateText } from "ai";

const openrouter = createOpenRouter({
  apiKey: process.env.OPENROUTER_API_KEY!,
});

export async function POST(req: Request) {
  const { message } = await req.json();
  const { text } = await generateText({
    model: openrouter("openai/gpt-4o-mini"),
    prompt: message,
  });
  return Response.json({ text });
}`,
  },
  "system-prompt": {
    filename: "src/lib/prompts.ts",
    description: "System prompt — shapes agent behavior on every request",
    code: `export const ASSISTANT_PROMPT = \`You are a movie assistant.
Only answer movie-related questions.
Politely refuse anything outside movies.\`;

// In route.ts:
// system: ASSISTANT_PROMPT,`,
  },
  guardrails: {
    filename: "src/lib/guardrails.ts",
    description: "Run BEFORE the LLM — deterministic input validation",
    code: `export function runInputGuardrails(text: string) {
  if (text.toLowerCase().includes("joke")) {
    return { allowed: false, reason: "Off-topic request blocked" };
  }
  if (text.length > 4000) {
    return { allowed: false, reason: "Message too long" };
  }
  return { allowed: true as const };
}`,
  },
  agent: {
    filename: "src/lib/tools.ts",
    description: "Define a tool — model decides when, your code runs",
    code: `import { tool } from "ai";
import { z } from "zod";

export const weatherTool = tool({
  description: "Get current weather for a city",
  inputSchema: z.object({ city: z.string() }),
  execute: async ({ city }) => ({
    city,
    temp: 28,
    condition: "Sunny",
  }),
});`,
  },
  "deep-agent": {
    filename: "src/app/api/chat/route.ts (multi-step)",
    description: "Deep agent — plan first, multiple tool steps",
    code: `import { stepCountIs, streamText } from "ai";

const result = streamText({
  system: \`Write a numbered plan first, then call tools step by step.\`,
  tools: { weather: weatherTool, attractions: attractionsTool },
  stopWhen: stepCountIs(8),
  prompt: message,
});`,
  },
  "prompt-caching": {
    filename: "src/app/api/chat/route.ts (caching)",
    description: "Stable system prompt + history = cache hits on follow-ups",
    code: `await streamText({
  system: STABLE_SYSTEM_PROMPT, // never change per request
  messages: conversationHistory,  // grows each turn
  prompt: newUserMessage,
});
// Request 2 reuses cached prefix → faster & cheaper`,
  },
  "ag-ui": {
    filename: "src/app/api/chat/route.ts (AG-UI)",
    description: "Stream UI state alongside text responses",
    code: `writer.write({
  type: "data-uiState",
  data: { status: "ready", theme: "dark" },
});
writer.write({
  type: "data-agUi",
  data: { events: agUiEvents },
});`,
  },
  observability: {
    filename: "src/lib/observability.ts",
    description: "Trace every request — spans, tokens, cost",
    code: `const trace = createTrace(conceptId, modelId);
const span = addSpan(trace, "llm.streamText");
// ... run LLM ...
finishSpan(span, "ok");
return { traceId: trace.traceId, spans: trace.spans };`,
  },
};

export function getConceptSnippet(conceptId: ConceptId): ConceptSnippet {
  return CONCEPT_SNIPPETS[conceptId];
}
