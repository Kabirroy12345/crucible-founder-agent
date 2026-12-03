import { useState } from 'react';
import {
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
  loading: boolean;
}

export function RedTeamGateStep({
  startupName,
  preConfidence,
  redTeam,
  onSubmitCheckpoint2,
  loading,
}: RedTeamGateStepProps) {
  const [responses, setResponses] = useState<
    Record<string, { founderAction: 'defend' | 'pivot' | 'open_risk'; founderResponse: string }>
  >(() => {
    const initial: Record<string, { founderAction: 'defend' | 'pivot' | 'open_risk'; founderResponse: string }> = {};
    redTeam.objections.forEach((obj, i) => {
      initial[obj.id] = {
        founderAction: i === 0 ? 'defend' : 'open_risk',
        founderResponse: '',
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
          <ShieldAlert size={22} />
        </div>
        <div style={{ flex: 1 }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 12, flexWrap: 'wrap' }}>
            <span className="pill pill-amber">MANDATORY HUMAN CHECKPOINT #2 · CRITICAL THINKING GATE</span>
            <button
              type="button"
              className="btn btn-secondary btn-sm"
              onClick={handleQuickFillDemo}
              title="Prefill realistic founder rebuttals for quick judge evaluation"
            >
              Prefill Sample Founder Rebuttals (Judge Quick-Test)
            </button>
          </div>
          <h2 className="gate-banner-title" style={{ marginTop: 6 }}>
            Pressure-Test Your Thesis & Choose Your Positioning Wedge
          </h2>
          <p className="gate-banner-text">
            Crucible deliberately refused to pick a winning strategy for <strong>{startupName}</strong>. Rebut at
            least one adversarial objection below, choose between Option A, Option B, or your own Custom Wedge, and
            record your written rationale.
          </p>
        </div>
      </div>

      {/* Blind-Spot Summary */}
      <div className="card" style={{ borderLeft: '4px solid var(--crimson)', background: '#fff9fa' }}>
        <h3 className="card-title" style={{ color: 'var(--crimson)' }}>
          <Flame size={18} /> Red-Team Blind-Spot Diagnosis
        </h3>
        <p style={{ margin: '8px 0 0', fontSize: '0.92rem', color: 'var(--ink)' }}>
          {redTeam.blindSpotSummary}
        </p>
      </div>

      {/* Adversarial Objections */}
      <div className="card stack">
        <div>
          <h3 className="card-title">1. Evidence-Grounded Red-Team Objections</h3>
          <p className="card-desc">
            Decide whether to <strong>Defend</strong>, <strong>Pivot</strong>, or log as an <strong>Open Risk</strong>.
            At least one substantive written response (10+ characters) is required to unlock Stage 4.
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
                  borderRadius: 12,
                  padding: 16,
                  background: 'var(--surface-subtle)',
                }}
              >
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 10, flexWrap: 'wrap' }}>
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
                    <span className="pill">{obj.category}</span>
                    <strong style={{ fontSize: '0.94rem' }}>{obj.title}</strong>
                  </div>
                </div>

                <p style={{ margin: '8px 0 8px', fontSize: '0.88rem', color: 'var(--ink-secondary)' }}>
                  {obj.challenge}
                </p>
                <div style={{ fontSize: '0.78rem', color: 'var(--ink-muted)', marginBottom: 12 }}>
                  <strong>Grounded in:</strong> {obj.groundedEvidenceRef}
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
                    <label>Your Rebuttal / Adjustment Note</label>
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
            <h3 className="card-title">
              <FlaskConical size={18} color="#4338ca" /> 2. Load-Bearing Assumptions & 48-Hour Falsification Ledger
            </h3>
            <p className="card-desc">
              These assumptions will automatically generate your non-leading “Mom Test” customer discovery script.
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
          <h3 className="card-title">
            <GitFork size={18} color="#4338ca" /> 3. Choose Your Positioning Wedge (Agent Presents Options — Human Decides)
          </h3>
          <p className="card-desc">
            Select Option A, Option B, or synthesize your own Custom Wedge. Your rationale is recorded permanently in
            the Decision Audit Trail.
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
                if (e.key === 'Enter' || e.key === ' ') setSelectedWedge(opt.id);
              }}
            >
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <span className="pill pill-brand">{opt.id === 'option_a' ? 'OPTION A' : 'OPTION B'}</span>
                {selectedWedge === opt.id && (
                  <span className="pill pill-emerald">
                    <CheckSquare size={13} /> Selected by Founder
                  </span>
                )}
              </div>
              <strong style={{ fontSize: '1rem' }}>{opt.label}</strong>
              <div style={{ fontSize: '0.88rem', fontWeight: 600, color: 'var(--brand)' }}>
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
            if (e.key === 'Enter' || e.key === ' ') setSelectedWedge('custom');
          }}
        >
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <strong style={{ fontSize: '0.92rem' }}>Option C — Override with Your Own Custom Positioning Wedge</strong>
            {selectedWedge === 'custom' && <span className="pill pill-emerald">Selected by Founder</span>}
          </div>
          {selectedWedge === 'custom' && (
            <input
              type="text"
              value={customWedgeHeadline}
              onClick={(e) => e.stopPropagation()}
              onChange={(e) => setCustomWedgeHeadline(e.target.value)}
              placeholder="Write your custom 1-sentence positioning wedge headline..."
              required
            />
          )}
        </div>

        <div className="grid-2" style={{ alignItems: 'end' }}>
          <div className="field">
            <label htmlFor="decisionRationale">
              Written Decision Rationale (Required)
              <span className="field-hint">Why does this wedge beat the alternative?</span>
            </label>
            <textarea
              id="decisionRationale"
              required
              rows={3}
              value={decisionRationale}
              onChange={(e) => setDecisionRationale(e.target.value)}
              placeholder="Explain the judgment call behind your selected wedge (min 12 characters)..."
            />
          </div>
          <div className="field">
            <label>
              Post-Red-Team Confidence Calibration
              <span className="field-hint">Pre-Gate was {preConfidence}/5</span>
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
              <span style={{ fontSize: '0.82rem', color: 'var(--ink-muted)', marginLeft: 6 }}>
                {postConfidence}/5 (Shift: {postConfidence - preConfidence >= 0 ? `+${postConfidence - preConfidence}` : postConfidence - preConfidence})
              </span>
            </div>
          </div>
        </div>

        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', paddingTop: 10, borderTop: '1px solid var(--border)', flexWrap: 'wrap', gap: 12 }}>
          <span style={{ fontSize: '0.82rem', color: substantiveCount === 0 ? 'var(--crimson)' : 'var(--emerald)' }}>
            {substantiveCount === 0
              ? 'Write at least 1 substantive rebuttal (10+ chars) above to unlock final compilation.'
              : `✓ ${substantiveCount} substantive founder rebuttal(s) recorded.`}
          </span>
          <button
            type="submit"
            className="btn btn-gate btn-lg"
            disabled={loading || substantiveCount === 0 || decisionRationale.trim().length < 12}
          >
            {loading ? (
              <>
                <Loader2 size={18} className="spin" /> Compiling Brief & Mom-Test Script...
              </>
            ) : (
              <>Sign Off Decision & Compile Executive Brief →</>
            )}
          </button>
        </div>
      </div>
    </form>
  );
}
