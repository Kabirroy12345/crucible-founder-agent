import { useState } from 'react';
import {
  Award,
  Check,
  Clock,
  Copy,
  Download,
  FileJson,
  MessageSquareQuote,
  Printer,
  RotateCcw,
  ShieldCheck,
} from 'lucide-react';
import type { AgentSession } from '../types';

interface BriefReportStepProps {
  session: AgentSession;
  onStartNew: () => void;
}

export function BriefReportStep({ session, onStartNew }: BriefReportStepProps) {
  const [copied, setCopied] = useState(false);
  const brief = session.finalBrief;

  if (!brief) return null;

  const downloadFile = (content: string, filename: string, mime: string) => {
    const blob = new Blob([content], { type: mime });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = filename;
    a.click();
    URL.revokeObjectURL(url);
  };

  const handleCopyMarkdown = async () => {
    try {
      await navigator.clipboard.writeText(brief.markdownExport);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      // Clipboard fallback ignored gracefully
    }
  };

  const slug = session.input.startupName.toLowerCase().replace(/[^a-z0-9]+/g, '-');

  return (
    <div className="stack">
      {/* Top Export & Summary Header */}
      <div
        className="card"
        style={{
          background: 'linear-gradient(135deg, #ecfdf5 0%, #ffffff 65%)',
          borderColor: 'var(--emerald-border)',
        }}
      >
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: 16, flexWrap: 'wrap' }}>
          <div style={{ maxWidth: 680 }}>
            <span className="pill pill-emerald" style={{ marginBottom: 8 }}>
              <Award size={14} /> Human-Signed Strategic Brief Complete
            </span>
            <h2 style={{ margin: '4px 0 8px', fontSize: '1.4rem', fontWeight: 800 }}>
              {session.input.startupName} — Positioning Brief & 48h Validation Kit
            </h2>
            <p style={{ margin: 0, fontSize: '0.92rem', color: 'var(--ink-secondary)' }}>
              {brief.executiveSummary}
            </p>
          </div>

          <div className="no-print" style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
            <button type="button" className="btn btn-primary btn-sm" onClick={handleCopyMarkdown}>
              {copied ? <Check size={15} /> : <Copy size={15} />}
              {copied ? 'Copied Markdown!' : 'Copy Markdown'}
            </button>
            <button
              type="button"
              className="btn btn-secondary btn-sm"
              onClick={() => downloadFile(brief.markdownExport, `${slug}-crucible-brief.md`, 'text/markdown')}
            >
              <Download size={15} /> Export .md
            </button>
            <button
              type="button"
              className="btn btn-secondary btn-sm"
              onClick={() =>
                downloadFile(JSON.stringify(session, null, 2), `${slug}-crucible-session.json`, 'application/json')
              }
            >
              <FileJson size={15} /> Export JSON
            </button>
            <button type="button" className="btn btn-secondary btn-sm" onClick={() => window.print()}>
              <Printer size={15} /> Print / PDF
            </button>
            <button type="button" className="btn btn-ghost btn-sm" onClick={onStartNew}>
              <RotateCcw size={15} /> New Run
            </button>
          </div>
        </div>

        {/* KPI Strip */}
        <div className="grid-3" style={{ marginTop: 18 }}>
          <div className="kpi-box" style={{ background: '#ffffff' }}>
            <div className="kpi-label">Measured Time Saved</div>
            <div className="kpi-value" style={{ color: 'var(--emerald)' }}>
              {(brief.timeSavedReport.minutesSaved / 60).toFixed(1)} hrs ({brief.timeSavedReport.percentTimeSaved}%)
            </div>
            <div className="kpi-sub">
              {brief.timeSavedReport.manualBaselineMinutes}m manual → ~{brief.timeSavedReport.crucibleActualMinutes}m with Crucible
            </div>
          </div>

          <div className="kpi-box" style={{ background: '#ffffff' }}>
            <div className="kpi-label">Confidence Calibration</div>
            <div className="kpi-value" style={{ color: 'var(--brand)' }}>
              {brief.confidenceCalibration.preGate}/5 → {brief.confidenceCalibration.postGate}/5
            </div>
            <div className="kpi-sub">{brief.confidenceCalibration.interpretation}</div>
          </div>

          <div className="kpi-box" style={{ background: '#ffffff' }}>
            <div className="kpi-label">Equal Access Frugality Receipt</div>
            <div className="kpi-value" style={{ color: 'var(--ink)' }}>
              €0.00 · {session.telemetry.totalTokens.toLocaleString()} tok
            </div>
            <div className="kpi-sub">
              {session.telemetry.llmCalls} LLM call(s) · {session.telemetry.compressionPct}% DOM pruning
            </div>
          </div>
        </div>
      </div>

      {/* Positioning Statement */}
      <div className="card" style={{ borderLeft: '4px solid var(--brand)' }}>
        <div className="kpi-label" style={{ color: 'var(--brand)' }}>
          Human-Approved Positioning Statement
        </div>
        <p style={{ margin: '8px 0 0', fontSize: '1.08rem', fontWeight: 700, color: 'var(--ink)' }}>
          “{brief.chosenPositioningStatement}”
        </p>
      </div>

      {/* Competitor Battlecard */}
      <div className="card">
        <h3 className="card-title" style={{ marginBottom: 12 }}>
          Verified Competitor Battlecard (Excludes Rejected Claims)
        </h3>
        <div style={{ overflowX: 'auto' }}>
          <table className="data-table">
            <thead>
              <tr>
                <th>Competitor</th>
                <th>Their Wedge</th>
                <th>Verified Pricing Cue</th>
                <th>Your Counter-Wedge</th>
                <th>Proof Needed in Demo</th>
              </tr>
            </thead>
            <tbody>
              {brief.battlecardRows.map((row, idx) => (
                <tr key={idx}>
                  <td style={{ fontWeight: 700 }}>{row.competitor}</td>
                  <td>{row.theirWedge}</td>
                  <td>{row.pricingCue}</td>
                  <td style={{ color: 'var(--brand)', fontWeight: 500 }}>{row.yourCounterWedge}</td>
                  <td>{row.proofNeeded}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Mom Test Discovery Script & 48h Action Plan */}
      <div className="grid-2" style={{ alignItems: 'start' }}>
        <div className="card stack">
          <div>
            <h3 className="card-title">
              <MessageSquareQuote size={18} color="#4338ca" /> 48-Hour “Mom Test” Customer Discovery Script
            </h3>
            <p className="card-desc">
              Non-leading questions focused on past behavior — designed to falsify your riskiest assumptions.
            </p>
          </div>
          {brief.momTestScript.map((q, idx) => (
            <div
              key={idx}
              style={{
                border: '1px solid var(--border)',
                borderRadius: 10,
                padding: 13,
                background: 'var(--surface-subtle)',
              }}
            >
              <div style={{ fontSize: '0.74rem', fontWeight: 700, color: 'var(--ink-muted)', textTransform: 'uppercase' }}>
                Q{idx + 1} · Tests: {q.targetAssumption.length > 95 ? `${q.targetAssumption.slice(0, 95).replace(/\s+\S*$/, '')}…` : q.targetAssumption}
              </div>
              <p style={{ margin: '6px 0 8px', fontWeight: 700, fontSize: '0.9rem', color: 'var(--ink)' }}>
                “{q.question}”
              </p>
              <div style={{ fontSize: '0.8rem', color: 'var(--emerald)' }}>
                <strong>✓ Validate:</strong> {q.whatToListenFor}
              </div>
              <div style={{ fontSize: '0.8rem', color: 'var(--crimson)', marginTop: 3 }}>
                <strong>✕ Red Flag:</strong> {q.redFlagSignal}
              </div>
            </div>
          ))}
        </div>

        <div className="stack">
          <div className="card">
            <h3 className="card-title" style={{ marginBottom: 12 }}>
              <Clock size={18} color="#047857" /> Next 48-Hour Execution Sequence
            </h3>
            <ol style={{ margin: 0, paddingLeft: 20, display: 'grid', gap: 10, fontSize: '0.88rem' }}>
              {brief.next48hPlan.map((step, i) => (
                <li key={i} style={{ color: 'var(--ink-secondary)' }}>
                  {step}
                </li>
              ))}
            </ol>
          </div>

          <div className="card">
            <h3 className="card-title" style={{ marginBottom: 10 }}>
              Time-Saved Breakdown (Before vs. After)
            </h3>
            <table className="data-table">
              <thead>
                <tr>
                  <th>Task</th>
                  <th>Manual</th>
                  <th>Crucible</th>
                </tr>
              </thead>
              <tbody>
                {brief.timeSavedReport.breakdown.map((row, idx) => (
                  <tr key={idx}>
                    <td>
                      <div style={{ fontWeight: 600 }}>{row.task}</div>
                      <div style={{ fontSize: '0.76rem', color: 'var(--ink-muted)' }}>Human: {row.humanRole}</div>
                    </td>
                    <td className="mono">{row.manualMinutes}m</td>
                    <td className="mono" style={{ color: 'var(--emerald)', fontWeight: 700 }}>
                      {row.agentMinutes}m
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>

      {/* Decision Audit Trail (Critical Thinking by Design Proof) */}
      <div className="card">
        <div className="card-header">
          <div>
            <h3 className="card-title">
              <ShieldCheck size={18} color="#d97706" /> Human Judgment Decision Audit Trail
            </h3>
            <p className="card-desc">
              Immutable record proving what the AI agent proposed vs. what the human founder verified, edited, rejected,
              and decided.
            </p>
          </div>
        </div>
        <div style={{ overflowX: 'auto' }}>
          <table className="data-table">
            <thead>
              <tr>
                <th>Gate</th>
                <th>Decision Event</th>
                <th>What Agent Proposed</th>
                <th>What Human Decided</th>
                <th>Strategic Impact</th>
              </tr>
            </thead>
            <tbody>
              {brief.decisionAuditTrail.map((entry, idx) => (
                <tr key={idx}>
                  <td>
                    <span className="pill pill-amber">{entry.gate}</span>
                  </td>
                  <td style={{ fontWeight: 600 }}>{entry.action}</td>
                  <td style={{ color: 'var(--ink-muted)' }}>{entry.agentProposed}</td>
                  <td style={{ fontWeight: 600, color: 'var(--ink)' }}>{entry.humanDecided}</td>
                  <td style={{ color: 'var(--ink-secondary)' }}>{entry.impact}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
