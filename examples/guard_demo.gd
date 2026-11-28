extends Node
## Talk to the guard. Press Space / Enter / click to advance, then again to restart.

const GUARD := preload("res://examples/dialogue/guard.dlg")

@onready var runner: DialogueRunner = $DialogueRunner
@onready var hint: Label = $UI/Hint


func _ready() -> void:
	runner.dialogue_ended.connect(func(): hint.show())
	_talk()


func _unhandled_input(event: InputEvent) -> void:
	if event.is_action_pressed("dialogue_advance") and not runner.is_running():
		_talk()


func _talk() -> void:
	hint.hide()
	runner.start(GUARD, "start")
