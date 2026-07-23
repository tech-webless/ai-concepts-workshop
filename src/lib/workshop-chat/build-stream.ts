import { createOpenRouter } from "@openrouter/ai-sdk-provider";
import {
  convertToModelMessages,
  createUIMessageStream,
  isStepCount,
  streamText,
  type UIMessage,
} from "ai";

import { createAgUiEvent } from "@/lib/ag-ui";
import { isAllowedModel, resolveAllowedModel } from "@/lib/api-security";
import { DEFAULT_MODEL, getConcept, type ConceptId } from "@/lib/concepts";
import { evaluateResponse } from "@/lib/evaluation";
import { runInputGuardrails } from "@/lib/guardrails";
import {
  addSpan,
  createTrace,
  finishSpan,
} from "@/lib/observability";
import { parseThemeIntent } from "@/lib/theme-intent";
import { getToolsForMode } from "@/lib/tools";

export type WorkshopUIMessage = UIMessage<never, Record<string, unknown>>;

export type BuildWorkshopChatStreamOptions = {
  apiKey: string;
  messages: WorkshopUIMessage[];
  conceptId: ConceptId;
  model?: string;
};

function getLastUserText(messages: WorkshopUIMessage[]): string {
  for (let index = messages.length - 1; index >= 0; index -= 1) {
    const message = messages[index];
    if (message.role !== "user") continue;
    const text = message.parts
      .filter((part) => part.type === "text")
      .map((part) => part.text)
      .join("\n")
      .trim();
    if (text) return text;
  }
  return "";
}

function countUserMessages(messages: WorkshopUIMessage[]): number {
  return messages.filter((message) => message.role === "user").length;
}

function estimateCache(
  systemPrompt: string | null | undefined,
  messageCount: number,
  requestNumber: number,
) {
  const systemTokens = Math.ceil((systemPrompt?.length ?? 0) / 4);
  const historyTokens = Math.max(0, (messageCount - 1) * 40);
  const stableTokens = systemTokens + historyTokens;
  const freshTokens = 30;
  const totalTokens = stableTokens + freshTokens;

  if (requestNumber <= 1) {
    return {
      cachedTokens: 0,
      freshTokens: totalTokens,
      savingsPercent: 0,
      requestNumber: 1,
      totalTokens,
    };
  }

  const savingsPercent = Math.round(
    (stableTokens / (stableTokens + freshTokens)) * 100,
  );

  return {
    cachedTokens: stableTokens,
    freshTokens,
    savingsPercent,
    requestNumber,
    totalTokens: stableTokens + freshTokens,
  };
}

function sleep(ms: number) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

function missingKeyStream(messages: WorkshopUIMessage[]) {
  return createUIMessageStream<WorkshopUIMessage>({
    originalMessages: messages,
    execute: async ({ writer }) => {
      const textId = "missing-key";
      writer.write({ type: "text-start", id: textId });
      writer.write({
        type: "text-delta",
        id: textId,
        delta:
          "Add your OpenRouter API key in the panel above to use the live demo.\n\nGet a free key at openrouter.ai/keys — it stays in your browser only.",
      });
      writer.write({ type: "text-end", id: textId });
    },
  });
}

export function buildWorkshopChatStream({
  apiKey,
  messages,
  conceptId,
  model,
}: BuildWorkshopChatStreamOptions) {
  if (!apiKey.trim()) {
    return missingKeyStream(messages);
  }

  const concept = getConcept(conceptId);
  const modelId = concept.features.modelSelectable
    ? resolveAllowedModel(model)
    : DEFAULT_MODEL;

  if (!isAllowedModel(modelId)) {
    return createUIMessageStream<WorkshopUIMessage>({
      originalMessages: messages,
      execute: async ({ writer }) => {
        const textId = "bad-model";
        writer.write({ type: "text-start", id: textId });
        writer.write({
          type: "text-delta",
          id: textId,
          delta: "Invalid model selection. Choose a model from the list.",
        });
        writer.write({ type: "text-end", id: textId });
      },
    });
  }

  const openrouter = createOpenRouter({ apiKey: apiKey.trim() });
  const lastUserText = getLastUserText(messages);
  const startedAt = Date.now();
  const requestNumber = countUserMessages(messages);
  const themeIntent =
    concept.id === "ag-ui" ? parseThemeIntent(lastUserText) : null;

  const agUiEvents = [
    createAgUiEvent("run_started", {
      conceptId: concept.id,
      step: concept.step,
    }),
  ];
  const trace = createTrace(concept.id, modelId);

  const pushAgUi = (
    type: Parameters<typeof createAgUiEvent>[0],
    data: Record<string, unknown> = {},
  ) => {
    agUiEvents.push(createAgUiEvent(type, data));
  };

  if (concept.id === "ag-ui" && themeIntent) {
    const confirmation =
      themeIntent === "dark"
        ? "Dark mode enabled — the page theme has been updated."
        : "Light mode enabled — the page theme has been updated.";

    return createUIMessageStream<WorkshopUIMessage>({
      originalMessages: messages,
      execute: async ({ writer }) => {
        writer.write({
          type: "data-uiState",
          data: { status: "loading" },
        });
        writer.write({
          type: "data-agUi",
          data: { events: [...agUiEvents] },
        });

        await sleep(600);
        pushAgUi("thinking", { message: "Agent received request…" });
        writer.write({
          type: "data-agUi",
          data: { events: [...agUiEvents] },
        });

        await sleep(700);
        pushAgUi("tool_started", { tool: "set_ui_theme", theme: themeIntent });
        writer.write({
          type: "data-uiState",
          data: { status: "loading", message: "Running set_ui_theme…" },
        });
        writer.write({
          type: "data-agUi",
          data: { events: [...agUiEvents] },
        });

        await sleep(800);
        pushAgUi("tool_finished", { tool: "set_ui_theme", theme: themeIntent });
        pushAgUi("streaming_response", { theme: themeIntent });
        writer.write({
          type: "data-agUi",
          data: { events: [...agUiEvents] },
        });

        await sleep(500);
        pushAgUi("completed", { latencyMs: Date.now() - startedAt });
        writer.write({
          type: "data-uiState",
          data: { status: "ready", theme: themeIntent },
        });
        writer.write({
          type: "data-agUi",
          data: { events: [...agUiEvents] },
        });

        const textId = "theme-confirm";
        writer.write({ type: "text-start", id: textId });
        for (const char of confirmation) {
          writer.write({ type: "text-delta", id: textId, delta: char });
          await sleep(18);
        }
        writer.write({ type: "text-end", id: textId });
      },
    });
  }

  let uiState: Record<string, unknown> = { status: "loading" };

  if (concept.features.guardrails) {
    const guardrailSpan = addSpan(trace, "guardrails.input", { enabled: true });
    const result = runInputGuardrails(lastUserText);
    if (!result.allowed) {
      finishSpan(guardrailSpan, "error");
      pushAgUi("guardrail_blocked", {
        rule: result.rule,
        reason: result.reason,
      });
      pushAgUi("completed", { status: "blocked" });

      return createUIMessageStream<WorkshopUIMessage>({
        originalMessages: messages,
        execute: async ({ writer }) => {
          writer.write({ type: "data-agUi", data: { events: agUiEvents } });

          const textId = "guardrail-block";
          writer.write({ type: "text-start", id: textId });
          writer.write({
            type: "text-delta",
            id: textId,
            delta: `Guardrail blocked this request.\n\n${result.reason}\n\nThe LLM was never called — this is enforced in application code, not just a system prompt.`,
          });
          writer.write({ type: "text-end", id: textId });
        },
      });
    }
    finishSpan(guardrailSpan);
  }

  pushAgUi("thinking", { message: "Preparing model request..." });

  const tools = getToolsForMode(concept.features.tools);
  const hasTools = Object.keys(tools).length > 0;
  const systemPrompt =
    concept.features.systemPrompt === null
      ? undefined
      : concept.features.systemPrompt;

  const cacheStats = concept.features.promptCaching
    ? estimateCache(systemPrompt, messages.length, requestNumber)
    : null;

  const modelSpan = addSpan(trace, "llm.streamText", {
    model: modelId,
    provider: "openrouter",
  });

  return createUIMessageStream<WorkshopUIMessage>({
    originalMessages: messages,
    execute: async ({ writer }) => {
      const modelMessages = concept.features.history
        ? await convertToModelMessages(
            messages,
            hasTools ? { tools } : undefined,
          )
        : await convertToModelMessages(
            messages.slice(-1),
            hasTools ? { tools } : undefined,
          );

      const result = streamText({
        model: openrouter(modelId),
        system: systemPrompt,
        messages: modelMessages,
        tools: hasTools ? tools : undefined,
        stopWhen: isStepCount(concept.features.maxSteps),
        onStepStart: ({ stepNumber }) => {
          pushAgUi("thinking", { step: stepNumber });
          if (concept.id === "deep-agent" && stepNumber === 1) {
            pushAgUi("plan_created", {
              steps: ["Check weather", "Search attractions", "Build itinerary"],
            });
          }
        },
        onToolExecutionStart: ({ toolCall }) => {
          pushAgUi("tool_started", { tool: toolCall.toolName });
          addSpan(trace, `tool.${toolCall.toolName}`, {
            tool: toolCall.toolName,
          });
        },
        onToolExecutionEnd: ({ toolCall, toolOutput }) => {
          pushAgUi("tool_finished", { tool: toolCall.toolName });

          if (concept.id === "ag-ui" && toolCall.toolName === "set_ui_theme") {
            const output = toolOutput as { theme?: "dark" | "light" };
            uiState = { status: "ready", theme: output.theme ?? "light" };
          }
        },
        onFinish: ({ usage, steps }) => {
          finishSpan(modelSpan);
          const toolCount = steps.flatMap((step) => step.toolCalls ?? []).length;
          trace.tokenUsage = {
            input: usage.inputTokens ?? 0,
            output: usage.outputTokens ?? 0,
            cached: cacheStats?.cachedTokens,
          };
          trace.costUsd = Number(
            (
              (usage.inputTokens ?? 0) * 0.00000015 +
              (usage.outputTokens ?? 0) * 0.0000006
            ).toFixed(6),
          );
          pushAgUi("completed", {
            toolCount,
            latencyMs: Date.now() - startedAt,
          });
        },
      });

      writer.merge(result.toUIMessageStream({ sendReasoning: false }));

      writer.write({ type: "data-agUi", data: { events: agUiEvents } });
      writer.write({ type: "data-observability", data: trace });
      writer.write({ type: "data-cache", data: cacheStats });
      if (Object.keys(uiState).length > 0) {
        writer.write({ type: "data-uiState", data: uiState });
      }

      if (concept.features.panel === "observability") {
        const text = await result.text;
        const steps = (await result.steps) ?? [];
        const toolCount = steps.flatMap((step) => step.toolCalls ?? []).length;
        const evaluation = evaluateResponse({
          usedTools: toolCount > 0,
          toolCount,
          responseLength: text.length,
          latencyMs: Date.now() - startedAt,
          tokenUsage: trace.tokenUsage,
        });
        writer.write({ type: "data-evaluation", data: evaluation });
      }
    },
  });
}
