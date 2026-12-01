// Port of addons/tiny_dialogue/core/dialogue_parser.gd.
// Keep behavior and error messages identical; tests/samples checks this.

import type { DialogueNode, DialogueResource, DialogueValue, NodeType } from "./model.ts";
import { createNode } from "./model.ts";

export interface ParseResult {
  /** null when there are errors. */
  resource: DialogueResource | null;
  /** "file:line: message" strings. Empty on success. */
  errors: string[];
}

const OPTION_RE = /^-\s*"(.*)"\s*->\s*(\S+)$/;
const SET_RE = /^set\s+(\w+)\s*=\s*(.+)$/;
const IF_RE = /^if\s+(\w+)\s*->\s*(\S+)$/;
const JUMP_RE = /^jump\s+(\S+)$/;
const LINE_RE = /^([^:]*):\s*(.+)$/;
const INT_RE = /^[+-]?\d+$/;
const FLOAT_RE = /^[+-]?(\d+\.?\d*|\.\d+)([eE][+-]?\d+)?$/;

export function parse(text: string, sourcePath: string = "<string>"): ParseResult {
  const errors: string[] = [];
  const err = (line: number, message: string): void => {
    errors.push(`${sourcePath}:${line}: ${message}`);
  };
  const res: DialogueResource = { labels: new Map(), nodes: [], sourcePath };
  let currentChoice: DialogueNode | null = null;

  const add = (type: NodeType, line: number): DialogueNode | null => {
    if (res.labels.size === 0) {
      err(line, "content before the first 'label'");
      return null;
    }
    const node = createNode(type, line);
    res.nodes.push(node);
    return node;
  };

  const lines = text.replace(/\r\n/g, "\n").split("\n");
  for (let i = 0; i < lines.length; i++) {
    const n = i + 1;
    const raw = (lines[i] ?? "").trim();
    if (raw === "" || raw.startsWith("#")) continue;

    // Choice options belong to the most recent `choice` line.
    if (raw.startsWith("-")) {
      if (currentChoice === null) {
        err(n, "option without a preceding 'choice'");
        continue;
      }
      const m = OPTION_RE.exec(raw);
      if (m === null) {
        err(n, 'bad option, expected: - "text" -> label');
        continue;
      }
      currentChoice.options.push({ text: m[1] ?? "", target: m[2] ?? "" });
      continue;
    }
    currentChoice = null;

    if (raw.startsWith("label ") || raw === "label") {
      const name = raw.substring(5).trim();
      if (name === "" || name.includes(" ")) {
        err(n, "label needs a single-word name");
      } else if (res.labels.has(name)) {
        err(n, `duplicate label '${name}'`);
      } else {
        res.labels.set(name, res.nodes.length);
      }
    } else if (raw === "choice") {
      currentChoice = add("choice", n);
    } else if (raw === "end") {
      add("end", n);
    } else if (raw.startsWith("set ")) {
      const m = SET_RE.exec(raw);
      if (m === null) {
        err(n, "bad set, expected: set name = value");
        continue;
      }
      const parsed = parseValue((m[2] ?? "").trim());
      if (!parsed.ok) {
        err(n, 'value must be true, false, a number or a "string"');
        continue;
      }
      const node = add("set", n);
      if (node) {
        node.variable = m[1] ?? "";
        node.value = parsed.value;
      }
    } else if (raw.startsWith("if ")) {
      const m = IF_RE.exec(raw);
      if (m === null) {
        err(n, "bad if, expected: if name -> label");
        continue;
      }
      const node = add("jump", n);
      if (node) {
        node.condition = m[1] ?? "";
        node.target = m[2] ?? "";
      }
    } else if (raw.startsWith("jump ")) {
      const m = JUMP_RE.exec(raw);
      if (m === null) {
        err(n, "bad jump, expected: jump label");
        continue;
      }
      const node = add("jump", n);
      if (node) node.target = m[1] ?? "";
    } else {
      const m = LINE_RE.exec(raw);
      if (m === null) {
        err(n, "unrecognized line, expected 'Speaker: text'");
        continue;
      }
      const node = add("line", n);
      if (node) {
        node.speaker = (m[1] ?? "").trim();
        node.text = (m[2] ?? "").trim();
      }
    }
  }

  validate(res, sourcePath, errors);
  return { resource: errors.length === 0 ? res : null, errors };
}

function validate(res: DialogueResource, path: string, errors: string[]): void {
  if (res.labels.size === 0) {
    errors.push(`${path}: file has no labels`);
    return;
  }
  for (const node of res.nodes) {
    if (node.type === "jump") {
      if (!res.labels.has(node.target)) {
        errors.push(`${path}:${node.lineNumber}: unknown label '${node.target}'`);
      }
    } else if (node.type === "choice") {
      if (node.options.length === 0) {
        errors.push(`${path}:${node.lineNumber}: choice has no options`);
      }
      for (const opt of node.options) {
        if (!res.labels.has(opt.target)) {
          errors.push(`${path}:${node.lineNumber}: unknown label '${opt.target}'`);
        }
      }
    }
  }
}

function parseValue(s: string): { ok: true; value: DialogueValue } | { ok: false } {
  if (s === "true") return { ok: true, value: true };
  if (s === "false") return { ok: true, value: false };
  if (s.length >= 2 && s.startsWith('"') && s.endsWith('"')) {
    return { ok: true, value: s.substring(1, s.length - 1) };
  }
  if (INT_RE.test(s) || FLOAT_RE.test(s)) return { ok: true, value: Number(s) };
  return { ok: false };
}
