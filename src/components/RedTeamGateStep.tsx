import { useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  CheckSquare,
  Flame,
  FlaskConical,
  GitFork,
  Loader2,
  ShieldAlert,
} from 'lucide-react';
import type { Checkpoint2Decision, RedTeamOutput } from '../types';

interface RedTeamGateStepProps {
  startupName: string;
  preConfidence: number;
  redTeam: RedTeamOutput;
  onSubmitCheckpoint2: (decision: Checkpoint2Decision) => Promise<void>;
  onBack: () => void;
  loading: boolean;
}

export function RedTeamGateStep({
  startupName,
  preConfidence,
  redTeam,
  onSubmitCheckpoint2,
  onBack,
  loading,
}: RedTeamGateStepProps) {
  const [responses, setResponses] = useState<
    Record<string, { founderAction: 'defend' | 'pivot' | 'open_risk'; founderResponse: string }>
  >(() => {
    const initial: Record<string, { founderAction: 'defend' | 'pivot' | 'open_risk'; founderResponse: string }> = {};
    redTeam.objections.forEach((obj, i) => {
      initial[obj.id] = {
        founderAction: obj.founderAction !== 'pending' ? obj.founderAction : i === 0 ? 'defend' : 'open_risk',
        founderResponse: obj.founderResponse || '',
      };
    });
    return initial;
  });

  const [selectedWedge, setSelectedWedge] = useState<'option_a' | 'option_b' | 'custom'>('option_a');
  const [customWedgeHeadline, setCustomWedgeHeadline] = useState('');
  const [decisionRationale, setDecisionRationale] = useState('');
  const [postConfidence, setPostConfidence] = useState<number>(Math.max(1, preConfidence - 1));

  const substantiveCount = Object.values(responses).filter(
    (r) => r.founderResponse.trim().length >= 10
  ).length;

  const customValid = selectedWedge !== 'custom' || customWedgeHeadline.trim().length >= 10;
  const canSignOff = substantiveCount > 0 && decisionRationale.trim().length >= 12 && customValid;

  const updateResponse = (
    id: string,
    patch: Partial<{ founderAction: 'defend' | 'pivot' | 'open_risk'; founderResponse: string }>
  ) => {
    setResponses((prev) => ({
      ...prev,
      [id]: { ...prev[id], ...patch },
    }));
  };

  const handleQuickFillDemo = () => {
    const firstId = redTeam.objections[0]?.id;
    const secondId = redTeam.objections[1]?.id;
    if (firstId) {
      updateResponse(firstId, {
        founderAction: 'defend',
        founderResponse:
          'Incumbents optimize for FinOps/enterprise dashboards and seat expansion; our workflow lives strictly inside Git PRs and Slack with zero dashboard setup, creating a workflow moat they resist cannibalizing.',
      });
    }
    if (secondId) {
      updateResponse(secondId, {
        founderAction: 'open_risk',
        founderResponse:
          'Valid challenge — we must verify in 5 discovery calls this week whether bill spikes happen monthly enough to sustain recurring usage.',
      });
    }
    if (!decisionRationale.trim()) {
      setDecisionRationale(
        'Choosing Option A (Trigger-Event Wedge) because acute surprise moments create immediate urgency and bypass feature-checklist comparisons against incumbents.'
      );
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!canSignOff) return;
    await onSubmitCheckpoint2({
      objectionResponses: redTeam.objections.map((obj) => ({
        id: obj.id,
        founderAction: responses[obj.id]?.founderAction || 'open_risk',
        founderResponse: responses[obj.id]?.founderResponse?.trim() || 'Logged for 48h discovery review.',
      })),
      selectedWedge,
      customWedgeHeadline: customWedgeHeadline.trim(),
      decisionRationale: decisionRationale.trim(),
      postConfidence,
    });
  };

  return (
    <form onSubmit={handleSubmit} className="stack">
      {/* Mandatory Human Gate #2 Banner */}
      <div className="human-gate-banner">
        <div className="gate-icon-box">
          <ShieldAlert size={20} />
        </div>
        <div style={{ flex: 1 }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 12, flexWrap: 'wrap' }}>
            <div className="eyebrow" style={{ color: 'var(--gate-ink)' }}>
              MANDATORY HUMAN CHECKPOINT 02 · CRITICAL THINKING GATE
            </div>
            <button
              type="button"
              className="btn btn-secondary btn-sm"
              onClick={handleQuickFillDemo}
              title="Prefill realistic founder rebuttals for quick judge evaluation"
            >
              Prefill Sample Rebuttals (Judge Quick-Test)
            </button>
          </div>
          <h2 className="gate-banner-title">
            Pressure-Test Your Thesis &amp; Choose Your Positioning Wedge
          </h2>
          <p className="gate-banner-text">
            Crucible deliberately refused to pick a winning strategy for <strong>{startupName}</strong>. Rebut at
            least one adversarial objection below, choose between Option A, Option B, or your own Custom Override, and
            record your written rationale.
          </p>
        </div>
      </div>

      {/* Blind-Spot Summary */}
      <div className="card" style={{ borderLeft: '4px solid var(--crimson)', background: 'var(--crimson-soft)' }}>
        <div className="eyebrow" style={{ color: 'var(--crimson)', marginBottom: 4 }}>
          ADVERSARIAL DIAGNOSIS
        </div>
        <h3 className="card-title" style={{ color: 'var(--crimson)' }}>
          <Flame size={17} /> Red-Team Blind-Spot Summary
        </h3>
        <p style={{ margin: '8px 0 0', fontSize: '0.92rem', color: 'var(--ink)' }}>
          {redTeam.blindSpotSummary}
        </p>
      </div>

      {/* Adversarial Objections */}
      <div className="card stack">
        <div>
          <div className="eyebrow">CHALLENGE 01</div>
          <h3 className="card-title" style={{ marginTop: 2 }}>
            Evidence-Grounded Red-Team Objections
          </h3>
          <p className="card-desc">
            Select <strong>Defend</strong>, <strong>Pivot</strong>, or <strong>Flag Open Risk</strong>. At least one
            substantive written rebuttal (10+ characters) is enforced before Stage 4 unlocks.
          </p>
        </div>

        <div className="stack" style={{ gap: 14 }}>
          {redTeam.objections.map((obj) => {
            const state = responses[obj.id] || { founderAction: 'open_risk', founderResponse: '' };
            return (
              <div
                key={obj.id}
                style={{
                  border: '1px solid var(--border)',
                  borderRadius: 8,
                  padding: 16,
                  background: 'var(--surface-subtle)',
                }}
              >
                <div style={{ display: 'flex', alignItems: 'center', gap: 8, flexWrap: 'wrap' }}>
                  <span
                    className={`pill ${
                      obj.severity === 'critical'
                        ? 'pill-crimson'
                        : obj.severity === 'major'
                          ? 'pill-amber'
                          : 'pill-brand'
                    }`}
                  >
                    {obj.severity.toUpperCase()}
                  </span>
                  <span className="eyebrow">{obj.category}</span>
                </div>
                <strong style={{ display: 'block', marginTop: 6, fontSize: '0.96rem', color: 'var(--ink)' }}>
                  {obj.title}
                </strong>

                <p style={{ margin: '6px 0 8px', fontSize: '0.87rem', color: 'var(--ink-secondary)' }}>
                  {obj.challenge}
                </p>
                <div className="mono" style={{ fontSize: '0.74rem', color: 'var(--ink-muted)', marginBottom: 12 }}>
                  Grounded in: {obj.groundedEvidenceRef}
                </div>

                <div className="grid-2" style={{ gap: 12, alignItems: 'start' }}>
                  <div className="field">
                    <label>Your Founder Stance</label>
                    <div className="status-group">
                      {(['defend', 'pivot', 'open_risk'] as const).map((action) => (
                        <button
                          key={action}
                          type="button"
                          className={`status-btn ${
                            state.founderAction === action
                              ? action === 'defend'
                                ? 'active-verified'
                                : action === 'pivot'
                                  ? 'active-edited'
                                  : 'active-rejected'
                              : ''
                          }`}
                          onClick={() => updateResponse(obj.id, { founderAction: action })}
                        >
                          {action === 'defend'
                            ? 'Defend Thesis'
                            : action === 'pivot'
                              ? 'Pivot / Adjust'
                              : 'Flag Open Risk'}
                        </button>
                      ))}
                    </div>
                  </div>
                  <div className="field">
                    <label>
                      Your Rebuttal / Adjustment Note
                      <span className="field-hint mono">
                        {state.founderResponse.trim().length >= 10
                          ? '✓ logged'
                          : `${state.founderResponse.trim().length}/10 chars`}
                      </span>
                    </label>
                    <textarea
                      rows={2}
                      value={state.founderResponse}
                      onChange={(e) => updateResponse(obj.id, { founderResponse: e.target.value })}
                      placeholder="Write how you counter this objection, adjust scope, or plan to test it..."
                    />
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Hidden Assumptions & 48h Falsification Tests */}
      <div className="card">
        <div className="card-header">
          <div>
            <div className="eyebrow">CHALLENGE 02</div>
            <h3 className="card-title" style={{ marginTop: 2 }}>
              <FlaskConical size={17} color="#143a31" /> Load-Bearing Assumptions &amp; 48-Hour Falsification Ledger
            </h3>
            <p className="card-desc">
              These assumptions directly seed your non-leading “Mom Test” customer interview script.
            </p>
          </div>
        </div>
        <div style={{ overflowX: 'auto' }}>
          <table className="data-table">
            <thead>
              <tr>
                <th>Priority</th>
                <th>Hidden Assumption</th>
                <th>What Breaks If False</th>
                <th>48-Hour Falsification Test</th>
              </tr>
            </thead>
            <tbody>
              {redTeam.assumptions.map((asm) => (
                <tr key={asm.id}>
                  <td>
                    <span className={`pill ${asm.ownerPriority === 'high' ? 'pill-crimson' : 'pill-amber'}`}>
                      {asm.ownerPriority.toUpperCase()}
                    </span>
                  </td>
                  <td style={{ fontWeight: 600 }}>{asm.assumption}</td>
                  <td style={{ color: 'var(--ink-secondary)' }}>{asm.riskIfFalse}</td>
                  <td style={{ color: 'var(--ink-secondary)' }}>{asm.falsificationTest48h}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Competing Positioning Wedges (Human Decision Required) */}
      <div className="card stack">
        <div>
          <div className="eyebrow">CHALLENGE 03 · IRREVERSIBLE BET</div>
          <h3 className="card-title" style={{ marginTop: 2 }}>
            <GitFork size={17} color="#143a31" /> Choose Your Positioning Wedge (Agent Presents Options — Human Decides)
          </h3>
          <p className="card-desc">
            Select Option A, Option B, or override with your own Custom Wedge. Your decision rationale is recorded
            permanently in the Decision Audit Trail.
          </p>
        </div>

        <div className="grid-2">
          {redTeam.wedgeOptions.map((opt) => (
            <div
              key={opt.id}
              className={`wedge-card ${selectedWedge === opt.id ? 'selected' : ''}`}
              onClick={() => setSelectedWedge(opt.id)}
              role="button"
              tabIndex={0}
              onKeyDown={(e) => {
                if (e.key === 'Enter' || e.key === ' ') {
                  e.preventDefault();
                  setSelectedWedge(opt.id);
                }
              }}
            >
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <span className="pill pill-brand mono">{opt.id === 'option_a' ? 'OPTION A' : 'OPTION B'}</span>
                {selectedWedge === opt.id && (
                  <span className="pill pill-emerald">
                    <CheckSquare size={12} /> Selected by Founder
                  </span>
                )}
              </div>
              <strong style={{ fontSize: '0.98rem', color: 'var(--ink)' }}>{opt.label}</strong>
              <div className="serif" style={{ fontSize: '1.22rem', lineHeight: 1.25, color: 'var(--brand)' }}>
                “{opt.headline}”
              </div>
              <div style={{ fontSize: '0.82rem', color: 'var(--ink-secondary)', display: 'grid', gap: 5 }}>
                <div>
                  <strong>Beachhead:</strong> {opt.targetSubSegment}
                </div>
                <div>
                  <strong>Why it wins:</strong> {opt.whyItWins}
                </div>
                <div>
                  <strong>Trade-off accepted:</strong> {opt.tradeOffAccepted}
                </div>
                <div style={{ color: 'var(--crimson)' }}>
                  <strong>Primary risk:</strong> {opt.biggestRisk}
                </div>
              </div>
            </div>
          ))}
        </div>

        {/* Custom Synthesis option */}
        <div
          className={`wedge-card ${selectedWedge === 'custom' ? 'selected' : ''}`}
          onClick={() => setSelectedWedge('custom')}
          role="button"
          tabIndex={0}
          onKeyDown={(e) => {
            if (e.target === e.currentTarget && (e.key === 'Enter' || e.key === ' ')) {
              e.preventDefault();
              setSelectedWedge('custom');
            }
          }}
        >
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <strong style={{ fontSize: '0.9rem' }}>Option C — Override with Your Own Custom Positioning Wedge</strong>
            {selectedWedge === 'custom' && (
              <span className="pill pill-emerald">
                Selected ({customWedgeHeadline.trim().length}/10 min)
              </span>
            )}
          </div>
          {selectedWedge === 'custom' && (
            <input
              type="text"
              value={customWedgeHeadline}
              onClick={(e) => e.stopPropagation()}
              onChange={(e) => setCustomWedgeHeadline(e.target.value)}
              placeholder="Write your custom 1-sentence positioning wedge headline (min 10 chars)..."
              required
            />
          )}
        </div>

        <div className="grid-2" style={{ alignItems: 'end' }}>
          <div className="field">
            <label htmlFor="decisionRationale">
              Written Decision Rationale (Required)
              <span className="field-hint mono">
                {decisionRationale.trim().length >= 12
                  ? '✓ ready'
                  : `${decisionRationale.trim().length}/12 min chars`}
              </span>
            </label>
            <textarea
              id="decisionRationale"
              required
              rows={3}
              value={decisionRationale}
              onChange={(e) => setDecisionRationale(e.target.value)}
              placeholder="Explain the strategic judgment call behind your selected wedge..."
            />
          </div>
          <div className="field">
            <label>
              Post-Red-Team Confidence Calibration
              <span className="field-hint mono">Pre-Gate: {preConfidence}/5</span>
            </label>
            <div className="rating-row">
              {[1, 2, 3, 4, 5].map((n) => (
                <button
                  key={n}
                  type="button"
                  className={`rating-btn ${postConfidence === n ? 'active' : ''}`}
                  onClick={() => setPostConfidence(n)}
                >
                  {n}
                </button>
              ))}
              <span className="mono" style={{ fontSize: '0.78rem', color: 'var(--ink-muted)', marginLeft: 4 }}>
                {postConfidence}/5 (Shift: {postConfidence - preConfidence >= 0 ? `+${postConfidence - preConfidence}` : postConfidence - preConfidence})
              </span>
            </div>
          </div>
        </div>

        <div
          style={{
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            paddingTop: 14,
            borderTop: '1px solid var(--border)',
            flexWrap: 'wrap',
            gap: 12,
          }}
        >
          <button type="button" className="btn btn-secondary" onClick={onBack} disabled={loading}>
            <ArrowLeft size={15} /> Back to Checkpoint #1
          </button>
          <div style={{ display: 'flex', alignItems: 'center', gap: 14, flexWrap: 'wrap' }}>
            <span style={{ fontSize: '0.8rem', color: substantiveCount === 0 ? 'var(--crimson)' : 'var(--emerald)' }}>
              {substantiveCount === 0
                ? 'Write ≥1 substantive rebuttal above to unlock'
                : `✓ ${substantiveCount} rebuttal(s) recorded`}
            </span>
            <button type="submit" className="btn btn-gate btn-lg" disabled={loading || !canSignOff}>
              {loading ? (
                <>
                  <Loader2 size={17} className="spin" /> Compiling Dossier &amp; Mom-Test Script...
                </>
              ) : (
                <>
                  Sign Off Decision &amp; Compile Dossier <ArrowRight size={16} />
                </>
              )}
            </button>
          </div>
        </div>
      </div>
    </form>
  );
}
