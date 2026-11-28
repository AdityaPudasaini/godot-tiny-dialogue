@tool
extends EditorPlugin

const ACTION := "dialogue_advance"

var _import_plugin: EditorImportPlugin


func _enter_tree() -> void:
	_import_plugin = preload("res://addons/tiny_dialogue/editor/dlg_import_plugin.gd").new()
	add_import_plugin(_import_plugin)
	_register_input_action()


func _exit_tree() -> void:
	remove_import_plugin(_import_plugin)
	_import_plugin = null


## Adds the dialogue_advance action once. It is left in place on disable so
## any rebinding the developer made is not lost.
func _register_input_action() -> void:
	var key := "input/" + ACTION
	if ProjectSettings.has_setting(key):
		return
	var events: Array[InputEvent] = []
	for keycode in [KEY_SPACE, KEY_ENTER]:
		var e := InputEventKey.new()
		e.physical_keycode = keycode
		events.append(e)
	var click := InputEventMouseButton.new()
	click.button_index = MOUSE_BUTTON_LEFT
	events.append(click)
	var pad := InputEventJoypadButton.new()
	pad.button_index = JOY_BUTTON_A
	events.append(pad)
	ProjectSettings.set_setting(key, {"deadzone": 0.5, "events": events})
	ProjectSettings.save()
