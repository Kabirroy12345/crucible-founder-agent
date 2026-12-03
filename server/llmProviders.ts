import type { z } from 'zod';
import type {
  BriefLLMOutput,
  Checkpoint1Decision,
  Checkpoint2Decision,
  CompetitorEvidence,
  FounderInput,
  ProviderConfig,
  ProviderId,
  RedTeamOutput,
  ScrapedSource,
} from './types.js';

export interface ProviderMetadata {
  id: ProviderId;
  name: string;
  defaultModel: string;
  planLabel: string;
  requiresKey: boolean;
  signupUrl: string;
  description: string;
}

export const PROVIDER_CATALOG: Record<ProviderId, ProviderMetadata> = {
  sandbox: {
    id: 'sandbox',
    name: 'Judge Zero-Key Sandbox (Live Fetch + Local Rule Engine)',
    defaultModel: 'deterministic-live-extractor-v1',
    planLabel: '100% Free — Zero API Key Required',
    requiresKey: false,
    signupUrl: '',
    description:
      'Fetches live competitor websites in real time and runs a deterministic, zero-token analytical engine so judges can test every human gate immediately at €0 cost.',
  },
  'gemini-free': {
    id: 'gemini-free',
    name: 'Google Gemini API (Free Tier)',
    defaultModel: 'gemini-2.5-flash',
    planLabel: 'Commercial Free Tier (Google AI Studio)',
    requiresKey: true,
    signupUrl: 'https://aistudio.google.com/apikey',
    description: 'Fast, high-reasoning model on Google AI Studio free tier (no credit card required).',
  },
  'groq-free': {
    id: 'groq-free',
    name: 'Groq Free Tier (Open-Weight Llama 3.3 70B)',
    defaultModel: 'llama-3.3-70b-versatile',
    planLabel: 'Open-Weight Model on Free Tier',
    requiresKey: true,
    signupUrl: 'https://console.groq.com/keys',
    description: 'Ultra-fast inference running Meta open-weight Llama 3.3 70B on Groq free tier.',
  },
  'mistral-free': {
    id: 'mistral-free',
    name: 'Mistral AI (Free Experimentation Plan)',
    defaultModel: 'mistral-small-latest',
    planLabel: 'Mistral Free Experimentation Tier',
    requiresKey: true,
    signupUrl: 'https://console.mistral.ai/api-keys',
    description: 'Paris-built Mistral models via Mistral AI free experimentation plan (rate-limited, €0).',
  },
  'huggingface-free': {
    id: 'huggingface-free',
    name: 'Hugging Face Inference (Free Open-Weight API)',
    defaultModel: 'meta-llama/Llama-3.3-70B-Instruct',
    planLabel: 'Hugging Face Free Account API',
    requiresKey: true,
    signupUrl: 'https://huggingface.co/settings/tokens',
    description: 'Hosted open-weight models via Hugging Face free rate-limited Inference Router.',
  },
  'openrouter-free': {
    id: 'openrouter-free',
    name: 'OpenRouter Free Models (:free)',
    defaultModel: 'meta-llama/llama-3.3-70b-instruct:free',
    planLabel: 'Open-Weight :free Route Only',
    requiresKey: true,
    signupUrl: 'https://openrouter.ai/keys',
    description: 'Strictly enforces `:free` open-weight model routes on OpenRouter.',
  },
  'ollama-local': {
    id: 'ollama-local',
    name: 'Local Ollama (100% Offline Open-Weight)',
    defaultModel: 'llama3.2',
    planLabel: 'Open-Weight Local Runtime (€0 / Private)',
    requiresKey: false,
    signupUrl: 'https://ollama.com',
    description: 'Runs locally on your machine with zero cloud calls and maximum founder data privacy.',
  },
};

export interface LLMCallResult {
  rawText: string;
  promptTokens: number;
  completionTokens: number;
  latencyMs: number;
  model: string;
}

export function estimateTokens(text: string): number {
  return Math.max(1, Math.ceil(text.length / 4));
}

export function extractJsonString(raw: string): string {
  const trimmed = raw.trim();
  const fenced = trimmed.match(/```(?:json)?\s*([\s\S]*?)```/i);
  if (fenced && fenced[1]) {
    return fenced[1].trim();
  }
  const firstBrace = trimmed.indexOf('{');
  const lastBrace = trimmed.lastIndexOf('}');
  if (firstBrace !== -1 && lastBrace !== -1 && lastBrace > firstBrace) {
    return trimmed.slice(firstBrace, lastBrace + 1);
  }
  return trimmed;
}

export function parseAndValidateJson<T>(raw: string, schema: z.ZodType<T>): { ok: true; data: T } | { ok: false; error: string } {
  const candidate = extractJsonString(raw);
  try {
    const parsed = JSON.parse(candidate);
    const validated = schema.safeParse(parsed);
    if (!validated.success) {
      const issues = validated.error.issues.map((i) => `${i.path.join('.')}: ${i.message}`).join('; ');
      return { ok: false, error: `Schema mismatch: ${issues}` };
    }
    return { ok: true, data: validated.data };
  } catch (err) {
    return { ok: false, error: `JSON parse error: ${err instanceof Error ? err.message : String(err)}` };
  }
}

export function resolveProviderKey(config: ProviderConfig): string | undefined {
  if (config.apiKey && config.apiKey.trim()) return config.apiKey.trim();
  switch (config.provider) {
    case 'gemini-free':
      return process.env.GEMINI_API_KEY?.trim() || undefined;
    case 'groq-free':
      return process.env.GROQ_API_KEY?.trim() || undefined;
    case 'mistral-free':
      return process.env.MISTRAL_API_KEY?.trim() || undefined;
    case 'huggingface-free':
      return process.env.HF_API_KEY?.trim() || undefined;
    case 'openrouter-free':
      return process.env.OPENROUTER_API_KEY?.trim() || undefined;
    default:
      return undefined;
  }
}

export function resolveModelName(config: ProviderConfig): string {
  const meta = PROVIDER_CATALOG[config.provider];
  const requested = config.model?.trim();
  if (!requested) {
    if (config.provider === 'ollama-local' && process.env.OLLAMA_MODEL?.trim()) {
      return process.env.OLLAMA_MODEL.trim();
    }
    return meta.defaultModel;
  }
  // Equal Access AI Guardrail: OpenRouter must only invoke :free endpoints
  if (config.provider === 'openrouter-free' && !requested.endsWith(':free')) {
    return `${requested}:free`;
  }
  return requested;
}

export async function callFreeProviderLLM(
  config: ProviderConfig,
  systemPrompt: string,
  userPrompt: string
): Promise<LLMCallResult> {
  const started = Date.now();
  const model = resolveModelName(config);
  const apiKey = resolveProviderKey(config);

  if (config.provider === 'gemini-free') {
    if (!apiKey) {
      throw new Error('Missing Gemini Free Tier API key. Add one in the Provider panel or switch to Judge Zero-Key Sandbox.');
    }
    const url = `https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(model)}:generateContent?key=${encodeURIComponent(apiKey)}`;
    const res = await fetch(url, {
      method: 'POST',
      signal: AbortSignal.timeout(35_000),
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        systemInstruction: { parts: [{ text: systemPrompt }] },
        contents: [{ role: 'user', parts: [{ text: userPrompt }] }],
        generationConfig: {
          temperature: 0.3,
          responseMimeType: 'application/json',
        },
      }),
    });
    if (!res.ok) {
      const errBody = await res.text().catch(() => '');
      throw new Error(`Gemini API returned ${res.status}: ${errBody.slice(0, 220)}`);
    }
    const json = (await res.json()) as {
      candidates?: Array<{ content?: { parts?: Array<{ text?: string }> } }>;
      usageMetadata?: { promptTokenCount?: number; candidatesTokenCount?: number };
    };
    const rawText = json.candidates?.[0]?.content?.parts?.map((p) => p.text || '').join('') || '';
    return {
      rawText,
      promptTokens: json.usageMetadata?.promptTokenCount ?? estimateTokens(systemPrompt + userPrompt),
      completionTokens: json.usageMetadata?.candidatesTokenCount ?? estimateTokens(rawText),
      latencyMs: Date.now() - started,
      model,
    };
  }

  if (
    config.provider === 'groq-free' ||
    config.provider === 'mistral-free' ||
    config.provider === 'huggingface-free' ||
    config.provider === 'openrouter-free'
  ) {
    if (!apiKey) {
      throw new Error(`Missing API key for ${PROVIDER_CATALOG[config.provider].name}.`);
    }
    const endpoint =
      config.provider === 'groq-free'
        ? 'https://api.groq.com/openai/v1/chat/completions'
        : config.provider === 'mistral-free'
          ? 'https://api.mistral.ai/v1/chat/completions'
          : config.provider === 'huggingface-free'
            ? 'https://router.huggingface.co/v1/chat/completions'
            : 'https://openrouter.ai/api/v1/chat/completions';

    const headers: Record<string, string> = {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${apiKey}`,
    };
    if (config.provider === 'openrouter-free') {
      headers['HTTP-Referer'] = 'https://ai-agents-founders-hetic-26.devpost.com';
      headers['X-Title'] = 'Crucible Founder Agent';
    }

    const bodyPayload: Record<string, unknown> = {
      model,
      temperature: 0.3,
      messages: [
        { role: 'system', content: systemPrompt },
        { role: 'user', content: userPrompt },
      ],
    };
    if (config.provider !== 'huggingface-free') {
      bodyPayload.response_format = { type: 'json_object' };
    }

    const res = await fetch(endpoint, {
      method: 'POST',
      signal: AbortSignal.timeout(35_000),
      headers,
      body: JSON.stringify(bodyPayload),
    });
    if (!res.ok) {
      const errBody = await res.text().catch(() => '');
      throw new Error(`${config.provider} returned ${res.status}: ${errBody.slice(0, 220)}`);
    }
    const json = (await res.json()) as {
      choices?: Array<{ message?: { content?: string } }>;
      usage?: { prompt_tokens?: number; completion_tokens?: number };
    };
    const rawText = json.choices?.[0]?.message?.content || '';
    return {
      rawText,
      promptTokens: json.usage?.prompt_tokens ?? estimateTokens(systemPrompt + userPrompt),
      completionTokens: json.usage?.completion_tokens ?? estimateTokens(rawText),
      latencyMs: Date.now() - started,
      model,
    };
  }

  if (config.provider === 'ollama-local') {
    const baseUrl = (config.ollamaUrl?.trim() || process.env.OLLAMA_BASE_URL || 'http://127.0.0.1:11434').replace(/\/$/, '');
    const res = await fetch(`${baseUrl}/api/chat`, {
      method: 'POST',
      signal: AbortSignal.timeout(60_000),
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        model,
        stream: false,
        format: 'json',
        options: { temperature: 0.3 },
        messages: [
          { role: 'system', content: systemPrompt },
          { role: 'user', content: userPrompt },
        ],
      }),
    });
    if (!res.ok) {
      const errBody = await res.text().catch(() => '');
      throw new Error(`Ollama (${baseUrl}) returned ${res.status}: ${errBody.slice(0, 200)}`);
    }
    const json = (await res.json()) as {
      message?: { content?: string };
      prompt_eval_count?: number;
      eval_count?: number;
    };
    const rawText = json.message?.content || '';
    return {
      rawText,
      promptTokens: json.prompt_eval_count ?? estimateTokens(systemPrompt + userPrompt),
      completionTokens: json.eval_count ?? estimateTokens(rawText),
      latencyMs: Date.now() - started,
      model,
    };
  }

  throw new Error(`Unsupported live provider: ${config.provider}`);
}

export async function callStructuredWithRepair<T>(
  config: ProviderConfig,
  systemPrompt: string,
  userPrompt: string,
  schema: z.ZodType<T>
): Promise<{
  data: T;
  promptTokens: number;
  completionTokens: number;
  latencyMs: number;
  repaired: boolean;
  model: string;
}> {
  const first = await callFreeProviderLLM(config, systemPrompt, userPrompt);
  const check1 = parseAndValidateJson(first.rawText, schema);
  if (check1.ok) {
    return {
      data: check1.data,
      promptTokens: first.promptTokens,
      completionTokens: first.completionTokens,
      latencyMs: first.latencyMs,
      repaired: false,
      model: first.model,
    };
  }

  // Self-healing retry: ask the free model to fix ONLY its JSON formatting/schema error
  const repairPrompt = `Your previous response failed JSON schema validation with error: ${check1.error}.
Return ONLY corrected, strictly valid JSON matching the requested schema. Previous output:
${first.rawText.slice(0, 3500)}`;

  const second = await callFreeProviderLLM(config, systemPrompt, repairPrompt);
  const check2 = parseAndValidateJson(second.rawText, schema);
  if (check2.ok) {
    return {
      data: check2.data,
      promptTokens: first.promptTokens + second.promptTokens,
      completionTokens: first.completionTokens + second.completionTokens,
      latencyMs: first.latencyMs + second.latencyMs,
      repaired: true,
      model: second.model,
    };
  }

  throw new Error(`Structured JSON validation failed after retry: ${check2.error}`);
}

// =============================================================================
// Zero-Key Judge Sandbox Engine (100% Honest, Dynamic, Grounded in Live Fetch)
// =============================================================================

function brandNameFromHostname(hostname: string): string {
  const base = hostname.replace(/^www\./i, '').split('.')[0] || hostname;
  return base.charAt(0).toUpperCase() + base.slice(1);
}

function stripTrailingPeriod(text: string): string {
  return text.trim().replace(/[.!?]+$/, '');
}

function clipWords(text: string, maxLen: number): string {
  const clean = text.trim();
  if (clean.length <= maxLen) return clean;
  const cut = clean.slice(0, maxLen);
  const lastSpace = cut.lastIndexOf(' ');
  const safe = lastSpace > Math.floor(maxLen * 0.55) ? cut.slice(0, lastSpace) : cut;
  return `${safe.replace(/[,;:\-–—]+$/, '').trim()}…`;
}

export function runSandboxHarvest(
  input: FounderInput,
  sources: ScrapedSource[]
): CompetitorEvidence[] {
  const cleanIcp = stripTrailingPeriod(input.targetIcp);
  return sources.map((src, idx) => {
    const brand = brandNameFromHostname(src.hostname);
    const isLive = src.status === 'live_fetched';

    const bestQuote = isLive
      ? src.headings[0] ||
        src.metaDescription ||
        src.verbatimSnippets[0] ||
        src.title
      : `Unverified live scrape (${src.warning || 'site blocked automated fetch'}) — inspect ${src.url} manually before validating.`;

    const positioningClaim = isLive
      ? src.metaDescription ||
        `${brand} positions around "${src.headings.slice(0, 2).join(' — ') || src.title}".`
      : `${brand} could not be automatically scraped; founder verification is required to confirm their current positioning claim.`;

    const pricingModel =
      isLive && src.pricingSignals.length > 0
        ? clipWords(src.pricingSignals[0], 150)
        : isLive
          ? 'No explicit price figures found on homepage snippet (likely gated behind /pricing or sales-led).'
          : 'Unverified — check competitor /pricing page manually at Checkpoint #1.';

    const combinedText = [src.title, src.metaDescription, ...src.headings, ...src.verbatimSnippets]
      .join(' ')
      .toLowerCase();

    const enterpriseTilt = /enterprise|scale|platform|compliance|organization|fortune|teams worldwide/i.test(combinedText);
    const selfServeTilt = /free|minutes|start now|instant|indie|small/i.test(combinedText);

    const targetAudience = isLive
      ? enterpriseTilt
        ? `Mid-market & Enterprise teams looking for a full-suite platform (${brand}'s messaging emphasizes scale and broad workflows).`
        : selfServeTilt
          ? `Self-serve SMB and growth teams seeking fast onboarding.`
          : `Broad B2B teams across multiple company sizes (messaging does not isolate ${clipWords(cleanIcp, 65)}).`
      : 'Unverified audience — requires human check.';

    const claimedStrengths = isLive
      ? [
          src.headings[0] ? `Clear headline promise: "${clipWords(src.headings[0], 85)}"` : `Established web presence on ${src.hostname}`,
          src.headings[1]
            ? `Highlights capability: "${clipWords(src.headings[1], 85)}"`
            : 'Recognized category brand with established SEO & distribution',
          src.pricingSignals.length > 0
            ? 'Transparent packaging cues visible directly on landing page'
            : 'Multi-workflow platform positioning across broader buyer personas',
        ]
      : ['Established domain footprint — verify feature breadth manually'];

    const observableGaps = isLive
      ? [
          enterpriseTilt
            ? `Heavy multi-team/enterprise framing creates setup friction for ${clipWords(cleanIcp, 70)}`
            : `Broad horizontal messaging lacks sharp specificity for ${clipWords(cleanIcp, 70)}`,
          src.pricingSignals.length === 0
            ? 'Opaque upfront pricing on homepage creates friction for budget-conscious early-stage buyers'
            : 'Packaging may bundle features your narrow ICP does not want to pay for',
        ]
      : ['Unverified gap — inspect product screenshots and pricing page before relying on this competitor'];

    return {
      id: `comp_${idx + 1}`,
      name: brand,
      url: src.url,
      sourceStatus: src.status,
      positioningClaim,
      pricingModel,
      targetAudience,
      claimedStrengths,
      observableGaps,
      verbatimQuote: clipWords(bestQuote, 220),
      quoteSourceUrl: src.url,
      confidence: isLive ? (src.pricingSignals.length > 0 ? 'high' : 'medium') : 'low',
      humanStatus: 'pending',
      humanNote: '',
    };
  });
}

export function runSandboxRedTeam(
  input: FounderInput,
  checkpoint1: Checkpoint1Decision
): RedTeamOutput {
  const active = checkpoint1.verifiedEvidence.filter((e) => e.humanStatus !== 'rejected');
  const primary = active[0];
  const secondary = active[1] || active[0];
  const primaryName = primary?.name || 'the leading incumbent';
  const secondaryName = secondary?.name || 'adjacent tools';
  const sacrifices = checkpoint1.sacrificedDimensions.join(', ');
  const cleanIcp = stripTrailingPeriod(input.targetIcp);

  return {
    blindSpotSummary: `Your hypothesis for ${input.startupName} assumes "${cleanIcp}" will switch away from ${primaryName} based on simplicity alone. However, buyers rarely switch tools for a 20% nicer UX unless a specific trigger event causes acute, urgent pain — and sacrificing (${sacrifices}) narrows your margin for error if incumbents ship a lightweight tier.`,
    objections: [
      {
        id: 'obj_1',
        severity: 'critical',
        category: 'Feature vs. Product',
        title: `Why won't ${primaryName} absorb your core wedge as a weekend feature?`,
        challenge: `Based on verified evidence, ${primaryName} already owns distribution and budget with messaging around "${clipWords(primary?.positioningClaim || 'category leadership', 100)}". If your core hypothesis ("${clipWords(input.coreHypothesis, 100)}") relies on a single workflow hook, an incumbent can bundle a "good enough" version for free inside existing contracts.`,
        groundedEvidenceRef: `${primaryName} (${primary?.url || 'verified source'}) — ${clipWords(primary?.pricingModel || 'incumbent footprint', 95)}`,
        founderAction: 'pending',
        founderResponse: '',
      },
      {
        id: 'obj_2',
        severity: 'major',
        category: 'Switching Cost & Buyer Urgency',
        title: 'Is this a weekly "hair-on-fire" pain or a once-a-quarter annoyance?',
        challenge: `Even if ${secondaryName} feels bloated for ${cleanIcp}, early-stage buyers tolerate messy spreadsheets and free tiers until a painful external deadline hits. Your focus ("${clipWords(checkpoint1.founderFocusStatement, 95)}") does not yet prove what exact trigger event forces a buyer to pull out a credit card within 7 days.`,
        groundedEvidenceRef: `Founder Checkpoint #1 focus + ${secondaryName} gap analysis`,
        founderAction: 'pending',
        founderResponse: '',
      },
      {
        id: 'obj_3',
        severity: 'moderate',
        category: 'Trade-off Backfire Risk',
        title: `Could sacrificing "${checkpoint1.sacrificedDimensions[0] || 'enterprise scope'}" disqualify your highest-LTV buyers?`,
        challenge: `You explicitly committed to sacrificing ${sacrifices}. That focus is strategically healthy, but check whether your beachhead ICP hits a hard compliance, integration, or multi-seat blocker right when they are ready to expand beyond a small pilot.`,
        groundedEvidenceRef: `Checkpoint #1 declared sacrifices: ${sacrifices}`,
        founderAction: 'pending',
        founderResponse: '',
      },
    ],
    assumptions: [
      {
        id: 'asm_1',
        assumption: `${cleanIcp} experience this pain frequently enough (weekly/monthly) to justify a dedicated paid tool over free workarounds.`,
        riskIfFalse: 'High trial signups with near-zero Month-2 retention (classic "vitamin" churn).',
        falsificationTest48h:
          'Message 8 ICP prospects and ask: "Walk me through the last time this problem cost you real money or hours in the past 30 days — what did you hack together?" If <4 recall a concrete recent incident, the trigger is too weak.',
        ownerPriority: 'high',
      },
      {
        id: 'asm_2',
        assumption: `Buyers actively distrust or bounce off ${primaryName} / ${secondaryName} because of complexity or pricing mismatch rather than mere inertia.`,
        riskIfFalse: 'Customer acquisition cost explodes because prospects default to the category leader.',
        falsificationTest48h:
          'Find 5 active or churned users of those incumbents on LinkedIn/Reddit/Slack and inspect the exact step where they gave up or refused to upgrade.',
        ownerPriority: 'high',
      },
      {
        id: 'asm_3',
        assumption: `Delivering value inside the buyer’s existing workflow without requiring heavy onboarding is technically reliable on day one.`,
        riskIfFalse: 'False positives or brittle setup destroy founder trust in the first 10 minutes.',
        falsificationTest48h:
          'Run a manual "Concierge" version of the output for 3 target accounts using their real data and measure whether they act on it within 24 hours.',
        ownerPriority: 'medium',
      },
    ],
    wedgeOptions: [
      {
        id: 'option_a',
        label: 'Trigger-Event Wedge (Urgent Pain First)',
        headline: `The 5-minute workflow guardrail for ${clipWords(cleanIcp, 75)} when an urgent spike or deal deadline hits.`,
        targetSubSegment: `High-urgency sub-segment of ${clipWords(cleanIcp, 80)} who already felt a painful failure in the last 60 days.`,
        whyItWins: `Bypasses feature-checklist comparisons against ${primaryName} by owning a single acute moment with instant time-to-value.`,
        tradeOffAccepted: `Deliberately ignores broad dashboards and ${checkpoint1.sacrificedDimensions[0] || 'enterprise customization'}.`,
        biggestRisk: 'Episodic usage if you do not expand from the trigger alert into a recurring weekly habit.',
      },
      {
        id: 'option_b',
        label: 'Anti-Suite Simplicity Wedge (Opinionated Co-Pilot)',
        headline: `Zero-setup alternative to ${primaryName} built exclusively for lean teams — one opinionated workflow, transparent flat pricing.`,
        targetSubSegment: `Cost-sensitive, time-starved founders & leads frustrated by ${primaryName}/${secondaryName} bloat.`,
        whyItWins: `Direct contrast against incumbent complexity and opaque pricing; easy to explain in one sentence on a landing page.`,
        tradeOffAccepted: `Caps near-term ACV and explicitly turns away multi-department buyers needing ${sacrifices}.`,
        biggestRisk: 'Incumbents can launch a discounted "Startup Plan" if your differentiation relies only on price.',
      },
    ],
  };
}

export function runSandboxCompile(
  input: FounderInput,
  checkpoint1: Checkpoint1Decision,
  redTeam: RedTeamOutput,
  checkpoint2: Checkpoint2Decision
): BriefLLMOutput {
  const active = checkpoint1.verifiedEvidence.filter((e) => e.humanStatus !== 'rejected');
  const cleanIcp = stripTrailingPeriod(input.targetIcp);
  const chosenOption =
    checkpoint2.selectedWedge === 'custom'
      ? {
          label: 'Founder Custom Synthesis',
          headline: checkpoint2.customWedgeHeadline || checkpoint2.decisionRationale,
          targetSubSegment: cleanIcp,
        }
      : redTeam.wedgeOptions.find((w) => w.id === checkpoint2.selectedWedge) || redTeam.wedgeOptions[0];

  const primaryNames = active.map((c) => c.name).join(', ') || 'legacy suites';
  const pivotedCount = checkpoint2.objectionResponses.filter((r) => r.founderAction === 'pivot').length;
  const openRiskCount = checkpoint2.objectionResponses.filter((r) => r.founderAction === 'open_risk').length;

  return {
    executiveSummary: `${input.startupName} has completed an evidence-audited competitive diligence pass across ${active.length} human-verified competitor${active.length === 1 ? '' : 's'} (${primaryNames}). After red-team pressure testing (${pivotedCount} thesis pivot${pivotedCount === 1 ? '' : 's'}, ${openRiskCount} flagged open risk${openRiskCount === 1 ? '' : 's'}), the founder explicitly selected "${chosenOption.label}" and committed to sacrificing ${checkpoint1.sacrificedDimensions.join(', ')} to protect speed and ICP focus. Next 48 hours focus exclusively on falsifying the highest-risk buyer assumptions via non-leading discovery calls.`,
    chosenPositioningStatement: `For ${cleanIcp} who need fast, actionable clarity without enterprise overhead, ${input.startupName} is an opinionated workflow agent delivering "${stripTrailingPeriod(chosenOption.headline)}" — unlike ${primaryNames}, which optimize for broader suites while leaving lean teams with heavy setup and opaque trade-offs.`,
    battlecardRows: active.map((c) => ({
      competitor: c.name,
      theirWedge: clipWords(c.positioningClaim, 125),
      pricingCue: clipWords(c.pricingModel, 100),
      yourCounterWedge: `${chosenOption.label}: ${clipWords(checkpoint2.decisionRationale, 120)}`,
      proofNeeded: `Live 3-minute walkthrough proving faster time-to-signal than ${c.name} on real customer data.`,
    })),
    momTestScript: redTeam.assumptions.map((asm) => ({
      targetAssumption: asm.assumption,
      question: `Tell me about the last time you dealt with the workflow behind "${clipWords(stripTrailingPeriod(asm.assumption), 85)}" — what triggered it, and what did you actually do step by step?`,
      whatToListenFor:
        'Specific recent timestamp (<30 days), measurable money/hours lost, and an ugly workaround they already tried to build or pay for.',
      redFlagSignal:
        'Vague hypothetical enthusiasm ("yeah, that sounds cool!") with zero recent attempts to solve the problem.',
    })).concat([
      {
        targetAssumption: `Founder decision rationale: "${clipWords(checkpoint2.decisionRationale, 95)}"`,
        question: `When you last evaluated or used tools like ${active[0]?.name || 'incumbent tools'}, what made you keep using them—or what specifically broke your patience?`,
        whatToListenFor: 'Exact friction point that matches your chosen wedge and confirms active switching intent.',
        redFlagSignal: 'Prospect says current tool is "totally fine" or switching requires a 6-month procurement cycle.',
      },
    ]),
    next48hPlan: [
      `Hour 0–6: Ship a 1-page landing screen reflecting ONLY your chosen wedge ("${clipWords(stripTrailingPeriod(chosenOption.headline), 90)}") and explicitly excluding ${checkpoint1.sacrificedDimensions[0] || 'out-of-scope features'}.`,
      `Hour 6–24: Run 5 fifteen-minute Mom-Test discovery calls using the script above; record verbatim quotes and score each assumption Passed/Failed.`,
      `Hour 24–36: Deliver a manual concierge output for 2 high-pain prospects to validate willingness-to-act before writing extra product code.`,
      `Hour 36–48: Review open risks (${openRiskCount} logged at Checkpoint #2) and decide Go / Iterate / Pivot based on real behavioral proof.`,
    ],
  };
}
