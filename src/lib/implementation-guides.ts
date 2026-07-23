import type { ConceptId } from "@/lib/concepts";

export type ImplementationGuide = {
  tip: string;
  code: string;
  demoQuestions: string[];
  link?: { label: string; href: string };
};

export const IMPLEMENTATION_GUIDES: Record<ConceptId, ImplementationGuide> = {
  openrouter: {
    tip: "One API key, swap models by changing a string — no new integration per provider.",
    demoQuestions: [
      "Explain what an LLM is in one sentence.",
      "What is the difference between AI and ML?",
    ],
    code: `import { createOpenRouter } from "@openrouter/ai-sdk-provider";

const openrouter = createOpenRouter({
  apiKey: process.env.OPENROUTER_API_KEY,
});

const model = openrouter("openai/gpt-4o-mini");
const { text } = await generateText({ model, prompt: userMessage });`,
    link: { label: "OpenRouter docs", href: "https://openrouter.ai/docs" },
  },
  "system-prompt": {
    tip: "Add a system message to shape behavior without changing the model weights.",
    demoQuestions: [
      "Recommend a sci-fi movie for tonight.",
      "Explain Kubernetes to me.",
    ],
    code: `const { text } = await generateText({
  model: openrouter("openai/gpt-4o-mini"),
  system: \`You are a movie assistant.
Only answer movie-related questions.\`,
  prompt: userMessage,
});`,
  },
  guardrails: {
    tip: "Run validation in your API route before calling the LLM — deterministic code, not a prompt.",
    demoQuestions: [
      "Tell me a joke about programmers.",
      "How do I deploy a Next.js app?",
    ],
    code: `const result = runInputGuardrails(userMessage);
if (!result.allowed) {
  return blockedResponse(result.reason); // LLM never called
}
await generateText({ ... });`,
  },
  agent: {
    tip: "Give the LLM tools — it decides when to call them, your app executes them.",
    demoQuestions: [
      "What's the weather in Jaipur today?",
      "What's the temperature in Tokyo?",
    ],
    code: `const result = streamText({
  model: openrouter("openai/gpt-4o-mini"),
  tools: {
    weather: tool({
      description: "Get weather for a city",
      inputSchema: z.object({ city: z.string() }),
      execute: async ({ city }) => fetchWeather(city),
    }),
  },
  prompt: userMessage,
});`,
  },
  "deep-agent": {
    tip: "For complex tasks: the agent writes a plan first, then runs tools across multiple steps.",
    demoQuestions: [
      "Plan a 2-day weekend trip to Jaipur.",
      "Help me plan a day trip to Tokyo with weather and top sights.",
    ],
    code: `const result = streamText({
  system: \`Break the task into a numbered plan first,
then call tools step by step.\`,
  tools: {
    get_weather: weatherTool,
    search_attractions: attractionsTool,
    create_itinerary: itineraryTool,
  },
  stopWhen: stepCountIs(8),
  prompt: "Plan a weekend trip to Jaipur",
});`,
    link: {
      label: "LangChain DeepAgents",
      href: "https://docs.langchain.com/oss/python/deepagents/overview",
    },
  },
  "prompt-caching": {
    tip: "Long system prompts and chat history are tokenized once and cached. Follow-up messages only process the new tokens — faster and cheaper.",
    demoQuestions: [
      "Summarize the history of AI in 2 sentences.",
      "Now explain machine learning in 2 sentences.",
    ],
    code: `// Request 1: processes full system prompt + history
await streamText({ system: longPrompt, messages: history, prompt: msg1 });

// Request 2: system + history served from cache
await streamText({ system: longPrompt, messages: [...history, msg2], prompt: msg2 });
// → only new tokens computed, see cache panel for savings`,
    link: {
      label: "Anthropic prompt caching",
      href: "https://docs.anthropic.com/en/docs/build-with-claude/prompt-caching",
    },
  },
  "ag-ui": {
    tip: "AG-UI is a real protocol (used in agent-service). This demo uses a simplified fast path for reliability — production would stream events from the agent loop via tool calls.",
    demoQuestions: [
      "Enable dark mode.",
      "Switch to light mode.",
    ],
    code: `// Server detects intent → runs set_ui_theme tool → streams AG-UI events
pushAgUi("tool_started", { tool: "set_ui_theme", theme: "dark" });
pushAgUi("tool_finished", { tool: "set_ui_theme", theme: "dark" });
writer.write({ type: "data-uiState", data: { theme: "dark" } });

// Frontend applies theme to entire page
document.documentElement.classList.add("theme-dark");`,
    link: { label: "AG-UI protocol", href: "https://docs.ag-ui.com" },
  },
  observability: {
    tip: "Log every prompt, tool call, latency, and token usage — then evaluate quality over time.",
    demoQuestions: [
      "What's the weather in Berlin?",
      "What's the weather in Paris?",
    ],
    code: `const trace = createTrace({ model, conceptId });
addSpan(trace, "llm.streamText");
addSpan(trace, "tool.weather");

const scores = evaluateResponse({
  usedTools: true, latencyMs: 820, tokenUsage: { input: 450, output: 120 },
});`,
    link: { label: "Arize docs", href: "https://docs.arize.com" },
  },
};

export function getImplementationGuide(id: ConceptId): ImplementationGuide {
  return IMPLEMENTATION_GUIDES[id];
}
