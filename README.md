# Tiny Dialogue

![demo](docs/demo.gif)

**[Try it in your browser →](https://adityapudasaini.github.io/godot-tiny-dialogue/)** Write a dialogue and play it instantly, with nothing to install.

A lightweight, text-first dialogue system for Godot 4. Plain `.dlg` files, one runner node, a few signals.

> v0.1. Tested on Godot 4.7; earlier 4.x versions are untested.
>
> Not related to the `tiny-dialogue` npm package.
>
> The `.dlg` syntax is **experimental** and may change.

**Install:** search for "Tiny Dialogue" in Godot's Asset Store tab, or [view it on the Asset Library](https://godotengine.org/asset-library/asset/5637). You can also copy `addons/tiny_dialogue` from this repo into your project.

If you install from a downloaded zip with the Asset Store's **Import...** button, tick **Ignore Asset Root** in the install dialog so the addon lands in `res://addons/tiny_dialogue/`.

## Quickstart
1. Copy `addons/tiny_dialogue` into your project and enable it in Project Settings > Plugins.
2. Write `res://dialogue/guard.dlg` (see `examples/dialogue/guard.dlg`). Create it in your file manager or text editor inside the project folder; Godot's own "New TextFile" menu may not offer the `.dlg` extension.
3. Add a `DialogueRunner` node and:

```gdscript
@onready var runner: DialogueRunner = $DialogueRunner

func _ready() -> void:
	runner.line_shown.connect(func(speaker, text): print(speaker, ": ", text))
	runner.dialogue_ended.connect(func(): print("met guard: ", runner.get_variable("met_guard", false)))
	runner.start(preload("res://dialogue/guard.dlg"), "start")
```

Call `runner.advance()` to continue a line and `runner.choose(i)` to pick an option.

## Syntax
`label name` · `Speaker: text` · `choice` + `- "text" -> label` · `set x = value` · `if x -> label` · `jump label` · `end` · `# comment`

## Default dialogue box
Instance `addons/tiny_dialogue/ui/dialogue_box.tscn` in a `CanvasLayer`. It finds the first `DialogueRunner` automatically (or assign `runner`). The plugin registers a `dialogue_advance` input action (Space, Enter, click, gamepad A); rebind it in Project Settings > Input Map. Set `chars_per_second` to `0` for instant text. To replace the box, write any scene that listens to the runner's three signals and calls `advance()` / `choose(i)`.

Try it: open the project and run `examples/guard_demo.tscn`.

## Docs
- [Getting started](docs/getting-started.md)
- [Syntax](docs/syntax.md)
- [API reference](docs/api.md)
- [Custom UI](docs/custom-ui.md)

Examples: `examples/guard_demo.tscn` (guard conversation) and `examples/dialogue/shopkeeper.dlg` (game code sets `has_gold`).
