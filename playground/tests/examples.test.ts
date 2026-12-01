import { describe, expect, it } from "vitest";
import { EXAMPLES } from "../src/examples.ts";
import { parse } from "../src/parser.ts";
import { DialogueRunner } from "../src/runner.ts";

// Choice indexes to answer with; anything beyond the list picks option 0.
const PATHS: Record<string, number[]> = {
  guard: [0],
  shop: [0, 0],
  library: [0, 1, 2],
  tour: [0],
};

describe("built-in examples", () => {
  it("has at least three examples", () => expect(EXAMPLES.length >= 3).toBe(true));

  for (const example of EXAMPLES) {
    it(`${example.id} parses and plays to the end`, () => {
      const { resource, errors } = parse(example.text, `${example.id}.dlg`);
      expect(errors).toEqual([]);
      if (resource === null) throw new Error("unreachable");
      const logs: string[] = [];
      const runner = new DialogueRunner((_l, m) => logs.push(m));
      const inputs = [...(PATHS[example.id] ?? [])];
      let steps = 0;
      runner.on("lineShown", () => {
        steps += 1;
        if (steps < 200) runner.advance();
      });
      runner.on("choicesOffered", () => {
        steps += 1;
        if (steps < 200) runner.choose(inputs.shift() ?? 0);
      });
      runner.start(resource, "start");
      expect(logs).toEqual([]);
      expect(runner.isRunning()).toBe(false);
    });
  }
});
