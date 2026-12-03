import { z } from 'zod';

export type ProviderId =
  | 'sandbox'
  | 'gemini-free'
  | 'groq-free'
  | 'mistral-free'
  | 'huggingface-free'
  | 'openrouter-free'
  | 'ollama-local';

export const ProviderConfigSchema = z.object({
  provider: z.enum([
    'sandbox',
    'gemini-free',
    'groq-free',
    'mistral-free',
    'huggingface-free',
    'openrouter-free',
    'ollama-local',
  ]),
  apiKey: z.string().max(300).optional(),
  model: z.string().max(120).optional(),
  ollamaUrl: z.string().max(200).optional(),
});

export type ProviderConfig = z.infer<typeof ProviderConfigSchema>;

export const FounderInputSchema = z.object({
  startupName: z.string().trim().min(2, 'Startup name must be at least 2 characters').max(80),
  oneLiner: z.string().trim().min(10, 'Describe what you are building in at least 10 characters').max(300),
  targetIcp: z.string().trim().min(5, 'Specify your target customer (ICP)').max(240),
  coreHypothesis: z.string().trim().min(15, 'State your core differentiation hypothesis').max(500),
  competitorUrls: z
    .array(z.string().trim().min(4))
    .min(1, 'Provide at least 1 competitor URL')
    .max(4, 'Maximum 4 competitor URLs per frugal run'),
  founderNotes: z.string().max(600).optional().default(''),
});

export type FounderInput = z.infer<typeof FounderInputSchema>;

export interface ScrapedSource {
  url: string;
  hostname: string;
  status: 'live_fetched' | 'blocked_or_empty' | 'error';
  httpStatus?: number;
  rawBytes: number;
  compressedChars: number;
  compressionPct: number;
  title: string;
  metaDescription: string;
  headings: string[];
  pricingSignals: string[];
  verbatimSnippets: string[];
  fetchedAt: string;
  cacheHit?: boolean;
  warning?: string;
}

export const CompetitorEvidenceSchema = z.object({
  id: z.string(),
  name: z.string().min(1),
  url: z.string().min(1),
  sourceStatus: z.enum(['live_fetched', 'blocked_or_empty', 'error']),
  positioningClaim: z.string().min(1),
  pricingModel: z.string().min(1),
  targetAudience: z.string().min(1),
  claimedStrengths: z.array(z.string()).min(1).max(5),
  observableGaps: z.array(z.string()).min(1).max(5),
  verbatimQuote: z.string().min(1),
  quoteSourceUrl: z.string().min(1),
  confidence: z.enum(['high', 'medium', 'low']),
  humanStatus: z.enum(['pending', 'verified', 'edited', 'rejected']).default('pending'),
  humanNote: z.string().default(''),
});

export type CompetitorEvidence = z.infer<typeof CompetitorEvidenceSchema>;

export const Checkpoint1DecisionSchema = z.object({
  verifiedEvidence: z.array(CompetitorEvidenceSchema).min(1),
  sacrificedDimensions: z
    .array(z.string().trim().min(2))
    .min(1, 'Select at least 1 trade-off you are explicitly willing to sacrifice')
    .max(5),
  founderFocusStatement: z.string().trim().min(10, 'Write a concise strategic focus note').max(400),
  preConfidence: z.number().int().min(1).max(5),
});

export type Checkpoint1Decision = z.infer<typeof Checkpoint1DecisionSchema>;

export const RedTeamObjectionSchema = z.object({
  id: z.string(),
  severity: z.enum(['critical', 'major', 'moderate']),
  category: z.string(),
  title: z.string(),
  challenge: z.string(),
  groundedEvidenceRef: z.string(),
  founderAction: z.enum(['pending', 'defend', 'pivot', 'open_risk']).default('pending'),
  founderResponse: z.string().default(''),
});

export type RedTeamObjection = z.infer<typeof RedTeamObjectionSchema>;

export const HiddenAssumptionSchema = z.object({
  id: z.string(),
  assumption: z.string(),
  riskIfFalse: z.string(),
  falsificationTest48h: z.string(),
  ownerPriority: z.enum(['high', 'medium']),
});

export type HiddenAssumption = z.infer<typeof HiddenAssumptionSchema>;

export const PositioningWedgeOptionSchema = z.object({
  id: z.enum(['option_a', 'option_b']),
  label: z.string(),
  headline: z.string(),
  targetSubSegment: z.string(),
  whyItWins: z.string(),
  tradeOffAccepted: z.string(),
  biggestRisk: z.string(),
});

export type PositioningWedgeOption = z.infer<typeof PositioningWedgeOptionSchema>;

export const RedTeamOutputSchema = z.object({
  objections: z.array(RedTeamObjectionSchema).min(2).max(5),
  assumptions: z.array(HiddenAssumptionSchema).min(2).max(5),
  wedgeOptions: z.array(PositioningWedgeOptionSchema).length(2),
  blindSpotSummary: z.string().min(10),
});

export type RedTeamOutput = z.infer<typeof RedTeamOutputSchema>;

export const Checkpoint2DecisionSchema = z.object({
  objectionResponses: z
    .array(
      z.object({
        id: z.string(),
        founderAction: z.enum(['defend', 'pivot', 'open_risk']),
        founderResponse: z.string().trim().max(600),
      })
    )
    .min(1),
  selectedWedge: z.enum(['option_a', 'option_b', 'custom']),
  customWedgeHeadline: z.string().max(260).optional().default(''),
  decisionRationale: z.string().trim().min(12, 'Explain why you chose this wedge (min 12 chars)').max(600),
  postConfidence: z.number().int().min(1).max(5),
});

export type Checkpoint2Decision = z.infer<typeof Checkpoint2DecisionSchema>;

export const BattlecardRowSchema = z.object({
  competitor: z.string(),
  theirWedge: z.string(),
  pricingCue: z.string(),
  yourCounterWedge: z.string(),
  proofNeeded: z.string(),
});

export const MomTestQuestionSchema = z.object({
  targetAssumption: z.string(),
  question: z.string(),
  whatToListenFor: z.string(),
  redFlagSignal: z.string(),
});

export const BriefLLMOutputSchema = z.object({
  executiveSummary: z.string().min(20),
  chosenPositioningStatement: z.string().min(15),
  battlecardRows: z.array(BattlecardRowSchema).min(1),
  momTestScript: z.array(MomTestQuestionSchema).min(3).max(6),
  next48hPlan: z.array(z.string()).min(3).max(6),
});

export type BriefLLMOutput = z.infer<typeof BriefLLMOutputSchema>;

export interface DecisionAuditEntry {
  gate: 'CHECKPOINT_1' | 'CHECKPOINT_2';
  action: string;
  agentProposed: string;
  humanDecided: string;
  impact: string;
}

export interface TimeSavedReport {
  manualBaselineMinutes: number;
  crucibleActualMinutes: number;
  minutesSaved: number;
  percentTimeSaved: number;
  breakdown: Array<{
    task: string;
    manualMinutes: number;
    agentMinutes: number;
    humanRole: string;
  }>;
}

export interface FinalBrief extends BriefLLMOutput {
  decisionAuditTrail: DecisionAuditEntry[];
  confidenceCalibration: {
    preGate: number;
    postGate: number;
    delta: number;
    interpretation: string;
  };
  timeSavedReport: TimeSavedReport;
  markdownExport: string;
}

export interface TraceEvent {
  id: string;
  timestamp: string;
  stage: 'HARVEST' | 'CHECKPOINT_1' | 'RED_TEAM' | 'CHECKPOINT_2' | 'COMPILE';
  type: 'tool_fetch' | 'llm_call' | 'schema_validation' | 'human_gate' | 'fallback' | 'error';
  label: string;
  detail: string;
  latencyMs: number;
  promptTokens?: number;
  completionTokens?: number;
  status: 'ok' | 'warn' | 'error';
}

export interface RunTelemetry {
  provider: ProviderId;
  model: string;
  planLabel: string;
  totalPromptTokens: number;
  totalCompletionTokens: number;
  totalTokens: number;
  llmCalls: number;
  livePagesFetched: number;
  cacheHits: number;
  rawBytesHarvested: number;
  compressedBytesSent: number;
  compressionPct: number;
  estimatedCostEur: number;
  startedAt: string;
  completedAt?: string;
}

export type SessionStage = 'SETUP' | 'CHECKPOINT_1' | 'CHECKPOINT_2' | 'COMPLETE';

export interface AgentSession {
  id: string;
  stage: SessionStage;
  input: FounderInput;
  scrapedSources: ScrapedSource[];
  evidence: CompetitorEvidence[];
  checkpoint1?: Checkpoint1Decision;
  redTeam?: RedTeamOutput;
  checkpoint2?: Checkpoint2Decision;
  finalBrief?: FinalBrief;
  telemetry: RunTelemetry;
  traces: TraceEvent[];
}
