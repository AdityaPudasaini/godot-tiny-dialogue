# API reference

Everything goes through `DialogueRunner`.

## Methods

### `start(resource: DialogueResource, label: String = "start")`
Begin a conversation. Ignored with a warning if one is already running; logs an error and ends if the label does not exist.
```gdscript
runner.start(preload("res://dialogue/guard.dlg"), "start")
```

### `advance()`
Move past the current line. Does nothing unless the runner is waiting on a line, so it is also a no-op while choices are on offer.
```gdscript
runner.line_shown.connect(func(_s, _t): await get_tree().create_timer(2.0).timeout; runner.advance())
```

### `choose(index: int)`
Pick a choice option (0-based). Out-of-range indexes log a warning.
```gdscript
runner.choices_offered.connect(func(_options): runner.choose(0))
```

### `set_variable(name: String, value: Variant)`
Write state from game code, e.g. before starting a conversation.
```gdscript
runner.set_variable("has_key", true)
```

### `get_variable(name: String, default: Variant = null) -> Variant`
Read state in game code.
```gdscript
if runner.get_variable("met_guard", false):
	open_gate()
```

### `is_running() -> bool`
True between `start()` and `dialogue_ended`.
```gdscript
if not runner.is_running():
	runner.start(res)
```

## Signals

### `line_shown(speaker: String, text: String)`
A new line is ready. The runner waits for `advance()`.
```gdscript
runner.line_shown.connect(func(speaker, text): print("%s: %s" % [speaker, text]))
```

### `choices_offered(options: Array)`
`options` is an array of strings. The runner waits for `choose(index)`. When a line is directly followed by a choice, `line_shown` and `choices_offered` are emitted back to back with no `advance()` in between; a UI should reveal the options once the line has finished displaying.
```gdscript
runner.choices_offered.connect(func(options): print(options))
```

### `dialogue_ended`
The conversation finished.
```gdscript
runner.dialogue_ended.connect(func(): player.unfreeze())
```

## Classes
- `DialogueParser`: `parse_file(path)`, `parse_text(text, source_path)`; `errors` holds messages from the last parse. Returns `null` on error.
- `DialogueResource`: `labels`, `nodes`, `source_path`, `has_label()`, `get_label_index()`.
- `DialogueNode`: `type` (LINE, CHOICE, SET, JUMP, END) and its fields.
- `DialogueState`: `variables`, `visited`, owned by the runner (`runner.state`).

## Input
Action `dialogue_advance` (Space, Enter, click, gamepad A by default). Choices use Godot's `ui_up`, `ui_down`, `ui_accept`.
