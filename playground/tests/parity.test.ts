// Runs the samples shared with the GDScript addon (tests/samples).
import { readdirSync, readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { parse } from "../src/parser.ts";
import { runSample } from "../src/sample-driver.ts";
import type { RunSpec } from "../src/sample-driver.ts";

const SAMPLES = new URL("../../tests/samples/", import.meta.url);

function readText(rel: string): string {
  return readFileSync(new URL(rel, SAMPLES), "utf8");
}

function specs<T>(folder: string): [string, T][] {
  return readdirSync(new URL(`${folder}/`, SAMPLES))
    .filter((f) => f.endsWith(".json"))
    .sort()
    .map((f) => [f, JSON.parse(readText(`${folder}/${f}`)) as T]);
}

describe("parity: error samples", () => {
  const all = specs<{ dlg: string; errors: string[] }>("errors");
  it("has samples", () => expect(all.length > 0).toBe(true));
  for (const [file, spec] of all) {
    it(file, () => {
      const { resource, errors } = parse(readText(`dlg/${spec.dlg}`), spec.dlg);
      expect(resource).toBeNull();
      expect(errors).toEqual(spec.errors);
    });
  }
});

describe("parity: run samples", () => {
  const all = specs<RunSpec>("run");
  it("has samples", () => expect(all.length > 0).toBe(true));
  for (const [file, spec] of all) {
    it(file, () => {
      const result = runSample(readText(`dlg/${spec.dlg}`), spec);
      expect(result.events).toEqual(spec.events);
      expect(result.variables).toEqual(spec.final_variables);
    });
  }
});
