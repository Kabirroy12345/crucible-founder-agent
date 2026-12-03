import { useEffect, useState } from 'react';
import {
  Activity,
  AlertCircle,
  Check,
  Info,
  ShieldCheck,
  X,
} from 'lucide-react';
import { fetchMeta, startHarvest, submitCheckpoint1, submitCheckpoint2 } from './api';
import type {
  AgentSession,
  Checkpoint1Decision,
  Checkpoint2Decision,
  FounderInput,
  FounderPreset,
  ProviderConfig,
  ProviderMetadata,
} from './types';
import { SetupStep } from './components/SetupStep';
import { EvidenceGateStep } from './components/EvidenceGateStep';
import { RedTeamGateStep } from './components/RedTeamGateStep';
import { BriefReportStep } from './components/BriefReportStep';
import { TraceDrawer } from './components/TraceDrawer';
import { GovernanceModal } from './components/GovernanceModal';

const FALLBACK_PROVIDERS: ProviderMetadata[] = [
  {
    id: 'sandbox',
    name: 'Judge Zero-Key Sandbox (Live Fetch + Local Rule Engine)',
    defaultModel: 'deterministic-live-extractor-v1',
    planLabel: '100% Free — Zero API Key Required',
    requiresKey: false,
    signupUrl: '',
    description: 'Fetches live websites and runs deterministic analysis so judges can test immediately at €0.',
  },
];

export default function App() {
  const [providers, setProviders] = useState<ProviderMetadata[]>(FALLBACK_PROVIDERS);
  const [presets, setPresets] = useState<FounderPreset[]>([]);
  const [envConfigured, setEnvConfigured] = useState<Record<string, boolean>>({});
  const [metaLoaded, setMetaLoaded] = useState(false);

  const [providerConfig, setProviderConfig] = useState<ProviderConfig>({
    provider: 'sandbox',
    model: 'deterministic-live-extractor-v1',
    apiKey: '',
    ollamaUrl: 'http://127.0.0.1:11434',
  });

  const [lastInput, setLastInput] = useState<FounderInput | null>(null);
  const [session, setSession] = useState<AgentSession | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [traceOpen, setTraceOpen] = useState(false);
  const [govOpen, setGovOpen] = useState(false);

  useEffect(() => {
    fetchMeta()
      .then((meta) => {
        setProviders(meta.providers);
        setPresets(meta.presets);
        setEnvConfigured(meta.envConfigured);
        setMetaLoaded(true);
      })
      .catch((err) => {
        setError(`Unable to reach Crucible API backend: ${err instanceof Error ? err.message : String(err)}`);
        setMetaLoaded(true);
      });
  }, []);

  const currentStage = session?.stage || 'SETUP';

  const handleStartHarvest = async (input: FounderInput) => {
    setError(null);
    setLastInput(input);
    setLoading(true);
    try {
      const nextSession = await startHarvest(input, providerConfig);
      setSession(nextSession);
      window.scrollTo({ top: 0, behavior: 'smooth' });
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to run Stage 1 harvest');
    } finally {
      setLoading(false);
    }
  };

  const handleCheckpoint1 = async (decision: Checkpoint1Decision) => {
    if (!session) return;
    setError(null);
    setLoading(true);
    try {
      const nextSession = await submitCheckpoint1(session.id, decision, providerConfig);
      setSession(nextSession);
      window.scrollTo({ top: 0, behavior: 'smooth' });
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed at Checkpoint #1');
    } finally {
      setLoading(false);
    }
  };

  const handleCheckpoint2 = async (decision: Checkpoint2Decision) => {
    if (!session) return;
    setError(null);
    setLoading(true);
    try {
      const nextSession = await submitCheckpoint2(session.id, decision, providerConfig);
      setSession(nextSession);
      window.scrollTo({ top: 0, behavior: 'smooth' });
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed at Checkpoint #2');
    } finally {
      setLoading(false);
    }
  };

  const handleBackToCheckpoint1 = () => {
    if (!session) return;
    setError(null);
    setSession({ ...session, stage: 'CHECKPOINT_1' });
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleReset = () => {
    setSession(null);
    setError(null);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const steps = [
    { key: 'SETUP', num: '01', title: 'Thesis & Competitors', sub: 'Live URL Harvest', isGate: false },
    { key: 'CHECKPOINT_1', num: '02', title: 'Human Checkpoint 1', sub: 'Evidence & Trade-offs', isGate: true },
    { key: 'CHECKPOINT_2', num: '03', title: 'Human Checkpoint 2', sub: 'Red-Team & Wedge', isGate: true },
    { key: 'COMPLETE', num: '04', title: 'Executive Dossier', sub: 'Audit Trail & Exports', isGate: false },
  ] as const;

  const activeIdx = steps.findIndex((s) => s.key === currentStage);

  return (
    <div className="app-shell">
      {/* Top Navbar */}
      <header className="topbar">
        <div className="topbar-inner">
          <div className="brand-lockup" onClick={handleReset} title="Return to setup">
            <div className="brand-mark" aria-hidden="true">C</div>
            <div>
              <div className="brand-title">
                Crucible <span className="brand-edition">HETIC 2026</span>
              </div>
              <div className="brand-sub">Human-Gated Competitive Diligence &amp; Positioning Dossier</div>
            </div>
          </div>

          <div className="topbar-actions">
            <button type="button" className="btn btn-secondary btn-sm" onClick={() => setTraceOpen(true)}>
              <Activity size={14} /> Reasoning Trace
              {session && (
                <span className="mono" style={{ fontSize: '0.72rem', color: 'var(--brand)', fontWeight: 700 }}>
                  ({session.traces.length})
                </span>
              )}
            </button>
            <button type="button" className="btn btn-secondary btn-sm" onClick={() => setGovOpen(true)}>
              <Info size={14} /> AI Disclosure &amp; Ethics
            </button>
          </div>
        </div>

        {/* Architectural Telemetry Ledger Strip */}
        <div className="telemetry-strip">
          <div className="telemetry-inner">
            <div className="telemetry-metrics">
              <span className="telemetry-item">
                <ShieldCheck size={13} color="#6ee7b7" />
                <span className="telemetry-label">Equal Access Runtime:</span>
                <span className="telemetry-val mono">
                  {session?.telemetry.provider || providerConfig.provider} (€0.00)
                </span>
              </span>
              <span className="telemetry-item">
                <span className="telemetry-label">Tokens:</span>
                <span className="telemetry-val mono">
                  {(session?.telemetry.totalTokens ?? 0).toLocaleString()}
                </span>
              </span>
              <span className="telemetry-item">
                <span className="telemetry-label">LLM Calls:</span>
                <span className="telemetry-val mono">{session?.telemetry.llmCalls ?? 0}</span>
              </span>
              <span className="telemetry-item">
                <span className="telemetry-label">DOM Pruning:</span>
                <span className="telemetry-val mono">{session?.telemetry.compressionPct ?? 0}%</span>
              </span>
              <span className="telemetry-item">
                <span className="telemetry-label">Cache Hits:</span>
                <span className="telemetry-val mono">{session?.telemetry.cacheHits ?? 0}</span>
              </span>
            </div>
            <div style={{ color: '#a8a29e', fontSize: '0.73rem' }}>
              Agent accelerates diligence · <strong style={{ color: '#f3d19c' }}>Founder owns every decision</strong>
            </div>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="main-container">
        {/* Horizontal Editorial Rail Stepper */}
        <nav className="stepper" aria-label="Workflow Progress">
          {steps.map((step, idx) => {
            const isDone = idx < activeIdx;
            const isActive = idx === activeIdx;
            return (
              <div
                key={step.key}
                className={`step-card ${isActive ? 'active' : ''} ${isDone ? 'done' : ''} ${step.isGate ? 'gate-step' : ''}`}
              >
                <div className="step-num">{isDone ? <Check size={13} /> : step.num}</div>
                <div>
                  <div className="step-title">{step.title}</div>
                  <div className="step-sub">{step.sub}</div>
                </div>
              </div>
            );
          })}
        </nav>

        {/* Error Alert */}
        {error && (
          <div className="error-banner" role="alert">
            <span style={{ display: 'inline-flex', alignItems: 'center', gap: 8 }}>
              <AlertCircle size={17} /> {error}
            </span>
            <button type="button" className="btn btn-ghost btn-sm" onClick={() => setError(null)}>
              <X size={15} />
            </button>
          </div>
        )}

        {/* Active Stage View */}
        {currentStage === 'SETUP' && metaLoaded && (
          <SetupStep
            key={lastInput ? 'draft' : presets[0]?.id || 'default'}
            initialDraft={lastInput}
            presets={presets}
            providers={providers}
            envConfigured={envConfigured}
            providerConfig={providerConfig}
            onProviderConfigChange={setProviderConfig}
            onStartRun={handleStartHarvest}
            loading={loading}
          />
        )}

        {currentStage === 'CHECKPOINT_1' && session && (
          <EvidenceGateStep
            startupName={session.input.startupName}
            evidence={session.evidence}
            scrapedSources={session.scrapedSources}
            priorDecision={session.checkpoint1}
            onSubmitCheckpoint1={handleCheckpoint1}
            onBack={handleReset}
            loading={loading}
          />
        )}

        {currentStage === 'CHECKPOINT_2' && session && session.redTeam && session.checkpoint1 && (
          <RedTeamGateStep
            startupName={session.input.startupName}
            preConfidence={session.checkpoint1.preConfidence}
            redTeam={session.redTeam}
            onSubmitCheckpoint2={handleCheckpoint2}
            onBack={handleBackToCheckpoint1}
            loading={loading}
          />
        )}

        {currentStage === 'COMPLETE' && session && (
          <BriefReportStep session={session} onStartNew={handleReset} />
        )}
      </main>

      <TraceDrawer
        open={traceOpen}
        onClose={() => setTraceOpen(false)}
        traces={session?.traces || []}
        telemetry={session?.telemetry}
      />
      <GovernanceModal open={govOpen} onClose={() => setGovOpen(false)} />
    </div>
  );
}
