# `.dlg` syntax (experimental in v0.1)

The format may change before v1.0. Each file is a list of labels; each label is a list of nodes that run top to bottom, then fall through into the next label.

| Element | Syntax | Meaning |
|---|---|---|
| Label | `label name` | Named entry point. Must come before any other statement. |
| Line | `Speaker: text` | One line shown. `: text` (empty speaker) hides the speaker label. Text may use BBCode. |
| Choice | `choice` then `- "text" -> label` | Options the player picks from. At least one option required. |
| Set | `set name = value` | Writes a variable. Values: `true`, `false`, a number, or `"a string"`. |
| Condition | `if name -> label` | Jumps only when the variable is truthy. Unset variables are false. |
| Jump | `jump label` | Always jumps. |
| End | `end` | Ends the conversation. |
| Comment | `# text` | Ignored. Whole line only. |

Blank lines and indentation are ignored.

## Errors
The parser collects every error with file and line, for example `res://dialogue/guard.dlg:12: unknown label 'rudee'`. Checked at parse time: missing labels, duplicate labels, content before the first label, choices with no options, malformed statements.

## Tips
- End every path with `end`, or the conversation falls into the next label.
- A line immediately followed by `choice` is shown together with its options. Put a `set` or other statement between them and the line waits for a key press first.
- Variables persist between conversations on the same runner.
