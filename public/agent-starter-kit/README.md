# Agent Starter Kit

A **complete, runnable agent** using every concept from the workshop:
OpenRouter → system prompt → guardrails → tools → observability.

## Quick start (3 minutes)

### 1. Get an API key
→ [openrouter.ai/keys](https://openrouter.ai/keys) (free tier works)

### 2. Install & configure

**Use the project root env file — do not put secrets under `public/`.**

From the workshop repo root (`ai-concepts-workshop/`):

```bash
cp .env.example .env.local
# Edit .env.local and paste your key: OPENROUTER_API_KEY=sk-or-v1-...
```

Then install starter-kit dependencies:

```bash
cd public/agent-starter-kit
npm install
```

### 3. Run

```bash
npm start
```

The server loads `OPENROUTER_API_KEY` from `../../.env.local` and binds to **127.0.0.1:3456** only.

### 4. Open in browser
→ **http://localhost:3456**

Try:
- "Explain what an LLM is" (normal chat)
- "What's the weather in Tokyo?" (tool call)
- "Tell me a joke" (guardrails block)

## Files

| File | Purpose |
|------|---------|
| `server.js` | Local API with guardrails, tools, logging |
| `index.html` | Chat UI — no build step |
| `package.json` | Dependencies |

## Security notes

- **Never** create `.env` inside `public/agent-starter-kit/` — Next.js would serve it statically.
- CORS is restricted to the workshop origin (`http://localhost:3002`).
- The back link only accepts `localhost` / `127.0.0.1` URLs.

## Copy into your project

Use this as a reference for your Next.js `/api/chat` route, or run standalone while learning.

## Docs
- [OpenRouter](https://openrouter.ai/docs)
- [Vercel AI SDK](https://ai-sdk.dev/docs)
- [Tool calling](https://ai-sdk.dev/docs/ai-sdk-core/tools-and-tool-calling)
