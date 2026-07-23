import { DEFAULT_MODEL, MODEL_OPTIONS } from "@/lib/free-models";

export type ConceptId =
  | "openrouter"
  | "system-prompt"
  | "guardrails"
  | "agent"
  | "deep-agent"
  | "prompt-caching"
  | "ag-ui"
  | "observability";

export type PanelType = "none" | "cache" | "ag-ui" | "observability";

export type ConceptConfig = {
  id: ConceptId;
  step: number;
  title: string;
  features: {
    systemPrompt?: string | null;
    guardrails: boolean;
    history: boolean;
    tools: "none" | "weather" | "deep" | "ag-ui";
    maxSteps: number;
    modelSelectable: boolean;
    promptCaching: boolean;
    panel: PanelType;
  };
};

const AGENT_TEXT_RULE =
  "Never show raw JSON or tool output to the user. Summarize all tool results in plain conversational text only.";

export const CONCEPTS: ConceptConfig[] = [
  {
    id: "openrouter",
    step: 1,
    title: "OpenRouter",
    features: {
      systemPrompt: "You are a concise technical educator.",
      guardrails: false,
      history: false,
      tools: "none",
      maxSteps: 1,
      modelSelectable: true,
      promptCaching: false,
      panel: "none",
    },
  },
  {
    id: "system-prompt",
    step: 2,
    title: "System Prompt",
    features: {
      systemPrompt: `You are a movie assistant.
Only answer movie-related questions.
Be polite and reply in simple English.
If the user asks about anything outside movies, politely refuse and remind them you only help with movies.`,
      guardrails: false,
      history: false,
      tools: "none",
      maxSteps: 1,
      modelSelectable: false,
      promptCaching: false,
      panel: "none",
    },
  },
  {
    id: "guardrails",
    step: 3,
    title: "Guardrails",
    features: {
      systemPrompt:
        "You are a professional technical assistant. Focus on work-related technical questions.",
      guardrails: true,
      history: false,
      tools: "none",
      maxSteps: 1,
      modelSelectable: false,
      promptCaching: false,
      panel: "none",
    },
  },
  {
    id: "agent",
    step: 4,
    title: "Agent",
    features: {
      systemPrompt: `You are a helpful assistant. Use the weather tool when users ask about current weather. Be concise. ${AGENT_TEXT_RULE}`,
      guardrails: false,
      history: true,
      tools: "weather",
      maxSteps: 3,
      modelSelectable: false,
      promptCaching: false,
      panel: "none",
    },
  },
  {
    id: "deep-agent",
    step: 5,
    title: "Deep Agents",
    features: {
      systemPrompt: `You are a trip planning deep agent.
For any trip request:
1. First write a numbered plan (3-4 steps)
2. Then execute tools one by one: weather → attractions → itinerary
Be explicit about which step you are on. ${AGENT_TEXT_RULE}`,
      guardrails: false,
      history: true,
      tools: "deep",
      maxSteps: 8,
      modelSelectable: false,
      promptCaching: false,
      panel: "none",
    },
  },
  {
    id: "prompt-caching",
    step: 6,
    title: "Prompt Caching",
    features: {
      systemPrompt: `You are an AI historian assistant with deep expertise in computing history, neural networks, transformers, and modern AI systems. Always be accurate and concise.`,
      guardrails: false,
      history: true,
      tools: "none",
      maxSteps: 1,
      modelSelectable: false,
      promptCaching: true,
      panel: "cache",
    },
  },
  {
    id: "ag-ui",
    step: 7,
    title: "AG-UI",
    features: {
      systemPrompt: `You control the application UI. When the user asks for dark mode or light mode, call set_ui_theme then confirm in one short sentence. ${AGENT_TEXT_RULE}`,
      guardrails: false,
      history: true,
      tools: "ag-ui",
      maxSteps: 2,
      modelSelectable: false,
      promptCaching: false,
      panel: "ag-ui",
    },
  },
  {
    id: "observability",
    step: 8,
    title: "Observability & Evaluation",
    features: {
      systemPrompt: `You are a helpful assistant. Use the weather tool for weather questions. Be factual. ${AGENT_TEXT_RULE}`,
      guardrails: false,
      history: true,
      tools: "weather",
      maxSteps: 3,
      modelSelectable: false,
      promptCaching: false,
      panel: "observability",
    },
  },
];

export { DEFAULT_MODEL, MODEL_OPTIONS };

export function getConcept(id: ConceptId): ConceptConfig {
  return CONCEPTS.find((item) => item.id === id) ?? CONCEPTS[0];
}

export function getConceptByStep(step: number): ConceptConfig {
  return CONCEPTS.find((item) => item.step === step) ?? CONCEPTS[0];
}
