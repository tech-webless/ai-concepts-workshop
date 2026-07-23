import type { ConceptId } from "@/lib/concepts";

export type PlaygroundSnapshot = {
  label: string;
  summary: string;
  code: string;
};

export type ConceptDiff = {
  problem: PlaygroundSnapshot;
  solution: PlaygroundSnapshot;
  diffSummary: string[];
};

export const CONCEPT_DIFFS: Record<ConceptId, ConceptDiff> = {
  openrouter: {
    problem: {
      label: "Before (no LLM)",
      summary: "Empty API route — no model configured.",
      code: `// route.ts — nothing calls an LLM yet
export async function POST(req: Request) {
  return Response.json({ error: "Not implemented" });
}`,
    },
    solution: {
      label: "After (OpenRouter wired)",
      summary: "OpenRouter provider + generateText with API key from env.",
      code: `import { createOpenRouter } from "@openrouter/ai-sdk-provider";
import { generateText } from "ai";

const openrouter = createOpenRouter({
  apiKey: process.env.OPENROUTER_API_KEY!,
});

const { text } = await generateText({
  model: openrouter("openai/gpt-4o-mini"),
  prompt: userMessage,
});`,
    },
    diffSummary: [
      "+ createOpenRouter() with OPENROUTER_API_KEY",
      "+ generateText() with model string openai/gpt-4o-mini",
    ],
  },
  "system-prompt": {
    problem: {
      label: "Problem",
      summary: "LLM with no system prompt — inconsistent persona.",
      code: `const { text } = await generateText({
  model: openrouter("openai/gpt-4o-mini"),
  prompt: userMessage, // no system
});`,
    },
    solution: {
      label: "Solution",
      summary: "Stable SYSTEM_PROMPT defines role and boundaries.",
      code: `const SYSTEM_PROMPT = \`You are a movie expert.
Only answer movie questions. Refuse off-topic politely.\`;

const { text } = await generateText({
  model: openrouter("openai/gpt-4o-mini"),
  system: SYSTEM_PROMPT,
  prompt: userMessage,
});`,
    },
    diffSummary: [
      "+ SYSTEM_PROMPT constant in src/lib/prompts.ts",
      "+ system: SYSTEM_PROMPT on every LLM call",
    ],
  },
  guardrails: {
    problem: {
      label: "Problem",
      summary: "User input goes straight to the LLM.",
      code: `export async function POST(req: Request) {
  const { message } = await req.json();
  // ⚠ no guardrails
  return streamText({ ... });
}`,
    },
    solution: {
      label: "Solution",
      summary: "Guardrails run first; blocked requests never hit the LLM.",
      code: `const guard = runInputGuardrails(message);
if (!guard.allowed) {
  return Response.json({ blocked: true, text: guard.reason });
}
return streamText({ ... });`,
    },
    diffSummary: [
      "+ runInputGuardrails() before any LLM call",
      "+ early return with blocked: true",
    ],
  },
  agent: {
    problem: {
      label: "Problem",
      summary: "LLM can only chat — no tools.",
      code: `streamText({
  model,
  system: SYSTEM_PROMPT,
  messages,
});`,
    },
    solution: {
      label: "Solution",
      summary: "Weather tool registered; model calls execute() when needed.",
      code: `streamText({
  model,
  system: SYSTEM_PROMPT,
  tools: { weather: weatherTool },
  messages,
});`,
    },
    diffSummary: [
      "+ tool() with zod inputSchema + execute",
      "+ tools: { weather } in streamText",
    ],
  },
  "deep-agent": {
    problem: {
      label: "Problem",
      summary: "Single-step agent — one tool call max.",
      code: `streamText({
  tools: { weather: weatherTool },
  stopWhen: stepCountIs(1),
  messages,
});`,
    },
    solution: {
      label: "Solution",
      summary: "Multi-step planning with room for several tool loops.",
      code: `streamText({
  system: PLAN_FIRST_PROMPT,
  tools: { weather, attractions },
  stopWhen: stepCountIs(8),
  messages,
});`,
    },
    diffSummary: [
      "+ stopWhen: stepCountIs(8)",
      "+ system prompt instructs plan → tools → summary",
    ],
  },
  "prompt-caching": {
    problem: {
      label: "Problem",
      summary: "System prompt rebuilt dynamically every request.",
      code: `system: \`You are helpful. Today is \${new Date()}\`,
messages: [{ role: "user", content: message }],`,
    },
    solution: {
      label: "Solution",
      summary: "Stable system prompt + messages array for history.",
      code: `system: STABLE_SYSTEM_PROMPT, // never changes
messages: [
  ...history,
  { role: "user", content: message },
],`,
    },
    diffSummary: [
      "+ system prompt is a constant (cacheable prefix)",
      "+ conversation history in messages array",
    ],
  },
  "ag-ui": {
    problem: {
      label: "Problem",
      summary: "Chat streams text only — UI never updates.",
      code: `return result.toUIMessageStreamResponse();`,
    },
    solution: {
      label: "Solution",
      summary: "Stream data-uiState; frontend applies theme on status ready.",
      code: `writer.write({
  type: "data-uiState",
  data: { status: "ready", theme: "dark" },
});
// + set_ui_theme tool`,
    },
    diffSummary: [
      "+ set_ui_theme tool",
      "+ data-uiState stream parts",
      "+ UI applies theme only when status === 'ready'",
    ],
  },
  observability: {
    problem: {
      label: "Problem",
      summary: "No tracing — failures are invisible.",
      code: `const result = await streamText({ ... });
return result.toUIMessageStreamResponse();`,
    },
    solution: {
      label: "Solution",
      summary: "Trace ID, spans, latency, tokens returned with response.",
      code: `const trace = createTrace("chat");
const guardSpan = trace.startSpan("guardrails");
// ...
return Response with trace metadata`,
    },
    diffSummary: [
      "+ createTrace() per request",
      "+ spans for guardrails, LLM, tools",
      "+ latencyMs + token counts in response",
    ],
  },
};

export function getConceptDiff(conceptId: ConceptId): ConceptDiff {
  return CONCEPT_DIFFS[conceptId];
}

export const STARTER_KIT_PLAYGROUND_PATH =
  "public/agent-starter-kit/server.js";
