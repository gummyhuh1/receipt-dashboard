import { useState } from 'react';
import { Sun, Moon, Plus } from 'lucide-react';
import { useTheme } from '../theme';
import { DEFAULT_CONFIRMATION_SETTINGS, TEAM_MEMBERS } from '../data/mock';
import Switch from '../components/Switch';

const RETENTION_OPTIONS = [
  { value: 30, label: '30 days' },
  { value: 90, label: '90 days' },
  { value: 365, label: '1 year' },
  { value: 0, label: 'Forever' },
];

export default function Settings() {
  const { theme, toggleTheme } = useTheme();
  const [faceIdThreshold, setFaceIdThreshold] = useState(DEFAULT_CONFIRMATION_SETTINGS.faceIdThresholdUsd);
  const [alwaysConfirmNewAgents, setAlwaysConfirmNewAgents] = useState(DEFAULT_CONFIRMATION_SETTINGS.alwaysConfirmNewAgents);
  const [retentionDays, setRetentionDays] = useState(DEFAULT_CONFIRMATION_SETTINGS.retentionDays);

  return (
    <div className="rc-page">
      <div className="rc-topbar">
        <div className="rc-topbar-title">
          <h1 className="text-h1" style={{ margin: 0 }}>
            Settings
          </h1>
        </div>
      </div>

      <div className="rc-card" style={{ maxWidth: 640 }}>
        <div className="rc-card-head">
          <h3 className="text-h3" style={{ margin: 0 }}>
            Appearance
          </h3>
        </div>
        <div className="rc-drawer-line">
          <span>Theme</span>
          <button type="button" className="rc-btn" onClick={toggleTheme}>
            {theme === 'dark' ? <Sun aria-hidden="true" /> : <Moon aria-hidden="true" />}
            {theme === 'dark' ? 'Switch to light' : 'Switch to dark'}
          </button>
        </div>
      </div>

      <div className="rc-card" style={{ maxWidth: 640 }}>
        <div className="rc-card-head">
          <h3 className="text-h3" style={{ margin: 0 }}>
            Confirmation rules
          </h3>
        </div>
        <div className="rc-switch-row">
          <div>
            <div className="rc-switch-row-label">Require Face ID above a set amount</div>
            <div className="rc-switch-row-help">Orders at or above this amount always require Face ID, not a passcode.</div>
          </div>
          <label className="rc-field" style={{ maxWidth: 120, gap: 0 }}>
            <span className="rc-field-label" style={{ display: 'none' }}>
              Face ID threshold
            </span>
            <input
              className="rc-input rc-mono"
              type="number"
              min={0}
              step={5}
              value={faceIdThreshold}
              onChange={(e) => setFaceIdThreshold(Number(e.target.value))}
              style={{ height: 36, width: 96 }}
              aria-label="Face ID required above this amount, in dollars"
            />
          </label>
        </div>
        <div className="rc-switch-row">
          <div>
            <div className="rc-switch-row-label">Always confirm for new agents</div>
            <div className="rc-switch-row-help">Send a confirmation for every order until an agent has a 2-week track record.</div>
          </div>
          <Switch checked={alwaysConfirmNewAgents} onChange={setAlwaysConfirmNewAgents} label="Always confirm for new agents" />
        </div>
      </div>

      <div className="rc-card" style={{ maxWidth: 640 }}>
        <div className="rc-card-head">
          <h3 className="text-h3" style={{ margin: 0 }}>
            Record retention
          </h3>
        </div>
        <div className="rc-switch-row">
          <div>
            <div className="rc-switch-row-label">Keep confirmation records for</div>
            <div className="rc-switch-row-help">Records are used as evidence in chargebacks and disputes.</div>
          </div>
          <select
            className="rc-input"
            style={{ height: 36, width: 140 }}
            value={retentionDays}
            onChange={(e) => setRetentionDays(Number(e.target.value))}
            aria-label="Record retention period"
          >
            {RETENTION_OPTIONS.map((opt) => (
              <option key={opt.value} value={opt.value}>
                {opt.label}
              </option>
            ))}
          </select>
        </div>
      </div>

      <div className="rc-card" style={{ maxWidth: 640 }}>
        <div className="rc-card-head">
          <h3 className="text-h3" style={{ margin: 0 }}>
            Team
          </h3>
          <button type="button" className="rc-btn rc-btn-sm">
            <Plus aria-hidden="true" />
            Invite teammate
          </button>
        </div>
        <div className="rc-table-wrap">
          <table className="rc-table">
            <thead>
              <tr>
                <th>Name</th>
                <th>Email</th>
                <th>Role</th>
              </tr>
            </thead>
            <tbody>
              {TEAM_MEMBERS.map((m) => (
                <tr key={m.email} style={{ cursor: 'default' }}>
                  <td>{m.name}</td>
                  <td className="rc-mono">{m.email}</td>
                  <td>{m.role}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
