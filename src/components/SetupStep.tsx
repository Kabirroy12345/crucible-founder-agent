import { useState } from 'react';
import {
  ArrowRight,
  Cpu,
  Globe,
  KeyRound,
  Loader2,
  Plus,
  Trash2,
} from 'lucide-react';
import type { FounderInput, FounderPreset, ProviderConfig, ProviderMetadata } from '../types';

interface SetupStepProps {
  initialDraft: FounderInput | null;
  presets: FounderPreset[];
  providers: ProviderMetadata[];
  envConfigured: Record<string, boolean>;
  providerConfig: ProviderConfig;
  onProviderConfigChange: (cfg: ProviderConfig) => void;
  onStartRun: (input: FounderInput) => Promise<void>;
  loading: boolean;
}

export function SetupStep({
  initialDraft,
  presets,
  providers,
  envConfigured,
  providerConfig,
  onProviderConfigChange,
  onStartRun,
  loading,
}: SetupStepProps) {
  const seed = initialDraft || presets[0]?.input;
  const [selectedPresetId, setSelectedPresetId] = useState<string>(
    initialDraft ? '' : presets[0]?.id || ''
  );
  const [startupName, setStartupName] = useState(seed?.startupName || '');
  const [oneLiner, setOneLiner] = useState(seed?.oneLiner || '');
  const [targetIcp, setTargetIcp] = useState(seed?.targetIcp || '');
  const [coreHypothesis, setCoreHypothesis] = useState(seed?.coreHypothesis || '');
  const [founderNotes, setFounderNotes] = useState(seed?.founderNotes || '');
  const [urls, setUrls] = useState<string[]>(
    seed?.competitorUrls?.length
      ? [...seed.competitorUrls]
      : ['https://www.vantage.sh', 'https://www.infracost.io']
  );

  const selectedProviderMeta = providers.find((p) => p.id === providerConfig.provider);
  const envHasKey = Boolean(envConfigured[providerConfig.provider]);

  const cleanedUrls = urls.map((u) => u.trim()).filter(Boolean);
  const canSubmit =
    startupName.trim().length >= 2 &&
    oneLiner.trim().length >= 10 &&
    targetIcp.trim().length >= 5 &&
    coreHypothesis.trim().length >= 15 &&
    cleanedUrls.length >= 1;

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
    if (!canSubmit) return;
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
      {/* Editorial Masthead */}
      <div
        className="card"
        style={{
          background: '#ffffff',
          borderTop: '3px solid var(--brand)',
          padding: '28px 28px 24px',
        }}
      >
        <div
          style={{
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'flex-end',
            gap: 24,
            flexWrap: 'wrap',
          }}
        >
          <div style={{ maxWidth: 740 }}>
            <div className="eyebrow" style={{ color: 'var(--brand)', marginBottom: 8 }}>
              DOSSIER BRIEF · HUMAN JUDGMENT BY DESIGN · ANTI-SYCOPHANCY AGENT
            </div>
            <h1
              className="serif"
              style={{
                margin: '0 0 10px',
                fontSize: '2.25rem',
                lineHeight: 1.08,
                color: 'var(--ink)',
              }}
            >
              Turn six hours of competitive diligence into a twelve-minute, human-audited strategic brief.
            </h1>
            <p style={{ margin: 0, color: 'var(--ink-secondary)', fontSize: '0.93rem', maxWidth: 680 }}>
              Crucible fetches live competitor websites with <strong>90–99.5% local DOM pruning</strong>, pauses at{' '}
              <strong>two mandatory human checkpoints</strong> so you verify verbatim quotes, declare explicit
              trade-offs, and rebut an adversarial red-team before signing off your positioning wedge.
            </p>
          </div>

          <div
            style={{
              display: 'grid',
              gridTemplateColumns: 'repeat(2, minmax(110px, 1fr))',
              gap: 10,
              minWidth: 250,
            }}
          >
            <div className="kpi-box">
              <div className="kpi-label">Runtime Cost</div>
              <div className="kpi-value mono" style={{ color: 'var(--emerald)', fontSize: '1.35rem' }}>
                €0.00
              </div>
              <div className="kpi-sub">Free tiers / local</div>
            </div>
            <div className="kpi-box">
              <div className="kpi-label">Human Gates</div>
              <div className="kpi-value mono" style={{ color: 'var(--gate-accent)', fontSize: '1.35rem' }}>
                2 Locked
              </div>
              <div className="kpi-sub">Zero blind AI calls</div>
            </div>
          </div>
        </div>
      </div>

      {/* Presets */}
      {presets.length > 0 && (
        <div className="card">
          <div className="card-header" style={{ marginBottom: 14 }}>
            <div>
              <div className="eyebrow">QUICK-START SCENARIOS</div>
              <h2 className="card-title" style={{ marginTop: 2 }}>
                Load a Founder Case Study or Enter Your Own
              </h2>
            </div>
            <span className="field-hint">Live public competitor URLs included</span>
          </div>
          <div className="grid-3">
            {presets.map((preset) => (
              <button
                key={preset.id}
                type="button"
                className={`preset-card ${selectedPresetId === preset.id ? 'selected' : ''}`}
                onClick={() => applyPreset(preset)}
              >
                <span className="eyebrow" style={{ color: 'var(--brand)' }}>
                  {preset.badge}
                </span>
                <strong style={{ fontSize: '0.9rem', color: 'var(--ink)' }}>{preset.title}</strong>
                <span style={{ fontSize: '0.79rem', color: 'var(--ink-muted)', lineHeight: 1.45 }}>
                  {preset.description}
                </span>
              </button>
            ))}
          </div>
        </div>
      )}

      <form onSubmit={handleSubmit} className="grid-2" style={{ alignItems: 'start' }}>
        {/* Left: Startup Thesis & Competitor URLs */}
        <div className="card stack">
          <div>
            <div className="eyebrow">SECTION 01</div>
            <h2 className="card-title" style={{ marginTop: 2 }}>
              <Globe size={17} color="#143a31" /> Startup Thesis &amp; Live Competitors
            </h2>
            <p className="card-desc">
              Public competitor pages are fetched live, pruned locally, and cited verbatim at Checkpoint #1.
            </p>
          </div>

          <div className="field">
            <label htmlFor="startupName">
              Startup Name
              <span className="field-hint mono">{startupName.trim().length >= 2 ? 'ok' : 'min 2 chars'}</span>
            </label>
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
            <label htmlFor="oneLiner">
              What are you building?
              <span className="field-hint mono">{oneLiner.trim().length}/10 min</span>
            </label>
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
            <label htmlFor="targetIcp">
              Target Customer (ICP)
              <span className="field-hint mono">{targetIcp.trim().length}/5 min</span>
            </label>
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
              <span className="field-hint mono">
                {coreHypothesis.trim().length >= 15 ? 'ready for red-team' : `${coreHypothesis.trim().length}/15 min`}
              </span>
            </label>
            <textarea
              id="coreHypothesis"
              required
              rows={3}
              value={coreHypothesis}
              onChange={(e) => setCoreHypothesis(e.target.value)}
              placeholder="Why will buyers switch to you instead of incumbents?"
            />
          </div>

          <div className="field">
            <label>
              Competitor URLs (1–4 public websites)
              <span className="field-hint">SSRF-guarded · 15m TTL cached</span>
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
                      aria-label={`Remove URL ${idx + 1}`}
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
              Founder Constraints (Optional)
              <span className="field-hint">Team size, runway, technical limits</span>
            </label>
            <textarea
              id="founderNotes"
              rows={2}
              value={founderNotes}
              onChange={(e) => setFounderNotes(e.target.value)}
              placeholder="e.g. Solo founder, 6 months runway, AWS-only at launch..."
            />
          </div>
        </div>

        {/* Right: Equal Access AI Runtime Engine */}
        <div className="stack">
          <div className="card stack">
            <div>
              <div className="eyebrow" style={{ color: 'var(--emerald)' }}>SECTION 02 · EQUAL ACCESS AI</div>
              <h2 className="card-title" style={{ marginTop: 2 }}>
                <Cpu size={17} color="#166534" /> Zero-Cost Runtime Provider (€0.00 Only)
              </h2>
              <p className="card-desc">
                Supports every free runtime in the HETIC 2026 Free AI Stack. No paid plans or credits are ever used.
              </p>
            </div>

            <div className="field">
              <label htmlFor="providerSelect">Active Runtime Engine</label>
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
                  borderRadius: 8,
                  padding: 13,
                  fontSize: '0.82rem',
                }}
              >
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 8, flexWrap: 'wrap' }}>
                  <span className="pill pill-emerald">{selectedProviderMeta.planLabel}</span>
                  <span className="mono" style={{ fontSize: '0.73rem', color: 'var(--ink-muted)' }}>
                    {providerConfig.model || selectedProviderMeta.defaultModel}
                  </span>
                </div>
                <p style={{ margin: '8px 0 0', color: 'var(--ink-secondary)' }}>
                  {selectedProviderMeta.description}
                </p>
              </div>
            )}

            {selectedProviderMeta?.requiresKey && (
              <div className="field">
                <label htmlFor="apiKeyInput">
                  <span style={{ display: 'inline-flex', alignItems: 'center', gap: 6 }}>
                    <KeyRound size={13} /> Free-Tier API Key (Memory-Only, Never Stored)
                  </span>
                  {selectedProviderMeta.signupUrl && (
                    <a
                      href={selectedProviderMeta.signupUrl}
                      target="_blank"
                      rel="noreferrer"
                      style={{ fontSize: '0.75rem', color: 'var(--brand)', fontWeight: 600 }}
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
                      ? 'Server .env key detected (leave blank to use it, or override)'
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
              disabled={loading || !canSubmit}
              style={{ width: '100%', marginTop: 4 }}
            >
              {loading ? (
                <>
                  <Loader2 size={17} className="spin" /> Harvesting Live Websites &amp; Pruning DOM...
                </>
              ) : (
                <>
                  Launch Stage 1: Harvest Live Evidence <ArrowRight size={16} />
                </>
              )}
            </button>
          </div>

          <div
            className="card"
            style={{
              background: 'var(--surface-subtle)',
              borderLeft: '3px solid var(--gate-accent)',
            }}
          >
            <div className="eyebrow" style={{ color: 'var(--gate-ink)', marginBottom: 6 }}>
              GOVERNANCE CONTRACT
            </div>
            <h3 style={{ margin: '0 0 10px', fontSize: '0.94rem', color: 'var(--ink)' }}>
              Why Crucible Refuses to Decide Strategy for You
            </h3>
            <ol style={{ margin: 0, paddingLeft: 18, fontSize: '0.83rem', color: 'var(--ink-secondary)', display: 'grid', gap: 7 }}>
              <li>
                <strong>Source-locked claims:</strong> Every competitor card cites a live URL and verbatim snippet — blocked pages are flagged low confidence, never hallucinated.
              </li>
              <li>
                <strong>Explicit sacrifices:</strong> You declare what your team refuses to build before any wedge is generated.
              </li>
              <li>
                <strong>Two options, zero flattery:</strong> The red-team attacks blind spots and presents Option A vs. Option B without picking a winner.
              </li>
            </ol>
          </div>
        </div>
      </form>
    </div>
  );
}
