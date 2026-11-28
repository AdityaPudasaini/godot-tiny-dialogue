class_name DialogueState
extends RefCounted
## Variables and visited labels. Owned by the runner so it can be saved in v0.2.

var variables: Dictionary = {}
var visited: Array[String] = []


func mark_visited(label: String) -> void:
	if not visited.has(label):
		visited.append(label)
