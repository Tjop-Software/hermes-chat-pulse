import { clamp } from '../format.js'

export function SectionHead({ channel, title, right }) {
  return (
    <header className="cp-sec-head">
      <span className="cp-ch">{channel}</span>
      <h2 className="cp-sec-title">{title}</h2>
      <span className="cp-sec-rule" aria-hidden="true" />
      {right !== undefined && right !== null ? <span className="cp-sec-right">{right}</span> : null}
    </header>
  )
}

const SHORT_PHASE = {
  idle: 'Idle',
  waiting: 'Waiting',
  thinking: 'Thinking',
  streaming: 'Live',
  tool: 'Tool'
}

export function PhaseBadge({ phase, label }) {
  return (
    <span className={`cp-phase is-${phase}`} title={label}>
      <i className="cp-dot" aria-hidden="true" />
      <span>{SHORT_PHASE[phase] ?? 'Idle'}</span>
    </span>
  )
}

export function Fact({ label, value, hint, meter }) {
  return (
    <div className="cp-fact">
      <dt>{label}</dt>
      <dd title={hint}>
        <span className="cp-fact-val">{value}</span>
        {meter !== undefined && meter !== null ? (
          <span className="cp-mini" aria-hidden="true">
            <i style={{ width: `${clamp(meter, 0, 100)}%` }} />
          </span>
        ) : null}
      </dd>
    </div>
  )
}

export function Row({ label, value, hint }) {
  return (
    <div className="cp-row" title={hint}>
      <dt>{label}</dt>
      <dd>{value}</dd>
    </div>
  )
}
