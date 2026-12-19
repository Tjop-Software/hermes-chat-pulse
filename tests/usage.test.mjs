import assert from 'node:assert/strict'
import test from 'node:test'

import {
  cacheWarmth,
  combineUsage,
  contextView,
  isBlankUsage,
  partitionBreakdown,
  planView,
  resetLabel,
  sourceLabel,
  turnTokens
} from '../desktop/src/usage.js'

test('isBlankUsage treats a fresh slice as blank and any counter as a reading', () => {
  assert.equal(isBlankUsage(null), true)
  assert.equal(isBlankUsage({ calls: 0, input: 0, output: 0, total: 0 }), true)
  assert.equal(isBlankUsage({ calls: 1 }), false)
  assert.equal(isBlankUsage({ context_used: 120 }), false)
  assert.equal(isBlankUsage({ cost_usd: 0.01 }), false)
})

test('combineUsage prefers the live record and fills gaps from the seed', () => {
  const live = { calls: 3, input: 1000, output: 200, total: 1200, avg_tps: 31 }
  const seed = { calls: 2, input: 900, output: 150, total: 1050, cost_usd: 0.12, avg_tps: 20 }
  const out = combineUsage(live, seed)
  assert.equal(out.calls, 3)
  assert.equal(out.avg_tps, 31)
  assert.equal(out.cost_usd, 0.12)
})

test('combineUsage falls back to the seed when the live record is blank', () => {
  const seed = { calls: 5, input: 4000, output: 500, total: 4500, avg_tps: 40 }
  const out = combineUsage({ calls: 0, input: 0, output: 0, total: 0 }, seed)
  assert.equal(out.calls, 5)
  assert.equal(out.avg_tps, 40)
  assert.equal(combineUsage(null, seed).total, 4500)
})

test('combineUsage drops a stale plan gauge and cache deadline when the live record is complete', () => {
  const seed = { calls: 4, plan_gauge: { id: 'day', used_bp: 1200 }, cache_warm_until: 2000 }
  const out = combineUsage({ calls: 4, plan_gauge: null, cache_warm_until: null }, seed)
  assert.equal(out.plan_gauge, undefined)
  assert.equal(out.cache_warm_until, undefined)
})

test('contextView reads the measured window and its source', () => {
  const view = contextView(
    {
      context_used: 128200,
      context_max: 272000,
      context_percent: 47,
      context_estimated: false,
      context_source: 'provider_usage'
    },
    undefined
  )
  assert.equal(view.has, true)
  assert.equal(view.used, 128200)
  assert.equal(view.max, 272000)
  assert.equal(view.free, 143800)
  assert.equal(view.percent, 47)
  assert.equal(view.estimated, false)
  assert.equal(view.source, 'provider_usage')
})

test('contextView falls back to the breakdown when the live atom is empty', () => {
  const breakdown = {
    categories: [],
    context_used: 8000,
    context_max: 200000,
    context_percent: 4,
    context_estimated: true,
    context_source: 'local_estimate'
  }
  const view = contextView({ calls: 0 }, breakdown)
  assert.equal(view.used, 8000)
  assert.equal(view.max, 200000)
  assert.equal(view.percent, 4)
  assert.equal(view.estimated, true)
  assert.equal(view.source, 'local_estimate')
})

test('contextView clamps a used figure over the window and marks an estimate with no flag', () => {
  const view = contextView({ context_used: 300, context_max: 200, context_source: 'local_estimate' })
  assert.equal(view.used, 200)
  assert.equal(view.free, 0)
  assert.equal(view.percent, 100)
  assert.equal(view.estimated, true)
})

test('contextView reports no window as not available', () => {
  const view = contextView({}, undefined)
  assert.equal(view.has, false)
  assert.equal(view.percent, null)
  assert.equal(view.used, 0)
})

test('contextView treats a zeroed breakdown as no reading, not as 0%', () => {
  const view = contextView({ calls: 0 }, { categories: [], context_max: 0, context_percent: 0, context_used: 0 })
  assert.equal(view.has, false)
  assert.equal(view.percent, null)
})

test('partitionBreakdown scales segments to the measured fill and keeps backend order', () => {
  const breakdown = {
    categories: [
      { id: 'system_prompt', label: 'System prompt', color: 'var(--c1)', tokens: 20000 },
      { id: 'conversation', label: 'Conversation', color: 'var(--c2)', tokens: 60000 },
      { id: 'tools', label: 'Tools', color: '', tokens: 20000 }
    ]
  }
  const parts = partitionBreakdown(breakdown, 50, 2)
  assert.equal(parts.total, 100000)
  assert.deepEqual(
    parts.segments.map(seg => seg.id),
    ['system_prompt', 'conversation', 'tools']
  )
  const sum = parts.segments.reduce((total, seg) => total + seg.points, 0)
  assert.ok(Math.abs(sum - 50) < 1e-9)
  assert.equal(parts.segments[1].points, 30)
  assert.equal(parts.segments[0].color, 'var(--c1)')
  assert.equal(parts.segments[2].color, 'var(--ui-green)')
  assert.deepEqual(
    parts.rows.map(row => row.id),
    ['conversation', 'system_prompt']
  )
  assert.equal(parts.rest.count, 1)
  assert.equal(parts.rest.tokens, 20000)
  assert.equal(parts.rest.points, 10)
})

test('partitionBreakdown ignores zero and missing categories', () => {
  const parts = partitionBreakdown(
    {
      categories: [
        { id: 'a', tokens: 0 },
        { id: 'b', tokens: null }
      ]
    },
    30
  )
  assert.deepEqual(parts.segments, [])
  assert.equal(parts.rest, null)
  assert.equal(partitionBreakdown(undefined, 30).total, 0)
})

test('cacheWarmth says warm with time left and cold once past', () => {
  const now = 1_000_000_000
  assert.deepEqual(cacheWarmth(now / 1000 + 300, now), { warm: true, label: 'warm · 5m left' })
  assert.deepEqual(cacheWarmth(now / 1000 + 3900, now), { warm: true, label: 'warm · 1h 05m left' })
  assert.deepEqual(cacheWarmth(now / 1000 + 20, now), { warm: true, label: 'warm · <1m left' })
  assert.deepEqual(cacheWarmth(now / 1000 - 1, now), { warm: false, label: 'cold' })
  assert.equal(cacheWarmth(0, now), null)
  assert.equal(cacheWarmth(undefined, now), null)
})

test('planView turns basis points into a percent and ignores a lapsed gauge', () => {
  const now = 1_700_000_000_000
  const gauge = { id: 'day', label: 'Today', used_bp: 3450, resets_at_ms: now + 3_600_000 }
  const view = planView(gauge, now)
  assert.equal(view.percent, 34.5)
  assert.equal(view.label, 'Today')
  assert.equal(planView({ ...gauge, resets_at_ms: now - 1 }, now), null)
  assert.equal(planView(null, now), null)
  assert.equal(planView({ id: 'day' }, now), null)
  assert.equal(planView({ id: 'day', used_bp: 0 }, now).percent, 0)
})

test('resetLabel describes the time to a reset', () => {
  const now = 1_700_000_000_000
  assert.equal(resetLabel(now + 3 * 3_600_000 + 5 * 60_000, now), 'in 3h 05m')
  assert.equal(resetLabel(now + 2 * 3_600_000, now), 'in 2h')
  assert.equal(resetLabel(now + 20 * 60_000, now), 'in 20m')
  assert.equal(resetLabel(now + 10_000, now), 'in <1m')
  assert.equal(resetLabel(null, now), null)
})

test('sourceLabel names the known context sources', () => {
  assert.equal(sourceLabel('provider_usage'), 'provider usage')
  assert.equal(sourceLabel('local_estimate'), 'local estimate')
  assert.equal(sourceLabel('provider_usage_plus_estimate'), 'provider + estimate')
  assert.equal(sourceLabel('other'), 'other')
  assert.equal(sourceLabel(null), '')
})

test('turnTokens prefers the provider output count over the text estimate', () => {
  assert.equal(turnTokens({ output: 512 }, 4000, 4), 512)
  assert.equal(turnTokens({}, 4000, 4), 1000)
  assert.equal(turnTokens(undefined, 0, 4), 0)
})
