# HETIC 2026 External User Testing Protocol & Final Pre-Submission Checklist

> Follows Section 3 (*"Test with real users: ask at least two people outside your team to use it without help"*) and Section 6 (*Pre-submission checklist*) of the official HETIC 2026 Participant Guide.

---

## 1. 10-Minute External User Testing Protocol (2 Non-Team Testers)

Give two fellow students or aspiring founders the link (`http://localhost:8787` or your free Render/Railway URL) **without explaining how to click through it** (User Experience = 10% of the score!):

1. **Task given to tester:** *"Enter a startup idea (or pick one preset) and complete a full competitive diligence run until you export your Markdown brief."*
2. **Observe without intervening:** Note where they hesitate, whether they edit/reject any competitor card at Checkpoint #1, and whether Checkpoint #2 made them rethink any assumption.
3. **Record real results below** (and paste a 2-sentence summary into Devpost's *What we learned* section!):

| Tester | Background (Student / Founder) | Completed Without Help? | Total Run Time (min) | Pre → Post Confidence | 1 Concrete Insight / UX Feedback |
|---|---|---|---|---|---|
| Tester #1 | *(fill after real test)* | Yes / No | ___ min | ___/5 → ___/5 | *(e.g. "Rejected 1 enterprise competitor & changed wedge to Option B")* |
| Tester #2 | *(fill after real test)* | Yes / No | ___ min | ___/5 → ___/5 | *(fill after real test)* |

---

## 2. Official HETIC 2026 Pre-Submission Checklist (13 / 13 Items)

- [x] **The agent runs only on free models or free tiers** — Supports all 6 official HETIC Free AI Stack providers (Google AI Studio, Groq, Mistral AI, Hugging Face, OpenRouter `:free`, Ollama) + Zero-Key Judge Sandbox (`€0.00`).
- [x] **At least one human checkpoint is visible in the demo** — Features **two mandatory, server-enforced human checkpoints** (Evidence Audit + Forced Trade-Offs, and Anti-Sycophancy Red-Team + Wedge Sign-Off).
- [ ] **Demo video is 3 minutes or less, on YouTube or Vimeo** — Follow [DEMO_VIDEO_SCRIPT.md](./DEMO_VIDEO_SCRIPT.md) (`2:50` runtime) and paste your YouTube/Vimeo link on Devpost.
- [x] **Judges can test the agent without paying for anything** — Works immediately in **Judge Zero-Key Sandbox** (live URL fetch, zero API key needed) or with any free key / local Ollama. Deploy free on Render/Railway or provide 1-command `npm install && npm run build && npm start`.
- [x] **Public repository or workflow export, with setup instructions** — Published at `https://github.com/Kabirroy12345/crucible-founder-agent` with complete setup instructions in [README.md](./README.md).
- [x] **No API keys or credentials anywhere in the repository, video or export** — `.env` is gitignored, only `.env.example` exists, and browser-entered keys live strictly in memory.
- [x] **Architecture diagram added** — Both Mermaid (in `DEVPOST_SUBMISSION.md`) and a 3:2 visual diagram (`docs/architecture.svg`) are ready. *(Tip: Convert `docs/architecture.svg` to PNG or take 3–4 3:2 app screenshots for the Devpost image gallery, which accepts JPG/PNG/GIF.)*
- [x] **AI Disclosure Statement completed** — Full table with models, roles, quoted free-tier limits, call count (3 calls), token estimate (~5.1k–7.4k), and AI-assisted building declaration in `DEVPOST_SUBMISSION.md`.
- [x] **Time-Saved Report completed** — Before vs. After table + LaTeX formula (345m manual → ~12m with Crucible = 5.55h / 96.5% saved) in `DEVPOST_SUBMISSION.md`.
- [x] **Human Judgment section completed** — Clear boundary table explaining what the agent does vs. what the human decides & why in `DEVPOST_SUBMISSION.md`.
- [x] **Responsible AI section completed** — Covers data used, zero-key privacy, SSRF/ethical fetching, known limitations, bias, sycophancy mitigation, and failure cases in `DEVPOST_SUBMISSION.md`.
- [x] **Project page in English** — All submission text, UI, docs, and README are in crisp English.
- [ ] **Submitted before December 18, 2026, 5:00 PM Paris time** *(verify team of 2–4 college students is registered on Devpost!).*
