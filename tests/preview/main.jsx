/*
 * Mounts the real plugin's Pulse pane in a plain browser, on the stub SDK and the demo scenes.
 * Query string: scene=streaming|idle|heavy|fresh|empty, light=1, w=<px>, stage=1.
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
document.documentElement.classList.toggle('solo', params.get('stage') !== '1')
if (params.get('w')) {
  document.documentElement.style.setProperty('--pane-w', `${Math.max(240, Number(params.get('w')))}px`)
}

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

const pane = contributions.find(item => item.area === sdk.PANES_AREA)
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
    <div className="frame">
      <div className="frame-tabs">
        <span>Overview</span>
        <span>Files</span>
        <span>Review</span>
        <span className="on">Pulse</span>
      </div>
      <div className="frame-body">{pane ? pane.render() : null}</div>
    </div>
  )
}

createRoot(document.getElementById('root')).render(
  <QueryClientProvider client={sdk.queryClient}>
    <Frame />
  </QueryClientProvider>
)
