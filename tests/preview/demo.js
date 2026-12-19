/*
 * Demo fixtures for the preview: one scene per state the pane can be in. Nothing here comes from a
 * real account or session.
 */

const warmUntil = (now, minutes) => now / 1000 + minutes * 60

const breakdown = (conversation, max, used, estimated = false, source = 'provider_usage') => ({
  categories: [
    { id: 'system_prompt', label: 'System prompt', color: 'var(--context-usage-system)', tokens: 9200 },
    { id: 'tool_definitions', label: 'Tool definitions', color: 'var(--context-usage-tools)', tokens: 11700 },
    { id: 'rules', label: 'Rules', color: 'var(--context-usage-rules)', tokens: 1400 },
    { id: 'skills', label: 'Skills', color: 'var(--context-usage-skills)', tokens: 2300 },
    { id: 'mcp', label: 'MCP', color: 'var(--context-usage-mcp)', tokens: 900 },
    { id: 'memory', label: 'Memory', color: 'var(--context-usage-memory)', tokens: 2600 },
    { id: 'conversation', label: 'Conversation', color: 'var(--context-usage-conversation)', tokens: conversation }
  ],
  context_max: max,
  context_percent: Math.round((used / max) * 100),
  context_used: used,
  estimated_total: used,
  context_estimated: estimated,
  context_source: source,
  model: 'claude-opus-5-5',
  context_files: []
})

const baseUsage = now => ({
  calls: 14,
  input: 412000,
  output: 18300,
  reasoning: 3100,
  total: 430300,
  avg_tps: 21.4,
  avg_latency_s: 1.8,
  cache_hit_pct: 87,
  context_used: 128200,
  context_max: 272000,
  context_percent: 47,
  context_estimated: false,
  context_source: 'provider_usage',
  cost_usd: 0.4123,
  compressions: 0,
  active_subagents: 0,
  cache_warm_until: warmUntil(now, 4)
})

const info = { model: 'claude-opus-5-5', provider: 'anthropic', reasoning_effort: 'high' }

function streamDeltas(api, { everyMs, size, onTick }) {
  let n = 0
  const timer = setInterval(() => {
    const chars = size(n)
    api.emit('message.delta', { text: 'w'.repeat(chars) })
    n += 1
    if (onTick) onTick(n)
  }, everyMs)
  return () => clearInterval(timer)
}

export const scenes = {
  /** Mid-turn: text streaming in, the wave running. */
  streaming(now) {
    const usage = baseUsage(now)
    return {
      sessionId: 'runtime-7f3a',
      model: 'claude-opus-5-5',
      profile: 'default',
      busy: true,
      awaiting: false,
      usage,
      usageSeed: { ...usage, model: 'claude-opus-5-5' },
      breakdown: breakdown(100100, 272000, 128200),
      script(api) {
        api.emit('session.info', info)
        api.emit('message.start', {})
        return streamDeltas(api, { everyMs: 140, size: n => 16 + Math.round(22 * Math.abs(Math.sin(n / 2.6))) })
      }
    }
  },

  /** Between turns: one completed turn behind it, the wave draining to rest. */
  idle(now) {
    const usage = baseUsage(now)
    return {
      sessionId: 'runtime-7f3a',
      model: 'claude-opus-5-5',
      profile: 'default',
      busy: false,
      awaiting: false,
      usage,
      usageSeed: { ...usage, model: 'claude-opus-5-5' },
      breakdown: breakdown(100100, 272000, 128200),
      script(api) {
        api.emit('session.info', info)
        api.emit('message.start', {})
        api.sdk.host.state.busy.set(true)
        const stop = streamDeltas(api, {
          everyMs: 170,
          size: n => 22 + Math.round(14 * Math.abs(Math.sin(n / 2.2)))
        })
        const finish = setTimeout(() => {
          stop()
          api.emit('message.complete', { usage: { output: 512 } })
          api.sdk.host.state.busy.set(false)
        }, 2400)
        return () => {
          stop()
          clearTimeout(finish)
        }
      }
    }
  },

  /** Near the limit, a tool running, delegated agents out, a plan allowance on. */
  heavy(now) {
    const usage = {
      calls: 38,
      input: 1240000,
      output: 52400,
      reasoning: 12800,
      total: 1292400,
      avg_tps: 34.6,
      avg_latency_s: 2.4,
      cache_hit_pct: 91,
      context_used: 250500,
      context_max: 272000,
      context_percent: 92,
      context_estimated: false,
      context_source: 'provider_usage',
      cost_usd: 1.842,
      compressions: 2,
      active_subagents: 2,
      cache_warm_until: warmUntil(now, 3),
      plan_gauge: { id: 'day', label: 'Today', used_bp: 3450, resets_at_ms: now + 5 * 3_600_000 + 12 * 60_000 }
    }
    return {
      sessionId: 'runtime-91bd',
      model: 'claude-opus-5-5',
      profile: 'default',
      busy: true,
      awaiting: false,
      usage,
      usageSeed: { ...usage, model: 'claude-opus-5-5' },
      breakdown: breakdown(222400, 272000, 250500),
      script(api) {
        api.emit('session.info', info)
        api.emit('message.start', {})
        api.emit('tool.start', { tool_id: 'call-9', name: 'terminal', context: 'build' })
      }
    }
  },

  /** Before the first turn: an estimated context read, no measured usage yet. */
  fresh() {
    const estimate = {
      categories: [
        { id: 'system_prompt', label: 'System prompt', color: 'var(--context-usage-system)', tokens: 9200 },
        { id: 'tool_definitions', label: 'Tool definitions', color: 'var(--context-usage-tools)', tokens: 11700 },
        { id: 'rules', label: 'Rules', color: 'var(--context-usage-rules)', tokens: 1400 },
        { id: 'skills', label: 'Skills', color: 'var(--context-usage-skills)', tokens: 2300 },
        { id: 'mcp', label: 'MCP', color: 'var(--context-usage-mcp)', tokens: 900 },
        { id: 'memory', label: 'Memory', color: 'var(--context-usage-memory)', tokens: 2600 },
        { id: 'conversation', label: 'Conversation', color: 'var(--context-usage-conversation)', tokens: 1900 }
      ],
      context_max: 272000,
      context_percent: 11,
      context_used: 30000,
      estimated_total: 30000,
      context_estimated: true,
      context_source: 'local_estimate',
      model: 'claude-opus-5-5',
      context_files: []
    }
    return {
      sessionId: 'runtime-5c02',
      model: 'claude-opus-5-5',
      profile: 'default',
      busy: false,
      awaiting: false,
      usage: null,
      usageSeed: { calls: 0, input: 0, output: 0, total: 0, model: 'claude-opus-5-5' },
      breakdown: estimate,
      script(api) {
        api.emit('session.info', info)
        api.emit('session.usage', { model: 'claude-opus-5-5', provider: 'anthropic' })
      }
    }
  },

  /** No chat open yet. */
  empty() {
    return {
      sessionId: null,
      model: 'claude-opus-5-5',
      profile: 'default',
      busy: false,
      awaiting: false,
      usage: null,
      usageSeed: {},
      breakdown: undefined
    }
  }
}
