// Owns the parsed dialogue and the current runner. No DOM here, so it is easy to test.

import type { DialogueResource, DialogueValue } from "./model.ts";
import { parse } from "./parser.ts";
import { DialogueRunner } from "./runner.ts";

export const SOURCE_NAME = "dialogue.dlg";

export interface SessionHandlers {
  /** A new run is starting (or the dialogue was cleared). Reset the view. */
  restarted(): void;
  line(speaker: string, text: string): void;
  choices(options: string[]): void;
  ended(): void;
  variables(entries: [string, DialogueValue][]): void;
  /** Runner warnings and similar. null clears the notice. */
  notice(message: string | null): void;
}

export type LoadResult = { kind: "empty" } | { kind: "error"; errors: string[] } | { kind: "ok" };

export class Session {
  private resource: DialogueResource | null = null;
  private runner: DialogueRunner | null = null;
  private readonly handlers: SessionHandlers;

  constructor(handlers: SessionHandlers) {
    this.handlers = handlers;
  }

  /**
   * Parse new text. On success the dialogue restarts. On errors the last valid
   * dialogue keeps running untouched.
   */
  setText(text: string): LoadResult {
    if (text.trim() === "") {
      this.resource = null;
      this.restart();
      return { kind: "empty" };
    }
    const { resource, errors } = parse(text, SOURCE_NAME);
    if (resource === null) return { kind: "error", errors };
    this.resource = resource;
    this.restart();
    return { kind: "ok" };
  }

  restart(): void {
    const resource = this.resource;
    this.runner = null;
    this.handlers.restarted();
    this.handlers.variables([]);
    this.handlers.notice(null);
    if (resource === null) return;
    if (!resource.labels.has("start")) {
      this.handlers.notice('This dialogue has no "label start". Add one to begin playing.');
      return;
    }
    const runner = new DialogueRunner((_level, message) => this.handlers.notice(message));
    const snapshot = (): void => this.handlers.variables([...runner.variables.entries()]);
    runner.on("lineShown", (speaker, text) => {
      snapshot();
      this.handlers.line(speaker, text);
    });
    runner.on("choicesOffered", (options) => {
      snapshot();
      this.handlers.choices(options);
    });
    runner.on("dialogueEnded", () => {
      snapshot();
      this.handlers.ended();
    });
    this.runner = runner;
    runner.start(resource, "start");
  }

  advance(): void {
    this.runner?.advance();
  }

  choose(index: number): void {
    this.runner?.choose(index);
  }

  isRunning(): boolean {
    return this.runner?.isRunning() ?? false;
  }
}
