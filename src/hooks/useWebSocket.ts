import { useCallback, useEffect, useReducer, useRef } from "react";
import type { ChatMessage, ConnectionStatus } from "../types/message";
import { createId } from "../utils/id";
import { tryParseJson } from "../utils/parseJson";

interface State {
  status: ConnectionStatus;
  messages: ChatMessage[];
  errorMessage: string | null;
}

type Action =
  | { type: "CONNECTING" }
  | { type: "OPEN" }
  | { type: "CLOSED" }
  | { type: "ERROR"; message: string }
  | { type: "MESSAGE_ADDED"; message: ChatMessage };

const initialState: State = {
  status: "idle",
  messages: [],
  errorMessage: null,
};

// A reducer keeps "what happens on each socket event" in one place and
// testable without touching React or a real WebSocket. It also rules out
// invalid combinations you'd get from separate useState calls, e.g.
// status === "open" while errorMessage is still set from a previous try.
function reducer(state: State, action: Action): State {
  switch (action.type) {
    case "CONNECTING":
      return { ...state, status: "connecting", errorMessage: null };
    case "OPEN":
      return { ...state, status: "open", errorMessage: null };
    case "CLOSED":
      return { ...state, status: "closed" };
    case "ERROR":
      return { ...state, status: "error", errorMessage: action.message };
    case "MESSAGE_ADDED":
      return { ...state, messages: [...state.messages, action.message] };
    default:
      return state;
  }
}

export interface UseWebSocketResult {
  status: ConnectionStatus;
  messages: ChatMessage[];
  errorMessage: string | null;
  /** Sends `raw` as-is. If it parses as JSON it's tagged/stored as JSON. */
  sendMessage: (raw: string) => void;
  /** Closes the current socket (if any) and opens a fresh one. */
  reconnect: () => void;
}


export function useWebSocket(url: string): UseWebSocketResult {
  const [state, dispatch] = useReducer(reducer, initialState);
  const socketRef = useRef<WebSocket | null>(null);

  const connectionIdRef = useRef(0);

  const openConnection = useCallback(() => {

    socketRef.current?.close();

    const connectionId = ++connectionIdRef.current;
    dispatch({ type: "CONNECTING" });

    const socket = new WebSocket(url);
    socketRef.current = socket;

    socket.onopen = () => {
      if (connectionIdRef.current !== connectionId) return;
      dispatch({ type: "OPEN" });
    };

    socket.onmessage = (event: MessageEvent<string>) => {
      if (connectionIdRef.current !== connectionId) return;
      const parsed = tryParseJson(event.data);
      dispatch({
        type: "MESSAGE_ADDED",
        message: {
          id: createId(),
          direction: "received",
          format: parsed.ok ? "json" : "text",
          content: event.data,
          parsed: parsed.ok ? parsed.value : undefined,
          timestamp: Date.now(),
        },
      });
    };

    socket.onerror = () => {
      if (connectionIdRef.current !== connectionId) return;
   
      dispatch({ type: "ERROR", message: "Connection error." });
    };

    socket.onclose = () => {
      if (connectionIdRef.current !== connectionId) return;
      dispatch({ type: "CLOSED" });
    };
  }, [url]);

  useEffect(() => {
    openConnection();
    return () => {
      connectionIdRef.current++; 
      socketRef.current?.close();
    };
  }, [openConnection]);

  const sendMessage = useCallback((raw: string) => {
    const trimmed = raw.trim();
    if (!trimmed) return; 

    const socket = socketRef.current;
    if (!socket || socket.readyState !== WebSocket.OPEN) {
      dispatch({
        type: "ERROR",
        message: "Cannot send: connection is not open.",
      });
      return;
    }

    const parsed = tryParseJson(trimmed);
    socket.send(trimmed);
    dispatch({
      type: "MESSAGE_ADDED",
      message: {
        id: createId(),
        direction: "sent",
        format: parsed.ok ? "json" : "text",
        content: trimmed,
        parsed: parsed.ok ? parsed.value : undefined,
        timestamp: Date.now(),
      },
    });
  }, []);

  return {
    status: state.status,
    messages: state.messages,
    errorMessage: state.errorMessage,
    sendMessage,
    reconnect: openConnection,
  };
}
