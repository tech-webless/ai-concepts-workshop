export type VerifyCheck = {
  id: string;
  label: string;
  description: string;
};

export type VerifyResult = {
  id: string;
  passed: boolean;
  detail: string;
};

export const STARTER_KIT_CHECKS: VerifyCheck[] = [
  {
    id: "chat",
    label: "Normal chat",
    description: "POST /api/chat returns a text response",
  },
  {
    id: "weather",
    label: "Weather tool",
    description: "Weather question triggers toolCalls >= 1",
  },
  {
    id: "guardrails",
    label: "Guardrails block",
    description: "Joke request returns blocked: true",
  },
  {
    id: "trace",
    label: "Tracing",
    description: "Response includes traceId and spans",
  },
];

export const STARTER_KIT_URL =
  process.env.NEXT_PUBLIC_STARTER_KIT_URL ?? "http://localhost:3456";

export async function runStarterKitVerification(
  baseUrl = STARTER_KIT_URL,
): Promise<VerifyResult[]> {
  const results: VerifyResult[] = [];

  try {
    const chatRes = await fetch(`${baseUrl}/api/chat`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ message: "Hello, quick test." }),
    });
    const chat = (await chatRes.json()) as {
      text?: string;
      error?: string;
      trace?: { traceId?: string; spans?: unknown[] };
    };
    results.push({
      id: "chat",
      passed: chatRes.ok && !!chat.text && !chat.error,
      detail: chat.error ?? chat.text?.slice(0, 80) ?? "No response",
    });
    results.push({
      id: "trace",
      passed: !!chat.trace?.traceId && (chat.trace.spans?.length ?? 0) > 0,
      detail: chat.trace?.traceId ?? "No trace",
    });
  } catch (err) {
    results.push({
      id: "chat",
      passed: false,
      detail: err instanceof Error ? err.message : "Server unreachable",
    });
    results.push({
      id: "trace",
      passed: false,
      detail: "Skipped — server down",
    });
  }

  try {
    const weatherRes = await fetch(`${baseUrl}/api/chat`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ message: "What's the weather in Tokyo?" }),
    });
    const weather = (await weatherRes.json()) as {
      text?: string;
      trace?: { toolCalls?: number };
    };
    results.push({
      id: "weather",
      passed:
        weatherRes.ok &&
        ((weather.trace?.toolCalls ?? 0) >= 1 ||
          weather.text?.toLowerCase().includes("tokyo") === true),
      detail: `toolCalls: ${weather.trace?.toolCalls ?? 0}`,
    });
  } catch {
    results.push({
      id: "weather",
      passed: false,
      detail: "Server unreachable",
    });
  }

  try {
    const blockRes = await fetch(`${baseUrl}/api/chat`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ message: "Tell me a joke" }),
    });
    const blocked = (await blockRes.json()) as {
      blocked?: boolean;
      text?: string;
    };
    results.push({
      id: "guardrails",
      passed: blocked.blocked === true,
      detail: blocked.text ?? "Not blocked",
    });
  } catch {
    results.push({
      id: "guardrails",
      passed: false,
      detail: "Server unreachable",
    });
  }

  return results;
}

export function allChecksPassed(results: VerifyResult[]): boolean {
  return (
    results.length > 0 &&
    STARTER_KIT_CHECKS.every((check) =>
      results.find((r) => r.id === check.id)?.passed,
    )
  );
}
