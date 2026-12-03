import { ShieldCheck, X } from 'lucide-react';

interface GovernanceModalProps {
  open: boolean;
  onClose: () => void;
}

export function GovernanceModal({ open, onClose }: GovernanceModalProps) {
  if (!open) return null;

  return (
    <div className="modal-overlay" onClick={onClose} role="dialog" aria-label="Equal Access AI & Responsible AI Disclosure">
      <div className="modal" onClick={(e) => e.stopPropagation()}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 14 }}>
          <h2 style={{ margin: 0, fontSize: '1.12rem', display: 'flex', alignItems: 'center', gap: 8 }}>
            <ShieldCheck size={19} color="#166534" /> Equal Access AI &amp; Responsible AI Statement
          </h2>
          <button type="button" className="btn btn-ghost btn-sm" onClick={onClose} aria-label="Close modal">
            <X size={18} />
          </button>
        </div>

        <div className="stack" style={{ fontSize: '0.87rem', color: 'var(--ink-secondary)' }}>
          <div>
            <h3 style={{ margin: '0 0 6px', fontSize: '0.95rem', color: 'var(--ink)' }}>
              1. Equal Access AI Policy Compliance (€0.00 Runtime — Full HETIC Free Stack)
            </h3>
            <p style={{ margin: 0 }}>
              Crucible supports every free runtime in the official HETIC 2026 Free AI Stack: <strong>Google AI Studio</strong>{' '}
              (<code>gemini-2.5-flash</code>, free tier with daily limits), <strong>Groq</strong> (<code>llama-3.3-70b-versatile</code>,
              free rate-limited tier), <strong>Mistral AI</strong> (<code>mistral-small-latest</code>, free experimentation plan),{' '}
              <strong>Hugging Face</strong> (hosted open-weight free Inference API), <strong>OpenRouter</strong> (strict{' '}
              <code>:free</code> routes only), <strong>Ollama</strong> (unlimited local offline open-weight), plus our{' '}
              <strong>Judge Zero-Key Sandbox</strong> (live HTTP fetch + 15-min TTL cache + local rule engine). No paid plans or
              credits are ever used.
            </p>
          </div>

          <div>
            <h3 style={{ margin: '0 0 6px', fontSize: '0.95rem', color: 'var(--ink)' }}>
              2. Estimated Token & Call Budget Per Complete Run
            </h3>
            <table className="data-table">
              <thead>
                <tr>
                  <th>Stage</th>
                  <th>Role</th>
                  <th>Calls</th>
                  <th>Est. Tokens (Live LLM)</th>
                </tr>
              </thead>
              <tbody>
                <tr>
                  <td>Stage 1</td>
                  <td>Live HTML Fetch + Deterministic DOM Pruning (90%+ compression) + Evidence Extraction</td>
                  <td>1</td>
                  <td className="mono">~1,800 – 2,600</td>
                </tr>
                <tr>
                  <td>Stage 2</td>
                  <td>Anti-Sycophancy Red-Team & Competing Positioning Wedges (Option A vs B)</td>
                  <td>1</td>
                  <td className="mono">~1,700 – 2,500</td>
                </tr>
                <tr>
                  <td>Stage 3</td>
                  <td>Executive Brief, Battlecard & Mom-Test Script Compiler</td>
                  <td>1</td>
                  <td className="mono">~1,600 – 2,300</td>
                </tr>
                <tr>
                  <td><strong>Total</strong></td>
                  <td><strong>Complete 4-Stage Human-Gated Run</strong></td>
                  <td><strong>3</strong></td>
                  <td className="mono"><strong>~5,100 – 7,400 (€0.00)</strong></td>
                </tr>
              </tbody>
            </table>
          </div>

          <div>
            <h3 style={{ margin: '0 0 6px', fontSize: '0.95rem', color: 'var(--ink)' }}>
              3. Privacy, Scraping Ethics & Known Limitations
            </h3>
            <ul style={{ margin: 0, paddingLeft: 18, display: 'grid', gap: 5 }}>
              <li>
                <strong>Zero Key Persistence:</strong> User-supplied API keys remain strictly in browser memory for the
                active request and are never written to disk, logs, or version control.
              </li>
              <li>
                <strong>Public Pages Only & SSRF Guard:</strong> The fetcher blocks localhost/private IP ranges and only
                reads publicly accessible marketing pages with an honest User-Agent.
              </li>
              <li>
                <strong>Honest Degradation on Bot-Protected / SPA Sites:</strong> If a competitor site blocks automated
                HTTP requests or renders purely via client-side JS, Crucible never fabricates quotes—it flags the card
                as <em>Low Confidence / Unverified</em> at Checkpoint #1.
              </li>
              <li>
                <strong>Not Legal, Financial, or Market-Guarantee Advice:</strong> AI-generated objections and scripts
                are critical-thinking aids; founders must validate all hypotheses directly with real customers.
              </li>
            </ul>
          </div>
        </div>
      </div>
    </div>
  );
}
