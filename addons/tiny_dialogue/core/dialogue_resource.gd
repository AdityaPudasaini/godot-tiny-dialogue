class_name DialogueResource
extends Resource
## A parsed .dlg file: all nodes in file order plus an index of label entry points.

## Label name -> index of its first node in `nodes`.
@export var labels: Dictionary = {}
@export var nodes: Array[DialogueNode] = []
## The .dlg file this was parsed from, for error messages.
@export var source_path: String = ""


func has_label(label: String) -> bool:
	return labels.has(label)


func get_label_index(label: String) -> int:
	return labels.get(label, -1)
