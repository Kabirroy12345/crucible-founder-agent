import { useState } from 'react';
import {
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
      if (navigator.clipboard?.writeText) {
        await navigator.clipboard.writeText(brief.markdownExport);
      } else {
        const ta = document.createElement('textarea');
        ta.value = brief.markdownExport;
        ta.style.position = 'fixed';
        ta.style.opacity = '0';
        document.body.appendChild(ta);
        ta.select();
        document.execCommand('copy');
        document.body.removeChild(ta);
      }
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      // Fallback ignored gracefully
    }
  };

  const slug = session.input.startupName.toLowerCase().replace(/[^a-z0-9]+/g, '-');

  return (
    <div className="stack">
      {/* Executive Dossier Masthead */}
      <div
        className="card"
        style={{
          borderTop: '3px solid var(--emerald)',
          background: '#ffffff',
        }}
      >
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: 16, flexWrap: 'wrap' }}>
          <div style={{ maxWidth: 680 }}>
            <div className="eyebrow" style={{ color: 'var(--emerald)', marginBottom: 6 }}>
              HUMAN-SIGNED STRATEGIC DOSSIER · COMPLETE
            </div>
            <h2 className="serif" style={{ margin: '0 0 8px', fontSize: '2rem', lineHeight: 1.1 }}>
              {session.input.startupName} — Positioning Brief &amp; 48h Validation Kit
            </h2>
            <p style={{ margin: 0, fontSize: '0.91rem', color: 'var(--ink-secondary)' }}>
              {brief.executiveSummary}
            </p>
          </div>

          <div className="no-print" style={{ display: 'flex', gap: 7, flexWrap: 'wrap' }}>
            <button type="button" className="btn btn-primary btn-sm" onClick={handleCopyMarkdown}>
              {copied ? <Check size={14} /> : <Copy size={14} />}
              {copied ? 'Copied Markdown' : 'Copy Markdown'}
            </button>
            <button
              type="button"
              className="btn btn-secondary btn-sm"
              onClick={() => downloadFile(brief.markdownExport, `${slug}-crucible-brief.md`, 'text/markdown')}
            >
              <Download size={14} /> Export .md
            </button>
            <button
              type="button"
              className="btn btn-secondary btn-sm"
              onClick={() =>
                downloadFile(JSON.stringify(session, null, 2), `${slug}-crucible-session.json`, 'application/json')
              }
            >
              <FileJson size={14} /> Export JSON
            </button>
            <button type="button" className="btn btn-secondary btn-sm" onClick={() => window.print()}>
              <Printer size={14} /> Print / PDF
            </button>
            <button type="button" className="btn btn-ghost btn-sm" onClick={onStartNew}>
              <RotateCcw size={14} /> New Run
            </button>
          </div>
        </div>

        {/* KPI Ledger */}
        <div className="grid-3" style={{ marginTop: 20 }}>
          <div className="kpi-box">
            <div className="kpi-label">Measured Time Saved</div>
            <div className="kpi-value" style={{ color: 'var(--emerald)' }}>
              {(brief.timeSavedReport.minutesSaved / 60).toFixed(1)} hrs ({brief.timeSavedReport.percentTimeSaved}%)
            </div>
            <div className="kpi-sub">
              {brief.timeSavedReport.manualBaselineMinutes}m manual → ~{brief.timeSavedReport.crucibleActualMinutes}m with Crucible
            </div>
          </div>

          <div className="kpi-box">
            <div className="kpi-label">Confidence Calibration</div>
            <div className="kpi-value" style={{ color: 'var(--brand)' }}>
              {brief.confidenceCalibration.preGate}/5 → {brief.confidenceCalibration.postGate}/5
            </div>
            <div className="kpi-sub">{brief.confidenceCalibration.interpretation}</div>
          </div>

          <div className="kpi-box">
            <div className="kpi-label">Equal Access Frugality Receipt</div>
            <div className="kpi-value mono" style={{ fontSize: '1.35rem' }}>
              €0.00 · {session.telemetry.totalTokens.toLocaleString()} tok
            </div>
            <div className="kpi-sub">
              {session.telemetry.llmCalls} LLM call(s) · {session.telemetry.compressionPct}% DOM pruning · {session.telemetry.cacheHits} cache hit(s)
            </div>
          </div>
        </div>
      </div>

      {/* Positioning Statement */}
      <div className="card" style={{ borderLeft: '4px solid var(--brand)', background: 'var(--surface-subtle)' }}>
        <div className="eyebrow" style={{ color: 'var(--brand)', marginBottom: 6 }}>
          HUMAN-APPROVED POSITIONING STATEMENT
        </div>
        <p className="serif" style={{ margin: 0, fontSize: '1.48rem', lineHeight: 1.3, color: 'var(--ink)' }}>
          “{brief.chosenPositioningStatement}”
        </p>
      </div>

      {/* Competitor Battlecard */}
      <div className="card">
        <div className="eyebrow" style={{ marginBottom: 4 }}>MARKET MATRIX</div>
        <h3 className="card-title" style={{ marginBottom: 14 }}>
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
                  <td style={{ color: 'var(--brand)', fontWeight: 600 }}>{row.yourCounterWedge}</td>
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
            <div className="eyebrow">CUSTOMER DISCOVERY</div>
            <h3 className="card-title" style={{ marginTop: 2 }}>
              <MessageSquareQuote size={17} color="#143a31" /> 48-Hour “Mom Test” Script
            </h3>
            <p className="card-desc">
              Non-leading questions about past behavior — built to falsify your riskiest assumptions.
            </p>
          </div>
          {brief.momTestScript.map((q, idx) => (
            <div
              key={idx}
              style={{
                border: '1px solid var(--border)',
                borderRadius: 8,
                padding: 14,
                background: 'var(--surface-subtle)',
              }}
            >
              <div className="eyebrow" style={{ fontSize: '0.67rem' }}>
                Q0{idx + 1} · TESTS:{' '}
                {q.targetAssumption.length > 95
                  ? `${q.targetAssumption.slice(0, 95).replace(/\s+\S*$/, '')}…`
                  : q.targetAssumption}
              </div>
              <p style={{ margin: '6px 0 8px', fontWeight: 700, fontSize: '0.9rem', color: 'var(--ink)' }}>
                “{q.question}”
              </p>
              <div style={{ fontSize: '0.8rem', color: 'var(--emerald)' }}>
                <strong>Validate:</strong> {q.whatToListenFor}
              </div>
              <div style={{ fontSize: '0.8rem', color: 'var(--crimson)', marginTop: 4 }}>
                <strong>Red Flag:</strong> {q.redFlagSignal}
              </div>
            </div>
          ))}
        </div>

        <div className="stack">
          <div className="card">
            <div className="eyebrow" style={{ marginBottom: 4 }}>EXECUTION CADENCE</div>
            <h3 className="card-title" style={{ marginBottom: 12 }}>
              <Clock size={17} color="#166534" /> Next 48-Hour Action Sequence
            </h3>
            <ol style={{ margin: 0, paddingLeft: 20, display: 'grid', gap: 10, fontSize: '0.87rem' }}>
              {brief.next48hPlan.map((step, i) => (
                <li key={i} style={{ color: 'var(--ink-secondary)' }}>
                  {step}
                </li>
              ))}
            </ol>
          </div>

          <div className="card">
            <div className="eyebrow" style={{ marginBottom: 4 }}>TIME-SAVED RECEIPT</div>
            <h3 className="card-title" style={{ marginBottom: 12 }}>
              Before vs. After Breakdown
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
                      <div style={{ fontSize: '0.75rem', color: 'var(--ink-muted)' }}>Human: {row.humanRole}</div>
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

      {/* Decision Audit Trail */}
      <div className="card">
        <div className="card-header">
          <div>
            <div className="eyebrow" style={{ color: 'var(--gate-ink)' }}>GOVERNANCE LEDGER</div>
            <h3 className="card-title" style={{ marginTop: 2 }}>
              <ShieldCheck size={17} color="#b8560b" /> Human Judgment Decision Audit Trail
            </h3>
            <p className="card-desc">
              Immutable record proving what the AI agent proposed versus what the human founder verified, edited,
              rejected, and signed off.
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
                    <span className="pill pill-amber mono">{entry.gate}</span>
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
