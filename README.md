# AI Concepts Workshop

Interactive 8-step walkthrough for teaching AI agent concepts.

## Run locally

```bash
cd ai-concepts-workshop
npm install
npm run dev
```

Open [http://localhost:3002](http://localhost:3002)

On first visit, paste your **OpenRouter API key** — it is saved in your browser’s local storage only (never in this repo).

Get a free key at [openrouter.ai/keys](https://openrouter.ai/keys).

## Optional: starter kit server (port 3456)

For the standalone Express demo in `public/agent-starter-kit/`:

```bash
# Optional: add OPENROUTER_API_KEY to .env.local for npm start in the kit folder
cd public/agent-starter-kit
npm install
npm start
```

## GitHub Pages

Build a static site (no server secrets required — learners use their own keys):

```bash
# Replace with your repo name if different
GITHUB_PAGES=true NEXT_PUBLIC_BASE_PATH=/ai-concepts-workshop npm run build
```

Deploy the `out/` folder to GitHub Pages.

## Concepts (8)

1. OpenRouter
2. System Prompt
3. Guardrails
4. Agent
5. Deep Agents
6. Prompt Caching
7. AG-UI
8. Observability & Evaluation
