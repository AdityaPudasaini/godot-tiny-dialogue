// Mirrors DialogueNode / DialogueResource in the Godot addon.

export type DialogueValue = boolean | number | string;
export type NodeType = "line" | "choice" | "set" | "jump" | "end";

export interface ChoiceOption {
  text: string;
  target: string;
}

export interface DialogueNode {
  type: NodeType;
  speaker: string;
  text: string;
  options: ChoiceOption[];
  variable: string;
  value: DialogueValue | null;
  /** For jump nodes. An empty condition means an unconditional jump. */
  condition: string;
  target: string;
  lineNumber: number;
}

export interface DialogueResource {
  /** Label name -> index of its first node in `nodes`. */
  labels: Map<string, number>;
  nodes: DialogueNode[];
  sourcePath: string;
}

export function createNode(type: NodeType, lineNumber: number): DialogueNode {
  return {
    type,
    speaker: "",
    text: "",
    options: [],
    variable: "",
    value: null,
    condition: "",
    target: "",
    lineNumber,
  };
}
