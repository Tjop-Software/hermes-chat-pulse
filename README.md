# Chat Pulse (beta)

A live telemetry pane for the Hermes desktop app. It sits in the side panel beside the chat you are in and
shows what the model is doing right now: which model and provider, how full the context window is and what is
in it, how fast tokens are arriving, how many tokens and dollars the chat has spent, whether the prompt cache
is helping, and what the agent is doing at this moment.

![Chat Pulse mid-turn: a streaming answer, the speed trace running](docs/pulse-streaming.png)

It reads the desktop app's own live usage atom, the gateway's own events and one read-only RPC. No network
calls, no credentials, nothing written to disk.

## Install

```bash
hermes plugins install Tjop-Software/hermes-chat-pulse --enable
```

Then, in the desktop app, open **Capabilities → Plugins** and switch **Chat Pulse** on — the desktop half ships
off until you do. The **Pulse** tab lands in the right-hand panel beside the chat, next to Overview, Files and
Review.

- **⌘K → "Chat Pulse: Show the pulse panel"** reveals the tab (and its panel) at any time.
- The tab is hide-only: hide it from the panel's tab menu, and **Reset layout** brings it back.
- After updating the plugin, reload the app (or **Capabilities → Plugins → Rescan**) so the copied desktop half
  is refreshed.

## What it shows

| Section                | On screen                                                                                                                                                                                                                                                                                     |
| ---------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| **Header**             | Model, provider, agent (profile) and reasoning effort, with a live phase pill: Idle · Waiting · Thinking · Live · Tool                                                                                                                                                                        |
| **Signal**             | The speed trace: a scrolling scope of generation speed, the live `tok/s` figure while text is streaming (the average when it is not), the turn's peak, the gateway's rolling average, and the last turn's tokens, wall time and first-token time                                              |
| **CH 01 · Context**    | Percent of the context window used, used / max tokens, free space, and a segmented bar with a legend: system prompt, tool definitions, rules, skills, MCP, memory, conversation. Chips say whether the figure is measured or estimated, its source, and how many compactions the chat has had |
| **CH 02 · Throughput** | Input, output and reasoning tokens, total tokens, API calls, cache-hit rate with a mini bar, average call latency, and reported cost (per-call cost in the tooltip)                                                                                                                           |
| **CH 03 · Now**        | What the agent is doing this second, the running tool (and any tool call being written), tool calls this turn, active subagents, the prompt cache's remaining warmth, the window plan's allowance when the route has one, and a turn timer                                                    |

Colours adapt to the app's theme; the pane has one brand colour and its own instrument look (graph-paper
ground, monospaced figures, channel strip, calibrated hairlines). It holds up in the classic and redesigned
shells, in dark and light themes, and at the side panel's narrow widths.

| Near the limit, tool running, plan allowance on                | Light theme                                            |
| -------------------------------------------------------------- | ------------------------------------------------------ |
| ![Chat Pulse at 92% with a tool running](docs/pulse-heavy.png) | ![Chat Pulse in the light theme](docs/pulse-light.png) |

## Where the numbers come from

- **Live state** — the desktop app's `host.state` atoms for the focused chat (`focusedUsage`, `busy`,
  `awaitingResponse`, `model`, `profile`), the same figures the status-bar context meter reads.
- **Gateway events** — `message.start` / `message.delta` / `reasoning.delta` / `message.complete`,
  `tool.start` / `tool.complete` / `tool.generating`, `status.update`, `session.info`, `session.usage` and
  `session.reclaimed`, filtered to the focused chat. They drive the phase pill, the trace, the turn timer and
  the "Now" rows.
- **RPCs** — `session.usage` (a seed for a resumed chat the live atom does not cover yet) and
  `session.context_breakdown` (the category split; refetched when the chat changes, when a turn completes, when
  the compaction count rises and after a session reclaim).

What is measured and what is estimated:

- The **live** `tok/s` figure is computed in the pane from streamed characters over the last two seconds at
  four characters per token. It is an estimate of the visible stream; the **avg** figure beside it is the
  gateway's own rolling tokens per second over recent API calls, and the **last turn** figures come from the
  gateway's usage report (falling back to the same text estimate when none is reported).
- The **context** figure prefers the provider's measured prompt size; a chat that has not run a turn in this
  process yet shows the local estimate from the breakdown, marked `~ estimated` and hatched.
- The **breakdown** segments are each category's share of the counted tokens, drawn across the measured fill;
  the legend is ranked by size and folds the tail under "+N more" (names and counts in its tooltip).
- Reasoning text that streams before the answer counts toward generation speed, so the trace is not flat while
  the model thinks.

The plugin is read-only: it subscribes to gateway events, calls those two read-only RPCs and holds no
credential. It makes no request to any outside service and writes no files.

## Compatibility

Built and tested against the Hermes desktop app of December 2026 (Hermes Agent 1.0.7, git install). It needs a
plugin SDK that exposes `host.state.focusedSessionId`, `focusedUsage`, `activeSessionId`, `busy`,
`awaitingResponse`, `model` and `profile`, and a gateway that answers `session.context_breakdown`. On an older
build the pane still draws from whatever the atom carries and says "some figures unavailable" in its footer.

## Development

The desktop half's source is `desktop/src/`; `desktop/plugin.js` is the esbuild bundle committed for the app
(never edit it by hand).

```bash
npm install
npm run build      # bundle desktop/src/plugin.jsx → desktop/plugin.js
npm run check      # parse the bundle as ESM
npm run lint       # eslint + prettier
npm test           # node --test: formatting, usage maths, the live meter
npm run preview    # serve tests/preview → http://127.0.0.1:8127/tests/preview/index.html
```

Shape of the code:

- `desktop/src/format.js` — pure text formatting (rates, durations, USD, shares).
- `desktop/src/usage.js` — pure usage, context and breakdown maths; merges the live atom over the RPC seed.
- `desktop/src/meter.js` — the live meter: folds gateway events into a snapshot and samples the rolling rate.
  Pure and clock-injected, so the tests drive it with a fake clock.
- `desktop/src/model.js` — the SDK side: the atom the pane reads, the event wiring and the two queries.
- `desktop/src/pane.jsx`, `components/` — the pane and its waveform and primitives.
- `desktop/src/styles.css` — the whole look, theme variables only.
- `tests/preview/` — a browser harness that mounts the real pane on a stub SDK and demo fixtures
  (`?scene=streaming|idle|heavy|fresh|empty`, `?light=1`, `?w=280`). Every screenshot in this README comes from
  those demo fixtures, not from a real chat.

A change to the pane is live in the app when the app copies the new `desktop/plugin.js` (Rescan, a linked
checkout, or an app restart); no gateway restart is involved, because the plugin ships no Python backend.

## License

MIT
