import { EXAMPLES } from "./examples.ts";
import { EditorView } from "./editor.ts";
import { PlayerView } from "./player.ts";
import { Session, SOURCE_NAME } from "./session.ts";
import { loadDraft, saveDraft } from "./storage.ts";
import { VariablesView } from "./variables.ts";

function el<T extends HTMLElement>(id: string): T {
  const found = document.getElementById(id);
  if (found === null) throw new Error(`Missing element #${id}`);
  return found as T;
}

const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
const DEBOUNCE_MS = 500;

const notice = el("notice");
const status = el("status");
const errorBox = el("error-box");
const errorList = el("errors");
const picker = el<HTMLSelectElement>("examples");

// ---- views -------------------------------------------------------------
const variables = new VariablesView(el("vars"), el("vars-body"), el("vars-empty"));

const player: PlayerView = new PlayerView(
  {
    box: el("dialogue-box"),
    speaker: el("speaker"),
    text: el("text"),
    choices: el("choices"),
    indicator: el("indicator"),
    live: el("live"),
  },
  {
    advance: () => session.advance(),
    choose: (index) => session.choose(index),
    restart: () => session.restart(),
  },
  reducedMotion,
);

const session: Session = new Session({
  restarted: () => player.reset(),
  line: (speaker, text) => player.showLine(speaker, text),
  choices: (options) => player.showChoices(options),
  ended: () => player.end(),
  variables: (entries) => variables.render(entries),
  notice: (message) => {
    notice.textContent = message ?? "";
    notice.hidden = !message;
  },
});

const editor = new EditorView(el<HTMLTextAreaElement>("editor"), el("gutter"), (text) => scheduleApply(text));

// ---- applying text -----------------------------------------------------
let timer = 0;
let loadedExampleText: string | null = null;

function scheduleApply(text: string): void {
  window.clearTimeout(timer);
  timer = window.setTimeout(() => apply(text), DEBOUNCE_MS);
}

function apply(text: string): void {
  saveDraft(text);
  const result = session.setText(text);
  if (result.kind === "error") {
    showErrors(result.errors);
    status.textContent = "Fix the errors above. The last valid dialogue keeps running.";
    return;
  }
  clearErrors();
  if (result.kind === "empty") {
    player.setMessage("Write a dialogue on the left, or pick an example.");
    status.textContent = "";
  } else {
    status.textContent = "Dialogue loaded and restarted.";
  }
}

function clearErrors(): void {
  errorList.replaceChildren();
  errorBox.hidden = true;
  editor.showErrorLines([]);
}

function showErrors(errors: string[]): void {
  const prefix = new RegExp(`^${SOURCE_NAME.replace(".", "\\.")}:(\\d+): `);
  const lines: number[] = [];
  const items = errors.map((message) => {
    const item = document.createElement("li");
    const match = prefix.exec(message);
    if (match === null) {
      item.textContent = message;
      return item;
    }
    const line = Number(match[1]);
    lines.push(line);
    const button = document.createElement("button");
    button.type = "button";
    button.className = "error-item";
    button.textContent = message;
    button.addEventListener("click", () => editor.focusLine(line));
    item.append(button);
    return item;
  });
  errorList.replaceChildren(...items);
  errorBox.hidden = false;
  editor.showErrorLines(lines);
}

// ---- examples picker ---------------------------------------------------
for (const example of EXAMPLES) {
  const option = document.createElement("option");
  option.value = example.id;
  option.textContent = example.title;
  picker.append(option);
}

picker.addEventListener("change", () => {
  const example = EXAMPLES.find((e) => e.id === picker.value);
  if (example === undefined) return;
  const current = editor.getText();
  if (current.trim() !== "" && current !== loadedExampleText) {
    if (!window.confirm("Replace the text in the editor with this example?")) {
      picker.value = "";
      return;
    }
  }
  loadedExampleText = example.text;
  editor.setText(example.text);
  window.clearTimeout(timer);
  apply(example.text);
  // So Enter / Space continue the dialogue straight away.
  el("dialogue-box").focus();
});

// ---- keyboard ----------------------------------------------------------
document.addEventListener("keydown", (event) => {
  if (event.key !== "Enter" && event.key !== " ") return;
  if (event.ctrlKey || event.metaKey || event.altKey) return;
  const target = event.target as HTMLElement | null;
  if (target?.closest("textarea, input, select, button, a")) return;
  event.preventDefault();
  player.activate();
});

el("restart").addEventListener("click", () => {
  session.restart();
  el("dialogue-box").focus();
});

// ---- start -------------------------------------------------------------
const draft = loadDraft();
const initial = draft !== null && draft.trim() !== "" ? draft : EXAMPLES[0]?.text ?? "";
if (draft === null || draft.trim() === "") {
  loadedExampleText = initial;
  picker.value = EXAMPLES[0]?.id ?? "";
}
editor.setText(initial);
apply(initial);
