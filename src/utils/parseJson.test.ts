import { describe, expect, it } from "vitest";
import { tryParseJson } from "./parseJson";

describe("tryParseJson", () => {
  it("parses a valid JSON object", () => {
    const result = tryParseJson('{"a": 1}');
    expect(result).toEqual({ ok: true, value: { a: 1 } });
  });

  it("parses a valid JSON array", () => {
    const result = tryParseJson("[1, 2, 3]");
    expect(result).toEqual({ ok: true, value: [1, 2, 3] });
  });

  it("treats plain sentences as non-JSON, not errors", () => {
    expect(tryParseJson("hello there")).toEqual({ ok: false });
  });

  it("rejects malformed JSON-looking input", () => {
    expect(tryParseJson("{a: 1}")).toEqual({ ok: false });
  });

  it("treats empty / whitespace-only input as non-JSON", () => {
    expect(tryParseJson("   ")).toEqual({ ok: false });
  });
});
