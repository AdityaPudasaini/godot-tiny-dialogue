extends GutTest
## Runs the shared samples in tests/samples. The TypeScript playground runs the same files.

const SAMPLES := "res://tests/samples/"


func _read_text(path: String) -> String:
	var f := FileAccess.open(path, FileAccess.READ)
	if f == null:
		return ""
	return f.get_as_text()


func _json_files(folder: String) -> Array:
	var out: Array = []
	var names := DirAccess.get_files_at(SAMPLES + folder)
	names.sort()
	for n in names:
		if n.ends_with(".json"):
			out.append(n)
	return out


func _load_spec(folder: String, file: String) -> Dictionary:
	return JSON.parse_string(_read_text(SAMPLES + folder + "/" + file))


func _same(a: Variant, b: Variant) -> bool:
	if (a is int or a is float) and (b is int or b is float):
		return is_equal_approx(float(a), float(b))
	if a is Array and b is Array:
		if a.size() != b.size():
			return false
		for i in a.size():
			if not _same(a[i], b[i]):
				return false
		return true
	if a is Dictionary and b is Dictionary:
		if a.size() != b.size():
			return false
		for k in a:
			if not b.has(k) or not _same(a[k], b[k]):
				return false
		return true
	return typeof(a) == typeof(b) and a == b


func test_error_samples_match() -> void:
	var files := _json_files("errors")
	assert_gt(files.size(), 0, "no error samples found")
	for file in files:
		var spec := _load_spec("errors", file)
		var parser := DialogueParser.new()
		var res := parser.parse_text(_read_text(SAMPLES + "dlg/" + spec["dlg"]), spec["dlg"])
		assert_null(res, "%s should fail to parse" % file)
		assert_true(_same(Array(parser.errors), spec["errors"]),
			"%s: expected %s, got %s" % [file, str(spec["errors"]), str(parser.errors)])


func test_run_samples_match() -> void:
	var files := _json_files("run")
	assert_gt(files.size(), 0, "no run samples found")
	for file in files:
		var spec := _load_spec("run", file)
		var parser := DialogueParser.new()
		var res := parser.parse_text(_read_text(SAMPLES + "dlg/" + spec["dlg"]), spec["dlg"])
		assert_not_null(res, "%s: parse failed: %s" % [file, str(parser.errors)])
		if res == null:
			continue
		var runner := DialogueRunner.new()
		add_child_autofree(runner)
		for k in spec["variables"]:
			runner.set_variable(k, spec["variables"][k])
		var events: Array = []
		var inputs: Array = spec["inputs"].duplicate()
		runner.line_shown.connect(func(speaker, text):
			events.append(["line", speaker, text])
			runner.advance())
		runner.choices_offered.connect(func(options):
			events.append(["choices", options])
			if not inputs.is_empty():
				runner.choose(int(inputs.pop_front())))
		runner.dialogue_ended.connect(func():
			events.append(["end"]))
		runner.start(res, spec["start"])
		assert_true(_same(events, spec["events"]),
			"%s: expected events %s, got %s" % [file, str(spec["events"]), str(events)])
		assert_true(_same(runner.state.variables, spec["final_variables"]),
			"%s: expected variables %s, got %s" % [file, str(spec["final_variables"]), str(runner.state.variables)])
