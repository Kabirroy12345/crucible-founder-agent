import { useState } from 'react';
import {
  AlertTriangle,
  ArrowLeft,
  ArrowRight,
  Check,
  CheckCircle2,
  Edit3,
  ExternalLink,
  Loader2,
  Scale,
  ShieldAlert,
  XCircle,
} from 'lucide-react';
import type { Checkpoint1Decision, CompetitorEvidence, ScrapedSource } from '../types';

const TRADE_OFF_OPTIONS = [
  'Enterprise SOC2 / SSO & custom procurement',
  'Broad multi-department horizontal suite',
  'Free-forever hobbyist tier',
  'Multi-cloud / full ecosystem integrations on Day 1',
  'White-glove managed consulting / custom onboarding',
  'Mobile native apps at launch',
];

interface EvidenceGateStepProps {
  startupName: string;
  evidence: CompetitorEvidence[];
  scrapedSources: ScrapedSource[];
  priorDecision?: Checkpoint1Decision;
  onSubmitCheckpoint1: (decision: Checkpoint1Decision) => Promise<void>;
  onBack: () => void;
  loading: boolean;
}

export function EvidenceGateStep({
  startupName,
  evidence: initialEvidence,
  scrapedSources,
  priorDecision,
  onSubmitCheckpoint1,
  onBack,
  loading,
}: EvidenceGateStepProps) {
  const [items, setItems] = useState<CompetitorEvidence[]>(() =>
    initialEvidence.map((e) => ({
      ...e,
      humanStatus: e.humanStatus === 'pending' && e.sourceStatus === 'live_fetched' ? 'verified' : e.humanStatus,
    }))
  );
  const [editingId, setEditingId] = useState<string | null>(null);
  const [sacrifices, setSacrifices] = useState<string[]>(
    priorDecision?.sacrificedDimensions?.length
      ? [...priorDecision.sacrificedDimensions]
      : [TRADE_OFF_OPTIONS[0], TRADE_OFF_OPTIONS[1]]
  );
  const [customSacrifice, setCustomSacrifice] = useState('');
  const [focusStatement, setFocusStatement] = useState(
    priorDecision?.founderFocusStatement ||
      `Focus ${startupName} exclusively on one urgent workflow for lean teams—avoiding enterprise bloat until 20 paying design partners validate retention.`
  );
  const [preConfidence, setPreConfidence] = useState<number>(priorDecision?.preConfidence || 4);

  const activeCount = items.filter((i) => i.humanStatus !== 'rejected').length;

  const setStatus = (id: string, status: CompetitorEvidence['humanStatus']) => {
    setItems((prev) => prev.map((item) => (item.id === id ? { ...item, humanStatus: status } : item)));
    if (status === 'edited') setEditingId(id);
    else if (editingId === id) setEditingId(null);
  };

  const updateItemField = (
    id: string,
    field: 'positioningClaim' | 'pricingModel' | 'humanNote',
    value: string
  ) => {
    setItems((prev) =>
      prev.map((item) =>
        item.id === id
          ? {
              ...item,
              [field]: value,
              humanStatus: field === 'humanNote' ? item.humanStatus : 'edited',
            }
          : item
      )
    );
  };

  const toggleSacrifice = (label: string) => {
    setSacrifices((prev) =>
      prev.includes(label) ? prev.filter((s) => s !== label) : prev.length < 5 ? [...prev, label] : prev
    );
  };

  const addCustomSacrifice = () => {
    const clean = customSacrifice.trim();
    if (clean.length >= 3 && !sacrifices.includes(clean) && sacrifices.length < 5) {
      setSacrifices((prev) => [...prev, clean]);
      setCustomSacrifice('');
    }
  };

  const handleContinue = async (e: React.FormEvent) => {
    e.preventDefault();
    setEditingId(null);
    await onSubmitCheckpoint1({
      verifiedEvidence: items,
      sacrificedDimensions: sacrifices,
      founderFocusStatement: focusStatement.trim(),
      preConfidence,
    });
  };

  return (
    <form onSubmit={handleContinue} className="stack">
      {/* Mandatory Human Gate Banner */}
      <div className="human-gate-banner">
        <div className="gate-icon-box">
          <ShieldAlert size={20} />
        </div>
        <div>
          <div className="eyebrow" style={{ color: 'var(--gate-ink)' }}>
            MANDATORY HUMAN CHECKPOINT 01 · PIPELINE PAUSED
          </div>
          <h2 className="gate-banner-title">
            Audit Competitor Evidence &amp; Declare Strategic Trade-Offs
          </h2>
          <p className="gate-banner-text">
            Crucible refuses to synthesize strategy on unchecked web scrapes. Verify, inline-edit, or reject each
            competitor card below against its verbatim quote, then declare what <strong>{startupName}</strong> will
            explicitly sacrifice.
          </p>
        </div>
      </div>

      {/* Evidence Cards */}
      <div className="stack">
        {items.map((item) => {
          const rawSrc = scrapedSources.find((s) => s.url === item.url);
          const isEditing = editingId === item.id;
          const isRejected = item.humanStatus === 'rejected';

          return (
            <div
              key={item.id}
              className="card"
              style={{
                opacity: isRejected ? 0.68 : 1,
                borderLeft:
                  item.humanStatus === 'verified'
                    ? '3px solid var(--emerald)'
                    : item.humanStatus === 'edited'
                      ? '3px solid var(--brand)'
                      : isRejected
                        ? '3px solid var(--crimson)'
                        : '1px solid var(--border)',
              }}
            >
              <div className="card-header" style={{ flexWrap: 'wrap' }}>
                <div>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 10, flexWrap: 'wrap' }}>
                    <h3 className="card-title" style={{ fontSize: '1.08rem' }}>
                      {item.name}
                    </h3>
                    <a
                      href={item.url}
                      target="_blank"
                      rel="noreferrer"
                      className="mono"
                      style={{
                        fontSize: '0.75rem',
                        color: 'var(--brand)',
                        display: 'inline-flex',
                        alignItems: 'center',
                        gap: 4,
                        textDecoration: 'none',
                      }}
                    >
                      {item.url} <ExternalLink size={12} />
                    </a>
                    <span
                      className={`pill ${
                        item.confidence === 'high'
                          ? 'pill-emerald'
                          : item.confidence === 'medium'
                            ? 'pill-brand'
                            : 'pill-amber'
                      }`}
                    >
                      {item.confidence.toUpperCase()} CONFIDENCE
                    </span>
                    {rawSrc && rawSrc.status === 'live_fetched' && (
                      <span className="pill mono" style={{ fontSize: '0.7rem' }}>
                        {rawSrc.cacheHit ? 'CACHE HIT · ' : ''}DOM pruned {rawSrc.compressionPct}%
                      </span>
                    )}
                  </div>
                  {item.sourceStatus !== 'live_fetched' && (
                    <div
                      style={{
                        marginTop: 6,
                        fontSize: '0.8rem',
                        color: 'var(--gate-ink)',
                        display: 'flex',
                        alignItems: 'center',
                        gap: 6,
                      }}
                    >
                      <AlertTriangle size={14} /> Live scrape blocked or JS-only — inspect URL directly before verifying
                      or click Reject.
                    </div>
                  )}
                </div>

                {/* Human Audit Actions */}
                <div className="status-group" role="group" aria-label={`Audit ${item.name}`}>
                  <button
                    type="button"
                    className={`status-btn ${item.humanStatus === 'verified' ? 'active-verified' : ''}`}
                    onClick={() => setStatus(item.id, 'verified')}
                  >
                    <CheckCircle2 size={13} /> Verify
                  </button>
                  <button
                    type="button"
                    className={`status-btn ${item.humanStatus === 'edited' || isEditing ? 'active-edited' : ''}`}
                    onClick={() => {
                      if (isEditing) setEditingId(null);
                      else setStatus(item.id, 'edited');
                    }}
                  >
                    <Edit3 size={13} /> {isEditing ? 'Close Editor' : 'Edit'}
                  </button>
                  <button
                    type="button"
                    className={`status-btn ${item.humanStatus === 'rejected' ? 'active-rejected' : ''}`}
                    onClick={() => setStatus(item.id, 'rejected')}
                  >
                    <XCircle size={13} /> Reject
                  </button>
                </div>
              </div>

              {/* Verbatim Quote */}
              <div className={`quote-box ${item.sourceStatus !== 'live_fetched' ? 'unverified' : ''}`}>
                <span className="eyebrow" style={{ color: 'var(--brand)', marginRight: 8 }}>
                  VERBATIM SOURCE QUOTE
                </span>
                “{item.verbatimQuote}”
              </div>

              {/* Rejection reason input */}
              {isRejected && (
                <div className="field" style={{ marginTop: 12 }}>
                  <label>Rejection Reason (Logged to Decision Audit Trail)</label>
                  <input
                    type="text"
                    value={item.humanNote}
                    onChange={(e) => updateItemField(item.id, 'humanNote', e.target.value)}
                    placeholder="e.g. Enterprise-only suite outside our Seed-stage ICP segment"
                  />
                </div>
              )}

              {/* Editable or Read View */}
              {isEditing && !isRejected ? (
                <div className="grid-2" style={{ marginTop: 14 }}>
                  <div className="field">
                    <label>Edit Positioning Claim (Human Override)</label>
                    <textarea
                      rows={2}
                      value={item.positioningClaim}
                      onChange={(e) => updateItemField(item.id, 'positioningClaim', e.target.value)}
                    />
                  </div>
                  <div className="field">
                    <label>Edit Pricing Model Cue</label>
                    <textarea
                      rows={2}
                      value={item.pricingModel}
                      onChange={(e) => updateItemField(item.id, 'pricingModel', e.target.value)}
                    />
                  </div>
                  <div className="field" style={{ gridColumn: '1 / -1' }}>
                    <label>Founder Audit Note (Logged to Decision Audit Trail)</label>
                    <div style={{ display: 'flex', gap: 10 }}>
                      <input
                        type="text"
                        value={item.humanNote}
                        onChange={(e) => updateItemField(item.id, 'humanNote', e.target.value)}
                        placeholder="e.g. Verified pricing page manually: starts at $299/mo for teams"
                      />
                      <button
                        type="button"
                        className="btn btn-primary btn-sm"
                        style={{ flexShrink: 0 }}
                        onClick={() => setEditingId(null)}
                      >
                        <Check size={14} /> Save Edit
                      </button>
                    </div>
                  </div>
                </div>
              ) : (
                !isRejected && (
                  <div className="grid-2" style={{ marginTop: 15, fontSize: '0.85rem' }}>
                    <div>
                      <div className="eyebrow">OBSERVED POSITIONING</div>
                      <p style={{ margin: '4px 0 12px', color: 'var(--ink)' }}>{item.positioningClaim}</p>
                      <div className="eyebrow">PRICING CUE</div>
                      <p style={{ margin: '4px 0 0', color: 'var(--ink-secondary)' }}>{item.pricingModel}</p>
                      {item.humanNote && (
                        <div
                          style={{
                            marginTop: 10,
                            padding: '6px 10px',
                            borderRadius: 5,
                            background: 'var(--brand-soft)',
                            fontSize: '0.78rem',
                            color: 'var(--brand)',
                          }}
                        >
                          <strong>Founder Audit Note:</strong> {item.humanNote}
                        </div>
                      )}
                    </div>
                    <div>
                      <div className="eyebrow">CLAIMED STRENGTHS</div>
                      <ul style={{ margin: '4px 0 12px', paddingLeft: 18, color: 'var(--ink-secondary)' }}>
                        {item.claimedStrengths.map((s, i) => (
                          <li key={i}>{s}</li>
                        ))}
                      </ul>
                      <div className="eyebrow">OBSERVABLE GAPS</div>
                      <ul style={{ margin: '4px 0 0', paddingLeft: 18, color: 'var(--ink-secondary)' }}>
                        {item.observableGaps.map((g, i) => (
                          <li key={i}>{g}</li>
                        ))}
                      </ul>
                    </div>
                  </div>
                )
              )}
            </div>
          );
        })}
      </div>

      {/* Forced Trade-off Matrix & Pre-Confidence */}
      <div className="card stack">
        <div>
          <div className="eyebrow" style={{ color: 'var(--gate-ink)' }}>STRATEGIC DISCIPLINE</div>
          <h3 className="card-title" style={{ marginTop: 2 }}>
            <Scale size={17} color="#b8560b" /> Forced Strategic Trade-Offs (No “Better, Cheaper, Faster for Everyone”)
          </h3>
          <p className="card-desc">
            Strategy requires saying NO. Select 1–5 dimensions you explicitly refuse to optimize for right now.
          </p>
        </div>

        <div className="chip-grid">
          {TRADE_OFF_OPTIONS.map((opt) => (
            <button
              key={opt}
              type="button"
              className={`chip ${sacrifices.includes(opt) ? 'selected' : ''}`}
              onClick={() => toggleSacrifice(opt)}
            >
              {sacrifices.includes(opt) ? '✓ ' : '+ '}
              {opt}
            </button>
          ))}
          {sacrifices
            .filter((s) => !TRADE_OFF_OPTIONS.includes(s))
            .map((custom) => (
              <button
                key={custom}
                type="button"
                className="chip selected"
                onClick={() => toggleSacrifice(custom)}
              >
                ✓ {custom}
              </button>
            ))}
        </div>

        <div style={{ display: 'flex', gap: 8, maxWidth: 460 }}>
          <input
            type="text"
            value={customSacrifice}
            onChange={(e) => setCustomSacrifice(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === 'Enter') {
                e.preventDefault();
                addCustomSacrifice();
              }
            }}
            placeholder="Add a custom sacrifice (e.g. On-prem deployment)"
          />
          <button type="button" className="btn btn-secondary btn-sm" onClick={addCustomSacrifice}>
            Add
          </button>
        </div>

        <div className="grid-2" style={{ alignItems: 'end' }}>
          <div className="field">
            <label htmlFor="focusStatement">
              Strategic Focus Constraint
              <span className="field-hint mono">{focusStatement.trim().length}/10 min</span>
            </label>
            <textarea
              id="focusStatement"
              required
              rows={2}
              value={focusStatement}
              onChange={(e) => setFocusStatement(e.target.value)}
            />
          </div>
          <div className="field">
            <label>
              Pre-Red-Team Confidence Baseline
              <span className="field-hint">Calibrated before &amp; after critique</span>
            </label>
            <div className="rating-row">
              {[1, 2, 3, 4, 5].map((n) => (
                <button
                  key={n}
                  type="button"
                  className={`rating-btn ${preConfidence === n ? 'active' : ''}`}
                  onClick={() => setPreConfidence(n)}
                >
                  {n}
                </button>
              ))}
              <span style={{ fontSize: '0.79rem', color: 'var(--ink-muted)', marginLeft: 4 }}>
                {preConfidence}/5 ({preConfidence <= 2 ? 'Exploratory' : preConfidence === 3 ? 'Moderate' : 'High conviction'})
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
            <ArrowLeft size={15} /> Back to Setup
          </button>
          <div style={{ display: 'flex', alignItems: 'center', gap: 14, flexWrap: 'wrap' }}>
            <span className="mono" style={{ fontSize: '0.78rem', color: 'var(--ink-muted)' }}>
              Active: <strong>{activeCount}/{items.length}</strong> · Sacrifices: <strong>{sacrifices.length}</strong>
            </span>
            <button
              type="submit"
              className="btn btn-gate btn-lg"
              disabled={loading || activeCount === 0 || sacrifices.length === 0 || focusStatement.trim().length < 10}
            >
              {loading ? (
                <>
                  <Loader2 size={17} className="spin" /> Running Adversarial Red-Team Agent...
                </>
              ) : (
                <>
                  Approve Checkpoint #1 &amp; Trigger Red-Team <ArrowRight size={16} />
                </>
              )}
            </button>
          </div>
        </div>
      </div>
    </form>
  );
}
