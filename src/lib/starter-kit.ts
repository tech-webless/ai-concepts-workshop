export type StarterKitFile = {
  name: string;
  path: string;
  description: string;
};

export const STARTER_KIT_ALLOWED_FILES: Record<string, string> = {
  "README.md": "text/markdown; charset=utf-8",
  "package.json": "application/json; charset=utf-8",
  "package-lock.json": "application/json; charset=utf-8",
  "env.example": "text/plain; charset=utf-8",
  "server.js": "text/javascript; charset=utf-8",
  "index.html": "text/html; charset=utf-8",
};

export function starterKitFileUrl(name: string): string {
  return `/agent-starter-kit/${name}`;
}

export const STARTER_KIT_FILES: StarterKitFile[] = [
  {
    name: "README.md",
    path: starterKitFileUrl("README.md"),
    description: "Setup instructions",
  },
  {
    name: "package.json",
    path: starterKitFileUrl("package.json"),
    description: "Dependencies",
  },
  {
    name: "env.example",
    path: starterKitFileUrl("env.example"),
    description: "Points to repo-root .env.local (never put keys in public/)",
  },
  {
    name: "server.js",
    path: starterKitFileUrl("server.js"),
    description: "Full agent API",
  },
  {
    name: "index.html",
    path: starterKitFileUrl("index.html"),
    description: "Chat UI",
  },
];

export const CAPSTONE_CHECKLIST = [
  { concept: "OpenRouter", item: "createOpenRouter() with API key from .env" },
  { concept: "System Prompt", item: "SYSTEM_PROMPT constant sent on every request" },
  { concept: "Guardrails", item: "runGuardrails() before LLM — block jokes/off-topic" },
  { concept: "Agent / Tools", item: "weather tool with zod schema + execute()" },
  { concept: "Deep Agents", item: "For complex tasks: increase steps + plan in system prompt" },
  { concept: "Prompt Caching", item: "Keep system prompt stable; append history" },
  { concept: "AG-UI", item: "Stream data-uiState for live UI updates (see workshop step 7)" },
  { concept: "Observability", item: "createTrace() + spans + latency logging" },
];

export const STARTER_KIT_QUICK_START = `# 1. At repo root: cp .env.example .env.local → add OPENROUTER_API_KEY
# 2. cd public/agent-starter-kit && npm install
# 3. npm start
# 4. Open http://localhost:3456`;
