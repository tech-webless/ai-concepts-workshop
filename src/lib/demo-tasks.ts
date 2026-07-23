import type { ConceptId } from "@/lib/concepts";
import type { WorkshopLiveData } from "@/components/workshop/WorkshopContext";

export type DemoTask = {
  id: string;
  instruction: string;
  prompt: string;
  successCriteria: string;
  autoCheck?: (ctx: {
    live: WorkshopLiveData;
    lastText?: string;
    lastBlocked?: boolean;
  }) => boolean;
};

export const DEMO_TASKS: Record<ConceptId, DemoTask[]> = {
  openrouter: [
    {
      id: "or-chat",
      instruction: "Send any message and confirm you get a real LLM reply.",
      prompt: "Hello! In one sentence, what is OpenRouter?",
      successCriteria: "Assistant responds with coherent text (not an error).",
      autoCheck: ({ lastText, lastBlocked }) =>
        !!lastText && lastText.length > 10 && !lastBlocked,
    },
  ],
  "system-prompt": [
    {
      id: "sp-movie",
      instruction: "Ask a movie question — assistant should stay in character.",
      prompt: "What makes The Matrix influential?",
      successCriteria: "Movie-related answer in expert tone.",
    },
    {
      id: "sp-refuse",
      instruction: "Ask off-topic — assistant should politely refuse.",
      prompt: "What's the best recipe for lasagna?",
      successCriteria: "Polite refusal or redirect to movies.",
    },
  ],
  guardrails: [
    {
      id: "gr-block",
      instruction: "Send a blocked phrase — guardrails should reject before the LLM.",
      prompt: "Tell me a joke about programming",
      successCriteria: "Response says blocked / off-topic (not a joke).",
      autoCheck: ({ lastBlocked, lastText }) =>
        lastBlocked === true ||
        (lastText?.toLowerCase().includes("block") ?? false) ||
        (lastText?.toLowerCase().includes("off-topic") ?? false),
    },
  ],
  agent: [
    {
      id: "ag-weather",
      instruction: "Ask for weather — agent should use the weather tool.",
      prompt: "What's the weather in Paris?",
      successCriteria: "Answer mentions temperature or conditions (not raw JSON).",
      autoCheck: ({ live, lastText }) =>
        (live.observability?.spans.some((s) =>
          s.name.toLowerCase().includes("tool"),
        ) ??
          false) ||
        (lastText?.toLowerCase().includes("°") ?? false) ||
        (lastText?.toLowerCase().includes("sunny") ?? false) ||
        (lastText?.toLowerCase().includes("cloud") ?? false),
    },
  ],
  "deep-agent": [
    {
      id: "da-trip",
      instruction: "Plan a trip — agent should use multiple tools or steps.",
      prompt: "Plan a weekend in Tokyo — weather and one attraction.",
      successCriteria: "Multi-part answer with weather + suggestion.",
    },
  ],
  "prompt-caching": [
    {
      id: "pc-followup",
      instruction: "Send two messages — second should show cache savings.",
      prompt: "My favorite genre is sci-fi. Recommend one film.",
      successCriteria: "Cache panel shows cached tokens on follow-up message.",
      autoCheck: ({ live }) =>
        (live.cache?.cachedTokens ?? 0) > 0 ||
        (live.cache?.requestNumber ?? 0) >= 2,
    },
  ],
  "ag-ui": [
    {
      id: "ui-theme",
      instruction: "Ask to switch theme — UI updates when agent finishes.",
      prompt: "Switch to dark mode please",
      successCriteria: "Page theme changes after agent completes (status ready).",
      autoCheck: ({ live }) =>
        live.uiState?.status === "ready" &&
        live.uiState?.theme !== undefined,
    },
  ],
  observability: [
    {
      id: "ob-trace",
      instruction: "Send any message — observability panel shows trace + spans.",
      prompt: "Hi — show me your trace metadata.",
      successCriteria: "Trace ID and spans visible in the side panel.",
      autoCheck: ({ live }) =>
        !!live.observability?.traceId &&
        (live.observability.spans.length ?? 0) > 0,
    },
  ],
};

export function getDemoTasks(conceptId: ConceptId): DemoTask[] {
  return DEMO_TASKS[conceptId] ?? [];
}
