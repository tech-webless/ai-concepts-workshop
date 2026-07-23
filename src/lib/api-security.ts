import { DEFAULT_MODEL, MODEL_OPTIONS } from "@/lib/free-models";

const RATE_WINDOW_MS = 60_000;
const CHAT_MAX_PER_WINDOW = 40;
const ELABORATION_MAX_PER_WINDOW = 20;

type RateBucket = { count: number; resetAt: number };

const rateBuckets = new Map<string, RateBucket>();

export function getClientIp(request: Request): string {
  const forwarded = request.headers.get("x-forwarded-for");
  if (forwarded) return forwarded.split(",")[0]?.trim() || "unknown";
  return request.headers.get("x-real-ip") ?? "unknown";
}

export function checkRateLimit(
  key: string,
  maxRequests: number,
  windowMs = RATE_WINDOW_MS,
): { ok: true } | { ok: false; retryAfterSec: number } {
  const now = Date.now();
  const bucket = rateBuckets.get(key);

  if (!bucket || now >= bucket.resetAt) {
    rateBuckets.set(key, { count: 1, resetAt: now + windowMs });
    return { ok: true };
  }

  if (bucket.count >= maxRequests) {
    return {
      ok: false,
      retryAfterSec: Math.max(1, Math.ceil((bucket.resetAt - now) / 1000)),
    };
  }

  bucket.count += 1;
  return { ok: true };
}

export function checkChatRateLimit(ip: string) {
  return checkRateLimit(`chat:${ip}`, CHAT_MAX_PER_WINDOW);
}

export function checkElaborationRateLimit(ip: string) {
  return checkRateLimit(`elaboration:${ip}`, ELABORATION_MAX_PER_WINDOW);
}

const ALLOWED_MODEL_IDS = new Set(MODEL_OPTIONS.map((option) => option.id));

export function resolveAllowedModel(requested?: string): string {
  if (requested && ALLOWED_MODEL_IDS.has(requested)) {
    return requested;
  }
  return DEFAULT_MODEL;
}

export function isAllowedModel(modelId: string): boolean {
  return ALLOWED_MODEL_IDS.has(modelId);
}

export function requireOpenRouterKey(): Response | null {
  if (!process.env.OPENROUTER_API_KEY?.trim()) {
    return Response.json(
      { error: "Server misconfigured: OPENROUTER_API_KEY is not set" },
      { status: 503 },
    );
  }
  return null;
}

export function rateLimitResponse(retryAfterSec: number): Response {
  return Response.json(
    { error: "Too many requests. Please wait and try again." },
    {
      status: 429,
      headers: { "Retry-After": String(retryAfterSec) },
    },
  );
}
