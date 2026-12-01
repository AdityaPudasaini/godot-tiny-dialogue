// Phase 1 placeholder: proves the build and Pages pipeline, and runs the
// parser and runner in the browser by playing the guard sample.

import { parse } from "./parser.ts";
import { DialogueRunner } from "./runner.ts";

const GUARD = `label start
Guard: Halt! Who goes there?
choice
- "A traveler." -> traveler
- "None of your business." -> rude

label traveler
set met_guard = true
Guard: Then pass, traveler.
end

label rude
Guard: Watch your tone.
end
`;

function transcript(): string {
  const { resource, errors } = parse(GUARD, "guard.dlg");
  if (resource === null) return errors.join("\n");
  const out: string[] = [];
  const runner = new DialogueRunner();
  runner.on("lineShown", (speaker, text) => {
    out.push(`${speaker}: ${text}`);
    runner.advance();
  });
  runner.on("choicesOffered", (options) => {
    out.push(`[choices] ${options.join(" | ")}`);
    out.push("> picked: " + (options[0] ?? ""));
    runner.choose(0);
  });
  runner.on("dialogueEnded", () => out.push("[end]"));
  runner.start(resource, "start");
  return out.join("\n");
}

const pre = document.querySelector<HTMLPreElement>("#transcript");
if (pre) pre.textContent = transcript();
