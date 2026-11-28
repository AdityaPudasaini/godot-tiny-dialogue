class_name DialogueParser
extends RefCounted
## Parses .dlg text into a DialogueResource.
##
## Usage:
##   var parser := DialogueParser.new()
##   var res := parser.parse_file("res://dialogue/guard.dlg")
##   if res == null: print(parser.errors)

## "file:line: message" strings from the last parse. Empty on success.
var errors: Array[String] = []

var _option_re := RegEx.create_from_string('^-\\s*"(.*)"\\s*->\\s*(\\S+)$')
var _set_re := RegEx.create_from_string("^set\\s+(\\w+)\\s*=\\s*(.+)$")
var _if_re := RegEx.create_from_string("^if\\s+(\\w+)\\s*->\\s*(\\S+)$")
var _jump_re := RegEx.create_from_string("^jump\\s+(\\S+)$")
var _line_re := RegEx.create_from_string("^([^:]*):\\s*(.+)$")


func parse_file(path: String) -> DialogueResource:
	errors.clear()
	var file := FileAccess.open(path, FileAccess.READ)
	if file == null:
		errors.append("%s: cannot open file (error %d)" % [path, FileAccess.get_open_error()])
		return null
	return parse_text(file.get_as_text(), path)


func parse_text(text: String, source_path: String = "<string>") -> DialogueResource:
	errors.clear()
	var res := DialogueResource.new()
	res.source_path = source_path
	var current_choice: DialogueNode = null
	var lines := text.replace("\r\n", "\n").split("\n")

	for i in lines.size():
		var n := i + 1
		var raw := lines[i].strip_edges()
		if raw.is_empty() or raw.begins_with("#"):
			continue

		# Choice options belong to the most recent `choice` line.
		if raw.begins_with("-"):
			if current_choice == null:
				_err(source_path, n, "option without a preceding 'choice'")
				continue
			var m := _option_re.search(raw)
			if m == null:
				_err(source_path, n, 'bad option, expected: - "text" -> label')
				continue
			current_choice.options.append({"text": m.get_string(1), "target": m.get_string(2)})
			continue
		current_choice = null

		if raw.begins_with("label ") or raw == "label":
			var name := raw.substr(5).strip_edges()
			if name.is_empty() or " " in name:
				_err(source_path, n, "label needs a single-word name")
			elif res.labels.has(name):
				_err(source_path, n, "duplicate label '%s'" % name)
			else:
				res.labels[name] = res.nodes.size()
		elif raw == "choice":
			current_choice = _add(res, DialogueNode.Type.CHOICE, source_path, n)
		elif raw == "end":
			_add(res, DialogueNode.Type.END, source_path, n)
		elif raw.begins_with("set "):
			var m := _set_re.search(raw)
			if m == null:
				_err(source_path, n, "bad set, expected: set name = value")
				continue
			var parsed := _parse_value(m.get_string(2).strip_edges())
			if not parsed[0]:
				_err(source_path, n, "value must be true, false, a number or a \"string\"")
				continue
			var node := _add(res, DialogueNode.Type.SET, source_path, n)
			if node:
				node.variable = m.get_string(1)
				node.value = parsed[1]
		elif raw.begins_with("if "):
			var m := _if_re.search(raw)
			if m == null:
				_err(source_path, n, "bad if, expected: if name -> label")
				continue
			var node := _add(res, DialogueNode.Type.JUMP, source_path, n)
			if node:
				node.condition = m.get_string(1)
				node.target = m.get_string(2)
		elif raw.begins_with("jump "):
			var m := _jump_re.search(raw)
			if m == null:
				_err(source_path, n, "bad jump, expected: jump label")
				continue
			var node := _add(res, DialogueNode.Type.JUMP, source_path, n)
			if node:
				node.target = m.get_string(1)
		else:
			var m := _line_re.search(raw)
			if m == null:
				_err(source_path, n, "unrecognized line, expected 'Speaker: text'")
				continue
			var node := _add(res, DialogueNode.Type.LINE, source_path, n)
			if node:
				node.speaker = m.get_string(1).strip_edges()
				node.text = m.get_string(2).strip_edges()

	_validate(res, source_path)
	return null if not errors.is_empty() else res


func _add(res: DialogueResource, type: DialogueNode.Type, path: String, line: int) -> DialogueNode:
	if res.labels.is_empty():
		_err(path, line, "content before the first 'label'")
		return null
	var node := DialogueNode.new()
	node.type = type
	node.line_number = line
	res.nodes.append(node)
	return node


func _validate(res: DialogueResource, path: String) -> void:
	if res.labels.is_empty():
		errors.append("%s: file has no labels" % path)
		return
	for node in res.nodes:
		match node.type:
			DialogueNode.Type.JUMP:
				if not res.labels.has(node.target):
					_err(path, node.line_number, "unknown label '%s'" % node.target)
			DialogueNode.Type.CHOICE:
				if node.options.is_empty():
					_err(path, node.line_number, "choice has no options")
				for opt in node.options:
					if not res.labels.has(opt["target"]):
						_err(path, node.line_number, "unknown label '%s'" % opt["target"])


## Returns [ok: bool, value: Variant].
func _parse_value(s: String) -> Array:
	if s == "true":
		return [true, true]
	if s == "false":
		return [true, false]
	if s.length() >= 2 and s.begins_with('"') and s.ends_with('"'):
		return [true, s.substr(1, s.length() - 2)]
	if s.is_valid_int():
		return [true, s.to_int()]
	if s.is_valid_float():
		return [true, s.to_float()]
	return [false, null]


func _err(path: String, line: int, message: String) -> void:
	errors.append("%s:%d: %s" % [path, line, message])
