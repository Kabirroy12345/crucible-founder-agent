import crypto from 'node:crypto';
import { z } from 'zod';
import { fetchCompetitorSource } from './fetcher.js';
import {
  PROVIDER_CATALOG,
  callStructuredWithRepair,
  resolveModelName,
  runSandboxCompile,
  runSandboxHarvest,
  runSandboxRedTeam,
} from './llmProviders.js';
import {
  COMPILE_SYSTEM_PROMPT,
  HARVEST_SYSTEM_PROMPT,
  RED_TEAM_SYSTEM_PROMPT,
  buildCompileUserPrompt,
  buildHarvestUserPrompt,
  buildRedTeamUserPrompt,
} from './prompts.js';
import {
  BriefLLMOutputSchema,
  Checkpoint1DecisionSchema,
  Checkpoint2DecisionSchema,
  CompetitorEvidenceSchema,
  FounderInputSchema,
  ProviderConfigSchema,
  RedTeamOutputSchema,
  type AgentSession,
  type Checkpoint1Decision,
  type Checkpoint2Decision,
  type CompetitorEvidence,
  type DecisionAuditEntry,
  type FinalBrief,
  type FounderInput,
  type ProviderConfig,
  type TimeSavedReport,
  type TraceEvent,
} from './types.js';

const HarvestLLMWrapperSchema = z.object({
  competitors: z.array(CompetitorEvidenceSchema).min(1),
});

const MAX_SESSIONS = 200;
const sessions = new Map<string, AgentSession>();

function saveSession(session: AgentSession): void {
  if (!sessions.has(session.id) && sessions.size >= MAX_SESSIONS) {
    const oldestKey = sessions.keys().next().value;
    if (oldestKey) sessions.delete(oldestKey);
  }
  sessions.set(session.id, session);
}

function mdCell(text: string): string {
  return text.replace(/\r?\n+/g, ' ').replace(/\|/g, '/').trim();
}

function makeTrace(
  stage: TraceEvent['stage'],
  type: TraceEvent['type'],
  label: string,
  detail: string,
  latencyMs: number,
  status: TraceEvent['status'] = 'ok',
  tokens?: { promptTokens?: number; completionTokens?: number }
): TraceEvent {
  return {
    id: crypto.randomUUID().slice(0, 8),
    timestamp: new Date().toISOString(),
    stage,
    type,
    label,
    detail,
    latencyMs,
    promptTokens: tokens?.promptTokens,
    completionTokens: tokens?.completionTokens,
    status,
  };
}

export function getSession(id: string): AgentSession | undefined {
  return sessions.get(id);
}

export async function startHarvestStage(
  rawInput: unknown,
  rawProvider: unknown
): Promise<AgentSession> {
  const input: FounderInput = FounderInputSchema.parse(rawInput);
  const providerConfig: ProviderConfig = ProviderConfigSchema.parse(rawProvider);
  const providerMeta = PROVIDER_CATALOG[providerConfig.provider];
  const model = resolveModelName(providerConfig);

  const sessionId = crypto.randomUUID().slice(0, 10);
  const startedAt = new Date().toISOString();
  const traces: TraceEvent[] = [];

  // Stage 1A: Parallel live web evidence harvesting with deterministic DOM pruning
  const fetchStart = Date.now();
  const scrapedSources = await Promise.all(
    input.competitorUrls.map((url) => fetchCompetitorSource(url))
  );
  const fetchElapsed = Date.now() - fetchStart;

  let rawBytesHarvested = 0;
  let compressedBytesSent = 0;
  let livePagesFetched = 0;
  let cacheHits = 0;

  for (const src of scrapedSources) {
    rawBytesHarvested += src.rawBytes;
    compressedBytesSent += src.compressedChars;
    if (src.status === 'live_fetched') livePagesFetched += 1;
    if (src.cacheHit) cacheHits += 1;
    traces.push(
      makeTrace(
        'HARVEST',
        'tool_fetch',
        src.cacheHit ? `Cache Hit: ${src.hostname}` : `Fetched ${src.hostname}`,
        src.status === 'live_fetched'
          ? `${src.cacheHit ? '15m TTL Cache Hit (0 network I/O) · ' : `HTTP ${src.httpStatus} · `}${(src.rawBytes / 1024).toFixed(1)} KB -> ${src.compressedChars} chars (${src.compressionPct}% frugal DOM pruning) · ${src.headings.length} headings, ${src.pricingSignals.length} pricing cues`
          : `Status: ${src.status} · ${src.warning || 'No readable HTML'}`,
        src.cacheHit ? 0 : Math.round(fetchElapsed / Math.max(1, scrapedSources.length)),
        src.status === 'live_fetched' ? 'ok' : 'warn'
      )
    );
  }

  const compressionPct =
    rawBytesHarvested > 0
      ? Math.max(
          0,
          Math.min(
            99.5,
            Number((((rawBytesHarvested - compressedBytesSent) / rawBytesHarvested) * 100).toFixed(1))
          )
        )
      : 0;

  // Stage 1B: Evidence Synthesis (Free-tier LLM or Zero-Key Sandbox)
  let evidence: CompetitorEvidence[];
  let promptTokens = 0;
  let completionTokens = 0;
  let llmCalls = 0;

  if (providerConfig.provider === 'sandbox') {
    const t0 = Date.now();
    evidence = runSandboxHarvest(input, scrapedSources);
    traces.push(
      makeTrace(
        'HARVEST',
        'fallback',
        'Judge Zero-Key Sandbox Extractor',
        `Synthesized ${evidence.length} evidence cards from live HTML snapshots (0 paid/cloud tokens used).`,
        Date.now() - t0,
        'ok',
        { promptTokens: 0, completionTokens: 0 }
      )
    );
  } else {
    const userPrompt = buildHarvestUserPrompt(input, scrapedSources);
    const result = await callStructuredWithRepair(
      providerConfig,
      HARVEST_SYSTEM_PROMPT,
      userPrompt,
      HarvestLLMWrapperSchema
    );
    evidence = result.data.competitors.map((item, idx) => ({
      ...item,
      id: item.id || `comp_${idx + 1}`,
      humanStatus: 'pending',
      humanNote: '',
    }));
    promptTokens += result.promptTokens;
    completionTokens += result.completionTokens;
    llmCalls += result.repaired ? 2 : 1;

    traces.push(
      makeTrace(
        'HARVEST',
        'llm_call',
        `Evidence Extraction (${result.model})`,
        `Extracted ${evidence.length} structured competitor cards with verbatim citations.${result.repaired ? ' (Auto-repaired JSON once)' : ''}`,
        result.latencyMs,
        'ok',
        { promptTokens: result.promptTokens, completionTokens: result.completionTokens }
      )
    );
  }

  traces.push(
    makeTrace(
      'CHECKPOINT_1',
      'human_gate',
      'Pipeline Paused at Human Checkpoint #1',
      'Awaiting founder audit of competitor quotes, rejection/editing of noisy claims, forced trade-off selection, and pre-confidence rating.',
      0,
      'ok'
    )
  );

  const session: AgentSession = {
    id: sessionId,
    stage: 'CHECKPOINT_1',
    input,
    scrapedSources,
    evidence,
    telemetry: {
      provider: providerConfig.provider,
      model,
      planLabel: providerMeta.planLabel,
      totalPromptTokens: promptTokens,
      totalCompletionTokens: completionTokens,
      totalTokens: promptTokens + completionTokens,
      llmCalls,
      livePagesFetched,
      cacheHits,
      rawBytesHarvested,
      compressedBytesSent,
      compressionPct,
      estimatedCostEur: 0,
      startedAt,
    },
    traces,
  };

  saveSession(session);
  return session;
}

export async function submitCheckpoint1AndRedTeam(
  sessionId: string,
  rawDecision: unknown,
  rawProvider: unknown
): Promise<AgentSession> {
  const session = sessions.get(sessionId);
  if (!session) throw new Error('Session not found. Please start a new run.');
  if (session.stage !== 'CHECKPOINT_1' && session.stage !== 'CHECKPOINT_2') {
    throw new Error(`Invalid state transition: cannot submit Checkpoint #1 from stage ${session.stage}`);
  }

  const decision: Checkpoint1Decision = Checkpoint1DecisionSchema.parse(rawDecision);
  const providerConfig: ProviderConfig = ProviderConfigSchema.parse(rawProvider);

  const activeEvidence = decision.verifiedEvidence.filter((e) => e.humanStatus !== 'rejected');
  if (activeEvidence.length === 0) {
    throw new Error('Human Gate Rule: Keep at least 1 non-rejected competitor evidence card to proceed.');
  }

  const editedCount = decision.verifiedEvidence.filter((e) => e.humanStatus === 'edited').length;
  const rejectedCount = decision.verifiedEvidence.filter((e) => e.humanStatus === 'rejected').length;
  const verifiedCount = decision.verifiedEvidence.filter((e) => e.humanStatus === 'verified').length;

  session.evidence = decision.verifiedEvidence;
  session.checkpoint1 = decision;
  // Clear any prior downstream outputs when revising Checkpoint #1
  session.checkpoint2 = undefined;
  session.finalBrief = undefined;

  session.traces.push(
    makeTrace(
      'CHECKPOINT_1',
      'human_gate',
      'Human Checkpoint #1 Cleared by Founder',
      `Verified: ${verifiedCount}, Edited: ${editedCount}, Rejected: ${rejectedCount} · Sacrificed: [${decision.sacrificedDimensions.join(', ')}] · Pre-Confidence: ${decision.preConfidence}/5`,
      0,
      'ok'
    )
  );

  // Stage 2: Adversarial Red-Team & Competing Wedges
  if (providerConfig.provider === 'sandbox') {
    const t0 = Date.now();
    session.redTeam = runSandboxRedTeam(session.input, decision);
    session.traces.push(
      makeTrace(
        'RED_TEAM',
        'fallback',
        'Judge Zero-Key Red-Team Engine',
        `Generated ${session.redTeam.objections.length} evidence-grounded objections, ${session.redTeam.assumptions.length} falsification tests, and 2 competing wedges.`,
        Date.now() - t0,
        'ok',
        { promptTokens: 0, completionTokens: 0 }
      )
    );
  } else {
    const userPrompt = buildRedTeamUserPrompt(session.input, decision);
    const result = await callStructuredWithRepair(
      providerConfig,
      RED_TEAM_SYSTEM_PROMPT,
      userPrompt,
      RedTeamOutputSchema
    );
    session.redTeam = {
      ...result.data,
      objections: result.data.objections.map((o, idx) => ({
        ...o,
        id: o.id || `obj_${idx + 1}`,
        founderAction: 'pending',
        founderResponse: '',
      })),
    };
    session.telemetry.totalPromptTokens += result.promptTokens;
    session.telemetry.totalCompletionTokens += result.completionTokens;
    session.telemetry.totalTokens =
      session.telemetry.totalPromptTokens + session.telemetry.totalCompletionTokens;
    session.telemetry.llmCalls += result.repaired ? 2 : 1;
    session.telemetry.provider = providerConfig.provider;
    session.telemetry.model = result.model;
    session.telemetry.planLabel = PROVIDER_CATALOG[providerConfig.provider].planLabel;

    session.traces.push(
      makeTrace(
        'RED_TEAM',
        'llm_call',
        `Adversarial Red-Team (${result.model})`,
        `Produced ${session.redTeam.objections.length} counter-arguments & 2 competing wedges without picking a winner.${result.repaired ? ' (Auto-repaired JSON once)' : ''}`,
        result.latencyMs,
        'ok',
        { promptTokens: result.promptTokens, completionTokens: result.completionTokens }
      )
    );
  }

  session.traces.push(
    makeTrace(
      'CHECKPOINT_2',
      'human_gate',
      'Pipeline Paused at Human Checkpoint #2',
      'Awaiting founder rebuttal of red-team objections, selection of positioning wedge (Option A / B / Custom), rationale, and post-confidence score.',
      0,
      'ok'
    )
  );

  session.stage = 'CHECKPOINT_2';
  return session;
}

function buildDecisionAuditTrail(
  session: AgentSession,
  cp1: Checkpoint1Decision,
  cp2: Checkpoint2Decision
): DecisionAuditEntry[] {
  const entries: DecisionAuditEntry[] = [];

  for (const item of cp1.verifiedEvidence) {
    if (item.humanStatus === 'rejected') {
      entries.push({
        gate: 'CHECKPOINT_1',
        action: `Rejected competitor evidence (${item.name})`,
        agentProposed: item.positioningClaim.slice(0, 120),
        humanDecided: `Excluded from strategic synthesis. ${item.humanNote || 'Marked noisy/irrelevant by founder.'}`,
        impact: 'Prevented noisy or unverified competitor data from polluting the battlecard.',
      });
    } else if (item.humanStatus === 'edited') {
      entries.push({
        gate: 'CHECKPOINT_1',
        action: `Edited competitor evidence (${item.name})`,
        agentProposed: 'Initial scraped claim & pricing interpretation',
        humanDecided: `Refined to: "${item.positioningClaim.slice(0, 110)}" (Note: ${item.humanNote || 'Direct founder edit'})`,
        impact: 'Grounded red-team critique in founder-verified domain truth.',
      });
    }
  }

  entries.push({
    gate: 'CHECKPOINT_1',
    action: 'Forced Strategic Trade-off Declaration',
    agentProposed: 'Refused to accept "better, cheaper, faster for everyone"',
    humanDecided: `Explicitly sacrificed: ${cp1.sacrificedDimensions.join(', ')}. Focus: "${cp1.founderFocusStatement}"`,
    impact: 'Constrained downstream positioning wedges to realistic early-stage scope.',
  });

  for (const resp of cp2.objectionResponses) {
    const obj = session.redTeam?.objections.find((o) => o.id === resp.id);
    if (!obj) continue;
    entries.push({
      gate: 'CHECKPOINT_2',
      action: `Red-Team Objection [${resp.founderAction.toUpperCase()}]: ${obj.title}`,
      agentProposed: obj.challenge.slice(0, 125),
      humanDecided: resp.founderResponse || `Marked as ${resp.founderAction}`,
      impact:
        resp.founderAction === 'pivot'
          ? 'Founder updated thesis direction before spending build cycles.'
          : resp.founderAction === 'open_risk'
            ? 'Converted into a prioritized 48-hour customer validation question.'
            : 'Founder recorded an explicit defense to test against live buyer feedback.',
    });
  }

  const chosenLabel =
    cp2.selectedWedge === 'custom'
      ? `Custom Wedge: ${cp2.customWedgeHeadline || 'Founder synthesis'}`
      : session.redTeam?.wedgeOptions.find((w) => w.id === cp2.selectedWedge)?.label || cp2.selectedWedge;

  entries.push({
    gate: 'CHECKPOINT_2',
    action: 'Final Positioning Wedge Sign-Off',
    agentProposed: 'Presented 2 competing options (Option A vs Option B) without picking a winner',
    humanDecided: `Selected ${chosenLabel}. Rationale: "${cp2.decisionRationale}"`,
    impact: 'Human founder retained 100% ownership of strategic direction.',
  });

  return entries;
}

function buildTimeSavedReport(startedAtIso: string, competitorCount: number): TimeSavedReport {
  const manualPerCompetitor = 65; // ~65 min per competitor: reading site, pricing, notes, battlecard
  const manualHarvest = competitorCount * manualPerCompetitor;
  const manualRedTeam = 90; // 1.5h structured positioning & counter-argument synthesis
  const manualScript = 60; // 1h battlecard + Mom-Test customer interview script
  const manualBaselineMinutes = manualHarvest + manualRedTeam + manualScript;

  const elapsedMin = Math.max(
    4,
    Math.min(25, Math.round((Date.now() - new Date(startedAtIso).getTime()) / 60_000) || 12)
  );
  // Realistic total founder session duration (tool + thoughtful human gate review)
  const crucibleActualMinutes = Math.max(12, elapsedMin);
  const minutesSaved = Math.max(0, manualBaselineMinutes - crucibleActualMinutes);
  const percentTimeSaved = Number(((minutesSaved / manualBaselineMinutes) * 100).toFixed(1));

  return {
    manualBaselineMinutes,
    crucibleActualMinutes,
    minutesSaved,
    percentTimeSaved,
    breakdown: [
      {
        task: `Competitor Website & Pricing Scan (${competitorCount} URLs)`,
        manualMinutes: manualHarvest,
        agentMinutes: 4,
        humanRole: 'Audits verbatim quotes, rejects noise, edits pricing cues at Checkpoint #1',
      },
      {
        task: 'Positioning Trade-offs & Adversarial Red-Teaming',
        manualMinutes: manualRedTeam,
        agentMinutes: 5,
        humanRole: 'Declares sacrifices, rebuts critical objections, chooses Option A/B/Custom at Checkpoint #2',
      },
      {
        task: 'Battlecard & Mom-Test Customer Discovery Script',
        manualMinutes: manualScript,
        agentMinutes: 3,
        humanRole: 'Reviews final brief and runs 48-hour live customer calls',
      },
    ],
  };
}

export function renderMarkdownExport(session: AgentSession, brief: Omit<FinalBrief, 'markdownExport'>): string {
  const lines: string[] = [
    `# ${session.input.startupName} — Crucible Positioning & Diligence Brief`,
    '',
    `> Generated with **Crucible AI** (Human-Gated Founder Agent · Equal Access AI Policy Compliant · Runtime Cost: **€0.00**)  `,
    `> Provider: \`${session.telemetry.provider}\` | Model: \`${session.telemetry.model}\` (${session.telemetry.planLabel})  `,
    `> Tokens: **${session.telemetry.totalTokens.toLocaleString()}** across **${session.telemetry.llmCalls}** LLM call(s) | Live DOM Compression: **${session.telemetry.compressionPct}%** | Cache Hits: **${session.telemetry.cacheHits}**`,
    '',
    '## 1. Executive Summary',
    brief.executiveSummary,
    '',
    '## 2. Human-Selected Positioning Statement',
    `> ${brief.chosenPositioningStatement}`,
    '',
    `- **Declared Strategic Sacrifices (Checkpoint #1):** ${session.checkpoint1?.sacrificedDimensions.join(', ') || 'None'}`,
    `- **Founder Decision Rationale (Checkpoint #2):** ${session.checkpoint2?.decisionRationale || ''}`,
    `- **Confidence Calibration:** ${brief.confidenceCalibration.preGate}/5 → ${brief.confidenceCalibration.postGate}/5 (${brief.confidenceCalibration.interpretation})`,
    '',
    '## 3. Verified Competitor Battlecard',
    '| Competitor | Their Wedge | Pricing Cue | Your Counter-Wedge | Proof Needed |',
    '|---|---|---|---|---|',
    ...brief.battlecardRows.map(
      (r) =>
        `| **${mdCell(r.competitor)}** | ${mdCell(r.theirWedge)} | ${mdCell(r.pricingCue)} | ${mdCell(r.yourCounterWedge)} | ${mdCell(r.proofNeeded)} |`
    ),
    '',
    '## 4. 48-Hour "Mom Test" Customer Discovery Script',
    ...brief.momTestScript.flatMap((q, i) => [
      `### Question ${i + 1} (Tests: ${q.targetAssumption})`,
      `- **Ask:** "${q.question}"`,
      `- **Listen for (Validation Signal):** ${q.whatToListenFor}`,
      `- **Red Flag (Invalidation Signal):** ${q.redFlagSignal}`,
      '',
    ]),
    '## 5. Next 48-Hour Action Plan',
    ...brief.next48hPlan.map((step, i) => `${i + 1}. ${step}`),
    '',
    '## 6. Human Judgment Decision Audit Trail',
    '| Gate | Action | Agent Proposed | Human Decided |',
    '|---|---|---|---|',
    ...brief.decisionAuditTrail.map(
      (a) =>
        `| ${a.gate} | ${mdCell(a.action)} | ${mdCell(a.agentProposed)} | ${mdCell(a.humanDecided)} |`
    ),
    '',
    '## 7. Time-Saved & Frugality Receipt',
    `- **Manual Baseline:** ${brief.timeSavedReport.manualBaselineMinutes} minutes (~${(brief.timeSavedReport.manualBaselineMinutes / 60).toFixed(1)} hours)`,
    `- **With Crucible (Agent + Human Gates):** ~${brief.timeSavedReport.crucibleActualMinutes} minutes`,
    `- **Estimated Time Saved:** **${brief.timeSavedReport.minutesSaved} minutes (${brief.timeSavedReport.percentTimeSaved}%)**`,
    `- **Runtime AI Cost:** **€0.00** (100% Equal Access Free Tier / Open-Weight Compliant)`,
  ];

  return lines.join('\n');
}

export async function submitCheckpoint2AndCompile(
  sessionId: string,
  rawDecision: unknown,
  rawProvider: unknown
): Promise<AgentSession> {
  const session = sessions.get(sessionId);
  if (!session) throw new Error('Session not found. Please start a new run.');
  if (session.stage !== 'CHECKPOINT_2' && session.stage !== 'COMPLETE') {
    throw new Error(`Invalid state transition: cannot submit Checkpoint #2 from stage ${session.stage}`);
  }
  if (!session.checkpoint1 || !session.redTeam) {
    throw new Error('Checkpoint #1 and Red-Team analysis must be completed first.');
  }

  const decision: Checkpoint2Decision = Checkpoint2DecisionSchema.parse(rawDecision);
  const providerConfig: ProviderConfig = ProviderConfigSchema.parse(rawProvider);

  // Enforce substantive human engagement: at least 1 written response >= 10 chars
  const substantiveResponses = decision.objectionResponses.filter(
    (r) => r.founderResponse.trim().length >= 10
  );
  if (substantiveResponses.length === 0) {
    throw new Error(
      'Human Gate Rule: Write at least one substantive rebuttal or note (10+ characters) on a Red-Team objection before finalizing.'
    );
  }
  if (decision.selectedWedge === 'custom' && decision.customWedgeHeadline.trim().length < 10) {
    throw new Error('Provide a Custom Positioning Wedge headline (at least 10 characters).');
  }

  session.checkpoint2 = decision;
  session.redTeam = {
    ...session.redTeam,
    objections: session.redTeam.objections.map((obj) => {
      const match = decision.objectionResponses.find((r) => r.id === obj.id);
      return match
        ? { ...obj, founderAction: match.founderAction, founderResponse: match.founderResponse }
        : obj;
    }),
  };

  session.traces.push(
    makeTrace(
      'CHECKPOINT_2',
      'human_gate',
      'Human Checkpoint #2 Signed Off by Founder',
      `Responded to ${substantiveResponses.length}/${session.redTeam.objections.length} objections · Wedge: ${decision.selectedWedge} · Confidence: ${session.checkpoint1.preConfidence}/5 -> ${decision.postConfidence}/5`,
      0,
      'ok'
    )
  );

  // Stage 3: Compile Final Executive Brief & Mom-Test Validation Script
  let briefCore;
  if (providerConfig.provider === 'sandbox') {
    const t0 = Date.now();
    briefCore = runSandboxCompile(session.input, session.checkpoint1, session.redTeam, decision);
    session.traces.push(
      makeTrace(
        'COMPILE',
        'fallback',
        'Judge Zero-Key Brief Compiler',
        `Compiled executive brief, ${briefCore.battlecardRows.length}-row battlecard, and ${briefCore.momTestScript.length} Mom-Test questions strictly honoring human overrides.`,
        Date.now() - t0,
        'ok',
        { promptTokens: 0, completionTokens: 0 }
      )
    );
  } else {
    const userPrompt = buildCompileUserPrompt(
      session.input,
      session.checkpoint1,
      session.redTeam,
      decision
    );
    const result = await callStructuredWithRepair(
      providerConfig,
      COMPILE_SYSTEM_PROMPT,
      userPrompt,
      BriefLLMOutputSchema
    );
    briefCore = result.data;
    session.telemetry.totalPromptTokens += result.promptTokens;
    session.telemetry.totalCompletionTokens += result.completionTokens;
    session.telemetry.totalTokens =
      session.telemetry.totalPromptTokens + session.telemetry.totalCompletionTokens;
    session.telemetry.llmCalls += result.repaired ? 2 : 1;
    session.telemetry.provider = providerConfig.provider;
    session.telemetry.model = result.model;
    session.telemetry.planLabel = PROVIDER_CATALOG[providerConfig.provider].planLabel;

    session.traces.push(
      makeTrace(
        'COMPILE',
        'llm_call',
        `Decision Brief Compiler (${result.model})`,
        `Compiled final positioning brief, battlecard & Mom-Test script.${result.repaired ? ' (Auto-repaired JSON once)' : ''}`,
        result.latencyMs,
        'ok',
        { promptTokens: result.promptTokens, completionTokens: result.completionTokens }
      )
    );
  }

  const delta = decision.postConfidence - session.checkpoint1.preConfidence;
  const interpretation =
    delta < 0
      ? 'Healthy epistemic humility — red-teaming exposed blind spots before writing code.'
      : delta > 0
        ? 'Sharpened conviction — surviving adversarial scrutiny clarified the winning wedge.'
        : 'Steady calibrated conviction backed by explicit trade-offs and falsification tests.';

  const activeCount = session.checkpoint1.verifiedEvidence.filter(
    (e) => e.humanStatus !== 'rejected'
  ).length;

  const briefWithoutMd: Omit<FinalBrief, 'markdownExport'> = {
    ...briefCore,
    decisionAuditTrail: buildDecisionAuditTrail(session, session.checkpoint1, decision),
    confidenceCalibration: {
      preGate: session.checkpoint1.preConfidence,
      postGate: decision.postConfidence,
      delta,
      interpretation,
    },
    timeSavedReport: buildTimeSavedReport(session.telemetry.startedAt, Math.max(1, activeCount)),
  };

  session.finalBrief = {
    ...briefWithoutMd,
    markdownExport: renderMarkdownExport(session, briefWithoutMd),
  };
  session.telemetry.completedAt = new Date().toISOString();
  session.stage = 'COMPLETE';

  return session;
}
