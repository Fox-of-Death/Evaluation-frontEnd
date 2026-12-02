import { useState } from 'react';
import {
  CartesianGrid,
  Line,
  LineChart,
  ReferenceLine,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { getScoreLevel } from '../../utils/scoreLevel';
import { formatNumber, formatPercent, formatScore } from '../../utils/format';

// Design-token aligned palette + distinct dash patterns (colorblind-friendly)
export const LINE_PALETTE = [
  { color: '#1b365d', dash: '' },        // navy-800 solid
  { color: '#2563eb', dash: '6 3' },     // info-600 dashed
  { color: '#16a34a', dash: '2 3' },     // success-600 dotted
  { color: '#d97706', dash: '8 3 2 3' }, // warning-600 dash-dot
  { color: '#0f766e', dash: '4 2' },     // teal short-dash
  { color: '#7c3aed', dash: '10 4' },    // violet long-dash
  { color: '#dc2626', dash: '3 3 1 3' }, // danger-600 mixed
];

function CustomTooltip({ active, payload, label, mode }) {
  if (!active || !payload || payload.length === 0) return null;

  return (
    <div className="rounded-xl border border-border bg-surface-card p-3 shadow-lg text-xs">
      <p className="mb-2 font-semibold text-navy-900">{label}</p>
      <div className="space-y-1.5">
        {payload.map((entry) => {
          const val = Number(entry.value);
          const lvl = mode === 'score' ? getScoreLevel(val) : null;
          return (
            <div key={entry.dataKey} className="flex items-center justify-between gap-4">
              <span className="flex items-center gap-1.5 text-ink-secondary">
                <span
                  className="inline-block h-2.5 w-2.5 rounded-full shrink-0"
                  style={{ backgroundColor: entry.color }}
                />
                <span>{entry.name}</span>
              </span>
              <span className="font-bold text-ink whitespace-nowrap">
                {mode === 'score'
                  ? `${formatScore(val)} (${lvl.level})`
                  : mode === 'percent'
                    ? formatPercent(val)
                    : `${formatNumber(val)} คน`}
              </span>
            </div>
          );
        })}
      </div>
    </div>
  );
}

/**
 * คอมโพเนนต์กราฟเส้นกลาง (Recharts LineChart)
 * @param {{
 *   data: Array<Record<string, any>>,
 *   xKey: string,
 *   series: Array<{ key: string, label: string, color?: string, strokeDasharray?: string }>,
 *   mode?: 'score' | 'count' | 'percent',
 *   showReferenceLine?: boolean,
 *   referenceValue?: number,
 *   referenceLabel?: string,
 *   height?: number,
 *   emptyMessage?: string,
 * }} props
 */
export function ScoreLineChart({
  data = [],
  xKey = 'label',
  series = [],
  mode = 'score',
  showReferenceLine = true,
  referenceValue = 3.0,
  referenceLabel = 'เกณฑ์ 3.00',
  height = 320,
  emptyMessage = 'ยังไม่มีข้อมูลสำหรับแสดงกราฟเส้น',
}) {
  const [hiddenKeys, setHiddenKeys] = useState(() => new Set());

  function toggleSeries(key) {
    setHiddenKeys((prev) => {
      const next = new Set(prev);
      if (next.has(key)) next.delete(key);
      else next.add(key);
      return next;
    });
  }

  if (!data.length || !series.length) {
    return (
      <div className="flex h-64 items-center justify-center rounded-xl border border-dashed border-border text-sm text-ink-muted">
        {emptyMessage}
      </div>
    );
  }

  return (
    <div className="space-y-3">
      {/* Interactive Accessible Legend */}
      <div className="flex flex-wrap items-center gap-2" role="group" aria-label="ตัวกรองเส้นข้อมูลบนกราฟ">
        {series.map((s, idx) => {
          const preset = LINE_PALETTE[idx % LINE_PALETTE.length];
          const color = s.color || preset.color;
          const dash = s.strokeDasharray !== undefined ? s.strokeDasharray : preset.dash;
          const isHidden = hiddenKeys.has(s.key);

          return (
            <button
              key={s.key}
              type="button"
              onClick={() => toggleSeries(s.key)}
              aria-pressed={!isHidden}
              className={`inline-flex items-center gap-2 rounded-full border px-3 py-1 text-xs font-medium transition-all cursor-pointer ${
                isHidden
                  ? 'border-border bg-surface-muted text-ink-muted line-through opacity-60'
                  : 'border-border-strong bg-white text-ink hover:border-navy-500'
              }`}
            >
              <svg width="18" height="8" aria-hidden="true" className="shrink-0">
                <line
                  x1="0"
                  y1="4"
                  x2="18"
                  y2="4"
                  stroke={color}
                  strokeWidth="2.5"
                  strokeDasharray={dash || undefined}
                />
                <circle cx="9" cy="4" r="2.5" fill={color} />
              </svg>
              <span>{s.label}</span>
            </button>
          );
        })}
      </div>

      {/* Responsive LineChart */}
      <div style={{ width: '100%', height }}>
        <ResponsiveContainer>
          <LineChart data={data} margin={{ top: 12, right: 20, left: -8, bottom: 8 }}>
            <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" vertical={false} />
            <XAxis
              dataKey={xKey}
              tick={{ fill: '#334155', fontSize: 12 }}
              tickLine={false}
              axisLine={{ stroke: '#cbd5e1' }}
            />
            <YAxis
              domain={mode === 'score' ? [1, 5] : mode === 'percent' ? [0, 100] : ['auto', 'auto']}
              ticks={mode === 'score' ? [1, 2, 3, 4, 5] : undefined}
              tick={{ fill: '#64748b', fontSize: 12 }}
              tickLine={false}
              axisLine={false}
              tickFormatter={(v) =>
                mode === 'score'
                  ? Number(v).toFixed(0)
                  : mode === 'percent'
                    ? `${v}%`
                    : formatNumber(v)
              }
            />
            <Tooltip content={<CustomTooltip mode={mode} />} />
            {mode === 'score' && showReferenceLine && (
              <ReferenceLine
                y={referenceValue}
                stroke="#94a3b8"
                strokeDasharray="4 4"
                label={{
                  value: referenceLabel,
                  position: 'insideTopRight',
                  fill: '#64748b',
                  fontSize: 11,
                }}
              />
            )}

            {series.map((s, idx) => {
              if (hiddenKeys.has(s.key)) return null;
              const preset = LINE_PALETTE[idx % LINE_PALETTE.length];
              const color = s.color || preset.color;
              const dash = s.strokeDasharray !== undefined ? s.strokeDasharray : preset.dash;

              return (
                <Line
                  key={s.key}
                  type="monotone"
                  dataKey={s.key}
                  name={s.label}
                  stroke={color}
                  strokeWidth={idx === 0 ? 2.8 : 2.1}
                  strokeDasharray={dash || undefined}
                  dot={{ r: 4, strokeWidth: 2, fill: '#ffffff', stroke: color }}
                  activeDot={{ r: 6, fill: color, stroke: '#ffffff', strokeWidth: 2 }}
                  connectNulls
                />
              );
            })}
          </LineChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
}
