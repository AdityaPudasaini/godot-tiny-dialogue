# Shared parity samples

Used by both implementations, so they cannot drift apart:

- GDScript: `tests/test_parity.gd` (GUT)
- TypeScript: `playground/tests/parity.test.ts` (Vitest)

Layout:
- `dlg/*.dlg`: the dialogue files.
- `run/*.json`: `{dlg, start, variables, inputs, events, final_variables}`. The driver starts the runner, calls `advance()` after every line, and answers each choice with the next number from `inputs`. `events` is the expected sequence of `["line", speaker, text]`, `["choices", [...]]` and `["end"]`.
- `errors/*.json`: `{dlg, errors}`. The parse must fail with exactly these messages, using the .dlg file name as the source path.

The expected values were worked out from the GDScript parser. If you change syntax or messages, change the GDScript first, then update the samples, then the TypeScript port.

`.gdignore` keeps Godot from importing these files (the error samples are invalid on purpose).
