import { afterEach, describe, expect, it, vi } from "vitest";
import { NOTE_LIMIT, noteKey, noteTemplate, readNote, saveNote } from "./studyNotesStorage";

afterEach(() => {
  vi.restoreAllMocks();
  localStorage.clear();
});

describe("study notes", () => {
  it("preserves whitespace and multiline notes", () => {
    expect(saveNote("two-sum", "  Hash map\nO(n)")).toBe(true);
    expect(readNote("two-sum")).toBe("  Hash map\nO(n)");
  });

  it("isolates notes by problem", () => {
    saveNote("a", "first");
    saveNote("b", "second");
    expect(readNote("a")).toBe("first");
    expect(readNote("b")).toBe("second");
  });

  it("removes empty notes", () => {
    saveNote("a", "first");
    expect(saveNote("a", "  ")).toBe(true);
    expect(localStorage.getItem(noteKey("a"))).toBeNull();
  });

  it("rejects oversized notes without losing the old value", () => {
    saveNote("a", "original");
    expect(saveNote("a", "x".repeat(NOTE_LIMIT + 1))).toBe(false);
    expect(readNote("a")).toBe("original");
  });

  it("reports storage failures", () => {
    vi.spyOn(localStorage, "setItem").mockImplementation(() => {
      throw new Error("Quota");
    });
    expect(saveNote("a", "text")).toBe(false);
  });

  it("recovers when storage cannot be read", () => {
    vi.spyOn(localStorage, "getItem").mockImplementation(() => {
      throw new Error("Blocked");
    });
    expect(readNote("a")).toBe("");
  });

  it("provides a short complexity template", () => {
    expect(noteTemplate()).toContain("Time complexity");
    expect(noteTemplate().length).toBeLessThan(NOTE_LIMIT);
  });
});
