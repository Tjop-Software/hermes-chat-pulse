# Chat Pulse (beta)

A live chat-telemetry widget for the Hermes desktop app. A slim **Context 47%** chip sits under the
composer, with the live token speed beside it while a reply streams; hover it (or click, or press it from
the keyboard) and a card opens above it with the full picture — the context window first, in the style of
Claude Code's usage panel: per cent used, the segmented bar, and the rows by category. Below that: the
model and provider, the speed trace, the token counters, the cost and what the agent is doing right now.

![Chat Pulse: the hover card open over a streaming chat](docs/pulse-hover.png)

The chip in its resting state:

![Chat Pulse: the context chip under the composer](docs/pulse-chip.png)

It reads the desktop app's own live usage atom, the gateway's own events and one read-only RPC. No network
calls, no credentials, nothing written to disk.

## Install

```bash
hermes plugins install Tjop-Software/hermes-chat-pulse --enable
```

Then, in the desktop app, open **Capabilities → Plugins** (the **Hermes Market** page) and switch **Chat
Pulse** on — a package's desktop half ships off until you do. The chip appears under the composer of the
chat you are focused on.

- **Hover** the chip to open the card; move the pointer up into it and it stays open. Leave and it fades.
- **Click** the chip (or press Enter on it, or run **⌘K → Chat Pulse: Toggle the pulse card**) to pin the
  card open; click again, press **Esc**, or click elsewhere to close it.
- After updating the plugin, `hermes plugins update chat-pulse` and reload the app (or **Hermes Market →
  Plugins → Rescan**) so the copied desktop half is refreshed.

## What the card shows

| Section        | On screen                                                                                                                                                                                                                                                                                                                                                                                                                                                                                          |
| -------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| **Context**    | Per cent used (`47% used`), used / max tokens (`128.2k / 272k`), the segmented bar, and a row per category with its colour, token count and share (conversation, tool definitions, system prompt, memory, skills, rules, MCP …; the tail folds under "+N more" with the names in its tooltip). The footer line gives the free space and chips: measured or `~ estimated`, the source, and the chat's compaction count. The phase pill (Idle · Waiting · Thinking · Live · Tool) sits in the corner |
| **Model line** | Model, provider, agent (profile) and reasoning effort                                                                                                                                                                                                                                                                                                                                                                                                                                              |
| **Speed**      | The live or average `tok/s`, the rolling average and the turn's peak, the scrolling waveform, and the last turn's tokens, wall time and first-token time                                                                                                                                                                                                                                                                                                                                           |
| **Tokens**     | Input, output, reasoning, cache-hit rate (with a mini bar), average call latency and reported cost; calls and total tokens in the section head                                                                                                                                                                                                                                                                                                                                                     |
| **Now**        | What the agent is doing this moment with the turn timer, the running tool (or the tool call being written), tool calls, active subagents, the prompt cache's remaining warmth, and the window plan's allowance when the route has one                                                                                                                                                                                                                                                              |

| Near the limit, tool running, plan allowance on                | Light theme                                            |
| -------------------------------------------------------------- | ------------------------------------------------------ |
| ![Chat Pulse at 92% with a tool running](docs/pulse-heavy.png) | ![Chat Pulse in the light theme](docs/pulse-light.png) |

The card takes the app's floating-surface colour and text roles, so it holds on every theme and skin in both
the classic and redesigned shells; the chip takes the brand colour, a magenta signal, mixed with the theme's
text colour. The per cent turns amber from 80% and red from 92%.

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

- The **live** `tok/s` figure is computed in the widget from streamed characters over the last two seconds at
  four characters per token. It is an estimate of the visible stream; the **avg** figure beside it is the
  gateway's own rolling tokens per second over recent API calls, and the **last turn** figures come from the
  gateway's usage report (falling back to the same text estimate when none is reported).
- The **context** figure prefers the provider's measured prompt size; a chat that has not run a turn in this
  process yet shows the local estimate from the breakdown, marked `~ estimated` and hatched on the bar.
- The **breakdown** segments are each category's share of the counted tokens, drawn across the measured fill;
  the rows are ranked by size and fold the tail under "+N more".
- Reasoning text that streams before the answer counts toward generation speed, so the trace is not flat while
  the model thinks.
- With a local model (llama.cpp, Ollama, vLLM, LM Studio) the same figures come from Hermes' own counters:
  speed, context and latency work as usual, cost stays `—`, and cache-hit appears only if the server reports
  cached prompt tokens.

The widget is read-only: it subscribes to gateway events, calls those two read-only RPCs and holds no
credential. It makes no request to any outside service and writes no files.

## Compatibility

Built and tested against the Hermes desktop app of December 2026 (Hermes Agent 1.0.7, git install). It needs a
plugin SDK that exposes the `COMPOSER_AREAS.underside` slot and the `host.state` atoms `focusedSessionId`,
`focusedUsage`, `activeSessionId`, `busy`, `awaitingResponse`, `model` and `profile`, and a gateway that answers
`session.context_breakdown`. On an older build on which the gateway cannot answer the RPCs, the card still draws
from whatever the atom carries and says "some figures unavailable" in its footer.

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

The preview takes `?scene=streaming|idle|heavy|fresh|empty`, `&open=1` (pins the card open), `&light=1`.

Shape of the code:

- `desktop/src/format.js` — pure text formatting (rates, durations, USD, shares).
- `desktop/src/usage.js` — pure usage, context and breakdown maths; merges the live atom over the RPC seed.
- `desktop/src/meter.js` — the live meter: folds gateway events into a snapshot and samples the rolling rate.
  Pure and clock-injected, so the tests drive it with a fake clock.
- `desktop/src/model.js` — the SDK side: the atoms the widget reads (`$live`, `$pinned`), the event wiring and
  the two queries.
- `desktop/src/widget.jsx` — the chip and its hover/focus/pin behaviour; `desktop/src/card.jsx` — the card's
  sections; `desktop/src/components/waveform.jsx` — the speed trace.
- `desktop/src/styles.css` — the whole look, theme variables only.
- `tests/preview/` — a browser harness that mounts the real widget in a mock chat on a stub SDK and demo
  fixtures. Every screenshot in this README comes from those demo fixtures, not from a real chat.

A change to the widget is live in the app when the app copies the new `desktop/plugin.js` (Rescan, a linked
checkout, or an app restart); no gateway restart is involved, because the plugin ships no Python backend.

## License

MIT
