import { compactNumber, useValue } from '@hermes/plugin-sdk'
import { useEffect, useState } from 'react'
import { Fact, PhaseBadge, Row, SectionHead } from './components/primitives.jsx'
import { Waveform } from './components/waveform.jsx'
import {
  exactCount,
  finite,
  formatDuration,
  formatRate,
  formatSeconds,
  formatShare,
  formatTimer,
  formatUsd,
  positive
} from './format.js'
import { phaseLabel, phaseOf } from './meter.js'
import { $live, meter, useBreakdown, useFocusedChat, useUsageSeed } from './model.js'
import {
  cacheWarmth,
  combineUsage,
  contextView,
  partitionBreakdown,
  planView,
  resetLabel,
  sourceLabel
} from './usage.js'

/** Re-render on a clock: fast while a turn is running (timer, streaming decay), slow at rest. */
function useNow(active) {
  const [now, setNow] = useState(() => Date.now())
  useEffect(() => {
    setNow(Date.now())
    const id = setInterval(() => setNow(Date.now()), active ? 250 : 2500)
    return () => clearInterval(id)
  }, [active])
  return now
}

export function PulsePane() {
  const chat = useFocusedChat()
  const live = useValue($live)
  const now = useNow(chat.busy)
  const { sessionId, profile, busy, awaiting } = chat

  useEffect(() => {
    meter.select(sessionId)
  }, [sessionId])

  const seed = useUsageSeed(sessionId, profile)
  const breakdown = useBreakdown({
    sessionId,
    profile,
    turn: live.turn,
    generation: live.generation,
    compressions: chat.usage?.compressions,
    busy
  })

  useEffect(() => {
    if (seed.error) console.warn('[chat-pulse] session.usage failed', seed.error)
  }, [seed.error])
  useEffect(() => {
    if (breakdown.error) console.warn('[chat-pulse] session.context_breakdown failed', breakdown.error)
  }, [breakdown.error])

  const usage = combineUsage(chat.usage, seed.data)
  const view = contextView(usage, breakdown.data)
  const phase = phaseOf(live, { busy, awaiting }, now)
  const showLive = busy && live.rate > 0
  const model = live.meta.model || usage.model || chat.model || ''
  const failed = Boolean(seed.error && breakdown.error)

  return (
    <div className="cp" data-phase={phase}>
      <header className="cp-top">
        <div className="cp-brandrow">
          <span className="cp-logo" aria-hidden="true">
            <svg viewBox="0 0 24 14" width="24" height="14" focusable="false">
              <path
                d="M1 7h4l2.1-5 3.3 10 2.6-7.5L15.5 7H23"
                fill="none"
                stroke="currentColor"
                strokeWidth="1.8"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            </svg>
          </span>
          <h1 className="cp-title">Chat Pulse</h1>
          <PhaseBadge phase={phase} label={phaseLabel(phase, live)} />
        </div>
        <div className="cp-ident">
          <span className="cp-model" title={model}>
            {model || 'no model'}
          </span>
          {live.meta.provider ? (
            <span className="cp-tag" title="Provider">
              {live.meta.provider}
            </span>
          ) : null}
          {profile ? (
            <span className="cp-tag" title="Agent (profile)">
              @{profile}
            </span>
          ) : null}
          {live.meta.effort ? (
            <span className="cp-tag" title="Reasoning effort">
              {live.meta.effort}
            </span>
          ) : null}
        </div>
      </header>

      <div className="cp-body">
        {!sessionId ? <p className="cp-hint">Start or open a chat. The pulse follows the chat you are in.</p> : null}
        <SignalSection live={live} usage={usage} now={now} showLive={showLive} />
        <ContextSection view={view} breakdown={breakdown.data} compressions={usage.compressions} />
        <FlowSection usage={usage} />
        <NowSection live={live} usage={usage} phase={phase} now={now} busy={busy} />
      </div>

      <footer className="cp-foot">
        <span>gateway live feed</span>
        <span>{failed ? 'some figures unavailable' : 'read-only'}</span>
      </footer>
    </div>
  )
}

function SignalSection({ live, usage, now, showLive }) {
  const avg = positive(usage.avg_tps)
  const headline = showLive ? live.rate : avg
  const last = live.lastTurn
  return (
    <section className="cp-sec cp-signal">
      <Waveform
        samples={live.samples}
        peak={live.turnPeak}
        now={now}
        live={showLive}
        label={`Generation speed ${formatRate(headline)} tokens per second ${showLive ? 'right now' : 'on average'}`}
      />
      <div className="cp-speed">
        <span className="cp-speed-val">{formatRate(headline)}</span>
        <span className="cp-speed-unit">{showLive ? 'tok/s live' : 'tok/s avg'}</span>
      </div>
      <dl className="cp-signal-facts">
        <div>
          <dt>peak</dt>
          <dd>{formatRate(live.turnPeak)}</dd>
        </div>
        <div>
          <dt>avg</dt>
          <dd>{formatRate(avg)}</dd>
        </div>
        <div>
          <dt>last turn</dt>
          <dd>{last ? `${compactNumber(last.tokens)} tok` : '—'}</dd>
        </div>
        <div>
          <dt>took</dt>
          <dd>{last && last.ms !== null ? formatDuration(last.ms) : '—'}</dd>
        </div>
        <div>
          <dt>first token</dt>
          <dd>{last && last.ttftMs !== null ? formatSeconds(last.ttftMs / 1000) : '—'}</dd>
        </div>
      </dl>
    </section>
  )
}

function ContextSection({ view, breakdown, compressions }) {
  const parts = partitionBreakdown(breakdown, view.percent ?? 0)
  const tone = view.percent === null ? 'none' : view.percent >= 92 ? 'danger' : view.percent >= 80 ? 'warn' : 'ok'
  const segments = parts.segments.length
    ? parts.segments
    : view.percent
      ? [{ id: 'fill', color: 'var(--cp-brand-ink)', points: view.percent }]
      : []
  const compact = finite(compressions)
  return (
    <section className="cp-sec cp-context" data-tone={tone}>
      <SectionHead
        channel="CH 01"
        title="Context"
        right={<span className="cp-pct">{view.percent !== null ? `${view.percent}%` : '—'}</span>}
      />
      <div
        className={`cp-gauge${view.estimated ? ' is-estimated' : ''}`}
        role="img"
        aria-label={
          view.has
            ? `Context window ${view.percent}% full, ${compactNumber(view.used)} of ${compactNumber(view.max)} tokens`
            : 'Context window not reported yet'
        }
      >
        <div className="cp-gauge-track">
          {segments.map((segment, index) => (
            <i
              key={`${segment.id}-${index}`}
              className="cp-gauge-seg"
              style={{ width: `${segment.points}%`, background: segment.color }}
            />
          ))}
        </div>
      </div>
      {view.has ? (
        <div className="cp-gauge-meta">
          <span title={`${exactCount(view.used)} of ${exactCount(view.max)} tokens`}>
            <b>{compactNumber(view.used)}</b> / {compactNumber(view.max)} tokens
          </span>
          <span>{compactNumber(view.free)} free</span>
        </div>
      ) : (
        <div className="cp-gauge-meta">
          <span>window not reported yet</span>
        </div>
      )}
      {parts.rows.length ? (
        <ul className="cp-legend">
          {parts.rows.map(row => (
            <li key={row.id}>
              <i className="cp-legend-dot" style={{ background: row.color }} aria-hidden="true" />
              <span className="cp-legend-name" title={row.label}>
                {row.label}
              </span>
              <b>{compactNumber(row.tokens)}</b>
              <em>{formatShare(row.points)}</em>
            </li>
          ))}
          {parts.rest ? (
            <li
              className="cp-legend-rest"
              title={parts.rest.rows.map(row => `${row.label} ${compactNumber(row.tokens)}`).join(' · ')}
            >
              <i className="cp-legend-dot is-rest" aria-hidden="true" />
              <span className="cp-legend-name">+{parts.rest.count} more</span>
              <b>{compactNumber(parts.rest.tokens)}</b>
              <em>{formatShare(parts.rest.points)}</em>
            </li>
          ) : null}
        </ul>
      ) : null}
      <div className="cp-chips">
        {view.has ? <span className="cp-chip">{view.estimated ? '~ estimated' : 'measured'}</span> : null}
        {view.source ? <span className="cp-chip">{sourceLabel(view.source)}</span> : null}
        {compact !== null && compressions >= 0 ? (
          <span className="cp-chip" title="Context compressions in this chat">
            {compressions} compaction{compressions === 1 ? '' : 's'}
          </span>
        ) : null}
      </div>
    </section>
  )
}

function FlowSection({ usage }) {
  const cache = finite(usage.cache_hit_pct)
  const calls = finite(usage.calls) ?? 0
  const cost = positive(usage.cost_usd)
  const perCall = cost !== null && calls > 0 ? cost / calls : null
  const tok = value => (positive(value) !== null ? compactNumber(value) : '—')
  return (
    <section className="cp-sec cp-flow">
      <SectionHead
        channel="CH 02"
        title="Throughput"
        right={
          calls > 0 ? (
            <span className="cp-calls">
              {calls} call{calls === 1 ? '' : 's'}
            </span>
          ) : null
        }
      />
      <dl className="cp-facts">
        <Fact label="Input" value={tok(usage.input)} hint={`${exactCount(usage.input)} input tokens this chat`} />
        <Fact label="Output" value={tok(usage.output)} hint={`${exactCount(usage.output)} output tokens this chat`} />
        <Fact
          label="Reasoning"
          value={tok(usage.reasoning)}
          hint={
            positive(usage.reasoning) !== null
              ? `${exactCount(usage.reasoning)} reasoning tokens`
              : 'No reasoning tokens reported'
          }
        />
        <Fact
          label="Cache hit"
          value={cache !== null ? `${Math.round(cache)}%` : '—'}
          meter={cache}
          hint={
            cache !== null
              ? `${Math.round(cache)}% of prompt tokens were served from the prompt cache`
              : 'The provider reports no cache reads for this chat'
          }
        />
        <Fact label="Total" value={tok(usage.total)} hint={`${exactCount(usage.total)} tokens this chat`} />
        <Fact label="Calls" value={calls > 0 ? String(calls) : '—'} hint="API calls this chat" />
        <Fact label="Latency" value={formatSeconds(usage.avg_latency_s)} hint="Average API call latency" />
        <Fact
          label="Cost"
          value={formatUsd(usage.cost_usd)}
          hint={perCall !== null ? `${formatUsd(perCall)} per call` : 'Reported cost for this chat'}
        />
      </dl>
    </section>
  )
}

function NowSection({ live, usage, phase, now, busy }) {
  const warmth = cacheWarmth(usage.cache_warm_until, now)
  const plan = planView(usage.plan_gauge, now)
  const subagents = positive(usage.active_subagents)
  const timer = busy && live.startedAt !== null ? formatTimer(now - live.startedAt) : null
  const rows = [{ label: 'State', value: phaseLabel(phase, live) }]
  if (live.tools.length) {
    const names = live.tools.map(tool => tool.name)
    rows.push({ label: 'Tool', value: names.join(', '), hint: names.join(', ') })
  } else if (live.generating) {
    rows.push({ label: 'Preparing', value: live.generating.name, hint: 'The model is writing a tool call' })
  }
  if (live.note && live.note.text && (busy || now - live.note.at < 20_000)) {
    rows.push({ label: live.note.kind || 'Status', value: live.note.text, hint: live.note.text })
  }
  rows.push({
    label: 'Tool calls',
    value: busy
      ? String(live.toolCalls)
      : live.lastTurn && live.lastTurn.toolCalls !== undefined
        ? String(live.lastTurn.toolCalls)
        : '—',
    hint: busy ? 'This turn' : 'Last turn'
  })
  if (subagents !== null) rows.push({ label: 'Subagents', value: String(subagents), hint: 'Running delegated agents' })
  if (warmth) rows.push({ label: 'Prompt cache', value: warmth.label, hint: 'When the cached prompt prefix goes cold' })

  return (
    <section className="cp-sec cp-now">
      <SectionHead
        channel="CH 03"
        title="Now"
        right={
          timer ? (
            <span className="cp-timer" title="Elapsed on this turn">
              {timer}
            </span>
          ) : null
        }
      />
      <dl className="cp-rows">
        {rows.map((row, index) => (
          <Row key={`${row.label}-${index}`} label={row.label} value={row.value} hint={row.hint} />
        ))}
      </dl>
      {plan ? (
        <div className="cp-plan">
          <div className="cp-plan-head">
            <span className="cp-plan-label" title={plan.id}>
              {plan.label}
            </span>
            <span className="cp-plan-val">{Math.round(plan.percent)}%</span>
          </div>
          <span className="cp-plan-bar" aria-hidden="true">
            <i style={{ width: `${plan.percent}%` }} />
          </span>
          <span className="cp-plan-foot">
            {plan.resetsAtMs !== null ? resetLabel(plan.resetsAtMs, now) : 'plan allowance'}
          </span>
        </div>
      ) : null}
    </section>
  )
}
