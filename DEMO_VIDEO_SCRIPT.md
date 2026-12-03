# Crucible — 2:50 Demo Video Script & Shot List (Under 3:00 Max Limit)

> **Target Duration:** `2 minutes 50 seconds` (strictly under the HETIC 2026 3:00 limit)  
> **Resolution:** `1920×1080` (16:9), crisp browser zoom (`100%`), clear microphone, no background music louder than `-24 dB`.  
> **Live App URL:** `http://localhost:8787` (or your deployed free Render/Railway URL)

---

### [0:00 – 0:25] Hook & The Founder Problem (25s)
- **Visual:** Start on Crucible's clean Setup screen (`http://localhost:8787`), hovering gently over the hero banner and the dark top telemetry strip showing `Equal Access Runtime: €0.00`.
- **Voiceover:**  
  *"Early-stage founders lose over five and a half hours before every launch doing competitive research—opening thirty tabs, hunting for pricing cues, and trying to figure out how to stand out. Worse, when they paste their idea into a generic chatbot, it hallucinates features and flatters them with 'Great idea!'—reinforcing confirmation bias instead of critical thinking. Meet **Crucible**: a human-gated competitive diligence and positioning agent that runs 100% on free-tier and open-weight AI models, giving founders back hours while keeping human judgment firmly in charge."*

---

### [0:25 – 0:55] Stage 1: Setup, Equal Access AI & Live Harvesting (30s)
- **Visual:**
  1. Highlight the **Equal Access AI Runtime** dropdown (`Judge Zero-Key Sandbox`, `Google Gemini 2.5 Flash Free`, `Groq Llama 3.3 70B Free`, `OpenRouter :free`, `Local Ollama`) — emphasize **€0.00** and zero paid plans.
  2. Show the **CloudLedger** preset already populated with 3 real public URLs (`vantage.sh`, `infracost.io`, `kubecost.com`).
  3. Click **"Launch Stage 1: Harvest Live Evidence"**.
- **Voiceover:**  
  *"Crucible strictly obeys the Equal Access AI Policy—judges can test it immediately with zero API keys in our live-fetching Sandbox, or plug in a free Gemini, Groq, OpenRouter `:free`, or offline Ollama model. Let's run a real Seed-stage FinOps founder scenario against three live competitor websites. Behind the scenes, our SSRF-safe harvester fetches each live site and strips over 99% of HTML boilerplate locally before touching any model."*

---

### [0:55 – 1:35] Mandatory Human Checkpoint #1: Evidence Audit & Forced Trade-Offs (40s)
- **Visual:**
  1. Pause clearly on the amber **"MANDATORY HUMAN CHECKPOINT #1 · AGENT PAUSED"** banner.
  2. Scroll past the 3 live competitor cards showing **verbatim source quotes**, clickable URLs, confidence badges, and `DOM pruned 99.5%`.
  3. Click **"Edit"** on one competitor card, type a quick founder audit note (`"Verified $99/mo self-serve tier manually"`), and click **"Reject"** on another competitor (e.g., Kubecost) to demonstrate live human override!
  4. Scroll to **Forced Strategic Trade-Offs**, toggle a sacrifice chip, show the Pre-Red-Team Confidence rating (`4/5`), and click **"Approve Checkpoint #1 & Trigger Red-Team →"**.
- **Voiceover:**  
  *"Notice that Crucible stops here. It refuses to generate strategy on unchecked scrapes. At Checkpoint #1, the founder audits every verbatim quote against its live URL. Here I can inline-edit a pricing note—or reject an irrelevant competitor completely so it never pollutes my battlecard. Even more importantly, Crucible bans 'better, cheaper, faster for everyone': I have to explicitly declare what my startup will sacrifice, rate my starting confidence at 4 out of 5, and only then unlock Stage 2."*

---

### [1:35 – 2:15] Mandatory Human Checkpoint #2: Anti-Sycophancy Red-Team & Wedge Choice (40s)
- **Visual:**
  1. Show the crimson **Red-Team Blind-Spot Diagnosis** and the **3 Evidence-Grounded Objections** (`CRITICAL`, `MAJOR`, `MODERATE`).
  2. Scroll briefly across the **48-Hour Falsification Ledger** table.
  3. Scroll to **Option A vs. Option B** competing positioning wedges (+ Option C Custom Override).
  4. Click **"Prefill Sample Founder Rebuttals"** (or type a quick rebuttal on Objection #1 and rationale), adjust Post-Confidence to `3/5` (showing epistemic calibration `4/5 → 3/5`), and click **"Sign Off Decision & Compile Executive Brief →"**.
- **Voiceover:**  
  *"Now Crucible's anti-sycophancy Red-Team agent attacks my thesis using only my human-verified evidence—flagging why incumbents could absorb my feature, plus concrete 48-hour falsification tests. Crucially, the agent presents two genuinely competing positioning wedges—Option A versus Option B—and refuses to choose a winner. At Checkpoint #2, the server blocks progress until I write a substantive rebuttal, choose my wedge, record my rationale, and recalibrate my confidence."*

---

### [2:15 – 2:50] Stage 4: Executive Brief, Audit Trail, Trace Drawer & Closing (35s)
- **Visual:**
  1. Show the 3 top KPIs: **Measured Time Saved (5.5 hrs / 96.5%)**, **Confidence Calibration (4/5 → 3/5)**, and **Equal Access Frugality Receipt (€0.00 · 99.5% DOM pruning)**.
  2. Scroll cleanly through the **Verified Battlecard** (pointing out the rejected competitor is excluded!), the **48-Hour Mom-Test Script**, and the **Human Judgment Decision Audit Trail**.
  3. Click **"Reasoning Trace"** in the top navbar for 4 seconds to show every live HTTP fetch, pruning %, latency, and human gate log.
  4. Click **"Export .md"** to show instant takeaway export.
- **Voiceover:**  
  *"In twelve minutes instead of five and a half hours, I walk away with a human-signed positioning statement, a battlecard free of rejected noise, non-leading Mom-Test customer interview questions, and an immutable Decision Audit Trail showing exactly what the agent proposed versus what I decided. Every single HTTP fetch, compression metric, and human checkpoint is transparent in the Reasoning Trace drawer—and ready to export to Markdown, JSON, or PDF at zero cost. That's **Crucible**: giving founders back their time, so they can think better."*

---

### Pre-Recording Checklist
- [ ] Run `npm run build && npm start` cleanly and confirm `http://localhost:8787` opens with zero console errors.
- [ ] Verify NO `.env` keys or browser secrets appear anywhere on screen.
- [ ] Keep total video duration strictly `<= 2:55` and upload publicly/unlisted to YouTube or Vimeo.
