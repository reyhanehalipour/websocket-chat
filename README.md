# WebSocket Chat

A small chat UI over `wss://echo.websocket.org`. Send text or JSON, watch it
echo back, see connection state live.

## Run it

```bash
npm install
npm run dev      # http://localhost:5173
npm run build    # production build -> dist/
npm run test     # unit tests
```

## Structure

```
src/
  types/message.ts       ChatMessage, ConnectionStatus types
  utils/parseJson.ts     pure JSON-detection helper (unit tested)
  utils/id.ts             id generator for message keys
  hooks/useWebSocket.ts   owns the socket lifecycle + message log
  components/
    ConnectionStatus.tsx  status dot + reconnect button
    MessageList.tsx       scrollable log, auto-scroll, empty state
    MessageBubble.tsx     one message, pretty-prints JSON
    MessageComposer.tsx   textarea + send, Enter-to-send
  App.tsx                 wires the hook to the components
```

## What should be tested (beyond what's included)

- `useWebSocket`: connect -> open -> message received -> send -> close, using a
  mock `WebSocket` (jsdom doesn't implement real sockets). Also the
  stale-connection guard: fire a `close` event from a *previous* connection
  after a reconnect and assert it's ignored.
- `MessageComposer`: Enter sends, Shift+Enter doesn't, empty/whitespace
  input doesn't send, input clears after send.
- `MessageBubble`: JSON messages render pretty-printed with the JSON badge;
  text messages render as-is.

`parseJson.test.ts` is included as a working example of the first kind of
test (pure logic, no mocking needed).
