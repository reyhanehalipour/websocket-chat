import type { ConnectionStatus as Status } from "../types/message";

interface Props {
  status: Status;
  errorMessage: string | null;
  onReconnect: () => void;
}

const STATUS_COPY: Record<Status, string> = {
  idle: "Not connected",
  connecting: "Connecting…",
  open: "Connected",
  closed: "Disconnected",
  error: "Connection error",
};

export function ConnectionStatus({ status, errorMessage, onReconnect }: Props) {
  const showReconnect = status === "closed" || status === "error";

  return (
    <div className="connection-status" role="status">
      <span className={`status-dot status-dot--${status}`} aria-hidden="true" />
      <span className="status-text">
        {STATUS_COPY[status]}
        {status === "error" && errorMessage ? `: ${errorMessage}` : null}
      </span>
      {showReconnect && (
        <button type="button" className="reconnect-button" onClick={onReconnect}>
          Reconnect
        </button>
      )}
    </div>
  );
}
