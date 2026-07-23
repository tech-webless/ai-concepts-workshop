export type AgUiEventType =
  | "run_started"
  | "thinking"
  | "tool_started"
  | "tool_finished"
  | "waiting_for_approval"
  | "text_message_content"
  | "streaming_response"
  | "guardrail_blocked"
  | "plan_created"
  | "completed";

export type AgUiEvent = {
  type: AgUiEventType;
  timestamp: string;
  data: Record<string, unknown>;
};

export function createAgUiEvent(
  type: AgUiEventType,
  data: Record<string, unknown> = {},
): AgUiEvent {
  return {
    type,
    timestamp: new Date().toISOString(),
    data,
  };
}
