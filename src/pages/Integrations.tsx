import { useState } from 'react';
import { Copy, Eye, EyeOff, RefreshCw, Plus, Check } from 'lucide-react';
import { API_KEYS, PLUGIN_STATUS, WEBHOOKS, formatRecordTime } from '../data/mock';

function maskKey(key: string): string {
  return `${key.slice(0, 7)}${'•'.repeat(18)}${key.slice(-4)}`;
}

export default function Integrations() {
  const [revealed, setRevealed] = useState<Record<'live' | 'test', boolean>>({ live: false, test: false });
  const [copied, setCopied] = useState<string | null>(null);

  function copy(key: string, value: string) {
    navigator.clipboard?.writeText(value).catch(() => {});
    setCopied(key);
    setTimeout(() => setCopied((c) => (c === key ? null : c)), 1500);
  }

  return (
    <div className="rc-page">
      <div className="rc-topbar">
        <div className="rc-topbar-title">
          <h1 className="text-h1" style={{ margin: 0 }}>
            Integrations
          </h1>
          <span className="rc-pill">Sample data</span>
        </div>
      </div>

      <div className="rc-card">
        <div className="rc-card-head">
          <h3 className="text-h3" style={{ margin: 0 }}>
            Checkout plugin
          </h3>
        </div>
        <div className="rc-drawer-line">
          <span>Status</span>
          <span style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
            <span className="rc-dot" aria-hidden="true" />
            {PLUGIN_STATUS.connected ? 'Connected' : 'Disconnected'}
          </span>
        </div>
        <div className="rc-drawer-line">
          <span>Version</span>
          <span className="rc-mono">{PLUGIN_STATUS.version}</span>
        </div>
        <div className="rc-drawer-line">
          <span>Store</span>
          <span>{PLUGIN_STATUS.store}</span>
        </div>
        <div className="rc-drawer-line">
          <span>Checkout URL</span>
          <span className="rc-mono">{PLUGIN_STATUS.checkoutUrl}</span>
        </div>
        <div className="rc-drawer-line">
          <span>Installed</span>
          <span>{formatRecordTime(PLUGIN_STATUS.installedAt)}</span>
        </div>
        <div style={{ display: 'flex', gap: 'var(--space-3)', marginTop: 'var(--space-2)' }}>
          <button type="button" className="rc-btn rc-btn-sm">
            View setup guide
          </button>
          <button type="button" className="rc-btn rc-btn-sm rc-btn-ghost">
            Disconnect plugin
          </button>
        </div>
      </div>

      <div className="rc-card">
        <div className="rc-card-head">
          <h3 className="text-h3" style={{ margin: 0 }}>
            API keys
          </h3>
        </div>
        {(['live', 'test'] as const).map((kind) => (
          <div className="rc-switch-row" key={kind}>
            <div style={{ flex: 1 }}>
              <div className="rc-switch-row-label" style={{ textTransform: 'capitalize' }}>
                {kind} key
              </div>
              <div className="rc-key-row" style={{ marginTop: 6 }}>
                <span className="rc-mono rc-key-value" style={{ color: 'var(--ink-muted)' }}>
                  {revealed[kind] ? API_KEYS[kind] : maskKey(API_KEYS[kind])}
                </span>
              </div>
            </div>
            <div style={{ display: 'flex', gap: 6 }}>
              <button
                type="button"
                className="rc-btn rc-btn-sm rc-btn-ghost"
                onClick={() => setRevealed((r) => ({ ...r, [kind]: !r[kind] }))}
                aria-label={revealed[kind] ? `Hide ${kind} key` : `Reveal ${kind} key`}
              >
                {revealed[kind] ? <EyeOff aria-hidden="true" /> : <Eye aria-hidden="true" />}
              </button>
              <button
                type="button"
                className="rc-btn rc-btn-sm rc-btn-ghost"
                onClick={() => copy(kind, API_KEYS[kind])}
                aria-label={`Copy ${kind} key`}
              >
                {copied === kind ? <Check aria-hidden="true" /> : <Copy aria-hidden="true" />}
              </button>
              <button type="button" className="rc-btn rc-btn-sm" aria-label={`Regenerate ${kind} key`}>
                <RefreshCw aria-hidden="true" />
                Regenerate
              </button>
            </div>
          </div>
        ))}
      </div>

      <div className="rc-card">
        <div className="rc-card-head">
          <h3 className="text-h3" style={{ margin: 0 }}>
            Webhooks
          </h3>
          <button type="button" className="rc-btn rc-btn-sm">
            <Plus aria-hidden="true" />
            Add endpoint
          </button>
        </div>
        <div className="rc-table-wrap">
          <table className="rc-table">
            <thead>
              <tr>
                <th>Event</th>
                <th>Endpoint</th>
                <th>Status</th>
                <th>Last delivery</th>
              </tr>
            </thead>
            <tbody>
              {WEBHOOKS.map((wh) => (
                <tr key={wh.id} style={{ cursor: 'default' }}>
                  <td className="rc-mono">{wh.event}</td>
                  <td className="rc-mono" style={{ maxWidth: 360, overflow: 'hidden', textOverflow: 'ellipsis' }}>
                    {wh.url}
                  </td>
                  <td>
                    <span className={`rc-badge ${wh.status === 'active' ? 'rc-badge-verified' : 'rc-badge-disputed'}`}>
                      {wh.status === 'active' ? 'Active' : 'Failing'}
                    </span>
                  </td>
                  <td>{formatRecordTime(wh.lastDeliveryAt)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
