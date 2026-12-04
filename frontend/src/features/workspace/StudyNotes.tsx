import { useId, useState } from "react";
import { NOTE_LIMIT, noteTemplate, readNote, saveNote } from "./studyNotesStorage";
import "./StudyNotes.css";

export function StudyNotes({ problemId }: { problemId: string }) {
  // The parent keys this component by problem ID, not by programming language.
  const [text, setText] = useState(() => readNote(problemId));
  const [status, setStatus] = useState<"idle" | "saved" | "error">("idle");
  const [confirmClear, setConfirmClear] = useState(false);
  const inputId = useId();
  const helpId = useId();

  function update(value: string) {
    setText(value);
    setStatus(saveNote(problemId, value) ? "saved" : "error");
    setConfirmClear(false);
  }

  function download() {
    const blob = new Blob([text], { type: "text/plain;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = `${problemId.replace(/[^a-zA-Z0-9_-]/g, "-")}-notes.txt`;
    link.click();
    window.setTimeout(() => URL.revokeObjectURL(url), 1000);
  }

  return (
    <details className="study-notes">
      <summary>
        <span>Study notes</span>
        <span className="study-notes-summary">{text.trim() ? "Notes added" : "Personal notebook"}</span>
      </summary>
      <div className="study-notes-body">
        <div className="study-notes-toolbar">
          <label htmlFor={inputId}>Your approach</label>
          <span>
            {text.length.toLocaleString()} / {NOTE_LIMIT.toLocaleString()}
          </span>
        </div>
        <textarea
          id={inputId}
          aria-describedby={helpId}
          value={text}
          maxLength={NOTE_LIMIT}
          rows={7}
          placeholder="Ideas, edge cases, complexity…"
          onChange={(event) => update(event.target.value)}
        />
        <div className="study-notes-toolbar">
          <button type="button" disabled={Boolean(text.trim())} onClick={() => update(noteTemplate())}>
            Use template
          </button>
          <button type="button" disabled={!text.trim()} onClick={download}>
            Export .txt
          </button>
          <button type="button" disabled={!text.trim()} onClick={() => setConfirmClear(true)}>
            Clear
          </button>
        </div>
        {confirmClear && (
          <div className="study-notes-confirm">
            <span>Delete these notes?</span>
            <button type="button" onClick={() => update("")}>
              Delete
            </button>
            <button type="button" onClick={() => setConfirmClear(false)}>
              Cancel
            </button>
          </div>
        )}
        <p id={helpId} className="study-notes-status" role="status">
          {status === "error"
            ? "Could not save locally. Export your notes before leaving."
            : status === "saved"
              ? "Saved on this browser"
              : "Stored on this browser"}
        </p>
      </div>
    </details>
  );
}
