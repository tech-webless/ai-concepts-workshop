export type TraceSpan = {
  id: string;
  name: string;
  startTime: string;
  endTime?: string;
  durationMs?: number;
  attributes: Record<string, string | number | boolean>;
  status: "ok" | "error" | "running";
};

export type ObservabilityTrace = {
  traceId: string;
  conceptId: string;
  model: string;
  promptVersion: string;
  spans: TraceSpan[];
  tokenUsage?: {
    input: number;
    output: number;
    cached?: number;
  };
  costUsd?: number;
};

export function createTrace(
  conceptId: string,
  model: string,
): ObservabilityTrace {
  return {
    traceId: `trace_${Math.random().toString(36).slice(2, 10)}`,
    conceptId,
    model,
    promptVersion: `v${conceptId}`,
    spans: [],
  };
}

export function addSpan(
  trace: ObservabilityTrace,
  name: string,
  attributes: Record<string, string | number | boolean> = {},
): TraceSpan {
  const span: TraceSpan = {
    id: `span_${trace.spans.length + 1}`,
    name,
    startTime: new Date().toISOString(),
    attributes,
    status: "running",
  };
  trace.spans.push(span);
  return span;
}

export function finishSpan(span: TraceSpan, status: "ok" | "error" = "ok") {
  const end = Date.now();
  const start = new Date(span.startTime).getTime();
  span.endTime = new Date(end).toISOString();
  span.durationMs = end - start;
  span.status = status;
}
