import { Codicon, PALETTE_AREA, PANES_AREA, host, queryClient } from '@hermes/plugin-sdk'
import { PANE_ID, PLUGIN_ID, attachMeter } from './model.js'
import { PulsePane } from './pane.jsx'
import styles from './styles.css'

export default {
  id: PLUGIN_ID,
  name: 'Chat Pulse',
  description: 'Live telemetry for the chat you are in: context window, model, speed, tokens, cache, latency and cost.',
  register(ctx) {
    attachMeter(ctx)
    ctx.registerMany([
      {
        id: 'pulse',
        area: PANES_AREA,
        title: 'Pulse',
        data: {
          placement: 'right',
          collapsible: true,
          hideOnly: true,
          dock: { pane: 'workspace', pos: 'right' },
          width: '21rem',
          minWidth: '17rem',
          maxWidth: '26rem',
          tabLead: () => <Codicon name="pulse" size="0.8125rem" />,
          tabTitle: () => 'Pulse',
          tabTitleText: () => 'Pulse'
        },
        render: () => (
          <>
            <style>{styles}</style>
            <PulsePane />
          </>
        )
      },
      {
        id: 'open',
        area: PALETTE_AREA,
        data: {
          id: `${PLUGIN_ID}.open`,
          label: 'Chat Pulse: Show the pulse panel',
          keywords: ['chat', 'pulse', 'metrics', 'context', 'speed', 'tokens', 'model', 'telemetry'],
          run: () => host.revealPane(PANE_ID)
        }
      }
    ])
    ctx.onEvent('gateway.ready', () => queryClient.invalidateQueries({ queryKey: [PLUGIN_ID] }))
    ctx.onDispose(() => queryClient.removeQueries({ queryKey: [PLUGIN_ID] }))
  }
}
