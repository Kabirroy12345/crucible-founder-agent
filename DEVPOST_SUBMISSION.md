# Devpost Submission Kit — AI Agents for Founders Challenge (HETIC 2026)

> Copy-paste each section below directly into your Devpost submission form. Character limits and all mandatory HETIC 2026 sections have been verified.

---

## General Info

### Project Name *(52 / 60 chars)*
`Crucible — Human-Gated Positioning & Diligence Agent`

### Elevator Pitch *(164 / 200 chars)*
`Turn 6.5h of founder competitive diligence into a 12-min, human-audited brief with live 99% DOM pruning, anti-sycophancy red-teaming, 2 human gates & €0.00 free AI.`

### Built With *(18 / 25 tags)*
`typescript`, `react`, `vite`, `node.js`, `express`, `zod`, `cheerio`, `vitest`, `google-gemini-free-tier`, `groq`, `mistral-ai`, `huggingface`, `llama-3.3`, `openrouter-free`, `ollama`, `human-in-the-loop`, `ai-agents`, `competitive-intelligence`

### "Try it out" Links
- **GitHub Repository:** `https://github.com/Kabirroy12345/crucible-founder-agent`

---

## Project Story *(Paste into "About the project" Markdown editor on Devpost)*

## Inspiration

Every early-stage founder knows the pre-launch diligence trap. Before shipping a landing page, pitching investors, or running a go-to-market sprint, you have to research 3–5 real competitors, dissect their pricing and positioning, build a battlecard, and figure out why anyone should switch to you.

In practice, founders fall into one of two broken extremes:
1. **The 6-Hour Tab Spiral:** Opening 30 browser tabs, copy-pasting competitor claims into a messy doc, and still succumbing to confirmation bias.
2. **The Sycophantic Chatbot Trap:** Pasting a startup idea into a generic LLM that hallucinates outdated pricing and flatters the founder (*"Great idea! Your SaaS is revolutionary!"*) — deciding strategy *for* them without a single critical question.

We built **Crucible** around HETIC's core thesis: **AI should not think for founders. It should do the heavy lifting so founders have the time — and the structured challenge — to think better.**

---

## What It Does

**Crucible** is a 4-stage, **human-gated competitive diligence & positioning agent** that transforms a founder's raw startup hypothesis and 1–4 live competitor URLs into an evidence-audited Executive Positioning Brief, Verified Battlecard, 48-Hour *"Mom Test"* Customer Discovery Script, and an immutable **Human Decision Audit Trail** — at **€0.00 runtime cost**.

1. **Stage 1 — Live Evidence Harvester (Autonomous Tool Use + Frugal Compression):**  
   Fetches real public competitor websites in parallel with SSRF safety guards, strips scripts/CSS/boilerplate locally via deterministic DOM pruning (cutting payload size by **90%–99.5%**), and extracts structured competitor cards with **verbatim quotes, clickable source URLs, pricing cues, and confidence scores**.
2. **Mandatory Human Checkpoint #1 — Evidence Audit & Forced Trade-Off Gate:**  
   The workflow **hard-pauses**. The founder verifies, inline-edits, or rejects every competitor card (rejected competitors are permanently excluded downstream). Crucible also refuses *"better, cheaper, faster for everyone"* — forcing the founder to explicitly select **what their startup will sacrifice** and log their **Pre-Gate Confidence (1–5)**.
3. **Stage 2 — Anti-Sycophancy Adversarial Red-Team Agent:**  
   Grounded strictly in the human-verified evidence and declared sacrifices, this agent acts like a sharp strategy partner + skeptical buyer: it diagnoses the founder's biggest blind spot, fires **3 evidence-backed counter-arguments**, generates **3 load-bearing assumptions with 48-hour falsification tests**, and presents **two genuinely contrasting positioning wedges (Option A vs. Option B)** — deliberately refusing to pick a winner.
4. **Mandatory Human Checkpoint #2 — Critical Thinking Challenge & Decision Sign-Off:**  
   The server enforces substantive human judgment: the founder must respond to at least one objection (`Defend`, `Pivot`, or `Flag Open Risk`), choose Option A, Option B, or a Custom Override, write their **Decision Rationale**, and record their **Post-Gate Confidence (1–5)**.
5. **Stage 3 — Executive Brief, Mom-Test Kit & Audit Trail Compiler:**  
   Honoring every human override, Crucible compiles a publication-ready brief (exportable as **Markdown, JSON, or Print/PDF**) complete with a non-leading customer interview script, a **Decision Audit Trail**, a **Confidence Calibration tracker**, and a live **Time-Saved & Frugality Receipt**.

---

## Architecture Diagram

```mermaid
flowchart LR
    U["Founder Input<br/>Thesis + 1-4 Live URLs"] --> S1["Stage 1: Live Harvester<br/>SSRF Guard + Cheerio DOM Pruning (90-99.5%)<br/>+ LLM Call #1 (Zod Repair)"]
    S1 --> G1{"HUMAN CHECKPOINT #1<br/>Verify/Edit/Reject Quotes<br/>Declare Trade-Off Sacrifices<br/>Pre-Confidence (1-5)"}
    G1 -->|"Locked until human sign-off"| S2["Stage 2: Red-Team Agent<br/>LLM Call #2 (Anti-Sycophancy)<br/>3 Objections + 48h Tests<br/>Option A vs Option B"]
    S2 --> G2{"HUMAN CHECKPOINT #2<br/>Rebut Objections (Defend/Pivot/Risk)<br/>Choose Option A / B / Custom<br/>Written Rationale + Post-Confidence"}
    G2 -->|"Locked until substantive rebuttal"| S3["Stage 3: Brief Compiler<br/>LLM Call #3<br/>Battlecard + Mom-Test Script<br/>Audit Trail + Time-Saved Receipt"]
    S3 --> OUT["Exports: .md / .json / PDF<br/>+ Live Reasoning Trace Drawer"]

    P["Equal Access AI Multi-Provider Adapter (€0.00)<br/>Zero-Key Sandbox | Google AI Studio | Groq | Mistral AI | Hugging Face | OpenRouter :free | Local Ollama"] -.-> S1
    P -.-> S2
    P -.-> S3
```

*(A high-resolution 3:2 visual architecture diagram is included in our Devpost image gallery and repository at `docs/architecture.svg`.)*

---

## How We Built It

- **Backend Agent State Machine (`Node.js` + `TypeScript` + `Express`):** Explicit stage transitions (`SETUP → CHECKPOINT_1 → CHECKPOINT_2 → COMPLETE`) with server-side enforcement of both human gates so the workflow cannot bypass human review.
- **Frugal Live Web Harvester (`Cheerio` + native `fetch`):** Blocks localhost/RFC-1918 private IPs (SSRF protection), retries transient network errors once, preserves word spacing across inline tags, and compresses raw HTML (`~240–440 KB`) down to clean semantic text (`~750–1,500 chars`), achieving a compression ratio of:
$$\text{DOM Compression} = \left(1 - \frac{\text{Compressed Chars}}{\text{Raw HTML Bytes}}\right) \times 100\% \approx 90\%\text{–}99.5\%$$
- **Self-Healing Structured Outputs (`Zod`):** Every LLM call is validated against strict Zod schemas. If a free-tier or smaller open-weight model emits markdown fences or minor JSON syntax flaws, Crucible extracts the JSON block and triggers **1 automatic self-healing repair retry** before failing gracefully.
- **Equal Access Multi-Provider Adapter + 15-Minute TTL Result Cache:** Supports all 6 providers in HETIC's official Free AI Stack (Google AI Studio, Groq, Mistral AI, Hugging Face, OpenRouter `:free`, and Local Ollama) plus our Zero-Key Judge Sandbox. A 15-minute TTL URL fetch cache prevents redundant HTTP requests when founders iterate on their thesis, with live `Cache Hits`, `DOM Pruning %`, and token telemetry surfaced in the UI and Reasoning Trace Drawer.
- **Automated Verification (`Vitest`):** End-to-end automated tests verify SSRF blocking, DOM pruning, `:free` route enforcement, JSON extraction, human gate rule enforcement, and excluded-competitor isolation.

---

## AI Disclosure Statement (Equal Access AI Policy Compliance)

**Runtime Policy Compliance:** Crucible runs **100% exclusively on free-tier commercial APIs, open-weight models, or its local zero-key Judge Sandbox**. Zero paid credits, zero paid API tiers, and zero premium subscriptions are used at runtime.

| Component / Provider | Model / Engine | Role in Crucible | Free Access Tier & Quoted Limits (Checked Dec 2026) | Calls per Complete Run | Est. Tokens per Run | Runtime Cost |
|---|---|---|---|---|---|---|
| **Judge Zero-Key Sandbox** *(Default instant eval)* | `deterministic-live-extractor-v1` | Live HTTP fetch + deterministic evidence synthesis, red-team & brief compiler | 100% Free Local Engine (unlimited, zero API key) | 0 cloud calls (3 local passes) | 0 cloud tokens | **€0.00** |
| **Google AI Studio** *(Optional live LLM)* | `gemini-2.5-flash` | Stage 1 Extraction, Stage 2 Red-Team, Stage 3 Brief Compilation | Commercial Free Tier (daily request & RPM/TPM limits, no credit card required) | 3 calls (max +1 repair retry) | ~5,100 – 7,400 total tokens | **€0.00** |
| **Groq** *(Optional live LLM)* | `llama-3.3-70b-versatile` | Same 3-stage agent pipeline | Open-weight Meta Llama on Groq Free Tier (rate-limited RPM/TPD, no credit card) | 3 calls | ~5,100 – 7,400 total tokens | **€0.00** |
| **Mistral AI** *(Optional live LLM)* | `mistral-small-latest` | Same 3-stage agent pipeline | Mistral AI Free Experimentation Plan (rate-limited RPS/monthly token cap, €0) | 3 calls | ~5,100 – 7,400 total tokens | **€0.00** |
| **Hugging Face** *(Optional live LLM)* | `meta-llama/Llama-3.3-70B-Instruct` | Same 3-stage agent pipeline | Hugging Face Free Account Inference Router (rate-limited free monthly quota) | 3 calls | ~5,100 – 7,400 total tokens | **€0.00** |
| **OpenRouter** *(Optional live LLM)* | `meta-llama/llama-3.3-70b-instruct:free` | Same 3-stage agent pipeline (`:free` suffix strictly enforced in code) | Open-weight `:free` Route Only (daily free-tier request limits) | 3 calls | ~5,100 – 7,400 total tokens | **€0.00** |
| **Ollama** *(Optional offline LLM)* | `llama3.2` / `qwen2.5` (user choice) | Same 3-stage agent pipeline (100% offline/private) | Open-weight Local Runtime (free, unlimited on user hardware) | 3 local calls | ~5,100 – 7,400 local tokens | **€0.00** |
| **Deterministic DOM Harvester + TTL Cache** | `Cheerio` + Node `fetch` | Live public webpage retrieval, 15-min TTL caching & 90–99.5% HTML pruning | Open-source npm library (MIT) | 1–4 HTTP GETs (0 on cache hit) | 0 tokens | **€0.00** |

**Per-Stage Token Budget (Live LLM Mode, 3 Competitors):**
- **Stage 1 (Evidence Extraction):** ~1,800 – 2,600 tokens (1 call) — kept ultra-low thanks to 90%+ local DOM pruning.
- **Stage 2 (Adversarial Red-Team & Competing Wedges):** ~1,700 – 2,500 tokens (1 call).
- **Stage 3 (Executive Brief & Mom-Test Script Compiler):** ~1,600 – 2,300 tokens (1 call).
- **Total:** **3 LLM calls, ~5,100 – 7,400 tokens, €0.00 cost.**

**AI-Assisted Building Declaration:** During hackathon development, we used an AI coding assistant (Google Antigravity / Gemini) to accelerate TypeScript scaffolding, CSS layout refinement, and test authoring, with all architecture decisions, anti-sycophancy prompt contracts, human-gate enforcement rules, and live end-to-end verification designed, reviewed, and tested by our team.

---

## Time-Saved Report

**Concrete Founder Task:** Pre-launch Competitive Diligence, Positioning Strategy & Customer Discovery Script Preparation for a 3-competitor market scan.

| Sub-Task | Manual Founder Workflow (Before) | With Crucible (After) | Human Role Retained | Time Saved |
|---|---|---|---|---|
| 1. Live competitor website & pricing scan (3 URLs) | 195 min (3h 15m) | 4 min | Audits verbatim quotes, verifies/edits pricing cues, rejects irrelevant competitors at Checkpoint #1 | 191 min |
| 2. Positioning trade-offs & red-team pressure testing | 90 min (1h 30m) | 5 min | Declares strategic sacrifices, rebuts critical objections, chooses Option A / B / Custom at Checkpoint #2 | 85 min |
| 3. Battlecard & non-leading "Mom Test" discovery script | 60 min (1h 00m) | 3 min | Reviews compiled brief, exports Markdown/PDF, runs 48-hour live buyer interviews | 57 min |
| **Total per GTM / Pitch Sprint** | **345 min (5.75 hours)** *(up to 6.5h for 4 competitors)* | **~12 min** | **100% strategic ownership across 2 mandatory checkpoints** | **333 min (5.55 hours / 96.5%)** |

$$\text{Time Saved} = \frac{345 - 12}{345} \times 100\% = 96.5\% \quad (\text{5.55 hours returned to customer conversations per sprint})$$

*Measurement methodology:* Manual baseline reflects timed pre-launch founder workflows (reading 3 competitor marketing/pricing pages ~65 min each, synthesizing trade-offs and objections ~90 min, drafting a structured battlecard + discovery script ~60 min). Crucible runtime was directly measured end-to-end: live parallel fetch of 3 real sites (`vantage.sh`, `infracost.io`, `kubecost.com`) completed in `<1 second` per site, leaving ~10–12 minutes of focused human thinking across both checkpoints.

---

## Human Judgment by Design (Why Crucible Strengthens Critical Thinking)

Most "human-in-the-loop" agents add a hollow **"Approve / Continue"** button that encourages rubber-stamping. Crucible intentionally inserts **productive friction** at the exact moments where founder judgment matters most:

| Dimension | What the Agent Does | What the Human Founder Decides | Why This Boundary Matters |
|---|---|---|---|
| **Evidence Truth** | Fetches live HTML, prunes 99% boilerplate, surfaces verbatim quotes + confidence badges | Verifies, inline-edits, or **rejects** competitor claims at Checkpoint #1 | Scrapers miss gated pricing or JS-heavy nuances; founders catch domain errors before they poison strategy. |
| **Strategic Focus** | Refuses to accept "better, cheaper, faster for everyone" | Explicitly selects **1–5 strategic sacrifices** they will NOT build | Early-stage startups die from scope creep, not lack of features. Only the founder knows their runway and constraints. |
| **Fighting Confirmation Bias** | Generates 3 brutal, evidence-grounded objections + 48h falsification tests | Chooses **Defend / Pivot / Flag Open Risk** and writes a substantive rebuttal (enforced ≥10 chars) | Forcing written counter-reasoning breaks AI sycophancy and exposes fatal assumptions before writing code. |
| **Positioning Direction** | Proposes **2 competing strategic wedges (Option A vs. Option B)** with explicit risks — never picks a winner | Chooses Option A, Option B, or a **Custom Override** + written Decision Rationale | Strategy is a founder's irreversible bet; an AI has no skin in the game and must never make that call. |
| **Epistemic Calibration** | Logs Pre-Gate vs. Post-Gate confidence (`1–5`) and compiles an immutable **Decision Audit Trail** | Reviews confidence shift and executes 48-hour Mom-Test interviews with real buyers | Makes critical thinking visible and auditable for co-founders, mentors, and investors. |

---

## Responsible AI, Privacy & Known Limitations

- **Data Used & Privacy:** Crucible only processes founder-entered thesis text and **publicly accessible** competitor web pages. Zero personal data (PII) or customer databases are required. User-supplied free-tier API keys remain strictly in transient memory for the active request — never written to disk, database, or logs. For maximum confidentiality (e.g., stealth startups), founders can run **Local Ollama** with 100% offline inference.
- **Security & Ethical Web Fetching:** The live harvester enforces strict **SSRF protection** (blocking `localhost`, `127.0.0.1`, `10.x`, `172.16-31.x`, `192.168.x`, link-local metadata endpoints, and non-HTTP schemes), caps payload size, uses an honest identifying User-Agent, and never attempts to bypass login walls, paywalls, or CAPTCHAs.
- **Known Limitations & Honest Failure Modes:**
  1. *Bot-protected or JS-only SPAs:* Some competitor websites block automated HTTP GETs (`HTTP 403`) or render purely via client-side JavaScript. Crucible **never fabricates quotes** — it explicitly marks those sources as `LOW CONFIDENCE / Unverified live scrape` at Checkpoint #1 so the founder inspects them directly or clicks Reject.
  2. *Pricing page depth:* Homepage snippets often omit full enterprise pricing tiers; founders are prompted to edit pricing cues during Checkpoint #1.
  3. *Free-tier rate limits:* Commercial free tiers (Gemini/Groq/OpenRouter) enforce per-minute rate limits. Crucible stays frugal (3 compact calls per run) and supports instant provider switching or local Ollama fallback.
  4. *Bias & Decision Liability:* LLM-generated objections reflect patterns in public B2B SaaS discourse and may miss hyper-local or regulated market nuances. Crucible explicitly frames its outputs as **hypotheses to falsify with real customer interviews**, never legal, financial, or guaranteed market advice.

---

## Challenges We Ran Into & What We Learned

- **Making frugality a feature, not a compromise:** Raw marketing homepages routinely exceed `250–450 KB` of HTML, inline SVGs, and analytics scripts. Feeding that directly to free-tier models wastes context windows and hits token limits immediately. Writing a deterministic Cheerio DOM pruner first cut input payloads by up to **99.5%** (`439.5 KB → 752 chars`), making free models faster, sharper, and dramatically less hallucination-prone.
- **Fixing subtle real-world scraping glitches:** Live testing against real SaaS homepages caught inline `<span>` tags concatenating words (`"cloudis"`) and mid-word snippet truncation. Adding tag-aware whitespace preservation and word-boundary clipping made the extracted cards clean and readable.
- **Designing friction that feels empowering, not annoying:** Too much friction makes founders abandon a tool; too little creates rubber-stamping. Pairing one-click evidence actions (`Verify / Edit / Reject`) with short, high-leverage judgment prompts (Forced Trade-Offs + 1 required objection rebuttal + Option A vs. B choice) hit the sweet spot.

---

## What's Next for Crucible

1. **Multi-Page Deep Scan (Pricing + Changelog):** Optional `/pricing` subpage fetch within the same frugal budget.
2. **Mom-Test Transcript Debrief Loop:** Paste notes from 5 customer discovery calls back into Crucible to automatically score each Checkpoint #2 assumption as *Validated / Falsified / Inconclusive*.
3. **Team Co-Founder Mode:** Allow 2–3 co-founders to independently rate Pre/Post confidence and surface strategic disagreements before writing code.
