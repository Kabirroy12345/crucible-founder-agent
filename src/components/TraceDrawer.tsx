import { Activity, AlertTriangle, CheckCircle2, Cpu, Globe, Shield, X } from 'lucide-react';
import type { RunTelemetry, TraceEvent } from '../types';

interface TraceDrawerProps {
  open: boolean;
  onClose: () => void;
  traces: TraceEvent[];
  telemetry?: RunTelemetry;
}

export function TraceDrawer({ open, onClose, traces, telemetry }: TraceDrawerProps) {
  if (!open) return null;

  return (
    <div className="overlay" onClick={onClose} role="dialog" aria-label="Agent Reasoning & Execution Trace">
      <div className="drawer" onClick={(e) => e.stopPropagation()}>
        <div
          style={{
            padding: '16px 20px',
            borderBottom: '1px solid var(--border)',
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
          }}
        >
          <div>
            <h3 style={{ margin: 0, fontSize: '1rem', display: 'flex', alignItems: 'center', gap: 8 }}>
              <Activity size={17} color="#143a31" /> Live Reasoning &amp; Tool Trace
            </h3>
            <div style={{ fontSize: '0.76rem', color: 'var(--ink-muted)' }}>
              Transparent log of live fetches, DOM pruning, model calls & human gates
            </div>
          </div>
          <button type="button" className="btn btn-ghost btn-sm" onClick={onClose} aria-label="Close trace drawer">
            <X size={18} />
          </button>
        </div>

        {telemetry && (
          <div
            style={{
              padding: '12px 20px',
              background: '#181715',
              color: '#e7e5e4',
              fontSize: '0.78rem',
              display: 'grid',
              gridTemplateColumns: 'repeat(2, 1fr)',
              gap: 8,
            }}
          >
            <div>
              <span style={{ color: '#94a3b8' }}>Provider:</span>{' '}
              <strong className="mono">{telemetry.provider}</strong>
            </div>
            <div>
              <span style={{ color: '#94a3b8' }}>Model:</span>{' '}
              <strong className="mono">{telemetry.model}</strong>
            </div>
            <div>
              <span style={{ color: '#94a3b8' }}>Tokens:</span>{' '}
              <strong className="mono">{telemetry.totalTokens.toLocaleString()}</strong> ({telemetry.llmCalls} calls)
            </div>
            <div>
              <span style={{ color: '#94a3b8' }}>DOM Pruning:</span>{' '}
              <strong className="mono">{telemetry.compressionPct}%</strong> (€0.00)
            </div>
          </div>
        )}

        <div style={{ padding: 16, overflowY: 'auto', flex: 1, display: 'flex', flexDirection: 'column', gap: 10 }}>
          {traces.length === 0 ? (
            <div style={{ textAlign: 'center', padding: 36, color: 'var(--ink-muted)', fontSize: '0.86rem' }}>
              No trace events yet. Launch Stage 1 to inspect live tool execution and token telemetry.
            </div>
          ) : (
            traces.map((t) => {
              const Icon =
                t.type === 'tool_fetch'
                  ? Globe
                  : t.type === 'human_gate'
                    ? Shield
                    : t.status === 'warn' || t.status === 'error'
                      ? AlertTriangle
                      : t.type === 'llm_call'
                        ? Cpu
                        : CheckCircle2;

              return (
                <div
                  key={t.id}
                  style={{
                    border: '1px solid var(--border)',
                    borderRadius: 10,
                    padding: 12,
                    background:
                      t.type === 'human_gate'
                        ? 'var(--gate-bg)'
                        : t.status === 'warn'
                          ? '#fff7ed'
                          : 'var(--surface-subtle)',
                  }}
                >
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 8 }}>
                    <span style={{ display: 'inline-flex', alignItems: 'center', gap: 6, fontWeight: 700, fontSize: '0.83rem' }}>
                      <Icon size={14} /> {t.label}
                    </span>
                    <span className="pill mono" style={{ fontSize: '0.68rem', padding: '2px 7px' }}>
                      {t.stage} · {t.latencyMs}ms
                    </span>
                  </div>
                  <p style={{ margin: '6px 0 0', fontSize: '0.8rem', color: 'var(--ink-secondary)' }}>
                    {t.detail}
                  </p>
                  {(t.promptTokens !== undefined || t.completionTokens !== undefined) && (
                    <div className="mono" style={{ marginTop: 6, fontSize: '0.72rem', color: 'var(--ink-muted)' }}>
                      prompt: {t.promptTokens ?? 0} tok · completion: {t.completionTokens ?? 0} tok
                    </div>
                  )}
                </div>
              );
            })
          )}
        </div>
      </div>
    </div>
  );
}
