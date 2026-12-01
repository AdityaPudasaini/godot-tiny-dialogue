const KEY = "tiny-dialogue-playground:draft:v1";

export function loadDraft(): string | null {
  try {
    return localStorage.getItem(KEY);
  } catch {
    return null;
  }
}

export function saveDraft(text: string): void {
  try {
    localStorage.setItem(KEY, text);
  } catch {
    // Storage can be blocked or full; the playground works without it.
  }
}
