// Plain textarea with a line-number gutter and error-line markers.

const LINE_HEIGHT = 21; // keep in sync with style.css

export class EditorView {
  private readonly textarea: HTMLTextAreaElement;
  private readonly gutter: HTMLElement;
  private errorLines = new Set<number>();

  constructor(textarea: HTMLTextAreaElement, gutter: HTMLElement, onInput: (text: string) => void) {
    this.textarea = textarea;
    this.gutter = gutter;
    textarea.addEventListener("input", () => {
      this.renderGutter();
      onInput(textarea.value);
    });
    textarea.addEventListener("scroll", () => {
      gutter.scrollTop = textarea.scrollTop;
    });
  }

  getText(): string {
    return this.textarea.value;
  }

  setText(text: string): void {
    this.textarea.value = text;
    this.errorLines = new Set();
    this.renderGutter();
  }

  showErrorLines(lines: number[]): void {
    this.errorLines = new Set(lines);
    this.renderGutter();
  }

  /** Select a whole line (1-based) and bring it into view. */
  focusLine(lineNumber: number): void {
    const lines = this.textarea.value.split("\n");
    let start = 0;
    for (let i = 0; i < lineNumber - 1 && i < lines.length; i++) start += (lines[i] ?? "").length + 1;
    const end = start + (lines[lineNumber - 1] ?? "").length;
    this.textarea.focus();
    this.textarea.setSelectionRange(start, end);
    this.textarea.scrollTop = Math.max(0, lineNumber - 3) * LINE_HEIGHT;
  }

  private renderGutter(): void {
    const count = this.textarea.value.split("\n").length;
    const rows: HTMLElement[] = [];
    for (let n = 1; n <= count; n++) {
      const row = document.createElement("div");
      row.textContent = String(n);
      if (this.errorLines.has(n)) row.className = "err";
      rows.push(row);
    }
    this.gutter.replaceChildren(...rows);
    this.gutter.scrollTop = this.textarea.scrollTop;
  }
}
