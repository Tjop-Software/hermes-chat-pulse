import { useId } from 'react'
import { clamp } from '../format.js'
import { MAX_SAMPLES, SAMPLE_MS } from '../meter.js'

const W = 320
const H = 92
const MID = 68
const TOP = 10

/**
 * The speed trace: one point per meter sample across the last MAX_SAMPLES slots, drawn like a scope
 * trace. Trailing time with no sample is drawn flat at zero, so the wave drains to a line at rest.
 */
export function Waveform({ samples, peak, now, live, label }) {
  const rawId = useId()
  const gradientId = `cpw-wave-${rawId.replace(/[^a-zA-Z0-9_-]/g, '')}`
  const scale = Math.max(peak || 0, 8)
  const t0 = now - (MAX_SAMPLES - 1) * SAMPLE_MS
  const plot = []

  for (const sample of samples) {
    if (sample.t < t0 - SAMPLE_MS / 2) continue
    const slot = (sample.t - t0) / SAMPLE_MS
    plot.push({ x: clamp((slot / (MAX_SAMPLES - 1)) * W, 0, W), tps: sample.tps })
  }

  const newest = plot.length ? plot[plot.length - 1] : null
  if (!plot.length || plot[0].x > 0.5) plot.unshift({ x: 0, tps: 0 })
  const end = plot[plot.length - 1]
  if (end.x < W - 0.5) plot.push({ x: W, tps: 0 })

  const y = tps => MID - clamp(tps / scale, 0, 1) * (MID - TOP)
  const line = plot
    .map((point, index) => `${index === 0 ? 'M' : 'L'}${point.x.toFixed(1)} ${y(point.tps).toFixed(1)}`)
    .join(' ')
  const area = `${line} L${W} ${MID} L0 ${MID} Z`

  return (
    <svg
      className="cpw-wave"
      viewBox={`0 0 ${W} ${H}`}
      preserveAspectRatio="none"
      role="img"
      aria-label={label}
      data-live={live ? 'true' : 'false'}
    >
      <defs>
        <linearGradient id={gradientId} x1="0" x2="0" y1="0" y2="1">
          <stop offset="0%" stopColor="var(--cpw-brand)" stopOpacity="0.34" />
          <stop offset="100%" stopColor="var(--cpw-brand)" stopOpacity="0.02" />
        </linearGradient>
      </defs>
      <line className="cpw-wave-grid" x1="0" x2={W} y1={TOP + (MID - TOP) / 2} y2={TOP + (MID - TOP) / 2} />
      <line className="cpw-wave-axis" x1="0" x2={W} y1={MID} y2={MID} />
      <path className="cpw-wave-area" d={area} fill={`url(#${gradientId})`} />
      <path className="cpw-wave-line" d={line} vectorEffect="non-scaling-stroke" />
      {newest && live ? <circle className="cpw-wave-head" cx={newest.x} cy={y(newest.tps)} r="2.6" /> : null}
    </svg>
  )
}
