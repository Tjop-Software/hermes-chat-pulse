/*
 * Mounts the real plugin's widget in a mock chat (a short thread above a composer, the widget in
 * the underside strip), on the stub SDK and the demo scenes.
 * Query string: scene=streaming|idle|heavy|fresh|empty, light=1, open=1 (pins the card open), w=<px>.
 */
import { QueryClientProvider } from '@tanstack/react-query'
import { createRoot } from 'react-dom/client'
import plugin from '../../desktop/src/plugin.jsx'
import { scenes } from './demo.js'
import * as sdk from './sdk.jsx'

const params = new URLSearchParams(location.search)
const sceneName = params.get('scene') ?? 'streaming'
const build = scenes[sceneName] ?? scenes.streaming
const scene = build(Date.now())

const light = params.get('light') === '1'
document.documentElement.classList.toggle('light', light)
document.documentElement.classList.toggle('dark', !light)

sdk.setScenario(scene)
sdk.host.state.model.set(scene.model ?? '')
sdk.host.state.profile.set(scene.profile ?? 'default')
sdk.host.state.focusedSessionId.set(scene.sessionId ?? null)
sdk.host.state.activeSessionId.set(scene.sessionId ?? null)
sdk.host.state.focusedUsage.set(scene.usage ?? null)
sdk.host.state.busy.set(Boolean(scene.busy))
sdk.host.state.awaitingResponse.set(Boolean(scene.awaiting))

const contributions = []
const ctx = {
  source: `plugin:${plugin.id}`,
  storage: {
    get: (_key, fallback) => fallback,
    set() {},
    remove() {}
  },
  register(contribution) {
    contributions.push(contribution)
    return () => {}
  },
  registerMany(list) {
    contributions.push(...list)
    return () => {}
  },
  onEvent: (type, listener) => sdk.host.onEvent(type, listener),
  onDispose() {},
  setTimeout(fn, ms) {
    const id = setTimeout(fn, ms)
    return () => clearTimeout(id)
  },
  setInterval(fn, ms) {
    const id = setInterval(fn, ms)
    return () => clearInterval(id)
  },
  os: { revealPath: async () => true, writeClipboard: async () => true },
  async rest(path) {
    throw new Error(`no fixture for ${path}`)
  }
}

plugin.register(ctx)

const widget = contributions.find(item => item.area === sdk.COMPOSER_AREAS.underside)
const stopScript = scene.script
  ? scene.script({
      emit: (type, payload) => sdk.emit(type, payload, scene.sessionId ?? ''),
      sdk
    })
  : null

window.__pulse = {
  scene: sceneName,
  sdk,
  contributions,
  calls: sdk.callsLog,
  emit: (type, payload = {}) => sdk.emit(type, payload, sdk.host.state.focusedSessionId.get() ?? ''),
  stop: () => {
    if (typeof stopScript === 'function') stopScript()
  }
}

function Frame() {
  return (
    <div className="pv-column">
      <div className="pv-thread">
        <div className="pv-bubble">Can you show what this chat is costing me, token by token?</div>
        <div className="pv-reply">
          <b>Here is the breakdown.</b> The context window holds the system prompt, tool definitions, memory and the
          conversation; the prompt cache covers most of the stable prefix, so only the new turns are charged at full
          price.
          <ul>
            <li>Input tokens are dominated by the cached prefix.</li>
            <li>Output tokens come from the reply and its reasoning.</li>
          </ul>
        </div>
      </div>
      <div className="pv-dock">
        <div className="pv-composer">
          <div className="pv-input">Message Hermes…</div>
          <div className="pv-tools">
            <span className="pv-pill">{scene.model ?? 'no model'}</span>
            <span className="pv-send" />
          </div>
        </div>
        <div className="pv-underside">{widget ? widget.render() : null}</div>
      </div>
    </div>
  )
}

createRoot(document.getElementById('root')).render(
  <QueryClientProvider client={sdk.queryClient}>
    <Frame />
  </QueryClientProvider>
)

if (params.get('open') === '1') {
  setTimeout(() => document.querySelector('.cpw-trigger')?.click(), 80)
}
