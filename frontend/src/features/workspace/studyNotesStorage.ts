export const NOTE_LIMIT = 6000;

const PREFIX = "rock-em:study-note:";

export function noteKey(problemId: string) {
  return PREFIX + encodeURIComponent(problemId);
}

export function readNote(problemId: string): string {
  try {
    return (localStorage.getItem(noteKey(problemId)) ?? "").slice(0, NOTE_LIMIT);
  } catch {
    return "";
  }
}

export function saveNote(problemId: string, text: string): boolean {
  try {
    if (text.length > NOTE_LIMIT) return false;
    if (text.trim()) localStorage.setItem(noteKey(problemId), text);
    else localStorage.removeItem(noteKey(problemId));
    return true;
  } catch {
    return false;
  }
}

export function noteTemplate() {
  return "Approach\n\nTime complexity\n\nSpace complexity\n\nWhat I would change\n";
}
