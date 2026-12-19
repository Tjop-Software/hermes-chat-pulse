/**
 * The live meter: folds the gateway's events for the focused chat into one snapshot the pane renders.
 *
 * Pure and clock-injected (no SDK, React or DOM), so `node --test` drives it with a fake clock.
 * Event names and payload fields follow `tui_gateway/contracts/events.py`.
 */

import { turnTokens } from './usage.js'

/** Characters per token for the streamed-text estimate (a rolling figure, not a tokenizer). */
export const CHARS_PER_TOKEN = 4
/** One waveform sample every SAMPLE_MS; the pane redraws on each published snapshot. */
export const SAMPLE_MS = 250
/** Samples kept for the waveform: 16 s at SAMPLE_MS. */
export const MAX_SAMPLES = 64
/** The rolling window the live tokens-per-second figure averages over. */
export const RATE_WINDOW_MS = 2000
/** The shortest window used, so a burst of text does not read as an absurd rate. */
export const MIN_RATE_WINDOW_MS = 400
/** How long one delta keeps the phase "streaming" while the chat is busy. */
export const STREAM_HOLD_MS = 1200

/** Events that belong to a turn or carry session facts. Everything else is ignored before any work. */
const INTERESTING = new Set([
  'message.start',
  'message.delta',
  'reasoning.delta',
  'thinking.delta',
  'message.complete',
  'tool.start',
  'tool.generating',
  'tool.complete',
  'status.update',
  'session.usage',
  'session.info',
  'session.reclaimed'
])

function freshState(sessionId) {
  return {
    sessionId: sessionId ?? null,
    turn: 0,
    generation: 0,
    startedAt: null,
    firstTokenAt: null,
    lastDeltaAt: null,
    streamedChars: 0,
    reasoningChars: 0,
    /** Text chunks inside the rate window: [{ t, n }]. */
    chunks: [],
    /** Running tool calls by id: Map<string, { id, name, startedAt }>. */
    tools: new Map(),
    generating: null,
    toolCalls: 0,
    note: null,
    lastTurn: null,
    samples: [],
    turnPeak: 0,
    rate: 0,
    meta: { model: null, provider: null, effort: null }
  }
}

function pickString(value) {
  return typeof value === 'string' && value.trim() ? value.trim() : null
}

/**
 * @param {{ now?: () => number }} [options]
 */
export function createMeter({ now = () => Date.now() } = {}) {
  let state = freshState(null)
  const listeners = new Set()

  function snapshot() {
    return {
      sessionId: state.sessionId,
      turn: state.turn,
      generation: state.generation,
      startedAt: state.startedAt,
      firstTokenAt: state.firstTokenAt,
      lastDeltaAt: state.lastDeltaAt,
      streamedChars: state.streamedChars,
      reasoningChars: state.reasoningChars,
      tools: [...state.tools.values()].map(tool => ({ ...tool })),
      generating: state.generating ? { ...state.generating } : null,
      toolCalls: state.toolCalls,
      note: state.note ? { ...state.note } : null,
      lastTurn: state.lastTurn ? { ...state.lastTurn } : null,
      samples: state.samples.map(sample => ({ ...sample })),
      turnPeak: state.turnPeak,
      rate: state.rate,
      meta: { ...state.meta }
    }
  }

  function publish() {
    const next = snapshot()
    for (const listener of [...listeners]) listener(next)
  }

  function reset(sessionId) {
    state = freshState(sessionId)
  }

  function pushText(chars, reasoning, at) {
    if (!(chars > 0)) return
    state.chunks.push({ t: at, n: chars })
    state.lastDeltaAt = at
    if (state.firstTokenAt === null) state.firstTokenAt = at
    // Attached mid-turn: no message.start was seen, so the clock starts at the first chunk.
    if (state.startedAt === null) state.startedAt = at
    if (reasoning) state.reasoningChars += chars
    state.streamedChars += chars
    trimChunks(at)
  }

  function trimChunks(at) {
    const cutoff = at - RATE_WINDOW_MS
    while (state.chunks.length && state.chunks[0].t < cutoff) state.chunks.shift()
  }

  function noteText(payload) {
    const model = pickString(payload.model)
    const provider = pickString(payload.provider)
    const effort = pickString(payload.reasoning_effort)
    let changed = false
    if (model && model !== state.meta.model) {
      state.meta.model = model
      changed = true
    }
    if (provider && provider !== state.meta.provider) {
      state.meta.provider = provider
      changed = true
    }
    if (effort && effort !== state.meta.effort) {
      state.meta.effort = effort
      changed = true
    }
    return changed
  }

  /**
   * Fold one gateway event. `context.target` is the focused chat's runtime id (null for a draft);
   * `context.primary` is true while the focused chat is the primary one on its route, which is when
   * unscoped events belong to it.
   */
  function handle(event, context = {}) {
    if (!event || typeof event.type !== 'string' || !INTERESTING.has(event.type)) return false
    const target = context.target ?? null
    const sid = typeof event.session_id === 'string' ? event.session_id : ''
    if (sid) {
      if (sid !== target) return false
    } else if (!context.primary) {
      return false
    }
    const at = now()
    if (state.sessionId !== target) reset(target)

    const payload = event.payload && typeof event.payload === 'object' ? event.payload : {}
    let changed = false

    switch (event.type) {
      case 'message.start': {
        state.startedAt = at
        state.firstTokenAt = null
        state.lastDeltaAt = null
        state.streamedChars = 0
        state.reasoningChars = 0
        state.chunks = []
        state.tools.clear()
        state.generating = null
        state.toolCalls = 0
        state.turnPeak = 0
        state.note = null
        changed = true
        break
      }
      case 'message.delta': {
        const text = typeof payload.text === 'string' ? payload.text : ''
        if (text.length > 0) {
          pushText(text.length, false, at)
          changed = true
        }
        break
      }
      case 'reasoning.delta':
      case 'thinking.delta': {
        const text = typeof payload.text === 'string' ? payload.text : ''
        if (text.length > 0) {
          pushText(text.length, true, at)
          changed = true
        }
        break
      }
      case 'tool.generating': {
        const name = pickString(payload.name)
        if (name) {
          state.generating = { name, at }
          changed = true
        }
        break
      }
      case 'tool.start': {
        const id = pickString(payload.tool_id) ?? pickString(payload.id) ?? `tool-${state.toolCalls + 1}`
        const name = pickString(payload.name) ?? 'tool'
        state.tools.set(id, { id, name, startedAt: at })
        state.generating = null
        state.toolCalls += 1
        changed = true
        break
      }
      case 'tool.complete': {
        const id = pickString(payload.tool_id) ?? pickString(payload.id)
        if (id) {
          changed = state.tools.delete(id)
        } else if (state.tools.size) {
          const first = state.tools.keys().next().value
          state.tools.delete(first)
          changed = true
        }
        break
      }
      case 'status.update': {
        const kind = pickString(payload.kind) ?? ''
        const text = pickString(payload.text) ?? ''
        if (kind || text) {
          state.note = { kind, text, at }
          changed = true
        }
        break
      }
      case 'message.complete': {
        const usage = payload.usage && typeof payload.usage === 'object' ? payload.usage : {}
        const tokens = turnTokens(usage, state.streamedChars, CHARS_PER_TOKEN)
        const ms = state.startedAt !== null ? Math.max(0, at - state.startedAt) : null
        const ttftMs =
          state.startedAt !== null && state.firstTokenAt !== null
            ? Math.max(0, state.firstTokenAt - state.startedAt)
            : null
        state.lastTurn = { tokens, ms, ttftMs, toolCalls: state.toolCalls, at }
        state.turn += 1
        state.startedAt = null
        state.firstTokenAt = null
        state.lastDeltaAt = null
        state.streamedChars = 0
        state.reasoningChars = 0
        state.chunks = []
        state.tools.clear()
        state.generating = null
        state.note = null
        state.rate = 0
        changed = true
        break
      }
      case 'session.usage': {
        changed = noteText(payload)
        break
      }
      case 'session.info': {
        changed = noteText(payload)
        break
      }
      case 'session.reclaimed': {
        state.generation += 1
        changed = true
        break
      }
      default:
        break
    }

    if (changed) publish()
    return changed
  }

  /**
   * Once every SAMPLE_MS: refresh the rolling rate, record a waveform sample while there is
   * activity (or while the chat is busy, so the trace shows the gaps between calls), and publish.
   * Idle and quiet: publishes nothing, so a resting pane does no work.
   */
  function sample({ active = false } = {}) {
    const at = now()
    trimChunks(at)
    let chars = 0
    for (const chunk of state.chunks) chars += chunk.n
    let rate = 0
    if (chars > 0) {
      const first = state.chunks[0].t
      const span = Math.max(MIN_RATE_WINDOW_MS, Math.min(RATE_WINDOW_MS, at - first + SAMPLE_MS))
      rate = chars / CHARS_PER_TOKEN / (span / 1000)
    }
    const peaked = rate > 0 && rate > state.turnPeak
    if (peaked) state.turnPeak = rate
    const wasRate = state.rate
    state.rate = rate
    const record = active || rate > 0
    if (record) {
      state.samples.push({ t: at, tps: rate })
      while (state.samples.length > MAX_SAMPLES) state.samples.shift()
      publish()
      return true
    }
    if (wasRate !== 0) {
      publish()
      return true
    }
    return false
  }

  return {
    snapshot,
    handle,
    sample,
    /** Follow a focused chat change. Returns true when the session changed. */
    select(sessionId) {
      const id = sessionId ?? null
      if (state.sessionId === id) return false
      reset(id)
      publish()
      return true
    },
    subscribe(listener) {
      listeners.add(listener)
      return () => listeners.delete(listener)
    }
  }
}

/**
 * What the focused chat is doing right now: idle, waiting for the first token, thinking between
 * calls, streaming text, or running a tool. `busy` and `awaiting` come from `host.state`.
 */
export function phaseOf(snap, { busy = false, awaiting = false } = {}, nowMs = Date.now()) {
  if (!busy) return 'idle'
  if (awaiting) return 'waiting'
  if (snap.tools.length > 0) return 'tool'
  if (snap.lastDeltaAt !== null && nowMs - snap.lastDeltaAt < STREAM_HOLD_MS) return 'streaming'
  return 'thinking'
}

export function phaseLabel(phase, snap) {
  switch (phase) {
    case 'waiting':
      return 'Waiting for model'
    case 'thinking':
      return 'Thinking'
    case 'streaming':
      return 'Streaming'
    case 'tool': {
      const [first, ...rest] = snap.tools
      if (!first) return 'Running a tool'
      return rest.length ? `Running ${first.name} +${rest.length}` : `Running ${first.name}`
    }
    default:
      return 'Idle'
  }
}
