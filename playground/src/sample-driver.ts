// Drives a runner the same way tests/test_parity.gd does. Used by tests only.

import type { DialogueValue } from "./model.ts";
import { parse } from "./parser.ts";
import { DialogueRunner } from "./runner.ts";

export interface RunSpec {
  dlg: string;
  start: string;
  variables: Record<string, DialogueValue>;
  inputs: number[];
  events: unknown[];
  final_variables: Record<string, DialogueValue>;
}

export interface RunResult {
  events: unknown[];
  variables: Record<string, DialogueValue>;
}

export function runSample(text: string, spec: RunSpec): RunResult {
  const { resource, errors } = parse(text, spec.dlg);
  if (resource === null) throw new Error(`parse failed: ${errors.join(" | ")}`);
  const runner = new DialogueRunner(() => {});
  for (const [k, v] of Object.entries(spec.variables)) runner.setVariable(k, v);
  const events: unknown[] = [];
  const inputs = [...spec.inputs];
  runner.on("lineShown", (speaker, line) => {
    events.push(["line", speaker, line]);
    runner.advance();
  });
  runner.on("choicesOffered", (options) => {
    events.push(["choices", options]);
    const next = inputs.shift();
    if (next !== undefined) runner.choose(next);
  });
  runner.on("dialogueEnded", () => {
    events.push(["end"]);
  });
  runner.start(resource, spec.start);
  return { events, variables: Object.fromEntries(runner.variables) };
}
