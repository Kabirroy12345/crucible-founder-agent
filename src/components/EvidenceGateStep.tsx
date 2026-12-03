import { useState } from 'react';
import {
  AlertTriangle,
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
  onSubmitCheckpoint1: (decision: Checkpoint1Decision) => Promise<void>;
  onBack: () => void;
  loading: boolean;
}

export function EvidenceGateStep({
  startupName,
  evidence: initialEvidence,
  scrapedSources,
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
  const [sacrifices, setSacrifices] = useState<string[]>([TRADE_OFF_OPTIONS[0], TRADE_OFF_OPTIONS[1]]);
  const [customSacrifice, setCustomSacrifice] = useState('');
  const [focusStatement, setFocusStatement] = useState(
    `Focus ${startupName} exclusively on one urgent workflow for lean teams—avoiding enterprise bloat until 20 paying design partners validate retention.`
  );
  const [preConfidence, setPreConfidence] = useState<number>(4);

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
          <ShieldAlert size={22} />
        </div>
        <div>
          <span className="pill pill-amber" style={{ marginBottom: 6 }}>
            MANDATORY HUMAN CHECKPOINT #1 · AGENT PAUSED
          </span>
          <h2 className="gate-banner-title">
            Audit Competitor Evidence & Declare Strategic Trade-Offs
          </h2>
          <p className="gate-banner-text">
            Crucible refuses to generate strategy on unchecked web scrapes. Verify, edit, or reject each competitor
            claim below using its verbatim quote and source URL, then explicitly declare what{' '}
            <strong>{startupName}</strong> is willing to sacrifice.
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
                opacity: isRejected ? 0.62 : 1,
                borderColor:
                  item.humanStatus === 'verified'
                    ? 'var(--emerald-border)'
                    : item.humanStatus === 'edited'
                      ? 'var(--brand-border)'
                      : isRejected
                        ? 'var(--crimson-border)'
                        : 'var(--border)',
              }}
            >
              <div className="card-header" style={{ flexWrap: 'wrap' }}>
                <div>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 10, flexWrap: 'wrap' }}>
                    <h3 className="card-title">{item.name}</h3>
                    <a
                      href={item.url}
                      target="_blank"
                      rel="noreferrer"
                      style={{
                        fontSize: '0.78rem',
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
                      Confidence: {item.confidence.toUpperCase()}
                    </span>
                    {rawSrc && rawSrc.status === 'live_fetched' && (
                      <span className="pill mono" style={{ fontSize: '0.71rem' }}>
                        DOM pruned {rawSrc.compressionPct}%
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
                    <CheckCircle2 size={14} /> Verify
                  </button>
                  <button
                    type="button"
                    className={`status-btn ${item.humanStatus === 'edited' || isEditing ? 'active-edited' : ''}`}
                    onClick={() => setStatus(item.id, 'edited')}
                  >
                    <Edit3 size={14} /> Edit
                  </button>
                  <button
                    type="button"
                    className={`status-btn ${item.humanStatus === 'rejected' ? 'active-rejected' : ''}`}
                    onClick={() => setStatus(item.id, 'rejected')}
                  >
                    <XCircle size={14} /> Reject
                  </button>
                </div>
              </div>

              {/* Verbatim Quote */}
              <div className={`quote-box ${item.sourceStatus !== 'live_fetched' ? 'unverified' : ''}`}>
                <strong style={{ fontSize: '0.73rem', textTransform: 'uppercase', letterSpacing: '0.04em' }}>
                  Verbatim Source Quote:
                </strong>{' '}
                “{item.verbatimQuote}”
              </div>

              {/* Editable or Read View */}
              {isEditing ? (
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
                    <input
                      type="text"
                      value={item.humanNote}
                      onChange={(e) => updateItemField(item.id, 'humanNote', e.target.value)}
                      placeholder="e.g. Verified pricing page manually: starts at $299/mo, not free for teams"
                    />
                  </div>
                </div>
              ) : (
                <div className="grid-2" style={{ marginTop: 14, fontSize: '0.86rem' }}>
                  <div>
                    <div style={{ fontWeight: 700, fontSize: '0.76rem', color: 'var(--ink-muted)', textTransform: 'uppercase' }}>
                      Observed Positioning
                    </div>
                    <p style={{ margin: '4px 0 10px' }}>{item.positioningClaim}</p>
                    <div style={{ fontWeight: 700, fontSize: '0.76rem', color: 'var(--ink-muted)', textTransform: 'uppercase' }}>
                      Pricing Cue
                    </div>
                    <p style={{ margin: '4px 0 0' }}>{item.pricingModel}</p>
                  </div>
                  <div>
                    <div style={{ fontWeight: 700, fontSize: '0.76rem', color: 'var(--ink-muted)', textTransform: 'uppercase' }}>
                      Claimed Strengths
                    </div>
                    <ul style={{ margin: '4px 0 10px', paddingLeft: 18 }}>
                      {item.claimedStrengths.map((s, i) => (
                        <li key={i}>{s}</li>
                      ))}
                    </ul>
                    <div style={{ fontWeight: 700, fontSize: '0.76rem', color: 'var(--ink-muted)', textTransform: 'uppercase' }}>
                      Observable Gaps
                    </div>
                    <ul style={{ margin: '4px 0 0', paddingLeft: 18 }}>
                      {item.observableGaps.map((g, i) => (
                        <li key={i}>{g}</li>
                      ))}
                    </ul>
                  </div>
                </div>
              )}
            </div>
          );
        })}
      </div>

      {/* Forced Trade-off Matrix & Pre-Confidence */}
      <div className="card stack">
        <div>
          <h3 className="card-title">
            <Scale size={18} color="#d97706" /> Forced Strategic Trade-Offs (No “Better, Cheaper, Faster for Everyone”)
          </h3>
          <p className="card-desc">
            Real strategy requires saying NO. Select 1–5 dimensions you explicitly refuse to optimize for right now.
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
            placeholder="Add a custom sacrifice (e.g. On-prem deployment)"
          />
          <button type="button" className="btn btn-secondary btn-sm" onClick={addCustomSacrifice}>
            Add
          </button>
        </div>

        <div className="grid-2" style={{ alignItems: 'end' }}>
          <div className="field">
            <label htmlFor="focusStatement">Your Strategic Focus Constraint (1–2 sentences)</label>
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
              Pre-Red-Team Confidence in Your Original Hypothesis
              <span className="field-hint">Tracked before & after critical thinking</span>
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
              <span style={{ fontSize: '0.8rem', color: 'var(--ink-muted)', marginLeft: 6 }}>
                {preConfidence}/5 ({preConfidence <= 2 ? 'Exploratory' : preConfidence === 3 ? 'Moderate' : 'High conviction'})
              </span>
            </div>
          </div>
        </div>

        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', paddingTop: 8, borderTop: '1px solid var(--border)', flexWrap: 'wrap', gap: 12 }}>
          <button type="button" className="btn btn-secondary" onClick={onBack} disabled={loading}>
            ← Back to Setup
          </button>
          <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
            <span style={{ fontSize: '0.82rem', color: 'var(--ink-muted)' }}>
              Active evidence: <strong>{activeCount}/{items.length}</strong> · Sacrifices: <strong>{sacrifices.length}</strong>
            </span>
            <button
              type="submit"
              className="btn btn-gate btn-lg"
              disabled={loading || activeCount === 0 || sacrifices.length === 0}
            >
              {loading ? (
                <>
                  <Loader2 size={18} className="spin" /> Running Adversarial Red-Team Agent...
                </>
              ) : (
                <>Approve Checkpoint #1 & Trigger Red-Team →</>
              )}
            </button>
          </div>
        </div>
      </div>
    </form>
  );
}
