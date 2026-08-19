import { useWebSocket } from "./hooks/useWebSocket";
import { ConnectionStatus } from "./components/ConnectionStatus";
import { MessageList } from "./components/MessageList";
import { MessageComposer } from "./components/MessageComposer";
import "./App.css";

// echo.websocket.org sends back whatever it receives — ideal for
// demonstrating the send/receive flow without needing a backend.
const WS_URL = "wss://echo.websocket.org";

function App() {
  const { status, messages, errorMessage, sendMessage, reconnect } = useWebSocket(WS_URL);

  return (
    <div className="app">
      <header className="app-header">
        <div>
          <h1>WebSocket Chat</h1>
          <p className="app-subtitle">{WS_URL}</p>
        </div>
        <ConnectionStatus status={status} errorMessage={errorMessage} onReconnect={reconnect} />
      </header>

      <main className="chat-panel">
        <MessageList messages={messages} />
        <MessageComposer disabled={status !== "open"} onSend={sendMessage} />
      </main>
    </div>
  );
}

export default App;
