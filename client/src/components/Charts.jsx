import { useState } from 'react';

const shortDate = (d) => new Date(`${d}T00:00:00`).toLocaleDateString('en-US', { month: 'short', day: 'numeric' });

/** Smooth area chart for time series. data: [{ date, value }] */
export function AreaChart({ data, height = 220, color = 'var(--brand)', label = 'Value', id = 'area' }) {
  const [hover, setHover] = useState(null);
  const W = 640;
  const H = height;
  const pad = { l: 36, r: 12, t: 16, b: 28 };
  const max = Math.max(4, ...data.map((d) => d.value));
  const niceMax = Math.ceil(max / 4) * 4;
  const x = (i) => pad.l + (i * (W - pad.l - pad.r)) / Math.max(1, data.length - 1);
  const y = (v) => pad.t + (H - pad.t - pad.b) * (1 - v / niceMax);
  const pts = data.map((d, i) => [x(i), y(d.value)]);
  const path = pts.reduce((acc, [px, py], i) => {
    if (i === 0) return `M${px},${py}`;
    const [qx, qy] = pts[i - 1];
    const cx = (qx + px) / 2;
    return `${acc} C${cx},${qy} ${cx},${py} ${px},${py}`;
  }, '');
  const area = `${path} L${x(data.length - 1)},${H - pad.b} L${x(0)},${H - pad.b} Z`;
  const ticks = [0, 0.25, 0.5, 0.75, 1].map((t) => Math.round(niceMax * t));
  const every = Math.ceil(data.length / 6);

  return (
    <div className="chart">
      <svg viewBox={`0 0 ${W} ${H}`} preserveAspectRatio="none" onMouseLeave={() => setHover(null)}>
        <defs>
          <linearGradient id={`grad-${id}`} x1="0" x2="0" y1="0" y2="1">
            <stop offset="0%" stopColor={color} stopOpacity="0.28" />
            <stop offset="100%" stopColor={color} stopOpacity="0" />
          </linearGradient>
        </defs>
        {ticks.map((t) => (
          <g key={t}>
            <line x1={pad.l} x2={W - pad.r} y1={y(t)} y2={y(t)} className="grid-line" />
            <text x={pad.l - 8} y={y(t) + 4} textAnchor="end" className="axis-text">{t}</text>
          </g>
        ))}
        {data.map((d, i) => i % every === 0 && (
          <text key={d.date} x={x(i)} y={H - 8} textAnchor="middle" className="axis-text">{shortDate(d.date)}</text>
        ))}
        <path d={area} fill={`url(#grad-${id})`} />
        <path d={path} fill="none" stroke={color} strokeWidth="2.5" strokeLinecap="round" />
        {data.map((d, i) => (
          <rect key={i} x={x(i) - (W / data.length) / 2} y={pad.t} width={W / data.length} height={H - pad.t - pad.b} fill="transparent" onMouseEnter={() => setHover(i)} />
        ))}
        {hover !== null && (
          <g>
            <line x1={x(hover)} x2={x(hover)} y1={pad.t} y2={H - pad.b} className="hover-line" />
            <circle cx={x(hover)} cy={y(data[hover].value)} r="5" fill={color} stroke="var(--surface)" strokeWidth="2" />
          </g>
        )}
      </svg>
      {hover !== null && (
        <div className="chart-tip" style={{ left: `${(x(hover) / W) * 100}%` }}>
          <b>{data[hover].value}</b> {label}<br /><span>{shortDate(data[hover].date)}</span>
        </div>
      )}
    </div>
  );
}

/** Vertical bar chart. data: [{ label, value }] */
export function BarChart({ data, height = 200, color = 'var(--brand)', format = (v) => v }) {
  const max = Math.max(1, ...data.map((d) => d.value));
  return (
    <div className="bars" style={{ height }}>
      {data.map((d) => (
        <div className="bar-col" key={d.label} title={`${d.label}: ${format(d.value)}`}>
          <div className="bar-value">{format(d.value)}</div>
          <div className="bar-track">
            <div className="bar" style={{ height: `${(d.value / max) * 100}%`, background: d.color || color }} />
          </div>
          <div className="bar-label">{d.label}</div>
        </div>
      ))}
    </div>
  );
}

/** Horizontal bars, good for rankings. */
export function HBarChart({ data, format = (v) => v }) {
  const max = Math.max(1, ...data.map((d) => d.value));
  return (
    <div className="hbars">
      {data.map((d) => (
        <div className="hbar-row" key={d.label}>
          <div className="hbar-label">{d.label}</div>
          <div className="hbar-track"><div className="hbar" style={{ width: `${(d.value / max) * 100}%` }} /></div>
          <div className="hbar-value">{format(d.value)}</div>
        </div>
      ))}
    </div>
  );
}

/** Donut chart. data: [{ label, value, color }] */
export function Donut({ data, size = 170, stroke = 26, center }) {
  const total = data.reduce((s, d) => s + d.value, 0) || 1;
  const r = (size - stroke) / 2;
  const c = 2 * Math.PI * r;
  let offset = 0;
  return (
    <div className="donut-wrap">
      <div className="donut" style={{ width: size, height: size }}>
        <svg width={size} height={size}>
          <circle cx={size / 2} cy={size / 2} r={r} fill="none" strokeWidth={stroke} className="ring-track" />
          {data.map((d) => {
            const len = (d.value / total) * c;
            const el = (
              <circle key={d.label} cx={size / 2} cy={size / 2} r={r} fill="none" stroke={d.color} strokeWidth={stroke}
                strokeDasharray={`${len} ${c - len}`} strokeDashoffset={-offset} transform={`rotate(-90 ${size / 2} ${size / 2})`} />
            );
            offset += len;
            return el;
          })}
        </svg>
        <div className="ring-center">{center}</div>
      </div>
      <ul className="legend">
        {data.map((d) => (
          <li key={d.label}><i style={{ background: d.color }} />{d.label}<b>{d.value}</b></li>
        ))}
      </ul>
    </div>
  );
}
