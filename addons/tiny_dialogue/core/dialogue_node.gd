class_name DialogueNode
extends Resource
## One step in a dialogue: a line, a choice, a variable set, a jump, or an end.

enum Type { LINE, CHOICE, SET, JUMP, END }

@export var type: Type = Type.END
@export var speaker: String = ""
@export var text: String = ""
## For CHOICE nodes: Array of {"text": String, "target": String}.
@export var options: Array = []
## For SET nodes.
@export var variable: String = ""
@export var value: Variant = null
## For JUMP nodes. An empty condition means an unconditional jump.
@export var condition: String = ""
@export var target: String = ""
## Source line, used in error messages.
@export var line_number: int = 0
