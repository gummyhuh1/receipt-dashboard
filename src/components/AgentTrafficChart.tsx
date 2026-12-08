import { useState } from 'react';
import type { DailyPoint } from '../data/mock';

const GAP = 3;
const CHART_W = 900;
const CHART_H = 220;
const BAR_GUTTER = 3;

function roundedTopRectPath(x: number, y: number, w: number, h: number, r: number): string {
  const radius = Math.min(r, h, w / 2);
  if (radius <= 0) return `M${x},${y} h${w} v${h} h${-w} Z`;
  return [
    `M${x},${y + radius}`,
    `a${radius},${radius} 0 0 1 ${radius},${-radius}`,
    `h${w - 2 * radius}`,
    `a${radius},${radius} 0 0 1 ${radius},${radius}`,
    `v${h - radius}`,
    `h${-w}`,
    `Z`,
  ].join(' ');
}

export default function AgentTrafficChart({ daily }: { daily: DailyPoint[] }) {
  const [hoverIndex, setHoverIndex] = useState<number | null>(null);
  const [showTable, setShowTable] = useState(false);

  const totals = daily.reduce(
    (acc, d) => ({ confirmed: acc.confirmed + d.confirmed, declined: acc.declined + d.declined, expired: acc.expired + d.expired }),
    { confirmed: 0, declined: 0, expired: 0 },
  );

  const maxValue = Math.max(20, ...daily.map((d) => d.total));
  const stepCount = Math.ceil(maxValue / 20);
  const axisMax = stepCount * 20;
  const pxPerUnit = CHART_H / axisMax;

  const n = Math.max(daily.length, 1);
  const barSlot = CHART_W / n;
  const barWidth = Math.max(2, barSlot - BAR_GUTTER);

  const showLabelEvery = n > 20 ? 5 : n > 10 ? 2 : 1;

  return (
    <div style={{ display: 'flex', flexDirection: 'column', flex: 1 }}>
      <div className="rc-card-head">
        <h3 className="text-h3" style={{ margin: 0 }}>
          Agent traffic
        </h3>
        <div className="rc-legend">
          <span className="rc-legend-item">
            <span className="rc-legend-swatch" style={{ background: 'var(--chart-confirmed)' }} />
            Confirmed <span className="rc-legend-total rc-mono">{totals.confirmed.toLocaleString()}</span>
          </span>
          <span className="rc-legend-item">
            <span className="rc-legend-swatch" style={{ background: 'var(--chart-declined)' }} />
            Declined <span className="rc-legend-total rc-mono">{totals.declined.toLocaleString()}</span>
          </span>
          <span className="rc-legend-item">
            <span className="rc-legend-swatch" style={{ background: 'var(--chart-expired)' }} />
            Expired <span className="rc-legend-total rc-mono">{totals.expired.toLocaleString()}</span>
          </span>
        </div>
      </div>

      <div className="rc-chart-toggle">
        <button type="button" className="rc-btn rc-btn-ghost rc-btn-sm" onClick={() => setShowTable((s) => !s)}>
          {showTable ? 'Show chart' : 'Show table view'}
        </button>
      </div>

      <div style={{ flex: 1, display: 'flex', flexDirection: 'column', justifyContent: 'center', transform: 'translateY(16px)' }}>
      {showTable ? (
        <table className="rc-chart-table">
          <caption className="rc-field-help" style={{ textAlign: 'left', marginBottom: 8 }}>
            Agent orders per day, by outcome
          </caption>
          <thead>
            <tr>
              <th>Date</th>
              <th>Confirmed</th>
              <th>Declined</th>
              <th>Expired</th>
              <th>Total</th>
            </tr>
          </thead>
          <tbody>
            {daily.map((d) => (
              <tr key={d.date}>
                <td style={{ textAlign: 'left' }}>{d.label}</td>
                <td>{d.confirmed}</td>
                <td>{d.declined}</td>
                <td>{d.expired}</td>
                <td>{d.total}</td>
              </tr>
            ))}
          </tbody>
        </table>
      ) : (
        <div className="rc-chart-wrap">
          <svg viewBox={`0 0 ${CHART_W} ${CHART_H + 24}`} width="100%" height={CHART_H + 24} role="img" aria-label="Agent orders per day, stacked by outcome">
            {Array.from({ length: stepCount + 1 }, (_, i) => {
              const y = CHART_H - i * 20 * pxPerUnit;
              return <line key={i} x1={0} x2={CHART_W} y1={y} y2={y} stroke="var(--line)" strokeWidth={1} />;
            })}
            {daily.map((d, i) => {
              const x = i * barSlot + BAR_GUTTER / 2;
              const segments = [
                { key: 'confirmed', value: d.confirmed, color: 'var(--chart-confirmed)' },
                { key: 'declined', value: d.declined, color: 'var(--chart-declined)' },
                { key: 'expired', value: d.expired, color: 'var(--chart-expired)' },
              ].filter((s) => s.value > 0);
              let yCursor = CHART_H;
              return (
                <g
                  key={d.date}
                  onMouseEnter={() => setHoverIndex(i)}
                  onMouseLeave={() => setHoverIndex((cur) => (cur === i ? null : cur))}
                  style={{ cursor: 'pointer' }}
                >
                  <rect x={x} y={0} width={barWidth} height={CHART_H} fill="transparent" />
                  {segments.map((seg, segIdx) => {
                    const h = Math.max(0, seg.value * pxPerUnit - (segIdx > 0 ? GAP : 0));
                    const topY = yCursor - h;
                    const isTop = segIdx === segments.length - 1;
                    yCursor = topY - GAP;
                    return isTop ? (
                      <path key={seg.key} d={roundedTopRectPath(x, topY, barWidth, h, 3.5)} fill={seg.color} opacity={hoverIndex === null || hoverIndex === i ? 1 : 0.45} />
                    ) : (
                      <rect key={seg.key} x={x} y={topY} width={barWidth} height={h} fill={seg.color} opacity={hoverIndex === null || hoverIndex === i ? 1 : 0.45} />
                    );
                  })}
                </g>
              );
            })}
            <line x1={0} x2={CHART_W} y1={CHART_H} y2={CHART_H} stroke="var(--line-strong)" strokeWidth={1} />
            {daily.map((d, i) =>
              i % showLabelEvery === 0 ? (
                <text key={d.date} x={i * barSlot + barSlot / 2} y={CHART_H + 16} fontSize={10} textAnchor="middle" fill="var(--ink-muted)">
                  {d.label.replace('Nov ', '')}
                </text>
              ) : null,
            )}
          </svg>
          {hoverIndex !== null && daily[hoverIndex] && (
            <div
              className="rc-chart-tooltip"
              style={{ left: `${((hoverIndex + 0.5) / n) * 100}%`, top: 0, transform: 'translate(-50%, -110%)' }}
            >
              {daily[hoverIndex].label}: {daily[hoverIndex].total} orders · {daily[hoverIndex].confirmed} confirmed · {daily[hoverIndex].declined} declined ·{' '}
              {daily[hoverIndex].expired} expired
            </div>
          )}
        </div>
      )}
      </div>
    </div>
  );
}
