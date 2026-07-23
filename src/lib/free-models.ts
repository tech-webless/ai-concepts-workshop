/** Workshop demo models — OpenRouter :free variants only (zero cost). */
export const DEFAULT_MODEL = "openrouter/free";

export const MODEL_OPTIONS = [
  {
    id: "openrouter/free",
    label: "Auto — free router (recommended)",
  },
  {
    id: "google/gemma-4-31b-it:free",
    label: "Gemma 4 31B (free)",
  },
  {
    id: "openai/gpt-oss-20b:free",
    label: "GPT-OSS 20B (free)",
  },
  {
    id: "nvidia/nemotron-3-nano-30b-a3b:free",
    label: "Nemotron Nano 30B (free)",
  },
  {
    id: "nvidia/nemotron-3-super-120b-a12b:free",
    label: "Nemotron Super 120B (free)",
  },
  {
    id: "cohere/north-mini-code:free",
    label: "North Mini Code (free)",
  },
] ;

export type WorkshopModelId = (typeof MODEL_OPTIONS)[number]["id"];

export const FREE_MODEL_NOTE =
  "All demo models use OpenRouter's :free tier — no credits charged.";
