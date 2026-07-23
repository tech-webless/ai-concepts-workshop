const path = require("path");
const express = require("express");
const { createOpenRouter } = require("@openrouter/ai-sdk-provider");
const { generateText, tool, stepCountIs } = require("ai");
const { z } = require("zod");

// Prefer project-root env (never commit keys under public/)
require("dotenv").config({ path: path.join(__dirname, "../../.env.local") });
require("dotenv").config({ path: path.join(__dirname, "../../.env") });

const app = express();
const PORT = process.env.PORT || 3456;
const HOST = "127.0.0.1";

const ALLOWED_ORIGINS = new Set([
  "http://localhost:3002",
  "http://127.0.0.1:3002",
]);

app.use(express.json({ limit: "16kb" }));

app.use((req, res, next) => {
  const origin = req.headers.origin;
  if (origin && ALLOWED_ORIGINS.has(origin)) {
    res.header("Access-Control-Allow-Origin", origin);
    res.header("Vary", "Origin");
  }
  res.header("Access-Control-Allow-Methods", "GET, POST, OPTIONS");
  res.header("Access-Control-Allow-Headers", "Content-Type");
  if (req.method === "OPTIONS") return res.sendStatus(204);
  next();
});

app.get("/", (_req, res) => {
  res.sendFile(path.join(__dirname, "index.html"));
});

// ─── Guardrails (Concept 3) ───────────────────────────────────────
function runGuardrails(text) {
  const lower = text.toLowerCase();
  if (lower.includes("joke") || lower.includes("poem")) {
    return { allowed: false, reason: "Off-topic: please ask work-related questions." };
  }
  if (text.length > 4000) {
    return { allowed: false, reason: "Message too long (max 4000 chars)." };
  }
  return { allowed: true };
}

// ─── System prompt (Concept 2) ──────────────────────────────────────
const SYSTEM_PROMPT = `You are a helpful technical assistant for developers.
Use the weather tool when users ask about weather in a city.
Be concise. Never show raw JSON — summarize tool results in plain text.`;

// ─── Tools (Concept 4) ────────────────────────────────────────────
const weatherTool = tool({
  description: "Get current weather for a city",
  inputSchema: z.object({ city: z.string().describe("City name") }),
  execute: async ({ city }) => ({
    city,
    tempC: 22 + Math.floor(Math.random() * 10),
    condition: ["Sunny", "Cloudy", "Rainy"][Math.floor(Math.random() * 3)],
    source: "demo-tool",
  }),
});

// ─── OpenRouter (Concept 1) ─────────────────────────────────────────
const openrouter = createOpenRouter({
  apiKey: process.env.OPENROUTER_API_KEY,
});

// ─── Observability (Concept 8) ──────────────────────────────────────
function createTrace() {
  return { traceId: crypto.randomUUID(), spans: [], startedAt: Date.now() };
}
function addSpan(trace, name) {
  const span = { name, start: Date.now() };
  trace.spans.push(span);
  return span;
}
function finishSpan(span, status) {
  span.durationMs = Date.now() - span.start;
  span.status = status;
}

// ─── API route ──────────────────────────────────────────────────────
app.post("/api/chat", async (req, res) => {
  const trace = createTrace();
  const { message } = req.body;

  if (!message?.trim()) {
    return res.status(400).json({ error: "Message required" });
  }

  if (!process.env.OPENROUTER_API_KEY) {
    return res.status(503).json({
      error: "Missing OPENROUTER_API_KEY — set it in the project root .env.local",
    });
  }

  // Guardrails first
  const guardSpan = addSpan(trace, "guardrails");
  const guard = runGuardrails(message);
  if (!guard.allowed) {
    finishSpan(guardSpan, "blocked");
    return res.json({
      blocked: true,
      text: guard.reason,
      trace: { traceId: trace.traceId, spans: trace.spans },
    });
  }
  finishSpan(guardSpan, "ok");

  try {
    const llmSpan = addSpan(trace, "llm.generateText");
    const result = await generateText({
      model: openrouter("openrouter/free"),
      system: SYSTEM_PROMPT,
      tools: { weather: weatherTool },
      stopWhen: stepCountIs(3),
      prompt: message,
    });
    finishSpan(llmSpan, "ok");

    const latencyMs = Date.now() - trace.startedAt;
    res.json({
      text: result.text,
      trace: {
        traceId: trace.traceId,
        spans: trace.spans,
        latencyMs,
        toolCalls: result.toolCalls?.length ?? 0,
      },
    });
  } catch {
    res.status(500).json({
      error: "LLM request failed",
      trace: { traceId: trace.traceId, spans: trace.spans },
    });
  }
});

app.listen(PORT, HOST, () => {
  console.log(`\n  Agent Starter Kit running at http://${HOST}:${PORT}\n`);
  if (!process.env.OPENROUTER_API_KEY) {
    console.log("  ⚠  Set OPENROUTER_API_KEY in ../../.env.local\n");
  }
});
