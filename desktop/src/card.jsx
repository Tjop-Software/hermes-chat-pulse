import { compactNumber } from '@hermes/plugin-sdk'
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
import { phaseLabel } from './meter.js'
import { cacheWarmth, partitionBreakdown, planView, resetLabel, sourceLabel } from './usage.js'

const SHORT_PHASE = { idle: 'Idle', waiting: 'Waiting', thinking: 'Thinking', streaming: 'Live', tool: 'Tool' }

/**
 * The hover card: led by the context window (its use, the segmented bar and the category rows), then
 * the model line, the speed trace, the token counters and what the agent is doing now.
 */
export function PulseCard({ live, usage, view, breakdown, phase, now, busy, model, profile, failed }) {
  const parts = partitionBreakdown(breakdown, view.percent ?? 0, 6)
  const tone = view.percent === null ? 'none' : view.percent >= 92 ? 'danger' : view.percent >= 80 ? 'warn' : 'ok'
  const segments = parts.segments.length
    ? parts.segments
    : view.percent
      ? [{ id: 'fill', color: 'var(--cpw-brand)', points: view.percent }]
      : []
  const compactions = finite(usage.compressions)

  const avg = positive(usage.avg_tps)
  const showLive = busy && live.rate > 0
  const headline = showLive ? live.rate : avg
  const last = live.lastTurn

  const cache = finite(usage.cache_hit_pct)
  const calls = finite(usage.calls) ?? 0
  const cost = positive(usage.cost_usd)
  const perCall = cost !== null && calls > 0 ? cost / calls : null
  const tok = value => (positive(value) !== null ? compactNumber(value) : '—')

  const warmth = cacheWarmth(usage.cache_warm_until, now)
  const plan = planView(usage.plan_gauge, now)
  const subagents = positive(usage.active_subagents)
  const timer = busy && live.startedAt !== null ? formatTimer(now - live.startedAt) : null
  const toolNames = live.tools.map(tool => tool.name)
  const note = live.note && live.note.text && (busy || now - live.note.at < 20_000) ? live.note : null
  const nowLine = timer ? `${phaseLabel(phase, live)} · ${timer}` : phaseLabel(phase, live)
  const idleTools = !busy && last && last.toolCalls > 0 ? last.toolCalls : null
  const showNow = Boolean(
    busy || live.tools.length || live.generating || note || idleTools !== null || subagents !== null || warmth || plan
  )

  return (
    <div className="cpw-surface">
      <header className="cpw-head">
        <h2 className="cpw-h">Context</h2>
        <span className="cpw-phase" data-phase={phase}>
          <i className="cpw-live-dot" aria-hidden="true" />
          {SHORT_PHASE[phase] ?? 'Idle'}
        </span>
      </header>

      <div className="cpw-used">
        <span className="cpw-used-pct" data-tone={tone}>
          {view.percent !== null ? (
            <>
              <b>{view.percent}%</b> used
            </>
          ) : (
            'Context window'
          )}
        </span>
        <span className="cpw-used-of">
          {view.has ? `${compactNumber(view.used)} / ${compactNumber(view.max)}` : 'not reported yet'}
        </span>
      </div>

      <div
        className={`cpw-bar${view.estimated ? ' is-estimated' : ''}`}
        role="img"
        aria-label={
          view.has
            ? `Context window ${view.percent}% full, ${compactNumber(view.used)} of ${compactNumber(view.max)} tokens`
            : 'Context window not reported yet'
        }
      >
        <div className="cpw-bar-track">
          {segments.map((segment, index) => (
            <i key={`${segment.id}-${index}`} style={{ width: `${segment.points}%`, background: segment.color }} />
          ))}
        </div>
      </div>

      {parts.rows.length ? (
        <ul className="cpw-cats">
          {parts.rows.map(row => (
            <li key={row.id}>
              <i className="cpw-pip" style={{ background: row.color }} aria-hidden="true" />
              <span className="cpw-cat-name" title={row.label}>
                {row.label}
              </span>
              <span className="cpw-cat-tok" title={`${exactCount(row.tokens)} tokens`}>
                {compactNumber(row.tokens)}
              </span>
              <span className="cpw-cat-pct">{formatShare(row.points)}</span>
            </li>
          ))}
          {parts.rest ? (
            <li
              className="cpw-cats-more"
              title={parts.rest.rows.map(row => `${row.label} ${compactNumber(row.tokens)}`).join(' · ')}
            >
              <i className="cpw-pip is-rest" aria-hidden="true" />
              <span className="cpw-cat-name">+{parts.rest.count} more</span>
              <span className="cpw-cat-tok">{compactNumber(parts.rest.tokens)}</span>
              <span className="cpw-cat-pct">{formatShare(parts.rest.points)}</span>
            </li>
          ) : null}
        </ul>
      ) : null}

      <div className="cpw-meta">
        <span>{view.has ? `${compactNumber(view.free)} free` : ''}</span>
        <span className="cpw-meta-tags">
          {view.has ? <span>{view.estimated ? '~ estimated' : 'measured'}</span> : null}
          {view.source ? <span>{sourceLabel(view.source)}</span> : null}
          {compactions !== null && usage.compressions >= 0 ? (
            <span>
              {usage.compressions} compaction{usage.compressions === 1 ? '' : 's'}
            </span>
          ) : null}
        </span>
      </div>

      <hr className="cpw-rule" />

      <div className="cpw-ident">
        <span className="cpw-model" title={model}>
          {model || 'no model'}
        </span>
        {live.meta.provider ? <span className="cpw-tag">{live.meta.provider}</span> : null}
        {profile ? <span className="cpw-tag">@{profile}</span> : null}
        {live.meta.effort ? <span className="cpw-tag">{live.meta.effort}</span> : null}
      </div>

      <section className="cpw-block">
        <header className="cpw-head">
          <h2 className="cpw-h">Speed</h2>
          <span className="cpw-note">
            avg {formatRate(avg)} · peak {formatRate(live.turnPeak)}
          </span>
        </header>
        <div className="cpw-speed">
          <span className="cpw-speed-val" data-live={showLive ? 'true' : 'false'}>
            {formatRate(headline)}
          </span>
          <span className="cpw-speed-unit">{showLive ? 'tok/s live' : 'tok/s avg'}</span>
        </div>
        <Waveform
          samples={live.samples}
          peak={live.turnPeak}
          now={now}
          live={showLive}
          label={`Generation speed ${formatRate(headline)} tokens per second ${showLive ? 'right now' : 'on average'}`}
        />
        <div className="cpw-speed-foot">
          <span>
            {last && last.ms !== null
              ? `Last turn ${compactNumber(last.tokens)} tok in ${formatDuration(last.ms)}`
              : 'No completed turn yet'}
          </span>
          {last && last.ttftMs !== null ? <span>first token {formatSeconds(last.ttftMs / 1000)}</span> : null}
        </div>
      </section>

      <section className="cpw-block">
        <header className="cpw-head">
          <h2 className="cpw-h">Tokens</h2>
          <span className="cpw-note">
            {calls > 0
              ? `${calls} call${calls === 1 ? '' : 's'}${positive(usage.total) !== null ? ` · ${compactNumber(usage.total)} total` : ''}`
              : ''}
          </span>
        </header>
        <dl className="cpw-facts">
          <div>
            <dt>Input</dt>
            <dd title={`${exactCount(usage.input)} input tokens this chat`}>{tok(usage.input)}</dd>
          </div>
          <div>
            <dt>Output</dt>
            <dd title={`${exactCount(usage.output)} output tokens this chat`}>{tok(usage.output)}</dd>
          </div>
          <div>
            <dt>Reasoning</dt>
            <dd
              title={
                positive(usage.reasoning) !== null
                  ? `${exactCount(usage.reasoning)} reasoning tokens`
                  : 'No reasoning tokens reported'
              }
            >
              {tok(usage.reasoning)}
            </dd>
          </div>
          <div>
            <dt>Cache hit</dt>
            <dd
              title={
                cache !== null
                  ? `${Math.round(cache)}% of prompt tokens came from the prompt cache`
                  : 'The provider reports no cache reads for this chat'
              }
            >
              {cache !== null ? `${Math.round(cache)}%` : '—'}
              {cache !== null ? (
                <span className="cpw-mini" aria-hidden="true">
                  <i style={{ width: `${Math.min(100, Math.max(0, cache))}%` }} />
                </span>
              ) : null}
            </dd>
          </div>
          <div>
            <dt>Latency</dt>
            <dd title="Average API call latency">{formatSeconds(usage.avg_latency_s)}</dd>
          </div>
          <div>
            <dt>Cost</dt>
            <dd title={perCall !== null ? `${formatUsd(perCall)} per call` : 'Reported cost for this chat'}>
              {formatUsd(usage.cost_usd)}
            </dd>
          </div>
        </dl>
      </section>

      {showNow ? (
        <section className="cpw-block">
          <header className="cpw-head">
            <h2 className="cpw-h">Now</h2>
            <span className={timer ? 'cpw-timer' : 'cpw-note'}>{nowLine}</span>
          </header>
          <dl className="cpw-rows">
            {live.tools.length ? (
              <div>
                <dt>Tool</dt>
                <dd title={toolNames.join(', ')}>{toolNames.join(', ')}</dd>
              </div>
            ) : live.generating ? (
              <div>
                <dt>Preparing</dt>
                <dd title="The model is writing a tool call">{live.generating.name}</dd>
              </div>
            ) : null}
            {note ? (
              <div>
                <dt>{note.kind || 'Status'}</dt>
                <dd title={note.text}>{note.text}</dd>
              </div>
            ) : null}
            {busy || idleTools !== null ? (
              <div>
                <dt>Tool calls</dt>
                <dd title={busy ? 'This turn' : 'Last turn'}>{busy ? live.toolCalls : idleTools}</dd>
              </div>
            ) : null}
            {subagents !== null ? (
              <div>
                <dt>Subagents</dt>
                <dd title="Running delegated agents">{subagents}</dd>
              </div>
            ) : null}
            {warmth ? (
              <div>
                <dt>Prompt cache</dt>
                <dd title="When the cached prompt prefix goes cold">{warmth.label}</dd>
              </div>
            ) : null}
          </dl>
          {plan ? (
            <div className="cpw-plan">
              <div className="cpw-plan-head">
                <span className="cpw-plan-label" title={plan.id}>
                  {plan.label}
                </span>
                <span className="cpw-plan-val">{Math.round(plan.percent)}%</span>
              </div>
              <span className="cpw-plan-bar" aria-hidden="true">
                <i style={{ width: `${plan.percent}%` }} />
              </span>
              <span className="cpw-plan-foot">
                {plan.resetsAtMs !== null ? resetLabel(plan.resetsAtMs, now) : 'plan allowance'}
              </span>
            </div>
          ) : null}
        </section>
      ) : null}

      <footer className="cpw-foot">
        <span>gateway live feed</span>
        <span>{failed ? 'some figures unavailable' : 'read-only'}</span>
      </footer>
    </div>
  )
}
