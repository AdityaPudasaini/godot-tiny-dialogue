import type { DialogueValue } from "./model.ts";

function format(value: DialogueValue): string {
  return typeof value === "string" ? JSON.stringify(value) : String(value);
}

/** Read-only table of the runner's variables; rows that just changed flash. */
export class VariablesView {
  private previous = new Map<string, string>();
  private readonly body: HTMLElement;
  private readonly emptyNote: HTMLElement;
  private readonly table: HTMLElement;

  constructor(table: HTMLElement, body: HTMLElement, emptyNote: HTMLElement) {
    this.table = table;
    this.body = body;
    this.emptyNote = emptyNote;
  }

  render(entries: [string, DialogueValue][]): void {
    const next = new Map<string, string>();
    this.body.replaceChildren();
    for (const [name, value] of entries) {
      const shown = format(value);
      next.set(name, shown);
      const row = document.createElement("tr");
      if (this.previous.get(name) !== shown) row.className = "changed";
      const th = document.createElement("th");
      th.scope = "row";
      th.textContent = name;
      const td = document.createElement("td");
      td.textContent = shown;
      row.append(th, td);
      this.body.append(row);
    }
    this.previous = next;
    this.table.hidden = entries.length === 0;
    this.emptyNote.hidden = entries.length !== 0;
  }
}
