import { describe, expect, it } from "vitest";
import { Session } from "../src/session.ts";
import type { SessionHandlers } from "../src/session.ts";

function make() {
  const log: string[] = [];
  const handlers: SessionHandlers = {
    restarted: () => log.push("restarted"),
    line: (s, t) => log.push(`line:${s}:${t}`),
    choices: (o) => log.push(`choices:${o.join("|")}`),
    ended: () => log.push("ended"),
    variables: (e) => log.push(`vars:${JSON.stringify(e)}`),
    notice: (m) => log.push(`notice:${m}`),
  };
  return { session: new Session(handlers), log };
}

const count = (log: string[], what: string) => log.filter((l) => l === what).length;

describe("session", () => {
  it("reports empty text without errors", () => {
    const { session } = make();
    expect(session.setText("  \n ").kind).toBe("empty");
  });

  it("starts at label start and shows the first line", () => {
    const { session, log } = make();
    expect(session.setText("label start\nA: one\nend\n").kind).toBe("ok");
    expect(log).toContain("line:A:one");
    expect(session.isRunning()).toBe(true);
  });

  it("keeps the last valid dialogue running when new text has errors", () => {
    const { session, log } = make();
    session.setText("label start\nA: one\nend\n");
    const restarts = count(log, "restarted");
    const result = session.setText("label start\njump nowhere\n");
    expect(result.kind).toBe("error");
    expect(count(log, "restarted")).toBe(restarts);
    expect(session.isRunning()).toBe(true);
  });

  it("explains a missing start label with a notice", () => {
    const { session, log } = make();
    session.setText("label other\nA: hi\nend\n");
    expect(log.some((l) => l.startsWith("notice:This dialogue has no"))).toBe(true);
    expect(session.isRunning()).toBe(false);
  });

  it("plays to the end and reports variables", () => {
    const { session, log } = make();
    session.setText("label start\nset x = 1\nA: one\nend\n");
    expect(log).toContain('vars:[["x",1]]');
    session.advance();
    expect(log).toContain("ended");
    expect(session.isRunning()).toBe(false);
  });

  it("offers choices with the line and follows a choice", () => {
    const { session, log } = make();
    session.setText('label start\nA: pick\nchoice\n- "x" -> a\nlabel a\nB: chosen\nend\n');
    expect(log).toContain("choices:x");
    session.choose(0);
    expect(log).toContain("line:B:chosen");
  });

  it("restart resets variables and starts again", () => {
    const { session, log } = make();
    session.setText("label start\nset x = 1\nA: one\nend\n");
    session.restart();
    expect(count(log, "line:A:one")).toBe(2);
    expect(count(log, "vars:[]") > 1).toBe(true);
  });
});
