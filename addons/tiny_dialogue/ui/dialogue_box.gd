class_name DialogueBox
extends Control
## Default dialogue box. It only listens to a DialogueRunner's signals and calls
## advance() / choose(), so it can be replaced by any scene that does the same.

enum State { HIDDEN, TYPING, WAITING }

## The runner to listen to. If left empty, the first DialogueRunner in the tree is used.
@export var runner: DialogueRunner
## Typewriter speed. 0 shows each line instantly.
@export var chars_per_second: float = 40.0
## Input Map action that skips typing or moves to the next line.
@export var advance_action: StringName = &"dialogue_advance"

@onready var _speaker: Label = %SpeakerLabel
@onready var _text: RichTextLabel = %TextLabel
@onready var _indicator: Control = %AdvanceIndicator
@onready var _choices: Container = %ChoiceList

var state: State = State.HIDDEN
var _shown := 0.0
var _has_choices := false          # choice buttons are on screen
var _pending_options: Array = []   # offered while the line is still typing


func _ready() -> void:
	visible = false
	set_process(false)
	_choices.visible = false
	_indicator.visible = false
	if runner == null:
		runner = _find_runner(get_tree().root)
	if runner == null:
		push_error("DialogueBox: no DialogueRunner found. Assign the 'runner' property.")
		return
	runner.line_shown.connect(_on_line_shown)
	runner.choices_offered.connect(_on_choices_offered)
	runner.dialogue_ended.connect(_on_dialogue_ended)


func _process(delta: float) -> void:
	if state != State.TYPING:
		return
	_shown += delta * chars_per_second
	_text.visible_characters = int(_shown)
	if int(_shown) >= _text.get_total_character_count():
		_finish_typing()


func _unhandled_input(event: InputEvent) -> void:
	if state == State.HIDDEN or _has_choices:
		return
	if not event.is_action_pressed(_action()):
		return
	get_viewport().set_input_as_handled()
	if state == State.TYPING:
		_finish_typing()
	else:
		runner.advance()


func _on_line_shown(speaker: String, text: String) -> void:
	_clear_choices()
	_speaker.text = speaker
	_speaker.visible = speaker != ""
	_text.text = text
	_indicator.visible = false
	visible = true
	if chars_per_second <= 0.0:
		_finish_typing()
	else:
		_text.visible_characters = 0
		_shown = 0.0
		state = State.TYPING
		set_process(true)


func _on_choices_offered(options: Array) -> void:
	if state == State.TYPING:
		# The runner offers choices together with the line before them.
		# Hold the buttons back until the line has finished typing.
		_pending_options = options
		return
	_show_choices(options)


func _show_choices(options: Array) -> void:
	_clear_choices()
	_indicator.visible = false
	visible = true
	state = State.WAITING
	_has_choices = true
	for i in options.size():
		var button := Button.new()
		button.text = str(options[i])
		button.alignment = HORIZONTAL_ALIGNMENT_LEFT
		button.pressed.connect(_on_choice_selected.bind(i))
		_choices.add_child(button)
	_choices.visible = true
	_choices.get_child(0).grab_focus.call_deferred()


func _on_choice_selected(index: int) -> void:
	_clear_choices()
	runner.choose(index)


func _on_dialogue_ended() -> void:
	_clear_choices()
	state = State.HIDDEN
	set_process(false)
	visible = false


func _finish_typing() -> void:
	_text.visible_characters = -1
	state = State.WAITING
	set_process(false)
	if _pending_options.is_empty():
		_indicator.visible = true
	else:
		var options := _pending_options
		_pending_options = []
		_show_choices(options)


func _clear_choices() -> void:
	_has_choices = false
	_pending_options = []
	_choices.visible = false
	for child in _choices.get_children():
		_choices.remove_child(child)
		child.queue_free()


func _action() -> StringName:
	return advance_action if InputMap.has_action(advance_action) else &"ui_accept"


func _find_runner(node: Node) -> DialogueRunner:
	if node is DialogueRunner:
		return node
	for child in node.get_children():
		var found := _find_runner(child)
		if found:
			return found
	return null
