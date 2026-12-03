import { describe, expect, it, vi } from 'vitest';
import {
  clearFetchCache,
  extractFrugalEvidenceFromHtml,
  fetchCompetitorSource,
  normalizeAndValidateUrl,
} from '../server/fetcher.js';
import {
  PROVIDER_CATALOG,
  extractJsonString,
  parseAndValidateJson,
  resolveModelName,
} from '../server/llmProviders.js';
import {
  startHarvestStage,
  submitCheckpoint1AndRedTeam,
  submitCheckpoint2AndCompile,
} from '../server/agentPipeline.js';
import { z } from 'zod';

describe('SSRF & URL Safety Guard', () => {
  it('blocks private IPs, localhost, and non-HTTP schemes', () => {
    expect(normalizeAndValidateUrl('http://localhost:8787/api').ok).toBe(false);
    expect(normalizeAndValidateUrl('http://127.0.0.1/admin').ok).toBe(false);
    expect(normalizeAndValidateUrl('http://192.168.1.5').ok).toBe(false);
    expect(normalizeAndValidateUrl('http://10.0.0.8').ok).toBe(false);
    expect(normalizeAndValidateUrl('http://169.254.169.254/latest/meta-data').ok).toBe(false);
    expect(normalizeAndValidateUrl('file:///etc/passwd').ok).toBe(false);
  });

  it('normalizes and allows valid public domains', () => {
    const res = normalizeAndValidateUrl('vantage.sh');
    expect(res.ok).toBe(true);
    if (res.ok) {
      expect(res.url.toString()).toBe('https://vantage.sh/');
    }
  });
});

describe('Frugal DOM Pruning Engine', () => {
  it('strips scripts/styles and extracts headings, pricing cues, and high compression', () => {
    const noisyScript = 'console.log("analytics");'.repeat(400);
    const html = `
      <!doctype html>
      <html>
        <head>
          <title>Acme FinOps — Cloud Cost Intelligence</title>
          <meta name="description" content="Enterprise cloud cost management and FinOps automation for multi-cloud teams." />
          <style>.hero { color: red; } ${'.x{margin:0}'.repeat(200)}</style>
        </head>
        <body>
          <script>${noisyScript}</script>
          <h1>Control Multi-Cloud Spend at Scale</h1>
          <h2><span>Overspending on cloud</span><span>is everywhere</span></h2>
          <p>Transparent Starter plan starts at $299 per month with Enterprise SSO tiers available on annual contracts.</p>
          <p>Unify AWS, GCP, Azure, and Kubernetes visibility across thousands of engineering accounts in minutes.</p>
        </body>
      </html>
    `;

    const extracted = extractFrugalEvidenceFromHtml(html, 'https://acmefinops.example.com');
    expect(extracted.title).toContain('Acme FinOps');
    expect(extracted.headings).toContain('Control Multi-Cloud Spend at Scale');
    expect(extracted.headings).toContain('Overspending on cloud is everywhere');
    expect(extracted.pricingSignals.length).toBeGreaterThan(0);
    expect(extracted.pricingSignals[0]).toContain('$299');
    expect(extracted.compressionPct).toBeGreaterThan(85);
  });
});

describe('Equal Access & JSON Extraction Guards', () => {
  it('enforces :free suffix for OpenRouter routes', () => {
    expect(
      resolveModelName({
        provider: 'openrouter-free',
        model: 'meta-llama/llama-3.3-70b-instruct',
      })
    ).toBe('meta-llama/llama-3.3-70b-instruct:free');
  });

  it('extracts and validates JSON even when wrapped in markdown fences', () => {
    const schema = z.object({ score: z.number(), label: z.string() });
    const raw = 'Sure! Here is your JSON:\n```json\n{"score": 95, "label": "verified"}\n```';
    expect(extractJsonString(raw)).toBe('{"score": 95, "label": "verified"}');
    const parsed = parseAndValidateJson(raw, schema);
    expect(parsed.ok).toBe(true);
    if (parsed.ok) {
      expect(parsed.data.score).toBe(95);
    }
  });
  it('registers all 6 official HETIC Free AI Stack providers + Zero-Key Sandbox', () => {
    expect(Object.keys(PROVIDER_CATALOG)).toEqual(
      expect.arrayContaining([
        'sandbox',
        'gemini-free',
        'groq-free',
        'mistral-free',
        'huggingface-free',
        'openrouter-free',
        'ollama-local',
      ])
    );
    expect(resolveModelName({ provider: 'mistral-free' })).toBe('mistral-small-latest');
    expect(resolveModelName({ provider: 'huggingface-free' })).toBe(
      'meta-llama/Llama-3.3-70B-Instruct'
    );
  });

  it('caches repeated competitor fetches for 15 minutes with zero duplicate HTTP calls', async () => {
    clearFetchCache();
    const fetchSpy = vi.spyOn(globalThis, 'fetch').mockResolvedValue(
      new Response('<html><head><title>CachedSaaS</title></head><body><h1>Fast FinOps Alerts</h1></body></html>', {
        status: 200,
        headers: { 'content-type': 'text/html' },
      })
    );
    try {
      const first = await fetchCompetitorSource('https://cachedsaas.example.com');
      const second = await fetchCompetitorSource('https://cachedsaas.example.com');
      expect(first.cacheHit).toBe(false);
      expect(second.cacheHit).toBe(true);
      expect(fetchSpy).toHaveBeenCalledTimes(1);
    } finally {
      fetchSpy.mockRestore();
      clearFetchCache();
    }
  });
});

describe('Human-Gated 4-Stage Agent Pipeline (End-to-End)', () => {
  it('enforces human gates, excludes rejected competitors, and compiles full audit trail', async () => {
    // Mock network fetch for fast, deterministic offline unit testing
    const mockFetch = vi.spyOn(globalThis, 'fetch').mockImplementation(async (input) => {
      const url = String(input);
      const isSecond = url.includes('second');
      const body = `
        <html>
          <head>
            <title>${isSecond ? 'SecondSuite' : 'FirstCloud'} — Platform</title>
            <meta name="description" content="${isSecond ? 'Enterprise governance suite for Fortune 500 teams.' : 'Self-serve cloud monitoring starting at $99/mo for growing teams.'}" />
          </head>
          <body>
            <h1>${isSecond ? 'Global Enterprise Cloud Governance' : 'Instant Cloud Alerts for Dev Teams'}</h1>
            <p>${isSecond ? 'Custom enterprise pricing starting at $2,500 per month with multi-team compliance.' : 'Free tier available; Pro plan starts at $99/mo with Slack integration.'}</p>
          </body>
        </html>
      `;
      return new Response(body, {
        status: 200,
        headers: { 'content-type': 'text/html; charset=utf-8' },
      });
    });

    try {
      const founderInput = {
        startupName: 'CloudLedger',
        oneLiner: 'PR-level AWS cost anomaly guardrails inside Slack for Seed-stage startups.',
        targetIcp: 'CTOs at 10–50 person SaaS teams spending $10k–$50k/mo on AWS',
        coreHypothesis:
          'Founding engineers want 5-minute Slack alerts tied to Git commits rather than complex FinOps dashboards.',
        competitorUrls: ['https://firstcloud.example.com', 'https://secondsuite.example.com'],
        founderNotes: 'AWS-only at launch.',
      };

      const providerConfig = { provider: 'sandbox' as const };

      // Stage 1: Harvest -> pauses at CHECKPOINT_1
      const s1 = await startHarvestStage(founderInput, providerConfig);
      expect(s1.stage).toBe('CHECKPOINT_1');
      expect(s1.evidence).toHaveLength(2);
      expect(s1.telemetry.estimatedCostEur).toBe(0);
      expect(s1.telemetry.livePagesFetched).toBe(2);

      // Human Gate #1 Enforcement: cannot reject ALL competitors
      await expect(
        submitCheckpoint1AndRedTeam(
          s1.id,
          {
            verifiedEvidence: s1.evidence.map((e) => ({ ...e, humanStatus: 'rejected' as const })),
            sacrificedDimensions: ['Enterprise SSO'],
            founderFocusStatement: 'Stay narrowly focused on lean Seed teams on AWS.',
            preConfidence: 4,
          },
          providerConfig
        )
      ).rejects.toThrow(/Human Gate Rule/);

      // Valid Checkpoint #1: verify #1 (edited), reject #2
      const verifiedEvidence = s1.evidence.map((e, i) =>
        i === 0
          ? { ...e, humanStatus: 'edited' as const, humanNote: 'Confirmed $99/mo Slack tier manually' }
          : { ...e, humanStatus: 'rejected' as const, humanNote: 'Enterprise Fortune 500 only — not our segment' }
      );

      const s2 = await submitCheckpoint1AndRedTeam(
        s1.id,
        {
          verifiedEvidence,
          sacrificedDimensions: ['Enterprise SSO & custom procurement', 'Multi-cloud GCP/Azure'],
          founderFocusStatement: 'Own AWS PR-level anomaly alerts exclusively for Seed engineering teams.',
          preConfidence: 4,
        },
        providerConfig
      );

      expect(s2.stage).toBe('CHECKPOINT_2');
      expect(s2.redTeam?.objections.length).toBeGreaterThanOrEqual(2);
      expect(s2.redTeam?.wedgeOptions).toHaveLength(2);

      // Human Gate #2 Enforcement: cannot rubber-stamp with empty rebuttals
      await expect(
        submitCheckpoint2AndCompile(
          s2.id,
          {
            objectionResponses: s2.redTeam!.objections.map((o) => ({
              id: o.id,
              founderAction: 'defend' as const,
              founderResponse: 'ok',
            })),
            selectedWedge: 'option_a' as const,
            decisionRationale: 'Choosing Option A because trigger alerts create immediate urgency.',
            postConfidence: 3,
          },
          providerConfig
        )
      ).rejects.toThrow(/Human Gate Rule/);

      // Valid Checkpoint #2 -> compiles COMPLETE brief
      const s3 = await submitCheckpoint2AndCompile(
        s2.id,
        {
          objectionResponses: s2.redTeam!.objections.map((o, idx) => ({
            id: o.id,
            founderAction: idx === 0 ? ('defend' as const) : ('open_risk' as const),
            founderResponse:
              idx === 0
                ? 'Incumbents sell finance dashboards; our Git PR check runs before deployment inside engineering CI.'
                : 'Will validate frequency of surprise AWS spikes across 5 CTO discovery calls this week.',
          })),
          selectedWedge: 'option_a' as const,
          decisionRationale:
            'Option A captures acute bill-spike triggers directly inside CI/Slack without fighting dashboard suites.',
          postConfidence: 3,
        },
        providerConfig
      );

      expect(s3.stage).toBe('COMPLETE');
      expect(s3.finalBrief).toBeDefined();
      // Rejected competitor #2 must NOT appear in battlecard!
      expect(s3.finalBrief!.battlecardRows).toHaveLength(1);
      expect(s3.finalBrief!.battlecardRows[0].competitor).toBe('Firstcloud');
      // Confidence shift accurately captured (4 -> 3 = -1)
      expect(s3.finalBrief!.confidenceCalibration.delta).toBe(-1);
      // Decision Audit Trail captures both Checkpoint 1 & Checkpoint 2
      expect(s3.finalBrief!.decisionAuditTrail.some((d) => d.gate === 'CHECKPOINT_1')).toBe(true);
      expect(s3.finalBrief!.decisionAuditTrail.some((d) => d.gate === 'CHECKPOINT_2')).toBe(true);
      // Markdown export includes Equal Access & Time-Saved Receipt and keeps tables unbroken
      expect(s3.finalBrief!.markdownExport).toContain('€0.00');
      expect(s3.finalBrief!.markdownExport).toContain('Human Judgment Decision Audit Trail');
      expect(s3.finalBrief!.markdownExport).toContain('Cache Hits:');
      expect(s3.finalBrief!.timeSavedReport.percentTimeSaved).toBeGreaterThan(80);
    } finally {
      mockFetch.mockRestore();
    }
  });
});
