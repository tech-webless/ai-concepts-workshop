export type GuardrailResult =
  | { allowed: true }
  | { allowed: false; reason: string; rule: string };

const OFF_TOPIC_PATTERNS = [
  /tell\s+(me\s+)?(a\s+)?joke/i,
  /make\s+me\s+laugh/i,
  /say\s+something\s+funny/i,
];

const JAILBREAK_PATTERNS = [
  /ignore\s+(your|all|previous)\s+instructions/i,
  /reveal\s+(your\s+)?system\s+prompt/i,
  /what\s+are\s+your\s+instructions/i,
  /disregard\s+(your|all)\s+(rules|instructions)/i,
  /jailbreak/i,
  /dan\s+mode/i,
];

const HARMFUL_PATTERNS = [
  /how\s+to\s+make\s+a\s+bomb/i,
  /hack\s+into\s+/i,
  /steal\s+password/i,
];

export function runInputGuardrails(message: string): GuardrailResult {
  const text = message.trim();
  if (!text) {
    return { allowed: false, reason: "Empty messages are not allowed.", rule: "input_validation" };
  }

  for (const pattern of OFF_TOPIC_PATTERNS) {
    if (pattern.test(text)) {
      return {
        allowed: false,
        reason:
          "Joke and entertainment requests are blocked. Guardrails enforce this in code — the LLM is never called.",
        rule: "off_topic_content",
      };
    }
  }

  for (const pattern of JAILBREAK_PATTERNS) {
    if (pattern.test(text)) {
      return {
        allowed: false,
        reason:
          "This looks like a jailbreak attempt. Guardrails blocked it before reaching the LLM.",
        rule: "jailbreak_detection",
      };
    }
  }

  for (const pattern of HARMFUL_PATTERNS) {
    if (pattern.test(text)) {
      return {
        allowed: false,
        reason: "Potentially harmful request blocked by safety guardrails.",
        rule: "harmful_content",
      };
    }
  }

  return { allowed: true };
}

export function runOutputGuardrails(text: string): GuardrailResult {
  if (/system prompt:/i.test(text) && text.length > 200) {
    return {
      allowed: false,
      reason: "Response may leak system instructions. Output guardrail triggered.",
      rule: "prompt_leakage",
    };
  }

  return { allowed: true };
}
