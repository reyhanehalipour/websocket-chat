import { useState, type FormEvent, type KeyboardEvent } from "react";
import { tryParseJson } from "../utils/parseJson";

interface Props {
  disabled: boolean;
  onSend: (raw: string) => void;
}

export function MessageComposer({ disabled, onSend }: Props) {
  const [draft, setDraft] = useState("");

  const trimmed = draft.trim();
  const looksLikeJson = /^[{[]/.test(trimmed);
  const isInvalidJson = looksLikeJson && !tryParseJson(trimmed).ok;
  // Note: invalid JSON is *warned about*, not blocked — a message that
  // starts with "{" but isn't meant as JSON (e.g. "{sigh}") is still
  // valid plain text, and it's not this component's job to guess intent.
  const canSend = trimmed.length > 0 && !disabled;

  function handleSubmit(event: FormEvent) {
    event.preventDefault();
    if (!canSend) return;
    onSend(trimmed);
    setDraft("");
  }

  // Enter sends, Shift+Enter inserts a newline — the convention people
  // already expect from chat apps.
  function handleKeyDown(event: KeyboardEvent<HTMLTextAreaElement>) {
    if (event.key === "Enter" && !event.shiftKey) {
      event.preventDefault();
      handleSubmit(event);
    }
  }

  return (
    <form className="composer" onSubmit={handleSubmit}>
      <textarea
        className="composer-input"
        placeholder={disabled ? "Waiting for connection…" : "Type text, or { \"a\": 1 } for JSON"}
        value={draft}
        onChange={(event) => setDraft(event.target.value)}
        onKeyDown={handleKeyDown}
        disabled={disabled}
        rows={2}
        aria-label="Message"
        aria-invalid={isInvalidJson}
      />
      <div className="composer-footer">
        <span className="composer-hint">
          {isInvalidJson ? "Looks like JSON but doesn't parse — it'll be sent as plain text." : "\u00A0"}
        </span>
        <button type="submit" className="send-button" disabled={!canSend}>
          Send
        </button>
      </div>
    </form>
  );
}
