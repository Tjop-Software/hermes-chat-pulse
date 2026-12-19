import assert from 'node:assert/strict'
import test from 'node:test'

import {
  MAX_SAMPLES,
  RATE_WINDOW_MS,
  SAMPLE_MS,
  STREAM_HOLD_MS,
  createMeter,
  phaseLabel,
  phaseOf
} from '../desktop/src/meter.js'

function clock(start = 1_000_000) {
  let t = start
  return {
    now: () => t,
    advance(ms) {
      t += ms
    }
  }
}

const ev = (type, payload = {}, session_id = 's1') => ({ type, session_id, payload })
const ctx = { target: 's1', primary: true }
const close = (actual, expected) => assert.ok(Math.abs(actual - expected) < 1e-6, `${actual} ≉ ${expected}`)

test('ignores another chat, unscoped events on a non-primary route, and unknown types', () => {
  const c = clock()
  const m = createMeter({ now: c.now })
  m.select('s1')
  assert.equal(m.handle(ev('message.delta', { text: 'hello' }, 's2'), ctx), false)
  assert.equal(m.handle(ev('message.delta', { text: 'hello' }, ''), { target: 's1', primary: false }), false)
  assert.equal(m.handle(ev('heartbeat', { text: 'x' }), ctx), false)
  assert.equal(m.snapshot().streamedChars, 0)
})

test('a draft chat (no runtime id yet) follows unscoped events while it is primary', () => {
  const c = clock()
  const m = createMeter({ now: c.now })
  m.handle(ev('message.start', {}, ''), { target: null, primary: true })
  m.handle(ev('message.delta', { text: 'abcd' }, ''), { target: null, primary: true })
  assert.equal(m.snapshot().streamedChars, 4)
  assert.equal(m.snapshot().sessionId, null)
})

test('folds deltas into a rolling tokens-per-second figure', () => {
  const c = clock()
  const m = createMeter({ now: c.now })
  m.select('s1')
  m.handle(ev('message.start'), ctx)
  c.advance(1000)
  m.handle(ev('message.delta', { text: 'x'.repeat(400) }), ctx)
  // 400 chars → 100 tokens over the 400 ms floor window.
  m.sample({ active: true })
  close(m.snapshot().rate, 250)
  close(m.snapshot().turnPeak, 250)

  c.advance(1000)
  m.handle(ev('message.delta', { text: 'x'.repeat(200) }), ctx)
  m.sample({ active: true })
  // 600 chars → 150 tokens over 1.25 s.
  close(m.snapshot().rate, 120)

  c.advance(RATE_WINDOW_MS + 1)
  assert.equal(m.sample({ active: true }), true)
  assert.equal(m.snapshot().rate, 0)
  assert.equal(m.snapshot().turnPeak, 250)
})

test('sample stays quiet when idle with no rate, and records gaps only while busy', () => {
  const c = clock()
  const m = createMeter({ now: c.now })
  m.select('s1')
  assert.equal(m.sample({ active: false }), false)
  assert.equal(m.snapshot().samples.length, 0)
  assert.equal(m.sample({ active: true }), true)
  assert.equal(m.snapshot().samples.length, 1)
  assert.equal(m.snapshot().samples[0].tps, 0)
})

test('waveform keeps the last MAX_SAMPLES readings', () => {
  const c = clock()
  const m = createMeter({ now: c.now })
  m.select('s1')
  for (let i = 0; i < MAX_SAMPLES + 15; i += 1) {
    c.advance(SAMPLE_MS)
    m.sample({ active: true })
  }
  const samples = m.snapshot().samples
  assert.equal(samples.length, MAX_SAMPLES)
  assert.equal(samples[samples.length - 1].t - samples[0].t, (MAX_SAMPLES - 1) * SAMPLE_MS)
})

test('tracks concurrent tool calls by id and counts them for the turn', () => {
  const c = clock()
  const m = createMeter({ now: c.now })
  m.select('s1')
  m.handle(ev('message.start'), ctx)
  m.handle(ev('tool.start', { tool_id: 't1', name: 'terminal' }), ctx)
  m.handle(ev('tool.start', { tool_id: 't2', name: 'read_file' }), ctx)
  assert.deepEqual(
    m.snapshot().tools.map(tool => tool.name),
    ['terminal', 'read_file']
  )
  assert.equal(m.snapshot().toolCalls, 2)
  assert.equal(m.handle(ev('tool.complete', { tool_id: 'nope' }), ctx), false)
  assert.equal(m.handle(ev('tool.complete', { tool_id: 't1' }), ctx), true)
  assert.deepEqual(
    m.snapshot().tools.map(tool => tool.id),
    ['t2']
  )
  assert.equal(phaseLabel('tool', m.snapshot()), 'Running read_file')
  m.handle(ev('tool.start', { tool_id: 't3', name: 'grep' }), ctx)
  assert.equal(phaseLabel('tool', m.snapshot()), 'Running read_file +1')
})

test('tool.generating shows the call being written until the call starts', () => {
  const c = clock()
  const m = createMeter({ now: c.now })
  m.select('s1')
  m.handle(ev('message.start'), ctx)
  m.handle(ev('tool.generating', { name: 'search' }), ctx)
  assert.equal(m.snapshot().generating.name, 'search')
  m.handle(ev('tool.start', { tool_id: 't1', name: 'search' }), ctx)
  assert.equal(m.snapshot().generating, null)
})

test('message.complete records the last turn from usage and resets the turn', () => {
  const c = clock()
  const m = createMeter({ now: c.now })
  m.select('s1')
  const started = c.now()
  m.handle(ev('message.start'), ctx)
  c.advance(100)
  m.handle(ev('message.delta', { text: 'a'.repeat(80) }), ctx)
  c.advance(2000)
  m.handle(ev('tool.start', { tool_id: 't1', name: 'terminal' }), ctx)
  c.advance(50)
  m.handle(ev('message.complete', { usage: { output: 321 } }), ctx)
  const snap = m.snapshot()
  assert.deepEqual(snap.lastTurn, { tokens: 321, ms: 2150, ttftMs: 100, toolCalls: 1, at: started + 2150 })
  assert.equal(snap.turn, 1)
  assert.equal(snap.rate, 0)
  assert.equal(snap.streamedChars, 0)
  assert.equal(snap.tools.length, 0)
  assert.equal(snap.startedAt, null)
})

test('message.complete falls back to the streamed-text estimate without usage', () => {
  const c = clock()
  const m = createMeter({ now: c.now })
  m.select('s1')
  m.handle(ev('message.start'), ctx)
  m.handle(ev('message.delta', { text: 'a'.repeat(400) }), ctx)
  c.advance(1000)
  m.handle(ev('message.complete', {}), ctx)
  assert.equal(m.snapshot().lastTurn.tokens, 100)
})

test('reasoning deltas count as generated text and as reasoning', () => {
  const c = clock()
  const m = createMeter({ now: c.now })
  m.select('s1')
  m.handle(ev('message.start'), ctx)
  c.advance(100)
  m.handle(ev('reasoning.delta', { text: 'hmm' }), ctx)
  m.handle(ev('message.delta', { text: 'answer' }), ctx)
  const snap = m.snapshot()
  assert.equal(snap.streamedChars, 9)
  assert.equal(snap.reasoningChars, 3)
  assert.equal(snap.firstTokenAt, c.now())
})

test('a segment boundary (null text) does not move the meter', () => {
  const c = clock()
  const m = createMeter({ now: c.now })
  m.select('s1')
  m.handle(ev('message.start'), ctx)
  assert.equal(m.handle(ev('message.delta', { text: null }), ctx), false)
  assert.equal(m.snapshot().streamedChars, 0)
})

test('status.update is kept as a note until the turn ends', () => {
  const c = clock()
  const m = createMeter({ now: c.now })
  m.select('s1')
  m.handle(ev('message.start'), ctx)
  const noted = c.now()
  m.handle(ev('status.update', { kind: 'compacting', text: 'Compacting context' }), ctx)
  assert.deepEqual(m.snapshot().note, { kind: 'compacting', text: 'Compacting context', at: noted })
  m.handle(ev('message.complete', {}), ctx)
  assert.equal(m.snapshot().note, null)
})

test('session.info and session.usage fill model, provider and effort without churning on repeats', () => {
  const c = clock()
  const m = createMeter({ now: c.now })
  m.select('s1')
  assert.equal(m.handle(ev('session.info', { model: 'claude-opus-5-5', provider: 'anthropic' }), ctx), true)
  assert.deepEqual(m.snapshot().meta, { model: 'claude-opus-5-5', provider: 'anthropic', effort: null })
  assert.equal(m.handle(ev('session.info', { model: 'claude-opus-5-5', provider: 'anthropic' }), ctx), false)
  assert.equal(m.handle(ev('session.usage', { provider: 'anthropic', model: 'claude-opus-5-5' }), ctx), false)
  m.handle(ev('session.info', { reasoning_effort: 'high' }), ctx)
  assert.equal(m.snapshot().meta.effort, 'high')
  m.handle(ev('session.usage', { provider: 'deepseek', model: 'deepseek-flash' }), ctx)
  assert.deepEqual(m.snapshot().meta, { model: 'deepseek-flash', provider: 'deepseek', effort: 'high' })
})

test('session.reclaimed bumps the generation so the breakdown refetches', () => {
  const c = clock()
  const m = createMeter({ now: c.now })
  m.select('s1')
  m.handle(ev('session.reclaimed'), ctx)
  assert.equal(m.snapshot().generation, 1)
})

test('select follows the focused chat and resets only when it changes', () => {
  const c = clock()
  const m = createMeter({ now: c.now })
  assert.equal(m.select('s1'), true)
  m.handle(ev('message.start', {}, 's1'), ctx)
  m.handle(ev('message.delta', { text: 'hello' }, 's1'), ctx)
  const seen = []
  const stop = m.subscribe(snapshot => seen.push(snapshot.sessionId))
  assert.equal(m.select('s1'), false)
  assert.equal(m.select('s2'), true)
  assert.equal(m.snapshot().sessionId, 's2')
  assert.equal(m.snapshot().streamedChars, 0)
  assert.deepEqual(seen, ['s2'])
  stop()
  m.select('s3')
  assert.deepEqual(seen, ['s2'])
})

test('phaseOf walks waiting, tool, streaming, thinking and idle', () => {
  const c = clock()
  const m = createMeter({ now: c.now })
  m.select('s1')
  const idle = m.snapshot()
  assert.equal(phaseOf(idle, { busy: false }, c.now()), 'idle')
  assert.equal(phaseOf(idle, { busy: true, awaiting: true }, c.now()), 'waiting')
  m.handle(ev('message.start'), ctx)
  m.handle(ev('tool.start', { tool_id: 't1', name: 'terminal' }), ctx)
  assert.equal(phaseOf(m.snapshot(), { busy: true }, c.now()), 'tool')
  m.handle(ev('tool.complete', { tool_id: 't1' }), ctx)
  assert.equal(phaseOf(m.snapshot(), { busy: true }, c.now()), 'thinking')
  m.handle(ev('message.delta', { text: 'abc' }), ctx)
  assert.equal(phaseOf(m.snapshot(), { busy: true }, c.now()), 'streaming')
  c.advance(STREAM_HOLD_MS + 1)
  assert.equal(phaseOf(m.snapshot(), { busy: true }, c.now()), 'thinking')
  assert.equal(phaseOf(m.snapshot(), { busy: false }, c.now()), 'idle')
})

test('phaseLabel names the active state', () => {
  const snap = { tools: [] }
  assert.equal(phaseLabel('idle', snap), 'Idle')
  assert.equal(phaseLabel('waiting', snap), 'Waiting for model')
  assert.equal(phaseLabel('thinking', snap), 'Thinking')
  assert.equal(phaseLabel('streaming', snap), 'Streaming')
  assert.equal(phaseLabel('tool', { tools: [{ name: 'terminal' }] }), 'Running terminal')
  assert.equal(phaseLabel('tool', snap), 'Running a tool')
})

test('a new turn starts the clock again and clears the previous turn', () => {
  const c = clock()
  const m = createMeter({ now: c.now })
  m.select('s1')
  m.handle(ev('message.start'), ctx)
  c.advance(500)
  m.handle(ev('message.delta', { text: 'x'.repeat(200) }), ctx)
  m.sample({ active: true })
  c.advance(500)
  m.handle(ev('message.complete', {}), ctx)
  c.advance(5000)
  m.handle(ev('message.start'), ctx)
  const snap = m.snapshot()
  assert.equal(snap.startedAt, c.now())
  assert.equal(snap.streamedChars, 0)
  assert.equal(snap.turnPeak, 0)
  assert.equal(snap.toolCalls, 0)
  assert.equal(snap.lastTurn.tokens, 50)
})
