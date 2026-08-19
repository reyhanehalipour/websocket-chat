import type { ChatMessage } from "../types/message";

interface Props {
  message: ChatMessage;
}

function formatTime(timestamp: number): string {
  return new Date(timestamp).toLocaleTimeString([], {
    hour: "2-digit",
    minute: "2-digit",
    second: "2-digit",
  });
}

export function MessageBubble({ message }: Props) {
  const isSent = message.direction === "sent";
  const displayContent =
    message.format === "json" ? JSON.stringify(message.parsed, null, 2) : message.content;

  return (
    <li className={`message-row message-row--${message.direction}`}>
      <div className={`message-bubble message-bubble--${message.direction}`}>
        <div className="message-meta">
          <span className="message-sender">{isSent ? "You" : "Server"}</span>
          {message.format === "json" && <span className="message-badge">JSON</span>}
          <span className="message-time">{formatTime(message.timestamp)}</span>
        </div>
        <pre className="message-content">{displayContent}</pre>
      </div>
    </li>
  );
}
