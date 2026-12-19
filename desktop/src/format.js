/**
 * Pure text formatting for the readout. No SDK, React or DOM imports, so `node --test` loads it directly.
 */

export function clamp(value, low, high) {
  return Math.min(high, Math.max(low, value))
}

/** A positive finite number, else null. For these metrics 0 and blank both mean "not reported". */
export function positive(value) {
  return typeof value === 'number' && Number.isFinite(value) && value > 0 ? value : null
}

/** A finite number, else null (0 is kept). */
export function finite(value) {
  return typeof value === 'number' && Number.isFinite(value) ? value : null
}

/** A whole number with thousands separators for tooltips: 128200 → "128,200". */
export function exactCount(value) {
  const n = finite(value)
  return n === null ? '—' : Math.round(n).toLocaleString('en-US')
}

/** Tokens per second for the speed readout: "12.4", "104", "0.63". */
export function formatRate(value) {
  const rate = positive(value)
  if (rate === null) return '—'
  if (rate >= 100) return rate.toFixed(0)
  if (rate >= 10) return rate.toFixed(1)
  return rate.toFixed(2)
}

/** A latency in seconds: "1.8s", "12s", "<0.1s". */
export function formatSeconds(value) {
  const seconds = finite(value)
  if (seconds === null || seconds < 0) return '—'
  if (seconds === 0) return '0.0s'
  if (seconds < 0.1) return '<0.1s'
  if (seconds < 10) return `${seconds.toFixed(1)}s`
  return `${Math.round(seconds)}s`
}

/** A running turn clock: "0:07.4" under a minute, then "1:12" and "1:02:03". */
export function formatTimer(ms) {
  const safe = finite(ms) && ms > 0 ? ms : 0
  const tenths = Math.floor(safe / 100)
  if (tenths < 600) {
    const minutes = Math.floor(tenths / 600)
    const seconds = ((tenths % 600) / 10).toFixed(1)
    return `${minutes}:${seconds.padStart(4, '0')}`
  }
  const totalSeconds = Math.floor(safe / 1000)
  const hours = Math.floor(totalSeconds / 3600)
  const minutes = Math.floor((totalSeconds % 3600) / 60)
  const seconds = totalSeconds % 60
  const pad = n => String(n).padStart(2, '0')
  return hours > 0 ? `${hours}:${pad(minutes)}:${pad(seconds)}` : `${minutes}:${pad(seconds)}`
}

/** A span of time in words: "4.2s", "1m 14s", "2h 05m". */
export function formatDuration(ms) {
  const safe = finite(ms)
  if (safe === null || safe < 0) return '—'
  const seconds = safe / 1000
  if (seconds < 10) return `${seconds.toFixed(1)}s`
  if (seconds < 60) return `${Math.round(seconds)}s`
  const minutes = Math.floor(seconds / 60)
  if (minutes < 60) return `${minutes}m ${String(Math.floor(seconds % 60)).padStart(2, '0')}s`
  const hours = Math.floor(minutes / 60)
  return `${hours}h ${String(minutes % 60).padStart(2, '0')}m`
}

/** USD with enough digits for a small amount: "$0.4123", "$0.0042", "$12.40". */
export function formatUsd(value) {
  const amount = finite(value)
  if (amount === null || amount < 0) return '—'
  const digits = amount > 0 && amount < 1 ? 4 : 2
  return new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency: 'USD',
    minimumFractionDigits: digits,
    maximumFractionDigits: digits
  }).format(amount)
}

/** A percentage for a small share: "35%", "3.6%". */
export function formatShare(points) {
  const share = finite(points)
  if (share === null) return '—'
  if (share >= 10) return `${Math.round(share)}%`
  if (share >= 0.1) return `${share.toFixed(1)}%`
  return share > 0 ? '<0.1%' : '0%'
}
