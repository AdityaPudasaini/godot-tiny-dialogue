# Replacing the dialogue box

The default box is only a listener. Your own UI needs three connections:

```gdscript
extends Control

@export var runner: DialogueRunner

func _ready() -> void:
	runner.line_shown.connect(_on_line)
	runner.choices_offered.connect(_on_choices)
	runner.dialogue_ended.connect(hide)

func _on_line(speaker: String, text: String) -> void:
	show()
	$Speaker.text = speaker
	$Text.text = text

func _on_choices(options: Array) -> void:
	for i in options.size():
		var b := Button.new()
		b.text = options[i]
		b.pressed.connect(runner.choose.bind(i))
		$Choices.add_child(b)

func _unhandled_input(event: InputEvent) -> void:
	if event.is_action_pressed("dialogue_advance"):
		runner.advance()
```

Remember to clear old buttons when a new line arrives. If a line is directly followed by a choice, `line_shown` and `choices_offered` arrive back to back; store the options and show the buttons when your line has finished typing (the default box does this). For small tweaks, edit a copy of `dialogue_box.tscn`: every part is a node with a unique name (`%SpeakerLabel`, `%TextLabel`, `%ChoiceList`, `%AdvanceIndicator`).
