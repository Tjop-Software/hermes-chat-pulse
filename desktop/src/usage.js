/**
 * Usage, context and cache maths shared by the pane and the tests. Pure: no SDK, React or DOM.
 *
 * Numbers arrive from two places:
 *  - the live atom `host.state.focusedUsage` (UsageStats, streamed by the app for the focused chat), and
 *  - the `session.usage` RPC (the fuller `Usage` record; used only to seed a chat the atom does not cover yet).
 */

import { clamp, finite, positive } from './format.js'

/** True when a usage record carries no reading at all (a fresh slice before the first tick). */
export function isBlankUsage(usage) {
  if (!usage || typeof usage !== 'object') return true
  return (
    !(usage.calls > 0) &&
    !(usage.input > 0) &&
    !(usage.output > 0) &&
    !(usage.total > 0) &&
    !(usage.context_used > 0) &&
    !(usage.cost_usd > 0)
  )
}

/**
 * The live record wins when it has a reading; the seed fills whatever the live record omits.
 * Following the app's own merge rule, a live record that carries `calls` is complete: a missing plan
 * gauge or cache deadline in it means the deadline no longer applies, not that the seed's is right.
 */
export function combineUsage(live, seed) {
  const primary = isBlankUsage(live) ? (seed ?? {}) : live
  const fallback = primary === live ? (seed ?? {}) : {}
  const out = { ...primary }
  for (const key of Object.keys(fallback)) {
    if (out[key] === undefined || out[key] === null) out[key] = fallback[key]
  }
  if (primary === live && live.calls !== undefined) {
    if (live.plan_gauge == null) delete out.plan_gauge
    if (live.cache_warm_until == null) delete out.cache_warm_until
  }
  return out
}

const ESTIMATED_SOURCES = new Set(['local_estimate', 'provider_usage_plus_estimate'])

/**
 * One view of the context window from the measured usage and the estimated breakdown.
 * The measured figure (the provider's own prompt size) wins; the breakdown answers for a chat that
 * has not run a turn in this process yet.
 */
export function contextView(usage, breakdown) {
  const max = positive(usage?.context_max) ?? positive(breakdown?.context_max) ?? 0
  const rawUsed = positive(usage?.context_used) ?? positive(breakdown?.context_used) ?? 0
  const used = max > 0 ? Math.min(rawUsed, max) : rawUsed
  const reported = finite(usage?.context_percent) ?? finite(breakdown?.context_percent)
  const percent =
    max > 0
      ? clamp(Math.round((used / max) * 100), 0, 100)
      : used > 0 && reported !== null
        ? clamp(Math.round(reported), 0, 100)
        : null
  const source =
    (typeof usage?.context_source === 'string' && usage.context_source) ||
    (typeof breakdown?.context_source === 'string' && breakdown.context_source) ||
    null
  const flag = usage?.context_estimated ?? breakdown?.context_estimated
  const estimated = typeof flag === 'boolean' ? flag : source ? ESTIMATED_SOURCES.has(source) : false
  return { used, max, free: Math.max(0, max - used), percent, source, estimated, has: max > 0 }
}

const FALLBACK_COLORS = [
  'var(--ui-cyan)',
  'var(--ui-purple)',
  'var(--ui-green)',
  'var(--ui-yellow)',
  'var(--ui-orange)',
  'var(--ui-red)',
  'var(--cp-brand-ink)'
]

/**
 * Splits the context breakdown for the bar and the legend.
 *
 * The bar spans `points` percent of the window (the measured fill), split by each category's share
 * of the counted tokens, so the segments always add up to the headline percentage the meter shows.
 * Segments keep the backend's display order; the legend is ranked by size and folds the tail.
 */
export function partitionBreakdown(breakdown, points, limit = 5) {
  const categories = Array.isArray(breakdown?.categories) ? breakdown.categories : []
  const counted = categories
    .filter(cat => cat && positive(cat.tokens) !== null)
    .map((cat, index) => ({
      id: String(cat.id ?? `cat-${index}`),
      label: String(cat.label ?? cat.id ?? 'Other'),
      color:
        typeof cat.color === 'string' && cat.color.trim() ? cat.color : FALLBACK_COLORS[index % FALLBACK_COLORS.length],
      tokens: cat.tokens
    }))
  const total = counted.reduce((sum, cat) => sum + cat.tokens, 0)
  if (total <= 0) return { segments: [], rows: [], rest: null, total: 0 }

  const fill = clamp(finite(points) ?? 0, 0, 100)
  const segments = counted.map(cat => ({
    ...cat,
    share: cat.tokens / total,
    points: (cat.tokens / total) * fill
  }))
  const ranked = [...segments].sort((a, b) => b.tokens - a.tokens)
  const rows = ranked.slice(0, limit)
  const tail = ranked.slice(limit)
  const rest = tail.length
    ? {
        count: tail.length,
        tokens: tail.reduce((sum, cat) => sum + cat.tokens, 0),
        points: tail.reduce((sum, cat) => sum + cat.points, 0),
        rows: tail
      }
    : null
  return { segments, rows, rest, total }
}

export function sourceLabel(source) {
  switch (source) {
    case 'provider_usage':
      return 'provider usage'
    case 'local_estimate':
      return 'local estimate'
    case 'provider_usage_plus_estimate':
      return 'provider + estimate'
    default:
      return typeof source === 'string' ? source : ''
  }
}

/** Prompt cache state from `cache_warm_until` (epoch seconds), or null when the provider does not say. */
export function cacheWarmth(warmUntil, nowMs) {
  const until = positive(warmUntil)
  if (until === null) return null
  const left = until - nowMs / 1000
  if (left <= 0) return { warm: false, label: 'cold' }
  const minutes = Math.floor(left / 60)
  if (minutes < 1) return { warm: true, label: 'warm · <1m left' }
  const hours = Math.floor(minutes / 60)
  const rest = minutes % 60
  const tail = hours ? `${hours}h ${String(rest).padStart(2, '0')}m left` : `${minutes}m left`
  return { warm: true, label: `warm · ${tail}` }
}

/** The window plan's allowance as a 0-100 percent, or null when there is none (or its reset has passed). */
export function planView(gauge, nowMs) {
  if (!gauge || typeof gauge !== 'object' || finite(gauge.used_bp) === null) return null
  const resetsAtMs = finite(gauge.resets_at_ms)
  if (resetsAtMs !== null && resetsAtMs > 0 && resetsAtMs <= nowMs) return null
  return {
    id: String(gauge.id ?? 'plan'),
    label: typeof gauge.label === 'string' && gauge.label ? gauge.label : 'Allowance',
    percent: clamp(gauge.used_bp / 100, 0, 100),
    resetsAtMs
  }
}

/** "resets in 3h 05m" for a future epoch-ms, or null when no reset time is known. */
export function resetLabel(resetsAtMs, nowMs) {
  const at = positive(resetsAtMs)
  if (at === null) return null
  const left = at - nowMs
  if (left <= 0) return 'resets now'
  const minutes = Math.round(left / 60000)
  if (minutes < 1) return 'in <1m'
  if (minutes < 60) return `in ${minutes}m`
  const hours = Math.floor(minutes / 60)
  const rest = minutes % 60
  return rest ? `in ${hours}h ${String(rest).padStart(2, '0')}m` : `in ${hours}h`
}

/** A turn's completion tokens: the provider's own output count, else the streamed text estimate. */
export function turnTokens(usage, streamedChars, charsPerToken) {
  const output = positive(usage?.output)
  return output ?? Math.round(streamedChars / charsPerToken)
}
