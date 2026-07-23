import type { ConceptId } from "@/lib/concepts";

export type ErrorChallenge = {
  title: string;
  scenario: string;
  brokenCode: string;
  lines: { text: string; isBug: boolean; fix?: string }[];
  explanation: string;
};

export const ERROR_CHALLENGES: Record<ConceptId, ErrorChallenge> = {
  openrouter: {
    title: "API key exposed to the browser",
    scenario: "A junior dev wired OpenRouter like this. What's wrong?",
    brokenCode: "Client-side fetch to OpenRouter",
    lines: [
      { text: "// ❌ components/Chat.tsx", isBug: false },
      { text: 'const res = await fetch("https://openrouter.ai/api/v1/chat/completions", {', isBug: true, fix: "Move to server route — never call OpenRouter from the browser" },
      { text: '  headers: { Authorization: `Bearer ${process.env.OPENROUTER_API_KEY}` }', isBug: true, fix: "API keys in client bundles get stolen" },
      { text: "});", isBug: false },
    ],
    explanation: "OpenRouter calls must run server-side. The browser should only hit YOUR /api/chat route.",
  },
  "system-prompt": {
    title: "System prompt in the wrong place",
    scenario: "The movie assistant answers everything. Find the bug.",
    brokenCode: "Missing system prompt",
    lines: [
      { text: "const { text } = await generateText({", isBug: false },
      { text: '  model: openrouter("openai/gpt-4o-mini"),', isBug: false },
      { text: "  prompt: userMessage,  // no system prompt!", isBug: true, fix: "Add system: MOVIE_ASSISTANT_PROMPT" },
      { text: "});", isBug: false },
    ],
    explanation: "Without a system prompt, the model has no role or scope constraints.",
  },
  guardrails: {
    title: "Guardrails run too late",
    scenario: "Jokes still reach the LLM and cost tokens. Why?",
    brokenCode: "Guardrails after LLM",
    lines: [
      { text: "const { text } = await generateText({ prompt: message });", isBug: true, fix: "Guardrails must run BEFORE generateText" },
      { text: "const guard = runInputGuardrails(message);", isBug: false },
      { text: "if (!guard.allowed) return blockedResponse();", isBug: false },
    ],
    explanation: "Guardrails after the LLM call is useless — the model already ran and you already paid.",
  },
  agent: {
    title: "Tool missing execute function",
    scenario: "The model calls weather but nothing happens.",
    brokenCode: "Incomplete tool definition",
    lines: [
      { text: "weather: tool({", isBug: false },
      { text: '  description: "Get weather for a city",', isBug: false },
      { text: "  inputSchema: z.object({ city: z.string() }),", isBug: false },
      { text: "  // missing execute!", isBug: true, fix: "Add execute: async ({ city }) => fetchWeather(city)" },
      { text: "}),", isBug: false },
    ],
    explanation: "Without execute(), the tool is declared but your code never runs.",
  },
  "deep-agent": {
    title: "Multi-step agent stuck at one step",
    scenario: "Trip planner only calls one tool then stops.",
    brokenCode: "maxSteps too low",
    lines: [
      { text: "const result = streamText({", isBug: false },
      { text: "  tools: { weather, attractions, itinerary },", isBug: false },
      { text: "  stopWhen: stepCountIs(1),  // only 1 step!", isBug: true, fix: "Use stepCountIs(8) for multi-tool workflows" },
      { text: "});", isBug: false },
    ],
    explanation: "maxSteps/stopWhen limits how many tool loops the agent gets. Complex tasks need more.",
  },
  "prompt-caching": {
    title: "Cache never hits",
    scenario: "Second request costs the same as the first. Why?",
    brokenCode: "Unstable system prompt",
    lines: [
      { text: 'system: `You are helpful. Today is ${Date.now()}`,', isBug: true, fix: "Remove dynamic values — system prompt must be identical every request" },
      { text: "messages: history,", isBug: false },
      { text: "prompt: newMessage,", isBug: false },
    ],
    explanation: "Changing the system prompt every request busts the cache. Keep the prefix stable.",
  },
  "ag-ui": {
    title: "Theme changes on submit, not on agent finish",
    scenario: "UI flashes before the agent completes. Find the bug.",
    brokenCode: "Premature theme apply",
    lines: [
      { text: "// on form submit:", isBug: false },
      { text: 'document.documentElement.classList.add("theme-dark");', isBug: true, fix: "Apply theme only when data-uiState arrives with status: ready" },
      { text: "await sendMessage({ text });", isBug: false },
    ],
    explanation: "UI state should follow agent events — not user submit. Wait for uiState from the server.",
  },
  observability: {
    title: "No trace on production failures",
    scenario: "Users report errors but you can't debug. What's missing?",
    brokenCode: "No tracing",
    lines: [
      { text: "export async function POST(req) {", isBug: false },
      { text: "  const { message } = await req.json();", isBug: false },
      { text: "  const result = await streamText({ prompt: message });", isBug: true, fix: "Wrap in createTrace() + addSpan() for each step" },
      { text: "  return result.toResponse();", isBug: false },
    ],
    explanation: "Without traces you can't see which step failed, how long it took, or what it cost.",
  },
};

export function getErrorChallenge(conceptId: ConceptId): ErrorChallenge {
  return ERROR_CHALLENGES[conceptId];
}
