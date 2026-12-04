import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it } from "vitest";
import { StudyNotes } from "./StudyNotes";
import { readNote } from "./studyNotesStorage";

afterEach(() => {
  cleanup();
  localStorage.clear();
});

describe("StudyNotes", () => {
  it("saves edits and restores them after remounting", () => {
    const first = render(<StudyNotes problemId="a" />);
    fireEvent.click(screen.getByText("Study notes"));
    fireEvent.change(screen.getByLabelText("Your approach"), { target: { value: "Use a stack" } });
    expect(readNote("a")).toBe("Use a stack");
    first.unmount();
    render(<StudyNotes problemId="a" />);
    fireEvent.click(screen.getByText("Study notes"));
    expect(screen.getByLabelText("Your approach")).toHaveValue("Use a stack");
  });

  it("requires confirmation before clearing notes", () => {
    render(<StudyNotes problemId="a" />);
    fireEvent.click(screen.getByText("Study notes"));
    fireEvent.click(screen.getByRole("button", { name: "Use template" }));
    fireEvent.click(screen.getByRole("button", { name: "Clear" }));
    fireEvent.click(screen.getByRole("button", { name: "Cancel" }));
    expect(readNote("a")).toContain("Approach");
    fireEvent.click(screen.getByRole("button", { name: "Clear" }));
    fireEvent.click(screen.getByRole("button", { name: "Delete" }));
    expect(readNote("a")).toBe("");
  });
});
