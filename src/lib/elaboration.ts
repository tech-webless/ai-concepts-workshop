import type { ConceptId } from "@/lib/concepts";

export type ElaborationPrompt = {
  question: string;
  placeholder: string;
  recap: string;
  idealAnswer: string;
  breakMessage: string;
};

export const ELABORATION_PROMPTS: Record<ConceptId, ElaborationPrompt> = {
  openrouter: {
    question:
      "In your own words: why use OpenRouter instead of calling one provider directly?",
    placeholder: "e.g. One API key, swap models without rewriting integration…",
    recap: "OpenRouter = one gateway to many models via a unified SDK.",
    idealAnswer:
      "OpenRouter gives you one API and one SDK to access many LLM providers. You swap models by changing a model string instead of rewriting integrations or managing separate API keys per vendor.",
    breakMessage: "☕ 60-second break — you wired your agent's brain.",
  },
  "system-prompt": {
    question:
      "When would you change the system prompt vs. keeping it stable for caching?",
    placeholder: "e.g. Change rarely for persona; never embed secrets or dates…",
    recap: "System prompt = job description sent on every request.",
    idealAnswer:
      "Change the system prompt when persona or rules need updating. Keep it stable (no dates, secrets, or dynamic values) so prompt caching can reuse the prefix on follow-up requests.",
    breakMessage: "☕ Quick break — your agent now has a role.",
  },
  guardrails: {
    question:
      "Name one thing guardrails should block BEFORE the LLM runs — and why.",
    placeholder: "e.g. PII, prompt injection, off-topic abuse — saves cost & risk…",
    recap: "Guardrails = cheap filter before expensive LLM.",
    idealAnswer:
      "Block off-topic abuse, jokes, or prompt injection before the LLM runs — it's faster, cheaper, and safer than hoping the model refuses. Guardrails are application code, not just instructions.",
    breakMessage: "☕ Break — safety layer installed.",
  },
  agent: {
    question:
      "What's the difference between the model choosing a tool vs. your execute() running?",
    placeholder: "e.g. Model picks when; execute() is your real code…",
    recap: "Tools = model decides when; execute() does the work.",
    idealAnswer:
      "The model chooses when to call a tool based on the user message. Your execute() function runs the actual code (API call, DB query) and returns results — the model never runs code itself.",
    breakMessage: "☕ Break — your LLM can call code now.",
  },
  "deep-agent": {
    question:
      "Why increase maxSteps for trip planning but not for a single weather lookup?",
    placeholder: "e.g. Multi-step tasks need plan + several tool calls…",
    recap: "Deep agents = plan first, tools second, summarize last.",
    idealAnswer:
      "Trip planning needs plan + multiple tool calls + synthesis — maxSteps/stopWhen must allow several loops. A single weather lookup is one tool call, so maxSteps: 1 is enough and saves cost.",
    breakMessage: "☕ Break — multi-step reasoning unlocked.",
  },
  "prompt-caching": {
    question:
      "What part of your prompt gets cached on follow-up requests?",
    placeholder: "e.g. Stable system prompt + prior messages prefix…",
    recap: "Stable prefix cached; new user message stays fresh.",
    idealAnswer:
      "The stable prefix — system prompt plus prior conversation history — gets cached on repeat requests. Only the newest user message is computed fresh each time.",
    breakMessage: "☕ Break — faster & cheaper follow-ups.",
  },
  "ag-ui": {
    question:
      "Why apply theme changes only when uiState.status is 'ready'?",
    placeholder: "e.g. Avoid flashing partial state while agent is still working…",
    recap: "Stream UI state; apply when agent signals ready.",
    idealAnswer:
      "Applying theme on 'ready' avoids flashing partial UI while the agent is still thinking or running tools. Users see a deliberate loading state, then one clean update.",
    breakMessage: "☕ Break — agents can drive the UI.",
  },
  observability: {
    question:
      "Which span would you check first when latency spikes?",
    placeholder: "e.g. LLM span vs guardrails vs tool execution…",
    recap: "Trace every request — spans show where time goes.",
    idealAnswer:
      "Check the LLM span first — it's usually the largest share of latency. If LLM is fast, inspect tool spans or guardrails next to find the bottleneck.",
    breakMessage: "☕ Break — you're production-ready.",
  },
};

export function getElaboration(conceptId: ConceptId): ElaborationPrompt {
  return ELABORATION_PROMPTS[conceptId];
}
