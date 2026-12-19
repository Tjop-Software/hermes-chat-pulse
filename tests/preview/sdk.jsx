/*
 * Stand-in for @hermes/plugin-sdk, so the real pane mounts in a plain browser. It implements only
 * what the plugin imports, with the same contracts as the app: host.state atoms, host.request over
 * scenario fixtures, and a gateway-event emitter the preview script drives.
 */
import { useStore } from '@nanostores/react'
import { QueryClient, useQuery } from '@tanstack/react-query'
import { atom } from 'nanostores'

export { atom, useQuery, useStore as useValue }

export const PANES_AREA = 'panes'
export const PALETTE_AREA = 'palette'

export const queryClient = new QueryClient()

const focusedSessionId = atom(null)
const activeSessionId = atom(null)
const focusedUsage = atom(null)
const busy = atom(false)
const awaitingResponse = atom(false)
const model = atom('')
const profile = atom('default')

const listeners = new Map()
const calls = []
const scenario = { usageSeed: {}, breakdown: undefined }

export const callsLog = calls

export function setScenario(next) {
  scenario.usageSeed = next.usageSeed ?? {}
  scenario.breakdown = next.breakdown
}

export function emit(type, payload = {}, sessionId = '') {
  const event = { type, session_id: sessionId, payload }
  for (const listener of [...(listeners.get(type) ?? [])]) listener(event)
  for (const listener of [...(listeners.get('*') ?? [])]) listener(event)
}

const emptyBreakdown = {
  categories: [],
  context_max: 0,
  context_percent: 0,
  context_used: 0,
  estimated_total: 0,
  context_estimated: true,
  context_source: 'local_estimate',
  model: '',
  context_files: []
}

export const host = {
  state: { activeSessionId, awaitingResponse, busy, focusedSessionId, focusedUsage, model, profile },
  request: async (method, params = {}) => {
    calls.push({ method, params })
    if (method === 'session.usage') return structuredClone(scenario.usageSeed)
    if (method === 'session.context_breakdown') return structuredClone(scenario.breakdown ?? emptyBreakdown)
    throw new Error(`no fixture for ${method}`)
  },
  onEvent(type, listener) {
    const set = listeners.get(type) ?? new Set()
    set.add(listener)
    listeners.set(type, set)
    return () => set.delete(listener)
  },
  revealPane: id => {
    calls.push({ method: 'revealPane', id })
  },
  notify: () => 1
}

/** The app's compact-number formatter (@hermes/shared). */
export function compactNumber(value) {
  const num = Number(value ?? 0)
  if (!Number.isFinite(num) || num <= 0) return '0'
  const scaled = (v, suffix) => `${v.toFixed(1).replace(/\.0$/, '')}${suffix}`
  if (num >= 999_950) return scaled(num / 1_000_000, 'M')
  if (num >= 999.5) return scaled(num / 1_000, 'k')
  return `${Math.round(num)}`
}

export function Codicon({ name, spinning, className = '', style, ...props }) {
  return (
    <i
      aria-hidden="true"
      className={`codicon codicon-${name}${spinning ? ' codicon-modifier-spin' : ''} ${className}`}
      style={{ display: 'inline-block', width: '0.8125rem', height: '0.8125rem', ...style }}
      {...props}
    />
  )
}

export function Tip({ label, children }) {
  return <span title={typeof label === 'string' ? label : undefined}>{children}</span>
}
