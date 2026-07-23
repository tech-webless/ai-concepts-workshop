"use client";

import { useChat } from "@ai-sdk/react";
import { type UIMessage } from "ai";
import { useMemo, useState, useEffect, useRef } from "react";

import { useOpenRouterKey } from "@/components/workshop/OpenRouterKeyContext";
import { useWorkshop } from "@/components/workshop/WorkshopContext";
import type { ConceptId } from "@/lib/concepts";
import { parseThemeIntent } from "@/lib/theme-intent";
import type { UiState } from "@/components/workshop/WorkshopContext";
import { WorkshopChatTransport } from "@/lib/workshop-chat/transport";

type WorkshopMessage = UIMessage<never, Record<string, unknown>>;

type ConceptChatProps = {
  conceptId: ConceptId;
  model: string;
};

export function ConceptChat({ conceptId, model }: ConceptChatProps) {
  const [input, setInput] = useState("");
  const { apiKey } = useOpenRouterKey();
  const apiKeyRef = useRef(apiKey);
  apiKeyRef.current = apiKey;
  const {
    setLiveData,
    pendingDemoMessage,
    clearPendingDemoMessage,
    setLastChatResult,
  } = useWorkshop();

  const transport = useMemo(
    () =>
      new WorkshopChatTransport({
        conceptId,
        model,
        getApiKey: () => apiKeyRef.current,
      }),
    [conceptId, model],
  );

  const { messages, sendMessage, status } = useChat<WorkshopMessage>({
    transport,
    onData: (part) => {
      if (part.type === "data-agUi") {
        setLiveData((current) => ({ ...current, agUi: part.data as never }));
      }
      if (part.type === "data-observability") {
        setLiveData((current) => ({
          ...current,
          observability: part.data as never,
        }));
      }
      if (part.type === "data-evaluation") {
        setLiveData((current) => ({
          ...current,
          evaluation: part.data as never,
        }));
      }
      if (part.type === "data-cache") {
        setLiveData((current) => ({ ...current, cache: part.data as never }));
      }
      if (part.type === "data-uiState") {
        const uiState = part.data as UiState;
        setLiveData((current) => ({
          ...current,
          uiState: { ...current.uiState, ...uiState },
        }));
      }
    },
  });

  useEffect(() => {
    if (!pendingDemoMessage) return;
    const text = pendingDemoMessage;
    clearPendingDemoMessage();
    void sendMessage({ text });
  }, [pendingDemoMessage, clearPendingDemoMessage, sendMessage]);

  useEffect(() => {
    const lastAssistant = [...messages].reverse().find((m) => m.role === "assistant");
    if (!lastAssistant) return;
    const text = lastAssistant.parts
      .filter((p) => p.type === "text")
      .map((p) => p.text)
      .join("\n")
      .trim();
    if (!text && status === "streaming") return;
    const blocked =
      text.toLowerCase().includes("guardrail blocked") ||
      text.toLowerCase().includes("blocked this request");
    setLastChatResult({ text, blocked, at: Date.now() });
  }, [messages, status, setLastChatResult]);

  const submit = async (event: React.FormEvent) => {
    event.preventDefault();
    const text = input.trim();
    if (!text || status === "streaming" || status === "submitted") return;
    setInput("");

    if (conceptId === "ag-ui" && parseThemeIntent(text)) {
      setLiveData((current) => ({
        ...current,
        uiState: {
          ...current.uiState,
          status: "loading",
        },
      }));
    }

    await sendMessage({ text });
  };

  return (
    <div className="space-y-4">
      <div className="space-y-4">
        {messages.length === 0 ? (
          <div className="rounded-xl border border-dashed border-[var(--border)] bg-[var(--panel)] p-6 text-sm text-muted">
            Type a message below to try this concept.
          </div>
        ) : null}

        {collapseAssistantMessages(messages, status).map((message) => (
          <MessageBubble
            key={message.id}
            message={message}
            isStreaming={
              status === "streaming" &&
              message.id === messages[messages.length - 1]?.id
            }
          />
        ))}

        {conceptId === "ag-ui" &&
        (status === "streaming" || status === "submitted") &&
        messages[messages.length - 1]?.role === "user" ? (
          <LoadingBubble />
        ) : null}
      </div>

      <form onSubmit={submit}>
        <div className="flex gap-2">
          <input
            value={input}
            onChange={(event) => setInput(event.target.value)}
            placeholder="Type your message..."
            className="chat-input flex-1 rounded-xl border px-4 py-3 text-sm outline-none ring-[var(--accent)] focus:ring-2"
          />
          <button
            type="submit"
            disabled={status === "streaming" || status === "submitted"}
            className="chat-send-btn rounded-xl px-5 py-3 text-sm font-medium disabled:opacity-50"
          >
            {status === "streaming" || status === "submitted"
              ? "Sending…"
              : "Send"}
          </button>
        </div>
      </form>
    </div>
  );
}

function collapseAssistantMessages(
  messages: WorkshopMessage[],
  status: "ready" | "submitted" | "streaming" | "error",
): WorkshopMessage[] {
  const collapsed: WorkshopMessage[] = [];

  for (const message of messages) {
    const previous = collapsed[collapsed.length - 1];

    if (message.role === "assistant" && previous?.role === "assistant") {
      collapsed[collapsed.length - 1] = {
        ...previous,
        parts: dedupeParts([...previous.parts, ...message.parts]),
      };
      continue;
    }

    collapsed.push({ ...message, parts: dedupeParts(message.parts) });
  }

  return collapsed.filter((message, index) => {
    if (message.role === "user") return true;

    const text = message.parts
      .filter((part) => part.type === "text")
      .map((part) => part.text)
      .join("")
      .trim();
    const isLast = index === collapsed.length - 1;
    const isStreaming = status === "streaming" || status === "submitted";

    return text.length > 0 || (isLast && isStreaming);
  });
}

function dedupeParts(parts: WorkshopMessage["parts"]): WorkshopMessage["parts"] {
  const textParts = parts.filter((part) => part.type === "text");
  const otherParts = parts.filter((part) => part.type !== "text");
  return [...textParts, ...otherParts.filter((part) => !part.type.startsWith("tool-") && part.type !== "dynamic-tool")];
}

function MessageBubble({
  message,
  isStreaming,
}: {
  message: WorkshopMessage;
  isStreaming?: boolean;
}) {
  const isUser = message.role === "user";
  const text = message.parts
    .filter((part) => part.type === "text")
    .map((part) => part.text)
    .join("\n")
    .trim();

  if (!isUser && !text && !isStreaming) return null;

  return (
    <div className={`chat-bubble flex ${isUser ? "justify-end" : "justify-start"}`}>
      <div
        className={`chat-message max-w-[90%] rounded-2xl px-4 py-3 text-sm leading-relaxed ${
          isUser ? "chat-message-user" : "chat-message-assistant"
        }`}
      >
        <p
          className={`mb-1 text-[10px] font-semibold uppercase tracking-wide ${
            isUser ? "text-white/80" : "chat-message-label"
          }`}
        >
          {isUser ? "You" : "Assistant"}
        </p>
        <div className="whitespace-pre-wrap">
          {text || (isStreaming ? "…" : null)}
        </div>
      </div>
    </div>
  );
}

function LoadingBubble() {
  return (
    <div className="chat-bubble flex justify-start">
      <div className="chat-message chat-message-assistant max-w-[90%] rounded-2xl px-4 py-3 text-sm">
        <p className="chat-message-label mb-1 text-[10px] font-semibold uppercase tracking-wide">
          Assistant
        </p>
        <div className="flex items-center gap-2 text-[var(--ink-muted)]">
          <span className="inline-flex gap-1">
            <span className="h-1.5 w-1.5 animate-bounce rounded-full bg-[var(--accent)] [animation-delay:0ms]" />
            <span className="h-1.5 w-1.5 animate-bounce rounded-full bg-[var(--accent)] [animation-delay:150ms]" />
            <span className="h-1.5 w-1.5 animate-bounce rounded-full bg-[var(--accent)] [animation-delay:300ms]" />
          </span>
          <span className="text-xs">Agent updating UI…</span>
        </div>
      </div>
    </div>
  );
}
