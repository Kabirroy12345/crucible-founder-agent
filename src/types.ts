export type {
  AgentSession,
  BriefLLMOutput,
  Checkpoint1Decision,
  Checkpoint2Decision,
  CompetitorEvidence,
  DecisionAuditEntry,
  FinalBrief,
  FounderInput,
  HiddenAssumption,
  PositioningWedgeOption,
  ProviderConfig,
  ProviderId,
  RedTeamObjection,
  RedTeamOutput,
  RunTelemetry,
  ScrapedSource,
  SessionStage,
  TimeSavedReport,
  TraceEvent,
} from '../server/types';

export interface ProviderMetadata {
  id: import('../server/types').ProviderId;
  name: string;
  defaultModel: string;
  planLabel: string;
  requiresKey: boolean;
  signupUrl: string;
  description: string;
}

export interface FounderPreset {
  id: string;
  badge: string;
  title: string;
  description: string;
  input: import('../server/types').FounderInput;
}

export interface MetaResponse {
  providers: ProviderMetadata[];
  presets: FounderPreset[];
  envConfigured: Record<string, boolean>;
}
