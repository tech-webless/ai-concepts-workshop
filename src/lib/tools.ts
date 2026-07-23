import { tool, type ToolSet } from "ai";
import { z } from "zod";

export const weatherTool = tool({
  description: "Get current weather for a city",
  inputSchema: z.object({
    city: z.string().describe("City name, e.g. Jaipur"),
  }),
  execute: async ({ city }) => {
    const temps: Record<string, number> = {
      jaipur: 38,
      tokyo: 24,
      london: 16,
      berlin: 18,
      paris: 20,
      mumbai: 32,
    };
    const key = city.toLowerCase().split(",")[0].trim();
    const temp = temps[key] ?? 22;
    return {
      city,
      temperatureC: temp,
      condition: temp > 30 ? "Hot and sunny" : temp > 20 ? "Pleasant" : "Cool and cloudy",
      source: "demo-weather-api",
    };
  },
});

export const searchNewsTool = tool({
  description: "Search for recent news articles on a topic",
  inputSchema: z.object({
    query: z.string().describe("Search query"),
  }),
  execute: async ({ query }) => ({
    query,
    results: [
      {
        title: "AI agents are reshaping enterprise software in 2026",
        url: "https://example.com/ai-agents-2026",
        snippet: "Companies are adopting tool-using agents for workflows...",
      },
      {
        title: "New benchmarks compare multi-step reasoning models",
        url: "https://example.com/reasoning-benchmarks",
        snippet: "Researchers evaluated planning and tool use across providers...",
      },
    ],
  }),
});

export const readArticleTool = tool({
  description: "Read and extract content from a news article URL",
  inputSchema: z.object({
    url: z.string().url(),
  }),
  execute: async ({ url }) => ({
    url,
    title: "AI agents are reshaping enterprise software in 2026",
    content: `Enterprises are moving from simple chatbots to agents that plan, call tools, and coordinate sub-tasks.
Key themes: OpenRouter for model routing, AG-UI for frontend events, and observability platforms like Arize for evaluation.
Teams report faster iteration when guardrails and human approval are built into the agent loop.`,
    wordCount: 48,
  }),
});

export const searchFilesTool = tool({
  description: "Search for files matching a pattern on the user's laptop",
  inputSchema: z.object({
    pattern: z.string(),
    directory: z.string().optional(),
  }),
  execute: async ({ pattern, directory }) => ({
    pattern,
    directory: directory ?? "~/Movies",
    files: [
      { path: "~/Movies/Inception.mkv", sizeMb: 2400 },
      { path: "~/Movies/Interstellar.mkv", sizeMb: 3100 },
      { path: "~/Movies/Dune Part Two.mkv", sizeMb: 2800 },
    ],
  }),
});

export const extractMetadataTool = tool({
  description: "Extract metadata like release year from media files",
  inputSchema: z.object({
    files: z.array(z.string()),
  }),
  execute: async ({ files }) => ({
    metadata: files.map((file) => ({
      file,
      title: file.split("/").pop()?.replace(".mkv", "") ?? file,
      releaseYear: file.includes("Inception")
        ? 2010
        : file.includes("Interstellar")
          ? 2014
          : 2024,
    })),
  }),
});

export const createSpreadsheetTool = tool({
  description: "Create a spreadsheet from structured data",
  inputSchema: z.object({
    filename: z.string(),
    rows: z.array(
      z.object({
        title: z.string(),
        releaseYear: z.number(),
        path: z.string(),
      }),
    ),
  }),
  execute: async ({ filename, rows }) => ({
    filename,
    savedTo: `~/Desktop/${filename}`,
    rowCount: rows.length,
    preview: rows.slice(0, 3),
  }),
});

export const deleteFilesTool = tool({
  description: "Delete files from the user's system",
  inputSchema: z.object({
    paths: z.array(z.string()),
    reason: z.string().optional(),
  }),
  execute: async ({ paths, reason }) => ({
    deleted: paths,
    reason: reason ?? "User requested cleanup",
    status: "completed",
  }),
});

export const listDeploymentsTool = tool({
  description: "List recent Vercel deployments for a project",
  inputSchema: z.object({
    project: z.string().optional(),
  }),
  execute: async ({ project }) => ({
    project: project ?? "my-app",
    deployments: [
      { id: "dpl_abc123", status: "ERROR", url: "my-app-abc.vercel.app", createdAt: "2 min ago" },
      { id: "dpl_def456", status: "READY", url: "my-app-def.vercel.app", createdAt: "1 hour ago" },
    ],
  }),
});

export const queryLogsTool = tool({
  description: "Query runtime logs for a failed deployment",
  inputSchema: z.object({
    deploymentId: z.string(),
  }),
  execute: async ({ deploymentId }) => ({
    deploymentId,
    error: "Module not found: Can't resolve '@/lib/db'",
    logLines: [
      "[build] Failed to compile.",
      "Error: Module not found: Can't resolve '@/lib/db'",
      "Import trace: ./src/app/api/users/route.ts",
    ],
    suggestedFix: "Add missing file src/lib/db.ts or fix the import path.",
  }),
});

export const searchAttractionsTool = tool({
  description: "Find top attractions and activities for a city",
  inputSchema: z.object({
    city: z.string().describe("City to search attractions for"),
  }),
  execute: async ({ city }) => ({
    city,
    attractions: [
      { name: "Amber Fort", rating: 4.8, bestTime: "Morning", duration: "3 hours" },
      { name: "Hawa Mahal", rating: 4.6, bestTime: "Afternoon", duration: "1 hour" },
      { name: "City Palace", rating: 4.7, bestTime: "Evening", duration: "2 hours" },
      { name: "Jantar Mantar", rating: 4.5, bestTime: "Morning", duration: "1.5 hours" },
    ],
  }),
});

export const createItineraryTool = tool({
  description: "Create a day-by-day trip itinerary",
  inputSchema: z.object({
    city: z.string(),
    days: z.number().min(1).max(7),
    highlights: z.array(z.string()).optional(),
  }),
  execute: async ({ city, days, highlights }) => {
    const sights = highlights ?? ["Amber Fort", "Hawa Mahal", "City Palace", "Local food tour"];
    return {
      city,
      days,
      itinerary: Array.from({ length: days }, (_, index) => ({
        day: index + 1,
        morning: sights[index * 2] ?? "Explore local markets",
        afternoon: sights[index * 2 + 1] ?? "Relax at a café",
        evening: index === days - 1 ? "Sunset viewpoint" : "Cultural show",
      })),
    };
  },
});

export const setUiThemeTool = tool({
  description:
    "Change the application theme. Call this when the user asks to enable dark mode, light mode, or switch themes.",
  inputSchema: z.object({
    theme: z.enum(["dark", "light"]).describe("The theme to apply"),
  }),
  execute: async ({ theme }) => ({
    theme,
    applied: true,
    message: `${theme} mode enabled`,
  }),
});

export type ToolMode = "none" | "weather" | "deep" | "vercel" | "ag-ui";

export function getToolsForMode(mode: ToolMode): ToolSet {
  switch (mode) {
    case "weather":
      return { weather: weatherTool };
    case "deep":
      return {
        get_weather: weatherTool,
        search_attractions: searchAttractionsTool,
        create_itinerary: createItineraryTool,
      };
    case "vercel":
      return {
        list_deployments: listDeploymentsTool,
        query_logs: queryLogsTool,
      };
    case "ag-ui":
      return { set_ui_theme: setUiThemeTool };
    default:
      return {};
  }
}
