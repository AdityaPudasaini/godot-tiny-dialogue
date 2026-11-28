extends GutTest

func _run(src: String) -> DialogueRunner:
	var res := DialogueParser.new().parse_text(src)
	var r := DialogueRunner.new()
	add_child_autofree(r)
	r.start(res, "start")
	return r

func test_line_then_end() -> void:
	var res := DialogueParser.new().parse_text("label start\nA: one\nend\n")
	var r := DialogueRunner.new()
	add_child_autofree(r)
	watch_signals(r)
	r.start(res, "start")
	assert_signal_emitted_with_parameters(r, "line_shown", ["A", "one"])
	r.advance()
	assert_signal_emitted(r, "dialogue_ended")

func test_choice_sets_variable_and_condition() -> void:
	var src := 'label start\nchoice\n- "go" -> a\nlabel a\nset k = true\nif k -> b\nA: no\nend\nlabel b\nB: yes\nend\n'
	var r := _run(src)
	r.choose(0)
	assert_true(r.get_variable("k"))
	assert_true(r.is_running())  # waiting on line from label b

func test_start_while_running_is_ignored() -> void:
	var r := _run("label start\nA: one\nend\n")
	r.start(DialogueParser.new().parse_text("label start\nB: two\nend\n"), "start")
	assert_true(r.is_running())

func test_line_before_choice_emits_both_without_advance() -> void:
	var res := DialogueParser.new().parse_text('label start\nA: question\nchoice\n- "x" -> a\nlabel a\nend\n')
	var r := DialogueRunner.new()
	add_child_autofree(r)
	watch_signals(r)
	r.start(res, "start")
	assert_signal_emitted_with_parameters(r, "line_shown", ["A", "question"])
	assert_signal_emitted_with_parameters(r, "choices_offered", [["x"]])
	r.advance()  # no-op while choices are on offer
	assert_signal_not_emitted(r, "dialogue_ended")
	r.choose(0)
	assert_signal_emitted(r, "dialogue_ended")
