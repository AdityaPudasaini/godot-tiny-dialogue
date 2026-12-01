import { describe, expect, it } from "vitest";
import { parse } from "../src/parser.ts";
import { DialogueRunner } from "../src/runner.ts";

function load(src: string) {
  const { resource, errors } = parse(src, "t.dlg");
  if (resource === null) throw new Error(errors.join("\n"));
  return resource;
}

describe("runner", () => {
  it("emits a line, then ends after advance", () => {
    const runner = new DialogueRunner(() => {});
    const seen: string[] = [];
    runner.on("lineShown", (s, t) => seen.push(`${s}:${t}`));
    runner.on("dialogueEnded", () => seen.push("end"));
    runner.start(load("label start\nA: one\nend\n"));
    expect(seen).toEqual(["A:one"]);
    runner.advance();
    expect(seen).toEqual(["A:one", "end"]);
  });

  it("offers choices together with the line before them", () => {
    const runner = new DialogueRunner(() => {});
    const seen: string[] = [];
    runner.on("lineShown", (_s, t) => seen.push(t));
    runner.on("choicesOffered", (o) => seen.push(o.join(",")));
    runner.start(load('label start\nA: question\nchoice\n- "x" -> a\n- "y" -> a\nlabel a\nend\n'));
    expect(seen).toEqual(["question", "x,y"]);
    runner.advance(); // no-op while choices are on offer
    expect(runner.isRunning()).toBe(true);
    runner.choose(0);
    expect(runner.isRunning()).toBe(false);
  });

  it("ignores start() while running, with a warning", () => {
    const logs: string[] = [];
    const runner = new DialogueRunner((_l, m) => logs.push(m));
    const res = load("label start\nA: one\nend\n");
    runner.start(res);
    runner.start(res);
    expect(logs).toHaveLength(1);
    expect(runner.isRunning()).toBe(true);
  });

  it("logs an error for a missing start label and ends", () => {
    const logs: string[] = [];
    const runner = new DialogueRunner((_l, m) => logs.push(m));
    runner.start(load("label a\nend\n"), "nope");
    expect(logs[0]).toContain("missing label 'nope'");
    expect(runner.isRunning()).toBe(false);
  });

  it("does not treat prototype names as set variables", () => {
    const runner = new DialogueRunner(() => {});
    expect(runner.getVariable("constructor")).toBeNull();
  });
});
