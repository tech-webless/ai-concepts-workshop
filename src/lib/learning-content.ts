import type { ConceptId } from "@/lib/concepts";

export type LearningContent = {
  subtitle: string;
  whyItMatters: string;
  objectives: string[];
  keyTakeaways: string[];
  realWorldUse: string;
  buildYourAgent: string;
};

export const LEARNING_CONTENT: Record<ConceptId, LearningContent> = {
  openrouter: {
    subtitle: "One gateway to every major LLM",
    whyItMatters:
      "Your team won't rebuild integrations every time a new model drops. OpenRouter gives you a single API key and a model string swap.",
    objectives: [
      "Understand what OpenRouter is and why teams use it",
      "Know how to swap models without changing your app architecture",
      "Send your first chat completion through a unified API",
    ],
    keyTakeaways: [
      "OpenRouter = one API, many providers (OpenAI, Anthropic, Google, Meta…)",
      "Change model by changing a string — e.g. google/gemma-4-31b-it:free",
      "Same request shape regardless of which provider runs the model",
    ],
    realWorldUse:
      "Production apps use OpenRouter to A/B test models, fall back when one provider is down, and control cost per request.",
    buildYourAgent:
      "Start here: pick a model, send a prompt, get text back. Every agent you build starts with this call.",
  },
  "system-prompt": {
    subtitle: "Shape behavior without retraining",
    whyItMatters:
      "The system prompt is your agent's job description. It sets tone, scope, and rules before the user ever speaks.",
    objectives: [
      "Write a system prompt that constrains agent behavior",
      "See how the same model behaves differently with different prompts",
      "Know when to refuse off-topic requests via prompting",
    ],
    keyTakeaways: [
      "System prompt = instructions the model sees on every turn",
      "Use it for role, tone, scope, and output format",
      "Prompting alone can't guarantee safety — combine with guardrails later",
    ],
    realWorldUse:
      "Support bots, code reviewers, and internal assistants all start with a carefully crafted system prompt.",
    buildYourAgent:
      "Define who your agent is and what it won't do — before adding tools or memory.",
  },
  guardrails: {
    subtitle: "Deterministic safety before the LLM runs",
    whyItMatters:
      "You can't rely on the model to always follow rules. Guardrails are code that runs first — fast, testable, and predictable.",
    objectives: [
      "Distinguish guardrails from system prompts",
      "Implement input validation in your API route",
      "Block bad requests before they cost tokens or leak data",
    ],
    keyTakeaways: [
      "Guardrails = your code, not the model's choice",
      "Run them in the API route before calling the LLM",
      "Return a clear blocked message — never call the model for rejected input",
    ],
    realWorldUse:
      "Block PII, jailbreak attempts, off-topic queries, and rate-limit abuse before they hit your LLM bill.",
    buildYourAgent:
      "Add a guardrails function at the top of your /api/chat route. Every production agent needs this.",
  },
  agent: {
    subtitle: "LLM + tools = agent",
    whyItMatters:
      "Models can't fetch live data or take actions alone. Tools let the agent call your code — weather APIs, databases, Slack, anything.",
    objectives: [
      "Define a tool with description, schema, and execute function",
      "Let the model decide when to call a tool",
      "Return tool results back to the model for a natural reply",
    ],
    keyTakeaways: [
      "Agent = LLM that can call functions you define",
      "Tool description tells the model when to use it",
      "Your execute() function runs real code — the model only chooses when",
    ],
    realWorldUse:
      "Customer support agents call CRM tools. Dev agents call GitHub APIs. Sales agents query live inventory.",
    buildYourAgent:
      "Add one tool first (like weather). Once that works, add more. This is the core loop of every agent.",
  },
  "deep-agent": {
    subtitle: "Plan first, then act across many steps",
    whyItMatters:
      "Complex tasks need a plan. Deep agents break work into steps, run tools sequentially, and explain progress as they go.",
    objectives: [
      "Understand multi-step agent loops vs single tool calls",
      "Write a system prompt that forces planning before action",
      "Chain multiple tools across steps with maxSteps > 1",
    ],
    keyTakeaways: [
      "Deep agent = plan → tool → tool → tool → summarize",
      "maxSteps controls how many reasoning loops the agent gets",
      "Explicit planning in the system prompt dramatically improves reliability",
    ],
    realWorldUse:
      "Trip planners, research assistants, and onboarding workflows all use multi-step agents.",
    buildYourAgent:
      "When one tool isn't enough, increase maxSteps and tell the agent to plan first. This pattern scales to real workflows.",
  },
  "prompt-caching": {
    subtitle: "Pay once for the prefix, reuse it forever",
    whyItMatters:
      "Long system prompts and chat history are expensive to re-process. Caching stores computed states so follow-ups are faster and cheaper.",
    objectives: [
      "Understand what gets cached (system prompt + history prefix)",
      "See token savings on repeated conversations",
      "Know when caching helps vs when it doesn't",
    ],
    keyTakeaways: [
      "Caching reuses computed model states for unchanged prefix tokens",
      "First request pays full cost; follow-ups are cheaper and faster",
      "Best for long system prompts + multi-turn conversations",
    ],
    realWorldUse:
      "Support bots with long knowledge bases and coding assistants with big context windows save 50–90% on repeat calls.",
    buildYourAgent:
      "Keep your system prompt stable and append new user messages. Providers cache the prefix automatically.",
  },
  "ag-ui": {
    subtitle: "Agents that control your UI",
    whyItMatters:
      "Agents shouldn't only return text. AG-UI lets them drive live UI state — themes, forms, dashboards — via structured events.",
    objectives: [
      "Understand AG-UI events (thinking, tool_started, completed…)",
      "Connect tool results to frontend UI state",
      "Stream UI updates alongside agent responses",
    ],
    keyTakeaways: [
      "AG-UI = protocol for agent → frontend UI updates",
      "Tools can return UI state, not just text",
      "Frontend listens to events and renders live changes",
    ],
    realWorldUse:
      "Copilot-style apps where the agent fills forms, switches views, or highlights data as it works.",
    buildYourAgent:
      "Return structured uiState from your API alongside text. Your React app applies it in real time.",
  },
  observability: {
    subtitle: "See what your agent actually did",
    whyItMatters:
      "You can't fix what you can't see. Traces, token counts, costs, and evaluation scores tell you if your agent is production-ready.",
    objectives: [
      "Add tracing spans around guardrails, LLM, and tools",
      "Track token usage and estimated cost per request",
      "Evaluate response quality automatically",
    ],
    keyTakeaways: [
      "Every request should have a traceId and span timeline",
      "Log input/output tokens and cost — agents get expensive fast",
      "Automated evaluation catches regressions before users do",
    ],
    realWorldUse:
      "Datadog, LangSmith, and custom dashboards power every serious agent deployment.",
    buildYourAgent:
      "Wrap your agent loop in spans from day one. Add evaluation on the last step — you're now production-ready.",
  },
};

export function getLearningContent(conceptId: ConceptId): LearningContent {
  return LEARNING_CONTENT[conceptId];
}
