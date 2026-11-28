class_name DialogueRunner
extends Node
## Walks a DialogueResource node by node. Game code and UI talk only to this.

## A new line is ready to display.
signal line_shown(speaker: String, text: String)
## The player must pick one; call choose(index). `options` is an Array of String.
signal choices_offered(options: Array)
## The conversation finished.
signal dialogue_ended

enum _Wait { NONE, LINE, CHOICE }

const _MAX_STEPS := 10000

var state := DialogueState.new()

var _resource: DialogueResource
var _index := 0
var _running := false
var _waiting := _Wait.NONE


func is_running() -> bool:
	return _running


## Begin a conversation at `label`. Ignored with a warning if one is running.
func start(resource: DialogueResource, label: String = "start") -> void:
	if _running:
		push_warning("DialogueRunner.start() ignored: a dialogue is already running.")
		return
	if resource == null:
		push_error("DialogueRunner.start(): resource is null.")
		return
	_resource = resource
	_running = true
	if not _goto(label):
		_finish()
		return
	_step()


## Move past the current line. Does nothing while choices are on offer.
func advance() -> void:
	if _waiting != _Wait.LINE:
		return
	_waiting = _Wait.NONE
	_index += 1
	_step()


## Pick a choice option by index.
func choose(index: int) -> void:
	if _waiting != _Wait.CHOICE:
		return
	var options: Array = _resource.nodes[_index].options
	if index < 0 or index >= options.size():
		push_warning("DialogueRunner.choose(): index %d out of range." % index)
		return
	_waiting = _Wait.NONE
	if _goto(options[index]["target"]):
		_step()
	else:
		_finish()


func set_variable(name: String, value: Variant) -> void:
	state.variables[name] = value


func get_variable(name: String, default: Variant = null) -> Variant:
	return state.variables.get(name, default)


func _goto(label: String) -> bool:
	var idx := _resource.get_label_index(label)
	if idx < 0:
		push_error("DialogueRunner: missing label '%s' in %s" % [label, _resource.source_path])
		return false
	_index = idx
	state.mark_visited(label)
	return true


func _step() -> void:
	var steps := 0
	while _running:
		steps += 1
		if steps > _MAX_STEPS:
			push_error("DialogueRunner: more than %d steps without input, possible jump loop." % _MAX_STEPS)
			_finish()
			return
		if _index >= _resource.nodes.size():
			_finish()
			return
		var node := _resource.nodes[_index]
		match node.type:
			DialogueNode.Type.LINE:
				# A line directly followed by a choice is shown together with its
				# options, so the player does not need an extra key press.
				var next_index := _index + 1
				if next_index < _resource.nodes.size():
					var next := _resource.nodes[next_index]
					if next.type == DialogueNode.Type.CHOICE and not next.options.is_empty():
						_index = next_index
						_waiting = _Wait.CHOICE
						line_shown.emit(node.speaker, node.text)
						# A line_shown handler may already have chosen or ended things.
						if _running and _waiting == _Wait.CHOICE and _index == next_index:
							choices_offered.emit(_option_texts(next))
						return
				_waiting = _Wait.LINE
				line_shown.emit(node.speaker, node.text)
				return
			DialogueNode.Type.CHOICE:
				if node.options.is_empty():
					push_warning("DialogueRunner: choice with no options, skipping.")
					_index += 1
					continue
				_waiting = _Wait.CHOICE
				choices_offered.emit(_option_texts(node))
				return
			DialogueNode.Type.SET:
				state.variables[node.variable] = node.value
				_index += 1
			DialogueNode.Type.JUMP:
				if node.condition == "" or _is_truthy(get_variable(node.condition)):
					if not _goto(node.target):
						_finish()
						return
				else:
					_index += 1
			DialogueNode.Type.END:
				_finish()
				return


func _option_texts(node: DialogueNode) -> Array:
	var texts: Array = []
	for opt in node.options:
		texts.append(opt["text"])
	return texts


func _finish() -> void:
	_running = false
	_waiting = _Wait.NONE
	dialogue_ended.emit()


func _is_truthy(v: Variant) -> bool:
	return v != null and bool(v)
