# Tiny Dialogue

A lightweight, text-first dialogue system for Godot 4. Write branching conversations in plain `.dlg` files, add one `DialogueRunner` node and the included dialogue box.

Full docs, examples and issue tracker: https://github.com/AdityaPudasaini/godot-tiny-dialogue

## Quickstart
1. Enable **Tiny Dialogue** in Project Settings > Plugins.
2. Create `res://dialogue/guard.dlg`:

```
label start
Guard: Halt! Who goes there?
choice
- "A traveler." -> traveler
- "None of your business." -> rude

label traveler
set met_guard = true
Guard: Then pass, traveler.
end

label rude
Guard: Watch your tone.
end
```

3. Add a `DialogueRunner` node, and instance `res://addons/tiny_dialogue/ui/dialogue_box.tscn` under a `CanvasLayer`.
4. Start it from a script:

```gdscript
@onready var runner: DialogueRunner = $DialogueRunner

func _ready() -> void:
	runner.start(preload("res://dialogue/guard.dlg"), "start")
```

Press Space, Enter, click or gamepad A (the `dialogue_advance` input action) to skip the typewriter and move on.

The `.dlg` syntax is experimental and may change before v1.0.

## License
MIT. See the `LICENSE` file in this folder.
