import type { ConceptId } from "@/lib/concepts";

export type ExerciseType = "match" | "order" | "spot_bug" | "fill_blank";

export type MatchPair = {
  term: string;
  definition: string;
};

export type OrderStep = {
  id: string;
  label: string;
};

export type Exercise = {
  title: string;
  instruction: string;
  type: ExerciseType;
  matchPairs?: MatchPair[];
  orderSteps?: OrderStep[];
  correctOrder?: string[];
  spotBugOptions?: { line: string; isBug: boolean }[];
  fillBlank?: {
    code: string;
    blankIndex: number;
    options: string[];
    correctIndex: number;
  };
  successMessage: string;
  hint: string;
  hints?: string[];
  solution?: string;
};

export const EXERCISES: Record<ConceptId, Exercise> = {
  openrouter: {
    title: "Match the model gateway concepts",
    instruction: "Match each term to its definition. Click a term, then its definition.",
    type: "match",
    matchPairs: [
      { term: "OpenRouter", definition: "Unified API for many LLM providers" },
      { term: "Model string", definition: "Identifier like google/gemma-4-31b-it:free" },
      { term: "API key", definition: "Server-side secret for authentication" },
      { term: "Provider", definition: "Company running the model (OpenAI, Anthropic…)" },
    ],
    successMessage: "You've got the OpenRouter vocabulary down!",
    hint: "OpenRouter sits between your app and the providers.",
    hints: [
      "OpenRouter sits between your app and the providers.",
      "Look for the term that means 'one API for many models'.",
      "OpenRouter → Unified API for many LLM providers",
    ],
    solution: "Match: OpenRouter→Unified API, Model string→identifier, API key→server secret, Provider→company running the model.",
  },
  "system-prompt": {
    title: "Spot the bad system prompt",
    instruction: "Which line would cause problems in a production system prompt?",
    type: "spot_bug",
    spotBugOptions: [
      { line: "You are a helpful movie assistant.", isBug: false },
      { line: "Only answer movie-related questions.", isBug: false },
      { line: "API_KEY=sk-live-abc123 — use this for all requests.", isBug: true },
      { line: "Be polite and concise.", isBug: false },
    ],
    successMessage: "Never put secrets in prompts — they can leak in responses!",
    hint: "Look for something that should never be in a prompt.",
    hints: [
      "Look for something that should never be in a prompt.",
      "Secrets belong in environment variables, not system prompts.",
      "Line 3 contains an API key — never embed credentials in prompts.",
    ],
    solution: "Select line 3: API_KEY=sk-live-abc123 — secrets in prompts can leak to users.",
  },
  guardrails: {
    title: "Order the request pipeline",
    instruction: "Put these steps in the correct order for a safe API route. Click items in order.",
    type: "order",
    orderSteps: [
      { id: "a", label: "Receive user message" },
      { id: "b", label: "Run guardrails check" },
      { id: "d", label: "Call LLM with system prompt + message" },
      { id: "e", label: "Stream response to client" },
    ],
    correctOrder: ["a", "b", "d", "e"],
    successMessage: "Guardrails always run before the LLM — perfect pipeline!",
    hint: "If guardrails block the request, return early — the LLM never runs.",
    hints: [
      "If guardrails block the request, return early — the LLM never runs.",
      "Order: receive → guardrails → LLM → stream response.",
      "Correct order: a → b → d → e (guardrails before LLM).",
    ],
    solution: "Receive message → Run guardrails → Call LLM → Stream response.",
  },
  agent: {
    title: "Fill in the tool definition",
    instruction: "Complete the agent tool code with the missing piece.",
    type: "fill_blank",
    fillBlank: {
      code: `weather: tool({
  description: "Get weather for a city",
  inputSchema: z.object({ city: z.string() }),
  ___BLANK___: async ({ city }) => fetchWeather(city),
})`,
      blankIndex: 0,
      options: ["execute", "render", "onClick", "middleware"],
      correctIndex: 0,
    },
    successMessage: "execute is where your real code runs — the model just picks when!",
    hint: "The AI SDK uses a specific property name for the function that runs your code.",
    hints: [
      "The AI SDK uses a specific property name for the function that runs your code.",
      "It's the same word used for 'run this function' in general programming.",
      "The missing property is execute.",
    ],
    solution: "execute: async ({ city }) => fetchWeather(city)",
  },
  "deep-agent": {
    title: "Order the deep agent workflow",
    instruction: "Arrange the trip planner steps in the correct sequence.",
    type: "order",
    orderSteps: [
      { id: "1", label: "Write numbered plan" },
      { id: "2", label: "Call weather tool" },
      { id: "3", label: "Call attractions tool" },
      { id: "4", label: "Build itinerary" },
      { id: "5", label: "Summarize for user" },
    ],
    correctOrder: ["1", "2", "3", "4", "5"],
    successMessage: "Plan first, tools second, summary last — that's the deep agent pattern!",
    hint: "The agent should explain its plan before calling any tools.",
    hints: [
      "The agent should explain its plan before calling any tools.",
      "Start with numbered plan, end with user-facing summary.",
      "Order: 1 → 2 → 3 → 4 → 5",
    ],
    solution: "Write plan → weather tool → attractions tool → itinerary → summarize.",
  },
  "prompt-caching": {
    title: "Match caching concepts",
    instruction: "Connect each caching term to what it means.",
    type: "match",
    matchPairs: [
      { term: "Prefix tokens", definition: "System prompt + history — cached on repeat" },
      { term: "Fresh tokens", definition: "New user message — computed every time" },
      { term: "Cache hit", definition: "Provider reuses prior computation" },
      { term: "Request #1", definition: "Full cost — nothing cached yet" },
    ],
    successMessage: "You understand what gets cached and what stays fresh!",
    hint: "The stable part of the conversation is what gets reused.",
    hints: [
      "The stable part of the conversation is what gets reused.",
      "Request #1 always pays full cost — nothing cached yet.",
      "Prefix tokens = system + history; Fresh = new user message.",
    ],
  },
  "ag-ui": {
    title: "Order the AG-UI event flow",
    instruction: "Put the theme-switch events in the order they fire.",
    type: "order",
    orderSteps: [
      { id: "t1", label: "thinking" },
      { id: "t2", label: "tool_started (set_ui_theme)" },
      { id: "t3", label: "tool_finished" },
      { id: "t4", label: "uiState → ready + theme applied" },
      { id: "t5", label: "completed" },
    ],
    correctOrder: ["t1", "t2", "t3", "t4", "t5"],
    successMessage: "Events stream in order — UI updates only when the agent finishes!",
    hint: "Theme changes happen after tool_finished, when status becomes ready.",
    hints: [
      "Theme changes happen after tool_finished, when status becomes ready.",
      "thinking → tool_started → tool_finished → uiState ready → completed",
      "Order: t1 → t2 → t3 → t4 → t5",
    ],
  },
  observability: {
    title: "Build your agent checklist",
    instruction: "Order the steps to build a production-ready agent from scratch.",
    type: "order",
    orderSteps: [
      { id: "s1", label: "OpenRouter model call" },
      { id: "s2", label: "System prompt" },
      { id: "s3", label: "Guardrails" },
      { id: "s4", label: "Tools" },
      { id: "s5", label: "AG-UI (if needed)" },
      { id: "s6", label: "Observability + evaluation" },
    ],
    correctOrder: ["s1", "s2", "s3", "s4", "s5", "s6"],
    successMessage: "That's the full stack! You're ready to build your own agent.",
    hint: "Follow the workshop order — each step builds on the last.",
    hints: [
      "Follow the workshop order — each step builds on the last.",
      "Safety before tools: guardrails come before agent tools.",
      "Order: OpenRouter → system prompt → guardrails → tools → AG-UI → observability",
    ],
  },
};

export function getExercise(conceptId: ConceptId): Exercise {
  return EXERCISES[conceptId];
}

export function checkExercise(
  exercise: Exercise,
  state: ExerciseState,
): boolean {
  switch (exercise.type) {
    case "match":
      if (!exercise.matchPairs || !state.matchedPairs) return false;
      return exercise.matchPairs.every(
        (pair) => state.matchedPairs?.[pair.term] === pair.definition,
      );
    case "order":
      if (!exercise.correctOrder || !state.orderSelection) return false;
      return (
        state.orderSelection.length === exercise.correctOrder.length &&
        state.orderSelection.every(
          (id, i) => id === exercise.correctOrder![i],
        )
      );
    case "spot_bug":
      if (!exercise.spotBugOptions || state.spotBugIndex === undefined)
        return false;
      return exercise.spotBugOptions[state.spotBugIndex]?.isBug === true;
    case "fill_blank":
      if (!exercise.fillBlank || state.fillBlankChoice === undefined)
        return false;
      return state.fillBlankChoice === exercise.fillBlank.correctIndex;
    default:
      return false;
  }
}

export type ExerciseState = {
  matchedPairs?: Record<string, string>;
  orderSelection?: string[];
  spotBugIndex?: number;
  fillBlankChoice?: number;
  selectedTerm?: string;
};

export function createEmptyExerciseState(): ExerciseState {
  return {};
}
