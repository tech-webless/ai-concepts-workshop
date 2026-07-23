import type { ConceptId } from "@/lib/concepts";

export type LearnStep = {
  id: string;
  title: string;
  instruction: string;
  where: string;
  code?: string;
  tip?: string;
};

export type ConceptLearnSteps = {
  intro: string;
  steps: LearnStep[];
};

export const LEARN_STEPS: Record<ConceptId, ConceptLearnSteps> = {
  openrouter: {
    intro: "Wire up OpenRouter in your app — one API key, any model.",
    steps: [
      {
        id: "or-1",
        title: "Get your API key",
        instruction:
          "Sign up at openrouter.ai and create an API key. This single key unlocks every model.",
        where: "openrouter.ai/keys",
        tip: "Store it server-side only — never in client code.",
      },
      {
        id: "or-2",
        title: "Add the key to your project",
        instruction: "Create or edit .env.local in your Next.js project root:",
        where: ".env.local",
        code: `OPENROUTER_API_KEY=sk-or-v1-your-key-here`,
      },
      {
        id: "or-3",
        title: "Install the provider",
        instruction: "Add the OpenRouter AI SDK provider to your project:",
        where: "terminal",
        code: `npm install @openrouter/ai-sdk-provider ai`,
      },
      {
        id: "or-4",
        title: "Create your API route",
        instruction: "Add app/api/chat/route.ts — this is where every agent starts:",
        where: "src/app/api/chat/route.ts",
        code: `import { createOpenRouter } from "@openrouter/ai-sdk-provider";
import { generateText } from "ai";

const openrouter = createOpenRouter({
  apiKey: process.env.OPENROUTER_API_KEY,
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
      {
        id: "or-5",
        title: "Swap models with one string",
        instruction:
          "Change the model ID to switch providers — no other code changes needed:",
        where: "src/app/api/chat/route.ts",
        code: `// All :free — zero cost on OpenRouter:
openrouter("openrouter/free")
openrouter("google/gemma-4-31b-it:free")
openrouter("openai/gpt-oss-20b:free")
openrouter("nvidia/nemotron-3-nano-30b-a3b:free")`,
        tip: "The live demo only lists free models — any OpenRouter key works without credits.",
      },
    ],
  },
  "system-prompt": {
    intro: "Give your agent a job description with a system prompt.",
    steps: [
      {
        id: "sp-1",
        title: "Understand the system message",
        instruction:
          "The system prompt is sent on every request — it defines role, tone, and scope. The user never sees it.",
        where: "concept",
      },
      {
        id: "sp-2",
        title: "Add a system prompt to generateText",
        instruction: "In your API route, pass a system string alongside the user message:",
        where: "src/app/api/chat/route.ts",
        code: `const { text } = await generateText({
  model: openrouter("openai/gpt-4o-mini"),
  system: \`You are a movie assistant.
Only answer movie-related questions.
Politely refuse anything outside movies.\`,
  prompt: message,
});`,
      },
      {
        id: "sp-3",
        title: "Test scope boundaries",
        instruction:
          "Send an on-topic question (movie rec) and an off-topic one (Kubernetes). The agent should refuse the second.",
        where: "your chat UI",
        tip: "Try both demo prompts below — watch how the same model behaves differently.",
      },
      {
        id: "sp-4",
        title: "Keep prompts in one place",
        instruction:
          "Extract long system prompts to a constants file so your team can review and version them:",
        where: "src/lib/prompts.ts",
        code: `export const MOVIE_ASSISTANT_PROMPT = \`You are a movie assistant...\\n\`;

// In route.ts:
system: MOVIE_ASSISTANT_PROMPT,`,
      },
    ],
  },
  guardrails: {
    intro: "Block bad input in code — before the LLM ever runs.",
    steps: [
      {
        id: "gr-1",
        title: "Create a guardrails module",
        instruction:
          "Add a function that validates user input. This is plain TypeScript — testable and deterministic.",
        where: "src/lib/guardrails.ts",
        code: `export function runInputGuardrails(text: string) {
  const lower = text.toLowerCase();
  if (lower.includes("joke")) {
    return { allowed: false, reason: "Off-topic: jokes not allowed" };
  }
  return { allowed: true };
}`,
      },
      {
        id: "gr-2",
        title: "Call guardrails first in your route",
        instruction:
          "At the top of POST — before any LLM call — run the guardrails check:",
        where: "src/app/api/chat/route.ts",
        code: `const result = runInputGuardrails(message);
if (!result.allowed) {
  return Response.json({ blocked: true, reason: result.reason });
}
// Only reaches here if input passed ↑`,
      },
      {
        id: "gr-3",
        title: "Return a clear blocked message",
        instruction:
          "When blocked, respond immediately — don't call the LLM. Saves tokens and prevents bad output.",
        where: "src/app/api/chat/route.ts",
        tip: "Try 'Tell me a joke' in the demo — guardrails block it before the model runs.",
      },
      {
        id: "gr-4",
        title: "Add more rules over time",
        instruction:
          "Extend guardrails with regex for PII, blocklists, rate limits, and max message length:",
        where: "src/lib/guardrails.ts",
        code: `if (text.length > 2000) return { allowed: false, reason: "Too long" };
if (/\\b\\d{3}-\\d{2}-\\d{4}\\b/.test(text)) return { allowed: false, reason: "PII detected" };`,
      },
    ],
  },
  agent: {
    intro: "Give your LLM tools — it decides when to call them.",
    steps: [
      {
        id: "ag-1",
        title: "Define a tool with zod schema",
        instruction:
          "Tools need a description (when to use), input schema, and execute function:",
        where: "src/lib/tools.ts",
        code: `import { tool } from "ai";
import { z } from "zod";

export const weatherTool = tool({
  description: "Get current weather for a city",
  inputSchema: z.object({ city: z.string() }),
  execute: async ({ city }) => {
    return { city, temp: 28, condition: "Sunny" };
  },
});`,
      },
      {
        id: "ag-2",
        title: "Pass tools to streamText",
        instruction: "Register tools in your API route — the model picks when to call them:",
        where: "src/app/api/chat/route.ts",
        code: `import { streamText } from "ai";

const result = streamText({
  model: openrouter("openai/gpt-4o-mini"),
  tools: { weather: weatherTool },
  prompt: message,
});`,
      },
      {
        id: "ag-3",
        title: "Stream the response to the client",
        instruction:
          "Use createUIMessageStreamResponse so tool calls and text stream to your React UI:",
        where: "src/app/api/chat/route.ts",
        code: `return result.toUIMessageStreamResponse();`,
      },
      {
        id: "ag-4",
        title: "Hide raw tool output from users",
        instruction:
          "Add to your system prompt: summarize tool results in plain text, never show JSON:",
        where: "system prompt",
        code: `Never show raw JSON or tool output. Summarize results conversationally.`,
        tip: "Ask 'What's the weather in Jaipur?' in the demo — watch the agent call the tool.",
      },
    ],
  },
  "deep-agent": {
    intro: "Multi-step agents: plan first, then execute tools in sequence.",
    steps: [
      {
        id: "da-1",
        title: "Increase maxSteps",
        instruction:
          "Simple agents use maxSteps: 1. Deep agents need room for plan + multiple tool calls:",
        where: "src/app/api/chat/route.ts",
        code: `import { stepCountIs } from "ai";

stopWhen: stepCountIs(8),  // up to 8 reasoning loops`,
      },
      {
        id: "da-2",
        title: "Force planning in the system prompt",
        instruction:
          "Tell the agent to write a numbered plan before calling any tools:",
        where: "system prompt",
        code: `For any trip request:
1. First write a numbered plan (3-4 steps)
2. Then execute tools one by one: weather → attractions → itinerary
Be explicit about which step you are on.`,
      },
      {
        id: "da-3",
        title: "Add multiple related tools",
        instruction: "Register weather, attractions, and itinerary tools together:",
        where: "src/lib/tools.ts",
        code: `tools: {
  get_weather: weatherTool,
  search_attractions: attractionsTool,
  create_itinerary: itineraryTool,
}`,
      },
      {
        id: "da-4",
        title: "Test with a complex prompt",
        instruction:
          "Ask something that requires all tools — the agent should plan, then execute step by step:",
        where: "your chat UI",
        tip: "Try 'Plan a 2-day trip to Jaipur' in the demo below.",
      },
    ],
  },
  "prompt-caching": {
    intro: "Reuse expensive prefix tokens — faster and cheaper follow-ups.",
    steps: [
      {
        id: "pc-1",
        title: "Keep your system prompt stable",
        instruction:
          "Caching works on unchanged prefix. Don't rewrite the system prompt every request:",
        where: "src/lib/prompts.ts",
        code: `// ✅ Same prompt every request → cacheable
export const HISTORIAN_PROMPT = "You are an AI historian...";

// ❌ Don't embed Date.now() or random IDs in system prompt`,
      },
      {
        id: "pc-2",
        title: "Send full message history",
        instruction:
          "Pass previous messages so the provider can cache system + history prefix:",
        where: "src/app/api/chat/route.ts",
        code: `await streamText({
  system: HISTORIAN_PROMPT,
  messages: conversationHistory,  // growing each turn
  prompt: newUserMessage,
});`,
      },
      {
        id: "pc-3",
        title: "Track cache metrics",
        instruction:
          "Log cached vs fresh tokens per request to see savings in production:",
        where: "src/app/api/chat/route.ts",
        code: `// After response, compare:
// Request 1: cachedTokens=0, freshTokens=1200
// Request 2: cachedTokens=1150, freshTokens=50`,
      },
      {
        id: "pc-4",
        title: "Send two messages in the demo",
        instruction:
          "First message processes everything. Second message reuses the cached prefix — watch the cache panel.",
        where: "demo below",
        tip: "Send message 1, then message 2 — savings appear in the side panel.",
      },
    ],
  },
  "ag-ui": {
    intro: "Let your agent drive live UI state — not just text.",
    steps: [
      {
        id: "ui-1",
        title: "Define a UI tool",
        instruction:
          "Tools can return UI state. Create set_ui_theme that the agent calls for dark/light mode:",
        where: "src/lib/tools.ts",
        code: `set_ui_theme: tool({
  description: "Switch app theme to dark or light mode",
  inputSchema: z.object({ theme: z.enum(["dark", "light"]) }),
  execute: async ({ theme }) => ({ theme, status: "ready" }),
})`,
      },
      {
        id: "ui-2",
        title: "Stream UI state from the API",
        instruction:
          "Write data-uiState events alongside text in your stream response:",
        where: "src/app/api/chat/route.ts",
        code: `writer.write({
  type: "data-uiState",
  data: { status: "ready", theme: "dark" },
});`,
      },
      {
        id: "ui-3",
        title: "Listen on the client",
        instruction:
          "In your React chat hook, handle data-uiState parts and update global state:",
        where: "src/components/Chat.tsx",
        code: `onData: (part) => {
  if (part.type === "data-uiState") {
    setUiState(part.data);
  }
}`,
      },
      {
        id: "ui-4",
        title: "Apply theme to the DOM",
        instruction:
          "A ThemeApplier component reads uiState and toggles a class on <html>:",
        where: "src/components/ThemeApplier.tsx",
        code: `if (uiState.theme === "dark") {
  document.documentElement.classList.add("theme-dark");
}`,
        tip: "Say 'Enable dark mode' in the demo — watch events stream, then the page changes.",
      },
    ],
  },
  observability: {
    intro: "Trace every request — you can't fix what you can't see.",
    steps: [
      {
        id: "ob-1",
        title: "Create a trace per request",
        instruction:
          "Generate a traceId at the start of every API call — tie all spans to it:",
        where: "src/lib/observability.ts",
        code: `export function createTrace(conceptId: string, model: string) {
  return {
    traceId: crypto.randomUUID(),
    model,
    spans: [],
    startedAt: Date.now(),
  };
}`,
      },
      {
        id: "ob-2",
        title: "Wrap each step in a span",
        instruction:
          "Add spans around guardrails, LLM calls, and tool executions:",
        where: "src/app/api/chat/route.ts",
        code: `const guardSpan = addSpan(trace, "guardrails.input");
// ... run guardrails ...
finishSpan(guardSpan, "ok");

const llmSpan = addSpan(trace, "llm.streamText");
// ... streamText ...
finishSpan(llmSpan, "ok");`,
      },
      {
        id: "ob-3",
        title: "Log token usage and cost",
        instruction:
          "Track input/output tokens and estimate cost per request:",
        where: "src/app/api/chat/route.ts",
        code: `trace.tokenUsage = { input: 450, output: 120 };
trace.costUsd = (450 * 0.000001) + (120 * 0.000003);`,
      },
      {
        id: "ob-4",
        title: "Evaluate response quality",
        instruction:
          "Run automated checks after each response — catch regressions early:",
        where: "src/lib/evaluation.ts",
        code: `const scores = evaluateResponse({
  usedTools: true,
  latencyMs: 820,
  tokenUsage: trace.tokenUsage,
});
// → accuracy, toolCorrectness, hallucinationRisk`,
        tip: "Ask a weather question in the demo — check the observability panel on the right.",
      },
    ],
  },
};

export function getLearnSteps(conceptId: ConceptId): ConceptLearnSteps {
  return LEARN_STEPS[conceptId];
}
