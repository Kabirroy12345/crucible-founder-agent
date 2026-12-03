# Crucible — Human-Gated Competitive Diligence & Positioning Agent for Founders

> **Built for the [AI Agents for Founders Challenge — HETIC 2026](https://ai-agents-founders-hetic-26.devpost.com/)**  
> *Give founders back 5.5+ hours per GTM sprint — while strengthening their critical thinking instead of replacing it.*

![Crucible Architecture](./docs/architecture.svg)

---

## Why Crucible?

Early-stage founders burn **5.5 to 6.5 hours** before every product launch, investor pitch, or GTM sprint doing competitive diligence: opening dozens of competitor tabs, hunting for pricing cues, writing battlecards, and guessing how to position against incumbents.

Generic AI chatbots fail founders in two ways:
1. **Unverified hallucination:** They invent competitor pricing and features without reading live pages or citing sources.
2. **Sycophancy & blind validation:** They flatter the founder (*"Great idea!"*) and decide strategy *for* them, reinforcing confirmation bias instead of surfacing fatal blind spots.

**Crucible fixes both** with a **4-stage, human-gated agentic pipeline** running at **€0.00 runtime cost**.

---

## Key Features

- **Live SSRF-Safe Evidence Harvester & 90–99.5% Frugal DOM Pruning:** Fetches real public competitor websites in parallel, strips scripts/styles/navigation locally via Cheerio before any LLM call, and extracts verbatim quotes, headings, and pricing cues with clickable source URLs.
- **Mandatory Human Checkpoint #1 (Evidence Audit & Forced Trade-Offs):** The pipeline **hard-pauses** so the founder verifies, inline-edits, or rejects competitor cards (rejected claims are permanently excluded downstream) and explicitly declares what strategic dimensions they are willing to **sacrifice** (no *"better, cheaper, faster for everyone"*).
- **Anti-Sycophancy Adversarial Red-Team Agent:** Pressure-tests the founder's thesis strictly against their human-verified evidence, producing 3 grounded counter-arguments, 3 load-bearing assumptions with 48-hour falsification tests, and **two genuinely competing positioning wedges (Option A vs. Option B)** without declaring a winner.
- **Mandatory Human Checkpoint #2 (Critical Thinking Sign-Off):** Enforces at least one substantive written rebuttal (Defend / Pivot / Flag Open Risk), wedge selection (Option A, Option B, or Custom Override), a written Decision Rationale, and **Post-Gate Confidence Calibration** (`Pre → Post`).
- **Executive Brief, Battlecard, Mom-Test Script & Immutable Decision Audit Trail:** Exports clean `.md`, `.json`, and print-ready PDF containing the positioning statement, verified battlecard, non-leading *"Mom Test"* customer interview script, Decision Audit Trail (*what the agent proposed vs. what the human decided*), and a live **Time-Saved & Frugality Receipt**.
- **Live Reasoning & Tool Execution Trace Drawer:** Transparently logs every HTTP fetch, compression percentage, latency, token count, JSON schema repair, and human gate transition.

---

## Equal Access AI Policy Compliance (€0.00 Runtime)

Crucible enforces **zero paid APIs and zero vendor lock-in**. Switch providers directly in the UI:

| Runtime Provider | Default Model | Access Plan | API Key Needed? |
|---|---|---|---|
| **Judge Zero-Key Sandbox** | `deterministic-live-extractor-v1` | Live HTTP fetch + 15m TTL cache + local rule engine (**€0.00**) | **No** (instant test!) |
| **Google AI Studio** | `gemini-2.5-flash` | Commercial Free Tier (daily limits, no card) | Free key |
| **Groq** | `llama-3.3-70b-versatile` | Open-weight Meta Llama on Free Tier (rate-limited) | Free key |
| **Mistral AI** | `mistral-small-latest` | Free Experimentation Plan (rate-limited) | Free key |
| **Hugging Face** | `meta-llama/Llama-3.3-70B-Instruct` | Free Account Hosted Inference API (rate-limited) | Free token |
| **OpenRouter** | `meta-llama/llama-3.3-70b-instruct:free` | Strictly enforces `:free` routes in code | Free key |
| **Ollama (Local)** | `llama3.2` (configurable) | 100% offline open-weight local runtime (unlimited) | **No** |

> **Security:** User-entered keys stay strictly in browser/request memory and are **never** logged, saved to disk, or committed.

---

## Quick Start (Test Locally in 60 Seconds at €0 Cost)

### Prerequisites
- **Node.js 20+** (tested on Node v24.8.0) and `npm`

### 1. Install & Run
```bash
git clone https://github.com/Kabirroy12345/crucible-founder-agent.git
cd crucible-founder-agent
npm install
npm run dev
```
Open **http://localhost:5173** (API runs on `http://localhost:8787`).

### 2. Optional: Configure Free-Tier Keys via `.env`
```bash
cp .env.example .env
# Add a free GEMINI_API_KEY, GROQ_API_KEY, OPENROUTER_API_KEY, or point OLLAMA_BASE_URL to local Ollama.
# Or leave blank and test immediately with "Judge Zero-Key Sandbox" or paste a free key in the UI!
```

### 3. Production Build & Automated Tests
```bash
npm run typecheck   # Strict TypeScript check (client + server)
npm test            # Vitest automated suite (SSRF, DOM pruning, JSON repair, Human Gate E2E)
npm run build       # Builds Vite SPA + Node server
npm start           # Serves full app on http://localhost:8787
```

---

## Project Structure

```text
Crucible_AI_Founders_Agent/
├── server/
│   ├── index.ts          # Express API & production SPA server
│   ├── types.ts          # Shared TypeScript interfaces & Zod schemas
│   ├── fetcher.ts        # SSRF-guarded live URL fetcher & frugal Cheerio DOM pruner
│   ├── llmProviders.ts   # Equal Access multi-provider adapter + JSON repair + Judge Sandbox
│   ├── prompts.ts        # Citation-enforced, anti-sycophancy prompts
│   ├── agentPipeline.ts  # 4-stage human-gated state machine, audit trail & time-saved math
│   └── presets.ts        # 3 one-click founder scenarios (FinOps, EU LegalTech, SaaS Churn)
├── src/
│   ├── App.tsx           # App shell, telemetry strip, 4-stage stepper
│   ├── api.ts            # Typed API client
│   └── components/       # SetupStep, EvidenceGateStep, RedTeamGateStep, BriefReportStep, TraceDrawer, GovernanceModal
├── tests/
│   └── pipeline.test.ts  # Automated Vitest verification suite
├── docs/
│   └── architecture.svg  # High-resolution 3:2 architecture diagram
├── DEVPOST_SUBMISSION.md # Complete Devpost project page & mandatory disclosures
└── DEMO_VIDEO_SCRIPT.md  # 2:50 demo video recording script & shot list
```

---

## License

MIT License — free for any founder, student, or hackathon participant to reuse and extend.
