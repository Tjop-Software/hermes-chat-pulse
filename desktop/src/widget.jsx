import { useValue } from '@hermes/plugin-sdk'
import { useEffect, useId, useRef, useState } from 'react'
import { PulseCard } from './card.jsx'
import { formatRate } from './format.js'
import { phaseOf } from './meter.js'
import { $live, $pinned, meter, useBreakdown, useFocusedChat, useUsageSeed } from './model.js'
import styles from './styles.css'
import { combineUsage, contextView } from './usage.js'

/** Re-render on a clock: fast while a turn is running or the card is pinned, slow at rest. */
function useNow(active) {
  const [now, setNow] = useState(() => Date.now())
  useEffect(() => {
    setNow(Date.now())
    const id = setInterval(() => setNow(Date.now()), active ? 250 : 2500)
    return () => clearInterval(id)
  }, [active])
  return now
}

/**
 * The Chat Pulse widget: a chip in the composer's underside strip — the context bar and percent,
 * plus the live speed while text streams — that opens the full card on hover (or on click / from
 * the keyboard, which pins it open until dismissed).
 */
export function PulseWidget() {
  const chat = useFocusedChat()
  const live = useValue($live)
  const pinned = useValue($pinned)
  const now = useNow(chat.busy || pinned)
  const rootRef = useRef(null)
  const cardId = useId()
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

  // A pinned card closes on Escape, or on a click anywhere else.
  useEffect(() => {
    if (!pinned) return undefined
    const onPointerDown = event => {
      if (rootRef.current && !rootRef.current.contains(event.target)) $pinned.set(false)
    }
    const onKeyDown = event => {
      if (event.key === 'Escape') $pinned.set(false)
    }
    document.addEventListener('pointerdown', onPointerDown, true)
    document.addEventListener('keydown', onKeyDown)
    return () => {
      document.removeEventListener('pointerdown', onPointerDown, true)
      document.removeEventListener('keydown', onKeyDown)
    }
  }, [pinned])

  const usage = combineUsage(chat.usage, seed.data)
  const view = contextView(usage, breakdown.data)
  const phase = phaseOf(live, { busy, awaiting }, now)
  const showLive = busy && live.rate > 0
  const model = live.meta.model || usage.model || chat.model || ''
  const failed = Boolean(seed.error && breakdown.error)
  const tone = view.percent === null ? 'none' : view.percent >= 92 ? 'danger' : view.percent >= 80 ? 'warn' : 'ok'
  const percent = view.percent !== null ? `${view.percent}%` : '—'
  const summary =
    view.percent !== null
      ? `Context ${view.percent}% used${showLive ? `, ${formatRate(live.rate)} tokens per second` : ''}`
      : 'Chat context not reported yet'

  return (
    <div className="cpw" ref={rootRef} data-phase={phase} data-tone={tone} data-pinned={pinned ? 'true' : 'false'}>
      <style>{styles}</style>
      <button
        type="button"
        className="cpw-trigger"
        aria-controls={cardId}
        aria-expanded={pinned}
        aria-label={`${summary}. Open the Chat Pulse card`}
        onClick={() => $pinned.set(!pinned)}
      >
        <span className="cpw-mini" aria-hidden="true">
          <i style={{ width: `${view.percent ?? 0}%` }} />
        </span>
        <span className="cpw-trigger-label">Context</span>
        <span className="cpw-trigger-pct">{percent}</span>
        {showLive ? (
          <span className="cpw-trigger-live">
            <i className="cpw-pulse" aria-hidden="true" />
            {formatRate(live.rate)} tok/s
          </span>
        ) : null}
      </button>
      <div className="cpw-card" id={cardId} role="region" aria-label="Chat Pulse details">
        <PulseCard
          live={live}
          usage={usage}
          view={view}
          breakdown={breakdown.data}
          phase={phase}
          now={now}
          busy={busy}
          model={model}
          profile={profile}
          failed={failed}
        />
      </div>
    </div>
  )
}
