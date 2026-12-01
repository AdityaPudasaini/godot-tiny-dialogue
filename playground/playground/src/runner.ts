// Port of addons/tiny_dialogue/core/dialogue_runner.gd.

import type { DialogueNode, DialogueResource, DialogueValue } from "./model.ts";

export type LogLevel = "warning" | "error";
export type Logger = (level: LogLevel, message: string) => void;

export interface RunnerEvents {
  /** A new line is ready to display. */
  lineShown: (speaker: string, text: string) => void;
  /** The player must pick one; call choose(index). */
  choicesOffered: (options: string[]) => void;
  /** The conversation finished. */
  dialogueEnded: () => void;
}

type Waiting = "none" | "line" | "choice";

const MAX_STEPS = 10000;

const consoleLogger: Logger = (level, message) => {
  if (level === "error") console.error(message);
  else console.warn(message);
};

export class DialogueRunner {
  /** Dialogue state: variables and visited labels. */
  readonly variables = new Map<string, DialogueValue>();
  readonly visited: string[] = [];

  private resource: DialogueResource | null = null;
  private index = 0;
  private running = false;
  private waiting: Waiting = "none";
  private readonly log: Logger;
  private readonly lineHandlers: RunnerEvents["lineShown"][] = [];
  private readonly choiceHandlers: RunnerEvents["choicesOffered"][] = [];
  private readonly endHandlers: RunnerEvents["dialogueEnded"][] = [];

  constructor(log?: Logger) {
    this.log = log ?? consoleLogger;
  }

  on<K extends keyof RunnerEvents>(event: K, handler: RunnerEvents[K]): void {
    if (event === "lineShown") this.lineHandlers.push(handler as RunnerEvents["lineShown"]);
    else if (event === "choicesOffered") this.choiceHandlers.push(handler as RunnerEvents["choicesOffered"]);
    else this.endHandlers.push(handler as RunnerEvents["dialogueEnded"]);
  }

  isRunning(): boolean {
    return this.running;
  }

  /** Begin a conversation at `label`. Ignored with a warning if one is running. */
  start(resource: DialogueResource, label: string = "start"): void {
    if (this.running) {
      this.log("warning", "DialogueRunner.start() ignored: a dialogue is already running.");
      return;
    }
    this.resource = resource;
    this.running = true;
    if (!this.gotoLabel(label)) {
      this.finish();
      return;
    }
    this.step();
  }

  /** Move past the current line. Does nothing while choices are on offer. */
  advance(): void {
    if (this.waiting !== "line") return;
    this.waiting = "none";
    this.index += 1;
    this.step();
  }

  /** Pick a choice option by index. */
  choose(index: number): void {
    const res = this.resource;
    if (this.waiting !== "choice" || res === null) return;
    const options = res.nodes[this.index]?.options ?? [];
    if (index < 0 || index >= options.length) {
      this.log("warning", `DialogueRunner.choose(): index ${index} out of range.`);
      return;
    }
    this.waiting = "none";
    if (this.gotoLabel(options[index]?.target ?? "")) this.step();
    else this.finish();
  }

  setVariable(name: string, value: DialogueValue): void {
    this.variables.set(name, value);
  }

  getVariable(name: string, fallback: DialogueValue | null = null): DialogueValue | null {
    return this.variables.get(name) ?? fallback;
  }

  private gotoLabel(label: string): boolean {
    const res = this.resource;
    const idx = res?.labels.get(label);
    if (res === null || idx === undefined) {
      this.log("error", `DialogueRunner: missing label '${label}' in ${res?.sourcePath ?? ""}`);
      return false;
    }
    this.index = idx;
    if (!this.visited.includes(label)) this.visited.push(label);
    return true;
  }

  private step(): void {
    const res = this.resource;
    if (res === null) return;
    let steps = 0;
    while (this.running) {
      steps += 1;
      if (steps > MAX_STEPS) {
        this.log("error", `DialogueRunner: more than ${MAX_STEPS} steps without input, possible jump loop.`);
        this.finish();
        return;
      }
      const node = res.nodes[this.index];
      if (node === undefined) {
        this.finish();
        return;
      }
      switch (node.type) {
        case "line": {
          // A line directly followed by a choice is shown together with its options.
          const nextIndex = this.index + 1;
          const next = res.nodes[nextIndex];
          if (next !== undefined && next.type === "choice" && next.options.length > 0) {
            this.index = nextIndex;
            this.waiting = "choice";
            this.emitLine(node);
            // A line handler may already have chosen or ended things.
            if (this.running && this.waiting === "choice" && this.index === nextIndex) {
              this.emitChoices(next);
            }
            return;
          }
          this.waiting = "line";
          this.emitLine(node);
          return;
        }
        case "choice":
          if (node.options.length === 0) {
            this.log("warning", "DialogueRunner: choice with no options, skipping.");
            this.index += 1;
            continue;
          }
          this.waiting = "choice";
          this.emitChoices(node);
          return;
        case "set":
          this.variables.set(node.variable, node.value as DialogueValue);
          this.index += 1;
          break;
        case "jump":
          if (node.condition === "" || isTruthy(this.getVariable(node.condition))) {
            if (!this.gotoLabel(node.target)) {
              this.finish();
              return;
            }
          } else {
            this.index += 1;
          }
          break;
        case "end":
          this.finish();
          return;
      }
    }
  }

  private emitLine(node: DialogueNode): void {
    for (const h of [...this.lineHandlers]) h(node.speaker, node.text);
  }

  private emitChoices(node: DialogueNode): void {
    const texts = node.options.map((o) => o.text);
    for (const h of [...this.choiceHandlers]) h(texts);
  }

  private finish(): void {
    this.running = false;
    this.waiting = "none";
    for (const h of [...this.endHandlers]) h();
  }
}

function isTruthy(v: DialogueValue | null): boolean {
  return v !== null && Boolean(v);
}
