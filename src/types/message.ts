
export type ChatFormat = "text" | "json";

export type ChatDirection = "sent" | "received";

export interface ChatMessage {
  id: string;
  direction: ChatDirection;
  format: ChatFormat;
  /** Raw string exactly as sent over the wire / received from the server. */
  content: string;
  /** Present only when format === "json" and parsing succeeded. */
  parsed?: unknown;
  timestamp: number;
}


export type ConnectionStatus =
  | "idle"
  | "connecting"
  | "open"
  | "closed"
  | "error";
