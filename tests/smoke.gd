extends SceneTree
## No test framework needed. From the repo root:
##   godot --headless --import      (once, so class_names register)
##   godot --headless -s tests/smoke.gd

func _init() -> void:
	var parser := DialogueParser.new()
	var res := parser.parse_file("res://examples/dialogue/guard.dlg")
	if res == null:
		for e in parser.errors:
			printerr(e)
		quit(1)
		return
	var runner := DialogueRunner.new()
	root.add_child(runner)
	runner.line_shown.connect(func(s, t): print(s, ": ", t); runner.advance())
	runner.choices_offered.connect(func(o): print("choices: ", o); runner.choose(0))
	runner.dialogue_ended.connect(func():
		print("ended. met_guard = ", runner.get_variable("met_guard"))
		quit())
	runner.start(res, "start")
