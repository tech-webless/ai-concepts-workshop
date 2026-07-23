import type { ConceptId } from "@/lib/concepts";
import { CONCEPTS } from "@/lib/concepts";

export type CursorPrompt = {
  id: string;
  label: string;
  prompt: string;
  when: string;
};

export const STARTER_KIT_CURSOR_PROMPTS: CursorPrompt[] = [
  {
    id: "sk-setup",
    label: "Set up starter kit",
    when: "First time running the demo locally",
    prompt: `I have the agent-starter-kit folder (server.js, index.html, package.json). Help me:
1. Run npm install
2. Create .env from env.example with OPENROUTER_API_KEY
3. Run npm start and open http://localhost:3456
Fix any errors step by step. Don't skip guardrails or tool setup in server.js.`,
  },
  {
    id: "sk-test",
    label: "Verify all features work",
    when: "After the server is running",
    prompt: `My agent starter kit runs on localhost:3456. Help me verify:
1. Normal chat works (POST /api/chat)
2. Weather tool is called for "What's the weather in Tokyo?"
3. Guardrails block "Tell me a joke"
Show me curl commands or browser steps. Fix server.js if anything fails.`,
  },
  {
    id: "sk-nextjs",
    label: "Move to Next.js",
    when: "Ready to add agent to a real app",
    prompt: `Convert my agent-starter-kit server.js logic into a Next.js App Router route at src/app/api/chat/route.ts. Keep: OpenRouter, system prompt, guardrails before LLM, weather tool, basic tracing. Use the Vercel AI SDK patterns.`,
  },
];

export const CONCEPT_CURSOR_PROMPTS: Record<ConceptId, CursorPrompt[]> = {
  openrouter: [
    {
      id: "or-cursor",
      label: "Add OpenRouter to my app",
      when: "Implementing step 1 in your codebase",
      prompt: `Add OpenRouter to my Next.js app using @openrouter/ai-sdk-provider and the Vercel AI SDK. Create src/app/api/chat/route.ts with OPENROUTER_API_KEY from .env.local. Use model openai/gpt-4o-mini. Show me only the files to create or edit.`,
    },
  ],
  "system-prompt": [
    {
      id: "sp-cursor",
      label: "Add a system prompt",
      when: "Implementing step 2",
      prompt: `Add a system prompt to my /api/chat route that makes the assistant a movie expert only. Refuse non-movie questions politely. Put the prompt in src/lib/prompts.ts and import it in the route.`,
    },
  ],
  guardrails: [
    {
      id: "gr-cursor",
      label: "Add guardrails",
      when: "Implementing step 3",
      prompt: `Add runInputGuardrails() in src/lib/guardrails.ts that blocks jokes and messages over 4000 chars. Call it at the TOP of my POST handler BEFORE any LLM call. Return a JSON blocked response when rejected.`,
    },
  ],
  agent: [
    {
      id: "ag-cursor",
      label: "Add weather tool",
      when: "Implementing step 4",
      prompt: `Add a weather tool to my AI SDK agent using zod schema and an execute function. Register it in streamText/generateText in /api/chat. The model should call it when users ask about weather. Summarize results in plain text, never raw JSON.`,
    },
  ],
  "deep-agent": [
    {
      id: "da-cursor",
      label: "Multi-step agent",
      when: "Implementing step 5",
      prompt: `Upgrade my agent to multi-step: system prompt must plan first, then call tools sequentially. Set maxSteps or stopWhen stepCountIs(8). Add weather + attractions tools for trip planning.`,
    },
  ],
  "prompt-caching": [
    {
      id: "pc-cursor",
      label: "Enable prompt caching",
      when: "Implementing step 6",
      prompt: `Refactor my chat API so the system prompt is a stable constant and conversation history is passed as messages array. Explain what gets cached on follow-up requests. No dynamic values in the system prompt.`,
    },
  ],
  "ag-ui": [
    {
      id: "ui-cursor",
      label: "Stream UI state",
      when: "Implementing step 7",
      prompt: `Add AG-UI style data-uiState streaming to my chat API for dark/light theme. Frontend should apply theme only when status is ready, not on submit. Include set_ui_theme tool.`,
    },
  ],
  observability: [
    {
      id: "ob-cursor",
      label: "Add tracing",
      when: "Implementing step 8",
      prompt: `Add request tracing to my /api/chat: traceId, spans for guardrails + LLM + tools, latencyMs, token counts. Return trace metadata in the API response for debugging.`,
    },
  ],
};

export function getConceptCursorPrompts(conceptId: ConceptId): CursorPrompt[] {
  return CONCEPT_CURSOR_PROMPTS[conceptId] ?? [];
}

export function getConceptTitle(step: number): string {
  return CONCEPTS.find((c) => c.step === step)?.title ?? "Workshop";
}
