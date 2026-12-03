import { useState } from 'react';
import {
  Cpu,
  Globe,
  KeyRound,
  Loader2,
  Plus,
  Rocket,
  ShieldCheck,
  Sparkles,
  Trash2,
} from 'lucide-react';
import type { FounderInput, FounderPreset, ProviderConfig, ProviderMetadata } from '../types';

interface SetupStepProps {
  presets: FounderPreset[];
  providers: ProviderMetadata[];
  envConfigured: Record<string, boolean>;
  providerConfig: ProviderConfig;
  onProviderConfigChange: (cfg: ProviderConfig) => void;
  onStartRun: (input: FounderInput) => Promise<void>;
  loading: boolean;
}

export function SetupStep({
  presets,
  providers,
  envConfigured,
  providerConfig,
  onProviderConfigChange,
  onStartRun,
  loading,
}: SetupStepProps) {
  const defaultPreset = presets[0];
  const [selectedPresetId, setSelectedPresetId] = useState<string>(defaultPreset?.id || '');
  const [startupName, setStartupName] = useState(defaultPreset?.input.startupName || '');
  const [oneLiner, setOneLiner] = useState(defaultPreset?.input.oneLiner || '');
  const [targetIcp, setTargetIcp] = useState(defaultPreset?.input.targetIcp || '');
  const [coreHypothesis, setCoreHypothesis] = useState(defaultPreset?.input.coreHypothesis || '');
  const [founderNotes, setFounderNotes] = useState(defaultPreset?.input.founderNotes || '');
  const [urls, setUrls] = useState<string[]>(
    defaultPreset?.input.competitorUrls || ['https://www.vantage.sh', 'https://www.infracost.io']
  );

  const selectedProviderMeta = providers.find((p) => p.id === providerConfig.provider);
  const envHasKey = Boolean(envConfigured[providerConfig.provider]);

  const applyPreset = (preset: FounderPreset) => {
    setSelectedPresetId(preset.id);
    setStartupName(preset.input.startupName);
    setOneLiner(preset.input.oneLiner);
    setTargetIcp(preset.input.targetIcp);
    setCoreHypothesis(preset.input.coreHypothesis);
    setFounderNotes(preset.input.founderNotes || '');
    setUrls([...preset.input.competitorUrls]);
  };

  const updateUrl = (index: number, value: string) => {
    setUrls((prev) => prev.map((u, i) => (i === index ? value : u)));
  };

  const addUrl = () => {
    if (urls.length < 4) setUrls((prev) => [...prev, '']);
  };

  const removeUrl = (index: number) => {
    if (urls.length > 1) setUrls((prev) => prev.filter((_, i) => i !== index));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const cleanedUrls = urls.map((u) => u.trim()).filter(Boolean);
    await onStartRun({
      startupName: startupName.trim(),
      oneLiner: oneLiner.trim(),
      targetIcp: targetIcp.trim(),
      coreHypothesis: coreHypothesis.trim(),
      competitorUrls: cleanedUrls,
      founderNotes: founderNotes.trim(),
    });
  };

  return (
    <div className="stack">
      {/* Hero Banner */}
      <div
        className="card"
        style={{
          background: 'linear-gradient(135deg, #ffffff 0%, #eef2ff 100%)',
          borderColor: '#c7d2fe',
        }}
      >
        <div style={{ display: 'flex', justifyContent: 'space-between', gap: 20, flexWrap: 'wrap' }}>
          <div style={{ maxWidth: 740 }}>
            <span className="pill pill-brand" style={{ marginBottom: 10 }}>
              <ShieldCheck size={14} /> Human Judgment by Design · Anti-Sycophancy Founder Agent
            </span>
            <h1 style={{ margin: '6px 0 8px', fontSize: '1.55rem', fontWeight: 800, letterSpacing: '-0.025em' }}>
              Turn 6.5 hours of competitive diligence into a 12-minute, human-audited strategic brief.
            </h1>
            <p style={{ margin: 0, color: 'var(--ink-secondary)', fontSize: '0.94rem' }}>
              Crucible harvests live competitor pages with <strong>90%+ frugal DOM compression</strong>, pauses at{' '}
              <strong>two mandatory human checkpoints</strong> so you audit every quote, declare trade-offs, and
              rebut an adversarial red-team before choosing your positioning wedge.
            </p>
          </div>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 8, minWidth: 230, justifyContent: 'center' }}>
            <div className="kpi-box" style={{ background: '#ffffff' }}>
              <div className="kpi-label">Runtime Model Cost</div>
              <div className="kpi-value" style={{ color: 'var(--emerald)' }}>€0.00</div>
              <div className="kpi-sub">100% Free Tier / Open-Weight / Sandbox</div>
            </div>
          </div>
        </div>
      </div>

      {/* Presets */}
      <div className="card">
        <div className="card-header">
          <div>
            <h2 className="card-title">
              <Sparkles size={18} color="#4338ca" /> Quick-Start Founder Scenarios (One-Click Demo)
            </h2>
            <p className="card-desc">
              Load a realistic early-stage founder brief with live public competitor URLs, or edit any field below.
            </p>
          </div>
        </div>
        <div className="grid-3">
          {presets.map((preset) => (
            <button
              key={preset.id}
              type="button"
              className={`preset-card ${selectedPresetId === preset.id ? 'selected' : ''}`}
              onClick={() => applyPreset(preset)}
            >
              <span className="pill pill-brand" style={{ width: 'fit-content' }}>
                {preset.badge}
              </span>
              <strong style={{ fontSize: '0.92rem', color: 'var(--ink)' }}>{preset.title}</strong>
              <span style={{ fontSize: '0.8rem', color: 'var(--ink-muted)' }}>{preset.description}</span>
            </button>
          ))}
        </div>
      </div>

      <form onSubmit={handleSubmit} className="grid-2" style={{ alignItems: 'start' }}>
        {/* Left: Startup Thesis & Competitor URLs */}
        <div className="card stack">
          <div>
            <h2 className="card-title">
              <Globe size={18} color="#4338ca" /> 1. Your Startup Thesis & Live Competitors
            </h2>
            <p className="card-desc">
              Crucible will fetch these real public URLs, prune boilerplate locally, and cite verbatim quotes.
            </p>
          </div>

          <div className="field">
            <label htmlFor="startupName">Startup Name</label>
            <input
              id="startupName"
              type="text"
              required
              value={startupName}
              onChange={(e) => setStartupName(e.target.value)}
              placeholder="e.g. CloudLedger"
            />
          </div>

          <div className="field">
            <label htmlFor="oneLiner">What are you building? (One-liner)</label>
            <textarea
              id="oneLiner"
              required
              rows={2}
              value={oneLiner}
              onChange={(e) => setOneLiner(e.target.value)}
              placeholder="Concise description of your product and core workflow..."
            />
          </div>

          <div className="field">
            <label htmlFor="targetIcp">Target Customer (ICP)</label>
            <input
              id="targetIcp"
              type="text"
              required
              value={targetIcp}
              onChange={(e) => setTargetIcp(e.target.value)}
              placeholder="e.g. CTOs at 10–60 person SaaS startups spending $10k+/mo on AWS"
            />
          </div>

          <div className="field">
            <label htmlFor="coreHypothesis">
              Core Differentiation Hypothesis
              <span className="field-hint">Will be red-teamed at Stage 3</span>
            </label>
            <textarea
              id="coreHypothesis"
              required
              rows={3}
              value={coreHypothesis}
              onChange={(e) => setCoreHypothesis(e.target.value)}
              placeholder="Why will buyers switch to you instead of existing tools?"
            />
          </div>

          <div className="field">
            <label>
              Competitor URLs (1–4 public websites)
              <span className="field-hint">Fetched live with SSRF safety</span>
            </label>
            <div className="stack" style={{ gap: 8 }}>
              {urls.map((url, idx) => (
                <div key={idx} style={{ display: 'flex', gap: 8 }}>
                  <input
                    type="text"
                    required
                    value={url}
                    onChange={(e) => updateUrl(idx, e.target.value)}
                    placeholder="https://competitor.com"
                    aria-label={`Competitor URL ${idx + 1}`}
                  />
                  {urls.length > 1 && (
                    <button
                      type="button"
                      className="btn btn-secondary btn-sm"
                      onClick={() => removeUrl(idx)}
                      title="Remove URL"
                    >
                      <Trash2 size={14} />
                    </button>
                  )}
                </div>
              ))}
              {urls.length < 4 && (
                <button
                  type="button"
                  className="btn btn-secondary btn-sm"
                  style={{ width: 'fit-content' }}
                  onClick={addUrl}
                >
                  <Plus size={14} /> Add competitor URL ({urls.length}/4)
                </button>
              )}
            </div>
          </div>

          <div className="field">
            <label htmlFor="founderNotes">
              Constraints / Context (Optional)
              <span className="field-hint">Team size, runway, tech limits</span>
            </label>
            <textarea
              id="founderNotes"
              rows={2}
              value={founderNotes}
              onChange={(e) => setFounderNotes(e.target.value)}
              placeholder="e.g. Solo founder, 6 months runway, Stripe-only at launch..."
            />
          </div>
        </div>

        {/* Right: Equal Access AI Runtime Engine */}
        <div className="stack">
          <div className="card stack">
            <div>
              <h2 className="card-title">
                <Cpu size={18} color="#047857" /> 2. Equal Access AI Runtime (€0.00 Only)
              </h2>
              <p className="card-desc">
                Every runtime below complies strictly with the HETIC 2026 Equal Access AI Policy. No paid plans or
                credits are ever used.
              </p>
            </div>

            <div className="field">
              <label htmlFor="providerSelect">Select Free Runtime Provider</label>
              <select
                id="providerSelect"
                value={providerConfig.provider}
                onChange={(e) => {
                  const nextId = e.target.value as ProviderConfig['provider'];
                  const meta = providers.find((p) => p.id === nextId);
                  onProviderConfigChange({
                    ...providerConfig,
                    provider: nextId,
                    model: meta?.defaultModel || '',
                  });
                }}
              >
                {providers.map((p) => (
                  <option key={p.id} value={p.id}>
                    {p.name}
                  </option>
                ))}
              </select>
            </div>

            {selectedProviderMeta && (
              <div
                style={{
                  background: 'var(--surface-subtle)',
                  border: '1px solid var(--border)',
                  borderRadius: 10,
                  padding: 12,
                  fontSize: '0.82rem',
                }}
              >
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 4 }}>
                  <span className="pill pill-emerald">{selectedProviderMeta.planLabel}</span>
                  <span className="mono" style={{ fontSize: '0.75rem', color: 'var(--ink-muted)' }}>
                    {providerConfig.model || selectedProviderMeta.defaultModel}
                  </span>
                </div>
                <p style={{ margin: '6px 0 0', color: 'var(--ink-secondary)' }}>
                  {selectedProviderMeta.description}
                </p>
              </div>
            )}

            {selectedProviderMeta?.requiresKey && (
              <div className="field">
                <label htmlFor="apiKeyInput">
                  <span style={{ display: 'inline-flex', alignItems: 'center', gap: 6 }}>
                    <KeyRound size={14} /> Free-Tier API Key (Memory-Only, Never Stored)
                  </span>
                  {selectedProviderMeta.signupUrl && (
                    <a
                      href={selectedProviderMeta.signupUrl}
                      target="_blank"
                      rel="noreferrer"
                      style={{ fontSize: '0.76rem', color: 'var(--brand)' }}
                    >
                      Get free key ↗
                    </a>
                  )}
                </label>
                <input
                  id="apiKeyInput"
                  type="password"
                  value={providerConfig.apiKey || ''}
                  onChange={(e) =>
                    onProviderConfigChange({ ...providerConfig, apiKey: e.target.value })
                  }
                  placeholder={
                    envHasKey
                      ? 'Server .env key detected (leave blank to use it, or paste override)'
                      : 'Paste your free-tier key here (stays in browser memory only)'
                  }
                />
              </div>
            )}

            {providerConfig.provider === 'ollama-local' && (
              <div className="grid-2">
                <div className="field">
                  <label htmlFor="ollamaUrl">Ollama Local URL</label>
                  <input
                    id="ollamaUrl"
                    type="text"
                    value={providerConfig.ollamaUrl || 'http://127.0.0.1:11434'}
                    onChange={(e) =>
                      onProviderConfigChange({ ...providerConfig, ollamaUrl: e.target.value })
                    }
                  />
                </div>
                <div className="field">
                  <label htmlFor="ollamaModel">Open-Weight Model</label>
                  <input
                    id="ollamaModel"
                    type="text"
                    value={providerConfig.model || 'llama3.2'}
                    onChange={(e) =>
                      onProviderConfigChange({ ...providerConfig, model: e.target.value })
                    }
                  />
                </div>
              </div>
            )}

            <button
              type="submit"
              className="btn btn-primary btn-lg"
              disabled={loading}
              style={{ width: '100%', marginTop: 6 }}
            >
              {loading ? (
                <>
                  <Loader2 size={18} className="spin" /> Harvesting Live Websites & Extracting Evidence...
                </>
              ) : (
                <>
                  <Rocket size={18} /> Launch Stage 1: Harvest Live Evidence
                </>
              )}
            </button>
          </div>

          <div className="card" style={{ background: '#fffdf5', borderColor: '#fde68a' }}>
            <h3 style={{ margin: '0 0 8px', fontSize: '0.92rem', color: '#78350f' }}>
              How Crucible Protects Your Judgment
            </h3>
            <ul style={{ margin: 0, paddingLeft: 18, fontSize: '0.83rem', color: '#92400e', display: 'grid', gap: 6 }}>
              <li>
                <strong>No silent assumptions:</strong> Every competitor card links to a live source & verbatim quote.
              </li>
              <li>
                <strong>Forced trade-offs:</strong> You must declare what your startup will explicitly sacrifice.
              </li>
              <li>
                <strong>Anti-sycophancy red-team:</strong> The agent attacks your blind spots and presents 2 competing
                wedges without choosing for you.
              </li>
            </ul>
          </div>
        </div>
      </form>
    </div>
  );
}
