extends GutTest

const BOX := preload("res://addons/tiny_dialogue/ui/dialogue_box.tscn")

func _setup_box() -> Array:
	var r := DialogueRunner.new()
	add_child_autofree(r)
	var box: DialogueBox = BOX.instantiate()
	box.runner = r
	box.chars_per_second = 0.0
	add_child_autofree(box)
	return [r, box]

func test_shows_line_then_hides_on_end() -> void:
	var pair := _setup_box()
	var r: DialogueRunner = pair[0]
	var box: DialogueBox = pair[1]
	assert_false(box.visible)
	r.start(DialogueParser.new().parse_text("label start\nA: hi\nend\n"), "start")
	assert_true(box.visible)
	assert_eq(box.state, DialogueBox.State.WAITING)
	r.advance()
	assert_false(box.visible)
	assert_eq(box.state, DialogueBox.State.HIDDEN)

func test_choice_buttons_created() -> void:
	var pair := _setup_box()
	var r: DialogueRunner = pair[0]
	var box: DialogueBox = pair[1]
	r.start(DialogueParser.new().parse_text('label start\nchoice\n- "x" -> a\n- "y" -> a\nlabel a\nend\n'), "start")
	assert_eq(box.get_node("%ChoiceList").get_child_count(), 2)

func test_choices_wait_for_typing_to_finish() -> void:
	var pair := _setup_box()
	var r: DialogueRunner = pair[0]
	var box: DialogueBox = pair[1]
	box.chars_per_second = 10.0
	r.start(DialogueParser.new().parse_text('label start\nA: hello there\nchoice\n- "x" -> a\nlabel a\nend\n'), "start")
	assert_eq(box.state, DialogueBox.State.TYPING)
	assert_eq(box.get_node("%ChoiceList").get_child_count(), 0)
	box._finish_typing()
	assert_eq(box.get_node("%ChoiceList").get_child_count(), 1)
