# Getting started (about 10 minutes)

Tested with Godot 4.3. Record the minimum version you verify here before release.

## 1. Install
Copy `addons/tiny_dialogue/` into your project's `addons/` folder (or install from the Asset Library), then enable **Tiny Dialogue** in Project Settings > Plugins. Enabling it registers the `dialogue_advance` input action and lets Godot import `.dlg` files.

## 2. Write a dialogue file
Create `res://dialogue/guard.dlg`:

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
if met_guard -> traveler
Guard: Watch your tone.
end
```

If the file has a mistake, the editor Output panel shows `file:line: message` for the first problems found.

## 3. Add the nodes
In a level scene add:
- a `DialogueRunner` node (Add Node, search "DialogueRunner")
- an instance of `addons/tiny_dialogue/ui/dialogue_box.tscn` under a `CanvasLayer`

The box finds the runner by itself. If you have several runners, assign its `runner` property.

## 4. Start it from code
```gdscript
extends Node

@onready var runner: DialogueRunner = $DialogueRunner

func _ready() -> void:
	runner.dialogue_ended.connect(_on_dialogue_ended)
	runner.start(preload("res://dialogue/guard.dlg"), "start")

func _on_dialogue_ended() -> void:
	print("met guard: ", runner.get_variable("met_guard"))
```

## 5. Run it
Press Space, Enter, click, or gamepad A to skip typing and move on. Use the arrow keys or mouse to pick a choice.

## Try the demo
Open the repo as a project and run `examples/guard_demo.tscn`. Edit `examples/dialogue/guard.dlg` and run again to see your changes.

## Next
- Syntax: [syntax.md](syntax.md)
- Every function and signal: [api.md](api.md)
- Custom UI: [custom-ui.md](custom-ui.md)
