/**
 * The plugin's SDK side: one meter fed by the gateway's events, the reactive atoms the widget
 * reads, and the two gateway queries (the usage seed and the context breakdown).
 */
import { atom, host, useQuery, useValue } from '@hermes/plugin-sdk'
import { SAMPLE_MS, createMeter } from './meter.js'

export const PLUGIN_ID = 'chat-pulse'

export const meter = createMeter()

/** The live snapshot; replaced on every published meter update. */
export const $live = atom(meter.snapshot())

/** The hover card stays open after a click (and from the palette command) until dismissed. */
export const $pinned = atom(false)

meter.subscribe(snapshot => $live.set(snapshot))

/**
 * Wire the meter to the gateway feed and start its sampler. Called once from register(); the
 * subscriptions are tracked by ctx, so they leave with the plugin on unload, reload or disable.
 */
export function attachMeter(ctx) {
  ctx.onEvent('*', event => {
    const focused = host.state.focusedSessionId.get()
    const active = host.state.activeSessionId.get()
    // Unscoped events belong to the focused chat only while it is the primary chat on the route.
    meter.handle(event, { target: focused, primary: !focused || focused === active })
  })
  ctx.setInterval(() => {
    meter.sample({ active: host.state.busy.get() })
  }, SAMPLE_MS)
}

/** The focused chat's atoms, read together so a component re-renders once when any of them moves. */
export function useFocusedChat() {
  return {
    sessionId: useValue(host.state.focusedSessionId),
    activeSessionId: useValue(host.state.activeSessionId),
    usage: useValue(host.state.focusedUsage),
    busy: useValue(host.state.busy),
    awaiting: useValue(host.state.awaitingResponse),
    model: useValue(host.state.model),
    profile: useValue(host.state.profile)
  }
}

/**
 * The `session.usage` RPC seeds the readout for a chat the live atom does not cover yet (a resumed
 * chat before its first turn in this process). Once per chat: individual figures stay live through
 * the atom.
 */
export function useUsageSeed(sessionId, profile) {
  return useQuery({
    queryKey: [PLUGIN_ID, 'usage', profile, sessionId],
    queryFn: () => host.request('session.usage', { session_id: sessionId }),
    enabled: Boolean(sessionId),
    staleTime: 60_000,
    refetchInterval: false,
    refetchOnWindowFocus: false,
    retry: false
  })
}

/**
 * The context breakdown (category estimate plus the per-file manifest). Refetched when the chat
 * changes, when a turn completes (`turn`), when the compaction count rises, and after a session
 * reclaim (`generation`); polled slowly while idle, never mid-turn where the text would churn it.
 */
export function useBreakdown({ sessionId, profile, turn, generation, compressions, busy }) {
  return useQuery({
    queryKey: [PLUGIN_ID, 'breakdown', profile, sessionId, turn, generation, compressions ?? 0],
    queryFn: () => host.request('session.context_breakdown', { session_id: sessionId }),
    enabled: Boolean(sessionId),
    staleTime: 5_000,
    refetchInterval: busy ? false : 30_000,
    refetchOnWindowFocus: false,
    retry: false
  })
}
