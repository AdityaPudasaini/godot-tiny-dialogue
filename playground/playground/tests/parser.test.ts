import { describe, expect, it } from "vitest";
import { parse } from "../src/parser.ts";

describe("parser", () => {
  it("parses labels, lines and end", () => {
    const { resource, errors } = parse("label start\nGuard: Hi\nend\n");
    expect(errors).toEqual([]);
    expect(resource).toBeTruthy();
    expect(resource?.labels.get("start")).toBe(0);
    expect(resource?.nodes).toHaveLength(2);
    expect(resource?.nodes[0]?.speaker).toBe("Guard");
  });

  it("reports the line number of an unknown label", () => {
    const { resource, errors } = parse("label a\njump nowhere\n", "x.dlg");
    expect(resource).toBeNull();
    expect(errors[0]).toBe("x.dlg:2: unknown label 'nowhere'");
  });

  it("parses set values", () => {
    const { resource } = parse('label a\nset x = 3\nset y = "hi"\nset z = true\nend\n');
    expect(resource?.nodes[0]?.value).toBe(3);
    expect(resource?.nodes[1]?.value).toBe("hi");
    expect(resource?.nodes[2]?.value).toBe(true);
  });

  it("keeps colons in line text", () => {
    const { resource } = parse("label a\nGuard: Time: 3pm\n");
    expect(resource?.nodes[0]?.text).toBe("Time: 3pm");
  });
});
