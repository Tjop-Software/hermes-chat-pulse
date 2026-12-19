import { COMPOSER_AREAS, PALETTE_AREA, queryClient } from '@hermes/plugin-sdk'
import { $pinned, PLUGIN_ID, attachMeter } from './model.js'
import { PulseWidget } from './widget.jsx'

export default {
  id: PLUGIN_ID,
  name: 'Chat Pulse',
  description:
    'Live chat telemetry as a widget under the composer: context window on hover, plus model, speed, tokens and cost.',
  register(ctx) {
    attachMeter(ctx)
    ctx.registerMany([
      {
        id: 'widget',
        area: COMPOSER_AREAS.underside,
        render: () => <PulseWidget />
      },
      {
        id: 'open',
        area: PALETTE_AREA,
        data: {
          id: `${PLUGIN_ID}.open`,
          label: 'Chat Pulse: Toggle the pulse card',
          keywords: ['chat', 'pulse', 'metrics', 'context', 'speed', 'tokens', 'model', 'telemetry'],
          run: () => $pinned.set(!$pinned.get())
        }
      }
    ])
    ctx.onEvent('gateway.ready', () => queryClient.invalidateQueries({ queryKey: [PLUGIN_ID] }))
    ctx.onDispose(() => {
      $pinned.set(false)
      queryClient.removeQueries({ queryKey: [PLUGIN_ID] })
    })
  }
}
