import type { ConceptId } from "@/lib/concepts";

export type ResourceLink = {
  label: string;
  href: string;
  description?: string;
};

export const GLOBAL_RESOURCES: ResourceLink[] = [
  {
    label: "Get OpenRouter API key",
    href: "https://openrouter.ai/keys",
    description: "Free tier available — one key for all models",
  },
  {
    label: "OpenRouter model list",
    href: "https://openrouter.ai/models",
    description: "Browse cheap & fast models",
  },
  {
    label: "Vercel AI SDK docs",
    href: "https://ai-sdk.dev/docs",
    description: "streamText, tools, agents",
  },
  {
    label: "AI SDK + OpenRouter provider",
    href: "https://ai-sdk.dev/providers/community-providers/openrouter",
    description: "Installation & setup",
  },
  {
    label: "Zod validation",
    href: "https://zod.dev",
    description: "Tool input schemas",
  },
];

export const CONCEPT_RESOURCES: Record<ConceptId, ResourceLink[]> = {
  openrouter: [
    { label: "OpenRouter quickstart", href: "https://openrouter.ai/docs/quickstart" },
    { label: "AI SDK generateText", href: "https://ai-sdk.dev/docs/reference/ai-sdk-core/generate-text" },
  ],
  "system-prompt": [
    { label: "System prompts guide", href: "https://ai-sdk.dev/docs/ai-sdk-core/prompts" },
    { label: "Prompt engineering overview", href: "https://platform.openai.com/docs/guides/prompt-engineering" },
  ],
  guardrails: [
    { label: "OWASP LLM Top 10", href: "https://owasp.org/www-project-top-10-for-large-language-model-applications/" },
    { label: "Input validation patterns", href: "https://cheatsheetseries.owasp.org/cheatsheets/Input_Validation_Cheat_Sheet.html" },
  ],
  agent: [
    { label: "AI SDK tools", href: "https://ai-sdk.dev/docs/ai-sdk-core/tools-and-tool-calling" },
    { label: "Tool calling guide", href: "https://ai-sdk.dev/docs/guides/tools" },
  ],
  "deep-agent": [
    { label: "Multi-step agents", href: "https://ai-sdk.dev/docs/agents/overview" },
    { label: "LangChain Deep Agents", href: "https://docs.langchain.com/oss/python/deepagents/overview" },
  ],
  "prompt-caching": [
    { label: "Anthropic prompt caching", href: "https://docs.anthropic.com/en/docs/build-with-claude/prompt-caching" },
    { label: "OpenRouter caching", href: "https://openrouter.ai/docs/features/prompt-caching" },
  ],
  "ag-ui": [
    { label: "AG-UI protocol", href: "https://docs.ag-ui.com" },
    { label: "Streaming custom data", href: "https://ai-sdk.dev/docs/ai-sdk-ui/streaming-data" },
  ],
  observability: [
    { label: "LangSmith tracing", href: "https://docs.smith.langchain.com/" },
    { label: "Arize AI observability", href: "https://docs.arize.com" },
  ],
};

export function getConceptResources(conceptId: ConceptId): ResourceLink[] {
  return CONCEPT_RESOURCES[conceptId];
}
