import type { ConceptId } from "@/lib/concepts";

export type QuizQuestionType =
  | "multiple_choice"
  | "true_false"
  | "multi_select";

export type QuizQuestion = {
  id: string;
  type: QuizQuestionType;
  question: string;
  options: string[];
  correctIndex?: number;
  correctIndices?: number[];
  explanation: string;
};

export type Quiz = {
  title: string;
  description: string;
  questions: QuizQuestion[];
  passScore: number;
};

export type ConceptQuizzes = {
  pre: Quiz;
  post: Quiz;
};

export const QUIZZES: Record<ConceptId, ConceptQuizzes> = {
  openrouter: {
    pre: {
      title: "Pre-lesson check: OpenRouter",
      description: "Let's see what you already know before the demo.",
      passScore: 0,
      questions: [
        {
          id: "or-pre-1",
          type: "multiple_choice",
          question: "What is the main benefit of using OpenRouter?",
          options: [
            "It trains custom models for you",
            "One API to access many LLM providers",
            "It replaces the need for a system prompt",
            "It only works with OpenAI models",
          ],
          correctIndex: 1,
          explanation:
            "OpenRouter is a unified gateway — one API key, swap models by changing a string.",
        },
        {
          id: "or-pre-2",
          type: "true_false",
          question: "You need a separate SDK integration for each LLM provider when using OpenRouter.",
          options: ["True", "False"],
          correctIndex: 1,
          explanation:
            "False. OpenRouter uses a consistent API shape across providers.",
        },
        {
          id: "or-pre-3",
          type: "multiple_choice",
          question: "How do you switch models in OpenRouter?",
          options: [
            "Redeploy your entire application",
            "Change the model string in your code",
            "Contact OpenRouter support",
            "Update your database schema",
          ],
          correctIndex: 1,
          explanation: "Just change the model ID string — e.g. anthropic/claude-3.5-haiku.",
        },
      ],
    },
    post: {
      title: "Post-lesson quiz: OpenRouter",
      description: "Confirm you can wire up OpenRouter in your own project.",
      passScore: 2,
      questions: [
        {
          id: "or-post-1",
          type: "multiple_choice",
          question: "Where should OPENROUTER_API_KEY live?",
          options: [
            "In a public .env file committed to git",
            "In server-side environment variables only",
            "Hardcoded in your React components",
            "In the browser localStorage",
          ],
          correctIndex: 1,
          explanation: "API keys must never reach the client. Use server-side env vars.",
        },
        {
          id: "or-post-2",
          type: "multi_select",
          question: "Which are valid reasons teams use OpenRouter? (Select all that apply)",
          options: [
            "A/B test different models easily",
            "Fallback when one provider is down",
            "Train models from scratch",
            "Control cost by choosing cheaper models",
          ],
          correctIndices: [0, 1, 3],
          explanation:
            "OpenRouter helps with model flexibility and cost — not training.",
        },
        {
          id: "or-post-3",
          type: "true_false",
          question: "The request format changes significantly when switching from GPT-4o to Claude via OpenRouter.",
          options: ["True", "False"],
          correctIndex: 1,
          explanation:
            "False. The AI SDK + OpenRouter provider keeps the same call shape.",
        },
        {
          id: "or-post-4",
          type: "multiple_choice",
          question: "What's the first step to build any agent in this workshop?",
          options: [
            "Add guardrails",
            "Send a prompt to an LLM via OpenRouter",
            "Build a React dashboard",
            "Set up AG-UI events",
          ],
          correctIndex: 1,
          explanation: "Every agent starts with a model call. OpenRouter is step 1.",
        },
      ],
    },
  },
  "system-prompt": {
    pre: {
      title: "Pre-lesson check: System Prompt",
      description: "Quick baseline before you shape agent behavior.",
      passScore: 0,
      questions: [
        {
          id: "sp-pre-1",
          type: "multiple_choice",
          question: "What does a system prompt do?",
          options: [
            "Trains the model on new data",
            "Sets instructions the model follows on every turn",
            "Stores chat history",
            "Encrypts user messages",
          ],
          correctIndex: 1,
          explanation: "The system prompt is persistent instructions sent with every request.",
        },
        {
          id: "sp-pre-2",
          type: "true_false",
          question: "A system prompt can completely guarantee the model never goes off-topic.",
          options: ["True", "False"],
          correctIndex: 1,
          explanation:
            "False. Prompts guide behavior but aren't deterministic — use guardrails for hard blocks.",
        },
        {
          id: "sp-pre-3",
          type: "multiple_choice",
          question: "In our movie assistant demo, what happens if you ask about Kubernetes?",
          options: [
            "It answers normally",
            "It politely refuses — movies only",
            "It crashes",
            "It calls a weather tool",
          ],
          correctIndex: 1,
          explanation: "The system prompt scopes the agent to movies only.",
        },
      ],
    },
    post: {
      title: "Post-lesson quiz: System Prompt",
      description: "Make sure you can write effective system prompts.",
      passScore: 2,
      questions: [
        {
          id: "sp-post-1",
          type: "multi_select",
          question: "What belongs in a good system prompt? (Select all that apply)",
          options: [
            "Agent role and tone",
            "Scope of what it will/won't do",
            "User's chat history",
            "Output format expectations",
          ],
          correctIndices: [0, 1, 3],
          explanation: "Role, scope, and format yes — history is separate.",
        },
        {
          id: "sp-post-2",
          type: "multiple_choice",
          question: "System prompt vs fine-tuning — which is faster to iterate?",
          options: [
            "Fine-tuning",
            "System prompt",
            "They're the same speed",
            "Neither can be changed",
          ],
          correctIndex: 1,
          explanation: "System prompts change instantly in code — no retraining needed.",
        },
        {
          id: "sp-post-3",
          type: "true_false",
          question: "You should put API keys inside the system prompt for context.",
          options: ["True", "False"],
          correctIndex: 1,
          explanation: "Never put secrets in prompts — they can leak in responses.",
        },
        {
          id: "sp-post-4",
          type: "multiple_choice",
          question: "When building your agent, write the system prompt:",
          options: [
            "After adding all tools",
            "First — before tools and guardrails",
            "Never — models don't need it",
            "Only in production",
          ],
          correctIndex: 1,
          explanation: "Define who your agent is before adding capabilities.",
        },
      ],
    },
  },
  guardrails: {
    pre: {
      title: "Pre-lesson check: Guardrails",
      description: "What do you know about blocking bad input?",
      passScore: 0,
      questions: [
        {
          id: "gr-pre-1",
          type: "multiple_choice",
          question: "Where should guardrails run?",
          options: [
            "Inside the LLM prompt only",
            "In your API route before the LLM is called",
            "In the browser after the response",
            "In the database",
          ],
          correctIndex: 1,
          explanation: "Guardrails are your server-side code — before the model runs.",
        },
        {
          id: "gr-pre-2",
          type: "true_false",
          question: "Guardrails and system prompts solve the same problem.",
          options: ["True", "False"],
          correctIndex: 1,
          explanation:
            "False. Prompts guide; guardrails deterministically block with code.",
        },
        {
          id: "gr-pre-3",
          type: "multiple_choice",
          question: "In our demo, 'Tell me a joke' is blocked because:",
          options: [
            "The model refuses jokes",
            "runInputGuardrails() rejects it in code",
            "OpenRouter blocks it",
            "The browser filters it",
          ],
          correctIndex: 1,
          explanation: "Our guardrails function blocks off-topic input before the LLM runs.",
        },
      ],
    },
    post: {
      title: "Post-lesson quiz: Guardrails",
      description: "Verify you can protect your agent in production.",
      passScore: 2,
      questions: [
        {
          id: "gr-post-1",
          type: "multiple_choice",
          question: "When a guardrail blocks a request, you should:",
          options: [
            "Still call the LLM but warn the user",
            "Return a blocked response — never call the LLM",
            "Log it and ignore",
            "Retry with a different model",
          ],
          correctIndex: 1,
          explanation: "Blocked = no LLM call. Saves cost and prevents bad output.",
        },
        {
          id: "gr-post-2",
          type: "multi_select",
          question: "Good guardrail checks include: (Select all that apply)",
          options: [
            "Off-topic detection",
            "PII / sensitive data patterns",
            "Prompt injection attempts",
            "Choosing which model to use",
          ],
          correctIndices: [0, 1, 2],
          explanation: "Model selection is config, not a guardrail.",
        },
        {
          id: "gr-post-3",
          type: "true_false",
          question: "Guardrails can be unit tested like regular functions.",
          options: ["True", "False"],
          correctIndex: 0,
          explanation: "Yes — that's a key advantage over prompt-only safety.",
        },
        {
          id: "gr-post-4",
          type: "multiple_choice",
          question: "In your agent API route, guardrails go:",
          options: [
            "After streamText() completes",
            "At the very top, before any LLM call",
            "In the React frontend",
            "In the system prompt only",
          ],
          correctIndex: 1,
          explanation: "First line of defense — top of your POST handler.",
        },
      ],
    },
  },
  agent: {
    pre: {
      title: "Pre-lesson check: Agents & Tools",
      description: "Baseline on LLM + tools.",
      passScore: 0,
      questions: [
        {
          id: "ag-pre-1",
          type: "multiple_choice",
          question: "What makes an LLM an 'agent'?",
          options: [
            "It uses a larger model",
            "It can call tools/functions you define",
            "It has a longer system prompt",
            "It runs on a GPU",
          ],
          correctIndex: 1,
          explanation: "Agent = LLM + ability to invoke your code via tools.",
        },
        {
          id: "ag-pre-2",
          type: "true_false",
          question: "The LLM executes your tool code directly inside the model.",
          options: ["True", "False"],
          correctIndex: 1,
          explanation: "False. The model chooses when; your execute() function runs the code.",
        },
        {
          id: "ag-pre-3",
          type: "multiple_choice",
          question: "What tells the model WHEN to use a tool?",
          options: [
            "The tool's description field",
            "The user's email address",
            "The model temperature",
            "The CSS theme",
          ],
          correctIndex: 0,
          explanation: "Tool description is how the model decides to call it.",
        },
      ],
    },
    post: {
      title: "Post-lesson quiz: Agents & Tools",
      description: "Confirm you can add tools to your agent.",
      passScore: 2,
      questions: [
        {
          id: "ag-post-1",
          type: "multiple_choice",
          question: "In the AI SDK, a tool needs:",
          options: [
            "Only a name",
            "Description, input schema (zod), and execute function",
            "A React component",
            "A database connection string",
          ],
          correctIndex: 1,
          explanation: "Description + schema + execute = complete tool definition.",
        },
        {
          id: "ag-post-2",
          type: "true_false",
          question: "You should show raw JSON tool output directly to end users.",
          options: ["True", "False"],
          correctIndex: 1,
          explanation: "False. Summarize tool results in natural language.",
        },
        {
          id: "ag-post-3",
          type: "multi_select",
          question: "Real tools an agent might call: (Select all that apply)",
          options: [
            "Weather API",
            "Company database query",
            "Slack message send",
            "CSS color picker in browser",
          ],
          correctIndices: [0, 1, 2],
          explanation: "Tools are server-side actions — not UI widgets.",
        },
        {
          id: "ag-post-4",
          type: "multiple_choice",
          question: "First tool to add when learning:",
          options: [
            "Ten tools at once",
            "One simple tool (e.g. weather) and verify the loop works",
            "No tools — text only forever",
            "A payment processor",
          ],
          correctIndex: 1,
          explanation: "Start with one tool. Master the loop, then expand.",
        },
      ],
    },
  },
  "deep-agent": {
    pre: {
      title: "Pre-lesson check: Deep Agents",
      description: "Multi-step agents — what do you know?",
      passScore: 0,
      questions: [
        {
          id: "da-pre-1",
          type: "multiple_choice",
          question: "A deep agent differs from a simple agent because it:",
          options: [
            "Uses a bigger model",
            "Plans first and runs multiple tool steps",
            "Doesn't use tools",
            "Only works offline",
          ],
          correctIndex: 1,
          explanation: "Deep agents plan → act → act → summarize across steps.",
        },
        {
          id: "da-pre-2",
          type: "true_false",
          question: "maxSteps: 1 is enough for a trip planning agent with weather + attractions + itinerary.",
          options: ["True", "False"],
          correctIndex: 1,
          explanation: "False. Complex tasks need maxSteps > 1 for multiple tool calls.",
        },
        {
          id: "da-pre-3",
          type: "multiple_choice",
          question: "Forcing the agent to write a plan first helps because:",
          options: [
            "It uses more tokens for fun",
            "It breaks complex tasks into ordered steps",
            "It disables tools",
            "It removes the system prompt",
          ],
          correctIndex: 1,
          explanation: "Planning dramatically improves multi-tool reliability.",
        },
      ],
    },
    post: {
      title: "Post-lesson quiz: Deep Agents",
      description: "Build multi-step workflows confidently.",
      passScore: 2,
      questions: [
        {
          id: "da-post-1",
          type: "multiple_choice",
          question: "Trip planner flow in our demo:",
          options: [
            "One tool call, done",
            "Plan → weather → attractions → itinerary",
            "Random tool order",
            "No tools, text only",
          ],
          correctIndex: 1,
          explanation: "Numbered plan first, then sequential tool execution.",
        },
        {
          id: "da-post-2",
          type: "multi_select",
          question: "Good deep agent system prompts include: (Select all)",
          options: [
            "Instruction to plan before acting",
            "Which tools exist and when to use them",
            "Step-by-step execution order",
            "User's password",
          ],
          correctIndices: [0, 1, 2],
          explanation: "Plan, tools, order — never secrets.",
        },
        {
          id: "da-post-3",
          type: "true_false",
          question: "Increasing maxSteps always makes agents better with no downside.",
          options: ["True", "False"],
          correctIndex: 1,
          explanation: "False. Higher maxSteps = more cost/latency. Tune per task.",
        },
        {
          id: "da-post-4",
          type: "multiple_choice",
          question: "When your agent needs 3+ tool calls, you should:",
          options: [
            "Put everything in one giant tool",
            "Use a deep agent pattern with planning",
            "Remove tools entirely",
            "Switch to a spreadsheet",
          ],
          correctIndex: 1,
          explanation: "Plan + multi-step is the scalable pattern.",
        },
      ],
    },
  },
  "prompt-caching": {
    pre: {
      title: "Pre-lesson check: Prompt Caching",
      description: "How much do you know about token reuse?",
      passScore: 0,
      questions: [
        {
          id: "pc-pre-1",
          type: "multiple_choice",
          question: "Prompt caching saves money by:",
          options: [
            "Deleting old messages",
            "Reusing computed states for unchanged prefix tokens",
            "Using a smaller model",
            "Removing the system prompt",
          ],
          correctIndex: 1,
          explanation: "Cached prefix = no re-computation on follow-up requests.",
        },
        {
          id: "pc-pre-2",
          type: "true_false",
          question: "The first message in a conversation gets the full caching benefit.",
          options: ["True", "False"],
          correctIndex: 1,
          explanation: "False. First request pays full cost; follow-ups benefit.",
        },
        {
          id: "pc-pre-3",
          type: "multiple_choice",
          question: "What typically gets cached?",
          options: [
            "Only the latest user message",
            "System prompt + conversation history prefix",
            "The API key",
            "Browser cookies",
          ],
          correctIndex: 1,
          explanation: "Stable prefix (system + history) is cached; new tokens are fresh.",
        },
      ],
    },
    post: {
      title: "Post-lesson quiz: Prompt Caching",
      description: "Optimize cost and latency in production.",
      passScore: 2,
      questions: [
        {
          id: "pc-post-1",
          type: "multiple_choice",
          question: "Send two messages in our demo. Request #2 is faster because:",
          options: [
            "We use a different model",
            "The system prompt + history prefix is cached",
            "The second message is shorter",
            "Caching disables the LLM",
          ],
          correctIndex: 1,
          explanation: "Prefix cache hit = less work for the provider.",
        },
        {
          id: "pc-post-2",
          type: "multi_select",
          question: "Caching works best when: (Select all)",
          options: [
            "System prompt stays stable across requests",
            "Long multi-turn conversations",
            "You change the system prompt every message",
            "Same user continues a thread",
          ],
          correctIndices: [0, 1, 3],
          explanation: "Stable prefix + continued threads = max savings.",
        },
        {
          id: "pc-post-3",
          type: "true_false",
          question: "~1000 words equals exactly 1000 tokens.",
          options: ["True", "False"],
          correctIndex: 1,
          explanation: "False. ~1000 words ≈ 1200–1500 tokens depending on content.",
        },
        {
          id: "pc-post-4",
          type: "multiple_choice",
          question: "To maximize cache hits in your agent:",
          options: [
            "Rewrite the system prompt each request",
            "Keep system prompt fixed; append new user messages",
            "Clear history every turn",
            "Disable chat history",
          ],
          correctIndex: 1,
          explanation: "Fixed system prompt + growing history = growing cached prefix.",
        },
      ],
    },
  },
  "ag-ui": {
    pre: {
      title: "Pre-lesson check: AG-UI",
      description: "Agents controlling UI — baseline check.",
      passScore: 0,
      questions: [
        {
          id: "ui-pre-1",
          type: "multiple_choice",
          question: "AG-UI lets agents:",
          options: [
            "Only return markdown text",
            "Drive live frontend UI state via events",
            "Replace React entirely",
            "Train new models",
          ],
          correctIndex: 1,
          explanation: "AG-UI = structured events that update your UI in real time.",
        },
        {
          id: "ui-pre-2",
          type: "true_false",
          question: "Theme switching in our demo happens instantly with no agent events.",
          options: ["True", "False"],
          correctIndex: 1,
          explanation: "False. You see thinking → tool_started → tool_finished → UI update.",
        },
        {
          id: "ui-pre-3",
          type: "multiple_choice",
          question: "Frontend receives UI updates via:",
          options: [
            "Page reload",
            "Streamed data-uiState and data-agUi events",
            "Email notification",
            "localStorage polling",
          ],
          correctIndex: 1,
          explanation: "The API stream sends structured data parts the client applies.",
        },
      ],
    },
    post: {
      title: "Post-lesson quiz: AG-UI",
      description: "Connect agents to your React UI.",
      passScore: 2,
      questions: [
        {
          id: "ui-post-1",
          type: "multi_select",
          question: "AG-UI event types in our demo: (Select all)",
          options: ["thinking", "tool_started", "tool_finished", "database_migrated"],
          correctIndices: [0, 1, 2],
          explanation: "thinking, tool_started, tool_finished, streaming_response, completed.",
        },
        {
          id: "ui-post-2",
          type: "multiple_choice",
          question: "When should the page theme actually change?",
          options: [
            "Immediately when user hits Send",
            "When uiState status becomes 'ready'",
            "Never — themes are static",
            "After page reload only",
          ],
          correctIndex: 1,
          explanation: "Theme applies when agent completes — not on submit.",
        },
        {
          id: "ui-post-3",
          type: "true_false",
          question: "set_ui_theme is a tool the agent calls to change UI state.",
          options: ["True", "False"],
          correctIndex: 0,
          explanation: "Yes — tools can return UI state, not just data.",
        },
        {
          id: "ui-post-4",
          type: "multiple_choice",
          question: "Copilot-style apps use AG-UI to:",
          options: [
            "Fill forms and update views as the agent works",
            "Replace all backend logic",
            "Remove the need for React",
            "Cache prompts only",
          ],
          correctIndex: 0,
          explanation: "Live UI updates as the agent progresses — that's AG-UI.",
        },
      ],
    },
  },
  observability: {
    pre: {
      title: "Pre-lesson check: Observability",
      description: "Can you debug an agent you can't see?",
      passScore: 0,
      questions: [
        {
          id: "ob-pre-1",
          type: "multiple_choice",
          question: "Why trace agent requests?",
          options: [
            "To make responses longer",
            "To see timing, tool calls, tokens, and cost per request",
            "To remove guardrails",
            "To disable streaming",
          ],
          correctIndex: 1,
          explanation: "Traces show exactly what happened inside each request.",
        },
        {
          id: "ob-pre-2",
          type: "true_false",
          question: "You can ship a production agent without any logging or evaluation.",
          options: ["True", "False"],
          correctIndex: 1,
          explanation: "False. You need observability to debug, optimize cost, and catch regressions.",
        },
        {
          id: "ob-pre-3",
          type: "multiple_choice",
          question: "A span in a trace represents:",
          options: [
            "A user click",
            "One unit of work (guardrails, LLM call, tool execution)",
            "A CSS class",
            "A database table",
          ],
          correctIndex: 1,
          explanation: "Spans nest to form a timeline of the request.",
        },
      ],
    },
    post: {
      title: "Post-lesson quiz: Observability",
      description: "Production-ready agent checklist.",
      passScore: 2,
      questions: [
        {
          id: "ob-post-1",
          type: "multi_select",
          question: "Our observability panel shows: (Select all)",
          options: [
            "Trace spans with timing",
            "Token usage and cost",
            "Automated evaluation scores",
            "User's browser history",
          ],
          correctIndices: [0, 1, 2],
          explanation: "Spans, tokens, cost, and evaluation — not browser data.",
        },
        {
          id: "ob-post-2",
          type: "multiple_choice",
          question: "Automated evaluation helps you:",
          options: [
            "Catch quality regressions before users do",
            "Remove the need for testing",
            "Disable guardrails",
            "Skip observability",
          ],
          correctIndex: 0,
          explanation: "Eval scores flag when agent quality drops.",
        },
        {
          id: "ob-post-3",
          type: "true_false",
          question: "Agents can get expensive fast — track cost per request from day one.",
          options: ["True", "False"],
          correctIndex: 0,
          explanation: "Token costs add up. Log them on every request.",
        },
        {
          id: "ob-post-4",
          type: "multiple_choice",
          question: "After this workshop, to build your own agent you need:",
          options: [
            "Only OpenRouter",
            "OpenRouter + system prompt + guardrails + tools + observability",
            "Just a React app",
            "Only prompt caching",
          ],
          correctIndex: 1,
          explanation: "The full stack: model, prompt, safety, tools, UI, and observability.",
        },
        {
          id: "ob-post-5",
          type: "multiple_choice",
          question: "Find the bug: where should guardrails run?",
          options: [
            "After streamText returns",
            "Before calling the LLM",
            "In the React component",
            "In the system prompt only",
          ],
          correctIndex: 1,
          explanation: "Guardrails must run in your API route BEFORE the LLM is called.",
        },
      ],
    },
  },
};

export function getQuiz(
  conceptId: ConceptId,
  phase: "pre" | "post",
): Quiz {
  return QUIZZES[conceptId][phase];
}

export function scoreQuiz(
  quiz: Quiz,
  answers: Record<string, number | number[]>,
): { score: number; maxScore: number; passed: boolean } {
  let score = 0;
  const maxScore = quiz.questions.length;

  for (const q of quiz.questions) {
    const answer = answers[q.id];
    if (answer === undefined) continue;

    if (q.type === "multi_select" && q.correctIndices) {
      const selected = Array.isArray(answer) ? [...answer].sort() : [];
      const correct = [...q.correctIndices].sort();
      if (
        selected.length === correct.length &&
        selected.every((v, i) => v === correct[i])
      ) {
        score += 1;
      }
    } else if (typeof answer === "number" && answer === q.correctIndex) {
      score += 1;
    }
  }

  return {
    score,
    maxScore,
    passed: score >= quiz.passScore,
  };
}
